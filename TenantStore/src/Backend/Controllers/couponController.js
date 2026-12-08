import couponModel from "../Data/coupons.js";
import productModel from "../Data/products.js";
import { verifyToken } from "../middleware/jwt.js";

async function addCoupon(request, response) {
    try {
        // 1. Verify JWT
        const isTokenValid = verifyToken(request, response)

        if (!isTokenValid) {  return;
        }

        // 2. Read request body
        const couponData = request.body
        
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
        } = couponData;

        // Basic required-field validation
        if (
            !code ||
            !discountType ||
            discountValue == null ||
            !startDate ||
            !expiryDate ||
            usageLimit == null
        ) {
            return response.status(400).json({
                message: "Please provide all required coupon fields."
            })
        }

         if (!["percentage", "fixed"].includes(discountType)) {
            return response.status(400).json({
                message: "Invalid discount type."
            });
        }

        if (!["all", "products", "categories"].includes(applicableTo || "all")) {
            return response.status(400).json({
                message: "Invalid coupon applicability."
            });
        }
        if (
        !Number.isFinite(Number(discountValue)) ||
        Number(discountValue) <= 0 ||
        !Number.isFinite(Number(usageLimit)) ||
        !Number.isInteger(Number(usageLimit)) ||
        Number(usageLimit) <= 0
    ) {
        return response.status(400).json({
            message: "Invalid discount value or usage limit."
        });
    }

    if (
        discountType === "percentage" &&
        Number(discountValue) > 100
    ) {
        return response.status(400).json({
            message: "Percentage discount cannot exceed 100."
        });
    }

        // 4. Prepare applicable products and categories
        const selectedProducts = Array.isArray(productIds)
            ? [...new Set(productIds)]
            : [];

        const selectedCategories = Array.isArray(categories)
            ? [...new Set(
                categories
                    .filter(category => typeof category === "string")
                    .map(category => category.trim())
                    .filter(Boolean)
            )]
            : [];

        const target = applicableTo || "all";

        // 5. Check selected products belong to this tenant
        if (target === "products") {

            if (selectedProducts.length === 0) {
                return response.status(400).json({
                    message: "Select at least one product."
                });
            }

            const ownedProducts = await productModel.find({
                _id: { $in: selectedProducts },
                tenantId: request.tenant.id
            }).select("_id");

            if (ownedProducts.length !== selectedProducts.length) {
                return response.status(400).json({
                    message: "One or more selected products are invalid."
                });
            }
        }
        // 6. Check selected categories belong to this tenant
        if (target === "categories") {

            if (selectedCategories.length === 0) {
                return response.status(400).json({
                    message: "Select at least one category."
                });
            }

            const ownedCategories = await productModel.distinct("category", {
                tenantId: request.tenant.id,
                category: { $in: selectedCategories }
            });

            if (ownedCategories.length !== selectedCategories.length) {
                return response.status(400).json({
                    message: "One or more selected categories are invalid."
                });
            }
        }
        // 7. Create coupon
        const newCoupon = new couponModel({

            code: code.trim().toUpperCase(),

            discountType,
            discountValue: Number(discountValue),

            minOrderAmount: minOrderAmount ?? 0,
            maxDiscountAmount: maxDiscountAmount ?? null,

            startDate: new Date(startDate),
            expiryDate: new Date(expiryDate),

            usageLimit: Number(usageLimit),

            usedCount: 0,
            isActive: false,

            applicableTo: target,

            productIds: target === "products" ? selectedProducts : [],
            categories: target === "categories" ? selectedCategories : [],

            // Never accept tenantId from frontend
            tenantId: request.tenant.id
        });

        const savedCoupon = await newCoupon.save();

        // 8. Success response
        return response.status(201).json({
            message: "Coupon created successfully.",
            coupon: savedCoupon
        });

    } catch (error) {

        console.error("Create coupon error:", error);

        if (error.code === 11000) {
            return response.status(409).json({
                message: "This coupon code already exists."
            });
        }

        if (
            error.name === "ValidationError" ||
            error.name === "CastError" ||
            error instanceof SyntaxError
        ) {
            return response.status(400).json({
                message: error.message || "Invalid coupon data."
            });
        }

        return response.status(500).json({
            message: "Unable to create coupon."
        });
    }
}

export default addCoupon
        