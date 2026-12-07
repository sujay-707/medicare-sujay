
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileText,
  Plus,
  Pill,
  CalendarDays,
  Eye,
  Trash2,
  ClipboardList,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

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
import Textarea from "../../components/ui/Textarea";
import Modal from "../../components/ui/Modal";

const emptyMedicine = {
  medicineId: "",
  dosage: "",
  frequency: "",
  duration: "",
  quantity: 1,
  instructions: "",
};

const emptyForm = {
  appointmentId: "",
  notes: "",
  items: [{ ...emptyMedicine }],
};

function formatDate(date) {
  if (!date) return "—";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "—";

  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function formatTime(time) {
  if (!time) return "";

  const value = new Date(time);

  if (Number.isNaN(value.getTime())) return "";

  return value.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
}

function getIndiaDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [doctor, setDoctor] = useState(null);
  const [statistics, setStatistics] = useState({
    totalPrescriptions: 0,
    issuedToday: 0,
    totalMedicines: 0,
  });

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        prescriptionResponse,
        dashboardResponse,
        appointmentsResponse,
        medicinesResponse,
      ] = await Promise.all([
        api.get("/prescriptions/doctor"),
        api.get("/doctors/dashboard"),
        api.get("/doctors/appointments"),
        api.get(
          "/medicines?page=1&limit=100&sortBy=name&sortOrder=asc"
        ),
      ]);

      const prescriptionData =
        prescriptionResponse.data.data || {};

      setPrescriptions(prescriptionData.prescriptions || []);
      setStatistics(
        prescriptionData.statistics || {
          totalPrescriptions: 0,
          issuedToday: 0,
          totalMedicines: 0,
        }
      );

      setDoctor(dashboardResponse.data.data?.doctor || null);
      setAppointments(appointmentsResponse.data.data || []);

      setMedicines(
        medicinesResponse.data.data?.medicines || []
      );
    } catch (err) {
      console.error("Prescription loading error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load prescription data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const existingAppointmentIds = useMemo(
    () => new Set(prescriptions.map((item) => item.appointmentId)),
    [prescriptions]
  );

  const eligibleAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) =>
          appointment.status === "COMPLETED" &&
          !existingAppointmentIds.has(appointment.id)
      ),
    [appointments, existingAppointmentIds]
  );

  const filteredPrescriptions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return prescriptions.filter((prescription) => {
      const patientName =
        prescription.patient?.user?.name || "";

      const patientEmail =
        prescription.patient?.user?.email || "";

      const medicineMatches = (prescription.items || []).some(
        (item) =>
          item.medicine?.name
            ?.toLowerCase()
            .includes(searchValue)
      );

      return (
        prescription.id.toLowerCase().includes(searchValue) ||
        patientName.toLowerCase().includes(searchValue) ||
        patientEmail.toLowerCase().includes(searchValue) ||
        medicineMatches
      );
    });
  }, [prescriptions, search]);

  const updateField = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const updateMedicine = (index, field, value) => {
    setFormData((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  };

  const addMedicine = () => {
    setFormData((current) => ({
      ...current,
      items: [...current.items, { ...emptyMedicine }],
    }));
  };

  const removeMedicine = (index) => {
    setFormData((current) => ({
      ...current,
      items: current.items.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  const resetForm = () => {
    setFormData({
      ...emptyForm,
      items: [{ ...emptyMedicine }],
    });
    setActionError("");
  };

  const handleCreatePrescription = async (event) => {
    event.preventDefault();

    setActionError("");

    if (!formData.appointmentId) {
      setActionError("Please select a completed appointment.");
      return;
    }

    if (formData.items.length === 0) {
      setActionError("Add at least one medicine.");
      return;
    }

    for (const item of formData.items) {
      if (
        !item.medicineId ||
        !item.dosage.trim() ||
        !item.frequency.trim() ||
        !item.duration.trim() ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) <= 0
      ) {
        setActionError(
          "Please complete all required medicine details."
        );
        return;
      }
    }

    try {
      setSubmitting(true);

      const payload = {
        appointmentId: formData.appointmentId,
        notes: formData.notes.trim(),
        items: formData.items.map((item) => ({
          medicineId: item.medicineId,
          dosage: item.dosage.trim(),
          frequency: item.frequency.trim(),
          duration: item.duration.trim(),
          quantity: Number(item.quantity),
          instructions: item.instructions.trim(),
        })),
      };

      await api.post("/prescriptions", payload);

      setModalOpen(false);
      resetForm();

      await fetchData();
    } catch (err) {
      console.error("Prescription creation error:", err);

      setActionError(
        err.response?.data?.message ||
          "Unable to create prescription. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openDetails = (prescription) => {
    setSelectedPrescription(prescription);
    setDetailsOpen(true);
  };

  const columns = [
    {
      key: "id",
      header: "Prescription ID",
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
            {row.patient?.user?.name || "Unknown"}
          </p>
          <p className="text-xs text-muted">
            {row.patient?.user?.email || "Email not available"}
          </p>
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Date",
      render: (value) => formatDate(value),
    },
    {
      key: "appointment",
      header: "Appointment Reason",
      render: (_, row) => (
        <span>{row.appointment?.reason || "—"}</span>
      ),
    },
    {
      key: "items",
      header: "Medicines",
      render: (value) => (
        <span className="text-sm text-heading">
          {value?.length || 0} medicine(s)
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: () => (
        <Badge variant="success">ISSUED</Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (_, row) => (
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<Eye size={15} />}
          onClick={() => openDetails(row)}
        >
          View
        </Button>
      ),
    },
  ];

  const selectedAppointment = appointments.find(
    (appointment) => appointment.id === formData.appointmentId
  );

  return (
    <DashboardLayout
      user={
        doctor?.user
          ? { ...doctor.user, role: "DOCTOR" }
          : null
      }
      role="DOCTOR"
      title="Prescriptions"
      subtitle="Create and manage patient prescriptions"
    >
      <PageContainer>
        <PageHeader
          title="Prescriptions"
          description="Create prescriptions and review previously issued medications."
          action={
            <div className="flex gap-2">
              <Button
                variant="outline"
                leftIcon={<RefreshCw size={15} />}
                onClick={fetchData}
                disabled={loading}
              >
                Refresh
              </Button>

              <Button
                leftIcon={<Plus size={17} />}
                onClick={() => {
                  resetForm();
                  setModalOpen(true);
                }}
              >
                New Prescription
              </Button>
            </div>
          }
        />

        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div className="flex-1">{error}</div>
            <Button
              size="sm"
              variant="outline"
              onClick={fetchData}
            >
              Retry
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Prescriptions"
            value={statistics.totalPrescriptions}
            subtitle="All issued prescriptions"
            icon={FileText}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />

          <StatCard
            title="Issued Today"
            value={statistics.issuedToday}
            subtitle="Prescriptions created today"
            icon={CalendarDays}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Medicines Prescribed"
            value={statistics.totalMedicines}
            subtitle="Across all prescriptions"
            icon={Pill}
            iconColor="text-purple-600"
            iconBackground="bg-purple-50"
          />
        </div>

        <Card className="mt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-heading">
                Prescription Records
              </h2>
              <p className="mt-1 text-sm text-muted">
                Search and review patient prescriptions.
              </p>
            </div>

            <div className="w-full sm:w-80">
              <Input
                placeholder="Search patient, medicine or ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                leftIcon={<Search size={17} />}
              />
            </div>
          </div>

          <div className="mt-5">
            <Table
              columns={columns}
              data={filteredPrescriptions}
              getRowKey={(row) => row.id}
              emptyMessage={
                loading
                  ? "Loading prescriptions..."
                  : "No prescriptions found."
              }
            />
          </div>
        </Card>

        <Modal
          open={modalOpen}
          onClose={() => !submitting && setModalOpen(false)}
          title="Create New Prescription"
          description="Select a completed appointment and prescribe medicines."
          size="lg"
        >
          <form
            onSubmit={handleCreatePrescription}
            className="space-y-5"
          >
            <Select
              label="Completed Appointment"
              value={formData.appointmentId}
              onChange={(event) =>
                updateField("appointmentId", event.target.value)
              }
              required
              placeholder="Choose a completed appointment"
              options={eligibleAppointments.map((appointment) => ({
                label: `${appointment.patient?.user?.name || "Unknown Patient"} - ${formatDate(appointment.appointmentDate)} ${formatTime(appointment.slotTime)}`,
                value: appointment.id,
              }))}
            />

            {eligibleAppointments.length === 0 && (
              <p className="text-sm text-muted">
                No eligible completed appointments are currently available.
              </p>
            )}

            {selectedAppointment && (
              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-sm font-semibold text-heading">
                  Selected Patient
                </p>
                <p className="mt-1 text-sm text-muted">
                  {selectedAppointment.patient?.user?.name || "Unknown"}
                </p>
                <p className="mt-2 text-sm font-semibold text-heading">
                  Appointment Reason
                </p>
                <p className="mt-1 text-sm text-muted">
                  {selectedAppointment.reason || "Not provided"}
                </p>
              </div>
            )}

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold text-heading">
                  Prescribed Medicines
                </h3>

                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  leftIcon={<Plus size={15} />}
                  onClick={addMedicine}
                  disabled={formData.items.length >= 50}
                >
                  Add Medicine
                </Button>
              </div>

              <div className="space-y-4">
                {formData.items.map((item, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-border p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-sm font-semibold text-heading">
                        Medicine {index + 1}
                      </p>

                      {formData.items.length > 1 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => removeMedicine(index)}
                        >
                          <Trash2 size={15} />
                        </Button>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Select
                        label="Medicine"
                        value={item.medicineId}
                        onChange={(event) =>
                          updateMedicine(
                            index,
                            "medicineId",
                            event.target.value
                          )
                        }
                        required
                        placeholder="Choose a medicine"
                        options={medicines.map((medicine) => ({
                          label: `${medicine.name} ${medicine.strength || ""}`,
                          value: medicine.id,
                        }))}
                      />

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input
                          label="Dosage"
                          placeholder="e.g. 1 tablet"
                          value={item.dosage}
                          onChange={(event) =>
                            updateMedicine(
                              index,
                              "dosage",
                              event.target.value
                            )
                          }
                          required
                        />

                        <Input
                          label="Frequency"
                          placeholder="e.g. Twice daily"
                          value={item.frequency}
                          onChange={(event) =>
                            updateMedicine(
                              index,
                              "frequency",
                              event.target.value
                            )
                          }
                          required
                        />

                        <Input
                          label="Duration"
                          placeholder="e.g. 5 days"
                          value={item.duration}
                          onChange={(event) =>
                            updateMedicine(
                              index,
                              "duration",
                              event.target.value
                            )
                          }
                          required
                        />

                        <Input
                          label="Quantity"
                          type="number"
                          min="1"
                          placeholder="Enter quantity"
                          value={item.quantity}
                          onChange={(event) =>
                            updateMedicine(
                              index,
                              "quantity",
                              event.target.value
                            )
                          }
                          required
                        />
                      </div>

                      <Textarea
                        label="Medicine Instructions"
                        placeholder="Instructions for this medicine..."
                        value={item.instructions}
                        onChange={(event) =>
                          updateMedicine(
                            index,
                            "instructions",
                            event.target.value
                          )
                        }
                        rows={2}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Textarea
              label="Prescription Notes"
              placeholder="Additional notes for the patient..."
              value={formData.notes}
              onChange={(event) =>
                updateField("notes", event.target.value)
              }
              rows={3}
            />

            {actionError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={17} className="mt-0.5 shrink-0" />
                {actionError}
              </div>
            )}

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-border pt-4 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                leftIcon={<FileText size={16} />}
                disabled={
                  submitting ||
                  eligibleAppointments.length === 0 ||
                  medicines.length === 0
                }
              >
                {submitting ? "Creating..." : "Create Prescription"}
              </Button>
            </div>
          </form>
        </Modal>

        <Modal
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          title="Prescription Details"
          description="Review the issued prescription."
          size="lg"
        >
          {selectedPrescription && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted">
                    Prescription ID
                  </p>
                  <p className="font-semibold text-heading">
                    {selectedPrescription.id}
                  </p>
                </div>
                <Badge variant="success">ISSUED</Badge>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted">Patient</p>
                  <p className="mt-1 font-medium text-heading">
                    {selectedPrescription.patient?.user?.name || "Unknown"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">Patient Email</p>
                  <p className="mt-1 font-medium text-heading">
                    {selectedPrescription.patient?.user?.email || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">Date</p>
                  <p className="mt-1 font-medium text-heading">
                    {formatDate(selectedPrescription.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">
                    Appointment Reason
                  </p>
                  <p className="mt-1 font-medium text-heading">
                    {selectedPrescription.appointment?.reason || "—"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-heading">
                  Prescribed Medicines
                </h3>

                <div className="space-y-3">
                  {(selectedPrescription.items || []).map(
                    (item, index) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-border p-4"
                      >
                        <div className="flex items-center gap-2">
                          <Pill
                            size={17}
                            className="text-primary-600"
                          />
                          <p className="font-semibold text-heading">
                            {item.medicine?.name || "Unknown Medicine"}{" "}
                            {item.medicine?.strength || ""}
                          </p>
                        </div>

                        <p className="mt-2 text-sm text-muted">
                          Dosage: {item.dose || "—"}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          Frequency: {item.frequency || "—"}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          Duration: {item.duration || "—"}
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          Quantity: {item.quantity ?? "—"}
                        </p>
                        {item.instructions && (
                          <p className="mt-1 text-sm text-muted">
                            Instructions: {item.instructions}
                          </p>
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-2">
                  <ClipboardList
                    size={17}
                    className="text-primary-600"
                  />
                  <p className="text-sm font-semibold text-heading">
                    Prescription Notes
                  </p>
                </div>
                <p className="mt-2 text-sm text-muted">
                  {selectedPrescription.notes || "No additional notes."}
                </p>
              </div>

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

export default PrescriptionsPage;
