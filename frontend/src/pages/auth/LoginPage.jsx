import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";

import {
    Activity,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ShieldCheck,
} from "lucide-react";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";


const roleRoutes = {
    ADMIN: "/admin/dashboard",
    DOCTOR: "/doctor/dashboard",
    PATIENT: "/patient/dashboard",
    PHARMACIST: "/pharmacist/dashboard",
};

function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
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

        if (!formData.email.trim() || !formData.password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/auth/login", {
                email: formData.email.trim(),
                password: formData.password,
            });
            const { token, user } = response.data.data;

            if (!token || !user?.role) {
                throw new Error("Invalid login response from server.");
            }

            const normalizedRole = user.role.toUpperCase();
            const destination = roleRoutes[normalizedRole];

            if (!destination) {
                throw new Error("Your account has an unsupported role.");
            }

            localStorage.setItem("medicare_token", token);
            localStorage.setItem("medicare_user", JSON.stringify(user));

            navigate(destination, { replace: true });
        } catch (err) {
            const message =
                err.response?.data?.message ||
                err.message ||
                "Login failed. Please try again.";

            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-background">
            {/* Left branding section */}
            <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-primary-700 p-12 text-white lg:flex">
                <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/5" />
                <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-white/5" />

                <div className="relative z-10 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-primary-700">
                        <Activity size={27} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold">MediCare</h1>
                        <p className="text-xs text-primary-100">
                            Smart Healthcare Management
                        </p>
                    </div>
                </div>

                <div className="relative z-10 max-w-lg">
                    <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-primary-200">
                        Healthcare made smarter
                    </p>

                    <h2 className="text-4xl font-bold leading-tight">
                        Your health deserves better care.
                    </h2>

                    <p className="mt-5 max-w-md text-base leading-7 text-primary-100">
                        Manage appointments, consult doctors, access prescriptions,
                        and manage healthcare services in one secure platform.
                    </p>

                    <div className="mt-8 flex items-center gap-3 text-sm text-primary-100">
                        <ShieldCheck size={20} />
                        Secure and reliable healthcare management
                    </div>
                </div>

                <p className="relative z-10 text-xs text-primary-200">
                    © 2026 MediCare. All rights reserved.
                </p>
            </div>

            {/* Login form section */}
            <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
                <div className="w-full max-w-md">
                    <div className="mb-8 lg:hidden">
                        <div className="flex items-center gap-3">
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
                        </div>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold tracking-tight text-heading">
                            Welcome back
                        </h2>

                        <p className="mt-2 text-sm text-muted">
                            Sign in to access your MediCare account.
                        </p>
                    </div>

                    {location.state?.message && (
                        <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                            {location.state.message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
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
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            leftIcon={LockKeyhole}
                            required
                            rightElement={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((previous) => !previous)}
                                    aria-label={
                                        showPassword ? "Hide password" : "Show password"
                                    }
                                    className="text-slate-400 hover:text-slate-700"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            }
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
                            Sign In
                        </Button>


                    </form>

                    <p className="mt-7 text-center text-sm text-muted">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="font-semibold text-primary-700 hover:text-primary-800"
                        >
                            Create an account
                        </Link>
                    </p>

                    <p className="mt-10 text-center text-xs text-slate-400">
                        Protected healthcare access · MediCare
                    </p>
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
