import { get, Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";
import * as mediasoup from "mediasoup";
import { types as msTypes } from "mediasoup";

const rtcMinPort = Number(process.env.MEDIASOUP_RTC_MIN_PORT) || 40000;
const rtcMaxPort = Number(process.env.MEDIASOUP_RTC_MAX_PORT) || 49999;

const listenIp = process.env.MEDIASOUP_LISTEN_IP || "0.0.0.0";
const announcedIp = process.env.MEDIASOUP_ANNOUNCED_IP || "127.0.0.1";
export interface StoredChatMessage {
  sender: string;
  data: string;
  "socket-id-sender": string;
}

type SignalAction =
  | "getRouterRtpCapabilities"
  | "createWebRtcTransport"
  | "connectTransport"
  | "produce"
  | "consume"
  | "resumeConsumer"
  | "getProducers";

export interface SignalRequest {
  roomId: string;
  action: SignalAction;
  transportId?: string;
  dtlsParameters?: msTypes.DtlsParameters;
  kind?: msTypes.MediaKind;
  rtpParameters?: msTypes.RtpParameters;
  producerId?: string;
  rtpCapabilities: msTypes.RtpCapabilities;
  consumerId?: string;
}

interface PeerMediaState {
  transports: Map<string, msTypes.WebRtcTransport>;
  producers: Map<string, msTypes.Producer>;
  consumers: Map<string, msTypes.Consumer>;
}

interface RoomState {
  router: msTypes.Router;
  peers: Map<string, PeerMediaState>;
}

export interface ServerToClientEvents {
  "user-joined": (
    socketId: string,
    clients: string[],
    roomUsername?: Record<string, string>,
  ) => void;
  "user-left": (
    socketId: string,
    clients?: string[],
    roomUsername?: Record<string, string>,
  ) => void;
  "new-producer": (data: {
    peerId: string;
    producerId: string;
    kind: msTypes.MediaKind;
  }) => void;
  signal: (fromSocketId: string, message: unknown) => void;
  "chat-message": (
    data: string,
    sender: string,
    senderSocketId: string,
  ) => void;
}

export interface ClientToServerEvents {
  "join-call": (path: string, username?: string) => void;
  signal: (
    payload: SignalRequest | string,
    extraOrAck?: unknown,
    ack?: (res: unknown) => void,
  ) => void;
  "chat-message": (data: string, sender: string) => void;
}

type TypedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  Record<string, never>
>;

type TypedServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  Record<string, never>,
  Record<string, never>
>;

const MEDIA_CODECS: msTypes.RouterRtpCodecCapability[] = [
  {
    kind: "audio",
    mimeType: "audio/opus",
    clockRate: 48000,
    channels: 2,
  },
  {
    kind: "video",
    mimeType: "video/VP8",
    clockRate: 90000,
    parameters: {
      "x-google-start-bitrate": 1000,
    },
  },
];

let msWorker: msTypes.Worker | null = null;
const rooms = new Map<string, RoomState>();
const roomPromises = new Map<string, Promise<RoomState>>()
let connections: Record<string, string[]> = {};
let messages: Record<string, StoredChatMessage[]> = {};
let timeOnline: Record<string, Date> = {};
let usernames: Record<string, Record<string, string>> = {};

async function getWorker(): Promise<msTypes.Worker> {
  if (msWorker) return msWorker;

  msWorker = await mediasoup.createWorker({
    logLevel: "warn",
    rtcMinPort,
    rtcMaxPort,
  });

  msWorker.on("died", () => {
    console.error("mediasoup worker died, exiting process");
    process.exit(1);
  });
  return msWorker;
}

function getOrCreateRoom(roomId: string): Promise<RoomState> {
  let p = roomPromises.get(roomId);
  if (!p) {
    p = (async () => {
      const worker = await getWorker();
      const router = await worker.createRouter({ mediaCodecs: MEDIA_CODECS });
      const room: RoomState = { router, peers: new Map() };
      rooms.set(roomId, room);
      return room;
    })();
    p.catch(() => roomPromises.delete(roomId));
    roomPromises.set(roomId, p);
  }
  return p;
}

function getOrcreatePeer(room: RoomState, socketId: string): PeerMediaState {
  let peer = room.peers.get(socketId);
  if (!peer) {
    peer = {
      transports: new Map(),
      producers: new Map(),
      consumers: new Map(),
    };
    room.peers.set(socketId, peer);
  }
  return peer;
}

function cleanupPeerMedia(roomId: string, socketId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  const peer = room.peers.get(socketId);
  if (!peer) return;

  peer.consumers.forEach((c) => c.close());
  peer.producers.forEach((p) => p.close());
  peer.transports.forEach((t) => t.close());
  room.peers.delete(socketId);
  roomPromises.delete(roomId);

  if (room.peers.size === 0) {
    room.router.close();
    rooms.delete(roomId);
  }
}

const findRoomBySocketId = (socketId: string): string | undefined => {
  return Object.keys(connections).find((roomKey) =>
    connections[roomKey]?.includes(socketId),
  );
};

export const connectToSocket = (server: HttpServer): TypedServer => {
  const io: TypedServer = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      allowedHeaders: ["*"],
    },
  });

  void getWorker();

  io.on("connection", (socket: TypedSocket) => {
    socket.on("join-call", async (path: string, username?: string) => {
      // checks whether the room exists or not
      if (connections[path] === undefined) {
        connections[path] = []; //creating a new room
      }
      if(usernames[path] === undefined){
        usernames[path] = {};
      }
      if (!connections[path].includes(socket.id)) {
        connections[path].push(socket.id); //adding the user to the room
      }

      usernames[path][socket.id] =
        username?.trim() || `Peer ${socket.id.slice(0, 6)}`;

      const room = await getOrCreateRoom(path);
      getOrcreatePeer(room, socket.id);

      timeOnline[socket.id] = new Date(); // records the exact timestamp of connected user.

      // loops through all the users currently in the room and notifies that someone entered the room.
      for (const targetId of connections[path]) {
        io.to(targetId).emit(
          "user-joined",
          socket.id,
          connections[path],
          usernames[path],
        );
      }

      // checks if there were any previous messages before the user joined, if there were then all the messages are added
      if (messages[path] !== undefined) {
        for (const msg of messages[path]) {
          io.to(socket.id).emit(
            "chat-message",
            msg.data,
            msg.sender,
            msg["socket-id-sender"],
          );
        }
      }
    });

    socket.on(
      "signal",
      async (
        payload: SignalRequest | string,
        extraOrAck?: unknown,
        ack?: (res: unknown) => void,
      ) => {
        if (typeof payload === "string") {
          io.to(payload).emit("signal", socket.id, extraOrAck);
          return;
        }

        const callback =
          typeof extraOrAck === "function"
            ? (extraOrAck as (res: unknown) => void)
            : ack;

        try {
          const { roomId, action } = payload;
          const room = await getOrCreateRoom(roomId);
          const peer = getOrcreatePeer(room, socket.id);

          if (action === "getRouterRtpCapabilities") {
            callback?.({ rtpCapabilities: room.router.rtpCapabilities });
            return;
          }

          if (action === "createWebRtcTransport") {
            const transport = await room.router.createWebRtcTransport({
              listenInfos: [
                {
                  protocol: "udp",
                  ip: listenIp,
                  announcedAddress: announcedIp,
                },
              ],
              enableUdp: true,
              enableTcp: true,
              preferUdp: true,
            });

            if (
              !transport.iceCandidates ||
              transport.iceCandidates.length === 0
            ) {
              throw new Error(
                `No ICE Candidates generated(listenIp=${listenIp}, announcedIp=${announcedIp})`,
              );
            }

            peer.transports.set(transport.id, transport);

            callback?.({
              params: {
                id: transport.id,
                iceParameters: transport.iceParameters,
                iceCandidates: transport.iceCandidates,
                dtlsParameters: transport.dtlsParameters,
              },
            });
            return;
          }

          if (action === "connectTransport") {
            const transport = peer.transports.get(payload.transportId ?? "");
            if (!transport || !payload.dtlsParameters) {
              throw new Error("Transport or dtlsParameters missing");
            }
            await transport.connect({ dtlsParameters: payload.dtlsParameters });
            callback?.({ connected: true });
            return;
          }

          if (action === "produce") {
            const transport = peer.transports.get(payload.transportId ?? "");
            if (!transport || !payload.kind || !payload.rtpParameters) {
              throw new Error("Transport, kind, or rtpParameters missing");
            }

            const producer = await transport.produce({
              kind: payload.kind,
              rtpParameters: payload.rtpParameters,
            });

            peer.producers.set(producer.id, producer);

            producer.on("transportclose", () => {
              producer.close();
              peer.producers.delete(producer.id);
            });

            const roomSockets = connections[roomId] ?? [];
            for (const targetId of roomSockets) {
              if (targetId !== socket.id) {
                io.to(targetId).emit("new-producer", {
                  peerId: socket.id,
                  producerId: producer.id,
                  kind: producer.kind,
                });
              }
            }
            callback?.({ id: producer.id });
            return;
          }

          if (action === "getProducers") {
            const existingProducers: Array<{
              peerId: string;
              producerId: string;
              kind: msTypes.MediaKind;
            }> = [];

            room.peers.forEach((otherPeer, otherSocketId) => {
              if (otherSocketId === socket.id) return;
              otherPeer.producers.forEach((prod) => {
                existingProducers.push({
                  peerId: otherSocketId,
                  producerId: prod.id,
                  kind: prod.kind,
                });
              });
            });
            callback?.({ producers: existingProducers });
            return;
          }

          if (action === "consume") {
            const transport = peer.transports.get(payload.transportId ?? "");
            if (
              !transport ||
              !payload.producerId ||
              !payload.rtpCapabilities ||
              !room.router.canConsume({
                producerId: payload.producerId,
                rtpCapabilities: payload.rtpCapabilities,
              })
            ) {
              throw new Error("Cannot consume producer");
            }

            const consumer = await transport.consume({
              producerId: payload.producerId,
              rtpCapabilities: payload.rtpCapabilities,
              paused: true,
            });

            peer.consumers.set(consumer.id, consumer);

            consumer.on("transportclose", () => {
              consumer.close();
              peer.consumers.delete(consumer.id);
            });

            consumer.on("producerclose", () => {
              consumer.close();
              peer.consumers.delete(consumer.id);
            });

            callback?.({
              params: {
                id: consumer.id,
                producerId: payload.producerId,
                kind: consumer.kind,
                rtpParameters: consumer.rtpParameters,
              },
            });
            return;
          }
          if (action === "resumeConsumer") {
            const consumer = peer.consumers.get(payload.consumerId ?? "");
            if (!consumer) {
              throw new Error("Consumer not found");
            }
            await consumer.resume();
            callback?.({ resumed: true });
          }
        } catch (err) {
          callback?.({
            error:
              err instanceof Error ? err.message : "Mediasoup signal error",
          });
        }
      },
    );

    socket.on("chat-message", (data: string, sender: string) => {
      // Find which room this socket belongs to
      const matchingRoom = findRoomBySocketId(socket.id);

      // checking if room was found or not
      if (!matchingRoom) return;

      // checking if messages array exists or not for the found room
      if (!messages[matchingRoom]) {
        messages[matchingRoom] = [];
      }

      // Saves message to the history
      messages[matchingRoom].push({
        sender: sender,
        data: data,
        "socket-id-sender": socket.id,
      });

      // Broadcast the message to everyone in the room
      connections[matchingRoom]?.forEach((user) => {
        io.to(user).emit("chat-message", data, sender, socket.id);
      });
    });

    socket.on("disconnect", () => {
      // Calculating timeSpent on the call
      const joinedAt = timeOnline[socket.id];
      const timeSpent = joinedAt
        ? Math.abs(Date.now() - joinedAt.getTime())
        : 0;

      console.log(`User ${socket.id} disconnected after ${timeSpent} ms`);

      delete timeOnline[socket.id];

      // Finding Room in which the socket belongs to
      const matchingRoom = findRoomBySocketId(socket.id);
      if (matchingRoom) {
        cleanupPeerMedia(matchingRoom, socket.id);
      }

      if (matchingRoom && connections[matchingRoom]) {
        // Removing the user from the room.
        connections[matchingRoom] = connections[matchingRoom].filter(
          (id) => id !== socket.id,
        );

        delete usernames[matchingRoom]?.[socket.id];

        // Notifying everybody else in the room
        connections[matchingRoom].forEach((user) => {
          io.to(user).emit(
            "user-left",
            socket.id,
            connections[matchingRoom],
            usernames[matchingRoom],
          );
        });

        // Checking if the room is empty if empty delete it.
        if (connections[matchingRoom].length === 0) {
          delete connections[matchingRoom];
          delete messages[matchingRoom];
          delete usernames[matchingRoom];
        }
      }
    });
  });
  return io;
};
