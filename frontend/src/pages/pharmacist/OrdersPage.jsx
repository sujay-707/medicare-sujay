
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  ShoppingCart,
  PackageCheck,
  Clock,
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
  PENDING: "warning",
  DELIVERED: "success",
  CANCELLED: "danger",
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));
};

const formatCurrency = (value) =>
  `₹${Number(value || 0).toFixed(2)}`;

function OrdersPage() {
  const [orders, setOrders] = useState([]);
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

  const fetchOrders = useCallback(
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

        const response = await api.get("/orders", { params });
        const data = response.data?.data;

        setOrders(
          Array.isArray(data?.orders) ? data.orders : []
        );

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
    [pagination.page, pagination.limit, status]
  );

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return orders;

    return orders.filter((order) => {
      const searchableValues = [
        order.id,
        order.patient?.user?.name,
        order.patient?.user?.email,
        order.patient?.user?.phone,
        ...(order.items || []).flatMap((item) => [
          item.medicine?.name,
          item.medicine?.strength,
        ]),
      ];

      return searchableValues
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [orders, search]);

  // Counts reflect the currently loaded result set.
  const pending = orders.filter(
    (order) => order.status === "PENDING"
  ).length;

  const delivered = orders.filter(
    (order) => order.status === "DELIVERED"
  ).length;

  const cancelled = orders.filter(
    (order) => order.status === "CANCELLED"
  ).length;

  const openOrder = (order) => {
    setSelected(order);
  };

  const deliverOrder = async () => {
    if (!selected || selected.status !== "PENDING") return;

    try {
      setActionLoading(true);

      const response = await api.patch(
        `/orders/${selected.id}/deliver`
      );

      toast.success(
        response.data?.message ||
          "Order marked as delivered successfully."
      );

      setSelected(null);

      await fetchOrders({ silent: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setActionLoading(false);
    }
  };

  const columns = [
    {
      key: "id",
      header: "Order ID",
      render: (value) => (
        <span
          className="font-medium text-heading"
          title={value}
        >
          {value ? value.slice(0, 8).toUpperCase() : "—"}
        </span>
      ),
    },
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
      key: "createdAt",
      header: "Order Date",
      render: (value) => formatDate(value),
    },
    {
      key: "items",
      header: "Items",
      render: (items) =>
        `${Array.isArray(items) ? items.length : 0} product(s)`,
    },
    {
      key: "totalAmount",
      header: "Total",
      render: (value) => (
        <span className="font-semibold text-heading">
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (value) => (
        <Badge variant={statusVariants[value] || "default"}>
          {value || "UNKNOWN"}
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
          onClick={() => openOrder(row)}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="PHARMACIST"
      title="Pharmacy Orders"
      subtitle="Review and manage patient medicine orders"
    >
      <PageContainer>
        <PageHeader
          title="Patient Orders"
          description="Review patient orders and confirm delivery."
          action={
            <Button
              variant="outline"
              loading={refreshing}
              onClick={() => fetchOrders({ silent: true })}
              leftIcon={<RefreshCw size={16} />}
            >
              Refresh
            </Button>
          }
        />

        {/* Order statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Pending Orders"
            value={pending}
            icon={ShoppingCart}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />

          <StatCard
            title="Delivered"
            value={delivered}
            icon={PackageCheck}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Cancelled"
            value={cancelled}
            icon={Clock}
            iconColor="text-red-600"
            iconBackground="bg-red-50"
          />
        </div>

        {/* Orders table */}
        <Card
          className="mt-6"
          title="Orders"
          description={`${pagination.total} order(s) retrieved from the database.`}
        >
          <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              placeholder="Search order ID, patient or medicine..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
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
                { label: "Pending", value: "PENDING" },
                { label: "Delivered", value: "DELIVERED" },
                { label: "Cancelled", value: "CANCELLED" },
              ]}
            />
          </div>

          {loading ? (
            <div className="py-12">
              <LoadingSpinner />
            </div>
          ) : (
            <>
              <Table
                columns={columns}
                data={filteredOrders}
                getRowKey={(row) => row.id}
                emptyMessage="No pharmacy orders found."
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
                <span>
                  Page {pagination.page} of{" "}
                  {Math.max(pagination.totalPages, 1)}
                  {" · "}
                  {pagination.total} order(s)
                </span>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pagination.page <= 1}
                    onClick={() =>
                      setPagination((current) => ({
                        ...current,
                        page: current.page - 1,
                      }))
                    }
                  >
                    Previous
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={
                      pagination.page >= pagination.totalPages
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
            </>
          )}
        </Card>

        {/* Order details */}
        <Modal
          open={Boolean(selected)}
          onClose={() =>
            !actionLoading && setSelected(null)
          }
          title="Order Details"
          description="Order information retrieved from the database."
          size="lg"
        >
          {selected && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-muted">Order ID</p>
                  <p className="break-all font-semibold text-heading">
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
                  <p className="text-muted">Patient</p>
                  <p className="font-semibold text-heading">
                    {selected.patient?.user?.name || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-muted">Patient Email</p>
                  <p className="font-semibold text-heading">
                    {selected.patient?.user?.email || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-muted">Phone</p>
                  <p className="font-semibold text-heading">
                    {selected.patient?.user?.phone || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-muted">Status</p>
                  <Badge
                    variant={
                      statusVariants[selected.status] || "default"
                    }
                  >
                    {selected.status}
                  </Badge>
                </div>
              </div>

              {selected.prescriptionId && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  This order is linked to a prescription.
                  Verify the prescription before dispensing.
                  <p className="mt-1 break-all text-xs">
                    Prescription ID: {selected.prescriptionId}
                  </p>
                </div>
              )}

              {selected.notes && (
                <div className="rounded-lg bg-surface p-3 text-sm">
                  <p className="font-semibold text-heading">
                    Order Notes
                  </p>
                  <p className="mt-1 text-muted">
                    {selected.notes}
                  </p>
                </div>
              )}

              <div>
                <h3 className="mb-3 font-semibold text-heading">
                  Ordered Medicines
                </h3>

                <div className="space-y-3">
                  {(selected.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 border-b border-border pb-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-heading">
                          {item.medicine?.name || "Medicine unavailable"}
                        </p>

                        <p className="text-xs text-muted">
                          {[
                            item.medicine?.strength,
                            item.medicine?.dosageForm,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>

                        <p className="text-xs text-muted">
                          Quantity: {item.quantity} ×{" "}
                          {formatCurrency(item.unitPrice)}
                        </p>
                      </div>

                      <p className="shrink-0 font-semibold text-heading">
                        {formatCurrency(item.lineTotal)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between rounded-lg bg-surface p-3">
                <span className="font-semibold text-heading">
                  Order Total
                </span>
                <span className="font-bold text-heading">
                  {formatCurrency(selected.totalAmount)}
                </span>
              </div>

              {selected.deliveredAt && (
                <p className="text-sm text-muted">
                  Delivered on: {formatDate(selected.deliveredAt)}
                </p>
              )}

              {selected.status === "PENDING" && (
                <Button
                  block
                  loading={actionLoading}
                  onClick={deliverOrder}
                >
                  <PackageCheck size={17} />
                  Mark Order as Delivered
                </Button>
              )}

              {selected.status === "DELIVERED" && (
                <Badge variant="success">
                  This order has been delivered.
                </Badge>
              )}

              {selected.status === "CANCELLED" && (
                <Badge variant="danger">
                  This order has been cancelled.
                </Badge>
              )}
            </div>
          )}
        </Modal>
      </PageContainer>
    </DashboardLayout>
  );
}

export default OrdersPage;
