import mongoose from "mongoose";
const connectDB = async () => {
  try {
    const connectionDb = await mongoose.connect(process.env.MONGO_URI);

    console.log(`Mongo DB connected DB Host: ${connectionDb.connection.host}`);
  } catch (err) {
    console.error("Failed to connect to MongoDB: ", err.message);
    process.exit(1);
  }
};

export default connectDB;