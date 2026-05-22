import subscribeModel from "../models/subscribeModel.js";
import couponModel from "../models/couponModel.js";

const subscribeEmail = async (req, res) => {
    const { email } = req.body;

  await subscribeModel.findOneAndUpdate(
    { email },
    { email },
    { upsert: true }
  );

  // trả coupon đang active
  const coupons = await couponModel.find({
    isActive: true,
    expireAt: { $gt: new Date() }
  }).select("code discountType discountValue");

  res.json({ success: true, coupons });
};

export { subscribeEmail };