import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Calendar, MapPin, ChevronRight, ArrowLeft, Check, Clock } from "lucide-react";
import Logo from "@/components/aurora/Logo";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function PublicShell({ children }) {
  return (
    <div className="min-h-screen bg-[#FBFBF9] text-[#023020] flex flex-col">
      <header className="border-b border-[#E5E7E2] bg-white">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link to="/book"><Logo size="md" /></Link>
          <span className="text-[10px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">
            Book a visit
          </span>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-[#E5E7E2] py-5 text-center text-xs text-[#023020]/55">
        Powered by <span className="text-[#9C7240] font-medium">Aurora Dental Systems</span>
      </footer>
    </div>
  );
}

export function BookingClinicPicker() {
  const [clinics, setClinics] = useState(null);
  useEffect(() => {
    axios.get(`${API}/public/clinics`)
      .then((r) => setClinics(r.data))
      .catch(() => setClinics([]));
  }, []);

  return (
    <PublicShell>
      <div className="max-w-3xl mx-auto px-6 py-14">
        <h1 className="font-display text-4xl lg:text-5xl font-medium tracking-tight leading-[1.1]">
          Book your next dental visit.
        </h1>
        <p className="mt-4 text-lg text-[#023020]/65">
          Pick a clinic — Aurora shows only times that are truly available right now.
        </p>

        <div className="mt-10 space-y-3">
          {clinics === null && <div className="text-sm text-[#023020]/55">Loading clinics…</div>}
          {clinics && clinics.length === 0 && (
            <div className="bg-white rounded-2xl border border-dashed border-[#D4A373]/60 p-10 text-center">
              <p className="text-[#023020]/70">No clinics are accepting online bookings right now.</p>
            </div>
          )}
          {clinics?.map((c) => (
            <Link
              to={`/book/${c.id}`}
              key={c.id}
              data-testid={`pick-clinic-${c.id}`}
              className="group flex items-center gap-5 bg-white rounded-2xl border border-[#E5E7E2] hover:border-[#D4A373] hover:shadow-[0_18px_40px_rgba(2,48,32,0.08)] p-5 transition-all"
            >
              <span className="w-12 h-12 rounded-xl bg-[#023020] text-white grid place-items-center">
                <Calendar className="w-5 h-5" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-display text-xl font-medium text-[#023020] truncate">{c.name}</div>
                <div className="text-sm text-[#023020]/65 inline-flex items-center gap-1.5 mt-0.5">
                  {c.city && <><MapPin className="w-3.5 h-3.5 text-[#D4A373]" />{c.city}</>}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px] uppercase tracking-wider text-[#D4A373] font-bold">Open</div>
                <div className="font-display text-xl text-[#023020] tabular-nums">{c.open_slots}</div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#023020]/30 group-hover:text-[#D4A373] group-hover:translate-x-1 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </PublicShell>
  );
}

export function BookingClinicPage() {
  const { clinic_id } = useParams();
  const nav = useNavigate();
  const [clinic, setClinic] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ patient_name: "", patient_email: "", patient_phone: "", reason: "" });
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const load = async () => {
    try {
      const [c, s] = await Promise.all([
        axios.get(`${API}/public/clinics/${clinic_id}`),
        axios.get(`${API}/public/slots?clinic_id=${clinic_id}`),
      ]);
      setClinic(c.data);
      setSlots(s.data);
    } catch {
      setClinic(null);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [clinic_id]);

  // Refresh slots every 30s for live availability
  useEffect(() => {
    const t = setInterval(() => {
      axios.get(`${API}/public/slots?clinic_id=${clinic_id}`).then((r) => setSlots(r.data)).catch(() => {});
    }, 30000);
    return () => clearInterval(t);
  }, [clinic_id]);

  const groupedByDay = slots.reduce((acc, s) => {
    (acc[s.date] = acc[s.date] || []).push(s);
    return acc;
  }, {});

  const submit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    if (!form.patient_name.trim() || !form.patient_email.trim() || !form.patient_phone.trim()) {
      toast.error("Please fill in your name, email and phone.");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${API}/public/book`, {
        slot_id: selected.id,
        ...form,
      });
      setConfirmation(data);
    } catch (err) {
      const detail = err?.response?.data?.detail || "Could not book this slot. It may have just been taken.";
      toast.error(detail);
      load();
      setSelected(null);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const dt = new Date(confirmation.when);
    return (
      <PublicShell>
        <div className="max-w-xl mx-auto px-6 py-16 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 grid place-items-center">
            <Check className="w-8 h-8 text-emerald-700" strokeWidth={2.5} />
          </div>
          <h1 className="font-display mt-6 text-3xl lg:text-4xl font-medium text-[#023020] leading-tight">
            Thanks for booking with us.
          </h1>
          <p className="mt-4 text-[#023020]/70 leading-relaxed">
            We&apos;ll confirm your visit via email or WhatsApp as soon as possible.
          </p>
          <div className="mt-8 bg-white rounded-2xl border border-[#E5E7E2] p-6 text-left">
            <p className="text-[10px] uppercase tracking-wider font-bold text-[#D4A373]">Your appointment</p>
            <p className="mt-2 font-display text-xl text-[#023020]">{confirmation.clinic}</p>
            <p className="text-sm text-[#023020]/70 mt-1">{confirmation.provider} · {confirmation.procedure}</p>
            <p className="text-sm text-[#023020] mt-2 inline-flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D4A373]" />
              {dt.toLocaleString([], { weekday: "long", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
          <Link to="/book" className="inline-block mt-8 text-sm text-[#9C7240] hover:underline underline-offset-4 decoration-[#D4A373]">
            Book another time →
          </Link>
        </div>
      </PublicShell>
    );
  }

  if (clinic === null) {
    return (
      <PublicShell>
        <div className="max-w-xl mx-auto px-6 py-16 text-center">
          <h1 className="font-display text-3xl text-[#023020]">Clinic not found.</h1>
          <Link to="/book" className="mt-6 inline-block text-[#9C7240] hover:underline">← Back to clinics</Link>
        </div>
      </PublicShell>
    );
  }

  return (
    <PublicShell>
      <div className="max-w-4xl mx-auto px-6 py-12">
        <Link to="/book" className="inline-flex items-center gap-1.5 text-sm text-[#023020]/65 hover:text-[#023020]">
          <ArrowLeft className="w-4 h-4" /> All clinics
        </Link>
        <div className="mt-4">
          <h1 className="font-display text-3xl lg:text-4xl font-medium text-[#023020]">{clinic?.name || "Loading…"}</h1>
          {clinic?.city && <p className="text-[#023020]/65 mt-1">{clinic.city}{clinic.address ? ` · ${clinic.address}` : ""}</p>}
        </div>

        <div className="mt-10 grid lg:grid-cols-5 gap-8">
          {/* Slots */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-xl font-medium text-[#023020]">Pick a time</h2>
            <p className="text-sm text-[#023020]/55 mt-1">Times update live — first to book gets the slot.</p>
            {Object.keys(groupedByDay).length === 0 ? (
              <div className="mt-6 bg-white rounded-2xl border border-dashed border-[#D4A373]/60 p-10 text-center text-[#023020]/65">
                No availability yet. Check back soon.
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {Object.entries(groupedByDay).map(([day, daySlots]) => (
                  <div key={day} data-testid={`day-${day}`}>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-[#D4A373]">
                      {new Date(day).toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}
                    </p>
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {daySlots.map((s) => {
                        const isSelected = selected?.id === s.id;
                        return (
                          <button
                            key={s.id}
                            data-testid={`slot-${s.id}`}
                            onClick={() => setSelected(s)}
                            className={`h-12 rounded-xl text-sm font-medium tabular-nums transition ${
                              isSelected
                                ? "bg-[#023020] text-white shadow-md"
                                : "bg-white border border-[#E5E7E2] hover:border-[#D4A373] text-[#023020]"
                            }`}
                          >
                            {new Date(s.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-6 bg-white rounded-3xl border border-[#E5E7E2] p-6">
              {selected ? (
                <>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#D4A373]">Selected slot</p>
                  <p className="font-display text-xl text-[#023020] mt-2">
                    {new Date(selected.start).toLocaleString([], { weekday: "long", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <p className="text-sm text-[#023020]/65 mt-1">
                    {selected.provider_name}{selected.procedure ? ` · ${selected.procedure}` : ""}
                  </p>
                  <form onSubmit={submit} data-testid="booking-form" className="mt-5 space-y-3">
                    <input data-testid="patient-name" required value={form.patient_name}
                      onChange={(e) => setForm((s) => ({ ...s, patient_name: e.target.value }))}
                      placeholder="Full name"
                      className="w-full bg-[#FBFBF9] border border-[#E5E7E2] focus:border-[#D4A373] focus:outline-none rounded-xl h-11 px-3 text-sm" />
                    <input data-testid="patient-email" required type="email" value={form.patient_email}
                      onChange={(e) => setForm((s) => ({ ...s, patient_email: e.target.value }))}
                      placeholder="Email"
                      className="w-full bg-[#FBFBF9] border border-[#E5E7E2] focus:border-[#D4A373] focus:outline-none rounded-xl h-11 px-3 text-sm" />
                    <input data-testid="patient-phone" required value={form.patient_phone}
                      onChange={(e) => setForm((s) => ({ ...s, patient_phone: e.target.value }))}
                      placeholder="WhatsApp phone, +316…"
                      className="w-full bg-[#FBFBF9] border border-[#E5E7E2] focus:border-[#D4A373] focus:outline-none rounded-xl h-11 px-3 text-sm" />
                    <textarea data-testid="patient-reason" rows={3} value={form.reason}
                      onChange={(e) => setForm((s) => ({ ...s, reason: e.target.value }))}
                      placeholder="What brings you in? (optional)"
                      className="w-full bg-[#FBFBF9] border border-[#E5E7E2] focus:border-[#D4A373] focus:outline-none rounded-xl px-3 py-2.5 text-sm resize-none" />
                    <button
                      type="submit" disabled={submitting} data-testid="confirm-booking"
                      className="w-full h-12 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white font-medium transition"
                    >
                      {submitting ? "Booking…" : `Confirm — ${selected.price ? `€${selected.price.toFixed(0)}` : "request"}`}
                    </button>
                    <p className="text-[11px] text-[#023020]/55 text-center">
                      You&apos;ll get a confirmation by email or WhatsApp shortly.
                    </p>
                  </form>
                </>
              ) : (
                <div className="text-center py-10 text-[#023020]/55 text-sm">
                  Pick a time slot to continue.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
