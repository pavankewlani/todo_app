import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import API from "../api/axios";

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate(); //  add this
    const [newPassword, setNewPassword] = useState("");

    const token = searchParams.get("token");

    const submit = async () => {
        try {
            await API.post("/auth/reset-password", {
                token,
                newPassword
            });

            alert("Password Reset Success");

            //  redirect to login after success
            navigate("/");

        } catch (err) {
            alert(err.response?.data?.message || "Reset failed");
        }
    };

    return (
        <div className="container mt-5">
            <input
                type="password"
                className="form-control mb-2"
                placeholder="New Password"
                onChange={(e) => setNewPassword(e.target.value)}
            />

            <button className="btn btn-success" onClick={submit}>
                Reset Password
            </button>
        </div>
    );
}