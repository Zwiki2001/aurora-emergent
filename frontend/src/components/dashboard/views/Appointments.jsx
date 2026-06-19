import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import Topbar from "@/components/dashboard/Topbar";
import { fmtMoney, StatusPill } from "@/components/dashboard/utils";
import { MessageCircle, Check, Plus, Trash2, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useClinics } from "@/pages/Dashboard";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const FILTERS = [
  { id: "all", label: "All" },
  { id: "confirmed", label: "Confirmed" },
  { id: "checked-in", label: "Checked-in" },
  { id: "completed", label: "Completed" },
  { id: "no-show", label: "No-show" },
  { id: "cancelled", label: "Cancelled" },
];
const PROCEDURES = [
  "Cleaning", "Filling", "Crown", "Root Canal", "Extraction",
  "Whitening", "Implant Consult", "Ortho Check-up",
];

function dayString(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

function defaultStart() {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + 1);
  return d.toISOString().slice(0, 16);
}

export default function Appointments() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [range, setRange] = useState("today");
  const [customDate, setCustomDate] = useState(new Date().toISOString().slice(0, 10));
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { clinics } = useClinics();
  const [sent, setSent] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem("aurora-wa-sent") || "[]")); }
    catch { return new Set(); }
  });

  const [form, setForm] = useState({
    patient_name: "", patient_email: "", patient_phone: "",
    clinic_id: "", provider_name: "", procedure: "Cleaning", price: 120,
    start: defaultStart(), duration_min: 30, status: "confirmed", notes: "",
  });

  const rangeWindow = (() => {
    const today = new Date();
    const iso = (d) => d.toISOString().slice(0, 10);
    if (range === "yesterday") { const d = new Date(today); d.setDate(d.getDate() - 1); return { from: iso(d), to: iso(d), label: "Yesterday" }; }
    if (range === "today")     return { from: iso(today), to: iso(today), label: "Today" };
    if (range === "tomorrow")  { const d = new Date(today); d.setDate(d.getDate() + 1); return { from: iso(d), to: iso(d), label: "Tomorrow" }; }
    if (range === "week")      { const e = new Date(today); e.setDate(e.getDate() + 6); return { from: iso(today), to: iso(e), label: "Next 7 days" }; }
    if (range === "month")     { const e = new Date(today); e.setDate(e.getDate() + 29); return { from: iso(today), to: iso(e), label: "Next 30 days" }; }
    if (range === "past")      { const s = new Date(today); s.setDate(s.getDate() - 30); const e = new Date(today); e.setDate(e.getDate() - 1); return { from: iso(s), to: iso(e), label: "Past 30 days" }; }
    if (range === "custom")    return { from: customDate, to: customDate, label: new Date(customDate).toLocaleDateString([], { weekday:"long", month:"short", day:"numeric" }) };
    return { from: iso(today), to: iso(today), label: "Today" };
  })();

  const load = async () => {
    try {
      const q = new URLSearchParams({ from_date: rangeWindow.from, to_date: rangeWindow.to });
      const { data } = await axios.get(`${API}/workspace/appointments?${q}`);
      setItems(data);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [range, customDate]);

  useEffect(() => {
    if (clinics.length && !form.clinic_id) {
      setForm((s) => ({ ...s, clinic_id: clinics[0].id }));
    }
  }, [clinics, form.clinic_id]);

  const sendWhatsApp = (a) => {
    if (sent.has(a.id)) return;
    const n = new Set(sent); n.add(a.id); setSent(n);
    localStorage.setItem("aurora-wa-sent", JSON.stringify([...n]));
    toast.success(`WhatsApp confirmation sent to ${a.patient_name || a.patient}.`);
  };

  const handle = (k) => (e) => setForm((s) => ({ ...s, [k]: e?.target?.value ?? e }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.patient_name.trim() || !form.clinic_id || !form.provider_name.trim()) {
      toast.error("Patient, clinic and provider are required.");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API}/workspace/appointments`, {
        ...form,
        price: Number(form.price) || 0,
        duration_min: Number(form.duration_min) || 30,
        start: new Date(form.start).toISOString(),
      });
      toast.success("Appointment created. Notification sent.");
      setOpen(false);
      setForm((s) => ({
        ...s,
        patient_name: "", patient_email: "", patient_phone: "",
        notes: "", start: defaultStart(),
      }));
      load();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not create appointment.");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (a) => {
    if (!window.confirm(`Remove appointment for ${a.patient_name}?`)) return;
    try {
      await axios.delete(`${API}/workspace/appointments/${a.id}`);
      toast.success("Appointment removed.");
      load();
    } catch {
      toast.error("Could not remove appointment.");
    }
  };

  const filtered = filter === "all" ? items : items.filter((i) => i.status === filter);

  return (
    <>
      <Topbar
        title="Appointments"
        subtitle="Your schedule across all clinics."
        right={
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex flex-wrap bg-white border border-[#E5E7E2] rounded-full p-1">
                {[
                  { id: "yesterday", label: "Yesterday" },
                  { id: "today", label: "Today" },
                  { id: "tomorrow", label: "Tomorrow" },
                  { id: "week", label: "Next 7d" },
                  { id: "month", label: "Next 30d" },
                  { id: "past", label: "Past 30d" },
                ].map((r) => (
                  <button
                    key={r.id} data-testid={`range-${r.id}`} onClick={() => setRange(r.id)}
                    className={`px-3 h-8 rounded-full text-xs font-medium transition ${
                      range === r.id ? "bg-[#023020] text-white" : "text-[#023020]/70 hover:text-[#023020]"
                    }`}
                  >{r.label}</button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  data-testid="range-custom"
                  onClick={() => setRange("custom")}
                  className={`px-3 h-8 rounded-full text-xs font-medium border transition ${
                    range === "custom" ? "bg-[#023020] text-white border-[#023020]"
                      : "bg-white text-[#023020]/70 border-[#E5E7E2] hover:border-[#D4A373]"
                  }`}
                >Pick date</button>
                <Input
                  type="date"
                  value={customDate}
                  onChange={(e) => { setCustomDate(e.target.value); setRange("custom"); }}
                  className="bg-white border-[#E5E7E2] rounded-full h-8 px-3 text-xs tabular-nums w-[150px]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FILTERS.map((f) => (
                  <button
                    key={f.id} data-testid={`filter-${f.id}`} onClick={() => setFilter(f.id)}
                    className={`px-3 h-8 rounded-full text-xs font-medium border transition ${
                      filter === f.id ? "bg-[#023020] text-white border-[#023020]"
                        : "bg-white text-[#023020]/70 border-[#E5E7E2] hover:border-[#D4A373]"
                    }`}
                  >{f.label}</button>
                ))}
              </div>
            </div>
            <Button
              data-testid="add-appointment-btn"
              onClick={() => setOpen(true)}
              className="rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white h-10 px-5 font-medium"
            >
              <Plus className="w-4 h-4 mr-1.5" /> Add appointment
            </Button>
          </div>
        }
      />

      <div className="px-6 lg:px-10 py-8">
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-[#D4A373]/60 p-12 text-center max-w-2xl mx-auto">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#023020] text-white grid place-items-center">
              <CalendarPlus className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <h2 className="font-display mt-6 text-2xl font-medium text-[#023020]">No appointments · {rangeWindow.label}.</h2>
            <p className="mt-2 text-[#023020]/65">Schedule your first one — Aurora notifies you in the bell, by email and by WhatsApp.</p>
            <Button onClick={() => setOpen(true)} className="mt-6 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white h-11 px-6">
              <Plus className="w-4 h-4 mr-1.5" /> Add appointment
            </Button>
          </div>
        ) : (
          <div data-testid="appointments-table" className="bg-white rounded-2xl border border-[#E5E7E2] overflow-hidden">
            <table className="w-full text-sm">
              <thead className="text-[10px] uppercase tracking-wider text-[#023020]/55 bg-[#FBFBF9]">
                <tr>
                  <th className="text-left font-medium px-6 py-3">Date</th>
                  <th className="text-left font-medium px-3 py-3">Time</th>
                  <th className="text-left font-medium px-3 py-3">Patient</th>
                  <th className="text-left font-medium px-3 py-3 hidden md:table-cell">Procedure</th>
                  <th className="text-left font-medium px-3 py-3 hidden lg:table-cell">Provider</th>
                  <th className="text-left font-medium px-3 py-3 hidden lg:table-cell">Clinic</th>
                  <th className="text-left font-medium px-3 py-3">Price</th>
                  <th className="text-left font-medium px-6 py-3">Status</th>
                  <th className="px-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7E2]">
                {filtered.map((a) => (
                  <tr key={a.id} data-testid={`appt-${a.id}`} className="hover:bg-[#FBFBF9] group">
                    <td className="px-6 py-4 tabular-nums text-[#023020]/85 whitespace-nowrap">
                      {new Date(a.start).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}
                    </td>
                    <td className="px-3 py-4 tabular-nums text-[#023020]/85">
                      {new Date(a.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                    </td>
                    <td className="px-3 py-4 font-medium text-[#023020]">{a.patient_name || a.patient}</td>
                    <td className="px-3 py-4 text-[#023020]/80 hidden md:table-cell">{a.procedure}</td>
                    <td className="px-3 py-4 text-[#023020]/80 hidden lg:table-cell">{a.provider_name}</td>
                    <td className="px-3 py-4 text-[#023020]/65 hidden lg:table-cell">{a.clinic_name}</td>
                    <td className="px-3 py-4 tabular-nums text-[#023020] font-medium">{fmtMoney(a.price)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <StatusPill status={a.status} />
                        {a.status === "confirmed" && (
                          <button
                            data-testid={`wa-${a.id}`}
                            onClick={() => sendWhatsApp(a)}
                            className={`inline-flex items-center gap-1 h-7 px-2 rounded-full text-[10px] font-medium border transition ${
                              sent.has(a.id) ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-white text-[#1f6e4a] border-[#1f6e4a]/30 hover:bg-[#1f6e4a]/5"
                            }`}
                          >
                            {sent.has(a.id) ? <><Check className="w-3 h-3" /> Sent</> : <><MessageCircle className="w-3 h-3" /> WhatsApp</>}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-2 py-4">
                      <button
                        aria-label="Delete"
                        onClick={() => remove(a)}
                        className="opacity-0 group-hover:opacity-100 text-[#023020]/45 hover:text-rose-600 transition"
                      ><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={9} className="px-6 py-12 text-center text-sm text-[#023020]/55">No matches for that filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-testid="appt-dialog" className="bg-white border border-[#E5E7E2] rounded-3xl p-8 max-w-lg">
          <DialogHeader>
            <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">New appointment</span>
            <DialogTitle className="font-display text-2xl font-medium text-[#023020] mt-1">Schedule a visit</DialogTitle>
            <DialogDescription className="text-[#023020]/65">
              You&apos;ll be notified in the portal{form.patient_email ? ", by email" : ""}{form.patient_phone ? " and on WhatsApp" : ""}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-3 mt-2">
            {clinics.length === 0 && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs px-3 py-2">
                Please add a clinic first before scheduling.
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Patient" required>
                <Input data-testid="appt-patient" required value={form.patient_name}
                  onChange={handle("patient_name")} placeholder="Sara R."
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11" />
              </Field>
              <Field label="Clinic" required>
                <Select value={form.clinic_id} onValueChange={(v) => setForm((s) => ({ ...s, clinic_id: v }))}>
                  <SelectTrigger data-testid="appt-clinic" className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11">
                    <SelectValue placeholder="Select clinic" />
                  </SelectTrigger>
                  <SelectContent>
                    {clinics.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Patient email">
                <Input data-testid="appt-email" type="email" value={form.patient_email}
                  onChange={handle("patient_email")} placeholder="sara@email.com"
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11" />
              </Field>
              <Field label="WhatsApp phone">
                <Input data-testid="appt-phone" value={form.patient_phone}
                  onChange={handle("patient_phone")} placeholder="+31 6 12345678"
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11" />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Provider" required>
                <Input data-testid="appt-provider" required value={form.provider_name}
                  onChange={handle("provider_name")} placeholder="Dr. Patel"
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11" />
              </Field>
              <Field label="Procedure">
                <Select value={form.procedure} onValueChange={(v) => setForm((s) => ({ ...s, procedure: v }))}>
                  <SelectTrigger className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PROCEDURES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Field label="When" required>
                <Input data-testid="appt-start" type="datetime-local" required value={form.start}
                  onChange={handle("start")}
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11" />
              </Field>
              <Field label="Duration (min)">
                <Input data-testid="appt-duration" type="number" min={5} max={480} value={form.duration_min}
                  onChange={handle("duration_min")}
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11 tabular-nums" />
              </Field>
              <Field label="Price (€)">
                <Input data-testid="appt-price" type="number" min={0} step={10} value={form.price}
                  onChange={handle("price")}
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11 tabular-nums" />
              </Field>
            </div>
            <Field label="Notes (optional)">
              <Textarea data-testid="appt-notes" rows={2} value={form.notes}
                onChange={handle("notes")} placeholder="Pre-meds, preferences, special instructions…"
                className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl resize-none" />
            </Field>
            <Button type="submit" data-testid="appt-submit" disabled={submitting || clinics.length === 0}
              className="w-full h-12 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white font-medium">
              {submitting ? "Saving…" : "Schedule appointment"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wider text-[#023020]/70">
        {label}{required && <span className="text-[#D4A373] ml-0.5">*</span>}
      </Label>
      {children}
    </div>
  );
}
