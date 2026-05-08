import API from "../api/axios";
import { toast } from "react-toastify";
import { useState } from "react";
import Modal from "./Modal";

export default function TodoList({ todos, refresh, onEdit }) {

    const [viewer, setViewer] = useState({
        open: false,
        images: [],
        index: 0
    });

    const openViewer = (images, index) => {
        setViewer({
            open: true,
            images,
            index
        });
    };

    const closeViewer = () => {
        setViewer({ open: false, images: [], index: 0 });
    };

    const nextImage = () => {
        setViewer((prev) => ({
            ...prev,
            index: (prev.index + 1) % prev.images.length
        }));
    };

    const prevImage = () => {
        setViewer((prev) => ({
            ...prev,
            index:
                (prev.index - 1 + prev.images.length) %
                prev.images.length
        }));
    };

    const toggle = async (todo) => {
        try {
            await API.put(`/todos/${todo._id}`, {
                completed: !todo.completed
            });
            toast.info("Updated");
            refresh();
        } catch {
            toast.error("Update failed");
        }
    };

    const deleteTodo = async (id) => {
        try {
            await API.delete(`/todos/${id}`);
            toast.success("Deleted");
            refresh();
        } catch {
            toast.error("Delete failed");
        }
    };

    if (todos.length === 0) {
        return (
            <div className="text-center text-muted mt-3">
                No todos found
            </div>
        );
    }

    return (
        <>
            <div className="row">
                {todos.map((t) => (
                    <div className="col-md-6 mb-3" key={t._id}>
                        <div className="card shadow-sm p-3 h-100">

                            {/* TITLE */}
                            <div
                                onClick={() => toggle(t)}
                                style={{ cursor: "pointer" }}
                                className={t.completed
                                    ? "text-decoration-line-through text-muted"
                                    : ""}
                            >
                                <strong>{t.title}</strong>
                            </div>

                            {/* IMAGES */}
                            {t.images?.length > 0 && (
                                <div className="d-flex gap-2 mt-2 flex-wrap">
                                    {t.images.map((img, i) => (
                                        <img
                                            key={i}
                                            src={img.url}
                                            alt=""
                                            width="60"
                                            height="60"
                                            onClick={() => openViewer(t.images, i)}
                                            style={{
                                                objectFit: "cover",
                                                borderRadius: "6px",
                                                cursor: "pointer"
                                            }}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* FOOTER */}
                            <div className="d-flex justify-content-between align-items-center mt-3">
                                <span className={`badge ${t.completed
                                    ? "bg-success"
                                    : "bg-warning text-dark"}`}>
                                    {t.completed ? "Completed" : "Pending"}
                                </span>

                                <div className="d-flex gap-2">
                                    <button
                                        className="btn btn-outline-primary btn-sm"
                                        onClick={() => onEdit(t)}
                                    >
                                        ✏️
                                    </button>

                                    <button
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={() => deleteTodo(t._id)}
                                    >
                                        🗑
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                ))}
            </div>

            {/* 🔥 IMAGE VIEWER MODAL */}
            {viewer.open && (
                <Modal onClose={closeViewer}>
                    <div className="text-center">

                        {/* IMAGE */}
                        <img
                            src={viewer.images[viewer.index].url}
                            alt=""
                            style={{
                                maxWidth: "100%",
                                maxHeight: "40vh",
                                borderRadius: "10px"
                            }}
                        />

                        {/* CONTROLS */}
                        <div className="d-flex justify-content-center gap-3 mt-3">

                            <button
                                className="btn btn-dark"
                                onClick={prevImage}
                            >
                                Prev
                            </button>

                            <button
                                className="btn btn-dark"
                                onClick={nextImage}
                            >
                                Next
                            </button>

                        </div>

                        {/* INDEX */}
                        <div className="mt-2 text-muted">
                            {viewer.index + 1} / {viewer.images.length}
                        </div>

                    </div>
                </Modal>
            )}
        </>
    );
}