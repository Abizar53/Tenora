import express from "express";
import { addCoupon, getCoupons, deleteCoupon } from "../controllers/couponController.js";
import { verifyToken } from "../middleware/jwt.js";

const router = express.Router();
// Protect all coupon routes
router.use(verifyToken)

// Create a coupon
router.post("/", addCoupon);