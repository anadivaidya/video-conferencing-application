import { Router } from "express";
import { register, login } from "../controllers/user.controller.js";
import {
  addToActivity,
  getAllActivity,
} from "../controllers/activity.controller.js";

const router = Router();

router.route("/login").post(login);
router.route("/register").post(register);
router.route("/add-to-activity").post(addToActivity);
router.route("/get-all-activity").get(getAllActivity);

export default router;
