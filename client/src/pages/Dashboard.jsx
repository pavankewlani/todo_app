import { useEffect, useRef, useState, useCallback } from "react";
import API from "../api/axios";
import TodoList from "../components/TodoList";
import TodoForm from "../components/TodoForm";
import Modal from "../components/Modal";
import useDebounce from "../hooks/useDebounce";
import { toast } from "react-toastify";
import TodoCardSkeleton from "../components/TodoCardSkeleton";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
    const [todos, setTodos] = useState([]);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [editTodo, setEditTodo] = useState(null);

    const loader = useRef(null);
    const observer = useRef(null);

    const debouncedSearch = useDebounce(search, 500);
    const navigate = useNavigate();

    // 🔐 LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("token");
        toast.info("Logged out");
        navigate("/");
    };

    // 📡 FETCH TODOS
    const fetchTodos = useCallback(async (pageNum, reset = false) => {
        try {
            setLoading(true);

            const res = await API.get(
                `/todos?page=${pageNum}&search=${debouncedSearch}`
            );

            setTodos(prev =>
                reset ? res.data.data : [...prev, ...res.data.data]
            );

            setHasMore(pageNum < res.data.totalPages);
        } catch {
            toast.error("Failed to load todos");
        } finally {
            setLoading(false);
        }
    }, [debouncedSearch]);

    // 🔁 REFRESH
    const refreshTodos = () => {
        setPage(1);
        fetchTodos(1, true);
    };

    // 🔍 SEARCH
    useEffect(() => {
        setPage(1);
        fetchTodos(1, true);
    }, [debouncedSearch]);

    // 📄 PAGINATION
    useEffect(() => {
        if (page === 1) return;
        fetchTodos(page);
    }, [page]);

    // ♾️ INFINITE SCROLL
    useEffect(() => {
        if (loading) return;

        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && hasMore) {
                setPage(prev => prev + 1);
            }
        });

        if (loader.current) observer.current.observe(loader.current);

        return () => observer.current.disconnect();
    }, [loading, hasMore]);

    return (
        <div className="container py-4">

            {/* HEADER */}
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="fw-bold">Todo Dashboard</h3>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                            setEditTodo(null);
                            setShowForm(true);
                        }}
                    >
                        + Add
                    </button>

                    <button
                        className="btn btn-danger btn-sm"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </div>

            <div className="card p-4 shadow-sm">

                {/* SEARCH */}
                <input
                    className="form-control mb-3"
                    placeholder="Search todos..."
                    onChange={(e) => setSearch(e.target.value)}
                />

                {/* LIST */}
                {loading && page === 1 ? (
                    <TodoCardSkeleton />
                ) : (
                    <TodoList
                        todos={todos}
                        refresh={refreshTodos}
                        onEdit={(todo) => {
                            setEditTodo(todo);
                            setShowForm(true);
                        }}
                    />
                )}

                {/* LOAD MORE */}
                {hasMore && (
                    <div ref={loader} className="mt-3">
                        {loading ? (
                            <TodoCardSkeleton count={2} />
                        ) : (
                            <div className="text-center text-muted">
                                Scroll to load more
                            </div>
                        )}
                    </div>
                )}

                {/* END */}
                {todos.length > 0 && !hasMore && (
                    <div className="text-center text-success mt-3">
                        No more todos
                    </div>
                )}
            </div>

            {/* MODAL */}
            {showForm && (
                <Modal onClose={() => setShowForm(false)}>
                    <TodoForm
                        editTodo={editTodo}
                        refresh={refreshTodos}
                        onClose={() => setShowForm(false)}
                    />
                </Modal>
            )}
        </div>
    );
}