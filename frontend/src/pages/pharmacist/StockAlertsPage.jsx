
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Search,
  Package,
  CalendarX,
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

const EXPIRING_SOON_DAYS = 30;

const typeVariant = {
  LOW_STOCK: "warning",
  EXPIRED: "danger",
  EXPIRING_SOON: "info",
};

const getDateOnly = (value) => {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString().slice(0, 10);
};

const getLocalDateOnly = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (value) => {
  const dateOnly = getDateOnly(value);

  if (!dateOnly) return "—";

  const [year, month, day] = dateOnly.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getMedicineAlerts = (medicine) => {
  const alerts = [];
  const today = getLocalDateOnly(new Date());

  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + EXPIRING_SOON_DAYS);

  const expiryLimit = getLocalDateOnly(futureDate);
  const expiryDate = getDateOnly(medicine.expiryDate);

  if (medicine.stock < medicine.reorderLevel) {
    alerts.push({
      id: `${medicine.id}-LOW_STOCK`,
      medicine,
      type: "LOW_STOCK",
      quantity: medicine.stock,
      threshold: medicine.reorderLevel,
    });
  }

  if (expiryDate && expiryDate < today) {
    alerts.push({
      id: `${medicine.id}-EXPIRED`,
      medicine,
      type: "EXPIRED",
      quantity: medicine.stock,
      expiryDate,
    });
  } else if (
    expiryDate &&
    expiryDate >= today &&
    expiryDate <= expiryLimit
  ) {
    alerts.push({
      id: `${medicine.id}-EXPIRING_SOON`,
      medicine,
      type: "EXPIRING_SOON",
      quantity: medicine.stock,
      expiryDate,
    });
  }

  return alerts;
};

function StockAlertsPage() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMedicines = useCallback(async () => {
    try {
      setRefreshing(true);

      const firstResponse = await api.get("/medicines", {
        params: {
          page: 1,
          limit: 100,
          sortBy: "name",
          sortOrder: "asc",
        },
      });

      const firstResult = firstResponse.data.data;
      let allMedicines = firstResult.medicines || [];

      const totalPages = firstResult.pagination?.totalPages || 1;

      if (totalPages > 1) {
        const remainingRequests = [];

        for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
          remainingRequests.push(
            api.get("/medicines", {
              params: {
                page: currentPage,
                limit: 100,
                sortBy: "name",
                sortOrder: "asc",
              },
            })
          );
        }

        const remainingResponses = await Promise.all(remainingRequests);

        remainingResponses.forEach((response) => {
          allMedicines = allMedicines.concat(
            response.data.data.medicines || []
          );
        });
      }

      setMedicines(allMedicines);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load inventory alerts"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  const alerts = useMemo(
    () => medicines.flatMap((medicine) => getMedicineAlerts(medicine)),
    [medicines]
  );

  const statistics = useMemo(
    () => ({
      lowStock: alerts.filter((item) => item.type === "LOW_STOCK").length,
      expired: alerts.filter((item) => item.type === "EXPIRED").length,
      expiring: alerts.filter((item) => item.type === "EXPIRING_SOON").length,
    }),
    [alerts]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return alerts.filter((alert) => {
      const medicine = alert.medicine;

      const matchesSearch =
        !query ||
        `${medicine.name} ${medicine.category || ""} ${medicine.sku || ""}`
          .toLowerCase()
          .includes(query);

      return matchesSearch && (!type || alert.type === type);
    });
  }, [alerts, search, type]);

  const columns = [
    {
      key: "id",
      header: "Medicine ID",
      render: (_, row) => (
        <span className="font-medium text-heading">
          {row.medicine.id.slice(0, 8).toUpperCase()}
        </span>
      ),
    },
    {
      key: "medicine",
      header: "Medicine",
      render: (_, row) => (
        <div>
          <p className="font-semibold text-heading">
            {row.medicine.name}
          </p>
          <p className="text-xs text-muted">
            SKU: {row.medicine.sku || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Alert Type",
      render: (_, row) => (
        <Badge variant={typeVariant[row.type] || "info"}>
          {row.type.replaceAll("_", " ")}
        </Badge>
      ),
    },
    {
      key: "quantity",
      header: "Current Stock",
      render: (_, row) => (
        <div>
          <span className="font-medium text-heading">
            {row.quantity} units
          </span>
          {row.type === "LOW_STOCK" && (
            <p className="text-xs text-muted">
              Reorder level: {row.threshold}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "expiryDate",
      header: "Expiry Date",
      render: (_, row) => formatDate(row.medicine.expiryDate),
    },
  ];

  return (
    <DashboardLayout
      role="PHARMACIST"
      title="Stock Alerts"
      subtitle="Monitor low stock and medicine expiry"
    >
      <PageContainer>
        <PageHeader
          title="Inventory Alerts"
          description="Identify medicines requiring restocking or expiry attention."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Low Stock"
            value={statistics.lowStock}
            icon={Package}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />

          <StatCard
            title="Expired Medicines"
            value={statistics.expired}
            icon={CalendarX}
            iconColor="text-red-600"
            iconBackground="bg-red-50"
          />

          <StatCard
            title="Expiring Soon"
            value={statistics.expiring}
            icon={AlertTriangle}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />
        </div>

        <Card
          className="mt-6"
          title="Active Alerts"
          description={`${filtered.length} alert(s) match your filters.`}
        >
          <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              placeholder="Search medicine or SKU..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              leftIcon={<Search size={17} />}
            />

            <Select
              value={type}
              onChange={(event) => setType(event.target.value)}
              placeholder="All Alert Types"
              options={[
                { label: "Low Stock", value: "LOW_STOCK" },
                { label: "Expired", value: "EXPIRED" },
                { label: "Expiring Soon", value: "EXPIRING_SOON" },
              ]}
            />
          </div>

          <div className="mb-4 flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={fetchMedicines}
              disabled={refreshing}
              leftIcon={<RefreshCw size={15} />}
            >
              Refresh
            </Button>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-muted">
              Loading inventory alerts...
            </p>
          ) : (
            <Table
              columns={columns}
              data={filtered}
              getRowKey={(row) => row.id}
              emptyMessage="No active alerts. All caught up!"
            />
          )}
        </Card>

        <Card className="mt-6" title="Alert Handling Guidelines">
          <div className="space-y-3 text-sm text-muted">
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={18}
                className="mt-0.5 shrink-0 text-amber-600"
              />
              <p>
                <strong className="text-heading">Low stock:</strong>{" "}
                Review the reorder level and arrange replenishment.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <CalendarX
                size={18}
                className="mt-0.5 shrink-0 text-red-600"
              />
              <p>
                <strong className="text-heading">Expired medicine:</strong>{" "}
                Do not dispense expired medicine. Follow pharmacy procedures
                for removing it from saleable stock.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <Package
                size={18}
                className="mt-0.5 shrink-0 text-primary-600"
              />
              <p>
                <strong className="text-heading">Expiring soon:</strong>{" "}
                Review medicines expiring within the next{" "}
                {EXPIRING_SOON_DAYS} days and follow stock rotation procedures.
              </p>
            </div>
          </div>
        </Card>
      </PageContainer>
    </DashboardLayout>
  );
}

export default StockAlertsPage;
