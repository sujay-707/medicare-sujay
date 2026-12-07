
import { useMemo, useState } from "react";
import {
  Search,
  FlaskConical,
  ClipboardList,
  Clock,
  CheckCircle,
  Eye,
  ArrowRight,
} from "lucide-react";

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

const initialLabTests = [
  {
    id: "LAB-1001",
    patient: "Priya Sharma",
    patientEmail: "priya@example.com",
    testName: "Complete Blood Count",
    doctor: "Dr. Anil Rao",
    orderedDate: "2026-12-06",
    status: "BOOKED",
    result: "Awaiting sample collection",
  },
  {
    id: "LAB-1002",
    patient: "Rahul Patil",
    patientEmail: "rahul@example.com",
    testName: "Lipid Profile",
    doctor: "Dr. Meera Nair",
    orderedDate: "2026-12-05",
    status: "SAMPLE_COLLECTED",
    result: "Sample received by laboratory",
  },
  {
    id: "LAB-1003",
    patient: "Sneha Kulkarni",
    patientEmail: "sneha@example.com",
    testName: "Blood Sugar Test",
    doctor: "Dr. Anil Rao",
    orderedDate: "2026-12-04",
    status: "REPORT_READY",
    result: "Report is ready for review",
  },
  {
    id: "LAB-1004",
    patient: "Arjun Desai",
    patientEmail: "arjun@example.com",
    testName: "Thyroid Function Test",
    doctor: "Dr. Vikram Shah",
    orderedDate: "2026-12-06",
    status: "BOOKED",
    result: "Awaiting sample collection",
  },
  {
    id: "LAB-1005",
    patient: "Kavya Rao",
    patientEmail: "kavya@example.com",
    testName: "Liver Function Test",
    doctor: "Dr. Meera Nair",
    orderedDate: "2026-12-03",
    status: "REPORT_READY",
    result: "Report is ready for review",
  },
];

const statusVariant = {
  BOOKED: "info",
  SAMPLE_COLLECTED: "warning",
  REPORT_READY: "success",
};

