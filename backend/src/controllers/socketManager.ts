import { Server as HttpServer } from "node:http";
import { Server, type Socket } from "socket.io";

export interface StoredChatMessage {
  sender: string;
  data: string;
  "socket-id-sender": string;
}

export interface ServerToClientEvents {
  "user-joined": (socketId: string, clients: string[]) => void;
  "user-left": (socketId: string) => void;
  signal: (fromSocketId: string, message: unknown) => void;
  "chat-message": (
    data: string,
    sender: string,
    senderSocketId: string,
  ) => void;
}

export interface ClientToServerEvents {
  "join-call": (path: string) => void;
  signal: (toId: string, message: unknown) => void;
  "chat-message": (data: string, sender: string) => void;
}

export interface InterServerEvents {}

export interface SocketData {}

type TypedSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

type TypedServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

let connections: Record<string, string[]> = {};
let messages: Record<string, StoredChatMessage[]> = {};
let timeOnline: Record<string, Date> = {};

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

  io.on("connection", (socket: TypedSocket) => {
    socket.on("join-call", (path: string) => {
      // checks whether the room exists or not
      if (connections[path] === undefined) {
        connections[path] = []; //creating a new room
      }
      connections[path].push(socket.id); //adding the user to the room

      timeOnline[socket.id] = new Date(); // records the exact timestamp of connected user.

      // loops through all the users currently in the room and notifies that someone entered the room.
      for (let user = 0; user < connections[path].length; user++) {
        const targetId = connections[path][user];
        if (targetId) {
          io.to(targetId).emit("user-joined", socket.id, connections[path]);
        }
      }

      // checks if there were any previous messages before the user joined, if there were then all the messages are added
      if (messages[path] !== undefined) {
        for (let user = 0; user < messages[path].length; ++user) {
          const msg = messages[path][user];
          if (msg) {
            io.to(socket.id).emit(
              "chat-message",
              msg.data,
              msg.sender,
              msg["socket-id-sender"],
            );
          }
        }
      }
    });

    socket.on("signal", (toId: string, message: unknown) => {
      io.to(toId).emit("signal", socket.id, message);
    });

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

      console.log("message", matchingRoom, ":", sender, data);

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

      if (matchingRoom && connections[matchingRoom]) {
        // Removing the user from the room.
        connections[matchingRoom] = connections[matchingRoom].filter(
          (id) => id !== socket.id,
        );

        // Notifying everybody else in the room
        connections[matchingRoom].forEach((user) => {
          io.to(user).emit("user-left", socket.id);
        });

        // Checking if the room is empty if empty delete it.
        if (connections[matchingRoom].length === 0) {
          delete connections[matchingRoom];
          delete messages[matchingRoom];
        }
      }
    });
  });
  return io;
};
