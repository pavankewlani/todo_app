import Todo from "../models/Todo.js";
import cloudinary from "../config/cloudinary.js";
// GET /api/todos?page=1&limit=5
// GET /api/todos?completed=true
// GET /api/todos?search=task
// GET /api/todos?page=1&limit=5&search=work&completed=false

export const getTodos = async (req, res) => {

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const { completed, search } = req.query;

    let filter = {
        userId: req.user.id,
        deleted: false
    };

    // Filtering -     // Query params always come as STRING → "true" or "false"
    if (completed !== undefined) {
        filter.completed = completed === "true";
    }

    // Search // pattern to search // "i" = case-insensitive (MERN = mern)
    if (search) {
        filter.title = { $regex: search, $options: "i" };
    }

    const todos = await Todo.find(filter)
        .skip(skip)                 // skip previous records
        .limit(limit)               // limit number of results
        .sort({ createdAt: -1 });   // latest first

    const total = await Todo.countDocuments(filter);

    res.json({
        page,
        totalPages: Math.ceil(total / limit),
        total,
        data: todos
    });
};


export const createTodo = async (req, res) => {

    const images = req.files?.map(file => ({
        url: file.path,
        public_id: file.filename
    })) || [];

    const todo = await Todo.create({
        userId: req.user.id,
        title: req.body.title,
        images,
        completed: false
    });

    res.json(todo);
};


export const updateTodo = async (req, res) => {
    try {
        const todo = await Todo.findById(req.params.id);

        if (!todo) {
            return res.status(404).json({ message: "Todo not found" });
        }

        if (todo.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        //  Update title / completed
        if (req.body.title !== undefined) {
            todo.title = req.body.title;
        }

        if (req.body.completed !== undefined) {
            todo.completed = req.body.completed;
        }

        //  REMOVE SELECTED IMAGES
        if (req.body.removeImages) {
            const removeIds = JSON.parse(req.body.removeImages);

            for (let public_id of removeIds) {
                await cloudinary.uploader.destroy(public_id);
            }

            todo.images = todo.images.filter(
                img => !removeIds.includes(img.public_id)
            );
        }

        //  ADD NEW IMAGES
        const newImages = req.files?.map(file => ({
            url: file.path,
            public_id: file.filename
        })) || [];

        todo.images.push(...newImages);

        await todo.save();

        res.json(todo);

    } catch (err) {
        res.status(500).json({ message: "Update failed" });
    }
};


export const deleteTodo = async (req, res) => {
    try {
        const todo = await Todo.findById(req.params.id);

        if (!todo) {
            return res.status(404).json({ message: "Todo not found" });
        }

        if (
            todo.userId.toString() !== req.user.id &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({ message: "Not authorized" });
        }

        //  Delete all images from Cloudinary
        for (let img of todo.images) {
            await cloudinary.uploader.destroy(img.public_id);
        }

        //  Soft delete
        todo.deleted = true;
        await todo.save();

        res.json({ message: "Deleted with images cleanup" });

    } catch (err) {
        res.status(500).json({ message: "Delete failed" });
    }
};

// DELETE /api/todos/:id/image
export const deleteSingleImage = async (req, res) => {
    try {
        const { public_id } = req.body;

        const todo = await Todo.findById(req.params.id);

        if (!todo) return res.status(404).json({ message: "Not found" });

        if (todo.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await cloudinary.uploader.destroy(public_id);

        todo.images = todo.images.filter(
            img => img.public_id !== public_id
        );

        await todo.save();

        res.json(todo);

    } catch (err) {
        res.status(500).json({ message: "Image delete failed" });
    }
};


// export const deleteTodo = async (req, res) => {

//     const todo = await Todo.findByIdAndUpdate(
//         req.params.id,
//         { deleted: true },
//         { returnDocument: "after" }
//     );

//     res.json({
//         message: "Todo Deleted Safely",
//         todo
//     });
// };

