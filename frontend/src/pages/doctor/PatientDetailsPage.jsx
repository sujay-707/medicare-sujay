
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Phone,
  Mail,
  CalendarDays,
  HeartPulse,
  Pill,
  FlaskConical,
  FileText,
  AlertTriangle,
  RefreshCw,
  MapPin,
  Clock,
} from "lucide-react";

import api from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "appointments", label: "Appointments" },
  { id: "prescriptions", label: "Prescriptions" },
  { id: "laboratory", label: "Laboratory" },
];

const displayValue = (value) => {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }
  return value;
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
};

const formatEnum = (value) => {
  if (!value) return "Not provided";
  return value.replaceAll("_", " ");
};

const formatBloodGroup = (value) => {
  const groups = {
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

  return groups[value] || "Unknown";
};

const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return "Not provided";

  const birthDate = new Date(dateOfBirth);
  if (Number.isNaN(birthDate.getTime())) return "Not provided";

  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();

  const monthDifference = today.getMonth() - birthDate.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age >= 0 ? `${age} years` : "Not provided";
};

const statusVariant = (status) => {
  switch (status) {
    case "COMPLETED":
    case "REPORT_READY":
    case "DELIVERED":
      return "success";
    case "CONFIRMED":
    case "BOOKED":
      return "info";
    case "CANCELLED":
    case "NO_SHOW":
      return "danger";
    case "SAMPLE_COLLECTED":
    case "PENDING":
      return "warning";
    default:
      return "secondary";
  }
};

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 wrap-break-word text-sm font-medium text-heading">
        {displayValue(value)}
      </p>
    </div>
  );
}

function EmptyHistory({ message }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center">
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}

