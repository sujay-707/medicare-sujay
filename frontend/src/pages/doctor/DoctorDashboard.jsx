
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Users,
  ClipboardList,
  Clock,
  ArrowRight,
  Stethoscope,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";

const statusVariant = {
  CONFIRMED: "success",
  COMPLETED: "info",
  CANCELLED: "danger",
  NO_SHOW: "warning",
};

function formatTime(time) {
  if (!time) return "—";

  const [hours, minutes] = time.split(":");
  const hour = Number(hours);

  const period = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;

  return `${String(formattedHour).padStart(2, "0")}:${minutes} ${period}`;
}

function DoctorDashboard() {
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [statistics, setStatistics] = useState({
    totalPatients: 0,
    upcomingAppointments: 0,
  });

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardResponse, appointmentsResponse] =
        await Promise.all([
          api.get("/doctors/dashboard"),
          api.get("/doctors/appointments/today"),
        ]);

      const dashboardData = dashboardResponse.data.data;
      const appointmentData = appointmentsResponse.data.data;

      setDoctor(dashboardData.doctor);
      setStatistics(dashboardData.statistics);

      setAppointments(
        appointmentData.appointments || []
      );
    } catch (err) {
      console.error("Doctor dashboard error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load dashboard information. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const completedVisits = appointments.filter(
    (appointment) => appointment.status === "COMPLETED"
  ).length;

  const pendingVisits = appointments.filter(
    (appointment) => appointment.status === "CONFIRMED"
  ).length;

  const columns = [
    {
      key: "id",
      header: "Appointment ID",
      render: (value) => value?.slice(0, 8) || "—",
    },
    {
      key: "patient",
      header: "Patient",
      render: (_, row) => row.patient?.user?.name || "Unknown",
    },
    {
      key: "time",
      header: "Time",
      render: (_, row) => formatTime(
        row.slotTime
          ? new Date(row.slotTime).toISOString().slice(11, 16)
          : null
      ),
    },
    {
      key: "reason",
      header: "Reason",
      render: (_, row) => row.reason || "—",
    },
    {
      key: "status",
      header: "Status",
      render: (_, row) => (
        <Badge variant={statusVariant[row.status] || "default"}>
          {row.status}
        </Badge>
      ),
    },
  ];

  const user = doctor?.user
    ? {
        ...doctor.user,
        role: "DOCTOR",
      }
    : null;

  if (loading) {
    return (
      <DashboardLayout
        user={user}
        role="DOCTOR"
        title="Doctor Dashboard"
        subtitle="Your clinical overview"
      >
        <PageContainer>
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <RefreshCw className="mx-auto animate-spin text-primary-600" size={28} />
              <p className="mt-3 text-sm text-muted">
                Loading your dashboard...
              </p>
            </div>
          </div>
        </PageContainer>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      user={user}
      role="DOCTOR"
      title="Doctor Dashboard"
      subtitle="Your clinical overview"
    >
      <PageContainer>
        {error ? (
          <Card>
            <div className="py-6 text-center">
              <p className="font-medium text-red-600">{error}</p>
              <Button className="mt-4" onClick={fetchDashboard}>
                Try Again
              </Button>
            </div>
          </Card>
        ) : (
          <>
            <PageHeader
              title={`Welcome back, ${doctor?.user?.name || "Doctor"}`}
              description="Here's your schedule and clinical activity overview."
              action={
                <Button onClick={() => navigate("/doctor/appointments")}>
                  View Appointments
                </Button>
              }
            />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Today's Appointments"
                value={appointments.length}
                subtitle="Scheduled today"
                icon={CalendarDays}
                iconColor="text-primary-600"
                iconBackground="bg-primary-50"
              />

              <StatCard
                title="My Patients"
                value={statistics.totalPatients}
                subtitle="Unique patients"
                icon={Users}
                iconColor="text-green-600"
                iconBackground="bg-green-50"
              />

              <StatCard
                title="Completed Visits"
                value={completedVisits}
                subtitle="Completed today"
                icon={ClipboardList}
                iconColor="text-purple-600"
                iconBackground="bg-purple-50"
              />

              <StatCard
                title="Upcoming Visits"
                value={statistics.upcomingAppointments}
                subtitle="Future confirmed appointments"
                icon={Clock}
                iconColor="text-amber-600"
                iconBackground="bg-amber-50"
              />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <Card
                  title="Today's Appointments"
                  description="Your scheduled patient consultations"
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate("/doctor/appointments")}
                    >
                      View All
                    </Button>
                  }
                >
                  <Table
                    columns={columns}
                    data={appointments}
                    getRowKey={(row) => row.id}
                    emptyMessage="No appointments scheduled for today."
                  />
                </Card>
              </div>

              <Card
                title="Quick Actions"
                description="Clinical workspace shortcuts"
              >
                <div className="space-y-3">
                  {[
                    { title: "My Patients", path: "/doctor/patients", icon: Users },
                    { title: "Prescriptions", path: "/doctor/prescriptions", icon: ClipboardList },
                    { title: "Lab Requests", path: "/doctor/lab-requests", icon: Stethoscope },
                    { title: "My Schedule", path: "/doctor/schedule", icon: CalendarDays },
                  ].map((item) => (
                    <button
                      key={item.title}
                      onClick={() => navigate(item.path)}
                      className="flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left transition hover:bg-surface"
                    >
                      <div className="rounded-lg bg-primary-50 p-2 text-primary-600">
                        <item.icon size={19} />
                      </div>
                      <span className="flex-1 text-sm font-semibold text-heading">
                        {item.title}
                      </span>
                      <ArrowRight size={16} className="text-muted" />
                    </button>
                  ))}
                </div>
              </Card>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <Card title="Clinical Summary">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted">Appointments today</span>
                    <span className="font-semibold text-heading">
                      {appointments.length}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted">Completed visits</span>
                    <span className="font-semibold text-heading">
                      {completedVisits}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted">Pending consultations</span>
                    <span className="font-semibold text-heading">
                      {pendingVisits}
                    </span>
                  </div>
                </div>
              </Card>

              <Card title="Doctor Profile">
                <div className="flex items-center gap-4">
                  <div className="rounded-xl bg-primary-50 p-4 text-primary-600">
                    <Stethoscope size={28} />
                  </div>

                  <div>
                    <p className="font-semibold text-heading">
                      {doctor?.user?.name}
                    </p>
                    <p className="text-sm text-muted">
                      {doctor?.specialization}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {doctor?.experienceYears ?? 0} years of experience
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Consultation fee: ₹{doctor?.consultationFee ?? "—"}
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </>
        )}
      </PageContainer>
    </DashboardLayout>
  );
}

export default DoctorDashboard;
