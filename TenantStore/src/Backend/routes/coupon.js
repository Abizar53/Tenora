import express from "express";
import { addCoupon, getCoupons, deleteCoupon } from "../controllers/couponController.js";
import { verifyExpressToken } from "../middleware/jwt.js";

const router = express.Router();
// Protect all coupon routes
router.use(verifyExpressToken)

// Create a coupon
router.post("/", addCoupon);