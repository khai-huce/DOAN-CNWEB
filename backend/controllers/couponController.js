import couponModel from "../models/couponModel.js";


//CREATE COUPON Ở ADMIN
const createCoupon = async (req, res) => {
  try {
    const {
      code,
      discountType,
      discountValue,
      minOrder,
      maxUsage,
      expireAt
    } = req.body;

    const coupon = await couponModel.create({
      code: code.toUpperCase(),
      discountType,
      discountValue,
      minOrder,
      maxUsage,
      expireAt
    });

    res.json({ success: true, coupon });

  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

//APPLY COUPON Ở CART
const applyCoupon = async (req, res) => {
    const { code, cartTotal } = req.body;
    const userId = req.body.userId;
  
    const coupon = await couponModel.findOne({
      code: code.toUpperCase(),
      isActive: true
    });
  
    if (!coupon) {
      return res.json({ success: false, message: "Invalid coupon" });
    }
  
    if (coupon.expireAt < new Date()) {
      return res.json({ success: false, message: "Coupon expired" });
    }
  
    if (coupon.usedCount >= coupon.maxUsage) {
      return res.json({ success: false, message: "Coupon limit reached" });
    }
  
    if (coupon.usedBy.includes(userId)) {
      return res.json({ success: false, message: "You already used this coupon" });
    }
  
    if (cartTotal < coupon.minOrder) {
      return res.json({
        success: false,
        message: `Minimum order ${coupon.minOrder}`
      });
    }
  
    let discount = 0;
  
    if (coupon.discountType === "percent") {
      discount = (cartTotal * coupon.discountValue) / 100;
    } else {
      discount = coupon.discountValue;
    }
  
    res.json({
      success: true,
      discount,
      finalTotal: cartTotal - discount
    });
  };

  // LIST
const listCoupons = async (req, res) => {
    const coupons = await couponModel.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  };
  
  // TOGGLE ACTIVE
  const toggleCoupon = async (req, res) => {
    const { id } = req.body;
    const coupon = await couponModel.findById(id);
    coupon.isActive = !coupon.isActive;
    await coupon.save();
    res.json({ success: true });
  };
  
  // DELETE
  const deleteCoupon = async (req, res) => {
    await couponModel.findByIdAndDelete(req.body.id);
    res.json({ success: true });
  };

export { createCoupon, applyCoupon, listCoupons, toggleCoupon, deleteCoupon };