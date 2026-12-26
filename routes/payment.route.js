import express from "express";
import { isAuthenticated } from "../middleware/auth.middleware.js";
import { createRazorpay, verifyPayment } from "../controllers/razorpay.controller.js";

const router = express.Router();

router.post("/create-order", isAuthenticated, createRazorpay);
router.post("/verify", isAuthenticated, verifyPayment);

export default router;
