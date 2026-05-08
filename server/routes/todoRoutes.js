import express from "express";

import {
    getTodos,
    createTodo,
    updateTodo,
    deleteTodo,
    deleteSingleImage
} from "../controllers/todoController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import upload from "../middleware/upload.js";


const router = express.Router();

router.get("/", protect, getTodos);
router.post("/", protect, upload.array("images", 5), createTodo);
router.put("/:id", protect, upload.array("images", 5), updateTodo);
router.delete("/:id", protect, deleteTodo);
router.delete("/:id/image", protect, deleteSingleImage);

export default router;