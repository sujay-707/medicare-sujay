import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  UserRound,
  RefreshCw,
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

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("medicare_user") || "null");
  } catch {
    return null;
  }
}

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return null;

  const birthDate = new Date(dateOfBirth);

  if (Number.isNaN(birthDate.getTime())) return null;

  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();

  const monthDifference = today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age >= 0 ? age : null;
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }

  return value;
}

function formatGender(gender) {
  if (!gender || gender === "PREFER_NOT_TO_SAY") {
    return "Not provided";
  }

  return gender.charAt(0) + gender.slice(1).toLowerCase();
}

function formatBloodGroup(bloodGroup) {
  const bloodGroups = {
    A_POSITIVE: "A+",
    A_NEGATIVE: "A-",
    B_POSITIVE: "B+",
    B_NEGATIVE: "B-",
    AB_POSITIVE: "AB+",
    AB_NEGATIVE: "AB-",
    O_POSITIVE: "O+",
    O_NEGATIVE: "O-",
    UNKNOWN: "Unknown",
  };

  return bloodGroups[bloodGroup] || "Unknown";
}

function PatientsPage() {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [statistics, setStatistics] = useState({ totalPatients: 0 });

  const [search, setSearch] = useState("");
  const [accountFilter, setAccountFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = useMemo(() => getStoredUser(), []);

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/doctors/patients");

      const responseData = response.data.data;

      setPatients(responseData.patients || []);
      setStatistics(
        responseData.statistics || {
          totalPatients: 0,
        }
      );
    } catch (err) {
      console.error("Fetch doctor patients error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load patient records. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const activeAccounts = patients.filter(
    (patient) => patient.user?.isActive === true
  ).length;

  const inactiveAccounts = patients.filter(
    (patient) => patient.user?.isActive === false
  ).length;

  const filteredPatients = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return patients.filter((patient) => {
      const name = patient.user?.name || "";
      const email = patient.user?.email || "";
      const phone = patient.user?.phone || "";
      const patientId = patient.id || "";

      const matchesSearch =
        !searchValue ||
        name.toLowerCase().includes(searchValue) ||
        email.toLowerCase().includes(searchValue) ||
        phone.toLowerCase().includes(searchValue) ||
        patientId.toLowerCase().includes(searchValue);

      const isActive = patient.user?.isActive;

      const matchesAccount =
        accountFilter === "ALL" ||
        (accountFilter === "ACTIVE" && isActive === true) ||
        (accountFilter === "INACTIVE" && isActive === false);

      return matchesSearch && matchesAccount;
    });
  }, [patients, search, accountFilter]);

  const openDetails = (patient) => {
    if (!patient?.id) {
      setError("Patient ID is missing. Unable to open patient details.");
      return;
    }

    navigate(`/doctor/patients/${patient.id}`);
  };

  const columns = [
    {
      key: "user",
      header: "Patient",
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
            <UserRound size={17} />
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-heading">
              {displayValue(value?.name)}
            </p>
            <p className="max-w-48 truncate text-xs text-muted">
              {row.id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      header: "Contact",
      render: (_, row) => (
        <div>
          <p className="text-sm text-heading">
            {displayValue(row.user?.email)}
          </p>
          <p className="text-xs text-muted">
            {displayValue(row.user?.phone)}
          </p>
        </div>
      ),
    },
    {
      key: "dateOfBirth",
      header: "Age / Gender",
      render: (value, row) => (
        <span className="text-sm text-heading">
          {calculateAge(value) !== null
            ? `${calculateAge(value)} years`
            : "Not provided"}{" "}
          / {formatGender(row.gender)}
        </span>
      ),
    },
    {
      key: "bloodGroup",
      header: "Blood Group",
      render: (value) => (
        <Badge variant="danger">
          {formatBloodGroup(value)}
        </Badge>
      ),
    },
    {
      key: "lastAppointment",
      header: "Last Appointment",
      render: (value) => (
        <span className="text-sm text-heading">
          {formatDate(value?.appointmentDate)}
        </span>
      ),
    },
    {
      key: "lastAppointmentStatus",
      header: "Appointment Status",
      render: (_, row) => {
        const status = row.lastAppointment?.status;

        const variants = {
          CONFIRMED: "success",
          COMPLETED: "info",
          CANCELLED: "danger",
          NO_SHOW: "warning",
        };

        return (
          <Badge variant={variants[status] || "secondary"}>
            {status ? status.replaceAll("_", " ") : "No appointment"}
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
          onClick={() => openDetails(row)}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout
      user={user}
      role="DOCTOR"
      title="My Patients"
      subtitle="Patient records and clinical information"
    >
      <PageContainer>
        <PageHeader
          title="My Patients"
          description="View patients associated with your appointments."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Patients"
            value={statistics.totalPatients}
            subtitle="Unique patients from your appointments"
            icon={Users}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />

          <StatCard
            title="Active Accounts"
            value={activeAccounts}
            subtitle="Patient accounts enabled"
            icon={UserCheck}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Inactive Accounts"
            value={inactiveAccounts}
            subtitle="Patient accounts disabled"
            icon={UserX}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />
        </div>

        <Card className="mt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold text-heading">
                Patient Directory
              </h2>
              <p className="mt-1 text-sm text-muted">
                Search and review your patient records.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="w-full sm:w-72">
                <Input
                  placeholder="Search patient, email or ID..."
                  value={search}
                  onChange={setSearch}
                  leftIcon={<Search size={17} />}
                />
              </div>

              <select
                value={accountFilter}
                onChange={(event) => setAccountFilter(event.target.value)}
                className="h-11 rounded-xl border border-border bg-white px-3 text-sm text-heading outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
              >
                <option value="ALL">All Accounts</option>
                <option value="ACTIVE">Active Accounts</option>
                <option value="INACTIVE">Inactive Accounts</option>
              </select>

              <Button
                variant="outline"
                leftIcon={<RefreshCw size={16} />}
                onClick={fetchPatients}
                disabled={loading}
              >
                Refresh
              </Button>
            </div>
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-700">{error}</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3"
                onClick={fetchPatients}
              >
                Try Again
              </Button>
            </div>
          )}

          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary-100 border-t-primary-600" />
                <p className="mt-3 text-sm text-muted">
                  Loading patient records...
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-5">
                <Table
                  columns={columns}
                  data={filteredPatients}
                  getRowKey={(row) => row.id}
                  emptyMessage="No patient records found."
                />
              </div>

              <p className="mt-4 text-xs text-muted">
                Showing {filteredPatients.length} of {patients.length} patients
              </p>
            </>
          )}
        </Card>
      </PageContainer>
    </DashboardLayout>
  );
}

export default PatientsPage;