
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Search, Clock, RefreshCw } from "lucide-react";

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

const statusVariants = {
    CONFIRMED: "success",
    COMPLETED: "info",
    CANCELLED: "danger",
    NO_SHOW: "warning",
};


const formatDate = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatTime = (value) => {
    if (!value) return "—";

    if (typeof value === "string" && /^\d{2}:\d{2}/.test(value)) {
        const [hours, minutes] = value.split(":");
        const date = new Date();
        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
    });
};

function MyAppointmentsPage() {
    const [user, setUser] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [selected, setSelected] = useState(null);

    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");

    const loadAppointments = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [profileResponse, appointmentsResponse] = await Promise.all([
                api.get("/auth/me"),
                api.get("/appointments/my"),
            ]);

            setUser(profileResponse.data.data.user);
            setAppointments(appointmentsResponse.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your appointments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAppointments();
    }, [loadAppointments]);

    const filteredAppointments = useMemo(() => {
        return appointments.filter((appointment) => {
            const doctorName = appointment.doctor?.user?.name || "";
            const appointmentId = appointment.id || "";

            const matchesSearch =
                doctorName.toLowerCase().includes(search.toLowerCase()) ||
                appointmentId.toLowerCase().includes(search.toLowerCase());

            const matchesStatus = !status || appointment.status === status;

            return matchesSearch && matchesStatus;
        });
    }, [appointments, search, status]);

    const confirmed = appointments.filter(
        (item) => item.status === "CONFIRMED"
    ).length;

    const completed = appointments.filter(
        (item) => item.status === "COMPLETED"
    ).length;

    const cancelled = appointments.filter(
        (item) => item.status === "CANCELLED"
    ).length;

    const handleCancelAppointment = async () => {
        if (!selected?.id) return;

        try {
            setCancelling(true);
            setActionError("");

            await api.patch(`/appointments/${selected.id}/cancel`);

            setSelected(null);
            await loadAppointments();
        } catch (err) {
            setActionError(
                err.response?.data?.message ||
                "Unable to cancel this appointment. Please try again."
            );
        } finally {
            setCancelling(false);
        }
    };


    const columns = [
        {
            key: "id",
            header: "Appointment ID",
            render: (_, row) => (
                <span className="font-medium text-heading">
                    {row?.id?.slice(0, 8) || "—"}
                </span>
            ),
        },
        {
            key: "doctor",
            header: "Doctor",
            render: (_, row) => row?.doctor?.user?.name || "—",
        },
        {
            key: "department",
            header: "Department",
            render: (_, row) => row?.doctor?.specialization || "—",
        },
        {
            key: "date",
            header: "Date",
            render: (_, row) => formatDate(row?.appointmentDate),
        },
        {
            key: "time",
            header: "Time",
            render: (_, row) => formatTime(row?.slotTime),
        },
        {
            key: "status",
            header: "Status",
            render: (_, row) => (
                <Badge
                    variant={statusVariants[row?.status] || "secondary"}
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
                    onClick={() => {
                        setActionError("");
                        setSelected(row);
                    }}
                >
                    Details
                </Button>
            ),
        },
    ];


    if (loading) {
        return (
            <DashboardLayout
                user={user}
                role="PATIENT"
                title="My Appointments"
                subtitle="View and manage your appointments"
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
                title="My Appointments"
                subtitle="View and manage your appointments"
            >
                <PageContainer>
                    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                        <p className="font-semibold text-red-700">
                            Unable to load appointments
                        </p>
                        <p className="mt-2 text-sm text-red-600">{error}</p>
                        <Button
                            className="mt-4"
                            onClick={loadAppointments}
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
            title="My Appointments"
            subtitle="View and manage your appointments"
        >
            <PageContainer>
                <PageHeader
                    title="My Appointments"
                    description="Track your upcoming and previous doctor consultations."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        title="Confirmed"
                        value={confirmed}
                        icon={CalendarDays}
                        iconColor="text-green-600"
                        iconBackground="bg-green-50"
                    />

                    <StatCard
                        title="Completed"
                        value={completed}
                        icon={Clock}
                        iconColor="text-primary-600"
                        iconBackground="bg-primary-50"
                    />

                    <StatCard
                        title="Cancelled"
                        value={cancelled}
                        icon={CalendarDays}
                        iconColor="text-red-600"
                        iconBackground="bg-red-50"
                    />
                </div>

                <Card className="mt-6">
                    <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                            placeholder="Search doctor or appointment ID..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            leftIcon={<Search size={17} />}
                        />

                        <Select
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                            placeholder="All Statuses"
                            options={[
                                { label: "Confirmed", value: "CONFIRMED" },
                                { label: "Completed", value: "COMPLETED" },
                                { label: "Cancelled", value: "CANCELLED" },
                                { label: "No Show", value: "NO_SHOW" },
                            ]}
                        />
                    </div>

                    <Table
                        columns={columns}
                        data={filteredAppointments}
                        getRowKey={(row) => row.id}
                        emptyMessage="No appointments found."
                    />
                </Card>

                <Modal
                    open={Boolean(selected)}
                    onClose={() => {
                        if (!cancelling) {
                            setSelected(null);
                            setActionError("");
                        }
                    }}
                    title="Appointment Details"
                    description="Review your appointment information."
                >
                    {selected && (
                        <div className="space-y-4">
                            {[
                                ["Appointment ID", selected.id],
                                ["Doctor", selected.doctor?.user?.name],
                                ["Department", selected.doctor?.specialization],
                                ["Date", formatDate(selected.appointmentDate)],
                                ["Time", formatTime(selected.slotTime)],
                                ["Reason", selected.reason],
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex justify-between gap-4 border-b border-border pb-2 text-sm"
                                >
                                    <span className="text-muted">{label}</span>
                                    <span className="text-right font-medium text-heading">
                                        {value || "—"}
                                    </span>
                                </div>
                            ))}

                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted">Status</span>
                                <Badge
                                    variant={
                                        statusVariants[selected.status] || "secondary"
                                    }
                                >
                                    {selected.status}
                                </Badge>
                            </div>

                            {actionError && (
                                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {actionError}
                                </p>
                            )}

                            {selected.status === "CONFIRMED" && (
                                <Button
                                    block
                                    variant="danger"
                                    loading={cancelling}
                                    disabled={cancelling}
                                    onClick={handleCancelAppointment}
                                >
                                    Cancel Appointment
                                </Button>
                            )}
                        </div>
                    )}
                </Modal>
            </PageContainer>
        </DashboardLayout>
    );
}

export default MyAppointmentsPage;
