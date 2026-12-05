
import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({

    // Coupon code entered by the customer
    code: {
        type: String,
        required: true,
        trim: true,
        uppercase: true,
        minlength: 3,
        maxlength: 30,
        match: /^[A-Z0-9_-]+$/
    },

    // Percentage or fixed amount discount
    discountType: {
        type: String,
        required: true,
        enum: ["percentage", "fixed"]
    },

    discountValue: {
        type: Number,
        required: true,
        min: 0.01
    },

    // Minimum cart value required to use coupon
    minOrderAmount: {
        type: Number,
        default: 0,
        min: 0
    },

    // Maximum discount allowed for percentage coupons
    maxDiscountAmount: {
        type: Number,
        default: null,
        min: 0.01
    },

    // Coupon validity
    startDate: {
        type: Date,
        required: true
    },

    expiryDate: {
        type: Date,
        required: true
    },

    // Maximum number of times coupon can be used
    usageLimit: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isInteger,
            message: "Usage limit must be a whole number."
        }
    },

    // Number of times coupon has been used
    usedCount: {
        type: Number,
        default: 0,
        min: 0
    },

    // Coupon activation status
    isActive: {
        type: Boolean,
        default: false
    },

    // Products or categories where coupon applies
    applicableTo: {
        type: String,
        enum: ["all", "products", "categories"],
        default: "all"
    },

    productIds: {
        type: [String],
        default: []
    },

    categories: {
        type: [String],
        default: []
    },

    // Tenant ownership
    tenantId: {
        type: String,
        required: true
    }

}, {
    collection: "Tenant_Coupons",
    timestamps: true,
    strict: true
});


// Validate relationships between coupon fields before saving to the database
couponSchema.pre("validate", function () {  // .pre registers middleware to run before validation, "Validate":means the middleware runs before Mongoose performs its normal schema validation
        // this refers to the current coupon document being validated
    if (this.startDate && this.expiryDate &&   // Check if both dates are provided
        this.expiryDate <= this.startDate) {
        this.invalidate(
            "expiryDate",
            "Expiry date must be after the start date."
        );
    }

    if (
        this.discountType === "percentage" &&
        this.discountValue > 100
    ) {
        this.invalidate(
            "discountValue",
            "Percentage discount cannot exceed 100."
        );
    }

    if (
        this.discountType === "fixed" &&
        this.maxDiscountAmount != null
    ) {
        this.invalidate(
            "maxDiscountAmount",
            "Maximum discount is only applicable to percentage coupons."
        );
    }

    if (
        this.applicableTo === "products" &&
        this.productIds.length === 0
    ) {
        this.invalidate(
            "productIds",
            "Select at least one applicable product."
        );
    }

    if (
        this.applicableTo === "categories" &&
        this.categories.length === 0
    ) {
        this.invalidate(
            "categories",
            "Select at least one applicable category."
        );
    }

    if (this.usedCount > this.usageLimit) {
        this.invalidate(
            "usedCount",
            "Used count cannot exceed the usage limit."
        );
    }
});


// A coupon code must be unique within its tenant
couponSchema.index(
    { tenantId: 1, code: 1 },
    { unique: true }
);

const couponModel = mongoose.model(
    "Tenant_Coupons",
    couponSchema,
    "Tenant_Coupons"
);

export default couponModel;
