
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Search,
    Clock,
    TestTube2,
    FileCheck2,
    RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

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

const statusVariants = {
    BOOKED: "warning",
    SAMPLE_COLLECTED: "info",
    REPORT_READY: "success",
};

const formatDate = (value) => {
    if (!value) return "—";

    return new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeZone: "Asia/Kolkata",
    }).format(new Date(value));
};

const getErrorMessage = (error) =>
    error.response?.data?.message ||
    "Something went wrong. Please try again.";

function LabManagementPage() {
    const [bookings, setBookings] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 50,
        total: 0,
        totalPages: 0,
    });

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [selected, setSelected] = useState(null);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    const [reportForm, setReportForm] = useState({
        resultSummary: "",
        reportFileUrl: "",
        remarks: "",
    });

    const fetchBookings = useCallback(
        async ({ silent = false } = {}) => {
            try {
                if (silent) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }

                const params = {
                    page: pagination.page,
                    limit: pagination.limit,
                };

                if (status) {
                    params.status = status;
                }

                const response = await api.get(
                    "/lab/bookings/management",
                    { params }
                );

                const data = response.data?.data;

                setBookings(
                    Array.isArray(data?.bookings)
                        ? data.bookings
                        : []
                );

                setPagination((current) => ({
                    ...current,
                    ...(data?.pagination || {}),
                }));
            } catch (error) {
                toast.error(getErrorMessage(error));
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [pagination.page, pagination.limit, status]
    );

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    const filteredBookings = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return bookings;

        return bookings.filter((booking) => {
            const searchableValues = [
                booking.id,
                booking.patient?.user?.name,
                booking.patient?.user?.email,
                booking.labTest?.name,
                booking.labTest?.code,
                booking.doctor?.user?.name,
            ];

            return searchableValues
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
                .includes(query);
        });
    }, [bookings, search]);

    const counts = useMemo(
        () => ({
            booked: bookings.filter(
                (item) => item.status === "BOOKED"
            ).length,

            collected: bookings.filter(
                (item) => item.status === "SAMPLE_COLLECTED"
            ).length,

            ready: bookings.filter(
                (item) => item.status === "REPORT_READY"
            ).length,
        }),
        [bookings]
    );

    const openBooking = (booking) => {
        setSelected(booking);

        setReportForm({
            resultSummary: booking.report?.resultSummary || "",
            reportFileUrl: booking.report?.reportFileUrl || "",
            remarks: booking.report?.remarks || "",
        });
    };

    const updateStatus = async (booking) => {
        try {
            setActionLoading(true);

            await api.patch(
                `/lab/bookings/${booking.id}/status`,
                {
                    status: "SAMPLE_COLLECTED",
                }
            );

            toast.success("Sample marked as collected");

            setSelected(null);

            await fetchBookings({ silent: true });
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setActionLoading(false);
        }
    };

    const submitReport = async (event) => {
        event.preventDefault();

        if (!selected) return;

        try {
            setActionLoading(true);

            await api.post(
                `/lab/bookings/${selected.id}/report`,
                {
                    resultSummary: reportForm.resultSummary.trim(),
                    reportFileUrl:
                        reportForm.reportFileUrl.trim() || undefined,
                    remarks:
                        reportForm.remarks.trim() || undefined,
                }
            );

            toast.success("Lab report created successfully");

            setSelected(null);

            setReportForm({
                resultSummary: "",
                reportFileUrl: "",
                remarks: "",
            });

            await fetchBookings({ silent: true });
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setActionLoading(false);
        }
    };

    const columns = [
        {
            key: "patient",
            header: "Patient",
            render: (_, row) => (
                <div>
                    <p className="font-semibold text-heading">
                        {row.patient?.user?.name || "—"}
                    </p>
                    <p className="text-xs text-muted">
                        {row.patient?.user?.email || ""}
                    </p>
                </div>
            ),
        },
        {
            key: "test",
            header: "Lab Test",
            render: (_, row) => (
                <div>
                    <p className="font-medium text-heading">
                        {row.labTest?.name || "—"}
                    </p>
                    <p className="text-xs text-muted">
                        {row.labTest?.code || ""}
                    </p>
                </div>
            ),
        },
        {
            key: "bookingDate",
            header: "Booking Date",
            render: (value) => formatDate(value),
        },
        {
            key: "doctor",
            header: "Requested By",
            render: (_, row) =>
                row.doctor?.user?.name || "Self booked",
        },
        {
            key: "status",
            header: "Status",
            render: (value) => (
                <Badge
                    variant={statusVariants[value] || "default"}
                >
                    {value?.replaceAll("_", " ") || "UNKNOWN"}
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
                    onClick={() => openBooking(row)}
                >
                    View
                </Button>
            ),
        },
    ];

    return (
        <DashboardLayout
            role="PHARMACIST"
            title="Lab Management"
            subtitle="Manage sample collection and lab reports"
        >
            <PageContainer>
                <PageHeader
                    title="Lab Management"
                    description="Review lab bookings, record sample collection and publish reports."
                    action={
                        <Button
                            variant="outline"
                            onClick={() =>
                                fetchBookings({ silent: true })
                            }
                            loading={refreshing}
                            leftIcon={<RefreshCw size={16} />}
                        >
                            Refresh
                        </Button>
                    }
                />

                {/* Database booking statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        title="Booked"
                        value={counts.booked}
                        icon={Clock}
                        iconColor="text-amber-600"
                        iconBackground="bg-amber-50"
                    />

                    <StatCard
                        title="Samples Collected"
                        value={counts.collected}
                        icon={TestTube2}
                        iconColor="text-primary-600"
                        iconBackground="bg-primary-50"
                    />

                    <StatCard
                        title="Reports Ready"
                        value={counts.ready}
                        icon={FileCheck2}
                        iconColor="text-green-600"
                        iconBackground="bg-green-50"
                    />
                </div>

                {/* Bookings table */}
                <Card
                    className="mt-6"
                    title="Lab Bookings"
                    description={`${pagination.total} total booking(s) from the database`}
                >
                    <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                            placeholder="Search patient, test, doctor or booking ID..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            leftIcon={<Search size={17} />}
                        />

                        <Select
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);

                                setPagination((current) => ({
                                    ...current,
                                    page: 1,
                                }));
                            }}
                            placeholder="All statuses"
                            options={[
                                {
                                    label: "Booked",
                                    value: "BOOKED",
                                },
                                {
                                    label: "Sample collected",
                                    value: "SAMPLE_COLLECTED",
                                },
                                {
                                    label: "Report ready",
                                    value: "REPORT_READY",
                                },
                            ]}
                        />
                    </div>

                    {loading ? (
                        <div className="py-12">
                            <LoadingSpinner />
                        </div>
                    ) : (
                        <Table
                            columns={columns}
                            data={filteredBookings}
                            getRowKey={(row) => row.id}
                            emptyMessage="No lab bookings found."
                        />
                    )}
                </Card>

                {/* Booking details modal */}
                <Modal
                    open={Boolean(selected)}
                    onClose={() =>
                        !actionLoading && setSelected(null)
                    }
                    title="Lab Booking Details"
                    description="Booking information retrieved from the MediCare database."
                    size="lg"
                >
                    {selected && (
                        <div className="space-y-5">
                            <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                                <div>
                                    <p className="text-muted">Patient</p>
                                    <p className="font-semibold text-heading">
                                        {selected.patient?.user?.name || "—"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Patient email</p>
                                    <p className="font-semibold text-heading">
                                        {selected.patient?.user?.email || "—"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Lab test</p>
                                    <p className="font-semibold text-heading">
                                        {selected.labTest?.name || "—"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Requested by</p>
                                    <p className="font-semibold text-heading">
                                        {selected.doctor?.user?.name ||
                                            "Patient booking"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Booking date</p>
                                    <p className="font-semibold text-heading">
                                        {formatDate(selected.bookingDate)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Status</p>
                                    <Badge
                                        variant={
                                            statusVariants[selected.status] ||
                                            "default"
                                        }
                                    >
                                        {selected.status?.replaceAll("_", " ")}
                                    </Badge>
                                </div>

                                <div>
                                    <p className="text-muted">Sample collected</p>
                                    <p className="font-semibold text-heading">
                                        {formatDate(selected.collectedAt)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Report ready</p>
                                    <p className="font-semibold text-heading">
                                        {formatDate(selected.reportReadyAt)}
                                    </p>
                                </div>
                            </div>

                            {selected.notes && (
                                <div className="rounded-lg bg-surface p-3 text-sm">
                                    <p className="font-semibold text-heading">
                                        Booking notes
                                    </p>

                                    <p className="mt-1 text-muted">
                                        {selected.notes}
                                    </p>
                                </div>
                            )}

                            {selected.status === "BOOKED" && (
                                <Button
                                    block
                                    loading={actionLoading}
                                    onClick={() => updateStatus(selected)}
                                >
                                    Mark Sample Collected
                                </Button>
                            )}

                            {selected.status === "SAMPLE_COLLECTED" && (
                                <form
                                    onSubmit={submitReport}
                                    className="space-y-3 border-t border-border pt-4"
                                >
                                    <h3 className="font-semibold text-heading">
                                        Create Lab Report
                                    </h3>

                                    <label className="block text-sm font-medium text-heading">
                                        Result Summary *

                                        <textarea
                                            required
                                            rows={4}
                                            value={reportForm.resultSummary}
                                            onChange={(event) =>
                                                setReportForm((current) => ({
                                                    ...current,
                                                    resultSummary: event.target.value,
                                                }))
                                            }
                                            className="mt-1 w-full rounded-lg border border-border p-3 text-sm outline-none focus:border-primary-500"
                                            placeholder="Enter the verified laboratory findings..."
                                        />
                                    </label>

                                    <Input
                                        label="Report file URL (optional)"
                                        type="url"
                                        value={reportForm.reportFileUrl}
                                        onChange={(event) =>
                                            setReportForm((current) => ({
                                                ...current,
                                                reportFileUrl: event.target.value,
                                            }))
                                        }
                                        placeholder="https://..."
                                    />

                                    <label className="block text-sm font-medium text-heading">
                                        Remarks (optional)

                                        <textarea
                                            rows={2}
                                            value={reportForm.remarks}
                                            onChange={(event) =>
                                                setReportForm((current) => ({
                                                    ...current,
                                                    remarks: event.target.value,
                                                }))
                                            }
                                            className="mt-1 w-full rounded-lg border border-border p-3 text-sm outline-none focus:border-primary-500"
                                        />
                                    </label>

                                    <Button
                                        type="submit"
                                        block
                                        loading={actionLoading}
                                    >
                                        Publish Report
                                    </Button>
                                </form>
                            )}

                            {selected.status === "REPORT_READY" &&
                                selected.report && (
                                    <div className="space-y-2 rounded-lg border border-border p-3">
                                        <h3 className="font-semibold text-heading">
                                            Report
                                        </h3>

                                        <p className="whitespace-pre-wrap text-sm text-muted">
                                            {selected.report.resultSummary}
                                        </p>

                                        {selected.report.remarks && (
                                            <p className="text-sm text-muted">
                                                Remarks: {selected.report.remarks}
                                            </p>
                                        )}

                                        {selected.report.reportFileUrl && (
                                            <a
                                                href={selected.report.reportFileUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-sm font-medium text-primary-700 underline"
                                            >
                                                Open report file
                                            </a>
                                        )}
                                    </div>
                                )}
                        </div>
                    )}
                </Modal>
            </PageContainer>
        </DashboardLayout>
    );
}

export default LabManagementPage;
