import express from "express";
import { register, login, ownerLogin, adminLogin } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/owner-login", ownerLogin);
router.post("/admin-login", adminLogin);

export default router;
