import mongoose, { Schema, type Model } from "mongoose";

export interface IMeeting {
  user_id: string;
  meetingCode: string;
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

const meetingSchema = new Schema<IMeeting>(
  {
    user_id: { type: String },
    meetingCode: { type: String, required: true },
    date: { type: Date, defalut: Date.now, required: true },
  },
  { timestamps: true },
);

meetingSchema.index({user_id: 1, date: -1})

export const Meeting: Model<IMeeting> = mongoose.model<IMeeting>(
  "Meeting",
  meetingSchema,
);
