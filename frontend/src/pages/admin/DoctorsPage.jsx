
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Stethoscope,
  UserCheck,
  UserX,
  Mail,
  Phone,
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

const initialForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  specialization: "",
  qualifications: "",
  experienceYears: "",
  consultationFee: "",
  bio: "",
};

function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("ALL");
  const [status, setStatus] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);

  const fetchDoctors = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      setError("");

      const firstResponse = await api.get("/admin/users", {
        params: {
          role: "DOCTOR",
          page: 1,
          limit: 50,
        },
      });

      const firstData = firstResponse.data.data;
      let allUsers = firstData.users || [];
      const totalPages = firstData.pagination?.totalPages || 1;

      for (let page = 2; page <= totalPages; page += 1) {
        const response = await api.get("/admin/users", {
          params: {
            role: "DOCTOR",
            page,
            limit: 50,
          },
        });

        allUsers = allUsers.concat(
          response.data.data.users || []
        );
      }

      setDoctors(
        allUsers.filter((user) => user.doctorProfile)
      );
    } catch (err) {
      console.error("Fetch doctors error:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load doctors. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const departments = useMemo(() => {
    const uniqueDepartments = [
      ...new Set(
        doctors
          .map((doctor) => doctor.doctorProfile?.specialization)
          .filter(Boolean)
      ),
    ].sort();

    return [
      { label: "All Departments", value: "ALL" },
      ...uniqueDepartments.map((value) => ({
        label: value,
        value,
      })),
    ];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const profile = doctor.doctorProfile;

      const searchMatch =
        !query ||
        doctor.name?.toLowerCase().includes(query) ||
        doctor.email?.toLowerCase().includes(query) ||
        doctor.phone?.toLowerCase().includes(query) ||
        doctor.id?.toLowerCase().includes(query) ||
        profile?.specialization?.toLowerCase().includes(query);

      const departmentMatch =
        department === "ALL" ||
        profile?.specialization === department;

      const statusMatch =
        status === "ALL" ||
        (status === "ACTIVE" && doctor.isActive) ||
        (status === "INACTIVE" && !doctor.isActive);

      return searchMatch && departmentMatch && statusMatch;
    });
  }, [doctors, search, department, status]);

  const activeCount = doctors.filter(
    (doctor) => doctor.isActive
  ).length;

  const inactiveCount = doctors.length - activeCount;

  const updateForm = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleAddDoctor = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone: formData.phone.trim() || undefined,
        specialization: formData.specialization.trim(),
        qualifications: formData.qualifications.trim(),
        experienceYears: Number(formData.experienceYears),
        consultationFee: Number(formData.consultationFee),
        bio: formData.bio.trim() || undefined,
      };

      const response = await api.post(
        "/admin/doctors",
        payload
      );

      toast.success(
        response.data.message || "Doctor added successfully"
      );

      setModalOpen(false);
      setFormData(initialForm);

      await fetchDoctors(false);
    } catch (err) {
      console.error("Add doctor error:", err);

      const validationErrors =
        err.response?.data?.errors;

      if (validationErrors) {
        const firstError = Object.values(validationErrors)
          .flat()
          .find(Boolean);

        toast.error(
          firstError || "Please check the doctor details."
        );
      } else {
        toast.error(
          err.response?.data?.message ||
            "Failed to add doctor."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusToggle = async (doctor) => {
    const nextStatus = !doctor.isActive;

    try {
      setUpdatingId(doctor.id);

      const response = await api.patch(
        `/admin/users/${doctor.id}/status`,
        { isActive: nextStatus }
      );

      toast.success(
        response.data.message ||
          "Doctor account status updated."
      );

      await fetchDoctors(false);
    } catch (err) {
      console.error("Update doctor status error:", err);

      toast.error(
        err.response?.data?.message ||
          "Failed to update doctor status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const columns = [
    {
      key: "name",
      header: "Doctor",
      render: (_, doctor) => (
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-bold text-primary-700">
            {doctor.name
              ?.replace(/^Dr\.\s*/i, "")
              .split(" ")
              .map((part) => part[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>

          <div>
            <p className="font-semibold text-heading">
              {doctor.name}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {doctor.id}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "specialization",
      header: "Department",
      render: (_, doctor) =>
        doctor.doctorProfile?.specialization || "—",
    },
    {
      key: "experience",
      header: "Experience",
      render: (_, doctor) =>
        `${doctor.doctorProfile?.experienceYears ?? 0} years`,
    },
    {
      key: "qualifications",
      header: "Qualifications",
      render: (_, doctor) =>
        doctor.doctorProfile?.qualifications || "—",
    },
    {
      key: "consultationFee",
      header: "Consultation Fee",
      render: (_, doctor) =>
        `₹${Number(
          doctor.doctorProfile?.consultationFee || 0
        ).toLocaleString("en-IN")}`,
    },
    {
      key: "email",
      header: "Contact",
      render: (_, doctor) => (
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-xs">
            <Mail size={13} className="text-slate-400" />
            {doctor.email}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Phone size={13} />
            {doctor.phone || "Not provided"}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (_, doctor) => (
        <Badge
          variant={doctor.isActive ? "success" : "danger"}
        >
          {doctor.isActive ? "ACTIVE" : "INACTIVE"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (_, doctor) => (
        <Button
          size="sm"
          variant="ghost"
          loading={updatingId === doctor.id}
          disabled={updatingId !== null}
          onClick={() => handleStatusToggle(doctor)}
        >
          {doctor.isActive ? "Deactivate" : "Activate"}
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout
      role="ADMIN"
      title="Doctor Management"
      subtitle="Manage hospital doctors and specialists"
    >
      <PageContainer>
        <PageHeader
          title="Doctors"
          description="Manage your hospital's doctors, departments and accounts."
          action={
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => fetchDoctors(false)}
                loading={refreshing}
                leftIcon={<RefreshCw size={16} />}
              >
                Refresh
              </Button>

              <Button
                leftIcon={<Plus size={18} />}
                onClick={() => setModalOpen(true)}
              >
                Add Doctor
              </Button>
            </div>
          }
        />

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Doctors"
            value={doctors.length}
            subtitle="Registered doctor accounts"
            icon={Stethoscope}
            iconColor="text-blue-600"
            iconBackground="bg-blue-50"
          />

          <StatCard
            title="Active Doctors"
            value={activeCount}
            subtitle="Active user accounts"
            icon={UserCheck}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Inactive Doctors"
            value={inactiveCount}
            subtitle="Deactivated accounts"
            icon={UserX}
            iconColor="text-orange-600"
            iconBackground="bg-orange-50"
          />
        </div>

        <Card
          title="Doctor Directory"
          description={`${filteredDoctors.length} doctors found`}
          className="mt-6"
        >
          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            <Input
              name="search"
              placeholder="Search name, email or doctor ID..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              leftIcon={Search}
            />

            <Select
              name="department"
              value={department}
              onChange={(event) =>
                setDepartment(event.target.value)
              }
              options={departments}
            />

            <Select
              name="status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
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
                onClick={() => fetchDoctors()}
              >
                Try Again
              </Button>
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-sm text-muted">
              Loading doctors...
            </div>
          ) : (
            <Table
              columns={columns}
              data={filteredDoctors}
              getRowKey={(doctor) => doctor.id}
              emptyMessage="No doctors match your search."
            />
          )}
        </Card>

        <Modal
          open={modalOpen}
          onClose={() => {
            if (!submitting) setModalOpen(false);
          }}
          title="Add New Doctor"
          description="Enter the doctor's account and professional details."
          size="lg"
        >
          <form onSubmit={handleAddDoctor} className="space-y-4">
            <Input
              label="Full Name"
              name="name"
              placeholder="Dr. John Smith"
              value={formData.name}
              onChange={(event) =>
                updateForm("name", event.target.value)
              }
              required
              minLength={2}
              maxLength={80}
            />

            <Input
              label="Email Address"
              name="email"
              type="email"
              placeholder="doctor@medicare.in"
              value={formData.email}
              onChange={(event) =>
                updateForm("email", event.target.value)
              }
              required
            />

            <Input
              label="Temporary Password"
              name="password"
              type="password"
              placeholder="Minimum 8 characters"
              value={formData.password}
              onChange={(event) =>
                updateForm("password", event.target.value)
              }
              required
              minLength={8}
              maxLength={72}
            />

            <Input
              label="Phone Number"
              name="phone"
              placeholder="+91..."
              value={formData.phone}
              onChange={(event) =>
                updateForm("phone", event.target.value)
              }
            />

            <Input
              label="Specialization"
              name="specialization"
              placeholder="e.g. Cardiology"
              value={formData.specialization}
              onChange={(event) =>
                updateForm("specialization", event.target.value)
              }
              required
              minLength={2}
              maxLength={100}
            />

            <Input
              label="Qualifications"
              name="qualifications"
              placeholder="e.g. MBBS, MD"
              value={formData.qualifications}
              onChange={(event) =>
                updateForm("qualifications", event.target.value)
              }
              required
              minLength={2}
              maxLength={255}
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Years of Experience"
                name="experienceYears"
                type="number"
                min="0"
                step="1"
                placeholder="e.g. 5"
                value={formData.experienceYears}
                onChange={(event) =>
                  updateForm("experienceYears", event.target.value)
                }
                required
              />

              <Input
                label="Consultation Fee (₹)"
                name="consultationFee"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 500"
                value={formData.consultationFee}
                onChange={(event) =>
                  updateForm("consultationFee", event.target.value)
                }
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-heading">
                Professional Bio (Optional)
              </label>
              <textarea
                name="bio"
                rows={3}
                maxLength={1000}
                value={formData.bio}
                onChange={(event) =>
                  updateForm("bio", event.target.value)
                }
                placeholder="Brief professional introduction..."
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm text-heading outline-none focus:border-primary-500"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3">
              <Button
                variant="outline"
                disabled={submitting}
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                loading={submitting}
                leftIcon={<Plus size={16} />}
              >
                Add Doctor
              </Button>
            </div>
          </form>
        </Modal>
      </PageContainer>
    </DashboardLayout>
  );
}

export default DoctorsPage;
