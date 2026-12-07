import couponModel from "../Data/coupons.js";
import productModel from "../Data/products.js";

async function addCoupon(request, response) {
    try {
        // 1. Verify JWT
        const isTokenValid = verifyToken(request, response)

        if (!isTokenValid) {  return;
        }
        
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
            return res.status(400).json({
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
       