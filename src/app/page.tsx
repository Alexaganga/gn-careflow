"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  Clock3,
  ClipboardList,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  Users,
  X,
} from "lucide-react";

type Page =
  | "Dashboard"
  | "Patients"
  | "Registration"
  | "Appointments"
  | "Visits & Queues"
  | "Analytics"
  | "Settings"
  | "Security";

type Patient = {
  id: string;
  hospitalNumber: string;
  fullName: string;
  phone: string;
  department: string;
  createdAt: string;
};

type Appointment = {
  id: string;
  patientName: string;
  department: string;
  date: string;
  time: string;
  status: string;
};

const departments = [
  "General Outpatient",
  "Paediatrics",
  "Dental",
  "Radiology",
  "Laboratory",
];

const navigation: { label: Page; icon: LucideIcon }[] = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Patients", icon: Users },
  { label: "Registration", icon: UserPlus },
  { label: "Appointments", icon: CalendarDays },
  { label: "Visits & Queues", icon: ClipboardList },
  { label: "Analytics", icon: ChartNoAxesCombined },
];

const initialQueueCounts: Record<string, number> = {
  "General Outpatient": 0,
  Paediatrics: 0,
  Dental: 0,
  Radiology: 0,
  Laboratory: 0,
};

export default function Home() {
  const [activePage, setActivePage] = useState<Page>("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [modal, setModal] = useState<"patient" | "appointment" | null>(null);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [queueCounts, setQueueCounts] =
    useState<Record<string, number>>(initialQueueCounts);

  const [notifications, setNotifications] = useState<string[]>([
    "GN CareFlow demo environment is ready.",
  ]);

  const [message, setMessage] = useState("");

  const totalWaiting = Object.values(queueCounts).reduce(
    (total, count) => total + count,
    0
  );

  const filteredPatients = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    if (!query) return patients;

    return patients.filter(
      (patient) =>
        patient.fullName.toLowerCase().includes(query) ||
        patient.hospitalNumber.toLowerCase().includes(query) ||
        patient.phone.includes(query)
    );
  }, [patients, searchTerm]);

  function navigate(page: Page) {
    setActivePage(page);
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setMessage("");
  }

  function showMessage(text: string) {
    setMessage(text);
  }

  function registerPatient(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    const fullName = String(form.get("fullName") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const department = String(form.get("department") || "");

    if (!fullName || !phone || !department) {
      showMessage("Please complete all required fields.");
      return;
    }

    const patient: Patient = {
      id: crypto.randomUUID(),
      hospitalNumber: `GN-${Date.now().toString().slice(-7)}`,
      fullName,
      phone,
      department,
      createdAt: new Date().toLocaleString(),
    };

    setPatients((previous) => [patient, ...previous]);

    setQueueCounts((previous) => ({
      ...previous,
      [department]: (previous[department] || 0) + 1,
    }));

    setNotifications((previous) => [
      `New patient registered: ${fullName}`,
      ...previous,
    ]);

    setModal(null);
    setActivePage("Patients");
    setMessage("Patient registered successfully in this demo session.");
  }

  function createAppointment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    const patientName = String(form.get("patientName") || "").trim();
    const department = String(form.get("department") || "");
    const date = String(form.get("date") || "");
    const time = String(form.get("time") || "");

    if (!patientName || !department || !date || !time) {
      showMessage("Please complete all appointment fields.");
      return;
    }

    const appointment: Appointment = {
      id: crypto.randomUUID(),
      patientName,
      department,
      date,
      time,
      status: "Requested",
    };

    setAppointments((previous) => [appointment, ...previous]);

    setNotifications((previous) => [
      `New appointment request for ${patientName}`,
      ...previous,
    ]);

    setModal(null);
    setActivePage("Appointments");
    setMessage("Appointment added to the demo schedule.");
  }

  function callNext(department: string) {
    if ((queueCounts[department] || 0) === 0) {
      showMessage(`There are no waiting patients in ${department}.`);
      return;
    }

    setQueueCounts((previous) => ({
      ...previous,
      [department]: Math.max(0, (previous[department] || 0) - 1),
    }));

    setNotifications((previous) => [
      `Next patient called for ${department}.`,
      ...previous,
    ]);

    showMessage(`Next patient called for ${department}.`);
  }

  function updateAppointmentStatus(id: string, status: string) {
    setAppointments((previous) =>
      previous.map((appointment) =>
        appointment.id === id ? { ...appointment, status } : appointment
      )
    );

    showMessage(`Appointment status updated to ${status}.`);
  }

  function clearNotifications() {
    setNotifications([]);
    setNotificationsOpen(false);
  }

  const pageTitle: Record<Page, string> = {
    Dashboard: "Hospital Dashboard",
    Patients: "Patient Records",
    Registration: "Patient Registration",
    Appointments: "Appointments",
    "Visits & Queues": "Visits & Queues",
    Analytics: "Hospital Analytics",
    Settings: "System Settings",
    Security: "Security & Access",
  };

  return (
    <main className="min-h-screen bg-[#f4f7fb] text-slate-900">
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <button
          aria-label="Close navigation overlay"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col border-r border-slate-200 bg-white p-6 transition-transform duration-200 lg:w-64 lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-700 p-3 text-white">
              <HeartPulse size={24} />
            </div>
            <div>
              <h1 className="font-bold tracking-tight">GN CareFlow</h1>
              <p className="text-xs text-slate-500">Hospital Operations</p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => navigate(label)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                activePage === label
                  ? "bg-blue-700 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-2 border-t border-slate-200 pt-5">
          <button
            onClick={() => navigate("Settings")}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm ${
              activePage === "Settings"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Settings size={18} />
            Settings
          </button>

          <button
            onClick={() => navigate("Security")}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm ${
              activePage === "Security"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <ShieldCheck size={18} />
            Security
          </button>

          <div className="mt-4 rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-700">
              Development Environment
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Demo data only. Not connected to live hospital records.
            </p>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <section className="min-h-screen lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="font-bold">{pageTitle[activePage]}</h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Patient registration and hospital operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {searchOpen && (
              <input
                autoFocus
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setActivePage("Patients");
                }}
                placeholder="Search patients..."
                className="w-36 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500 sm:w-56"
              />
            )}

            <button
              onClick={() => {
                setSearchOpen((previous) => !previous);
                setSearchTerm("");
              }}
              aria-label="Search patients"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <Search size={20} />
            </button>

            <div className="relative">
              <button
                onClick={() => setNotificationsOpen((previous) => !previous)}
                aria-label="Notifications"
                className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold">Notifications</h3>
                    <button
                      onClick={clearNotifications}
                      className="text-xs text-blue-700 hover:underline"
                    >
                      Clear all
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No new notifications.
                    </p>
                  ) : (
                    <div className="max-h-64 space-y-3 overflow-y-auto">
                      {notifications.map((notification, index) => (
                        <div
                          key={`${notification}-${index}`}
                          className="border-b border-slate-100 pb-3 text-sm text-slate-600 last:border-0"
                        >
                          {notification}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="hidden border-l border-slate-200 pl-4 sm:block">
              <p className="text-sm font-semibold">System Administrator</p>
              <p className="text-xs text-slate-500">Demo interface</p>
            </div>
          </div>
        </header>

        <div className="space-y-7 p-4 md:p-8">
          {message && (
            <div
              role="status"
              className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800"
            >
              <span>{message}</span>
              <button
                onClick={() => setMessage("")}
                aria-label="Dismiss message"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {/* Dashboard */}
          {activePage === "Dashboard" && (
            <>
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <p className="mb-1 text-sm text-slate-500">
                    Overview / Dashboard
                  </p>
                  <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                    Welcome to CareFlow
                  </h1>
                  <p className="mt-2 text-sm text-slate-500">
                    Monitor patient registration and hospital flow.
                  </p>
                </div>

                <button
                  onClick={() => setModal("patient")}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  <UserPlus size={18} />
                  Register Patient
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    title: "Registered Today",
                    value: patients.length,
                    icon: Users,
                    description: "Demo session registrations",
                  },
                  {
                    title: "New Patients",
                    value: patients.length,
                    icon: UserPlus,
                    description: "New demo profiles",
                  },
                  {
                    title: "Waiting Patients",
                    value: totalWaiting,
                    icon: Clock3,
                    description: "Across all departments",
                  },
                  {
                    title: "Appointments",
                    value: appointments.length,
                    icon: CalendarDays,
                    description: "Demo appointment records",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-500">
                        {item.title}
                      </p>
                      <item.icon className="text-blue-700" size={22} />
                    </div>
                    <h3 className="mt-5 text-3xl font-bold">{item.value}</h3>
                    <p className="mt-2 text-xs text-slate-400">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold">Registration Overview</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Patient activity in this demo session
                      </p>
                    </div>
                    <Activity className="text-blue-700" />
                  </div>

                  <div className="flex min-h-52 items-center justify-center rounded-xl bg-slate-50 p-6 text-center">
                    <div>
                      <ChartNoAxesCombined
                        className="mx-auto mb-3 text-slate-400"
                        size={35}
                      />
                      <p className="text-sm font-medium text-slate-600">
                        {patients.length} patient registration(s)
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Connect the analytics API to display historical reports.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h3 className="font-bold">Department Queues</h3>
                  <p className="mb-5 mt-1 text-xs text-slate-500">
                    Current demo queue counts
                  </p>

                  <div className="space-y-4">
                    {departments.map((department) => (
                      <div
                        key={department}
                        className="flex items-center justify-between border-b border-slate-100 pb-3"
                      >
                        <div className="flex items-center gap-3">
                          <Stethoscope size={18} className="text-blue-700" />
                          <span className="text-sm">{department}</span>
                        </div>
                        <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs">
                          {queueCounts[department] || 0}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => navigate("Visits & Queues")}
                    className="mt-5 flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline"
                  >
                    Manage queues <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold">Recent Patient Registrations</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Latest demo patient records
                    </p>
                  </div>
                  <button
                    onClick={() => navigate("Patients")}
                    className="text-sm font-semibold text-blue-700 hover:underline"
                  >
                    View all
                  </button>
                </div>

                {patients.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="No patient records available"
                    description="Register a demo patient to see records here."
                  />
                ) : (
                  <PatientTable patients={patients.slice(0, 5)} />
                )}
              </div>
            </>
          )}

          {/* Patients */}
          {activePage === "Patients" && (
            <section className="space-y-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold">Patient Records</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Search and view registered demo patients.
                  </p>
                </div>

                <button
                  onClick={() => setModal("patient")}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  <Plus size={18} /> Add Patient
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2">
                  <Search size={18} className="text-slate-400" />
                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search by name, hospital number or phone..."
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>

                {filteredPatients.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="No matching patients"
                    description="Try another search or register a new demo patient."
                  />
                ) : (
                  <PatientTable patients={filteredPatients} />
                )}
              </div>
            </section>
          )}

          {/* Registration */}
          {activePage === "Registration" && (
            <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
              <div className="mb-6">
                <h1 className="text-2xl font-bold">Register a Patient</h1>
                <p className="mt-2 text-sm text-slate-500">
                  Create a new patient profile in the demo environment.
                </p>
              </div>

              <PatientForm onSubmit={registerPatient} />
            </section>
          )}

          {/* Appointments */}
          {activePage === "Appointments" && (
            <section className="space-y-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold">Appointments</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    View and manage demo appointment requests.
                  </p>
                </div>

                <button
                  onClick={() => setModal("appointment")}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  <Plus size={18} /> New Appointment
                </button>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {appointments.length === 0 ? (
                  <div className="p-5">
                    <EmptyState
                      icon={CalendarDays}
                      title="No appointments yet"
                      description="Create an appointment to see it listed here."
                    />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="px-5 py-4">Patient</th>
                          <th className="px-5 py-4">Department</th>
                          <th className="px-5 py-4">Date</th>
                          <th className="px-5 py-4">Time</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map((appointment) => (
                          <tr
                            key={appointment.id}
                            className="border-t border-slate-100"
                          >
                            <td className="px-5 py-4 font-medium">
                              {appointment.patientName}
                            </td>
                            <td className="px-5 py-4">
                              {appointment.department}
                            </td>
                            <td className="px-5 py-4">{appointment.date}</td>
                            <td className="px-5 py-4">{appointment.time}</td>
                            <td className="px-5 py-4">
                              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                                {appointment.status}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <select
                                value={appointment.status}
                                onChange={(event) =>
                                  updateAppointmentStatus(
                                    appointment.id,
                                    event.target.value
                                  )
                                }
                                className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                              >
                                <option>Requested</option>
                                <option>Confirmed</option>
                                <option>Cancelled</option>
                                <option>Completed</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Queues */}
          {activePage === "Visits & Queues" && (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-bold">Visits & Queues</h1>
                <p className="mt-1 text-sm text-slate-500">
                  Monitor waiting counts by department.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {departments.map((department) => (
                  <div
                    key={department}
                    className="rounded-2xl border border-slate-200 bg-white p-6"
                  >
                    <div className="flex items-center justify-between">
                      <Stethoscope className="text-blue-700" size={22} />
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {queueCounts[department] || 0} waiting
                      </span>
                    </div>

                    <h3 className="mt-5 font-bold">{department}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Demo waiting queue
                    </p>

                    <button
                      onClick={() => callNext(department)}
                      disabled={(queueCounts[department] || 0) === 0}
                      className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      Call Next Patient
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Analytics */}
          {activePage === "Analytics" && (
            <section className="space-y-5">
              <div>
                <h1 className="text-2xl font-bold">Hospital Analytics</h1>
                <p className="mt-1 text-sm text-slate-500">
                  Basic statistics calculated from this demo session.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <MetricCard
                  title="Total Patients"
                  value={patients.length}
                  icon={Users}
                />
                <MetricCard
                  title="Appointments"
                  value={appointments.length}
                  icon={CalendarDays}
                />
                <MetricCard
                  title="Waiting Queue"
                  value={totalWaiting}
                  icon={Clock3}
                />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="mb-5 font-bold">Department Workload</h3>

                <div className="space-y-5">
                  {departments.map((department) => {
                    const count = queueCounts[department] || 0;
                    const percentage =
                      totalWaiting > 0 ? (count / totalWaiting) * 100 : 0;

                    return (
                      <div key={department}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span>{department}</span>
                          <span className="font-semibold">{count}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-700"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Settings */}
          {activePage === "Settings" && (
            <section className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6">
              <h1 className="text-2xl font-bold">System Settings</h1>
              <p className="mt-2 text-sm text-slate-500">
                Configuration options for the GN CareFlow prototype.
              </p>

              <div className="mt-6 space-y-4">
                <SettingRow
                  title="Application"
                  description="GN CareFlow"
                />
                <SettingRow
                  title="Environment"
                  description="Development / Demo"
                />
                <SettingRow
                  title="Database connection"
                  description="Not yet connected to live application data"
                />
                <SettingRow
                  title="API connection"
                  description="NestJS API integration pending"
                />
              </div>
            </section>
          )}

          {/* Security */}
          {activePage === "Security" && (
            <section className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <ShieldCheck className="text-blue-700" size={28} />
                <div>
                  <h1 className="text-2xl font-bold">Security & Access</h1>
                  <p className="text-sm text-slate-500">
                    Security configuration status.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <SettingRow
                  title="Authentication"
                  description="Login and session management still need implementation."
                />
                <SettingRow
                  title="Role-based access"
                  description="Admin, receptionist, records officer, nurse, doctor and manager roles are planned."
                />
                <SettingRow
                  title="Audit logging"
                  description="Backend audit logging needs to be implemented and tested."
                />
                <SettingRow
                  title="Data protection"
                  description="Use synthetic data during development. Complete the required privacy and security assessment before handling real patient information."
                />
              </div>
            </section>
          )}

          <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
            <span>GN CareFlow · Development Environment</span>
            <span>Prototype · Demo data only</span>
          </footer>
        </div>
      </section>

      {/* Patient registration modal */}
      {modal === "patient" && (
        <Modal
          title="Register New Patient"
          onClose={() => setModal(null)}
        >
          <PatientForm onSubmit={registerPatient} />
        </Modal>
      )}

      {/* Appointment modal */}
      {modal === "appointment" && (
        <Modal
          title="Create Appointment"
          onClose={() => setModal(null)}
        >
          <form onSubmit={createAppointment} className="space-y-4">
            <FormField label="Patient Name">
              <input
                name="patientName"
                required
                placeholder="Enter patient name"
                className="form-input"
              />
            </FormField>

            <FormField label="Department">
              <select name="department" required className="form-input">
                <option value="">Select department</option>
                {departments.map((department) => (
                  <option key={department}>{department}</option>
                ))}
              </select>
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Appointment Date">
                <input
                  type="date"
                  name="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  className="form-input"
                />
              </FormField>

              <FormField label="Appointment Time">
                <input
                  type="time"
                  name="time"
                  required
                  className="form-input"
                />
              </FormField>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Save Appointment
            </button>
          </form>
        </Modal>
      )}
    </main>
  );
}

/* Reusable patient form */
function PatientForm({
  onSubmit,
}: {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <FormField label="Patient Full Name">
        <input
          name="fullName"
          required
          placeholder="Enter patient's full name"
          className="form-input"
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Phone Number">
          <input
            name="phone"
            type="tel"
            required
            placeholder="Enter phone number"
            className="form-input"
          />
        </FormField>

        <FormField label="Department">
          <select name="department" required className="form-input">
            <option value="">Select department</option>
            {departments.map((department) => (
              <option key={department}>{department}</option>
            ))}
          </select>
        </FormField>
      </div>

      <button
        type="submit"
        className="w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
      >
        Register Patient
      </button>

      <p className="text-xs text-slate-400">
        Demo form only. Records are kept in temporary browser memory and are
        not saved to the hospital database.
      </p>
    </form>
  );
}

/* Reusable form field */
function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

/* Reusable modal */
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* Empty state */
function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl bg-slate-50 p-10 text-center">
      <Icon className="mx-auto mb-3 text-slate-400" size={34} />
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>
  );
}

/* Patient table */
function PatientTable({ patients }: { patients: Patient[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Hospital Number</th>
            <th className="px-4 py-3">Patient Name</th>
            <th className="px-4 py-3">Phone</th>
            <th className="px-4 py-3">Department</th>
            <th className="px-4 py-3">Registered</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => (
            <tr key={patient.id} className="border-t border-slate-100">
              <td className="px-4 py-4 font-semibold text-blue-700">
                {patient.hospitalNumber}
              </td>
              <td className="px-4 py-4 font-medium">{patient.fullName}</td>
              <td className="px-4 py-4">{patient.phone}</td>
              <td className="px-4 py-4">{patient.department}</td>
              <td className="px-4 py-4 text-xs text-slate-500">
                {patient.createdAt}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* Analytics metric */
function MetricCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: number;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <Icon size={21} className="text-blue-700" />
      </div>
      <p className="mt-4 text-3xl font-bold">{value}</p>
    </div>
  );
}

/* Settings row */
function SettingRow({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row">
      <span className="text-sm font-semibold">{title}</span>
      <span className="max-w-md text-sm text-slate-500 sm:text-right">
        {description}
      </span>
    </div>
  );
}