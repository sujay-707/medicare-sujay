
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    ShoppingCart,
    Pill,
    Plus,
    Minus,
    RefreshCw,
} from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";

const formatPrice = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const isExpired = (expiryDate) => {
    if (!expiryDate) return false;

    const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata",
    });

    const expiry = new Date(expiryDate).toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata",
    });

    return expiry < today;
};
const fetchAllMedicines = async () => {
    const firstResponse = await api.get("/medicines", {
        params: {
            page: 1,
            limit: 50,
            sortBy: "name",
            sortOrder: "asc",
        },
    });

    const firstData = firstResponse.data?.data;
    const firstMedicines = firstData?.medicines || [];
    const totalPages = firstData?.pagination?.totalPages || 1;

    if (totalPages <= 1) return firstMedicines;

    const requests = Array.from(
        { length: totalPages - 1 },
        (_, index) =>
            api.get("/medicines", {
                params: {
                    page: index + 2,
                    limit: 50,
                    sortBy: "name",
                    sortOrder: "asc",
                },
            })
    );

    const responses = await Promise.all(requests);

    return [
        ...firstMedicines,
        ...responses.flatMap(
            (response) => response.data?.data?.medicines || []
        ),
    ];
};

function PharmacyPage() {
    const [user, setUser] = useState(null);
    const [medicines, setMedicines] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [cart, setCart] = useState({});

    const [loading, setLoading] = useState(true);
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");


    const loadPharmacy = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [profileResponse, medicineRecords] = await Promise.all([
                api.get("/auth/me"),
                fetchAllMedicines(),
            ]);

            setUser(profileResponse.data.data.user);
            setMedicines(medicineRecords);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load pharmacy inventory. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPharmacy();
    }, [loadPharmacy]);

    const categories = useMemo(
        () => [...new Set(medicines.map((item) => item.category).filter(Boolean))],
        [medicines]
    );

    const filteredMedicines = useMemo(() => {
        const query = search.toLowerCase();

        return medicines.filter((medicine) => {
            const matchesSearch = [
                medicine.name,
                medicine.category,
                medicine.genericName,
                medicine.brandName,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
                .includes(query);

            const matchesCategory =
                !category || medicine.category === category;

            return matchesSearch && matchesCategory;
        });
    }, [medicines, search, category]);

    const cartItems = medicines.filter(
        (medicine) => (cart[medicine.id] || 0) > 0
    );

    const cartCount = Object.values(cart).reduce(
        (sum, quantity) => sum + quantity,
        0
    );

    const cartTotal = cartItems.reduce(
        (sum, medicine) =>
            sum + Number(medicine.price) * (cart[medicine.id] || 0),
        0
    );

    const updateQuantity = (medicine, change) => {
        setCart((current) => {
            const currentQuantity = current[medicine.id] || 0;
            const nextQuantity = currentQuantity + change;

            if (nextQuantity > medicine.stock) {
                return current;
            }

            const next = { ...current };

            if (nextQuantity <= 0) {
                delete next[medicine.id];
            } else {
                next[medicine.id] = nextQuantity;
            }

            return next;
        });

        setMessage("");
    };

    const handleCheckout = async () => {
        if (cartItems.length === 0) {
            setMessageType("error");
            setMessage("Your cart is empty.");
            return;
        }

        const expiredMedicine = cartItems.find((medicine) =>
            isExpired(medicine.expiryDate)
        );

        if (expiredMedicine) {
            setMessageType("error");
            setMessage(`${expiredMedicine.name} has expired. Remove it from your cart.`);
            return;
        }

        try {
            setCheckoutLoading(true);
            setMessage("");

            const orderItems = cartItems.map((medicine) => ({
                medicineId: medicine.id,
                quantity: cart[medicine.id],
            }));

            const response = await api.post("/orders", {
                items: orderItems,
            });

            const order = response.data.data;

            setCart({});
            setMessageType("success");
            setMessage(
                `Order placed successfully! Order ID: ${order.id}`
            );

            await loadPharmacy();
        } catch (err) {
            setMessageType("error");
            setMessage(
                err.response?.data?.message ||
                "Unable to place your order. Please try again."
            );
        } finally {
            setCheckoutLoading(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout
                user={user}
                role="PATIENT"
                title="Pharmacy"
                subtitle="Browse available medicines"
            >
                <PageContainer>
                    <div className="flex min-h-[50vh] items-center justify-center">
                        <LoadingSpinner />
                    </div>
                </PageContainer>
            </DashboardLayout>
        );
    }

    if (error) {
        return (
            <DashboardLayout
                user={user}
                role="PATIENT"
                title="Pharmacy"
                subtitle="Browse available medicines"
            >
                <PageContainer>
                    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                        <p className="font-semibold text-red-700">
                            Unable to load pharmacy
                        </p>
                        <p className="mt-2 text-sm text-red-600">{error}</p>
                        <Button
                            className="mt-4"
                            onClick={loadPharmacy}
                            leftIcon={<RefreshCw size={16} />}
                        >
                            Try Again
                        </Button>
                    </div>
                </PageContainer>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout
            user={user}
            role="PATIENT"
            title="Pharmacy"
            subtitle="Browse available medicines"
        >
            <PageContainer>
                <PageHeader
                    title="Online Pharmacy"
                    description="Browse medicines available in the MediCare inventory."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        title="Available Medicines"
                        value={medicines.filter(
                            (item) => item.stock > 0 && !isExpired(item.expiryDate)
                        ).length}
                        icon={Pill}
                        iconColor="text-primary-600"
                        iconBackground="bg-primary-50"
                    />

                    <StatCard
                        title="Cart Items"
                        value={cartCount}
                        icon={ShoppingCart}
                        iconColor="text-green-600"
                        iconBackground="bg-green-50"
                    />

                    <StatCard
                        title="Cart Total"
                        value={`₹${formatPrice(cartTotal)}`}
                        icon={ShoppingCart}
                        iconColor="text-purple-600"
                        iconBackground="bg-purple-50"
                    />
                </div>

                <Card className="mt-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                            placeholder="Search medicines..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}

                            leftIcon={<ShoppingCart size={16} />}
                        />

                        <Select
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
                            placeholder="All Categories"
                            options={categories.map((item) => ({
                                label: item,
                                value: item,
                            }))}
                        />
                    </div>
                </Card>

                {message && (
                    <div
                        className={`mt-4 rounded-xl border p-4 text-sm ${messageType === "error"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-green-200 bg-green-50 text-green-700"
                            }`}
                    >
                        {message}
                    </div>
                )}

                {filteredMedicines.length > 0 ? (
                    <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {filteredMedicines.map((medicine) => {
                            const expired = isExpired(medicine.expiryDate);
                            const unavailable = medicine.stock <= 0 || expired;

                            return (
                                <Card key={medicine.id}>
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="rounded-xl bg-primary-50 p-3 text-primary-600">
                                            <Pill size={25} />
                                        </div>

                                        <Badge
                                            variant={unavailable ? "danger" : "success"}
                                        >
                                            {expired
                                                ? "Expired"
                                                : medicine.stock > 0
                                                    ? "In Stock"
                                                    : "Out of Stock"}
                                        </Badge>
                                    </div>

                                    <h3 className="mt-4 font-semibold text-heading">
                                        {medicine.name}
                                    </h3>

                                    <p className="mt-1 text-sm text-muted">
                                        {medicine.category}
                                    </p>

                                    {(medicine.strength || medicine.dosageForm) && (
                                        <p className="mt-1 text-xs text-muted">
                                            {[medicine.strength, medicine.dosageForm]
                                                .filter(Boolean)
                                                .join(" · ")}
                                        </p>
                                    )}

                                    {medicine.genericName && (
                                        <p className="mt-2 text-xs text-muted">
                                            Generic: {medicine.genericName}
                                        </p>
                                    )}

                                    {medicine.brandName && (
                                        <p className="mt-1 text-xs text-muted">
                                            Brand: {medicine.brandName}
                                        </p>
                                    )}

                                    {medicine.description && (
                                        <p className="mt-2 line-clamp-2 text-sm text-muted">
                                            {medicine.description}
                                        </p>
                                    )}

                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <Badge variant="secondary">
                                            {medicine.stock} available
                                        </Badge>

                                        {medicine.expiryDate && (
                                            <Badge variant={expired ? "danger" : "secondary"}>
                                                Expires: {new Date(medicine.expiryDate).toLocaleDateString("en-IN")}
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                                        <p className="text-lg font-bold text-heading">
                                            ₹{formatPrice(medicine.price)}
                                        </p>

                                        <div className="flex items-center gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                uniform
                                                disabled={!cart[medicine.id]}
                                                onClick={() => updateQuantity(medicine, -1)}
                                            >
                                                <Minus size={15} />
                                            </Button>

                                            <span className="min-w-5 text-center text-sm font-semibold">
                                                {cart[medicine.id] || 0}
                                            </span>

                                            <Button
                                                size="sm"
                                                uniform
                                                disabled={
                                                    unavailable ||
                                                    (cart[medicine.id] || 0) >= medicine.stock
                                                }
                                                onClick={() => updateQuantity(medicine, 1)}
                                            >
                                                <Plus size={15} />
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            );
                        })}
                    </div>
                ) : (
                    <div className="mt-6">
                        <EmptyState
                            title="No medicines found"
                            description="Try another search term or select a different category."
                        />
                    </div>
                )}

                <Card
                    className="mt-6"
                    title="Shopping Cart"
                    description="Review your selected medicines before checkout."
                >
                    {cartItems.length === 0 ? (
                        <EmptyState
                            title="Your cart is empty"
                            description="Add medicines from the pharmacy catalogue to continue."
                        />
                    ) : (
                        <div className="space-y-3">
                            {cartItems.map((medicine) => (
                                <div
                                    key={medicine.id}
                                    className="flex items-center justify-between gap-3 border-b border-border pb-3"
                                >
                                    <div>
                                        <p className="font-medium text-heading">
                                            {medicine.name}
                                        </p>

                                        <p className="text-xs text-muted">
                                            ₹{formatPrice(medicine.price)} × {cart[medicine.id]}
                                        </p>
                                    </div>

                                    <p className="font-semibold text-heading">
                                        ₹
                                        {formatPrice(
                                            Number(medicine.price) * cart[medicine.id]
                                        )}
                                    </p>
                                </div>
                            ))}

                            <div className="flex items-center justify-between pt-2">
                                <span className="font-semibold text-heading">Total</span>
                                <span className="text-xl font-bold text-heading">
                                    ₹{formatPrice(cartTotal)}
                                </span>
                            </div>

                            <Button
                                block
                                loading={checkoutLoading}
                                disabled={checkoutLoading}
                                onClick={handleCheckout}
                                leftIcon={<ShoppingCart size={16} />}
                            >
                                Place Order
                            </Button>

                            <p className="text-xs text-muted">
                                Stock and expiry are checked again by the backend when you place your order.
                            </p>
                        </div>
                    )}
                </Card>
            </PageContainer>
        </DashboardLayout>
    );
}

export default PharmacyPage;
