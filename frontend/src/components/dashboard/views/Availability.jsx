import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import Topbar from "@/components/dashboard/Topbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Globe, Link as LinkIcon, Copy, Repeat, Sparkles } from "lucide-react";
import { useClinics } from "@/pages/Dashboard";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Availability() {
  const { clinics } = useClinics();
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({
    clinic_id: "", provider_name: "", date: new Date().toISOString().slice(0, 10),
    start_time: "09:00", end_time: "12:00", duration_min: 30,
    procedure: "Cleaning", price: 120,
  });
  const [submitting, setSubmitting] = useState(false);

  // Recurring weekly schedule
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [sched, setSched] = useState({
    clinic_id: "", provider_name: "",
    week: DAYS.map((_, i) => ({ open: i < 5, start: "09:00", end: "17:00" })),
    slot_duration_min: 30, procedure: "", price: 0, horizon_weeks: 6,
  });
  const [schedules, setSchedules] = useState([]);
  const [schedSubmitting, setSchedSubmitting] = useState(false);

  const loadSched = async () => {
    try {
      const { data } = await axios.get(`${API}/workspace/schedules`);
      setSchedules(data);
    } catch { setSchedules([]); }
  };

  const load = async () => {
    try {
      const { data } = await axios.get(`${API}/workspace/slots`);
      setSlots(data);
    } catch { setSlots([]); }
  };
  useEffect(() => { load(); loadSched(); }, []);
  useEffect(() => {
    if (clinics.length && !form.clinic_id) setForm((s) => ({ ...s, clinic_id: clinics[0].id }));
    if (clinics.length && !sched.clinic_id) setSched((s) => ({ ...s, clinic_id: clinics[0].id }));
  }, [clinics, form.clinic_id, sched.clinic_id]);

  const submitSchedule = async (e) => {
    e.preventDefault();
    if (!sched.clinic_id || !sched.provider_name.trim()) {
      toast.error("Pick a clinic and provider first.");
      return;
    }
    if (!sched.week.some((d) => d.open)) {
      toast.error("Open at least one day per week.");
      return;
    }
    setSchedSubmitting(true);
    try {
      const { data } = await axios.post(`${API}/workspace/schedules`, {
        ...sched,
        slot_duration_min: Number(sched.slot_duration_min),
        price: Number(sched.price) || 0,
        horizon_weeks: Number(sched.horizon_weeks) || 6,
      });
      toast.success(`Schedule live · ${data.slots_created} slots auto-published for the next ${sched.horizon_weeks} weeks.`);
      loadSched(); load();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not save schedule.");
    } finally {
      setSchedSubmitting(false);
    }
  };

  const extendSchedule = async (id) => {
    try {
      const { data } = await axios.post(`${API}/workspace/schedules/${id}/extend`);
      toast.success(`Extended · ${data.slots_created} new slots added.`);
      load();
    } catch { toast.error("Could not extend."); }
  };

  const removeSchedule = async (id) => {
    if (!window.confirm("Remove this recurring schedule? Unbooked future slots will be cleared.")) return;
    try {
      await axios.delete(`${API}/workspace/schedules/${id}`);
      loadSched(); load();
    } catch { toast.error("Could not remove."); }
  };

  const toggleDay = (idx, patch) =>
    setSched((s) => ({ ...s, week: s.week.map((d, i) => i === idx ? { ...d, ...patch } : d) }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.clinic_id || !form.provider_name.trim()) {
      toast.error("Pick a clinic and provider first.");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${API}/workspace/slots`, {
        ...form,
        duration_min: Number(form.duration_min),
        price: Number(form.price) || 0,
      });
      toast.success(`${data.count} slot${data.count === 1 ? "" : "s"} published.`);
      load();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not publish slots.");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    try {
      await axios.delete(`${API}/workspace/slots/${id}`);
      load();
    } catch {
      toast.error("Could not remove slot (it may already be booked).");
    }
  };

  const groupedByDay = slots.reduce((acc, s) => {
    (acc[s.date] = acc[s.date] || []).push(s);
    return acc;
  }, {});

  const copyLink = (clinicId) => {
    const url = `${window.location.origin}/book/${clinicId}`;
    navigator.clipboard.writeText(url);
    toast.success("Booking link copied.");
  };

  return (
    <>
      <Topbar title="Availability" subtitle="Publish bookable time slots — patients can grab them online." />
      <div className="px-6 lg:px-10 py-8 space-y-8">
        {/* Public booking link */}
        <div className="bg-[#023020] text-white rounded-3xl p-6 lg:p-8 flex flex-col lg:flex-row gap-6 items-start">
          <div className="flex-1">
            <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">Your patient booking page</span>
            <p className="font-display text-2xl lg:text-3xl mt-2">Share this link · patients can book themselves.</p>
            <p className="text-white/65 mt-2 text-sm">No login required for patients — they just pick a slot, leave their contact and they&apos;re in.</p>
          </div>
          <div className="space-y-2 w-full lg:w-auto">
            <a href="/book" target="_blank" rel="noreferrer"
               className="block text-center bg-[#D4A373] hover:bg-[#D4A373]/90 text-[#023020] font-semibold rounded-full h-11 px-6 inline-flex items-center gap-2">
              <Globe className="w-4 h-4" /> Open public page
            </a>
            {clinics.map((c) => (
              <button key={c.id} onClick={() => copyLink(c.id)}
                className="w-full text-left text-xs text-white/85 bg-white/10 hover:bg-white/15 rounded-xl px-3 py-2 inline-flex items-center gap-2">
                <LinkIcon className="w-3 h-3 text-[#D4A373]" />
                /book/{c.id.slice(0, 8)}…
                <Copy className="w-3 h-3 ml-auto opacity-70" />
              </button>
            ))}
          </div>
        </div>

        {/* Recurring weekly schedule */}
        <form onSubmit={submitSchedule} data-testid="recurring-form" className="bg-white rounded-3xl border border-[#E5E7E2] p-6 lg:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">
                <Sparkles className="w-3 h-3" /> Recommended · set it once
              </span>
              <h2 className="font-display text-xl font-medium text-[#023020] mt-2">Recurring weekly availability</h2>
              <p className="text-sm text-[#023020]/55 mt-1">Set the standard hours once — Aurora auto-publishes {sched.horizon_weeks} weeks of slots and extends weekly.</p>
            </div>
          </div>

          <div className="mt-5 grid lg:grid-cols-4 md:grid-cols-2 gap-3">
            <Field label="Clinic">
              <Select value={sched.clinic_id} onValueChange={(v) => setSched((s) => ({ ...s, clinic_id: v }))}>
                <SelectTrigger className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11"><SelectValue placeholder="Clinic" /></SelectTrigger>
                <SelectContent>{clinics.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Provider">
              <Input required value={sched.provider_name} onChange={(e) => setSched((s) => ({ ...s, provider_name: e.target.value }))}
                placeholder="Dr. Zakaria" className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11" />
            </Field>
            <Field label="Slot length (min)">
              <Input type="number" min={10} max={240} value={sched.slot_duration_min}
                onChange={(e) => setSched((s) => ({ ...s, slot_duration_min: e.target.value }))}
                className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11 tabular-nums" />
            </Field>
            <Field label="Auto-publish weeks">
              <Input type="number" min={1} max={12} value={sched.horizon_weeks}
                onChange={(e) => setSched((s) => ({ ...s, horizon_weeks: e.target.value }))}
                className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11 tabular-nums" />
            </Field>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3">
            {sched.week.map((d, i) => (
              <div key={i} className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                d.open ? "bg-[#FBFBF9] border-[#D4A373]/40" : "bg-white border-[#E5E7E2] opacity-70"
              }`}>
                <label className="flex items-center gap-2 cursor-pointer min-w-[100px]">
                  <input
                    type="checkbox" checked={d.open}
                    onChange={(e) => toggleDay(i, { open: e.target.checked })}
                    className="accent-[#023020]"
                  />
                  <span className="text-sm font-medium text-[#023020]">{DAYS[i]}</span>
                </label>
                <Input type="time" value={d.start} disabled={!d.open}
                  onChange={(e) => toggleDay(i, { start: e.target.value })}
                  className="bg-white border-[#E5E7E2] rounded-lg h-9 flex-1 tabular-nums disabled:opacity-50" />
                <span className="text-[#023020]/45">–</span>
                <Input type="time" value={d.end} disabled={!d.open}
                  onChange={(e) => toggleDay(i, { end: e.target.value })}
                  className="bg-white border-[#E5E7E2] rounded-lg h-9 flex-1 tabular-nums disabled:opacity-50" />
              </div>
            ))}
          </div>

          <div className="mt-5 grid md:grid-cols-3 gap-3">
            <Field label="Default procedure">
              <Input value={sched.procedure} onChange={(e) => setSched((s) => ({ ...s, procedure: e.target.value }))}
                placeholder="Cleaning" className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11" />
            </Field>
            <Field label="Default price (€)">
              <Input type="number" min={0} step={10} value={sched.price}
                onChange={(e) => setSched((s) => ({ ...s, price: e.target.value }))}
                className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11 tabular-nums" />
            </Field>
            <div className="md:col-span-1 flex items-end">
              <Button type="submit" disabled={schedSubmitting || clinics.length === 0}
                data-testid="save-schedule"
                className="w-full h-11 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white font-medium">
                <Repeat className="w-4 h-4 mr-1.5" /> {schedSubmitting ? "Saving…" : "Save & publish"}
              </Button>
            </div>
          </div>
        </form>

        {schedules.length > 0 && (
          <div className="bg-white rounded-3xl border border-[#E5E7E2] overflow-hidden">
            <div className="p-6 border-b border-[#E5E7E2]">
              <h2 className="font-display text-xl font-medium text-[#023020]">Active schedules</h2>
              <p className="text-sm text-[#023020]/55 mt-1">Click extend to push the auto-published window forward.</p>
            </div>
            <ul className="divide-y divide-[#E5E7E2]">
              {schedules.map((s) => (
                <li key={s.id} className="px-6 py-4 flex items-center gap-4">
                  <span className="w-10 h-10 rounded-xl bg-[#D4A373]/20 text-[#9C7240] grid place-items-center">
                    <Repeat className="w-4 h-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-[#023020]">{s.provider_name} · {s.clinic_name}</div>
                    <div className="text-xs text-[#023020]/55">
                      {s.week.map((d, i) => d.open ? DAYS[i] : null).filter(Boolean).join(", ")}
                      {" · "}{s.slot_duration_min} min{s.procedure ? ` · ${s.procedure}` : ""}{s.price ? ` · €${s.price}` : ""}
                    </div>
                  </div>
                  <button onClick={() => extendSchedule(s.id)}
                    className="text-xs font-medium text-[#9C7240] hover:text-[#023020] underline-offset-4 hover:underline decoration-[#D4A373]">
                    Extend +{s.horizon_weeks}w
                  </button>
                  <button onClick={() => removeSchedule(s.id)}
                    aria-label="Remove"
                    className="text-[#023020]/45 hover:text-rose-600 transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Publish form */}
        <form onSubmit={submit} className="bg-white rounded-3xl border border-[#E5E7E2] p-6 lg:p-8">
          <h2 className="font-display text-xl font-medium text-[#023020]">Publish new slots</h2>
          <p className="text-sm text-[#023020]/55 mt-1">Generates one bookable slot every {form.duration_min} min between start and end.</p>
          <div className="mt-5 grid lg:grid-cols-6 md:grid-cols-3 grid-cols-2 gap-3">
            <Field label="Clinic">
              <Select value={form.clinic_id} onValueChange={(v) => setForm((s) => ({ ...s, clinic_id: v }))}>
                <SelectTrigger className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11"><SelectValue placeholder="Clinic" /></SelectTrigger>
                <SelectContent>
                  {clinics.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Provider">
              <Input required value={form.provider_name} onChange={(e) => setForm((s) => ({ ...s, provider_name: e.target.value }))}
                placeholder="Dr. Zakaria" className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11" />
            </Field>
            <Field label="Date">
              <Input type="date" required value={form.date} onChange={(e) => setForm((s) => ({ ...s, date: e.target.value }))}
                className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11" />
            </Field>
            <Field label="Start">
              <Input type="time" required value={form.start_time} onChange={(e) => setForm((s) => ({ ...s, start_time: e.target.value }))}
                className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11" />
            </Field>
            <Field label="End">
              <Input type="time" required value={form.end_time} onChange={(e) => setForm((s) => ({ ...s, end_time: e.target.value }))}
                className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11" />
            </Field>
            <Field label="Slot (min)">
              <Input type="number" min={10} max={240} value={form.duration_min}
                onChange={(e) => setForm((s) => ({ ...s, duration_min: e.target.value }))}
                className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11 tabular-nums" />
            </Field>
            <Field label="Procedure" className="col-span-2 md:col-span-1">
              <Input value={form.procedure} onChange={(e) => setForm((s) => ({ ...s, procedure: e.target.value }))}
                placeholder="Cleaning" className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11" />
            </Field>
            <Field label="Price (€)">
              <Input type="number" min={0} step={10} value={form.price}
                onChange={(e) => setForm((s) => ({ ...s, price: e.target.value }))}
                className="bg-[#FBFBF9] border-[#E5E7E2] rounded-xl h-11 tabular-nums" />
            </Field>
            <Button type="submit" disabled={submitting || clinics.length === 0}
              className="lg:col-span-4 md:col-span-3 col-span-2 h-11 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white font-medium">
              <Plus className="w-4 h-4 mr-1.5" /> {submitting ? "Publishing…" : "Publish slots"}
            </Button>
          </div>
        </form>

        {/* Published slots */}
        <div className="bg-white rounded-3xl border border-[#E5E7E2] overflow-hidden">
          <div className="p-6 border-b border-[#E5E7E2] flex items-center justify-between">
            <h2 className="font-display text-xl font-medium text-[#023020]">Published slots</h2>
            <span className="text-xs text-[#023020]/55">{slots.length} total · {slots.filter((s) => !s.booked).length} open</span>
          </div>
          {slots.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#023020]/55">No slots yet. Publish your first batch above.</div>
          ) : (
            <ul className="divide-y divide-[#E5E7E2]">
              {Object.entries(groupedByDay).map(([day, list]) => (
                <li key={day} className="px-6 py-4">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#D4A373]">
                    {new Date(day).toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {list.map((s) => (
                      <span key={s.id}
                        className={`group inline-flex items-center gap-2 h-9 pl-3 pr-2 rounded-full text-xs font-medium tabular-nums ${
                          s.booked
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-[#FBFBF9] text-[#023020] border border-[#E5E7E2]"
                        }`}
                      >
                        {new Date(s.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                        <span className="text-[10px] text-[#023020]/55">· {s.provider_name}</span>
                        {s.booked ? (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Booked</span>
                        ) : (
                          <button onClick={() => remove(s.id)} aria-label="Remove slot"
                            className="opacity-0 group-hover:opacity-100 text-[#023020]/45 hover:text-rose-600 transition">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

function Field({ label, children, className = "" }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label className="text-xs uppercase tracking-wider text-[#023020]/70">{label}</Label>
      {children}
    </div>
  );
}
