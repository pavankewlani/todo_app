import { useState } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Register() {
    const [data, setData] = useState({});
    const navigate = useNavigate();

    const submit = async (e) => {
        e.preventDefault();
        await API.post("/auth/register", data);
        navigate("/");
    };

    return (
        <div className="container mt-5">
            <h3>Register</h3>

            <form onSubmit={submit}>
                <input className="form-control mb-2" placeholder="Name"
                    onChange={(e) => setData({ ...data, name: e.target.value })} />

                <input className="form-control mb-2" placeholder="Email"
                    onChange={(e) => setData({ ...data, email: e.target.value })} />

                <input type="password" className="form-control mb-2" placeholder="Password"
                    onChange={(e) => setData({ ...data, password: e.target.value })} />

                <button className="btn btn-success">Register</button>
            </form>
        </div>
    );
}