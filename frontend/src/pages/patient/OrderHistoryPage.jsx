
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ShoppingBag,
    Package,
    Search,
    CalendarDays,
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
import Table from "../../components/ui/Table";
import Modal from "../../components/ui/Modal";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";

const statusVariant = {
    PENDING: "warning",
    DELIVERED: "success",
    CANCELLED: "danger",
};

const formatDate = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatPrice = (value) =>
    Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

function OrderHistoryPage() {
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [selected, setSelected] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [profileResponse, ordersResponse] = await Promise.all([
                api.get("/auth/me"),
                api.get("/orders/my", {
                    params: {
                        page: 1,
                        limit: 50,
                    },
                }),
            ]);

            setUser(profileResponse.data.data.user);
            setOrders(ordersResponse.data.data.orders || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your orders. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    const filteredOrders = useMemo(() => {
        const query = search.toLowerCase();

        return orders.filter((order) => {
            const orderId = order.id || "";

            const medicineNames = (order.items || [])
                .map((item) => item.medicine?.name || "")
                .join(" ");

            const matchesSearch =
                `${orderId} ${medicineNames}`.toLowerCase().includes(query);

            const matchesStatus = !status || order.status === status;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, status]);

    const totalSpent = orders
        .filter((order) => order.status !== "CANCELLED")
        .reduce(
            (sum, order) => sum + Number(order.totalAmount || 0),
            0
        );

    const delivered = orders.filter(
        (order) => order.status === "DELIVERED"
    ).length;

    const pending = orders.filter(
        (order) => order.status === "PENDING"
    ).length;


    const columns = [
        {
            key: "id",
            header: "Order ID",
            render: (_, row) => (
                <span className="font-medium text-heading">
                    {row?.id?.slice(0, 8) || "—"}
                </span>
            ),
        },
        {
            key: "date",
            header: "Order Date",
            render: (_, row) => formatDate(row?.createdAt),
        },
        {
            key: "items",
            header: "Items",
            render: (_, row) => (
                <span>{row?.items?.length || 0} products</span>
            ),
        },
        {
            key: "total",
            header: "Total",
            render: (_, row) => (
                <span className="font-semibold">
                    ₹{formatPrice(row?.totalAmount)}
                </span>
            ),
        },
        {
            key: "status",
            header: "Order Status",
            render: (_, row) => (
                <Badge
                    variant={statusVariant[row?.status] || "secondary"}
                >
                    {row?.status || "—"}
                </Badge>
            ),
        },
        {
            key: "actions",
            header: "Action",
            render: (_, row) => (
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelected(row)}
                >
                    View Order
                </Button>
            ),
        },
    ];

    if (loading) {
        return (
            <DashboardLayout
                user={user}
                role="PATIENT"
                title="Order History"
                subtitle="Track your pharmacy purchases"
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
                title="Order History"
                subtitle="Track your pharmacy purchases"
            >
                <PageContainer>
                    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                        <p className="font-semibold text-red-700">
                            Unable to load orders
                        </p>
                        <p className="mt-2 text-sm text-red-600">{error}</p>

                        <Button
                            className="mt-4"
                            onClick={loadOrders}
                            leftIcon={RefreshCw}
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
            title="Order History"
            subtitle="Track your pharmacy purchases"
        >
            <PageContainer>
                <PageHeader
                    title="My Orders"
                    description="View your medicine orders, order status and purchase history."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        title="Total Spent"
                        value={`₹${formatPrice(totalSpent)}`}
                        icon={ShoppingBag}
                        iconColor="text-primary-600"
                        iconBackground="bg-primary-50"
                    />

                    <StatCard
                        title="Delivered Orders"
                        value={delivered}
                        icon={Package}
                        iconColor="text-green-600"
                        iconBackground="bg-green-50"
                    />

                    <StatCard
                        title="Pending Orders"
                        value={pending}
                        icon={CalendarDays}
                        iconColor="text-amber-600"
                        iconBackground="bg-amber-50"
                    />
                </div>

                <Card
                    className="mt-6"
                    title="Order History"
                    description="Your pharmacy transactions."
                >
                    <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                            placeholder="Search order ID or medicine..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            leftIcon={<Search size={17} />}
                        />

                        <Select
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                            placeholder="All Order Statuses"
                            options={[
                                { label: "Pending", value: "PENDING" },
                                { label: "Delivered", value: "DELIVERED" },
                                { label: "Cancelled", value: "CANCELLED" },
                            ]}
                        />
                    </div>

                    {filteredOrders.length > 0 ? (
                        <Table
                            columns={columns}
                            data={filteredOrders}
                            getRowKey={(row) => row.id}
                            emptyMessage="No orders found."
                        />
                    ) : (
                        <EmptyState
                            title="No orders found"
                            description="Your pharmacy orders will appear here after you place an order."
                        />
                    )}
                </Card>

                <Modal
                    open={Boolean(selected)}
                    onClose={() => setSelected(null)}
                    title="Order Details"
                    description="Review the items included in your order."
                    size="lg"
                >
                    {selected && (
                        <div className="space-y-5">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-muted">Order ID</p>
                                    <p className="font-semibold text-heading">
                                        {selected.id}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Order Date</p>
                                    <p className="font-semibold text-heading">
                                        {formatDate(selected.createdAt)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Status</p>
                                    <Badge
                                        variant={
                                            statusVariant[selected.status] || "secondary"
                                        }
                                    >
                                        {selected.status}
                                    </Badge>
                                </div>

                                <div>
                                    <p className="text-muted">Prescription ID</p>
                                    <p className="font-semibold text-heading">
                                        {selected.prescription?.id || "Not linked"}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="mb-3 font-semibold text-heading">
                                    Ordered Items
                                </h3>

                                {selected.items?.length > 0 ? (
                                    <div className="space-y-3">
                                        {selected.items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between gap-3 border-b border-border pb-3 text-sm"
                                            >
                                                <div>
                                                    <p className="font-medium text-heading">
                                                        {item.medicine?.name || "Medicine"}
                                                    </p>

                                                    <p className="text-xs text-muted">
                                                        {[
                                                            item.medicine?.strength,
                                                            item.medicine?.dosageForm,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(" · ") || "—"}
                                                    </p>

                                                    <p className="text-xs text-muted">
                                                        Quantity: {item.quantity}
                                                    </p>
                                                </div>

                                                <div className="text-right">
                                                    <p className="font-semibold text-heading">
                                                        ₹{formatPrice(item.lineTotal)}
                                                    </p>

                                                    <p className="text-xs text-muted">
                                                        ₹{formatPrice(item.unitPrice)} each
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <EmptyState
                                        title="No order items"
                                        description="No item details are available for this order."
                                    />
                                )}
                            </div>

                            {selected.notes && (
                                <div>
                                    <p className="text-sm font-semibold text-heading">
                                        Order Notes
                                    </p>
                                    <p className="mt-1 text-sm text-muted">
                                        {selected.notes}
                                    </p>
                                </div>
                            )}

                            <div className="flex justify-between rounded-xl bg-surface p-4">
                                <span className="font-semibold text-heading">
                                    Order Total
                                </span>
                                <span className="text-lg font-bold text-heading">
                                    ₹{formatPrice(selected.totalAmount)}
                                </span>
                            </div>
                        </div>
                    )}
                </Modal>
            </PageContainer>
        </DashboardLayout>
    );
}

export default OrderHistoryPage;
