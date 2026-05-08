import { useState, useEffect } from "react";
import API from "../api/axios";
import { toast } from "react-toastify";

export default function TodoForm({ refresh, editTodo, onClose }) {

    const isEdit = !!editTodo;

    const [title, setTitle] = useState("");
    const [images, setImages] = useState([]);
    const [preview, setPreview] = useState([]);
    const [removeImages, setRemoveImages] = useState([]);

    // PREFILL
    useEffect(() => {
        if (editTodo) {
            setTitle(editTodo.title);
        }
    }, [editTodo]);

    // 🔥 IMAGE COMPRESS
    const compressToWebP = (file, maxSizeKB = 40) => {
        return new Promise((resolve) => {
            const img = new Image();
            const reader = new FileReader();

            reader.readAsDataURL(file);
            reader.onload = (e) => (img.src = e.target.result);

            img.onload = () => {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");

                let width = img.width;
                let height = img.height;

                const MAX_DIM = 1000;
                if (width > MAX_DIM || height > MAX_DIM) {
                    const scale = Math.min(MAX_DIM / width, MAX_DIM / height);
                    width *= scale;
                    height *= scale;
                }

                canvas.width = width;
                canvas.height = height;

                ctx.drawImage(img, 0, 0, width, height);

                let quality = 0.8;

                const compress = () => {
                    canvas.toBlob((blob) => {
                        if (!blob) return;

                        const sizeKB = blob.size / 1024;

                        if (sizeKB <= maxSizeKB || quality <= 0.1) {
                            const newFile = new File(
                                [blob],
                                file.name.replace(/\.[^/.]+$/, "") + ".webp",
                                { type: "image/webp" }
                            );
                            resolve(newFile);
                        } else {
                            quality -= 0.1;
                            compress();
                        }
                    }, "image/webp", quality);
                };

                compress();
            };
        });
    };

    const handleImages = async (e) => {
        const files = Array.from(e.target.files);

        try {
            const compressed = await Promise.all(
                files.map(file => compressToWebP(file))
            );

            setImages(compressed);
            setPreview(compressed.map(f => URL.createObjectURL(f)));

            toast.success("Images optimized ");
        } catch {
            toast.error("Image processing failed");
        }
    };

    const toggleRemove = (id) => {
        setRemoveImages(prev =>
            prev.includes(id)
                ? prev.filter(i => i !== id)
                : [...prev, id]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!title.trim()) return toast.warning("Enter a task");

        try {
            const formData = new FormData();
            formData.append("title", title);

            images.forEach(img => formData.append("images", img));

            if (isEdit) {
                formData.append("removeImages", JSON.stringify(removeImages));

                await API.put(`/todos/${editTodo._id}`, formData);
                toast.success("Todo updated");
            } else {
                await API.post("/todos", formData);
                toast.success("Todo added");
            }

            //  RESET
            setTitle("");
            setImages([]);
            setPreview([]);
            setRemoveImages([]);

            refresh();

            //  CLOSE MODAL FOR BOTH ADD + EDIT
            if (onClose) onClose();

        } catch {
            toast.error(isEdit ? "Update failed" : "Upload failed");
        }
    };


    return (
        <form onSubmit={handleSubmit}>

            <h5 className="mb-3 fw-bold">
                {isEdit ? "✏️ Edit Todo" : "➕ Add Todo"}
            </h5>

            <input
                className="form-control mb-2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter task..."
            />

            {/* EXISTING IMAGES */}
            {isEdit && editTodo.images?.length > 0 && (
                <div className="mb-2">
                    <strong>Existing</strong>
                    <div className="d-flex gap-2 flex-wrap">
                        {editTodo.images.map(img => (
                            <div key={img.public_id} style={{ position: "relative" }}>
                                <img src={img.url} width="70" height="70"
                                    style={{
                                        borderRadius: "6px",
                                        opacity: removeImages.includes(img.public_id) ? 0.4 : 1
                                    }}
                                />
                                <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    style={{ position: "absolute", top: 0, right: 0 }}
                                    onClick={() => toggleRemove(img.public_id)}
                                >
                                    ✖
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <input
                type="file"
                multiple
                className="form-control mb-2"
                onChange={handleImages}
            />

            <div className="d-flex gap-2 flex-wrap">
                {preview.map((src, i) => (
                    <img key={i} src={src} width="70" height="70" />
                ))}
            </div>

            <div className="d-flex gap-2 mt-3">
                <button className="btn btn-success">
                    {isEdit ? "Update" : "Add"}
                </button>

                {isEdit && (
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onClose}
                    >
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}