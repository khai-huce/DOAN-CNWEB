import userModel from "../models/userModel.js"
import bycrypt from "bcrypt"
import jwt from 'jsonwebtoken'
import validator from "validator";


const createToken = (id) =>{
    return jwt.sign({id}, process.env.JWT_SECRET)
}

// Route for user login
const loginUser = async (req, res)=> {

    try {

        const { email, password} = req.body;

        const user = await userModel.findOne({email});

        if (!user) {

            return res.json({success: false, message:"User doesn't exists"})
            
        }

        const isMath = await bycrypt.compare(password, user.password);

        if (isMath) {

            // 🔥 CHECK ADMIN THEO EMAIL + PASSWORD
            const isAdmin =
                email === process.env.ADMIN_EMAIL &&
                password === process.env.ADMIN_PASSWORD;
        
            // tạo token kèm isAdmin
            const token = jwt.sign(
                { id: user._id, isAdmin },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );
        
            res.json({
                success: true,
                token,
                isAdmin
            });
        
        }

        else {
            res.json({ success: false, message:'Invalid credentials'})
        }
        
    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
        
    }

}

// Route for user register
const registerUser = async (req, res)=>{
    try {
        const { name, email, password } = req.body;
        // kiểm tra người dùng tồn tại hay chưa
        const exists = await userModel.findOne({email});
        if (exists) {

            return res.json({success: false, message:"User already exists"})
            
        }

        // xác thực định dạng email và mật khẩu mạnh
        if (!validator.isEmail(email)) {

            return res.json({success: false, message:"Please enter a valid email"})

        }

        if (password.length < 8) {

            return res.json({success: false, message:"Please enter a strong password"})

        }

        // hashing user password(băm mk)
        const salt = await bycrypt.genSalt(10)
        const hashedPassword = await bycrypt.hash(password, salt)

        const newUser = new userModel({
            name,
            email,
            password:hashedPassword
        })

        const user = await newUser.save()

        const token = createToken(user._id)

        res.json({success:true, token})
        
    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
        
    }

}

// Route for admin login
const adminLogin = async (req, res)=>{
    try {

        const { email, password}= req.body

        if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
            const token = jwt.sign(email + password, process.env.JWT_SECRET);
            res.json({ success: true, token})
            
        } else{

            res.json({ success:false, message:"Invalid credentials"})
        }
        
    } catch (error) {
        console.log(error);
        res.json({success:false, message:error.message})
        
    }

}

export { loginUser, registerUser, adminLogin}