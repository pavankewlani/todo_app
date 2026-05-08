import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: String,
    email: {
        type: String,
        unique: true
    },
    password: String,

    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },

    resetToken: String,
    resetTokenExpiry: Date

}, { timestamps: true });

// ================To Remove __v ==============

// const userSchema = new mongoose.Schema({
//     name: String,
//     email: {
//         type: String,
//         unique: true
//     },
//     password: String
// }, {
//     timestamps: true,
//     versionKey: false // This line removes the __v field
// });


export default mongoose.model("User", userSchema);