import { useState } from "react";
import API from "../api/axios";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
    const [data, setData] = useState({ email: "", password: "" });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const res = await API.post("/auth/login", data);
        localStorage.setItem("token", res.data.token);
        navigate("/dashboard");
    };

    return (
        <div className="container mt-5">
            <h3>Login</h3>

            <form onSubmit={handleSubmit}>
                <input className="form-control mb-2" placeholder="Email"
                    onChange={(e) => setData({ ...data, email: e.target.value })} />

                <input type="password" className="form-control mb-2" placeholder="Password"
                    onChange={(e) => setData({ ...data, password: e.target.value })} />

                <button className="btn btn-primary">Login</button>
            </form>

            <Link to="/register">Register</Link> |
            <Link to="/forgot"> Forgot Password</Link>
        </div>
    );
}