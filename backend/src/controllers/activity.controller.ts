import type { Request, Response } from "express";
import httpStatus from "http-status";
import { Activity } from "../models/activity.model.js";

export const addToActivity = async (req: Request, res: Response) => {
  const { user_id, meetingCode } = req.body as {
    user_id?: string;
    meetingCode?: string;
  };

  if (!user_id || !meetingCode) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "user_id and meeting code are required." });
  }

  try {
    const newActivity = await Activity.create({
      user_id,
      meetingCode,
    });

    return res.status(httpStatus.CREATED).json({
      message: "Activity added Successfully",
      activity: newActivity,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.log(message);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong` });
  }
};

export const getAllActivity = async (req: Request, res: Response) => {
  try {
    const activities = await Activity.find().sort({ createdAt: -1 });
    return res.status(httpStatus.OK).json(activities);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.log(message);
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Something went wrong" });
  }
};
