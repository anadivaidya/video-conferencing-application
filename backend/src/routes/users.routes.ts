import { Router } from "express";
import { register, login, me } from "../controllers/user.controller.js";
import {
  addToActivity,
  getAllActivity,
} from "../controllers/activity.controller.js";
import {verifyToken} from "../middleware/auth.middleware.js"

const router = Router();

router.route("/login").post(login);
router.route("/register").post(register);
router.route("/add-to-activity").post(verifyToken, addToActivity);
router.route("/get-all-activity").get(verifyToken, getAllActivity);
router.route("/me").get(verifyToken, me);

export default router;