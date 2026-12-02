import type { Request, Response } from "express";
import httpStatus from "http-status";
import { Activity } from "../models/activity.model.js";

export const addToActivity = async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  if (!userId) {
    return res.status(httpStatus.UNAUTHORIZED).json({ message: "Unauthorized" });
  }

  const meetingCode = (req.body as { meetingCode?: string }).meetingCode
    ?.trim()
    .toLowerCase();

  if (!meetingCode || meetingCode.length > 64) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "A valid meeting code is required." });
  }

  try {
    const activity = await Activity.create({ user_id: userId, meetingCode });
    return res.status(httpStatus.CREATED).json({
      message: "Activity added Successfully",
      activity,
    });
  } catch (err) {
    console.log(err instanceof Error ? err.message : String(err));
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Something went wrong" });
  }
};

export const getAllActivity = async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  if (!userId) {
    return res.status(httpStatus.UNAUTHORIZED).json({ message: "Unauthorized" });
  }

  try {
    const activities = await Activity.find({ user_id: userId })
      .sort({ date: -1 })
      .limit(50)
      .lean();
    return res.status(httpStatus.OK).json(activities);
  } catch (err) {
    console.log(err instanceof Error ? err.message : String(err));
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: "Something went wrong" });
  }
};