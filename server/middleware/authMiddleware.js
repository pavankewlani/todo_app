import jwt from "jsonwebtoken";

const protect = (req, res, next) => {

    const token = req.headers.authorization;

    // If token is missing → ❌ block request
    if (!token) {
        return res.status(401).json({ message: "No token" });
    }

    try {
        const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET);
        // -> token.split(" ")[1]
        // Extract actual token
        // (Bearer abc123 → abc123)

        // jwt.verify(token, process.env.JWT_SECRET)
        //   If valid → returns decoded data (like user id)
        // ❌ If invalid → throws error

        req.user = decoded;

        next();

    } catch (error) {
        res.status(401).json({ message: "Invalid Token" });
    }
};

export default protect;