import Razorpay from "razorpay";
import crypto from "crypto";
import { Course } from "../models/course.models.js";
import { CoursePurchase } from "../models/coursePurchase.model.js";

const getRazorpayClient = () => {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured");
    }

    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    });
};

export const createRazorpay = async (req, res) => {
    try {
        const userId = req.id;
        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({ success: false, message: "courseId is required" });
        }

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ success: false, message: "Course not found" });
        }
        if (!course.isPublished) {
            return res.status(400).json({ success: false, message: "Course is not available for purchase" });
        }

        const options = {
            amount: Math.round(course.price * 100),
            currency: "INR",
            receipt: `course-${courseId}`.slice(0, 40),
            notes: {
                courseId,
                userId
            }
        };

        const razorpay = getRazorpayClient();
        const order = await razorpay.orders.create(options);

        await CoursePurchase.findOneAndUpdate(
            { course: courseId, user: userId, status: "pending" },
            {
                course: courseId,
                user: userId,
                amount: course.price,
                currency: "INR",
                status: "pending",
                paymentMethods: "razorpay",
                paymentId: order.id
            },
            { upsert: true, new: true, runValidators: true }
        );

        return res.status(201).json({
            success: true,
            order,
            course: {
                name: course.title,
                description: course.description
            }
        });
    } catch (error) {
        console.error("Razorpay order creation failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create Razorpay order"
        });
    }
};

export const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        if (!process.env.RAZORPAY_KEY_SECRET) {
            return res.status(503).json({
                success: false,
                message: "Payment verification is not configured"
            });
        }

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                success: false,
                message: "razorpay_order_id, razorpay_payment_id, and razorpay_signature are required"
            });
        }

        const body = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        let isAuthentic = false;
        if (/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
            isAuthentic = crypto.timingSafeEqual(
                Buffer.from(expectedSignature, "hex"),
                Buffer.from(razorpay_signature, "hex")
            );
        }

        if (!isAuthentic) {
            return res.status(400).json({
                success: false,
                message: "Payment verification failed"
            });
        }

        const purchase = await CoursePurchase.findOne({ paymentId: razorpay_order_id });
        if (!purchase) {
            return res.status(404).json({
                success: false,
                message: "Purchase record not found"
            });
        }
        if (purchase.user.toString() !== req.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to verify this purchase"
            });
        }

        purchase.status = "completed";
        purchase.metadata = {
            ...(purchase.metadata ? Object.fromEntries(purchase.metadata) : {}),
            razorpayPaymentId: razorpay_payment_id
        };
        await purchase.save();

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            courseId: purchase.course
        });
    } catch (error) {
        console.error("Razorpay payment verification failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to verify payment"
        });
    }
};
