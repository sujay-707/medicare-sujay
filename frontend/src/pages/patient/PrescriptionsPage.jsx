
import { useCallback, useEffect, useMemo, useState } from "react";
import { FileText, Search, Pill, CalendarDays, RefreshCw } from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Modal from "../../components/ui/Modal";
import Table from "../../components/ui/Table";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";

const formatDate = (value) => {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

function PrescriptionsPage() {
    const [user, setUser] = useState(null);
    const [prescriptions, setPrescriptions] = useState([]);
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadPrescriptions = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [profileResponse, prescriptionsResponse] = await Promise.all([
                api.get("/auth/me"),
                api.get("/prescriptions/my"),
            ]);

            setUser(profileResponse.data.data.user);
            setPrescriptions(prescriptionsResponse.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load prescriptions. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadPrescriptions();
    }, [loadPrescriptions]);

    const filteredPrescriptions = useMemo(() => {
        const query = search.toLowerCase();

        return prescriptions.filter((prescription) => {
            const doctorName = prescription.doctor?.user?.name || "";
            const prescriptionId = prescription.id || "";

            const medicineNames = (prescription.items || [])
                .map((item) => item.medicine?.name || "")
                .join(" ");

            return `${prescriptionId} ${doctorName} ${medicineNames}`
                .toLowerCase()
                .includes(query);
        });
    }, [prescriptions, search]);

    const totalMedicines = prescriptions.reduce(
        (total, prescription) =>
            total + (prescription.items?.length || 0),
        0
    );

    const latestPrescription = prescriptions[0];


    const columns = [
        {
            key: "id",
            header: "Prescription ID",
            render: (_, row) => (
                <span className="font-medium text-heading">
                    {row?.id?.slice(0, 8) || "—"}
                </span>
            ),
        },
        {
            key: "doctor",
            header: "Prescribed By",
            render: (_, row) => row?.doctor?.user?.name || "—",
        },
        {
            key: "date",
            header: "Date",
            render: (_, row) => formatDate(row?.createdAt),
        },
        {
            key: "medicines",
            header: "Medicines",
            render: (_, row) => (
                <span>{row?.items?.length || 0} medicines</span>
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
                title="My Prescriptions"
                subtitle="View medicines prescribed by your doctors"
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
                title="My Prescriptions"
                subtitle="View medicines prescribed by your doctors"
            >
                <PageContainer>
                    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
                        <p className="font-semibold text-red-700">
                            Unable to load prescriptions
                        </p>
                        <p className="mt-2 text-sm text-red-600">{error}</p>

                        <Button
                            className="mt-4"
                            onClick={loadPrescriptions}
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
            title="My Prescriptions"
            subtitle="View medicines prescribed by your doctors"
        >
            <PageContainer>
                <PageHeader
                    title="My Prescriptions"
                    description="Access your prescription history and medicine instructions."
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        title="Total Prescriptions"
                        value={prescriptions.length}
                        icon={FileText}
                        iconColor="text-primary-600"
                        iconBackground="bg-primary-50"
                    />

                    <StatCard
                        title="Prescribed Medicines"
                        value={totalMedicines}
                        icon={Pill}
                        iconColor="text-green-600"
                        iconBackground="bg-green-50"
                    />

                    <StatCard
                        title="Latest Prescription"
                        value={
                            latestPrescription
                                ? formatDate(latestPrescription.createdAt)
                                : "—"
                        }
                        icon={CalendarDays}
                        iconColor="text-purple-600"
                        iconBackground="bg-purple-50"
                    />
                </div>

                <Card
                    className="mt-6"
                    title="Prescription History"
                    description="Your prescriptions from previous consultations."
                >
                    <div className="mb-5">
                        <Input
                            placeholder="Search prescription, doctor or medicine..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            leftIcon={<Search size={17} />}
                        />
                    </div>

                    {filteredPrescriptions.length > 0 ? (
                        <Table
                            columns={columns}
                            data={filteredPrescriptions}
                            getRowKey={(row) => row.id}
                            emptyMessage="No prescriptions found."
                        />
                    ) : (
                        <EmptyState
                            title="No prescriptions found"
                            description="Your prescription records will appear here when a doctor creates one for you."
                        />
                    )}
                </Card>

                <Modal
                    open={Boolean(selected)}
                    onClose={() => setSelected(null)}
                    title="Prescription Details"
                    description="Review your prescribed medicines and instructions."
                    size="lg"
                >
                    {selected && (
                        <div className="space-y-5">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-muted">Prescription ID</p>
                                    <p className="font-semibold text-heading">
                                        {selected.id}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Date</p>
                                    <p className="font-semibold text-heading">
                                        {formatDate(selected.createdAt)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Doctor</p>
                                    <p className="font-semibold text-heading">
                                        {selected.doctor?.user?.name || "—"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-muted">Appointment ID</p>
                                    <p className="font-semibold text-heading">
                                        {selected.appointment?.id || "—"}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="mb-3 font-semibold text-heading">
                                    Prescribed Medicines
                                </h3>

                                {selected.items?.length > 0 ? (
                                    <div className="space-y-3">
                                        {selected.items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="rounded-xl border border-border p-4"
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <div>
                                                        <p className="font-semibold text-heading">
                                                            {item.medicine?.name || "Medicine"}
                                                        </p>

                                                        <p className="mt-1 text-xs text-muted">
                                                            {[
                                                                item.medicine?.strength,
                                                                item.medicine?.dosageForm,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(" · ") || "—"}
                                                        </p>
                                                    </div>

                                                    <Badge variant="info">
                                                        {item.duration || "Duration not specified"}
                                                    </Badge>
                                                </div>

                                                <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-muted">
                                                    <span>
                                                        Dosage: {item.dose || "—"}
                                                    </span>

                                                    <span>
                                                        Frequency: {item.frequency || "—"}
                                                    </span>

                                                    <span>
                                                        Quantity: {item.quantity ?? "—"}
                                                    </span>
                                                </div>

                                                {item.instructions && (
                                                    <p className="mt-3 border-t border-border pt-3 text-sm text-muted">
                                                        Instructions: {item.instructions}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <EmptyState
                                        title="No medicine details"
                                        description="No medicines are attached to this prescription."
                                    />
                                )}
                            </div>

                            {selected.notes && (
                                <div className="rounded-xl bg-primary-50 p-4">
                                    <p className="text-sm font-semibold text-primary-700">
                                        Doctor's Notes
                                    </p>

                                    <p className="mt-1 text-sm text-primary-700">
                                        {selected.notes}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </Modal>
            </PageContainer>
        </DashboardLayout>
    );
}

export default PrescriptionsPage;
