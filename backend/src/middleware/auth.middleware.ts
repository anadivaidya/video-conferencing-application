import { Request, Response, NextFunction } from "express";
import httpStatus from "http-status";
import jwt from "jsonwebtoken";

export interface JwtUserPayload {
  userId: string;
  username: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtUserPayload;
    }
  }
}

export const verifyToken = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(httpStatus.UNAUTHORIZED)
      .json({ message: "JWT secret is not configured" });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({message: "JWT Secret is not configured"})
  }
  const token = authHeader.slice(7).trim();

  try {
    const decoded = jwt.verify(token, secret) as JwtUserPayload;
    req.user = {
      userId: decoded.userId,
      username: decoded.username,
    };
    return next();
  } catch {
    return res
      .status(httpStatus.UNAUTHORIZED)
      .json({ message: "Token is invalid or expired. " });
  }
};
