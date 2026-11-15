import { Server } from "socket.io";

let connections = {};
let messages = {};
let timeOnline = {};

export const connectToSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      allowedHeaders: ["*"]
    }
  });

  io.on("connection", (socket) => {
    socket.on("join-call", (path) => {
      // checks whether the room exists or not
      if (connections[path] === undefined) {
        connections[path] = []; //creating a new room
      }
      connections[path].push(socket.id); //adding the user to the room

      timeOnline[socket.id] = new Date(); // records the exact timestamp of connected user.

      // loops through all the users currently in the room and notifies that someone entered the room.
      for (let a = 0; a < connections[path].length; a++) {
        io.to(connections[path][a]).emit(
          "user-joined",
          socket.id,
          connections[path],
        );
      }

      // checks if there were any previous messages before the user joined, if there were then all the messages are added
      if (messages[path] !== undefined) {
        for (let a = 0; a < messages[path].length; ++a) {
          io.to(socket.id).emit(
            "chat-message",
            messages[path][a]["data"],
            messages[path][a]["sender"],
            messages[path][a]["socket-id-sender"],
          );
        }
      }
    });

    socket.on("signal", (toId, message) => {
      io.to(toId).emit("signal", socket.id, message);
    });

    socket.on("chat-message", (data, sender) => {
      // Find which room this socket belongs to
      const matchingRoom = Object.keys(connections).find((roomKey) =>
        connections[roomKey]?.includes(socket.id),
      );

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
      connections[matchingRoom].forEach((elem) => {
        io.to(elem).emit("chat-message", data, sender, socket.id);
      });
    });

    socket.on("disconnect", () => {
      // Calculating timeSpent on the call
      const timeSpent = timeOnline[socket.id]
        ? Math.abs(new Date() - timeOnline[socket.id])
        : 0;

      console.log(`User ${socket.id} disconnected after ${timeSpent} ms`);

      delete timeOnline[socket.id];

      // Finding Room in which the socket belongs to
      const matchingRoom = Object.keys(connections).find((roomKey) =>
        connections[roomKey]?.includes(socket.id),
      );

      if (matchingRoom) {
        // Removing the user from the room.
        connections[matchingRoom] = connections[matchingRoom].filter(
          (id) => id !== socket.id,
        );

        // Notifying everybody else in the room
        connections[matchingRoom].forEach((elem) => {
          io.to(elem).emit("user-left", socket.id);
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
