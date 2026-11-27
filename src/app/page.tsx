"use client";

import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Users,
  UserPlus,
  Stethoscope,
  ChartNoAxesCombined,
  Search,
  Bell,
  ShieldCheck,
  Settings,
  LayoutDashboard,
  ClipboardList,
  LogOut,
  HeartPulse,
  Menu,
} from "lucide-react";

const stats = [
  { title: "Registered Today", value: "0", icon: Users, change: "Live registration data" },
  { title: "New Patients", value: "0", icon: UserPlus, change: "Today's new profiles" },
  { title: "Waiting Patients", value: "0", icon: Clock3, change: "Across all departments" },
  { title: "Appointments", value: "0", icon: CalendarDays, change: "Today's appointments" },
];

const departments = [
  "General Outpatient",
  "Paediatrics",
  "Dental",
  "Radiology",
  "Laboratory",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f4f7fb] text-slate-900">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white p-6 lg:flex">
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-blue-700 p-3 text-white">
            <HeartPulse size={24}/>
          </div>
          <div>
            <h1 className="font-bold tracking-tight">GN CareFlow</h1>
            <p className="text-xs text-slate-500">Hospital Operations</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          {[
            [LayoutDashboard, "Dashboard"],
            [Users, "Patients"],
            [UserPlus, "Registration"],
            [CalendarDays, "Appointments"],
            [ClipboardList, "Visits & Queues"],
            [ChartNoAxesCombined, "Analytics"],
          ].map(([Icon, label]: any) => (
            <a
              key={label}
              href="#"
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                label === "Dashboard"
                  ? "bg-blue-700 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={19}/>
              {label}
            </a>
          ))}
        </nav>

        <div className="mt-auto space-y-3 border-t border-slate-200 pt-5">
          <a href="#" className="flex items-center gap-3 text-sm text-slate-600">
            <Settings size={18}/> Settings
          </a>
          <a href="#" className="flex items-center gap-3 text-sm text-slate-600">
            <ShieldCheck size={18}/> Security
          </a>
        </div>
      </aside>

      <section className="lg:ml-64">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-5 md:px-9">
          <div className="flex items-center gap-3">
            <Menu className="lg:hidden"/>
            <div>
              <h2 className="text-lg font-bold">Hospital Dashboard</h2>
              <p className="text-xs text-slate-500">Patient registration and operations</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button aria-label="Search" className="text-slate-500"><Search/></button>
            <button aria-label="Notifications" className="text-slate-500"><Bell/></button>
            <div className="hidden border-l pl-4 sm:block">
              <p className="text-sm font-semibold">System Administrator</p>
              <p className="text-xs text-slate-500">Demo interface</p>
            </div>
          </div>
        </header>

        <div className="space-y-8 p-5 md:p-9">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="mb-1 text-sm text-slate-500">Overview / Dashboard</p>
              <h1 className="text-3xl font-bold tracking-tight">Welcome to CareFlow</h1>
              <p className="mt-2 text-sm text-slate-500">
                Monitor patient registration and hospital flow.
              </p>
            </div>

            <button className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">
              <UserPlus size={18}/> Register Patient
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">{item.title}</p>
                  <item.icon className="text-blue-700" size={22}/>
                </div>
                <h3 className="mt-5 text-3xl font-bold">{item.value}</h3>
                <p className="mt-2 text-xs text-slate-400">{item.change}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="font-bold">Registration Overview</h3>
                  <p className="mt-1 text-xs text-slate-500">Daily patient activity</p>
                </div>
                <Activity className="text-blue-700"/>
              </div>

              <div className="flex h-52 items-center justify-center rounded-xl bg-slate-50 text-center">
                <div>
                  <ChartNoAxesCombined className="mx-auto mb-3 text-slate-400" size={35}/>
                  <p className="text-sm font-medium text-slate-600">Analytics will appear here</p>
                  <p className="mt-1 text-xs text-slate-400">Connect the API and database to populate reports.</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-bold">Department Queues</h3>
              <p className="mb-5 mt-1 text-xs text-slate-500">Queue monitoring</p>

              <div className="space-y-4">
                {departments.map((department) => (
                  <div key={department} className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <Stethoscope size={18} className="text-blue-700"/>
                      <span className="text-sm">{department}</span>
                    </div>
                    <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs">0</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold">Recent Patient Registrations</h3>
                <p className="mt-1 text-xs text-slate-500">Patient intake activity</p>
              </div>
              <ArrowUpRight className="text-blue-700"/>
            </div>

            <div className="rounded-xl bg-slate-50 p-10 text-center">
              <Users className="mx-auto mb-3 text-slate-400" size={32}/>
              <p className="text-sm font-medium">No patient records available</p>
              <p className="mt-1 text-xs text-slate-400">
                This demo dashboard does not contain real patient information.
              </p>
            </div>
          </div>

          <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
            <span>GN CareFlow · Development Environment</span>
            <span>Secure healthcare workflow prototype</span>
          </footer>
        </div>
      </section>
    </main>
  );
}
