
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Pill,
  Package,
  AlertTriangle,
  XCircle,
  Plus,
  Eye,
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
import Table from "../../components/ui/Table";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Modal from "../../components/ui/Modal";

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
  price: "",
  stock: "",
  reorderLevel: "10",
  expiryDate: "",
};

const getErrorMessage = (error) => {
  const errors = error.response?.data?.errors;

  if (Array.isArray(errors) && errors.length > 0) {
    return errors[0].message || error.response?.data?.message;
  }

  return (
    error.response?.data?.message ||
    "Something went wrong. Please try again."
  );
};

function formatDate(value) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function formatDosageForm(value) {
  if (!value) return "—";

  return value.charAt(0) + value.slice(1).toLowerCase();
}

function getStockStatus(medicine) {
  const stock = Number(medicine.stock || 0);
  const reorderLevel = Number(medicine.reorderLevel || 0);

  if (stock === 0) {
    return { label: "Out of Stock", variant: "danger" };
  }

  if (stock <= reorderLevel) {
    return { label: "Low Stock", variant: "warning" };
  }

  return { label: "In Stock", variant: "success" };
}

function PharmacyPage() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  // ==========================================
  // FETCH MEDICINES FROM DATABASE
  // ==========================================

  const fetchMedicines = useCallback(async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);

      setError("");

      const firstResponse = await api.get("/medicines", {
        params: {
          page: 1,
          limit: 100,
          sortBy: "name",
          sortOrder: "asc",
        },
      });

      const firstData = firstResponse.data.data;
      let allMedicines = firstData.medicines || [];

      const totalPages =
        firstData.pagination?.totalPages || 1;

      for (let page = 2; page <= totalPages; page += 1) {
        const response = await api.get("/medicines", {
          params: {
            page,
            limit: 100,
            sortBy: "name",
            sortOrder: "asc",
          },
        });

        allMedicines = allMedicines.concat(
          response.data.data.medicines || []
        );
      }

      setMedicines(allMedicines);
    } catch (err) {
      console.error("Fetch medicines error:", err);

      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  // ==========================================
  // DYNAMIC CATEGORY OPTIONS
  // ==========================================

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        medicines
          .map((medicine) => medicine.category)
          .filter(Boolean)
      ),
    ].sort();

    return [
      { label: "All Categories", value: "ALL" },
      ...uniqueCategories.map((item) => ({
        label: item,
        value: item,
      })),
    ];
  }, [medicines]);

  // ==========================================
  // INVENTORY STATISTICS
  // ==========================================

  const totalUnits = medicines.reduce(
    (total, medicine) =>
      total + Number(medicine.stock || 0),
    0
  );

  const lowStockCount = medicines.filter(
    (medicine) =>
      Number(medicine.stock || 0) > 0 &&
      Number(medicine.stock || 0) <=
        Number(medicine.reorderLevel || 0)
  ).length;

  const outOfStockCount = medicines.filter(
    (medicine) => Number(medicine.stock || 0) === 0
  ).length;

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredMedicines = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return medicines.filter((medicine) => {
      const matchesSearch =
        !searchValue ||
        medicine.name?.toLowerCase().includes(searchValue) ||
        medicine.id?.toLowerCase().includes(searchValue) ||
        medicine.sku?.toLowerCase().includes(searchValue) ||
        medicine.genericName?.toLowerCase().includes(searchValue) ||
        medicine.brandName?.toLowerCase().includes(searchValue);

      const matchesCategory =
        category === "ALL" ||
        medicine.category === category;

      const stock = Number(medicine.stock || 0);
      const threshold = Number(medicine.reorderLevel || 0);

      const matchesStock =
        stockFilter === "ALL" ||
        (stockFilter === "LOW" &&
          stock > 0 &&
          stock <= threshold) ||
        (stockFilter === "OUT" && stock === 0) ||
        (stockFilter === "AVAILABLE" && stock > threshold);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStock
      );
    });
  }, [medicines, search, category, stockFilter]);

  // ==========================================
  // FORM HANDLING
  // ==========================================

  const updateField = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const openAddModal = () => {
    setFormData(emptyForm);
    setModalOpen(true);
  };

  const closeAddModal = () => {
    if (submitting) return;

    setModalOpen(false);
    setFormData(emptyForm);
  };

  // ==========================================
  // CREATE MEDICINE
  // POST /api/medicines
  // ==========================================

  const handleAddMedicine = async (event) => {
    event.preventDefault();

    const medicineData = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      genericName: formData.genericName.trim(),
      brandName: formData.brandName.trim(),
      sku: formData.sku.trim(),
      dosageForm: formData.dosageForm,
      strength: formData.strength.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      stock: Number(formData.stock),
      reorderLevel: Number(formData.reorderLevel),
      expiryDate: formData.expiryDate,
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
      !Number.isFinite(medicineData.price) ||
      medicineData.price < 0 ||
      !Number.isInteger(medicineData.stock) ||
      medicineData.stock < 0 ||
      !Number.isInteger(medicineData.reorderLevel) ||
      medicineData.reorderLevel < 0
    ) {
      toast.error("Enter valid price, stock and reorder level.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post(
        "/medicines",
        medicineData
      );

      toast.success(
        response.data.message || "Medicine added successfully."
      );

      setModalOpen(false);
      setFormData(emptyForm);

      await fetchMedicines(true);
    } catch (err) {
      console.error("Add medicine error:", err);
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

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
            {row.name}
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
      key: "price",
      header: "Price",
      render: (value) => (
        <span className="font-medium text-heading">
          ₹{Number(value || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: "stock",
      header: "Stock",
      render: (value, row) => (
        <div>
          <p className="font-semibold text-heading">
            {value} units
          </p>
          <p className="text-xs text-muted">
            Reorder at {row.reorderLevel}
          </p>
        </div>
      ),
    },
    {
      key: "expiryDate",
      header: "Expiry Date",
      render: (value) => formatDate(value),
    },
    {
      key: "status",
      header: "Stock Status",
      render: (_, row) => {
        const stockStatus = getStockStatus(row);

        return (
          <Badge variant={stockStatus.variant}>
            {stockStatus.label}
          </Badge>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      render: (_, row) => (
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<Eye size={15} />}
          onClick={() => {
            setSelectedMedicine(row);
            setDetailsOpen(true);
          }}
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
      title="Pharmacy"
      subtitle="Medicine inventory and stock management"
    >
      <PageContainer>
        <PageHeader
          title="Pharmacy Inventory"
          description="Monitor medicine availability, stock levels, and expiry dates."
          action={
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => fetchMedicines(true)}
                loading={refreshing}
                leftIcon={<RefreshCw size={16} />}
              >
                Refresh
              </Button>

              <Button
                leftIcon={<Plus size={17} />}
                onClick={openAddModal}
              >
                Add Medicine
              </Button>
            </div>
          }
        />

        {/* STATISTICS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Medicines"
            value={medicines.length}
            subtitle="Active medicine varieties"
            icon={Pill}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />

          <StatCard
            title="Total Stock"
            value={totalUnits.toLocaleString("en-IN")}
            subtitle="Units in inventory"
            icon={Package}
            iconColor="text-blue-600"
            iconBackground="bg-blue-50"
          />

          <StatCard
            title="Low Stock"
            value={lowStockCount}
            subtitle="Require restocking"
            icon={AlertTriangle}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />

          <StatCard
            title="Out of Stock"
            value={outOfStockCount}
            subtitle="Currently unavailable"
            icon={XCircle}
            iconColor="text-red-600"
            iconBackground="bg-red-50"
          />
        </div>

        {/* MEDICINE DIRECTORY */}

        <Card className="mt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-heading">
                Medicine Inventory
              </h2>
              <p className="mt-1 text-sm text-muted">
                Search and filter medicines in the database.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input
                placeholder="Search medicines..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                leftIcon={<Search size={17} />}
              />

              <Select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
                options={categories}
              />

              <Select
                value={stockFilter}
                onChange={(event) =>
                  setStockFilter(event.target.value)
                }
                options={[
                  { label: "All Stock", value: "ALL" },
                  { label: "Available", value: "AVAILABLE" },
                  { label: "Low Stock", value: "LOW" },
                  { label: "Out of Stock", value: "OUT" },
                ]}
              />
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p>{error}</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => fetchMedicines()}
              >
                Try Again
              </Button>
            </div>
          )}

          <div className="mt-5">
            {loading ? (
              <div className="py-12 text-center text-sm text-muted">
                Loading medicine inventory...
              </div>
            ) : (
              <Table
                columns={columns}
                data={filteredMedicines}
                getRowKey={(row) => row.id}
                emptyMessage="No medicines found."
              />
            )}
          </div>

          {!loading && (
            <p className="mt-4 text-xs text-muted">
              Showing {filteredMedicines.length} of {medicines.length} medicines
            </p>
          )}
        </Card>

        {/* ADD MEDICINE MODAL */}

        <Modal
          open={modalOpen}
          onClose={closeAddModal}
          title="Add New Medicine"
          description="Enter the medicine details to add it to the inventory."
          size="lg"
        >
          <form
            onSubmit={handleAddMedicine}
            className="space-y-4"
          >
            <Input
              label="Medicine Name"
              placeholder="e.g. Paracetamol"
              value={formData.name}
              onChange={(event) =>
                updateField("name", event.target.value)
              }
              required
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Category"
                placeholder="e.g. Analgesic"
                value={formData.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                required
              />

              <Input
                label="Generic Name"
                placeholder="Generic medicine name"
                value={formData.genericName}
                onChange={(event) =>
                  updateField("genericName", event.target.value)
                }
              />

              <Input
                label="Brand Name"
                placeholder="Brand or manufacturer"
                value={formData.brandName}
                onChange={(event) =>
                  updateField("brandName", event.target.value)
                }
              />

              <Input
                label="SKU"
                placeholder="e.g. MED-PAR-001"
                value={formData.sku}
                onChange={(event) =>
                  updateField("sku", event.target.value)
                }
                required
              />

              <Select
                label="Dosage Form"
                value={formData.dosageForm}
                onChange={(event) =>
                  updateField("dosageForm", event.target.value)
                }
                options={dosageForms.map((item) => ({
                  label: formatDosageForm(item),
                  value: item,
                }))}
              />

              <Input
                label="Strength"
                placeholder="e.g. 500 mg"
                value={formData.strength}
                onChange={(event) =>
                  updateField("strength", event.target.value)
                }
                required
              />

              <Input
                label="Price (₹)"
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(event) =>
                  updateField("price", event.target.value)
                }
                required
              />

              <Input
                label="Stock Quantity"
                type="number"
                min="0"
                step="1"
                value={formData.stock}
                onChange={(event) =>
                  updateField("stock", event.target.value)
                }
                required
              />

              <Input
                label="Reorder Level"
                type="number"
                min="0"
                step="1"
                value={formData.reorderLevel}
                onChange={(event) =>
                  updateField("reorderLevel", event.target.value)
                }
                required
              />

              <Input
                label="Expiry Date"
                type="date"
                value={formData.expiryDate}
                onChange={(event) =>
                  updateField("expiryDate", event.target.value)
                }
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">
                Description
              </label>
              <textarea
                rows={3}
                maxLength={2000}
                value={formData.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Optional medicine description..."
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-heading outline-none focus:border-primary-500"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={closeAddModal}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={submitting}
                leftIcon={<Plus size={16} />}
              >
                Add Medicine
              </Button>
            </div>
          </form>
        </Modal>

        {/* MEDICINE DETAILS MODAL */}

        <Modal
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          title="Medicine Details"
          description="Inventory information for the selected medicine."
        >
          {selectedMedicine && (
            <div className="space-y-4">
              <div>
                <p className="text-lg font-semibold text-heading">
                  {selectedMedicine.name}
                </p>
                <p className="text-sm text-muted">
                  {selectedMedicine.sku}
                </p>

                <Badge
                  variant={getStockStatus(selectedMedicine).variant}
                >
                  {getStockStatus(selectedMedicine).label}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Detail
                  label="Category"
                  value={selectedMedicine.category}
                />
                <Detail
                  label="Generic Name"
                  value={selectedMedicine.genericName}
                />
                <Detail
                  label="Brand Name"
                  value={selectedMedicine.brandName}
                />
                <Detail
                  label="Dosage Form"
                  value={formatDosageForm(selectedMedicine.dosageForm)}
                />
                <Detail
                  label="Strength"
                  value={selectedMedicine.strength}
                />
                <Detail
                  label="Price"
                  value={`₹${Number(selectedMedicine.price || 0).toFixed(2)}`}
                />
                <Detail
                  label="Available Stock"
                  value={`${selectedMedicine.stock} units`}
                />
                <Detail
                  label="Reorder Level"
                  value={`${selectedMedicine.reorderLevel} units`}
                />
                <Detail
                  label="Expiry Date"
                  value={formatDate(selectedMedicine.expiryDate)}
                />
              </div>

              {selectedMedicine.description && (
                <div className="rounded-xl border border-border p-4">
                  <p className="mb-2 text-sm font-semibold text-heading">
                    Description
                  </p>
                  <p className="text-sm text-muted">
                    {selectedMedicine.description}
                  </p>
                </div>
              )}

              <div className="flex justify-end border-t border-border pt-4">
                <Button
                  variant="outline"
                  onClick={() => setDetailsOpen(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </PageContainer>
    </DashboardLayout>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 wrap-break-word font-medium text-heading">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default PharmacyPage;