function PatientDetailsPage() {
  const { id: patientId } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [patient, setPatient] = useState(null);
  const [statistics, setStatistics] = useState({
    totalAppointments: 0,
    totalPrescriptions: 0,
    totalLabBookings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatientDetails = useCallback(async () => {
    if (!patientId) {
      setError("Patient ID is missing from the URL.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/doctors/patients/${patientId}`
      );

      setPatient(response.data.data.patient);
      setStatistics(
        response.data.data.statistics || {
          totalAppointments: 0,
          totalPrescriptions: 0,
          totalLabBookings: 0,
        }
      );
    } catch (err) {
      console.error("Patient details error:", err);

      setPatient(null);
      setError(
        err.response?.data?.message ||
          "Unable to load patient details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchPatientDetails();
  }, [fetchPatientDetails]);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("medicare_user")) || {};
    } catch {
      return {};
    }
  })();

  const appointments = patient?.appointments || [];
  const prescriptions = patient?.prescriptions || [];
  const labBookings = patient?.labBookings || [];

  return (
    <DashboardLayout
      user={user}
      role="DOCTOR"
      title="Patient Details"
      subtitle="Patient clinical profile"
    >
      <PageContainer>
        <div className="mb-5">
          <Button
            variant="ghost"
            leftIcon={<ArrowLeft size={17} />}
            onClick={() => navigate("/doctor/patients")}
          >
            Back to Patients
          </Button>
        </div>

        <PageHeader
          title="Patient Details"
          description="Review patient information and clinical history."
          action={
            <Button
              variant="outline"
              leftIcon={<RefreshCw size={16} />}
              onClick={fetchPatientDetails}
              disabled={loading}
            >
              Refresh
            </Button>
          }
        />

        {loading ? (
          <Card className="mt-5">
            <div className="py-12 text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-primary-600"
              />
              <p className="mt-3 text-sm text-muted">
                Loading patient details...
              </p>
            </div>
          </Card>
        ) : error ? (
          <Card className="mt-5">
            <div className="py-10 text-center">
              <p className="font-medium text-red-600">{error}</p>
              <Button className="mt-4" onClick={fetchPatientDetails}>
                Try Again
              </Button>
            </div>
          </Card>
        ) : patient ? (
          <>
            <Card className="mt-5">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-700">
                    <UserRound size={32} />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-heading">
                      {displayValue(patient.user?.name)}
                    </h2>
                    <p className="mt-1 break-all text-xs text-muted">
                      {patient.id}
                    </p>
                    <div className="mt-2">
                      <Badge
                        variant={
                          patient.user?.isActive ? "success" : "secondary"
                        }
                      >
                        {patient.user?.isActive
                          ? "ACTIVE ACCOUNT"
                          : "INACTIVE ACCOUNT"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <DetailItem
                    label="Age"
                    value={calculateAge(patient.dateOfBirth)}
                  />
                  <DetailItem
                    label="Blood Group"
                    value={formatBloodGroup(patient.bloodGroup)}
                  />
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex items-start gap-3">
                  <Mail size={18} className="mt-1 shrink-0 text-primary-600" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted">Email</p>
                    <p className="break-all text-sm font-medium text-heading">
                      {displayValue(patient.user?.email)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={18} className="mt-1 shrink-0 text-primary-600" />
                  <div>
                    <p className="text-xs text-muted">Phone</p>
                    <p className="text-sm font-medium text-heading">
                      {displayValue(patient.user?.phone)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="mt-1 shrink-0 text-primary-600" />
                  <div>
                    <p className="text-xs text-muted">Date of Birth</p>
                    <p className="text-sm font-medium text-heading">
                      {formatDate(patient.dateOfBirth)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <UserRound size={18} className="mt-1 shrink-0 text-primary-600" />
                  <div>
                    <p className="text-xs text-muted">Gender</p>
                    <p className="text-sm font-medium text-heading">
                      {formatEnum(patient.gender)}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Card>
                <p className="text-sm text-muted">Appointments</p>
                <p className="mt-2 text-2xl font-bold text-heading">
                  {statistics.totalAppointments}
                </p>
              </Card>
              <Card>
                <p className="text-sm text-muted">Prescriptions</p>
                <p className="mt-2 text-2xl font-bold text-heading">
                  {statistics.totalPrescriptions}
                </p>
              </Card>
              <Card>
                <p className="text-sm text-muted">Lab Bookings</p>
                <p className="mt-2 text-2xl font-bold text-heading">
                  {statistics.totalLabBookings}
                </p>
              </Card>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card title="Medical Information">
                <div className="mt-4 grid grid-cols-2 gap-5">
                  <DetailItem label="Patient ID" value={patient.id} />
                  <DetailItem
                    label="Blood Group"
                    value={formatBloodGroup(patient.bloodGroup)}
                  />
                  <DetailItem
                    label="Age"
                    value={calculateAge(patient.dateOfBirth)}
                  />
                  <DetailItem
                    label="Gender"
                    value={formatEnum(patient.gender)}
                  />
                  <DetailItem
                    label="Registration Date"
                    value={formatDate(patient.createdAt)}
                  />
                  <DetailItem label="Address" value={patient.address} />
                </div>

                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-sm font-semibold text-heading">
                    Emergency Contact
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {displayValue(patient.emergencyContact)}
                  </p>
                </div>
              </Card>

              <div className="space-y-6">
                <Card
                  title="Medical Conditions"
                  description="Condition records are not available in the current database schema."
                >
                  <EmptyHistory message="No medical-condition records are available." />
                </Card>

                <Card
                  title="Known Allergies"
                  description="Allergy information from the patient profile."
                >
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    <AlertTriangle size={17} className="mt-0.5 shrink-0" />
                    <span>{displayValue(patient.allergies)}</span>
                  </div>
                </Card>
              </div>

              <Card
                title="Prescribed Medications"
                description="Medication items from this doctor's prescriptions."
                className="lg:col-span-2"
              >
                {prescriptions.length === 0 ? (
                  <EmptyHistory message="No prescriptions have been recorded for this patient." />
                ) : (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {prescriptions.flatMap((prescription) =>
                      (prescription.items || []).map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl border border-border p-4"
                        >
                          <div className="flex items-center gap-2">
                            <Pill size={18} className="text-primary-600" />
                            <p className="font-semibold text-heading">
                              {item.medicine?.name || "Medicine not available"}
                            </p>
                          </div>
                          <p className="mt-2 text-sm text-muted">
                            {displayValue(item.medicine?.strength)}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            Dose: {displayValue(item.dose)}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            Frequency: {displayValue(item.frequency)}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            Duration: {displayValue(item.duration)}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            Quantity: {displayValue(item.quantity)}
                          </p>
                          <p className="mt-2 text-xs text-muted">
                            Prescribed: {formatDate(prescription.createdAt)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </Card>
            </div>

            <div className="mt-6 flex gap-2 overflow-x-auto border-b border-border">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition ${
                    activeTab === tab.id
                      ? "border-primary-600 text-primary-700"
                      : "border-transparent text-muted hover:text-heading"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === "overview" && (
              <Card className="mt-6" title="Patient Overview">
                <p className="text-sm text-muted">
                  This overview contains information retrieved from the
                  patient's database profile. Missing fields are shown as
                  not provided.
                </p>
              </Card>
            )}

            {activeTab === "appointments" && (
              <Card
                className="mt-6"
                title="Appointment History"
                description="Appointments associated with this doctor."
              >
                <div className="mt-4 space-y-3">
                  {appointments.length === 0 ? (
                    <EmptyHistory message="No appointment history found." />
                  ) : (
                    appointments.map((appointment) => (
                      <div
                        key={appointment.id}
                        className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="font-semibold text-heading">
                            {displayValue(appointment.reason)}
                          </p>
                          <p className="mt-1 break-all text-xs text-muted">
                            {appointment.id}
                          </p>
                          <p className="mt-1 flex items-center gap-2 text-xs text-muted">
                            <CalendarDays size={14} />
                            {formatDate(appointment.appointmentDate)}
                          </p>
                          <p className="mt-1 flex items-center gap-2 text-xs text-muted">
                            <Clock size={14} />
                            {formatTime(appointment.slotTime)} –{" "}
                            {formatTime(appointment.endTime)}
                          </p>
                        </div>
                        <Badge variant={statusVariant(appointment.status)}>
                          {formatEnum(appointment.status)}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            )}

            {activeTab === "prescriptions" && (
              <Card
                className="mt-6"
                title="Prescription History"
                description="Prescriptions issued by this doctor."
              >
                <div className="mt-4 space-y-3">
                  {prescriptions.length === 0 ? (
                    <EmptyHistory message="No prescriptions have been recorded." />
                  ) : (
                    prescriptions.map((prescription) => (
                      <div
                        key={prescription.id}
                        className="rounded-xl border border-border p-4"
                      >
                        <div className="flex items-start gap-3">
                          <div className="rounded-lg bg-primary-50 p-2 text-primary-600">
                            <FileText size={19} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="break-all font-semibold text-heading">
                              Prescription #{prescription.id}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                              {formatDate(prescription.createdAt)}
                            </p>
                            <p className="mt-2 text-sm text-muted">
                              {displayValue(prescription.notes)}
                            </p>

                            <div className="mt-3 space-y-2">
                              {(prescription.items || []).map((item) => (
                                <div
                                  key={item.id}
                                  className="rounded-lg bg-surface p-3"
                                >
                                  <p className="text-sm font-medium text-heading">
                                    {item.medicine?.name || "Medicine not available"}
                                  </p>
                                  <p className="mt-1 text-xs text-muted">
                                    {displayValue(item.dose)} ·{" "}
                                    {displayValue(item.frequency)} ·{" "}
                                    {displayValue(item.duration)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            )}

            {activeTab === "laboratory" && (
              <Card
                className="mt-6"
                title="Laboratory History"
                description="Lab bookings associated with this doctor."
              >
                <div className="mt-4 space-y-3">
                  {labBookings.length === 0 ? (
                    <EmptyHistory message="No laboratory bookings have been recorded." />
                  ) : (
                    labBookings.map((lab) => (
                      <div
                        key={lab.id}
                        className="rounded-xl border border-border p-4"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                              <FlaskConical size={19} />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-heading">
                                {lab.labTest?.name || "Lab test not available"}
                              </p>
                              <p className="mt-1 break-all text-xs text-muted">
                                {lab.id}
                              </p>
                              <p className="mt-1 text-xs text-muted">
                                Booking date: {formatDate(lab.bookingDate)}
                              </p>
                            </div>
                          </div>

                          <Badge variant={statusVariant(lab.status)}>
                            {formatEnum(lab.status)}
                          </Badge>
                        </div>

                        {lab.report && (
                          <div className="mt-4 rounded-lg bg-surface p-3">
                            <p className="text-sm font-semibold text-heading">
                              Report
                            </p>
                            <p className="mt-2 text-sm text-muted">
                              {displayValue(lab.report.resultSummary)}
                            </p>
                            {lab.report.remarks && (
                              <p className="mt-1 text-sm text-muted">
                                Remarks: {lab.report.remarks}
                              </p>
                            )}
                            <p className="mt-2 text-xs text-muted">
                              Generated: {formatDate(lab.report.generatedAt)}
                            </p>
                            {lab.report.reportFileUrl && (
                              <a
                                href={lab.report.reportFileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-3 inline-block text-sm font-medium text-primary-600 hover:underline"
                              >
                                View Report
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </Card>
            )}
          </>
        ) : null}
      </PageContainer>
    </DashboardLayout>
  );
}

export default PatientDetailsPage;
