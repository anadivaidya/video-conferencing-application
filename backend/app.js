import express from 'express';
import {createServer} from 'node:http';
import mongoose from 'mongoose';
import cors from 'cors';

import { connectToSocket } from './src/controllers/socketManager.js';

const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.set("port", (process.env.PORT || 8000))

app.use(cors());

app.use(express.json({limit: "40kb"}))
app.use(express.urlencoded({limit: "40kb", extended: true}))

const start = async() => {
    const connectionDb = await mongoose.connect(process.env.MONGO_URI);

    console.log(`Mongo DB connected DB Host: ${connectionDb.connection.host}`); 

    server.listen(app.get("port"), () => {
        console.log("Listening on Port 8000");
    });
}

start()