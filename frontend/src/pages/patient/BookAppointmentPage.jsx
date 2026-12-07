
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  Search,
  Stethoscope,
  RefreshCw,
} from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import LoadingSpinner from "../../components/ui/LoadingSpinner";
import EmptyState from "../../components/ui/EmptyState";

const PAGE_LIMIT = 50;

const getToday = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());
};

const formatTime = (time) => {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${String(minutes).padStart(2, "0")} ${suffix}`;
};

const formatFee = (fee) => {
  if (fee === null || fee === undefined) return "—";

  return Number(fee).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const fetchAllDoctors = async () => {
  const firstResponse = await api.get("/doctors", {
    params: {
      page: 1,
      limit: PAGE_LIMIT,
      sortBy: "name",
      sortOrder: "asc",
    },
  });

  const firstData = firstResponse.data?.data;
  const firstDoctors = firstData?.doctors || [];
  const totalPages = firstData?.pagination?.totalPages || 1;

  if (totalPages <= 1) {
    return firstDoctors;
  }

  const remainingRequests = Array.from(
    { length: totalPages - 1 },
    (_, index) =>
      api.get("/doctors", {
        params: {
          page: index + 2,
          limit: PAGE_LIMIT,
          sortBy: "name",
          sortOrder: "asc",
        },
      })
  );

  const remainingResponses = await Promise.all(remainingRequests);

  return [
    ...firstDoctors,
    ...remainingResponses.flatMap(
      (response) => response.data?.data?.doctors || []
    ),
  ];
};

function BookAppointmentPage() {
  const [user, setUser] = useState(null);
  const [doctors, setDoctors] = useState([]);

  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [date, setDate] = useState(getToday());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedTime, setSelectedTime] = useState("");
  const [reason, setReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);

  const [error, setError] = useState("");
  const [slotError, setSlotError] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const loadDoctors = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [profileResponse, doctorRecords] = await Promise.all([
        api.get("/auth/me"),
        fetchAllDoctors(),
      ]);

      const profile = profileResponse.data?.data?.user;

      if (!profile) {
        throw new Error("Unable to retrieve your account details.");
      }

      setUser(profile);
      setDoctors(doctorRecords);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load doctors. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const departments = useMemo(
    () =>
      [...new Set(
        doctors
          .map((doctor) => doctor.specialization)
          .filter(Boolean)
      )].sort(),
    [doctors]
  );

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const name = doctor.user?.name || "";
      const specialization = doctor.specialization || "";

      const matchesSearch =
        name.toLowerCase().includes(query) ||
        specialization.toLowerCase().includes(query);

      const matchesDepartment =
        !department || specialization === department;

      return matchesSearch && matchesDepartment;
    });
  }, [doctors, search, department]);

  const loadSlots = useCallback(async (doctorId, selectedDate) => {
    if (!doctorId || !selectedDate) return;

    try {
      setSlotsLoading(true);
      setSlotError("");
      setAvailableSlots([]);
      setSelectedTime("");

      const response = await api.get(
        `/doctors/${doctorId}/slots`,
        {
          params: {
            date: selectedDate,
          },
        }
      );

      setAvailableSlots(response.data?.data?.slots || []);
    } catch (err) {
      setSlotError(
        err.response?.data?.message ||
          "Unable to load available time slots."
      );
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedDoctor && date) {
      loadSlots(selectedDoctor.id, date);
    }
  }, [selectedDoctor, date, loadSlots]);

  const handleSelectDoctor = (doctor) => {
    setSelectedDoctor(doctor);
    setSelectedTime("");
    setAvailableSlots([]);
    setMessage("");
    setSlotError("");
    setDate(getToday());
  };

  const handleBooking = async (event) => {
    event.preventDefault();

    if (!selectedDoctor || !date || !selectedTime) {
      setMessageType("error");
      setMessage(
        "Please select a doctor, date and available time slot."
      );
      return;
    }

    try {
      setBooking(true);
      setMessage("");

      const response = await api.post("/appointments", {
        doctorId: selectedDoctor.id,
        appointmentDate: date,
        slotTime: selectedTime,
        reason: reason.trim() || undefined,
      });

      setMessageType("success");
      setMessage(
        response.data.message || "Appointment booked successfully."
      );

      setSelectedDoctor(null);
      setAvailableSlots([]);
      setSelectedTime("");
      setReason("");
      setDate(getToday());
    } catch (err) {
      setMessageType("error");
      setMessage(
        err.response?.data?.message ||
          "Appointment booking failed. Please try again."
      );

      if (selectedDoctor && date) {
        await loadSlots(selectedDoctor.id, date);
      }
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout
        user={user}
        role="PATIENT"
        title="Book Appointment"
        subtitle="Find a doctor and schedule your visit"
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
        title="Book Appointment"
        subtitle="Find a doctor and schedule your visit"
      >
        <PageContainer>
          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <p className="font-semibold text-red-700">
              Unable to load doctors
            </p>

            <p className="mt-2 text-sm text-red-600">{error}</p>

            <Button
              className="mt-4"
              onClick={loadDoctors}
              leftIcon={<RefreshCw size={16} />}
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
      title="Book Appointment"
      subtitle="Find a doctor and schedule your visit"
    >
      <PageContainer>
        <PageHeader
          title="Book an Appointment"
          description="Choose a doctor, select an available time and submit your booking."
        />

        {message && (
          <div
            className={`mb-5 rounded-xl border p-4 text-sm ${
              messageType === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        <Card>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Search Doctor"
              placeholder="Enter doctor's name or specialization..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              leftIcon={<Search size={17} />}
            />

            <Select
              label="Department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              placeholder="All Departments"
              options={departments.map((item) => ({
                label: item,
                value: item,
              }))}
            />
          </div>
        </Card>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredDoctors.map((doctor) => (
            <Card key={doctor.id}>
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-primary-50 p-3 text-primary-600">
                  <Stethoscope size={28} />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-heading">
                    {doctor.user?.name || "—"}
                  </h3>

                  <p className="text-sm text-muted">
                    {doctor.specialization || "—"}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge
                      variant={
                        doctor.isAvailable ? "success" : "danger"
                      }
                    >
                      {doctor.isAvailable ? "Available" : "Unavailable"}
                    </Badge>

                    {doctor.qualifications && (
                      <Badge variant="secondary">
                        {doctor.qualifications}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <div>
                  <p className="text-xs text-muted">
                    Consultation Fee
                  </p>

                  <p className="text-lg font-bold text-heading">
                    ₹{formatFee(doctor.consultationFee)}
                  </p>
                </div>

                <Button
                  disabled={!doctor.isAvailable}
                  onClick={() => handleSelectDoctor(doctor)}
                >
                  Select Doctor
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {filteredDoctors.length === 0 && (
          <div className="mt-6">
            <EmptyState
              title="No doctors found"
              description="No doctors match your current search or department filter."
            />
          </div>
        )}

        {selectedDoctor && (
          <div className="mt-6">
            <Card
              title={`Appointment with ${selectedDoctor.user?.name || "—"}`}
              description="Select your preferred date and an available consultation time."
            >
              <form onSubmit={handleBooking} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Input
                    label="Appointment Date"
                    type="date"
                    value={date}
                    min={getToday()}
                    onChange={(event) => setDate(event.target.value)}
                    required
                  />

                  <Input
                    label="Reason for Visit"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Briefly describe your concern"
                  />
                </div>

                <div>
                  <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-heading">
                    <Clock size={17} />
                    Available Time Slots
                  </p>

                  {slotsLoading ? (
                    <div className="flex items-center gap-2 py-4 text-sm text-muted">
                      <LoadingSpinner />
                      Loading available slots...
                    </div>
                  ) : slotError ? (
                    <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                      {slotError}
                    </div>
                  ) : availableSlots.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {availableSlots.map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => setSelectedTime(time)}
                          className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                            selectedTime === time
                              ? "border-primary-600 bg-primary-50 text-primary-700"
                              : "border-border text-heading hover:border-primary-400"
                          }`}
                        >
                          {formatTime(time)}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No available slots"
                      description="This doctor has no available appointments on the selected date. Try another date."
                    />
                  )}
                </div>

                {selectedTime && (
                  <div className="rounded-lg bg-primary-50 p-3 text-sm text-primary-700">
                    Selected appointment: <strong>{date}</strong> at{" "}
                    <strong>{formatTime(selectedTime)}</strong>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  <Button
                    type="submit"
                    loading={booking}
                    disabled={
                      booking ||
                      slotsLoading ||
                      !selectedTime ||
                      !availableSlots.includes(selectedTime)
                    }
                    leftIcon={<CalendarDays size={16} />}
                  >
                    Confirm Booking
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={booking}
                    onClick={() => {
                      setSelectedDoctor(null);
                      setSelectedTime("");
                      setAvailableSlots([]);
                      setSlotError("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </PageContainer>
    </DashboardLayout>
  );
}

export default BookAppointmentPage;
