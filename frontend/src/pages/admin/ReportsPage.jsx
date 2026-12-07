
import { useCallback, useEffect, useState } from "react";

import {
  RefreshCw,
  Users,
  CalendarDays,
  IndianRupee,
  ShoppingCart,
  FlaskConical,
  Stethoscope,
  Package,
  Activity,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import api from "../../services/api";

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(status) {
  if (!status) return "Unknown";

  return status
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusVariant(status) {
  switch (status) {
    case "COMPLETED":
    case "DELIVERED":
      return "success";
    case "CANCELLED":
    case "NO_SHOW":
      return "danger";
    case "CONFIRMED":
    case "PENDING":
      return "warning";
    default:
      return "secondary";
  }
}

function ReportsPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/dashboard");

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || "Failed to load reports"
        );
      }

      setDashboard(response.data.data);
    } catch (err) {
      console.error("Reports fetch error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const overview = dashboard?.overview;
  const charts = dashboard?.charts;
  const recentAppointments = dashboard?.recentAppointments || [];
  const recentOrders = dashboard?.recentOrders || [];
  const lowStockMedicines = dashboard?.lowStockMedicines || [];

  const statistics = [
    {
      title: "Total Patients",
      value: overview?.totalPatients ?? 0,
      subtitle: "Active patient accounts",
      icon: Users,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
    },
    {
      title: "Total Doctors",
      value: overview?.totalDoctors ?? 0,
      subtitle: "Active doctor accounts",
      icon: Stethoscope,
      iconColor: "text-primary-600",
      iconBackground: "bg-primary-50",
    },
    {
      title: "Appointments",
      value: overview?.totalAppointments ?? 0,
      subtitle: "All recorded appointments",
      icon: CalendarDays,
      iconColor: "text-purple-600",
      iconBackground: "bg-purple-50",
    },
    {
      title: "Delivered Revenue",
      value: formatCurrency(overview?.deliveredRevenue),
      subtitle: "Revenue from delivered orders",
      icon: IndianRupee,
      iconColor: "text-green-600",
      iconBackground: "bg-green-50",
    },
    {
      title: "Pharmacy Orders",
      value: overview?.totalOrders ?? 0,
      subtitle: "All recorded orders",
      icon: ShoppingCart,
      iconColor: "text-orange-600",
      iconBackground: "bg-orange-50",
    },
    {
      title: "Lab Bookings",
      value: overview?.totalLabBookings ?? 0,
      subtitle: "All recorded lab bookings",
      icon: FlaskConical,
      iconColor: "text-teal-600",
      iconBackground: "bg-teal-50",
    },
  ];

  const appointmentStatuses = charts?.appointments || [];
  const orderStatuses = charts?.orders || [];
  const labStatuses = charts?.labBookings || [];

  return (
    <DashboardLayout
      role="ADMIN"
      title="Reports & Analytics"
      subtitle="Hospital performance and operational insights"
    >
      <PageContainer>
        <PageHeader
          title="Reports & Analytics"
          description="View statistics and operational information from the database."
          action={
            <Button
              variant="outline"
              leftIcon={<RefreshCw size={16} />}
              onClick={fetchReports}
              loading={loading}
              disabled={loading}
            >
              Refresh
            </Button>
          }
        />

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && !dashboard ? (
          <div className="py-16 text-center text-muted">
            Loading reports from the database...
          </div>
        ) : dashboard ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {statistics.map((stat) => (
                <StatCard
                  key={stat.title}
                  {...stat}
                />
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
              <Card
                title="Appointment Status"
                description="Current appointment distribution."
              >
                <StatusList items={appointmentStatuses} />
              </Card>

              <Card
                title="Pharmacy Order Status"
                description="Current pharmacy order distribution."
              >
                <StatusList items={orderStatuses} />
              </Card>

              <Card
                title="Lab Booking Status"
                description="Current lab booking distribution."
              >
                <StatusList items={labStatuses} />
              </Card>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
              <Card
                title="Recent Appointments"
                description="Latest appointment records."
              >
                {recentAppointments.length === 0 ? (
                  <EmptyState message="No appointment records found." />
                ) : (
                  <div className="divide-y divide-border">
                    {recentAppointments.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold text-heading">
                            {appointment.patient?.user?.name || "Patient"}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            {appointment.doctor?.user?.name || "Doctor"}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {formatDate(appointment.appointmentDate)}
                            {appointment.slotTime
                              ? ` · ${appointment.slotTime}`
                              : ""}
                          </p>
                        </div>

                        <Badge variant={getStatusVariant(appointment.status)}>
                          {formatStatus(appointment.status)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card
                title="Recent Pharmacy Orders"
                description="Latest order records."
              >
                {recentOrders.length === 0 ? (
                  <EmptyState message="No pharmacy orders found." />
                ) : (
                  <div className="divide-y divide-border">
                    {recentOrders.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold text-heading">
                            {order.patient?.user?.name || "Patient"}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            {order.items?.length ?? 0} medicine items
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {formatDate(order.createdAt)}
                            {" · "}
                            {formatCurrency(order.totalAmount)}
                          </p>
                        </div>

                        <Badge variant={getStatusVariant(order.status)}>
                          {formatStatus(order.status)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <Card
              className="mt-6"
              title="Low Stock Medicines"
              description="Medicines currently flagged by the backend inventory query."
            >
              {lowStockMedicines.length === 0 ? (
                <EmptyState message="No low-stock medicines were returned by the server." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-muted">
                        <th className="px-3 py-3 font-medium">Medicine</th>
                        <th className="px-3 py-3 font-medium">Category</th>
                        <th className="px-3 py-3 font-medium">Stock</th>
                        <th className="px-3 py-3 font-medium">Reorder Level</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lowStockMedicines.map((medicine) => (
                        <tr
                          key={medicine.id}
                          className="border-b border-border last:border-0"
                        >
                          <td className="px-3 py-3 font-medium text-heading">
                            {medicine.name}
                          </td>
                          <td className="px-3 py-3 text-muted">
                            {medicine.category}
                          </td>
                          <td className="px-3 py-3 text-heading">
                            {medicine.stock}
                          </td>
                          <td className="px-3 py-3 text-heading">
                            {medicine.reorderLevel}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-surface p-4 text-sm text-muted">
              <Activity
                size={18}
                className="mt-0.5 shrink-0 text-primary-600"
              />
              <p>
                All figures and records on this page are retrieved from the
                admin dashboard API. Monthly revenue trends and department-wise
                analytics are not currently provided by the backend.
              </p>
            </div>
          </>
        ) : null}
      </PageContainer>
    </DashboardLayout>
  );
}

function StatusList({ items }) {
  if (items.length === 0) {
    return <EmptyState message="No status records available." />;
  }

  return (
    <div className="space-y-4 pt-4">
      {items.map((item) => (
        <div
          key={item.status}
          className="flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <Package size={16} className="text-muted" />
            <span className="text-sm text-heading">
              {formatStatus(item.status)}
            </span>
          </div>

          <span className="text-sm font-semibold tabular-nums text-heading">
            {item.count}
          </span>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <p className="py-8 text-center text-sm text-muted">
      {message}
    </p>
  );
}

export default ReportsPage;
