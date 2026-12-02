import { useCallback, useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import * as mediasoupClient from "mediasoup-client";
import type { types as msTypes } from "mediasoup-client";

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  senderSocketId: string;
  timestamp: string;
}

export interface RemoteTrackItem {
  consumerId: string;
  peerId: string;
  producerId: string;
  kind: "audio" | "video";
  track: MediaStreamTrack;
}

type SignalAction =
  | "getRouterRtpCapabilities"
  | "createWebRtcTransport"
  | "connectTransport"
  | "produce"
  | "getProducers"
  | "consume"
  | "resumeConsumer";

interface UseRoomMediaOptions {
  roomId: string;
  username: string;
  localStream: MediaStream | null;
  serverUrl?: string;
}

interface SignalErrorResponse {
  error?: string;
}

const STALE = "STALE_SESSION";

export function useRoomMedia({
  roomId,
  username,
  localStream,
  serverUrl = "http://localhost:8000",
}: UseRoomMediaOptions) {
  const socketRef = useRef<Socket | null>(null);
  const deviceRef = useRef<msTypes.Device | null>(null);
  const sendTransportRef = useRef<msTypes.Transport | null>(null);
  const recvTransportRef = useRef<msTypes.Transport | null>(null);
  const audioProducerRef = useRef<msTypes.Producer | null>(null);
  const videoProducerRef = useRef<msTypes.Producer | null>(null);
  const consumersRef = useRef<Map<string, msTypes.Consumer>>(new Map());
  const consumedProducerIdsRef = useRef<Set<string>>(new Set());

  // Producers announced before the recv transport was ready.
  const pendingProducersRef = useRef<
    Array<{ peerId: string; producerId: string }>
  >([]);
  // Serializes produceStream calls so we never produce the same track twice.
  const produceLockRef = useRef<Promise<void>>(Promise.resolve());
  // Incremented every time the socket effect starts/stops; lets stale async
  // work (e.g. React StrictMode double-run, reconnects) bail out.
  const sessionRef = useRef(0);

  // Always-fresh copies of props, so the socket effect doesn't depend on them.
  const localStreamRef = useRef<MediaStream | null>(localStream);
  const usernameRef = useRef(username);

  // Sync refs in an effect (not during render). This must stay ABOVE the
  // socket effect and the produce effect so the refs are fresh when they run.
  useEffect(() => {
    localStreamRef.current = localStream;
    usernameRef.current = username;
  }, [localStream, username]);

  const [connected, setConnected] = useState(false);
  const [peerIds, setPeerIds] = useState<string[]>([]);
  const [peerNames, setPeerNames] = useState<Record<string, string>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [remoteTracks, setRemoteTracks] = useState<RemoteTrackItem[]>([]);

  const emitSignal = useCallback(
    <T = unknown>(
      action: SignalAction,
      payload: Record<string, unknown> = {},
    ): Promise<T> => {
      return new Promise((resolve, reject) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          reject(new Error("Socket is not connected"));
          return;
        }

        socket.emit(
          "signal",
          { roomId, action, ...payload },
          (res: unknown) => {
            if (typeof res === "object" && res !== null && "error" in res) {
              const errMsg = (res as SignalErrorResponse).error;
              if (errMsg) {
                reject(new Error(errMsg));
                return;
              }
            }
            resolve(res as T);
          },
        );
      });
    },
    [roomId],
  );

  const resetMedia = useCallback(() => {
    audioProducerRef.current?.close();
    videoProducerRef.current?.close();
    audioProducerRef.current = null;
    videoProducerRef.current = null;

    consumersRef.current.forEach((c) => c.close());
    consumersRef.current.clear();
    consumedProducerIdsRef.current.clear();
    pendingProducersRef.current = [];

    sendTransportRef.current?.close();
    recvTransportRef.current?.close();
    sendTransportRef.current = null;
    recvTransportRef.current = null;
    deviceRef.current = null;
    produceLockRef.current = Promise.resolve();
  }, []);

  const consumeProducer = useCallback(
    async (peerId: string, producerId: string) => {
      const device = deviceRef.current;
      const recvTransport = recvTransportRef.current;

      // Not ready yet: remember it and consume once init finishes.
      if (!device || !recvTransport) {
        pendingProducersRef.current.push({ peerId, producerId });
        return;
      }
      if (consumedProducerIdsRef.current.has(producerId)) return;

      consumedProducerIdsRef.current.add(producerId);

      try {
        const { params } = await emitSignal<{
          params: {
            id: string;
            producerId: string;
            kind: "audio" | "video";
            rtpParameters: msTypes.RtpParameters;
          };
        }>("consume", {
          transportId: recvTransport.id,
          producerId,
          rtpCapabilities: device.rtpCapabilities,
        });

        const consumer = await recvTransport.consume({
          id: params.id,
          producerId: params.producerId,
          kind: params.kind,
          rtpParameters: params.rtpParameters,
        });

        consumersRef.current.set(consumer.id, consumer);
        const handleConsumerEnd = () => {
          consumer.close();
          consumersRef.current.delete(consumer.id);
          consumedProducerIdsRef.current.delete(producerId);
          setRemoteTracks((prev) =>
            prev.filter((item) => item.consumerId !== consumer.id),
          );
        };

        consumer.on("transportclose", handleConsumerEnd);
        consumer.on("trackended", handleConsumerEnd);

        await emitSignal("resumeConsumer", { consumerId: consumer.id });

        setRemoteTracks((prev) => [
          ...prev.filter((item) => item.consumerId !== consumer.id),
          {
            consumerId: consumer.id,
            peerId,
            producerId,
            kind: params.kind,
            track: consumer.track,
          },
        ]);
      } catch (err) {
        consumedProducerIdsRef.current.delete(producerId);
        console.error("Failed to consume producer:", producerId, err);
      }
    },
    [emitSignal],
  );

  const initDeviceAndTransports = useCallback(
    async (isStale: () => boolean) => {
      const check = () => {
        if (isStale()) throw new Error(STALE);
      };

      const { rtpCapabilities } = await emitSignal<{
        rtpCapabilities: msTypes.RtpCapabilities;
      }>("getRouterRtpCapabilities");
      check();

      const device = new mediasoupClient.Device();
      await device.load({ routerRtpCapabilities: rtpCapabilities });
      check();
      deviceRef.current = device;

      // Send transport
      const sendRes = await emitSignal<{ params?: msTypes.TransportOptions }>(
        "createWebRtcTransport",
      );
      check();
      if (!sendRes?.params?.iceCandidates?.length) {
        throw new Error("Invalid send transport params: missing iceCandidates");
      }

      const sendTransport = device.createSendTransport(sendRes.params);
      sendTransport.on(
        "connect",
        async ({ dtlsParameters }, callback, errback) => {
          try {
            await emitSignal("connectTransport", {
              transportId: sendTransport.id,
              dtlsParameters,
            });
            callback();
          } catch (err) {
            errback(err as Error);
          }
        },
      );
      sendTransport.on(
        "produce",
        async ({ kind, rtpParameters }, callback, errback) => {
          try {
            const { id } = await emitSignal<{ id: string }>("produce", {
              transportId: sendTransport.id,
              kind,
              rtpParameters,
            });
            callback({ id });
          } catch (err) {
            errback(err as Error);
          }
        },
      );
      sendTransportRef.current = sendTransport;

      // Recv transport
      const recvRes = await emitSignal<{ params?: msTypes.TransportOptions }>(
        "createWebRtcTransport",
      );
      check();
      if (!recvRes?.params?.iceCandidates?.length) {
        throw new Error("Invalid recv transport params: missing iceCandidates");
      }

      const recvTransport = device.createRecvTransport(recvRes.params);
      recvTransport.on(
        "connect",
        async ({ dtlsParameters }, callback, errback) => {
          try {
            await emitSignal("connectTransport", {
              transportId: recvTransport.id,
              dtlsParameters,
            });
            callback();
          } catch (err) {
            errback(err as Error);
          }
        },
      );
      recvTransportRef.current = recvTransport;

      // Producers that already exist in the room
      const { producers = [] } = await emitSignal<{
        producers: Array<{
          peerId: string;
          producerId: string;
          kind: "audio" | "video";
        }>;
      }>("getProducers");
      check();

      for (const prod of producers) {
        await consumeProducer(prod.peerId, prod.producerId);
      }

      // Producers announced via "new-producer" while we were still setting up.
      const pending = pendingProducersRef.current.splice(0);
      for (const p of pending) {
        await consumeProducer(p.peerId, p.producerId);
      }
    },
    [consumeProducer, emitSignal],
  );

  const produceStream = useCallback((stream: MediaStream): Promise<void> => {
    // Chain onto the previous call so two calls can't both pass the null check.
    produceLockRef.current = produceLockRef.current
      .then(async () => {
        const sendTransport = sendTransportRef.current;
        if (!sendTransport) return;

        const audioTrack = stream.getAudioTracks()[0];
        const videoTrack = stream.getVideoTracks()[0];

        if (audioTrack && !audioProducerRef.current) {
          audioProducerRef.current = await sendTransport.produce({
            track: audioTrack,
          });
        }
        if (videoTrack && !videoProducerRef.current) {
          videoProducerRef.current = await sendTransport.produce({
            track: videoTrack,
          });
        }
      })
      .catch((err) => {
        console.error("produceStream error:", err);
      });
    return produceLockRef.current;
  }, []);

  // Socket + mediasoup lifecycle. Depends only on roomId/serverUrl, NOT on
  // username or localStream (those are read through refs).
  useEffect(() => {
    const session = ++sessionRef.current;
    const isStale = () => sessionRef.current !== session;

    const socket = io(serverUrl);
    socketRef.current = socket;

    socket.on("connect", async () => {
      setConnected(true);

      // On a reconnect, start from a clean slate.
      resetMedia();
      setRemoteTracks([]);

      socket.emit("join-call", roomId, usernameRef.current);

      try {
        await initDeviceAndTransports(isStale);
        if (isStale()) return;
        if (localStreamRef.current) {
          await produceStream(localStreamRef.current);
        }
      } catch (err) {
        if (err instanceof Error && err.message === STALE) return;
        console.error("Mediasoup init error:", err);
      }
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on(
      "user-joined",
      (
        _socketId: string,
        clients: string[],
        roomUsername?: Record<string, string>,
      ) => {
        setPeerIds(clients.filter((id) => id !== socket.id));
        if (roomUsername) {
          setPeerNames(roomUsername);
        }
      },
    );

    socket.on(
      "user-left",
      (
        leftSocketId: string,
        clients?: string[],
        roomUsername?: Record<string, string>,
      ) => {
        if (clients) {
          setPeerIds(clients.filter((id) => id !== socket.id));
        } else {
          setPeerIds((prev) => prev.filter((id) => id !== leftSocketId));
        }

        if (roomUsername) {
          setPeerNames(roomUsername);
        } else {
          setPeerNames((prev) => {
            const next = { ...prev };
            delete next[leftSocketId];
            return next;
          });
        }

        setRemoteTracks((prev) =>
          prev.filter((item) => item.peerId !== leftSocketId),
        );
      },
    );

    socket.on(
      "new-producer",
      async ({
        peerId,
        producerId,
      }: {
        peerId: string;
        producerId: string;
        kind: "audio" | "video";
      }) => {
        await consumeProducer(peerId, producerId);
      },
    );

    socket.on(
      "chat-message",
      (data: string, sender: string, senderSocketId: string) => {
        setMessages((prev) => [
          ...prev,
          {
            id: `${senderSocketId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            sender,
            text: data,
            senderSocketId,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ]);
      },
    );

    return () => {
      sessionRef.current++; // invalidates any in-flight init
      resetMedia();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [
    roomId,
    serverUrl,
    initDeviceAndTransports,
    produceStream,
    consumeProducer,
    resetMedia,
  ]);

  // If the stream arrives after transports are ready, produce it now.
  // (If it arrives earlier, the "connect" handler above picks it up from the ref.)
  useEffect(() => {
    if (!localStream || !sendTransportRef.current) return;
    void produceStream(localStream);
  }, [localStream, produceStream]);

  const sendMessage = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !socketRef.current?.connected) return;
    socketRef.current.emit("chat-message", trimmed, usernameRef.current);
  }, []);

  return {
    connected,
    peerIds,
    peerNames,
    messages,
    remoteTracks,
    sendMessage,
    produceStream,
    consumeProducer,
  };
}