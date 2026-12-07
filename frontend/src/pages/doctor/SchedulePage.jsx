
import { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock,
  CalendarCheck,
  Coffee,
  Save,
  RotateCcw,
  CheckCircle,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import Input from "../../components/ui/Input";

const initialSchedule = [
  {
    day: "Monday",
    enabled: true,
    startTime: "09:00",
    endTime: "17:00",
    breakStart: "13:00",
    breakEnd: "14:00",
  },
  {
    day: "Tuesday",
    enabled: true,
    startTime: "09:00",
    endTime: "17:00",
    breakStart: "13:00",
    breakEnd: "14:00",
  },
  {
    day: "Wednesday",
    enabled: true,
    startTime: "09:00",
    endTime: "17:00",
    breakStart: "13:00",
    breakEnd: "14:00",
  },
  {
    day: "Thursday",
    enabled: true,
    startTime: "09:00",
    endTime: "17:00",
    breakStart: "13:00",
    breakEnd: "14:00",
  },
  {
    day: "Friday",
    enabled: true,
    startTime: "09:00",
    endTime: "17:00",
    breakStart: "13:00",
    breakEnd: "14:00",
  },
  {
    day: "Saturday",
    enabled: true,
    startTime: "09:00",
    endTime: "13:00",
    breakStart: "",
    breakEnd: "",
  },
  {
    day: "Sunday",
    enabled: false,
    startTime: "09:00",
    endTime: "13:00",
    breakStart: "",
    breakEnd: "",
  },
];

function SchedulePage() {
  const [schedule, setSchedule] = useState(initialSchedule);
  const [duration, setDuration] = useState("30");
  const [saved, setSaved] = useState(false);

  const activeDays = schedule.filter((day) => day.enabled).length;
  const offDays = schedule.length - activeDays;

  const totalHours = useMemo(() => {
    return schedule.reduce((total, day) => {
      if (!day.enabled) return total;

      const [startHour, startMinute] = day.startTime.split(":").map(Number);
      const [endHour, endMinute] = day.endTime.split(":").map(Number);

      let minutes =
        endHour * 60 + endMinute - (startHour * 60 + startMinute);

      if (day.breakStart && day.breakEnd) {
        const [breakStartHour, breakStartMinute] = day.breakStart
          .split(":")
          .map(Number);
        const [breakEndHour, breakEndMinute] = day.breakEnd
          .split(":")
          .map(Number);

        minutes -=
          breakEndHour * 60 +
          breakEndMinute -
          (breakStartHour * 60 + breakStartMinute);
      }

      return total + Math.max(0, minutes);
    }, 0);
  }, [schedule]);

  const totalHoursDisplay = (totalHours / 60).toFixed(1);

  const updateDay = (index, field, value) => {
    setSchedule((current) =>
      current.map((day, dayIndex) =>
        dayIndex === index ? { ...day, [field]: value } : day
      )
    );

    setSaved(false);
  };

  const toggleDay = (index) => {
    setSchedule((current) =>
      current.map((day, dayIndex) =>
        dayIndex === index
          ? { ...day, enabled: !day.enabled }
          : day
      )
    );

    setSaved(false);
  };

  const handleSave = (event) => {
    event.preventDefault();

    // Frontend demonstration only.
    setSaved(true);
  };

  const handleReset = () => {
    setSchedule(initialSchedule);
    setDuration("30");
    setSaved(false);
  };

  return (
    <DashboardLayout
      user={{ name: "Dr. Anil Rao", role: "DOCTOR" }}
      role="DOCTOR"
      title="My Schedule"
      subtitle="Manage your weekly availability"
    >
      <PageContainer>
        <PageHeader
          title="Schedule & Availability"
          description="Configure your consultation hours and weekly availability."
          action={
            <Button
              variant="outline"
              leftIcon={<RotateCcw size={16} />}
              onClick={handleReset}
            >
              Reset
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Working Days"
            value={activeDays}
            subtitle="Days available per week"
            icon={CalendarCheck}
            iconColor="text-green-600"
            iconBackground="bg-green-50"
          />

          <StatCard
            title="Days Off"
            value={offDays}
            subtitle="Unavailable days"
            icon={CalendarDays}
            iconColor="text-amber-600"
            iconBackground="bg-amber-50"
          />

          <StatCard
            title="Weekly Hours"
            value={`${totalHoursDisplay} hrs`}
            subtitle="Estimated consultation hours"
            icon={Clock}
            iconColor="text-primary-600"
            iconBackground="bg-primary-50"
          />

          <StatCard
            title="Consultation Duration"
            value={`${duration} min`}
            subtitle="Per appointment"
            icon={Coffee}
            iconColor="text-purple-600"
            iconBackground="bg-purple-50"
          />
        </div>

        <form onSubmit={handleSave}>
          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <Card
                title="Weekly Availability"
                description="Enable the days you are available for consultations."
              >
                <div className="mt-4 space-y-4">
                  {schedule.map((day, index) => (
                    <div
                      key={day.day}
                      className={`rounded-xl border p-4 transition ${
                        day.enabled
                          ? "border-border bg-white"
                          : "border-border bg-surface"
                      }`}
                    >
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={day.enabled}
                              onChange={() => toggleDay(index)}
                              className="h-4 w-4 accent-primary-600"
                              aria-label={`Enable ${day.day}`}
                            />

                            <span className="font-semibold text-heading">
                              {day.day}
                            </span>
                          </div>

                          <Badge
                            variant={day.enabled ? "success" : "secondary"}
                          >
                            {day.enabled ? "Available" : "Day Off"}
                          </Badge>
                        </div>

                        {day.enabled && (
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <Input
                              label="Start Time"
                              type="time"
                              value={day.startTime}
                              onChange={(event) =>
                                updateDay(
                                  index,
                                  "startTime",
                                  event.target.value
                                )
                              }
                              required
                            />

                            <Input
                              label="End Time"
                              type="time"
                              value={day.endTime}
                              onChange={(event) =>
                                updateDay(
                                  index,
                                  "endTime",
                                  event.target.value
                                )
                              }
                              required
                            />

                            <Input
                              label="Break Start"
                              type="time"
                              value={day.breakStart}
                              onChange={(event) =>
                                updateDay(
                                  index,
                                  "breakStart",
                                  event.target.value
                                )
                              }
                            />

                            <Input
                              label="Break End"
                              type="time"
                              value={day.breakEnd}
                              onChange={(event) =>
                                updateDay(
                                  index,
                                  "breakEnd",
                                  event.target.value
                                )
                              }
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="space-y-6">
              <Card
                title="Consultation Settings"
                description="Configure your appointment preferences."
              >
                <div className="mt-4 space-y-5">
                  <Select
                    label="Appointment Duration"
                    value={duration}
                    onChange={(event) => {
                      setDuration(event.target.value);
                      setSaved(false);
                    }}
                    options={[
                      { label: "15 Minutes", value: "15" },
                      { label: "20 Minutes", value: "20" },
                      { label: "30 Minutes", value: "30" },
                      { label: "45 Minutes", value: "45" },
                      { label: "60 Minutes", value: "60" },
                    ]}
                  />

                  <div className="rounded-xl bg-primary-50 p-4">
                    <div className="flex items-center gap-2 text-primary-700">
                      <Clock size={18} />
                      <p className="text-sm font-semibold">
                        Availability Summary
                      </p>
                    </div>

                    <div className="mt-3 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted">Working Days</span>
                        <span className="font-semibold text-heading">
                          {activeDays} days
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-muted">Weekly Hours</span>
                        <span className="font-semibold text-heading">
                          {totalHoursDisplay} hrs
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-muted">Slot Duration</span>
                        <span className="font-semibold text-heading">
                          {duration} minutes
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border p-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle
                        size={18}
                        className="text-green-600"
                      />
                      <p className="text-sm font-semibold text-heading">
                        Schedule Guidelines
                      </p>
                    </div>

                    <ul className="mt-3 space-y-2 text-xs text-muted">
                      <li>• Configure valid start and end times.</li>
                      <li>• Ensure break times fall within working hours.</li>
                      <li>• Disabled days are treated as days off.</li>
                      <li>• Avoid overlapping consultation slots.</li>
                    </ul>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="flex flex-col gap-3">
                  {saved && (
                    <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                      <CheckCircle size={17} />
                      Schedule saved locally.
                    </div>
                  )}

                  <Button
                    type="submit"
                    block
                    leftIcon={<Save size={17} />}
                  >
                    Save Schedule
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    block
                    leftIcon={<RotateCcw size={16} />}
                    onClick={handleReset}
                  >
                    Reset Schedule
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </form>

        <div className="mt-6 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-start gap-3">
            <CalendarDays
              size={20}
              className="mt-0.5 shrink-0 text-primary-600"
            />
            <div>
              <p className="font-semibold text-heading">
                Schedule management
              </p>
              <p className="mt-1 text-sm text-muted">
                Schedule changes are currently stored only in frontend state.
                During backend integration, we will persist availability and
                use it to generate appointment slots while preventing
                double-booking.
              </p>
            </div>
          </div>
        </div>
      </PageContainer>
    </DashboardLayout>
  );
}

export default SchedulePage;
