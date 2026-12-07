
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Package,
  Search,
  Plus,
  AlertTriangle,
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
import Modal from "../../components/ui/Modal";
import Table from "../../components/ui/Table";
import LoadingSpinner from "../../components/ui/LoadingSpinner";

const dosageForms = [
  "TABLET",
  "CAPSULE",
  "SYRUP",
  "INJECTION",
  "CREAM",
  "OINTMENT",
  "DROPS",
  "INHALER",
  "OTHER",
];

const emptyForm = {
  name: "",
  category: "",
  genericName: "",
  brandName: "",
  sku: "",
  dosageForm: "TABLET",
  strength: "",
  description: "",
  stock: "",
  reorderLevel: "10",
  price: "",
  expiryDate: "",
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
};

function InventoryPage() {
  const [medicines, setMedicines] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 100,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const fetchMedicines = useCallback(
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
          sortBy: "name",
          sortOrder: "asc",
        };

        if (search.trim()) {
          params.search = search.trim();
        }

        if (category) {
          params.category = category;
        }

        const response = await api.get("/medicines", { params });
        const data = response.data?.data;

        setMedicines(
          Array.isArray(data?.medicines)
            ? data.medicines
            : []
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
    [pagination.page, pagination.limit, search, category]
  );

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  const categories = useMemo(() => {
    return [...new Set(medicines.map((item) => item.category).filter(Boolean))]
      .sort()
      .map((item) => ({
        label: item,
        value: item,
      }));
  }, [medicines]);

  const totalUnits = medicines.reduce(
    (sum, item) => sum + Number(item.stock || 0),
    0
  );

  const lowStock = medicines.filter(
    (item) =>
      Number(item.stock || 0) <= Number(item.reorderLevel || 0)
  ).length;

  const expired = medicines.filter((item) => {
    if (!item.expiryDate) return false;

    const expiry = new Date(item.expiryDate);
    const today = new Date();

    expiry.setUTCHours(0, 0, 0, 0);
    today.setUTCHours(0, 0, 0, 0);

    return expiry < today;
  }).length;

  const openAddModal = () => {
    setForm(emptyForm);
    setModalOpen(true);
  };

  const closeAddModal = () => {
    if (submitting) return;

    setModalOpen(false);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const medicineData = {
      name: form.name.trim(),
      category: form.category.trim(),
      genericName: form.genericName.trim(),
      brandName: form.brandName.trim(),
      sku: form.sku.trim(),
      dosageForm: form.dosageForm,
      strength: form.strength.trim(),
      description: form.description.trim(),
      stock: Number(form.stock),
      reorderLevel: Number(form.reorderLevel),
      price: Number(form.price),
      expiryDate: form.expiryDate,
    };

    if (
      !medicineData.name ||
      !medicineData.category ||
      !medicineData.sku ||
      !medicineData.strength ||
      !medicineData.expiryDate
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (
      !Number.isFinite(medicineData.stock) ||
      !Number.isInteger(medicineData.stock) ||
      medicineData.stock < 0 ||
      !Number.isInteger(medicineData.reorderLevel) ||
      medicineData.reorderLevel < 0 ||
      !Number.isFinite(medicineData.price) ||
      medicineData.price < 0
    ) {
      toast.error("Please enter valid stock, reorder level and price.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/medicines", medicineData);

      toast.success("Medicine added successfully.");

      setModalOpen(false);
      setForm(emptyForm);

      await fetchMedicines({ silent: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: "sku",
      header: "Medicine SKU",
      render: (value) => (
        <span className="font-medium text-heading">
          {value || "—"}
        </span>
      ),
    },
    {
      key: "name",
      header: "Medicine",
      render: (_, row) => (
        <div>
          <p className="font-semibold text-heading">
            {row.name || "—"}
          </p>
          <p className="text-xs text-muted">
            {[row.brandName, row.strength, row.dosageForm]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      ),
    },
    {
      key: "category",
      header: "Category",
    },
    {
      key: "stock",
      header: "Stock",
      render: (value, row) => {
        const quantity = Number(value || 0);
        const reorderLevel = Number(row.reorderLevel || 0);
        const isLow = quantity <= reorderLevel;

        return (
          <Badge variant={isLow ? "warning" : "success"}>
            {quantity} units
          </Badge>
        );
      },
    },
    {
      key: "price",
      header: "Price",
      render: (value) =>
        `₹${Number(value || 0).toFixed(2)}`,
    },
    {
      key: "expiryDate",
      header: "Expiry Date",
      render: (value) => formatDate(value),
    },
  ];

  return (
    <DashboardLayout
      role="PHARMACIST"
      title="Medicine Inventory"
      subtitle="Manage pharmacy stock and medicine batches"
    >
      <PageContainer>
        <PageHeader
          title="Medicine Inventory"
          description="View and add medicines using the pharmacy database."
          action={
            <Button
              onClick={openAddModal}
              leftIcon={<Plus size={17} />}
            >
              Add Medicine
            </Button>
          }
        />

        {/* Inventory statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Medicine Types"
            value={pagination.total}
            icon={Package}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />

          <StatCard
            title="Total Units"
            value={totalUnits}
            icon={Package}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Low Stock Items"
            value={lowStock}
            icon={AlertTriangle}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />
        </div>

        {/* Inventory table */}
        <Card
          className="mt-6"
          title="Inventory Records"
          description={`${expired} expired item(s) in the currently loaded records.`}
        >
          <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              placeholder="Search medicine, SKU or category..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPagination((current) => ({
                  ...current,
                  page: 1,
                }));
              }}
              leftIcon={<Search size={17} />}
            />

            <Select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPagination((current) => ({
                  ...current,
                  page: 1,
                }));
              }}
              placeholder="All Categories"
              options={categories}
            />
          </div>

          <div className="mb-4 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              loading={refreshing}
              onClick={() => fetchMedicines({ silent: true })}
              leftIcon={<RefreshCw size={15} />}
            >
              Refresh
            </Button>
          </div>

          {loading ? (
            <div className="py-12">
              <LoadingSpinner />
            </div>
          ) : (
            <>
              <Table
                columns={columns}
                data={medicines}
                getRowKey={(row) => row.id}
                emptyMessage="No medicines found in the database."
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
                <span>
                  Page {pagination.page} of{" "}
                  {Math.max(pagination.totalPages, 1)}
                  {" · "}
                  {pagination.total} medicine(s)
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

        {/* Add medicine modal */}
        <Modal
          open={modalOpen}
          onClose={closeAddModal}
          title="Add Medicine"
          description="Enter the medicine details to save it to the database."
          size="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Medicine Name"
              value={form.name}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              required
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Category"
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value,
                  }))
                }
                placeholder="e.g. Pain Relief"
                required
              />

              <Input
                label="SKU"
                value={form.sku}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    sku: event.target.value,
                  }))
                }
                placeholder="Unique medicine SKU"
                required
              />

              <Input
                label="Generic Name"
                value={form.genericName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    genericName: event.target.value,
                  }))
                }
              />

              <Input
                label="Brand Name"
                value={form.brandName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    brandName: event.target.value,
                  }))
                }
              />

              <Select
                label="Dosage Form"
                value={form.dosageForm}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    dosageForm: event.target.value,
                  }))
                }
                options={dosageForms.map((item) => ({
                  label: item,
                  value: item,
                }))}
              />

              <Input
                label="Strength"
                value={form.strength}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    strength: event.target.value,
                  }))
                }
                placeholder="e.g. 500mg"
                required
              />

              <Input
                label="Stock Quantity"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    stock: event.target.value,
                  }))
                }
                required
              />

              <Input
                label="Reorder Level"
                type="number"
                min="0"
                step="1"
                value={form.reorderLevel}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    reorderLevel: event.target.value,
                  }))
                }
                required
              />

              <Input
                label="Price (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    price: event.target.value,
                  }))
                }
                required
              />

              <Input
                label="Expiry Date"
                type="date"
                value={form.expiryDate}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    expiryDate: event.target.value,
                  }))
                }
                required
              />
            </div>

            <label className="block text-sm font-medium text-heading">
              Description (optional)
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10"
              />
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeAddModal}
                disabled={submitting}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={submitting}
              >
                Add Medicine
              </Button>
            </div>
          </form>
        </Modal>
      </PageContainer>
    </DashboardLayout>
  );
}

export default InventoryPage;