const nextStatus = {
  BOOKED: "SAMPLE_COLLECTED",
  SAMPLE_COLLECTED: "REPORT_READY",
};

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function LabTestsPage() {
  const [labTests, setLabTests] = useState(initialLabTests);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedTest, setSelectedTest] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const bookedCount = labTests.filter(
    (test) => test.status === "BOOKED"
  ).length;

  const collectedCount = labTests.filter(
    (test) => test.status === "SAMPLE_COLLECTED"
  ).length;

  const readyCount = labTests.filter(
    (test) => test.status === "REPORT_READY"
  ).length;

  const filteredTests = useMemo(() => {
    return labTests.filter((test) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        test.id.toLowerCase().includes(searchValue) ||
        test.patient.toLowerCase().includes(searchValue) ||
        test.testName.toLowerCase().includes(searchValue) ||
        test.doctor.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" || test.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [labTests, search, statusFilter]);

  const openDetails = (test) => {
    setSelectedTest(test);
    setDetailsOpen(true);
  };

  const updateTestStatus = (id) => {
    setLabTests((currentTests) =>
      currentTests.map((test) =>
        test.id === id && nextStatus[test.status]
          ? {
              ...test,
              status: nextStatus[test.status],
              result:
                nextStatus[test.status] === "REPORT_READY"
                  ? "Report is ready for review"
                  : "Sample received by laboratory",
            }
          : test
      )
    );

    setSelectedTest((current) => {
      if (!current || current.id !== id) return current;

      const updatedStatus = nextStatus[current.status];

      if (!updatedStatus) return current;

      return {
        ...current,
        status: updatedStatus,
        result:
          updatedStatus === "REPORT_READY"
            ? "Report is ready for review"
            : "Sample received by laboratory",
      };
    });
  };

  const columns = [
    {
      key: "id",
      header: "Test ID",
      render: (value) => (
        <span className="font-semibold text-heading">{value}</span>
      ),
    },
    {
      key: "patient",
      header: "Patient",
      render: (value, row) => (
        <div>
          <p className="font-medium text-heading">{value}</p>
          <p className="text-xs text-muted">{row.patientEmail}</p>
        </div>
      ),
    },
    {
      key: "testName",
      header: "Lab Test",
      render: (value) => (
        <span className="font-medium text-heading">{value}</span>
      ),
    },
    {
      key: "doctor",
      header: "Ordered By",
    },
    {
      key: "orderedDate",
      header: "Ordered Date",
      render: (value) => formatDate(value),
    },
    {
      key: "status",
      header: "Status",
      render: (value) => (
        <Badge variant={statusVariant[value] || "default"}>
          {value.replaceAll("_", " ")}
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
          onClick={() => openDetails(row)}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout
      user={{ name: "Admin User", role: "ADMIN" }}
      role="ADMIN"
      title="Laboratory"
      subtitle="Manage diagnostic tests and reports"
    >
      <PageContainer>
        <PageHeader
          title="Laboratory Tests"
          description="Monitor test orders, sample collection, and report readiness."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Tests"
            value={labTests.length}
            subtitle="All laboratory orders"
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
            subtitle="Processing in laboratory"
            icon={Clock}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />
          <StatCard
            title="Reports Ready"
            value={readyCount}
            subtitle="Available for review"
            icon={CheckCircle}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />
        </div>

        <Card className="mt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-heading">
                Laboratory Records
              </h2>
              <p className="mt-1 text-sm text-muted">
                Search and track diagnostic test progress.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="w-full sm:w-72">
                <Input
                  placeholder="Search patient, test or ID..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  leftIcon={<Search size={17} />}
                />
              </div>

              <div className="w-full sm:w-52">
                <Select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  options={[
                    { label: "All Statuses", value: "ALL" },
                    { label: "Booked", value: "BOOKED" },
                    {
                      label: "Sample Collected",
                      value: "SAMPLE_COLLECTED",
                    },
                    { label: "Report Ready", value: "REPORT_READY" },
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="mt-5">
            <Table
              columns={columns}
              data={filteredTests}
              getRowKey={(row) => row.id}
              emptyMessage="No laboratory tests found."
            />
          </div>

          <p className="mt-4 text-xs text-muted">
            Showing {filteredTests.length} of {labTests.length} laboratory tests
          </p>
        </Card>

        <Modal
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          title="Laboratory Test Details"
          description="View test information and update its progress."
          size="lg"
        >
          {selectedTest && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-muted">Test ID</p>
                  <p className="font-semibold text-heading">
                    {selectedTest.id}
                  </p>
                </div>

                <Badge variant={statusVariant[selectedTest.status] || "default"}>
                  {selectedTest.status.replaceAll("_", " ")}
                </Badge>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted">Patient</p>
                  <p className="mt-1 font-medium text-heading">
                    {selectedTest.patient}
                  </p>
                  <p className="text-xs text-muted">
                    {selectedTest.patientEmail}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">Test Name</p>
                  <p className="mt-1 font-medium text-heading">
                    {selectedTest.testName}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">Ordered By</p>
                  <p className="mt-1 font-medium text-heading">
                    {selectedTest.doctor}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted">Ordered Date</p>
                  <p className="mt-1 font-medium text-heading">
                    {formatDate(selectedTest.orderedDate)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-sm font-medium text-heading">
                  Laboratory Update
                </p>
                <p className="mt-1 text-sm text-muted">
                  {selectedTest.result}
                </p>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-border pt-4 sm:flex-row">
                <Button
                  variant="outline"
                  onClick={() => setDetailsOpen(false)}
                >
                  Close
                </Button>

                {nextStatus[selectedTest.status] && (
                  <Button
                    leftIcon={<ArrowRight size={16} />}
                    onClick={() => updateTestStatus(selectedTest.id)}
                  >
                    {selectedTest.status === "BOOKED"
                      ? "Mark Sample Collected"
                      : "Mark Report Ready"}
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

export default LabTestsPage;
