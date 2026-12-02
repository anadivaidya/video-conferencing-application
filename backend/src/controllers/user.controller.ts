import type { Request, Response } from "express";
import httpStatus from "http-status";
import { User } from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const register = async (req: Request, res: Response) => {
  const { name, username, password } = req.body as {
    name?: string;
    username?: string;
    password?: string;
  };

  if (!name || !username || !password) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Name, Username and Password are required" });
  }

  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res
        .status(httpStatus.CONFLICT)
        .json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name: name,
      username: username,
      password: hashedPassword,
    });

    await newUser.save();

    return res.status(httpStatus.CREATED).json({ message: "User Registered" });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.log(message);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({ message: "Something went wrong" });
  }
};

const me = async(req: Request, res: Response) => {
  const user = await User.findById(req.user?.userId).select("name username");
  if(!user) return res.status(httpStatus.UNAUTHORIZED).json({message: "User not found"});
  return res.status(httpStatus.OK).json({user});
}

const login = async (req: Request, res: Response) => {
  const JWT_SECRET = process.env.JWT_SECRET as string;
  const { username, password } = req.body as {
    username?: string;
    password?: string;
  };

  if (!username || !password) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Username and password not found" });
  }

  if(!JWT_SECRET){
    return res.status(httpStatus.INTERNAL_SERVER_ERROR).json({message: "JWT not configured."})
  }

  try {
    const user = await User.findOne({ username });
    if (!user || !user.password) {
      return res
        .status(httpStatus.NOT_FOUND)
        .json({ message: "User not found" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Invalid Credentials" });
    }

    const token = jwt.sign({userId: user._id.toString(), username: user.username}, JWT_SECRET, {expiresIn: "1d"});

    return res.status(httpStatus.OK).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.log(message)
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong` });
  }
};

export { login, register, me };
