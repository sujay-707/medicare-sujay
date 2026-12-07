import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import axios from "axios";
import {
    Activity,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    UserRound,
} from "lucide-react";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";


function RegisterPage() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setError("Please complete all fields.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await api.post("/auth/register", {
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
            });

            navigate("/login", {
                replace: true,
                state: {
                    message: "Account created successfully. Please sign in.",
                },
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-5 py-10">
            <div className="w-full max-w-md">
                {/* Brand */}
                <Link to="/login" className="mb-8 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-600 text-white">
                        <Activity size={25} />
                    </div>

                    <div>
                        <h1 className="text-xl font-bold text-heading">
                            MediCare
                        </h1>
                        <p className="text-xs text-muted">
                            Smart Healthcare Management
                        </p>
                    </div>
                </Link>

                {/* Heading */}
                <div className="mb-7">
                    <h2 className="text-3xl font-bold tracking-tight text-heading">
                        Create your account
                    </h2>

                    <p className="mt-2 text-sm text-muted">
                        Register as a patient to access MediCare services.
                    </p>
                </div>

                {/* Registration form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <Input
                        label="Full Name"
                        name="name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        leftIcon={UserRound}
                        required
                    />

                    <Input
                        label="Email Address"
                        name="email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        leftIcon={Mail}
                        required
                    />

                    <Input
                        label="Password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        value={formData.password}
                        onChange={handleChange}
                        leftIcon={LockKeyhole}
                        rightElement={
                            <button
                                type="button"
                                onClick={() => setShowPassword((previous) => !previous)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="text-slate-400 hover:text-slate-700"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        }
                        required
                    />

                    <Input
                        label="Confirm Password"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        leftIcon={LockKeyhole}
                        rightElement={
                            <button
                                type="button"
                                onClick={() =>
                                    setShowConfirmPassword((previous) => !previous)
                                }
                                aria-label={
                                    showConfirmPassword ? "Hide password" : "Show password"
                                }
                                className="text-slate-400 hover:text-slate-700"
                            >
                                {showConfirmPassword ? (
                                    <EyeOff size={18} />
                                ) : (
                                    <Eye size={18} />
                                )}
                            </button>
                        }
                        required
                    />

                    {error && (
                        <div
                            role="alert"
                            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {error}
                        </div>
                    )}

                    <Button
                        type="submit"
                        block
                        size="lg"
                        loading={loading}
                        disabled={loading}
                        className="w-full"
                    >
                        Create Account
                    </Button>
                </form>

                <p className="mt-7 text-center text-sm text-muted">
                    Already have an account?{" "}
                    <Link
                        to="/login"
                        className="font-semibold text-primary-700 hover:text-primary-800"
                    >
                        Sign in
                    </Link>
                </p>

                <p className="mt-8 text-center text-xs text-slate-400">
                    © 2026 MediCare. Secure healthcare management.
                </p>
            </div>
        </div>
    );
}

export default RegisterPage;
