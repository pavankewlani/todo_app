import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

const formatTimestamp = () => {
    const now = new Date();

    const pad = (n) => n.toString().padStart(2, "0");

    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_` +
        `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}-${now.getMilliseconds()}`;
};

const storage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
        const originalName = file.originalname.split(".")[0];

        return {
            folder: "notes-images",
            public_id: `${originalName}_${formatTimestamp()}`, //  HUMAN readable
        };
    }
});

const upload = multer({ storage });

export default upload;