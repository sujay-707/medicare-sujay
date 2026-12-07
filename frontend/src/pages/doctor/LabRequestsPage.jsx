
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  FlaskConical,
  ClipboardList,
  Clock,
  CheckCircle,
  Plus,
  Eye,
  UserRound,
  CalendarDays,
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
import LoadingSpinner from "../../components/ui/LoadingSpinner";

const emptyForm = {
  patientId: "",
  labTestId: "",
  bookingDate: "",
  notes: "",
};

const statusVariant = {
  BOOKED: "info",
  SAMPLE_COLLECTED: "warning",
  REPORT_READY: "success",
};

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function LabRequestsPage() {
  const [labRequests, setLabRequests] = useState([]);
  const [patients, setPatients] = useState([]);
  const [labTests, setLabTests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  // ==========================================
  // FETCH INITIAL DATA
  // ==========================================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        requestsResponse,
        patientsResponse,
        testsResponse,
      ] = await Promise.all([
        api.get("/lab/doctor/requests?page=1&limit=50"),
        api.get("/doctors/patients"),
        api.get("/lab/tests?page=1&limit=50"),
      ]);

      const requests =
        requestsResponse.data?.data?.requests || [];

      const patientRecords =
        patientsResponse.data?.data?.patients || [];

      const tests =
        testsResponse.data?.data?.tests || [];

      setLabRequests(requests);
      setPatients(
        patientRecords.filter(
          (patient) => patient.user?.isActive
        )
      );
      setLabTests(tests);
    } catch (err) {
      console.error("Fetch lab requests error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load laboratory requests. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==========================================
  // STATISTICS
  // ==========================================

  const bookedCount = labRequests.filter(
    (request) => request.status === "BOOKED"
  ).length;

  const collectedCount = labRequests.filter(
    (request) => request.status === "SAMPLE_COLLECTED"
  ).length;

  const readyCount = labRequests.filter(
    (request) => request.status === "REPORT_READY"
  ).length;

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredRequests = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return labRequests.filter((request) => {
      const patientName =
        request.patient?.user?.name || "";

      const testName =
        request.labTest?.name || "";

      const matchesSearch =
        request.id.toLowerCase().includes(searchValue) ||
        patientName.toLowerCase().includes(searchValue) ||
        testName.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" ||
        request.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [labRequests, search, statusFilter]);

  // ==========================================
  // FORM HANDLING
  // ==========================================

  const updateField = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleCreateRequest = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setFormError("");

      const payload = {
        patientId: formData.patientId,
        labTestId: formData.labTestId,
        bookingDate: formData.bookingDate,
        notes: formData.notes.trim(),
      };

      const response = await api.post(
        "/lab/doctor/requests",
        payload
      );

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
            "Failed to create lab request"
        );
      }

      // Refresh records from the database
      await fetchData();

      setFormData(emptyForm);
      setModalOpen(false);
    } catch (err) {
      console.error("Create lab request error:", err);

      setFormError(
        err.response?.data?.message ||
          err.message ||
          "Failed to create laboratory request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

  const columns = [
    {
      key: "id",
      header: "Request ID",
      render: (value) => (
        <span className="font-semibold text-heading">
          {value.slice(0, 8).toUpperCase()}
        </span>
      ),
    },
    {
      key: "patient",
      header: "Patient",
      render: (_, row) => (
        <div>
          <p className="font-medium text-heading">
            {row.patient?.user?.name || "Unknown patient"}
          </p>
          <p className="text-xs text-muted">
            {row.patient?.user?.email || "Email unavailable"}
          </p>
        </div>
      ),
    },
    {
      key: "labTest",
      header: "Laboratory Test",
      render: (_, row) => (
        <span className="font-medium text-heading">
          {row.labTest?.name || "Unknown test"}
        </span>
      ),
    },
    {
      key: "bookingDate",
      header: "Request Date",
      render: (value) => formatDate(value),
    },
    {
      key: "status",
      header: "Status",
      render: (value) => (
        <Badge variant={statusVariant[value] || "secondary"}>
          {value?.replaceAll("_", " ") || "Unknown"}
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
          leftIcon={<Eye size={15} />}
          onClick={() => {
            setSelectedRequest(row);
            setDetailsOpen(true);
          }}
        >
          View
        </Button>
      ),
    },
  ];

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <DashboardLayout
        role="DOCTOR"
        title="Laboratory Requests"
        subtitle="Request and monitor diagnostic tests"
      >
        <PageContainer>
          <div className="flex min-h-87.5 items-center justify-center">
            <LoadingSpinner />
          </div>
        </PageContainer>
      </DashboardLayout>
    );
  }

  // ==========================================
  // MAIN PAGE
  // ==========================================

  return (
    <DashboardLayout
      role="DOCTOR"
      title="Laboratory Requests"
      subtitle="Request and monitor diagnostic tests"
    >
      <PageContainer>
        <PageHeader
          title="Laboratory Requests"
          description="Create diagnostic test requests and monitor laboratory progress."
          action={
            <Button
              leftIcon={<Plus size={17} />}
              onClick={() => {
                setFormError("");
                setModalOpen(true);
              }}
            >
              New Lab Request
            </Button>
          }
        />

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              className="ml-2 font-semibold underline"
              onClick={fetchData}
            >
              Retry
            </button>
          </div>
        )}

        {/* Statistics */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Requests"
            value={labRequests.length}
            subtitle="All diagnostic requests"
            icon={FlaskConical}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />

          <StatCard
            title="Booked"
            value={bookedCount}
            subtitle="Awaiting sample collection"
            icon={ClipboardList}
            iconColor="text-blue-600"
            iconBackground="bg-blue-50"
          />

          <StatCard
            title="Sample Collected"
            value={collectedCount}
            subtitle="Being processed"
            icon={Clock}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />

          <StatCard
            title="Reports Ready"
            value={readyCount}
            subtitle="Results available"
            icon={CheckCircle}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />
        </div>

        {/* Request Records */}

        <Card className="mt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-heading">
                Lab Request Records
              </h2>
              <p className="mt-1 text-sm text-muted">
                Search and track diagnostic test requests.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="w-full sm:w-72">
                <Input
                  placeholder="Search patient, test or ID..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  leftIcon={<Search size={17} />}
                />
              </div>

              <div className="w-full sm:w-52">
                <Select
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value)
                  }
                  options={[
                    { label: "All Statuses", value: "ALL" },
                    { label: "Booked", value: "BOOKED" },
                    {
                      label: "Sample Collected",
                      value: "SAMPLE_COLLECTED",
                    },
                    {
                      label: "Report Ready",
                      value: "REPORT_READY",
                    },
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="mt-5">
            <Table
              columns={columns}
              data={filteredRequests}
              getRowKey={(row) => row.id}
              emptyMessage="No laboratory requests found."
            />
          </div>

          <p className="mt-4 text-xs text-muted">
            Showing {filteredRequests.length} of{" "}
            {labRequests.length} requests
          </p>
        </Card>

        {/* Create Lab Request Modal */}

        <Modal
          open={modalOpen}
          onClose={() => {
            if (!submitting) {
              setModalOpen(false);
              setFormError("");
            }
          }}
          title="Create Laboratory Request"
          description="Select a patient and an available diagnostic test."
          size="lg"
        >
          <form
            onSubmit={handleCreateRequest}
            className="space-y-4"
          >
            {formError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <Select
              label="Select Patient"
              value={formData.patientId}
              onChange={(event) =>
                updateField("patientId", event.target.value)
              }
              required
              placeholder="Choose a patient"
              options={patients.map((patient) => ({
                label: patient.user?.name || "Unknown patient",
                value: patient.id,
              }))}
            />

            {patients.length === 0 && (
              <p className="text-xs text-amber-600">
                No active patients are currently available.
              </p>
            )}

            <Select
              label="Laboratory Test"
              value={formData.labTestId}
              onChange={(event) =>
                updateField("labTestId", event.target.value)
              }
              required
              placeholder="Choose a laboratory test"
              options={labTests.map((test) => ({
                label: `${test.name} (${test.code})`,
                value: test.id,
              }))}
            />

            {labTests.length === 0 && (
              <p className="text-xs text-amber-600">
                No active laboratory tests are available.
              </p>
            )}

            <Input
              label="Booking Date"
              name="bookingDate"
              type="date"
              value={formData.bookingDate}
              onChange={(event) =>
                updateField("bookingDate", event.target.value)
              }
              min={new Date().toLocaleDateString("en-CA", {
                timeZone: "Asia/Kolkata",
              })}
              required
            />

            <Textarea
              label="Clinical Notes"
              placeholder="Enter clinical instructions or reason for the test..."
              value={formData.notes}
              onChange={(event) =>
                updateField("notes", event.target.value)
              }
              rows={3}
            />

            <div className="flex justify-end gap-3 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => {
                  setModalOpen(false);
                  setFormError("");
                }}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={
                  submitting ||
                  patients.length === 0 ||
                  labTests.length === 0
                }
                leftIcon={<Plus size={16} />}
              >
                {submitting ? "Creating..." : "Create Request"}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Request Details Modal */}

        <Modal
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          title="Laboratory Request Details"
          description="Review the diagnostic request and its progress."
          size="lg"
        >
          {selectedRequest && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-muted">
                    Request ID
                  </p>
                  <p className="break-all font-semibold text-heading">
                    {selectedRequest.id}
                  </p>
                </div>

                <Badge
                  variant={
                    statusVariant[selectedRequest.status] ||
                    "secondary"
                  }
                >
                  {selectedRequest.status?.replaceAll("_", " ")}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex items-center gap-2 text-primary-600">
                    <UserRound size={16} />
                    <p className="text-sm text-muted">Patient</p>
                  </div>
                  <p className="font-medium text-heading">
                    {selectedRequest.patient?.user?.name ||
                      "Unknown patient"}
                  </p>
                  <p className="text-xs text-muted">
                    {selectedRequest.patient?.user?.email ||
                      "Email unavailable"}
                  </p>
                  <p className="text-xs text-muted">
                    {selectedRequest.patient?.user?.phone ||
                      "Phone unavailable"}
                  </p>
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-2 text-primary-600">
                    <FlaskConical size={16} />
                    <p className="text-sm text-muted">
                      Laboratory Test
                    </p>
                  </div>
                  <p className="font-medium text-heading">
                    {selectedRequest.labTest?.name ||
                      "Unknown test"}
                  </p>
                  <p className="text-xs text-muted">
                    Code: {selectedRequest.labTest?.code || "N/A"}
                  </p>
                  <p className="text-xs text-muted">
                    Price: ₹
                    {Number(selectedRequest.labTest?.price || 0).toFixed(2)}
                  </p>
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-2 text-primary-600">
                    <CalendarDays size={16} />
                    <p className="text-sm text-muted">
                      Booking Date
                    </p>
                  </div>
                  <p className="font-medium text-heading">
                    {formatDate(selectedRequest.bookingDate)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">
                    Sample Collected
                  </p>
                  <p className="font-medium text-heading">
                    {selectedRequest.collectedAt
                      ? formatDate(selectedRequest.collectedAt)
                      : "Not yet collected"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">
                    Report Ready
                  </p>
                  <p className="font-medium text-heading">
                    {selectedRequest.reportReadyAt
                      ? formatDate(selectedRequest.reportReadyAt)
                      : "Not yet available"}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-sm font-semibold text-heading">
                  Clinical Notes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted">
                  {selectedRequest.notes ||
                    "No clinical notes provided."}
                </p>
              </div>

              {selectedRequest.report && (
                <div className="rounded-xl border border-border p-4">
                  <p className="font-semibold text-heading">
                    Laboratory Report
                  </p>

                  <p className="mt-2 text-sm text-muted">
                    {selectedRequest.report.resultSummary ||
                      "No result summary available."}
                  </p>

                  {selectedRequest.report.remarks && (
                    <p className="mt-2 text-sm text-muted">
                      Remarks: {selectedRequest.report.remarks}
                    </p>
                  )}

                  {selectedRequest.report.reportFileUrl && (
                    <a
                      href={selectedRequest.report.reportFileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-sm font-medium text-primary-600 underline"
                    >
                      View Report File
                    </a>
                  )}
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

export default LabRequestsPage;
