import couponModel from "../Data/coupons.js";
import productModel from "../Data/products.js";

// CREATE COUPON
export async function createCoupon(req, res) {
    try {
        const {
            code,
            discountType,
            discountValue,
            minOrderAmount,
            maxDiscountAmount,
            startDate,
            expiryDate,
            usageLimit,
            applicableTo,
            productIds,
            categories
        } = req.body

        // Basic required-field validation
        if (
            !code ||
            !discountType ||
            discountValue == null ||
            !startDate ||
            !expiryDate ||
            usageLimit == null
        ) {
            return res.status(400).json({
                message: "Please provide all required coupon fields."
            })
        }
