
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  Mail,
  Phone,
  CalendarDays,
  UserRound,
  MapPin,
  HeartPulse,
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
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return null;

  const birthDate = new Date(dateOfBirth);
  if (Number.isNaN(birthDate.getTime())) return null;

  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();

  const hasHadBirthday =
    today.getMonth() > birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() &&
      today.getDate() >= birthDate.getDate());

  if (!hasHadBirthday) age -= 1;

  return age >= 0 ? age : null;
}

function formatEnum(value) {
  if (!value) return "Not provided";

  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // ==========================================
  // FETCH ALL PATIENTS
  // ==========================================

  const fetchPatients = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      setError("");

      const firstResponse = await api.get("/admin/users", {
        params: {
          role: "PATIENT",
          page: 1,
          limit: 50,
        },
      });

      const firstData = firstResponse.data.data;
      let allPatients = firstData.users || [];

      const totalPages =
        firstData.pagination?.totalPages || 1;

      for (let currentPage = 2; currentPage <= totalPages; currentPage += 1) {
        const response = await api.get("/admin/users", {
          params: {
            role: "PATIENT",
            page: currentPage,
            limit: 50,
          },
        });

        allPatients = allPatients.concat(
          response.data.data.users || []
        );
      }

      setPatients(
        allPatients.filter((patient) => patient.patientProfile)
      );
    } catch (err) {
      console.error("Fetch patients error:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load patients. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  // ==========================================
  // FILTER PATIENTS
  // ==========================================

  const filteredPatients = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return patients.filter((patient) => {
      const profile = patient.patientProfile;

      const matchesSearch =
        !searchValue ||
        patient.name?.toLowerCase().includes(searchValue) ||
        patient.email?.toLowerCase().includes(searchValue) ||
        patient.phone?.toLowerCase().includes(searchValue) ||
        patient.id?.toLowerCase().includes(searchValue);

      const matchesGender =
        gender === "ALL" ||
        profile?.gender === gender;

      const matchesStatus =
        status === "ALL" ||
        (status === "ACTIVE" && patient.isActive) ||
        (status === "INACTIVE" && !patient.isActive);

      return matchesSearch && matchesGender && matchesStatus;
    });
  }, [patients, search, gender, status]);

  // ==========================================
  // DATABASE STATISTICS
  // ==========================================

  const activeCount = patients.filter(
    (patient) => patient.isActive
  ).length;

  const inactiveCount = patients.length - activeCount;

  // ==========================================
  // VIEW PATIENT DETAILS
  // ==========================================

  const openPatientDetails = async (patient) => {
    setSelectedPatient(patient);
    setDetailLoading(true);

    try {
      const response = await api.get(
        `/admin/users/${patient.id}`
      );

      setSelectedPatient(response.data.data);
    } catch (err) {
      console.error("Fetch patient details error:", err);

      toast.error(
        err.response?.data?.message ||
          "Failed to load patient details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closePatientDetails = () => {
    setSelectedPatient(null);
    setDetailLoading(false);
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE PATIENT
  // ==========================================

  const handleStatusToggle = async (patient) => {
    const nextStatus = !patient.isActive;

    try {
      setUpdatingId(patient.id);

      const response = await api.patch(
        `/admin/users/${patient.id}/status`,
        { isActive: nextStatus }
      );

      toast.success(
        response.data.message ||
          "Patient account status updated."
      );

      await fetchPatients(false);

      // Keep the details modal synchronized if open.
      if (selectedPatient?.id === patient.id) {
        const detailResponse = await api.get(
          `/admin/users/${patient.id}`
        );

        setSelectedPatient(detailResponse.data.data);
      }
    } catch (err) {
      console.error("Update patient status error:", err);

      toast.error(
        err.response?.data?.message ||
          "Failed to update patient status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // TABLE COLUMNS
  // ==========================================

  const columns = [
    {
      key: "name",
      header: "Patient",
      render: (_, patient) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
            {patient.name
              ?.split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>

          <div>
            <p className="font-semibold text-heading">
              {patient.name}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {patient.id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "gender",
      header: "Gender",
      render: (_, patient) =>
        formatEnum(patient.patientProfile?.gender),
    },
    {
      key: "bloodGroup",
      header: "Blood Group",
      render: (_, patient) => {
        const bloodGroup = patient.patientProfile?.bloodGroup;

        return bloodGroup ? (
          <Badge variant="danger">
            {formatEnum(bloodGroup)}
          </Badge>
        ) : (
          "—"
        );
      },
    },
    {
      key: "email",
      header: "Contact",
      render: (_, patient) => (
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-xs">
            <Mail size={13} className="text-slate-400" />
            {patient.email}
          </p>

          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Phone size={13} />
            {patient.phone || "Not provided"}
          </p>
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Registered On",
      render: (value) => formatDate(value),
    },
    {
      key: "status",
      header: "Status",
      render: (_, patient) => (
        <Badge
          variant={patient.isActive ? "success" : "danger"}
        >
          {patient.isActive ? "ACTIVE" : "INACTIVE"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (_, patient) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => openPatientDetails(patient)}
            leftIcon={<Eye size={15} />}
          >
            View
          </Button>

          <Button
            size="sm"
            variant="outline"
            loading={updatingId === patient.id}
            disabled={updatingId !== null}
            onClick={() => handleStatusToggle(patient)}
          >
            {patient.isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <DashboardLayout
      role="ADMIN"
      title="Patient Management"
      subtitle="Manage registered hospital patients"
    >
      <PageContainer>
        <PageHeader
          title="Patients"
          description="View and manage patient records and account information."
          action={
            <Button
              variant="outline"
              onClick={() => fetchPatients(false)}
              loading={refreshing}
              leftIcon={<RefreshCw size={16} />}
            >
              Refresh
            </Button>
          }
        />

        {/* STATISTICS */}

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Patients"
            value={patients.length}
            subtitle="Registered patient accounts"
            icon={Users}
            iconColor="text-blue-600"
            iconBackground="bg-blue-50"
          />

          <StatCard
            title="Active Patients"
            value={activeCount}
            subtitle="Active accounts"
            icon={UserCheck}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Inactive Patients"
            value={inactiveCount}
            subtitle="Deactivated accounts"
            icon={UserX}
            iconColor="text-orange-600"
            iconBackground="bg-orange-50"
          />
        </div>

        {/* PATIENT DIRECTORY */}

        <Card
          title="Patient Directory"
          description={`${filteredPatients.length} patients found`}
          className="mt-6"
        >
          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <Input
              name="search"
              placeholder="Search patient name, email or ID..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              leftIcon={Search}
            />

            <Select
              name="gender"
              value={gender}
              onChange={(event) => setGender(event.target.value)}
              options={[
                { label: "All Genders", value: "ALL" },
                { label: "Male", value: "MALE" },
                { label: "Female", value: "FEMALE" },
                { label: "Other", value: "OTHER" },
                {
                  label: "Prefer Not to Say",
                  value: "PREFER_NOT_TO_SAY",
                },
              ]}
            />

            <Select
              name="status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              options={[
                { label: "All Statuses", value: "ALL" },
                { label: "Active", value: "ACTIVE" },
                { label: "Inactive", value: "INACTIVE" },
              ]}
            />
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p>{error}</p>
              <Button
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => fetchPatients()}
              >
                Try Again
              </Button>
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-sm text-muted">
              Loading patients...
            </div>
          ) : (
            <Table
              columns={columns}
              data={filteredPatients}
              getRowKey={(patient) => patient.id}
              emptyMessage="No patients match your search."
            />
          )}

          {!loading && (
            <p className="mt-4 text-xs text-muted">
              Showing {filteredPatients.length} of {patients.length} patients
            </p>
          )}
        </Card>

        {/* PATIENT DETAILS MODAL */}

        <Modal
          open={Boolean(selectedPatient)}
          onClose={closePatientDetails}
          title="Patient Details"
          description="Patient account and profile information"
          size="lg"
        >
          {selectedPatient && (
            detailLoading ? (
              <div className="py-12 text-center text-sm text-muted">
                Loading patient details...
              </div>
            ) : (
              <div>
                {(() => {
                  const profile = selectedPatient.patientProfile;
                  const age = calculateAge(profile?.dateOfBirth);

                  return (
                    <>
                      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 text-xl font-bold text-primary-700">
                            {selectedPatient.name
                              ?.split(" ")
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")
                              .toUpperCase()}
                          </div>

                          <div>
                            <h3 className="text-lg font-bold text-heading">
                              {selectedPatient.name}
                            </h3>

                            <p className="text-sm text-muted">
                              {selectedPatient.id}
                            </p>

                            <Badge
                              variant={
                                selectedPatient.isActive
                                  ? "success"
                                  : "danger"
                              }
                            >
                              {selectedPatient.isActive
                                ? "ACTIVE"
                                : "INACTIVE"}
                            </Badge>
                          </div>
                        </div>

                        <Button
                          size="sm"
                          variant="outline"
                          loading={updatingId === selectedPatient.id}
                          disabled={updatingId !== null}
                          onClick={() =>
                            handleStatusToggle(selectedPatient)
                          }
                        >
                          {selectedPatient.isActive
                            ? "Deactivate Account"
                            : "Activate Account"}
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Detail
                          icon={Mail}
                          label="Email Address"
                          value={selectedPatient.email}
                        />

                        <Detail
                          icon={Phone}
                          label="Phone Number"
                          value={selectedPatient.phone}
                        />

                        <Detail
                          icon={UserRound}
                          label="Age / Gender"
                          value={
                            age !== null
                              ? `${age} years / ${formatEnum(profile?.gender)}`
                              : formatEnum(profile?.gender)
                          }
                        />

                        <Detail
                          icon={CalendarDays}
                          label="Date of Birth"
                          value={formatDate(profile?.dateOfBirth)}
                        />

                        <Detail
                          icon={CalendarDays}
                          label="Registration Date"
                          value={formatDate(selectedPatient.createdAt)}
                        />

                        <Detail
                          icon={HeartPulse}
                          label="Blood Group"
                          value={formatEnum(profile?.bloodGroup)}
                        />

                        <Detail
                          icon={MapPin}
                          label="Address"
                          value={profile?.address || "Not provided"}
                        />

                        <Detail
                          icon={Phone}
                          label="Emergency Contact"
                          value={
                            profile?.emergencyContact || "Not provided"
                          }
                        />
                      </div>

                      <div className="mt-4 rounded-xl border border-border p-4">
                        <p className="mb-2 text-sm font-semibold text-heading">
                          Allergies
                        </p>

                        <p className="text-sm text-muted">
                          {profile?.allergies || "No allergies recorded"}
                        </p>
                      </div>

                      <div className="mt-6 flex justify-end">
                        <Button
                          variant="outline"
                          onClick={closePatientDetails}
                        >
                          Close
                        </Button>
                      </div>
                    </>
                  );
                })()}
              </div>
            )
          )}
        </Modal>
      </PageContainer>
    </DashboardLayout>
  );
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <div className="mb-2 flex items-center gap-2 text-muted">
        <Icon size={16} />
        <span className="text-xs font-medium">{label}</span>
      </div>

      <p className="wrap-break-word text-sm font-semibold text-heading">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default PatientsPage;
