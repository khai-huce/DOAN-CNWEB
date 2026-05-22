import orderModel from "../models/orderModel.js"
import userModel from "../models/userModel.js"
import couponModel from "../models/couponModel.js";
import Srtipe from "stripe"



const currency = 'vnd';

//khởi tạo cổng thanh toán
const stripe =  new Srtipe(process.env.STRIPE_SECRET_KEY)

// Đặt hàng bằng phương thức COD
const placeOrder = async (req, res) => {
    try {
    
      const {
        userId,
        items,
        amount,
        address,
        couponCode,
        delivery_fee,
      } = req.body;
  
      if (!userId || !items || !amount || !address) {
        return res.json({
          success: false,
          message: "Missing required order data",
        });
      }
  
      let discountAmount = 0;
      let appliedCoupon = null;
      let finalAmount = amount + delivery_fee;
  
      // ================= COUPON CHECK =================
      if (couponCode) {
        const coupon = await couponModel.findOne({
          code: couponCode.toUpperCase(),
          isActive: true,
        });
  
        if (!coupon) {
          return res.json({ success: false, message: "Invalid coupon" });
        }
  
        if (coupon.expireAt < new Date()) {
          coupon.isActive = false;
          await coupon.save();
          return res.json({ success: false, message: "Coupon expired" });
        }
  
        if (coupon.usedCount >= coupon.maxUsage) {
          coupon.isActive = false;
          await coupon.save();
          return res.json({ success: false, message: "Coupon limit reached" });
        }
  
        // FIX: ObjectId vs string
        const alreadyUsed = coupon.usedBy.some(
          (id) => id.toString() === userId
        );
  
        if (alreadyUsed) {
          return res.json({
            success: false,
            message: "Coupon already used",
          });
        }
  
        if (amount < coupon.minOrder) {
          return res.json({
            success: false,
            message: `Minimum order ${coupon.minOrder}`,
          });
        }
  
        // ===== CALCULATE DISCOUNT =====
        discountAmount =
          coupon.discountType === "percent"
            ? (amount * coupon.discountValue) / 100
            : coupon.discountValue;
  
        finalAmount = amount - discountAmount + delivery_fee;
        appliedCoupon = coupon.code;
  
        // ===== UPDATE COUPON =====
        coupon.usedCount += 1;
        coupon.usedBy.push(userId);
  
        if (coupon.usedCount >= coupon.maxUsage) {
          coupon.isActive = false;
        }
  
        await coupon.save();
      }
  
      // ================= CREATE ORDER =================
      const orderData = {
        userId,
        items,
        amount,
        discountAmount,
        delivery_fee,
        finalAmount,
        appliedCoupon,
        address,
        
        paymentMethod: "COD",
        payment: false,
        date: Date.now(),
      };
  
      const newOrder = await orderModel.create(orderData);
  
      // ================= CLEAR CART =================
      await userModel.findByIdAndUpdate(userId, { cartData: {} });
  
      res.json({
        success: true,
        message: "Order Placed",
        order: newOrder,
      });
    } catch (error) {
      console.log(" PLACE ORDER ERROR:", error);
      res.json({ success: false, message: error.message });
    }
  };

