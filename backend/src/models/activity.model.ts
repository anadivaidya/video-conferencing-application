import mongoose, { Schema, type Model } from "mongoose";

export interface IActivity {
  user_id: string;
  meetingCode: string;
  date: Date;
  createdAt?: Date;
  updatedAt?: Date;
}
const activitySchema = new Schema<IActivity>(
  {
    user_id: { type: String, required: true },
    meetingCode: { type: String, required: true,  trim: true, lowercase: true, maxlength: 64},
    date: { type: Date, default: Date.now, required: true },
  },
  { timestamps: true },
);

activitySchema.index({ user_id: 1, date: -1 });

export const Activity: Model<IActivity> = mongoose.model<IActivity>(
  "Activity",
  activitySchema,
);
