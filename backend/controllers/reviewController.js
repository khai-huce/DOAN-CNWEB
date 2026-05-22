import productModel from "../models/productModel.js";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

const addReview = async (req, res) => {
    try {
        const { productId, rating, comment } = req.body;
        const userId = req.body.userId;

        if (!rating || !comment) {
            return res.json({ success: false, message: "Missing data" });
        }

        // 1. Check đã mua + delivered
        const hasPurchased = await orderModel.findOne({
            userId,
            "items._id": productId,
            status: "Delivered"
        });

        if (!hasPurchased) {
            return res.json({
                success: false,
                message: "You must purchase this product to review"
            });
        }

        // 2. Lấy user
        const user = await userModel.findById(userId).select("name");

        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        // 3. Lấy product
        const product = await productModel.findById(productId);

        if (!product) {
            return res.json({ success: false, message: "Product not found" });
        }

        // 4. Push review
        product.reviews.push({
            userId,
            name: user.name,
            rating,
            comment,
            
        });

        // Update stats
        product.totalReviews = product.reviews.length;

        const totalRating = product.reviews.reduce(
            (sum, r) => sum + r.rating,
            0
        );

        product.averageRating = Math.round((totalRating / product.totalReviews) * 10) / 10;

        await product.save();

        const newReview = product.reviews[product.reviews.length - 1];

        res.json({
            success: true,
            review: newReview
        });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};

export { addReview };