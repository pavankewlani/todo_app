import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import sendEmail from "../utils/sendEmail.js";

export const register = async (req, res) => {
    const { name, email, password, role } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);
    // // Simplest and often best approach: let bcrypt handle the rounds
    // const hashedPassword = await bcrypt.hash(password, await bcrypt.genSalt());

    // {
    // "name": "Person 1",
    // "email": "person1@gmail.com",
    // "password": "123456"
    // }
    //     {
    //     "name": "Admin User",
    //     "email": "admin@gmail.com",
    //     "password": "123456",
    //     "role": "admin"
    // }

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role: role || "user"
    });

    res.json(user);
};

export const login = async (req, res) => {

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return res.status(400).json({ message: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
        return res.status(400).json({ message: "Wrong Password" });
    }

    // { id: user._id } → data stored inside token(user identity)
    // process.env.JWT_SECRET → secret key to sign / verify token
    // { expiresIn: "1d" } → token valid for 1 day

    // "1m" → 1 minute
    // "10m" → 10 minutes
    // "1h" → 1 hour
    // "1d" → 1 day

    const token = jwt.sign(
        { id: user._id, role: user.role }, // include role
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
    res.json({ token });
};

// PUT /api/auth/change-password
// Authorization: Bearer TOKEN

export const changePassword = async (req, res) => {

    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id);

    const isMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isMatch) {
        return res.status(400).json({ message: "Old password is incorrect" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    await user.save();

    res.json({ message: "Password changed successfully" });
};


export const forgotPassword = async (req, res) => {

    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 10 * 60 * 1000;

    await user.save();

    // 🔗 Create Reset Link
    const resetLink = `${process.env.CLIENT_URL}/reset?token=${resetToken}`;

    // 📧 Send Email
    await sendEmail(
        user.email,
        "Password Reset Request",
        `Click this link to reset your password:\n\n${resetLink}\n\nThis link expires in 10 minutes.`
    );

    res.json({
        message: "Password reset link sent to email"
    });
};

// POST /api/auth/reset-password

// {
//   "token": "abc123...",
//   "newPassword": "999999"
// }

export const resetPassword = async (req, res) => {

    const { token, newPassword } = req.body;

    const user = await User.findOne({
        resetToken: token,
        resetTokenExpiry: { $gt: Date.now() }
    });

    if (!user) {
        return res.status(400).json({ message: "Invalid or expired token" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;

    await user.save();

    res.json({ message: "Password reset successful" });
};