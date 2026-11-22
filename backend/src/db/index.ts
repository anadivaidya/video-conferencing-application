import mongoose, { type Mongoose } from "mongoose";

const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error("Failed to connect to MongoDB: MONGO_URI is not defined");
    process.exit(1);
  }
  try {
    const connectionDb: Mongoose = await mongoose.connect(mongoUri);

    console.log(`Mongo DB connected DB Host: ${connectionDb.connection.host}`);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Failed to connect to MongoDB: ", message);
    process.exit(1);
  }
};

export default connectDB;
