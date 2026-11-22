import mongoose, { Schema, type Model } from "mongoose";

interface IUser {
  name: string;
  username: string;
  password: string;
  token?: string;
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: { type: String, required: true },
  token: { type: String },
});

export const User: Model<IUser> = mongoose.model<IUser>("User", userSchema);
