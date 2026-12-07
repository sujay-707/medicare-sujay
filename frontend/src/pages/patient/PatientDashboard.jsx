
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  FileText,
  FlaskConical,
  ShoppingBag,
  ArrowRight,
  Clock,
  Activity,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";

const statusVariant = {
  CONFIRMED: "success",
  COMPLETED: "info",
  CANCELLED: "danger",
  NO_SHOW: "warning",
  PENDING: "warning",
  DELIVERED: "success",
  REPORT_READY: "success",
  SAMPLE_COLLECTED: "info",
  BOOKED: "warning",
};

const PAGE_LIMIT = 50;

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

const formatTime = (value) => {
  if (!value) return "—";

  if (typeof value === "string" && /^\d{2}:\d{2}/.test(value)) {
    const [hours, minutes] = value.split(":").map(Number);

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
};

const getAppointmentDateTime = (appointment) => {
  if (!appointment?.appointmentDate || !appointment?.slotTime) {
    return null;
  }

  const datePart = new Date(appointment.appointmentDate)
    .toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });

  let timePart;

  if (
    typeof appointment.slotTime === "string" &&
    /^\d{2}:\d{2}/.test(appointment.slotTime)
  ) {
    timePart = appointment.slotTime.slice(0, 5);
  } else {
    const timeDate = new Date(appointment.slotTime);

    if (Number.isNaN(timeDate.getTime())) return null;

    timePart = timeDate.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    });
  }

  const [year, month, day] = datePart.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);

  return new Date(year, month - 1, day, hours, minutes);
};

// Fetch every page returned by a paginated patient endpoint.
const fetchAllPages = async (endpoint, key) => {
  const firstResponse = await api.get(endpoint, {
    params: {
      page: 1,
      limit: PAGE_LIMIT,
    },
  });

  const firstData = firstResponse.data?.data;
  const firstRecords = firstData?.[key] || [];
  const totalPages = firstData?.pagination?.totalPages || 1;

  if (totalPages <= 1) {
    return firstRecords;
  }

  const remainingRequests = Array.from(
    { length: totalPages - 1 },
    (_, index) =>
      api.get(endpoint, {
        params: {
          page: index + 2,
          limit: PAGE_LIMIT,
        },
      })
  );

  const remainingResponses = await Promise.all(remainingRequests);

  return [
    ...firstRecords,
    ...remainingResponses.flatMap(
      (response) => response.data?.data?.[key] || []
    ),
  ];
};

function PatientDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [labBookings, setLabBookings] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        profileResponse,
        appointmentsResponse,
        prescriptionsResponse,
        labs,
        patientOrders,
      ] = await Promise.all([
        api.get("/auth/me"),
        api.get("/appointments/my"),
        api.get("/prescriptions/my"),
        fetchAllPages("/lab/bookings/my", "bookings"),
        fetchAllPages("/orders/my", "orders"),
      ]);

      const profile = profileResponse.data?.data?.user;
      const appointmentRecords = appointmentsResponse.data?.data;
      const prescriptionRecords = prescriptionsResponse.data?.data;

      if (!profile || !Array.isArray(appointmentRecords) ||
          !Array.isArray(prescriptionRecords)) {
        throw new Error("The server returned an unexpected dashboard response.");
      }

      setUser(profile);
      setAppointments(appointmentRecords);
      setPrescriptions(prescriptionRecords);
      setLabBookings(labs);
      setOrders(patientOrders);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const now = new Date();

  const upcomingAppointments = useMemo(
    () =>
      appointments
        .filter((appointment) => {
          if (appointment.status !== "CONFIRMED") return false;

          const appointmentDateTime =
            getAppointmentDateTime(appointment);

          return appointmentDateTime && appointmentDateTime > now;
        })
        .sort(
          (a, b) =>
            getAppointmentDateTime(a) -
            getAppointmentDateTime(b)
        ),
    [appointments]
  );

  const latestAppointments = useMemo(
    () =>
      [...appointments]
        .sort(
          (a, b) =>
            new Date(b.appointmentDate) -
            new Date(a.appointmentDate)
        )
        .slice(0, 5),
    [appointments]
  );

  const nextAppointment = upcomingAppointments[0];

  const columns = [
    {
      key: "id",
      header: "Appointment ID",
      render: (_, row) => (
        <span className="font-medium text-heading">
          {row.id?.slice(0, 8) || "—"}
        </span>
      ),
    },
    {
      key: "doctor",
      header: "Doctor",
      render: (_, row) => row.doctor?.user?.name || "—",
    },
    {
      key: "department",
      header: "Specialization",
      render: (_, row) => row.doctor?.specialization || "—",
    },
    {
      key: "date",
      header: "Date",
      render: (_, row) => formatDate(row.appointmentDate),
    },
    {
      key: "time",
      header: "Time",
      render: (_, row) => formatTime(row.slotTime),
    },
    {
      key: "status",
      header: "Status",
      render: (_, row) => (
        <Badge variant={statusVariant[row.status] || "secondary"}>
          {row.status?.replaceAll("_", " ") || "—"}
        </Badge>
      ),
    },
  ];

  const quickActions = [
    {
      title: "Book Appointment",
      description: "Find a doctor and book a slot",
      icon: CalendarDays,
      path: "/patient/book-appointment",
    },
    {
      title: "View Prescriptions",
      description: "Check your prescribed medicines",
      icon: FileText,
      path: "/patient/prescriptions",
    },
    {
      title: "Lab Reports",
      description: "View your diagnostic reports",
      icon: FlaskConical,
      path: "/patient/lab-reports",
    },
    {
      title: "Order Medicines",
      description: "Browse pharmacy inventory",
      icon: ShoppingBag,
      path: "/patient/pharmacy",
    },
  ];

  if (loading) {
    return (
      <DashboardLayout
        user={user}
        role="PATIENT"
        title="My Dashboard"
        subtitle="Your personal healthcare overview"
      >
        <PageContainer>
          <div className="flex min-h-[50vh] items-center justify-center">
            <LoadingSpinner />
          </div>
        </PageContainer>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout
        user={user}
        role="PATIENT"
        title="My Dashboard"
        subtitle="Your personal healthcare overview"
      >
        <PageContainer>
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <p className="font-semibold text-red-700">
              Dashboard could not be loaded
            </p>

            <p className="mt-2 text-sm text-red-600">{error}</p>

            <Button
              className="mt-4"
              onClick={loadDashboard}
              leftIcon={RefreshCw}
            >
              Try Again
            </Button>
          </div>
        </PageContainer>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      user={user}
      role="PATIENT"
      title="My Dashboard"
      subtitle="Your personal healthcare overview"
    >
      <PageContainer>
        <PageHeader
          title={`Welcome back, ${user.name}!`}
          description="Here is your healthcare activity from MediCare."
          action={
            <Button
              onClick={() => navigate("/patient/book-appointment")}
            >
              Book Appointment
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Appointments"
            value={appointments.length}
            subtitle={`${upcomingAppointments.length} upcoming`}
            icon={CalendarDays}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />

          <StatCard
            title="Prescriptions"
            value={prescriptions.length}
            subtitle="Your prescription records"
            icon={FileText}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Lab Bookings"
            value={labBookings.length}
            subtitle={`${labBookings.filter(
              (item) => item.status === "REPORT_READY"
            ).length} reports ready`}
            icon={FlaskConical}
            iconColor="text-purple-600"
            iconBackground="bg-purple-50"
          />

          <StatCard
            title="Medicine Orders"
            value={orders.length}
            subtitle={`${orders.filter(
              (item) => item.status === "PENDING"
            ).length} pending`}
            icon={ShoppingBag}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <Card
              title="My Appointments"
              description="Your recent appointment activity"
              action={
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate("/patient/appointments")}
                >
                  View All
                </Button>
              }
            >
              {latestAppointments.length > 0 ? (
                <Table
                  columns={columns}
                  data={latestAppointments}
                  getRowKey={(row) => row.id}
                />
              ) : (
                <EmptyState
                  title="No appointments yet"
                  description="Your appointment records will appear here when you book an appointment."
                />
              )}
            </Card>
          </div>

          <Card title="Quick Actions" description="Manage your healthcare">
            <div className="space-y-3">
              {quickActions.map((item) => (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className="flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left transition hover:bg-surface"
                >
                  <div className="rounded-lg bg-primary-50 p-2 text-primary-600">
                    <item.icon size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-heading">
                      {item.title}
                    </p>

                    <p className="text-xs text-muted">
                      {item.description}
                    </p>
                  </div>

                  <ArrowRight size={16} className="text-muted" />
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card title="Upcoming Appointment">
            {nextAppointment ? (
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-primary-50 p-3 text-primary-600">
                  <CalendarDays size={26} />
                </div>

                <div className="flex-1">
                  <p className="font-semibold text-heading">
                    {nextAppointment.doctor?.user?.name || "—"}
                  </p>

                  <p className="text-sm text-muted">
                    {nextAppointment.doctor?.specialization || "—"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={15} />
                      {formatDate(nextAppointment.appointmentDate)}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock size={15} />
                      {formatTime(nextAppointment.slotTime)}
                    </span>
                  </div>

                  <div className="mt-3">
                    <Badge
                      variant={
                        statusVariant[nextAppointment.status] || "secondary"
                      }
                    >
                      {nextAppointment.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState
                title="No upcoming appointments"
                description="You do not have any confirmed upcoming appointments."
              />
            )}
          </Card>

          <Card title="My Account">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Activity size={25} />
              </div>

              <div>
                <p className="font-semibold text-heading">
                  {user.name}
                </p>

                <p className="text-sm text-muted">
                  {user.email}
                </p>

                <p className="mt-1 text-xs text-muted">
                  Account role: {user.role}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </PageContainer>
    </DashboardLayout>
  );
}

export default PatientDashboard;
