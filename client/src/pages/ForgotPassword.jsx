import { useState } from "react";
import API from "../api/axios";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");

    const submit = async () => {
        try {
            const res = await API.post("/auth/forgot-password", { email });

            alert(res.data.message); // show backend message
        } catch (err) {
            alert(err.response?.data?.message || "Error sending email");
        }
    };

    return (
        <div className="container mt-5">
            <input
                className="form-control"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Email"
            />

            <button className="btn btn-warning mt-2" onClick={submit}>
                Send Reset Link
            </button>
        </div>
    );
}