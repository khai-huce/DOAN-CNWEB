import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 }, // 1–5
    comment: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema( {
    name: { type: String, required: true},
    description: { type: String, required: true},
    price: { type: Number, required:true},
    image: { type: Array, required:true},
    category: { type: String, required:true},
    subCategory: { type: String, required:true},
    sizes: { type: Array, required:true},
    bestseller: { type: Boolean},
    date: { type: Number, required: true},

    // REVIEW
    reviews: [reviewSchema],
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },

})

const productModel = mongoose.models.product || mongoose.model("product", productSchema);

export default productModel;

