
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pill,
  Search,
  PackageCheck,
  ClipboardCheck,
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

const statusVariants = {
  PENDING: "warning",
  DELIVERED: "success",
  CANCELLED: "info",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

const formatStatus = (status) =>
  status?.replaceAll("_", " ") || "Unknown";

function DispensingPage() {
  const [orders, setOrders] = useState([]);
  const [statistics, setStatistics] = useState({
    pending: 0,
    delivered: 0,
    cancelled: 0,
  });

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStatistics = useCallback(async () => {
    const [pending, delivered, cancelled] = await Promise.all([
      api.get("/orders", {
        params: { page: 1, limit: 1, status: "PENDING" },
      }),
      api.get("/orders", {
        params: { page: 1, limit: 1, status: "DELIVERED" },
      }),
      api.get("/orders", {
        params: { page: 1, limit: 1, status: "CANCELLED" },
      }),
    ]);

    setStatistics({
      pending: pending.data.data.pagination.total,
      delivered: delivered.data.data.pagination.total,
      cancelled: cancelled.data.data.pagination.total,
    });
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      setRefreshing(true);

      const response = await api.get("/orders", {
        params: {
          page,
          limit: 10,
          ...(status ? { status } : {}),
        },
      });

      const result = response.data.data;

      setOrders(result.orders || []);
      setTotalPages(result.pagination?.totalPages || 1);

      if (page > (result.pagination?.totalPages || 1)) {
        setPage(1);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load dispensing orders"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, status]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    fetchStatistics().catch((error) => {
      toast.error(
        error.response?.data?.message || "Failed to load order statistics"
      );
    });
  }, [fetchStatistics]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return orders;

    return orders.filter((order) => {
      const patientName = order.patient?.user?.name || "";
      const orderId = order.id || "";
      const prescriptionId = order.prescription?.id || "";
      const medicineNames = (order.items || [])
        .map((item) => item.medicine?.name || "")
        .join(" ");

      return `${orderId} ${patientName} ${prescriptionId} ${medicineNames}`
        .toLowerCase()
        .includes(query);
    });
  }, [orders, search]);

  const markDelivered = async () => {
    if (!selected || selected.status !== "PENDING") return;

    try {
      setActionLoading(true);

      const response = await api.patch(
        `/orders/${selected.id}/deliver`
      );

      toast.success(
        response.data.message || "Order marked as delivered"
      );

      setSelected(null);

      await Promise.all([fetchOrders(), fetchStatistics()]);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update order"
      );
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: "id",
      header: "Order ID",
      render: (_, row) => (
        <span className="font-medium text-heading">
          {row.id.slice(0, 8).toUpperCase()}
        </span>
      ),
    },
    {
      key: "patient",
      header: "Patient",
      render: (_, row) => row.patient?.user?.name || "—",
    },
    {
      key: "prescription",
      header: "Prescription",
      render: (_, row) =>
        row.prescription?.id
          ? row.prescription.id.slice(0, 8).toUpperCase()
          : "—",
    },
    {
      key: "medicines",
      header: "Medicines",
      render: (_, row) =>
        row.items?.length
          ? row.items.map((item) => item.medicine?.name).filter(Boolean).join(", ")
          : "—",
    },
    {
      key: "quantity",
      header: "Items",
      render: (_, row) =>
        row.items?.reduce((total, item) => total + item.quantity, 0) || 0,
    },
    {
      key: "createdAt",
      header: "Order Date",
      render: (_, row) => formatDate(row.createdAt),
    },
    {
      key: "status",
      header: "Status",
      render: (_, row) => (
        <Badge variant={statusVariants[row.status] || "info"}>
          {formatStatus(row.status)}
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
          View
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="PHARMACIST"
      title="Medicine Dispensing"
      subtitle="Manage pharmacy orders and medicine handovers"
    >
      <PageContainer>
        <PageHeader
          title="Medicine Dispensing"
          description="Review pharmacy orders and record completed medicine handovers."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Pending Orders"
            value={statistics.pending}
            icon={Pill}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />

          <StatCard
            title="Delivered Orders"
            value={statistics.delivered}
            icon={PackageCheck}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Cancelled Orders"
            value={statistics.cancelled}
            icon={ClipboardCheck}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />
        </div>

        <Card className="mt-6" title="Dispensing Records">
          <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              placeholder="Search patient, medicine or order ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              leftIcon={<Search size={17} />}
            />

            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              placeholder="All Statuses"
              options={[
                { label: "Pending", value: "PENDING" },
                { label: "Delivered", value: "DELIVERED" },
                { label: "Cancelled", value: "CANCELLED" },
              ]}
            />
          </div>

          <div className="mb-4 flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                fetchOrders();
                fetchStatistics();
              }}
              disabled={refreshing}
              leftIcon={<RefreshCw size={15} />}
            >
              Refresh
            </Button>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-muted">
              Loading dispensing records...
            </p>
          ) : (
            <>
              <Table
                columns={columns}
                data={filteredOrders}
                getRowKey={(row) => row.id}
                emptyMessage="No pharmacy orders found."
              />

              <div className="mt-5 flex items-center justify-between">
                <p className="text-sm text-muted">
                  Page {page} of {totalPages}
                </p>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1 || refreshing}
                    onClick={() => setPage((current) => current - 1)}
                  >
                    Previous
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages || refreshing}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card>

        <Modal
          open={Boolean(selected)}
          onClose={() => !actionLoading && setSelected(null)}
          title="Dispensing Details"
          description="Review the actual pharmacy order before completing the handover."
        >
          {selected && (
            <div className="space-y-4">
              {[
                ["Order ID", selected.id],
                ["Patient", selected.patient?.user?.name || "—"],
                ["Patient Email", selected.patient?.user?.email || "—"],
                [
                  "Prescription ID",
                  selected.prescription?.id || "No prescription linked",
                ],
                ["Order Date", formatDate(selected.createdAt)],
                ["Delivered Date", formatDate(selected.deliveredAt)],
                ["Total Amount", `₹${selected.totalAmount ?? "0.00"}`],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-border pb-2 text-sm"
                >
                  <span className="text-muted">{label}</span>
                  <span className="text-right font-medium text-heading">
                    {value}
                  </span>
                </div>
              ))}

              <div>
                <h4 className="mb-3 text-sm font-semibold text-heading">
                  Ordered Medicines
                </h4>

                <div className="space-y-3">
                  {(selected.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-border p-3"
                    >
                      <p className="font-medium text-heading">
                        {item.medicine?.name || "Medicine"}
                      </p>

                      <p className="mt-1 text-sm text-muted">
                        {item.medicine?.strength || "—"}
                        {item.medicine?.dosageForm
                          ? ` · ${item.medicine.dosageForm}`
                          : ""}
                      </p>

                      <div className="mt-2 flex justify-between text-sm">
                        <span className="text-muted">
                          Quantity: {item.quantity}
                        </span>
                        <span className="font-medium text-heading">
                          ₹{item.lineTotal}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Order Status</span>
                <Badge variant={statusVariants[selected.status] || "info"}>
                  {formatStatus(selected.status)}
                </Badge>
              </div>

              {selected.notes && (
                <div className="rounded-lg bg-surface-secondary p-3">
                  <p className="text-sm font-medium text-heading">
                    Order Notes
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {selected.notes}
                  </p>
                </div>
              )}

              {selected.status === "PENDING" && (
                <Button
                  block
                  onClick={markDelivered}
                  disabled={actionLoading}
                  leftIcon={<PackageCheck size={17} />}
                >
                  {actionLoading ? "Updating..." : "Mark as Delivered"}
                </Button>
              )}

              {selected.status === "DELIVERED" && (
                <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
                  This order has been marked as delivered in the database.
                </p>
              )}

              {selected.status === "CANCELLED" && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                  This order was cancelled and cannot be delivered.
                </p>
              )}
            </div>
          )}
        </Modal>
      </PageContainer>
    </DashboardLayout>
  );
}

export default DispensingPage;
