
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  CalendarDays,
  CalendarCheck,
  CalendarX,
  Clock,
  Eye,
  XCircle,
  UserRound,
  Stethoscope,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";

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

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatTime(time) {
  if (!time) return "—";

  const date = new Date(time);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
}

function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [statistics, setStatistics] = useState({
    total: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    noShow: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // ==========================================
  // FETCH APPOINTMENTS FROM BACKEND
  // ==========================================

  const fetchAppointments = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const response = await api.get("/admin/appointments", {
          params: {
            page,
            limit,
            ...(search.trim() && { search: search.trim() }),
            ...(status !== "ALL" && { status }),
          },
        });

        const result = response.data.data;

        setAppointments(result.appointments || []);

        setStatistics(
          result.statistics || {
            total: 0,
            confirmed: 0,
            completed: 0,
            cancelled: 0,
            noShow: 0,
          }
        );

        setPagination(
          result.pagination || {
            total: 0,
            page: 1,
            limit,
            totalPages: 0,
          }
        );
      } catch (error) {
        console.error("Fetch appointments error:", error);

        toast.error(
          error.response?.data?.message ||
            "Failed to load appointments"
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, limit, search, status]
  );

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  // ==========================================
  // OPEN APPOINTMENT DETAILS
  // ==========================================

  const openDetails = (appointment) => {
    setSelectedAppointment(appointment);
    setDetailsOpen(true);
  };

  const closeDetails = () => {
    setDetailsOpen(false);
    setSelectedAppointment(null);
  };

  // ==========================================
  // CANCEL APPOINTMENT
  // ==========================================

  const cancelAppointment = async () => {
    if (!selectedAppointment) return;

    try {
      setCancelling(true);

      const response = await api.patch(
        `/admin/appointments/${selectedAppointment.id}/cancel`
      );

      toast.success(
        response.data.message || "Appointment cancelled successfully"
      );

      closeDetails();

      // Fetch the latest database records.
      await fetchAppointments(false);
    } catch (error) {
      console.error("Cancel appointment error:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to cancel appointment"
      );
    } finally {
      setCancelling(false);
    }
  };

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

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
            {row.patient?.user?.name || "—"}
          </p>
          <p className="text-xs text-muted">
            {row.patient?.user?.email || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "doctor",
      header: "Doctor",
      render: (_, row) => (
        <div>
          <p className="font-medium text-heading">
            {row.doctor?.user?.name || "—"}
          </p>
          <p className="text-xs text-muted">
            {row.doctor?.specialization || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "appointmentDate",
      header: "Date & Time",
      render: (value, row) => (
        <div>
          <p className="font-medium text-heading">
            {formatDate(value)}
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
      render: (value) => (
        <span className="text-sm text-muted">
          {value || "General consultation"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (value) => (
        <Badge variant={statusVariant[value] || "default"}>
          {value?.replaceAll("_", " ") || "—"}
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
          onClick={() => openDetails(row)}
          leftIcon={<Eye size={15} />}
        >
          View
        </Button>
      ),
    },
  ];

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <DashboardLayout
      role="ADMIN"
      title="Appointments"
      subtitle="Manage and monitor hospital appointments"
    >
      <PageContainer>
        <PageHeader
          title="Appointments"
          description="View, search, and manage patient appointments."
        />

        {/* STATISTICS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Appointments"
            value={statistics.total}
            subtitle="All appointment records"
            icon={CalendarDays}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />

          <StatCard
            title="Confirmed"
            value={statistics.confirmed}
            subtitle="Confirmed appointments"
            icon={CalendarCheck}
            iconColor="text-blue-600"
            iconBackground="bg-blue-50"
          />

          <StatCard
            title="Completed"
            value={statistics.completed}
            subtitle="Successfully completed"
            icon={Clock}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Cancelled"
            value={statistics.cancelled}
            subtitle="Cancelled appointments"
            icon={CalendarX}
            iconColor="text-red-600"
            iconBackground="bg-red-50"
          />
        </div>

        {/* APPOINTMENT TABLE */}

        <Card className="mt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-heading">
                Appointment Records
              </h2>

              <p className="mt-1 text-sm text-muted">
                Search and filter all hospital appointments.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="w-full sm:w-72">
                <Input
                  placeholder="Search patient, doctor or ID..."
                  value={search}
                  onChange={handleSearchChange}
                  leftIcon={<Search size={17} />}
                />
              </div>

              <div className="w-full sm:w-44">
                <Select
                  value={status}
                  onChange={handleStatusChange}
                  options={[
                    { label: "All Statuses", value: "ALL" },
                    { label: "Confirmed", value: "CONFIRMED" },
                    { label: "Completed", value: "COMPLETED" },
                    { label: "Cancelled", value: "CANCELLED" },
                    { label: "No Show", value: "NO_SHOW" },
                  ]}
                />
              </div>

              <Button
                variant="outline"
                onClick={() => fetchAppointments(false)}
                disabled={refreshing}
                leftIcon={<RefreshCw size={16} />}
              >
                Refresh
              </Button>
            </div>
          </div>

          <div className="mt-5">
            {loading ? (
              <div className="flex justify-center py-12">
                <RefreshCw className="animate-spin text-primary-600" size={24} />
              </div>
            ) : (
              <Table
                columns={columns}
                data={appointments}
                getRowKey={(row) => row.id}
                emptyMessage="No appointments found."
              />
            )}
          </div>

          {/* PAGINATION */}

          {!loading && (
            <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted">
                Showing {appointments.length} of {pagination.total} appointments
              </p>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((current) => current - 1)}
                  leftIcon={<ChevronLeft size={16} />}
                >
                  Previous
                </Button>

                <span className="text-sm text-muted">
                  Page {pagination.page} of {Math.max(1, pagination.totalPages)}
                </span>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    page >= pagination.totalPages || loading
                  }
                  onClick={() => setPage((current) => current + 1)}
                  rightIcon={<ChevronRight size={16} />}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* APPOINTMENT DETAILS MODAL */}

        <Modal
          open={detailsOpen}
          onClose={closeDetails}
          title="Appointment Details"
          description="View appointment and patient information."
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
                  {selectedAppointment.status?.replaceAll("_", " ")}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border p-4">
                  <div className="mb-3 flex items-center gap-2 text-primary-600">
                    <UserRound size={18} />
                    <span className="text-sm font-semibold">
                      Patient
                    </span>
                  </div>

                  <p className="font-medium text-heading">
                    {selectedAppointment.patient?.user?.name || "—"}
                  </p>

                  <p className="mt-1 text-sm text-muted">
                    {selectedAppointment.patient?.user?.email || "—"}
                  </p>

                  <p className="mt-1 text-sm text-muted">
                    {selectedAppointment.patient?.user?.phone || "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-border p-4">
                  <div className="mb-3 flex items-center gap-2 text-primary-600">
                    <Stethoscope size={18} />
                    <span className="text-sm font-semibold">
                      Doctor
                    </span>
                  </div>

                  <p className="font-medium text-heading">
                    {selectedAppointment.doctor?.user?.name || "—"}
                  </p>

                  <p className="mt-1 text-sm text-muted">
                    {selectedAppointment.doctor?.specialization || "—"}
                  </p>

                  <p className="mt-1 text-sm text-muted">
                    {selectedAppointment.doctor?.user?.email || "—"}
                  </p>
                </div>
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
                    Consultation Fee
                  </p>
                  <p className="mt-1 font-medium text-heading">
                    {selectedAppointment.doctor?.consultationFee != null
                      ? `₹${selectedAppointment.doctor.consultationFee}`
                      : "—"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted">
                  Appointment Reason
                </p>
                <p className="mt-1 font-medium text-heading">
                  {selectedAppointment.reason || "Not specified"}
                </p>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-border pt-4 sm:flex-row">
                <Button
                  variant="outline"
                  onClick={closeDetails}
                  disabled={cancelling}
                >
                  Close
                </Button>

                {selectedAppointment.status === "CONFIRMED" && (
                  <Button
                    variant="danger"
                    leftIcon={<XCircle size={16} />}
                    onClick={cancelAppointment}
                    loading={cancelling}
                    disabled={cancelling}
                  >
                    Cancel Appointment
                  </Button>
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
