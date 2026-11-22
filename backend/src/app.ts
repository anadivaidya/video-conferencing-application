import dotenv from "dotenv";
dotenv.config({
  path: "./.env",
});
import express from "express";
import { createServer } from "node:http";
import cors from "cors";
import userRoutes from "./routes/users.routes.js";
import { connectToSocket } from "./controllers/socketManager.js";
import connectDB from "./db/index.js";

const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.set("port", process.env.PORT || 8000);

app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ limit: "40kb", extended: true }));
app.use("/api/v1/users", userRoutes);

const start = async () => {
  try {
    await connectDB();

    server.listen(app.get("port"), () => {
      console.log(`Listening on Port ${app.get("port")} `);
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Failed to connect to MongoDB: ", message);
    process.exit(1);
  }
};

start();
