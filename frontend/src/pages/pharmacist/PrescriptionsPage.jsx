
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FileText,
  Search,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  Pill,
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

const variants = {
  PENDING: "warning",
  VERIFIED: "success",
  REJECTED: "danger",
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
};

const formatCurrency = (value) =>
  `₹${Number(value || 0).toFixed(2)}`;

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Something went wrong. Please try again.";

function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    pending: 0,
    verified: 0,
    rejected: 0,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 100,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchPrescriptions = useCallback(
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

        if (search.trim()) {
          params.search = search.trim();
        }

        if (status) {
          params.status = status;
        }

        const response = await api.get("/prescriptions/pharmacist", {
          params,
        });

        const data = response.data?.data;

        setPrescriptions(
          Array.isArray(data?.prescriptions)
            ? data.prescriptions
            : []
        );

        setStatistics({
          total: data?.statistics?.total ?? 0,
          pending: data?.statistics?.pending ?? 0,
          verified: data?.statistics?.verified ?? 0,
          rejected: data?.statistics?.rejected ?? 0,
        });

        if (data?.pagination) {
          setPagination((current) => ({
            ...current,
            ...data.pagination,
          }));
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [pagination.page, pagination.limit, search, status]
  );

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  const tableData = useMemo(
    () =>
      prescriptions.map((prescription) => ({
        id: prescription.id,
        patient: prescription.patient?.user?.name || "—",
        doctor: prescription.doctor?.user?.name || "—",
        date: formatDate(prescription.createdAt),
        diagnosis: prescription.appointment?.reason || "—",
        status: prescription.status,
        medicines: prescription.items
          ?.map((item) => item.medicine?.name)
          .filter(Boolean)
          .join(", ") || "—",
        prescription,
      })),
    [prescriptions]
  );

  const updateStatus = async (nextStatus) => {
    if (!selected || selected.status !== "PENDING") return;

    try {
      setActionLoading(true);

      const response = await api.patch(
        `/prescriptions/${selected.id}/status`,
        {
          status: nextStatus,
        }
      );

      toast.success(
        response.data?.message || "Prescription status updated"
      );

      setSelected(null);
      await fetchPrescriptions({ silent: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: "id",
      header: "Prescription ID",
      render: (_, row) => (
        <span className="font-medium text-heading">
          {row.id.slice(0, 8)}...
        </span>
      ),
    },
    {
      key: "patient",
      header: "Patient",
    },
    {
      key: "doctor",
      header: "Doctor",
    },
    {
      key: "date",
      header: "Date",
    },
    {
      key: "diagnosis",
      header: "Reason",
    },
    {
      key: "status",
      header: "Status",
      render: (_, row) => (
        <Badge variant={variants[row.status] || "default"}>
          {row.status}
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
          onClick={() => setSelected(row.prescription)}
        >
          Review
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="PHARMACIST"
      title="Prescription Verification"
      subtitle="Review and verify patient prescriptions"
    >
      <PageContainer>
        <PageHeader
          title="Prescription Verification"
          description="Review prescriptions and verify prescribed medicines."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Prescriptions"
            value={statistics.total}
            icon={FileText}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />

          <StatCard
            title="Pending Review"
            value={statistics.pending}
            icon={Clock}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />

          <StatCard
            title="Verified"
            value={statistics.verified}
            icon={CheckCircle}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Rejected"
            value={statistics.rejected}
            icon={XCircle}
            iconColor="text-red-600"
            iconBackground="bg-red-50"
          />
        </div>

        <Card className="mt-6" title="Prescription Requests">
          <div className="mb-5 flex flex-col gap-4 md:flex-row">
            <div className="flex-1">
              <Input
                placeholder="Search patient, doctor, medicine..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                leftIcon={<Search size={17} />}
              />
            </div>

            <div className="w-full md:w-56">
              <Select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                placeholder="All Statuses"
                options={[
                  { label: "All Statuses", value: "" },
                  { label: "Pending", value: "PENDING" },
                  { label: "Verified", value: "VERIFIED" },
                  { label: "Rejected", value: "REJECTED" },
                ]}
              />
            </div>

            <Button
              variant="outline"
              onClick={() => fetchPrescriptions({ silent: true })}
              disabled={refreshing || loading}
            >
              <RefreshCw size={16} />
              Refresh
            </Button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-muted">
              Loading prescriptions from database...
            </div>
          ) : (
            <Table
              columns={columns}
              data={tableData}
              getRowKey={(row) => row.id}
              emptyMessage="No prescriptions found."
            />
          )}

          {!loading && pagination.total > 0 && (
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm">
              <span className="text-muted">
                Showing {tableData.length} of {pagination.total} prescriptions
              </span>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pagination.page <= 1 || loading}
                  onClick={() =>
                    setPagination((current) => ({
                      ...current,
                      page: current.page - 1,
                    }))
                  }
                >
                  Previous
                </Button>

                <span className="flex items-center text-muted">
                  {pagination.page} / {Math.max(pagination.totalPages, 1)}
                </span>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    pagination.page >= pagination.totalPages || loading
                  }
                  onClick={() =>
                    setPagination((current) => ({
                      ...current,
                      page: current.page + 1,
                    }))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Modal
          open={Boolean(selected)}
          onClose={() => !actionLoading && setSelected(null)}
          title="Review Prescription"
          description="Review the database prescription and medicine details."
        >
          {selected && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <p className="text-muted">Prescription ID</p>
                  <p className="break-all font-semibold text-heading">
                    {selected.id}
                  </p>
                </div>

                <div>
                  <p className="text-muted">Created Date</p>
                  <p className="font-semibold text-heading">
                    {formatDate(selected.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-muted">Patient</p>
                  <p className="font-semibold text-heading">
                    {selected.patient?.user?.name || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-muted">Doctor</p>
                  <p className="font-semibold text-heading">
                    {selected.doctor?.user?.name || "—"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted">Appointment Reason</p>
                <p className="font-medium text-heading">
                  {selected.appointment?.reason || "Not provided"}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">Patient Allergies</p>
                <p className="font-medium text-heading">
                  {selected.patient?.allergies || "Not recorded"}
                </p>
              </div>

              {selected.notes && (
                <div>
                  <p className="text-xs text-muted">Doctor's Notes</p>
                  <p className="text-sm text-heading">{selected.notes}</p>
                </div>
              )}

              <div>
                <p className="mb-3 flex items-center gap-2 font-semibold text-heading">
                  <Pill size={17} />
                  Prescribed Medicines
                </p>

                <div className="space-y-3">
                  {selected.items?.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-border p-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-heading">
                            {item.medicine?.name || "Medicine unavailable"}
                          </p>
                          <p className="text-xs text-muted">
                            {item.medicine?.strength || "—"} ·{" "}
                            {item.medicine?.dosageForm || "—"}
                          </p>
                        </div>

                        <Badge variant="info">
                          Qty: {item.quantity}
                        </Badge>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-muted">Dose</p>
                          <p className="text-heading">{item.dose}</p>
                        </div>

                        <div>
                          <p className="text-xs text-muted">Frequency</p>
                          <p className="text-heading">{item.frequency}</p>
                        </div>

                        <div>
                          <p className="text-xs text-muted">Duration</p>
                          <p className="text-heading">{item.duration}</p>
                        </div>

                        <div>
                          <p className="text-xs text-muted">Available Stock</p>
                          <p className="text-heading">
                            {item.medicine?.stock ?? "—"}
                          </p>
                        </div>
                      </div>

                      {item.instructions && (
                        <p className="mt-3 text-xs text-muted">
                          Instructions: {item.instructions}
                        </p>
                      )}

                      {item.medicine?.expiryDate && (
                        <p className="mt-2 text-xs text-muted">
                          Expiry: {formatDate(item.medicine.expiryDate)}
                        </p>
                      )}

                      {item.medicine?.price != null && (
                        <p className="mt-1 text-xs text-muted">
                          Unit price: {formatCurrency(item.medicine.price)}
                        </p>
                      )}
                    </div>
                  ))}

                  {!selected.items?.length && (
                    <p className="text-sm text-muted">
                      No medicine items found.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm text-muted">Current Status</span>
                <Badge variant={variants[selected.status] || "default"}>
                  {selected.status}
                </Badge>
              </div>

              {selected.status === "PENDING" && (
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={() => updateStatus("VERIFIED")}
                    loading={actionLoading}
                    disabled={actionLoading}
                  >
                    <CheckCircle size={16} />
                    Verify Prescription
                  </Button>

                  <Button
                    variant="danger"
                    onClick={() => updateStatus("REJECTED")}
                    loading={actionLoading}
                    disabled={actionLoading}
                  >
                    <XCircle size={16} />
                    Reject
                  </Button>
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
