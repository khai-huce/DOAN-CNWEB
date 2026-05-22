import mongoose from "mongoose";

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },

  discountType: {
    type: String,
    enum: ["percent", "fixed"],
    required: true
  },

  discountValue: { type: Number, required: true },

  minOrder: { type: Number, default: 0 },

  maxUsage: { type: Number, default: 1 },
  usedCount: { type: Number, default: 0 },

  usedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],

  expireAt: { type: Date, required: true },

  isActive: { type: Boolean, default: true }

}, { timestamps: true });

const couponModel = mongoose.models.coupon || mongoose.model('coupon', couponSchema)
export default couponModel;