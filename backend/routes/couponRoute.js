import express from "express";
import { createCoupon, applyCoupon,listCoupons, toggleCoupon, deleteCoupon } from "../controllers/couponController.js";
import adminAuth from "../middleware/adminAuth.js";
import authUser from "../middleware/auth.js";

const router = express.Router();

router.post('/create', adminAuth, createCoupon);
router.post('/apply', authUser, applyCoupon);
router.get('/list', adminAuth, listCoupons);
router.post('/delete', adminAuth, deleteCoupon);
router.post('/toggle', adminAuth, toggleCoupon);
export default router;