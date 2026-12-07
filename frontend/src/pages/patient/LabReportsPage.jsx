
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    FlaskConical,
    Search,
    CalendarDays,
    FileText,
    RefreshCw,
    ExternalLink,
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
import Modal from "../../components/ui/Modal";
import Table from "../../components/ui/Table";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";

const statusVariant = {
    BOOKED: "warning",
    SAMPLE_COLLECTED: "info",
    REPORT_READY: "success",
};

const formatDate = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

function LabReportsPage() {
    const [user, setUser] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [selected, setSelected] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadLabBookings = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [profileResponse, bookingsResponse] = await Promise.all([
                api.get("/auth/me"),
                api.get("/lab/bookings/my"),
            ]);

            setUser(profileResponse.data.data.user);
            setBookings(bookingsResponse.data.data.bookings || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your lab records. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadLabBookings();
    }, [loadLabBookings]);

    const filteredBookings = useMemo(() => {
        const query = search.toLowerCase();

        return bookings.filter((booking) => {
            const testName = booking.labTest?.name || "";
            const doctorName = booking.doctor?.user?.name || "";
            const bookingId = booking.id || "";

            const matchesSearch =
                `${bookingId} ${testName} ${doctorName}`
                    .toLowerCase()
                    .includes(query);

            const matchesStatus = !status || booking.status === status;

            return matchesSearch && matchesStatus;
        });
    }, [bookings, search, status]);

    const ready = bookings.filter(
        (item) => item.status === "REPORT_READY"
    ).length;

    const pending = bookings.length - ready;


    const columns = [
        {
            key: "id",
            header: "Booking ID",
            render: (_, row) => (
                <span className="font-medium text-heading">
                    {row?.id?.slice(0, 8) || "—"}
                </span>
            ),
        },
        {
            key: "test",
            header: "Test Name",
            render: (_, row) => row?.labTest?.name || "—",
        },
        {
            key: "doctor",
            header: "Ordered By",
            render: (_, row) => row?.doctor?.user?.name || "—",
        },
        {
            key: "date",
            header: "Booking Date",
            render: (_, row) => formatDate(row?.bookingDate),
        },
        {
            key: "status",
            header: "Status",
            render: (_, row) => (
                <Badge
                    variant={statusVariant[row?.status] || "secondary"}
                >
                    {row?.status?.replaceAll("_", " ") || "—"}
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
                    View Details
                </Button>
            ),
        },
    ];

    if (loading) {
        return (
            <DashboardLayout
                user={user}
                role="PATIENT"
                title="Lab Reports"
                subtitle="Access your diagnostic test records"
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
                title="Lab Reports"
                subtitle="Access your diagnostic test records"
            >
                <PageContainer>
                    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                        <p className="font-semibold text-red-700">
                            Unable to load lab records
                        </p>
                        <p className="mt-2 text-sm text-red-600">{error}</p>

                        <Button
                            className="mt-4"
                            onClick={loadLabBookings}
                            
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
            title="Lab Reports"
            subtitle="Access your diagnostic test records"
        >
            <PageContainer>
                <PageHeader
                    title="My Lab Reports"
                    description="Track your laboratory tests and view completed reports."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        title="Total Tests"
                        value={bookings.length}
                        icon={FlaskConical}
                        iconColor="text-primary-600"
                        iconBackground="bg-primary-50"
                    />

                    <StatCard
                        title="Reports Ready"
                        value={ready}
                        icon={FileText}
                        iconColor="text-green-600"
                        iconBackground="bg-green-50"
                    />

                    <StatCard
                        title="Pending Tests"
                        value={pending}
                        icon={CalendarDays}
                        iconColor="text-amber-600"
                        iconBackground="bg-amber-50"
                    />
                </div>

                <Card className="mt-6" title="Laboratory History">
                    <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                            placeholder="Search test or booking ID..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            leftIcon={<Search size={17} />}
                        />

                        <Select
                            value={status}
                            onChange={(event) => setStatus(event.target.value)}
                            placeholder="All Statuses"
                            options={[
                                { label: "Booked", value: "BOOKED" },
                                { label: "Sample Collected", value: "SAMPLE_COLLECTED" },
                                { label: "Report Ready", value: "REPORT_READY" },
                            ]}
                        />
                    </div>

                    {filteredBookings.length > 0 ? (
                        <Table
                            columns={columns}
                            data={filteredBookings}
                            getRowKey={(row) => row.id}
                            emptyMessage="No lab records found."
                        />
                    ) : (
                        <EmptyState
                            title="No lab bookings found"
                            description="Your laboratory bookings and reports will appear here."
                        />
                    )}
                </Card>

                <Modal
                    open={Boolean(selected)}
                    onClose={() => setSelected(null)}
                    title="Laboratory Report"
                    description="Your diagnostic test information."
                >
                    {selected && (
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-muted">Test Name</p>
                                <p className="font-semibold text-heading">
                                    {selected.labTest?.name || "—"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted">Booking ID</p>
                                <p className="font-semibold text-heading">
                                    {selected.id}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted">Ordered By</p>
                                <p className="font-semibold text-heading">
                                    {selected.doctor?.user?.name || "—"}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted">Booking Date</p>
                                <p className="font-semibold text-heading">
                                    {formatDate(selected.bookingDate)}
                                </p>
                            </div>

                            <div>
                                <p className="mb-2 text-xs text-muted">Status</p>
                                <Badge
                                    variant={statusVariant[selected.status] || "secondary"}
                                >
                                    {selected.status?.replaceAll("_", " ") || "—"}
                                </Badge>
                            </div>

                            {selected.report?.resultSummary && (
                                <div className="rounded-xl bg-surface p-4">
                                    <p className="text-sm font-semibold text-heading">
                                        Report Summary
                                    </p>
                                    <p className="mt-2 text-sm text-muted">
                                        {selected.report.resultSummary}
                                    </p>
                                </div>
                            )}

                            {selected.report?.remarks && (
                                <div>
                                    <p className="text-sm font-semibold text-heading">
                                        Remarks
                                    </p>
                                    <p className="mt-1 text-sm text-muted">
                                        {selected.report.remarks}
                                    </p>
                                </div>
                            )}

                            {selected.report?.reportFileUrl && (
                                <a
                                    href={selected.report.reportFileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-sm font-medium text-primary-600 hover:underline"
                                >
                                    <FileText size={16} />
                                    View / Download Report
                                    <ExternalLink size={14} />
                                </a>
                            )}

                            {selected.status !== "REPORT_READY" && (
                                <p className="text-xs text-muted">
                                    Your report will be available after laboratory processing is complete.
                                </p>
                            )}
                        </div>
                    )}
                </Modal>
            </PageContainer>
        </DashboardLayout>
    );
}

export default LabReportsPage;