// Đặt hàng bằng phương thức Stripe
const placeOrderStripe = async (req, res)=>{
    try {
        const {
            userId,
            items,
            amount,
            address,
            couponCode,
            delivery_fee,
          } = req.body;
        const { origin } = req.headers;

        if (!userId || !items || !amount || !address) {
            return res.json({
              success: false,
              message: "Missing required order data",
            });
          }
      
          let discountAmount = 0;
          let appliedCoupon = null;
          let finalAmount = amount + delivery_fee;
      
          // ================= COUPON CHECK =================
          if (couponCode) {
            const coupon = await couponModel.findOne({
              code: couponCode.toUpperCase(),
              isActive: true,
            });
      
            if (!coupon) {
              return res.json({ success: false, message: "Invalid coupon" });
            }
      
            if (coupon.expireAt < new Date()) {
              coupon.isActive = false;
              await coupon.save();
              return res.json({ success: false, message: "Coupon expired" });
            }
      
            if (coupon.usedCount >= coupon.maxUsage) {
              coupon.isActive = false;
              await coupon.save();
              return res.json({ success: false, message: "Coupon limit reached" });
            }
      
            // FIX: ObjectId vs string
            const alreadyUsed = coupon.usedBy.some(
              (id) => id.toString() === userId
            );
      
            if (alreadyUsed) {
              return res.json({
                success: false,
                message: "Coupon already used",
              });
            }
      
            if (amount < coupon.minOrder) {
              return res.json({
                success: false,
                message: `Minimum order ${coupon.minOrder}`,
              });
            }
      
            // ===== CALCULATE DISCOUNT =====
            discountAmount =
              coupon.discountType === "percent"
                ? (amount * coupon.discountValue) / 100
                : coupon.discountValue;
      
            finalAmount = amount - discountAmount + delivery_fee;
            appliedCoupon = coupon.code;
      
            // ===== UPDATE COUPON =====
            coupon.usedCount += 1;
            coupon.usedBy.push(userId);
      
            if (coupon.usedCount >= coupon.maxUsage) {
              coupon.isActive = false;
            }
      
            await coupon.save();
          }
      
          // ================= CREATE ORDER =================
          const orderData = {
            userId,
            items,
            amount,
            discountAmount,
            delivery_fee,
            finalAmount,
            appliedCoupon,
            address,
            
            paymentMethod: "Stripe",
            payment: false,
            date: Date.now(),
          };

          const newOrder = await orderModel.create(orderData);
          await newOrder.save();

          const line_items = items.map((item)=> ({
            price_data:{
                currency: currency,
                product_data:{
                    name: item.name,
                    
                },
                unit_amount: Math.round((item.price - (discountAmount/items.length)) * 1000)
            },
            quantity: item.quantity
          }))

          line_items.push({
            price_data:{
                currency: currency,
                product_data:{
                    name: 'Delivery Charges'
                    
                },
                unit_amount: delivery_fee * 1000
            },
            quantity: 1

          })

          const session = await stripe.checkout.sessions.create({
            success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url: `${origin}/verify?canceled=false&orderId=${newOrder._id}`,
            line_items,
            mode: 'payment',
          })

          res.json({ success: true, session_url: session.url })
        
    } catch (error) {
        console.log(error);
        res.json({success: false,message:error.message})
    }

}

// verify stripe
const verifyStripe = async (req, res)=>{

  const { orderId, success, userId } = req.body;

  try {
    if (success === 'true') {
      await orderModel.findByIdAndUpdate(orderId, { payment: true })
      await userModel.findByIdAndUpdate(userId, { cartData: {} });
      res.json({ success: true, message:'Payment Successful' })
      
    }
    else{
      await orderModel.findByIdAndDelete(orderId)
      res.json({ success: false, message:'Payment Failed, Order Cancelled' })
    }
    
  } catch (error) {
    console.log(error);
    res.json({success: false,message:error.message})
    
  }
}

// Tất cả dữ liệu đơn hàng cho Admin Panel
const allOrders = async (req, res)=>{
    try {

        const orders = await orderModel.find({})
        res.json({ success: true, orders})
        
    } catch (error) {
        console.log(error);
        res.json({success: false,message:error.message})    
    }

}

// User orders Data cho Forntend
const userOrders = async (req, res)=>{

    try {

        const { userId } = req.body

        const orders = await orderModel.find({ userId })
        res.json({ success: true, orders })

    } catch (error) {
        console.log(error);
        res.json({success: false,message:error.message})
    }

}

// Update order status
const updateStatus = async (req, res)=>{
    try {

        const { orderId, status } = req.body

        await orderModel.findByIdAndUpdate(orderId, { status })
        res.json({ success: true, message:'Status Updated'})

        
    } catch (error) {
        console.log(error);
        res.json({success: false,message:error.message})
        
    }

}

export {verifyStripe, placeOrder,placeOrderStripe, allOrders, userOrders, updateStatus }
