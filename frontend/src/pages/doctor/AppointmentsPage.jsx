
import { useEffect, useMemo, useState } from "react";
import {
    Search,
    CalendarDays,
    CalendarCheck,
    CheckCircle,
    XCircle,
    Eye,
    UserRound,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

import api from "../../services/api";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Modal from "../../components/ui/Modal";

const statusVariant = {
    CONFIRMED: "info",
    COMPLETED: "success",
    CANCELLED: "danger",
    NO_SHOW: "warning",
};

function getIndiaDate() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const values = Object.fromEntries(
        parts
            .filter((part) => part.type !== "literal")
            .map((part) => [part.type, part.value])
    );

    return `${values.year}-${values.month}-${values.day}`;
}

function formatDate(date) {
    if (!date) return "—";

    const datePart = date.slice(0, 10);
    const [year, month, day] = datePart.split("-");

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    ).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function formatTime(time) {
    if (!time) return "—";

    const date = new Date(time);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleTimeString("en-IN", {
        timeZone: "UTC",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

function calculateAge(dateOfBirth) {
    if (!dateOfBirth) return null;

    const dob = new Date(dateOfBirth);
    if (Number.isNaN(dob.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();

    const monthDifference = today.getMonth() - dob.getMonth();

    if (
        monthDifference < 0 ||
        (monthDifference === 0 && today.getDate() < dob.getDate())
    ) {
        age--;
    }

    return age >= 0 ? age : null;
}

function AppointmentsPage() {
    const [appointments, setAppointments] = useState([]);
    const [doctor, setDoctor] = useState(null);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [detailsOpen, setDetailsOpen] = useState(false);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [updating, setUpdating] = useState(false);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            setError("");

            const [dashboardResponse, appointmentsResponse] =
                await Promise.all([
                    api.get("/doctors/dashboard"),
                    api.get("/doctors/appointments"),
                ]);

            setDoctor(dashboardResponse.data.data.doctor);

            setAppointments(
                appointmentsResponse.data.data || []
            );
        } catch (err) {
            console.error("Appointments loading error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load appointments. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    const today = getIndiaDate();

    const todayAppointments = appointments.filter(
        (appointment) =>
            appointment.appointmentDate?.slice(0, 10) === today
    );

    const confirmedCount = appointments.filter(
        (appointment) => appointment.status === "CONFIRMED"
    ).length;

    const completedCount = appointments.filter(
        (appointment) => appointment.status === "COMPLETED"
    ).length;

    const cancelledCount = appointments.filter(
        (appointment) => appointment.status === "CANCELLED"
    ).length;

    const filteredAppointments = useMemo(() => {
        return appointments.filter((appointment) => {
            const searchValue = search.toLowerCase();

            const patientName =
                appointment.patient?.user?.name || "";

            const reason = appointment.reason || "";

            const matchesSearch =
                appointment.id.toLowerCase().includes(searchValue) ||
                patientName.toLowerCase().includes(searchValue) ||
                reason.toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "ALL" ||
                appointment.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [appointments, search, statusFilter]);

    const openDetails = (appointment) => {
        setSelectedAppointment(appointment);
        setActionError("");
        setDetailsOpen(true);
    };

    const updateAppointmentStatus = async (appointmentId, newStatus) => {
        try {
            setUpdating(true);
            setActionError("");

            const response = await api.patch(
                `/doctors/appointments/${appointmentId}/status`,
                {
                    status: newStatus,
                }
            );

            const updatedAppointment = response.data.data;

            setAppointments((current) =>
                current.map((appointment) =>
                    appointment.id === appointmentId
                        ? { ...appointment, ...updatedAppointment }
                        : appointment
                )
            );

            setSelectedAppointment((current) =>
                current?.id === appointmentId
                    ? { ...current, ...updatedAppointment }
                    : current
            );
        } catch (err) {
            console.error("Appointment status update error:", err);

            setActionError(
                err.response?.data?.message ||
                "Unable to update appointment status."
            );
        } finally {
            setUpdating(false);
        }
    };

    const columns = [
        {
            key: "id",
            header: "Appointment ID",
            render: (value) => (
                <span className="font-semibold text-heading">
                    {value?.slice(0, 8) || "—"}
                </span>
            ),
        },
        {
            key: "patient",
            header: "Patient",
            render: (_, row) => (
                <div>
                    <p className="font-medium text-heading">
                        {row.patient?.user?.name || "Unknown"}
                    </p>
                    <p className="text-xs text-muted">
                        {row.patient?.user?.email || "Email not available"}
                    </p>
                </div>
            ),
        },
        {
            key: "date",
            header: "Date & Time",
            render: (_, row) => (
                <div>
                    <p className="font-medium text-heading">
                        {formatDate(row.appointmentDate)}
                    </p>
                    <p className="text-xs text-muted">
                        {formatTime(row.slotTime)}
                    </p>
                </div>
            ),
        },
        {
            key: "reason",
            header: "Reason",
            render: (value) => value || "—",
        },
        {
            key: "status",
            header: "Status",
            render: (value) => (
                <Badge variant={statusVariant[value] || "default"}>
                    {value}
                </Badge>
            ),
        },
        {
            key: "actions",
            header: "Actions",
            render: (_, row) => (
                <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Eye size={15} />}
                    onClick={() => openDetails(row)}
                >
                    View
                </Button>
            ),
        },
    ];

    const patient = selectedAppointment?.patient;
    const patientUser = patient?.user;

    const patientAge = calculateAge(patient?.dateOfBirth);

    return (
        <DashboardLayout
            user={
                doctor?.user
                    ? { ...doctor.user, role: "DOCTOR" }
                    : null
            }
            role="DOCTOR"
            title="Appointments"
            subtitle="Manage your patient appointments"
        >
            <PageContainer>
                <PageHeader
                    title="My Appointments"
                    description="Review your schedule and manage patient consultations."
                    action={
                        <Button
                            variant="outline"
                            leftIcon={<RefreshCw size={15} />}
                            onClick={fetchAppointments}
                            disabled={loading}
                        >
                            Refresh
                        </Button>
                    }
                />

                {loading ? (
                    <div className="flex min-h-64 items-center justify-center">
                        <div className="text-center">
                            <RefreshCw
                                className="mx-auto animate-spin text-primary-600"
                                size={28}
                            />
                            <p className="mt-3 text-sm text-muted">
                                Loading appointments...
                            </p>
                        </div>
                    </div>
                ) : error ? (
                    <Card>
                        <div className="py-8 text-center">
                            <AlertCircle className="mx-auto text-red-500" size={28} />
                            <p className="mt-3 text-sm text-red-600">{error}</p>
                            <Button className="mt-4" onClick={fetchAppointments}>
                                Try Again
                            </Button>
                        </div>
                    </Card>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                title="Today's Appointments"
                                value={todayAppointments.length}
                                subtitle="Scheduled for today"
                                icon={CalendarDays}
                                iconColor="text-primary-600"
                                iconBackground="bg-primary-50"
                            />

                            <StatCard
                                title="Confirmed"
                                value={confirmedCount}
                                subtitle="Awaiting consultation"
                                icon={CalendarCheck}
                                iconColor="text-blue-600"
                                iconBackground="bg-blue-50"
                            />

                            <StatCard
                                title="Completed"
                                value={completedCount}
                                subtitle="Consultations completed"
                                icon={CheckCircle}
                                iconColor="text-green-600"
                                iconBackground="bg-green-50"
                            />

                            <StatCard
                                title="Cancelled"
                                value={cancelledCount}
                                subtitle="Cancelled appointments"
                                icon={XCircle}
                                iconColor="text-red-600"
                                iconBackground="bg-red-50"
                            />
                        </div>

                        <Card className="mt-6">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                <div>
                                    <h2 className="text-base font-semibold text-heading">
                                        Appointment Records
                                    </h2>
                                    <p className="mt-1 text-sm text-muted">
                                        Search and manage your appointments.
                                    </p>
                                </div>

                                <div className="flex flex-col gap-3 sm:flex-row">
                                    <div className="w-full sm:w-72">
                                        <Input
                                            placeholder="Search patient or appointment ID..."
                                            value={search}
                                            onChange={(event) => setSearch(event.target.value)}
                                        />
                                    </div>

                                    <div className="w-full sm:w-48">
                                        <Select
                                            value={statusFilter}
                                            onChange={(event) =>
                                                setStatusFilter(event.target.value)
                                            }
                                            options={[
                                                { label: "All Statuses", value: "ALL" },
                                                { label: "Confirmed", value: "CONFIRMED" },
                                                { label: "Completed", value: "COMPLETED" },
                                                { label: "Cancelled", value: "CANCELLED" },
                                                { label: "No Show", value: "NO_SHOW" },
                                            ]}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5">
                                <Table
                                    columns={columns}
                                    data={filteredAppointments}
                                    getRowKey={(row) => row.id}
                                    emptyMessage="No appointments found."
                                />
                            </div>

                            <p className="mt-4 text-xs text-muted">
                                Showing {filteredAppointments.length} of{" "}
                                {appointments.length} appointments
                            </p>
                        </Card>
                    </>
                )}

                <Modal
                    open={detailsOpen}
                    onClose={() => {
                        if (!updating) setDetailsOpen(false);
                    }}
                    title="Appointment Details"
                    description="Review patient and consultation information."
                    size="lg"
                >
                    {selectedAppointment && (
                        <div className="space-y-5">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm text-muted">
                                        Appointment ID
                                    </p>
                                    <p className="break-all font-semibold text-heading">
                                        {selectedAppointment.id}
                                    </p>
                                </div>

                                <Badge
                                    variant={
                                        statusVariant[selectedAppointment.status] || "default"
                                    }
                                >
                                    {selectedAppointment.status}
                                </Badge>
                            </div>

                            <div className="rounded-xl border border-border p-4">
                                <div className="mb-3 flex items-center gap-2 text-primary-600">
                                    <UserRound size={18} />
                                    <span className="text-sm font-semibold">
                                        Patient Information
                                    </span>
                                </div>

                                <p className="font-semibold text-heading">
                                    {patientUser?.name || "Unknown"}
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    {patientUser?.email || "Email not available"}
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Age: {patientAge !== null ? `${patientAge} years` : "Not provided"}
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Phone: {patientUser?.phone || "Not provided"}
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Gender: {patient?.gender || "Not provided"}
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Blood Group: {patient?.bloodGroup || "Not provided"}
                                </p>

                                <p className="mt-1 text-sm text-muted">
                                    Allergies: {patient?.allergies || "Not provided"}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-muted">
                                        Appointment Date
                                    </p>
                                    <p className="mt-1 font-medium text-heading">
                                        {formatDate(selectedAppointment.appointmentDate)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-muted">
                                        Appointment Time
                                    </p>
                                    <p className="mt-1 font-medium text-heading">
                                        {formatTime(selectedAppointment.slotTime)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-muted">
                                        End Time
                                    </p>
                                    <p className="mt-1 font-medium text-heading">
                                        {formatTime(selectedAppointment.endTime)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-muted">
                                        Reason
                                    </p>
                                    <p className="mt-1 font-medium text-heading">
                                        {selectedAppointment.reason || "—"}
                                    </p>
                                </div>
                            </div>

                            {actionError && (
                                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                    {actionError}
                                </p>
                            )}

                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-border pt-4 sm:flex-row">
                                <Button
                                    variant="outline"
                                    disabled={updating}
                                    onClick={() => setDetailsOpen(false)}
                                >
                                    Close
                                </Button>

                                {selectedAppointment.status === "CONFIRMED" && (
                                    <>
                                        <Button
                                            variant="outline"
                                            disabled={updating}
                                            onClick={() =>
                                                updateAppointmentStatus(
                                                    selectedAppointment.id,
                                                    "NO_SHOW"
                                                )
                                            }
                                        >
                                            Mark No Show
                                        </Button>

                                        <Button
                                            disabled={updating}
                                            leftIcon={<CheckCircle size={16} />}
                                            onClick={() =>
                                                updateAppointmentStatus(
                                                    selectedAppointment.id,
                                                    "COMPLETED"
                                                )
                                            }
                                        >
                                            {updating ? "Updating..." : "Mark Completed"}
                                        </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </Modal>
            </PageContainer>
        </DashboardLayout>
    );
}

export default AppointmentsPage;
