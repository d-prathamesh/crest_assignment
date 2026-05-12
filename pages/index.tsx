import { useState, useEffect } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { patientService, Patient } from "../services/api";
import {
  Plus, User, Users, Loader2, ArrowRight,
  ShieldCheck, Edit2, X, Mail, CheckCircle2, Trash2
} from "lucide-react";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export default function Home() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [formData, setFormData] = useState<Patient>({ name: "", age: 0, gender: "Male", email: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => { fetchPatients(); }, []);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const data = await patientService.getPatients();
      setPatients(data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch patients:", err);
      setError("Could not connect to the API. Make sure the backend is running.");
      setPatients([
        { id: 1, name: "John Doe", age: 30, gender: "Male", email: "john.doe@example.com", createdAt: new Date().toISOString() },
        { id: 2, name: "Jane Smith", age: 25, gender: "Female", email: "jane.smith@example.com", createdAt: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingPatient(null);
    setFormData({ name: "", age: 0, gender: "Male", email: "" });
    setShowModal(true);
  };

  const handleOpenEditModal = (patient: Patient) => {
    setEditingPatient(patient);
    setFormData({ ...patient });
    setShowModal(true);
  };

  const handleDeletePatient = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to remove ${name}? This action cannot be undone.`)) return;

    try {
      await patientService.deletePatient(id);
      setPatients(patients.filter(p => p.id !== id));
      showToast(`Patient "${name}" has been removed.`);
    } catch (err) {
      console.error("Failed to delete patient:", err);
      showToast("Failed to delete patient. Check console for details.", "error");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || formData.age <= 0) return;
    try {
      setIsSubmitting(true);
      if (editingPatient && editingPatient.id) {
        const updated = await patientService.updatePatient(editingPatient.id, formData);
        setPatients(patients.map(p => p.id === editingPatient.id ? updated : p));
        showToast(`Patient "${updated.name}" updated successfully.`);
      } else {
        const created = await patientService.createPatient(formData);
        setPatients([...patients, created]);
        showToast(`Patient registered! Welcome email queued for ${created.email} via Azure Queue.`);
      }
      setShowModal(false);
      setFormData({ name: "", age: 0, gender: "Male", email: "" });
    } catch (err) {
      console.error("Failed to save patient:", err);
      showToast("Failed to save patient. Check console for details.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-[#f8fafc] font-sans text-[#1e293b]`}>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-[100] flex items-start gap-3 rounded-2xl px-5 py-4 shadow-2xl text-sm font-medium max-w-sm transition-all ${
          toast.type === "success" ? "bg-slate-900 text-white" : "bg-red-600 text-white"
        }`}>
          {toast.type === "success"
            ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-400" />
            : <X size={20} className="mt-0.5 shrink-0" />
          }
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">PatientCore</h1>
              <p className="text-xs text-slate-400 mt-0.5">Powered by Azure Queue Events</p>
            </div>
          </div>
          <button
            onClick={handleOpenAddModal}
            className="group flex items-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-200 active:scale-95"
          >
            <Plus size={18} className="transition-transform group-hover:rotate-90" />
            Add New Patient
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Single Stat Card */}
        <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users size={24} />
            </div>
            <p className="text-sm font-medium text-slate-500">Total Patients</p>
            <h2 className="mt-1 text-3xl font-bold text-slate-900">{patients.length}</h2>
          </div>
          {/* Azure Queue Event Info Card */}
          <div className="col-span-1 sm:col-span-1 lg:col-span-2 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                <Mail size={24} />
              </div>
              <div>
                <h3 className="font-semibold text-indigo-900">Event-Driven Email Architecture</h3>
                <p className="mt-1 text-sm text-indigo-700/80 leading-relaxed">
                  When a patient is registered, a <code className="bg-indigo-100 px-1 rounded text-xs">PatientCreated</code> event is published to the{" "}
                  <code className="bg-indigo-100 px-1 rounded text-xs">patient-created</code> Azure Queue. The Azure Function picks it up and sends a dummy welcome email to the patient's email address.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Patient Table */}
        <div className="rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50/50 px-6 py-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Patient Registry</h3>
            {error && (
              <span className="text-xs font-medium bg-amber-50 text-amber-700 px-3 py-1 rounded-full border border-amber-100">
                Demo Mode — API Offline
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex h-64 flex-col items-center justify-center gap-4">
              <Loader2 className="animate-spin text-indigo-600" size={40} />
              <p className="text-slate-500 animate-pulse">Retrieving records...</p>
            </div>
          ) : patients.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-2">
              <Users size={40} className="text-slate-200" />
              <p className="text-slate-400 font-medium">No patients yet. Add your first one.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-4">Patient</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Age</th>
                    <th className="px-6 py-4">Gender</th>
                    <th className="px-6 py-4">Registered</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patients.map((patient) => (
                    <tr key={patient.id} className="group transition-colors hover:bg-slate-50/50">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors group-hover:bg-indigo-100 group-hover:text-indigo-600 text-sm font-bold shrink-0">
                            {patient.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-900 text-sm">{patient.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-1.5 text-sm text-slate-500">
                          <Mail size={14} className="text-slate-400 shrink-0" />
                          {patient.email || <span className="italic text-slate-300">—</span>}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-600">{patient.age} yrs</td>
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          patient.gender === "Male"
                            ? "bg-blue-50 text-blue-700"
                            : patient.gender === "Female"
                            ? "bg-pink-50 text-pink-700"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {patient.gender}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-400">
                        {patient.createdAt ? new Date(patient.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditModal(patient)}
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                            title="Edit Patient"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => patient.id && handleDeletePatient(patient.id, patient.name)}
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                            title="Delete Patient"
                          >
                            <Trash2 size={16} />
                          </button>
                          <button className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600">
                            <ArrowRight size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Patient Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingPatient ? "Edit Patient" : "New Patient"}
                </h2>
                <p className="text-sm text-slate-400 mt-0.5">
                  {editingPatient ? "Update patient details below." : "Fill in details. A welcome email will be queued on Azure."}
                </p>
              </div>
              <button onClick={() => setShowModal(false)} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100">
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Alexander Pierce"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Email Address
                  {!editingPatient && (
                    <span className="ml-2 text-xs font-normal text-indigo-500">← welcome email will be sent here</span>
                  )}
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="patient@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-3 text-sm transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">Age</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="150"
                    value={formData.age || ""}
                    onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                    placeholder="25"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {!editingPatient && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-3 flex gap-3 items-start">
                  <Mail size={16} className="shrink-0 mt-0.5 text-indigo-500" />
                  <p className="text-xs text-indigo-700 leading-relaxed">
                    A <strong>PatientCreated</strong> event will be pushed to Azure Queue Storage. The Azure Function will pick it up and simulate sending a welcome email to <strong>{formData.email || "the patient's inbox"}</strong>.
                  </p>
                </div>
              )}

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-700 disabled:opacity-60"
                >
                  {isSubmitting
                    ? <Loader2 size={18} className="animate-spin" />
                    : editingPatient ? "Update Patient" : "Register & Queue Email"
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
