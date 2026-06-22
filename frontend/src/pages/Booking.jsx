import React, { useEffect, useState, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { toast } from "sonner";
import {
  MapPin, ChevronRight, ArrowLeft, Check, Clock,
  Sparkles, ShieldCheck, Phone, Mail, User as UserIcon,
  Search, Star, Calendar as CalIcon,
} from "lucide-react";
import Logo from "@/components/aurora/Logo";
import PhoneFrame from "./booking/PhoneFrame";
import StatusBar from "./booking/StatusBar";
import BottomTabBar from "./booking/BottomTabBar";
import Splash from "./booking/Splash";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

/* ---------- LocalStorage helpers ---------- */
const LS_APPTS = "aurora_my_appointments";
const LS_PROFILE = "aurora_patient_profile";
const readJSON = (k, fallback) => {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* noop */ } };

/* ---------- App shell (status bar + content + tab bar) ---------- */
function AppShell({ children, hideTabs = false }) {
  const [splashed, setSplashed] = useState(() => sessionStorage.getItem("aurora_app_splash") === "1");
  return (
    <PhoneFrame>
      <div className="relative min-h-screen md:min-h-0 md:h-full w-full flex flex-col bg-[#FBFBF9] overflow-hidden">
        {!splashed && <Splash onDone={() => setSplashed(true)} />}
        <StatusBar />
        <div className={`flex-1 overflow-y-auto no-scrollbar ${hideTabs ? "pb-6" : "pb-[90px]"}`}>
          {children}
        </div>
        {!hideTabs && <BottomTabBar />}
      </div>
    </PhoneFrame>
  );
}

/* ---------- Page transition wrapper ---------- */
function ScreenTransition({ id, direction = "forward", children }) {
  const fromX = direction === "back" ? -40 : 40;
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={id}
        initial={{ opacity: 0, x: fromX }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -fromX }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/* ===================================================================== */
/* SCREEN 1 — Clinic picker (default "Book" tab landing)                  */
/* ===================================================================== */
export function BookingClinicPicker() {
  const [clinics, setClinics] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    axios.get(`${API}/public/clinics`).then((r) => setClinics(r.data)).catch(() => setClinics([]));
  }, []);

  const filtered = useMemo(() => {
    if (!clinics) return null;
    const q = query.trim().toLowerCase();
    if (!q) return clinics;
    return clinics.filter((c) =>
      [c.name, c.city, c.address].filter(Boolean).some((s) => s.toLowerCase().includes(q))
    );
  }, [clinics, query]);

  return (
    <AppShell>
      <ScreenTransition id="picker">
        <div className="px-6 pt-2 pb-6">
          {/* App header */}
          <div className="flex items-center justify-between">
            <Logo size="sm" />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D4A373]/15 border border-[#D4A373]/30 text-[9px] tracking-[0.18em] uppercase font-bold text-[#9C7240]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
            </span>
          </div>

          {/* Hero greet */}
          <div className="mt-6">
            <p className="text-xs tracking-[0.22em] uppercase font-bold text-[#D4A373]">Good to see you</p>
            <h1 className="font-display mt-2 text-[34px] leading-[1.05] font-medium tracking-tight text-[#023020]">
              Find a clinic.<br />
              <span className="relative inline-block">
                <span className="relative z-10">Book in seconds.</span>
                <span aria-hidden className="absolute inset-x-0 bottom-1 h-2.5 bg-[#D4A373]/40 -z-0 rounded" />
              </span>
            </h1>
          </div>

          {/* Search */}
          <div className="mt-6 relative">
            <Search className="w-4 h-4 text-[#023020]/40 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              data-testid="clinic-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search clinic, city…"
              className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white border border-[#E5E7E2] focus:border-[#D4A373] focus:outline-none focus:ring-4 focus:ring-[#D4A373]/15 text-sm placeholder-[#023020]/35 transition-all"
            />
          </div>

          {/* Section title */}
          <div className="mt-7 flex items-center justify-between">
            <h2 className="font-display text-lg font-medium text-[#023020]">Nearby clinics</h2>
            <span className="text-[10px] tracking-[0.18em] uppercase font-bold text-[#023020]/45">
              {filtered?.length ?? "–"} available
            </span>
          </div>

          {/* Clinic cards */}
          <div className="mt-3 space-y-3">
            {clinics === null && [0, 1, 2].map((i) => (
              <div key={i} className="h-24 rounded-3xl bg-white border border-[#E5E7E2] animate-pulse" />
            ))}

            {clinics && filtered.length === 0 && (
              <div className="bg-white rounded-3xl border border-dashed border-[#D4A373]/60 p-8 text-center">
                <Sparkles className="w-7 h-7 text-[#D4A373] mx-auto" />
                <p className="mt-3 text-sm text-[#023020]/70">No clinics match your search.</p>
              </div>
            )}

            {filtered?.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={`/book/c/${c.id}`}
                  data-testid={`pick-clinic-${c.id}`}
                  className="group relative block bg-white rounded-3xl border border-[#E5E7E2] hover:border-[#D4A373] active:scale-[0.985] transition-all duration-300 p-4 overflow-hidden"
                >
                  <div aria-hidden className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-0 group-hover:opacity-70 transition-opacity duration-500"
                       style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.35), transparent 70%)" }} />
                  <div className="relative flex items-center gap-4">
                    <span className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-[#023020] to-[#0a3a26] text-white grid place-items-center shadow-[0_10px_20px_-8px_rgba(2,48,32,0.55)] shrink-0">
                      <CalIcon className="w-5 h-5" />
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#D4A373] ring-2 ring-white animate-pulse" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-display text-[17px] font-medium text-[#023020] truncate">{c.name}</div>
                      <div className="text-xs text-[#023020]/55 inline-flex items-center gap-1 mt-0.5 truncate max-w-full">
                        {c.city && <><MapPin className="w-3 h-3 text-[#D4A373] shrink-0" />{c.city}</>}
                      </div>
                      <div className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#9C7240]">
                        <Star className="w-3 h-3 fill-[#D4A373] text-[#D4A373]" />
                        4.9 · {c.open_slots} open
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#023020]/30 group-hover:text-[#D4A373] group-hover:translate-x-1 transition-all shrink-0" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Trust footer */}
          <div className="mt-7 rounded-3xl bg-[#023020] text-white p-5 relative overflow-hidden">
            <div aria-hidden className="absolute -top-16 -right-16 w-40 h-40 rounded-full opacity-50"
                 style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.45), transparent 70%)" }} />
            <div className="relative flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#D4A373]/20 grid place-items-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#D4A373]" />
              </span>
              <div>
                <p className="font-display text-base text-white">Booking, simplified.</p>
                <p className="text-xs text-white/65 mt-0.5 leading-relaxed">
                  AVG & HIPAA aligned. Confirm instantly. Free to cancel up to 24h before.
                </p>
              </div>
            </div>
          </div>
        </div>
      </ScreenTransition>
    </AppShell>
  );
}

/* ===================================================================== */
/* SCREEN 2 — Clinic slot picker + booking flow                           */
/* ===================================================================== */
export function BookingClinicPage() {
  const { clinic_id } = useParams();
  const nav = useNavigate();
  const [clinic, setClinic] = useState(null);
  const [slots, setSlots] = useState([]);
  const [activeDay, setActiveDay] = useState(null);
  const [selected, setSelected] = useState(null);
  const [step, setStep] = useState("time"); // time → form → done
  const [profile, setProfile] = useState(() => readJSON(LS_PROFILE, { patient_name: "", patient_email: "", patient_phone: "", reason: "" }));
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
    } catch { setClinic(null); }
  };
  useEffect(() => { load(); }, [clinic_id]);
  useEffect(() => {
    if (step === "done") return;
    const t = setInterval(() => {
      axios.get(`${API}/public/slots?clinic_id=${clinic_id}`).then((r) => setSlots(r.data)).catch(() => {});
    }, 30000);
    return () => clearInterval(t);
  }, [clinic_id, step]);

  const groupedByDay = useMemo(() => {
    return slots.reduce((acc, s) => {
      (acc[s.date] = acc[s.date] || []).push(s); return acc;
    }, {});
  }, [slots]);
  const days = useMemo(() => Object.keys(groupedByDay), [groupedByDay]);
  useEffect(() => { if (!activeDay && days[0]) setActiveDay(days[0]); }, [days, activeDay]);

  const submit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    if (!profile.patient_name.trim() || !profile.patient_email.trim() || !profile.patient_phone.trim()) {
      toast.error("Please fill in your name, email and phone.");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await axios.post(`${API}/public/book`, { slot_id: selected.id, ...profile });
      // Save profile for future use
      writeJSON(LS_PROFILE, {
        patient_name: profile.patient_name,
        patient_email: profile.patient_email,
        patient_phone: profile.patient_phone,
        reason: "",
      });
      // Save in My Appointments
      const list = readJSON(LS_APPTS, []);
      list.unshift({
        id: data.appointment_id, when: data.when, clinic: data.clinic,
        provider: data.provider, procedure: data.procedure, price: data.price,
        clinic_id, booked_at: new Date().toISOString(),
      });
      writeJSON(LS_APPTS, list.slice(0, 20));
      setConfirmation(data);
      setStep("done");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not book this slot. It may have just been taken.");
      load(); setSelected(null); setStep("time");
    } finally { setSubmitting(false); }
  };

  /* ---------- DONE confirmation screen ---------- */
  if (step === "done" && confirmation) {
    const dt = new Date(confirmation.when);
    return (
      <AppShell>
        <ScreenTransition id="done">
          <div className="px-6 pt-6 pb-10 text-center">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.34, 1.56, 0.64, 1] }}
              className="relative mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 grid place-items-center shadow-[0_15px_40px_-10px_rgba(16,185,129,0.55)]"
            >
              <span aria-hidden className="absolute inset-0 rounded-full bg-emerald-300/50 animate-ping" />
              <Check className="relative w-12 h-12 text-white" strokeWidth={3} />
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="font-display mt-6 text-[32px] font-medium text-[#023020] leading-tight"
            >
              You&apos;re in.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="mt-2 text-sm text-[#023020]/65"
            >
              We&apos;ll confirm via WhatsApp or email shortly.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="mt-7 bg-white rounded-3xl border border-[#E5E7E2] p-5 text-left shadow-[0_30px_60px_-25px_rgba(2,48,32,0.20)]"
            >
              <p className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#D4A373]">Your appointment</p>
              <p className="mt-2 font-display text-xl text-[#023020]">{confirmation.clinic}</p>
              <p className="text-xs text-[#023020]/60 mt-0.5">{confirmation.provider} · {confirmation.procedure}</p>
              <div className="mt-4 pt-4 border-t border-[#E5E7E2] flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#D4A373]/15 grid place-items-center shrink-0">
                  <Clock className="w-4 h-4 text-[#9C7240]" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#023020]">
                    {dt.toLocaleString([], { weekday: "long", month: "long", day: "numeric" })}
                  </p>
                  <p className="text-xs text-[#023020]/55 tabular-nums">
                    {dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                  </p>
                </div>
                {confirmation.price > 0 && (
                  <span className="font-display text-lg text-[#023020] tabular-nums">€{confirmation.price.toFixed(0)}</span>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
              className="mt-7 grid grid-cols-2 gap-2.5"
            >
              <button onClick={() => nav("/book/appointments")} data-testid="view-appointments"
                className="h-12 rounded-2xl bg-[#023020] text-white text-sm font-semibold hover:bg-[#0a3a26] active:scale-95 transition-all">
                View visits
              </button>
              <button onClick={() => nav("/book")} data-testid="book-another"
                className="h-12 rounded-2xl bg-white border border-[#E5E7E2] text-[#023020] text-sm font-semibold hover:border-[#D4A373] active:scale-95 transition-all">
                Book another
              </button>
            </motion.div>
          </div>
        </ScreenTransition>
      </AppShell>
    );
  }

  if (clinic === null) {
    return (
      <AppShell>
        <div className="px-6 pt-10 text-center">
          <h1 className="font-display text-2xl text-[#023020]">Clinic not found.</h1>
          <Link to="/book" className="mt-4 inline-block text-sm text-[#9C7240] hover:underline">← Back</Link>
        </div>
      </AppShell>
    );
  }

  /* ---------- FORM screen (after slot picked) ---------- */
  if (step === "form" && selected) {
    const dt = new Date(selected.start);
    return (
      <AppShell>
        <ScreenTransition id="form" direction="forward">
          <div className="px-6 pt-2 pb-6">
            <button onClick={() => setStep("time")} data-testid="back-to-time"
              className="inline-flex items-center gap-1.5 text-sm text-[#023020]/65 hover:text-[#023020] active:scale-95 transition">
              <ArrowLeft className="w-4 h-4" /> Change time
            </button>

            <div className="mt-4">
              <p className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#D4A373]">Your slot</p>
              <h2 className="font-display mt-1 text-[26px] leading-tight font-medium text-[#023020]">
                {dt.toLocaleString([], { weekday: "long", month: "short", day: "numeric" })}
              </h2>
              <p className="font-display text-3xl text-[#023020] tabular-nums mt-1">
                {dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
              </p>
              <p className="text-xs text-[#023020]/60 mt-1">
                {selected.provider_name}{selected.procedure ? ` · ${selected.procedure}` : ""}
                {selected.price > 0 && <span className="ml-1 text-[#9C7240] font-semibold">· €{selected.price.toFixed(0)}</span>}
              </p>
            </div>

            <form onSubmit={submit} data-testid="booking-form" className="mt-6 space-y-3">
              <FieldInput icon={UserIcon} value={profile.patient_name}
                onChange={(v) => setProfile((s) => ({ ...s, patient_name: v }))}
                placeholder="Full name" testid="patient-name" required />
              <FieldInput icon={Mail} type="email" value={profile.patient_email}
                onChange={(v) => setProfile((s) => ({ ...s, patient_email: v }))}
                placeholder="Email address" testid="patient-email" required />
              <FieldInput icon={Phone} value={profile.patient_phone}
                onChange={(v) => setProfile((s) => ({ ...s, patient_phone: v }))}
                placeholder="WhatsApp phone, +31 6…" testid="patient-phone" required />
              <textarea data-testid="patient-reason" rows={3} value={profile.reason}
                onChange={(e) => setProfile((s) => ({ ...s, reason: e.target.value }))}
                placeholder="What brings you in? (optional)"
                className="w-full bg-white border border-[#E5E7E2] focus:border-[#D4A373] focus:outline-none focus:ring-4 focus:ring-[#D4A373]/15 rounded-2xl px-4 py-3 text-sm resize-none transition-all" />
            </form>

            {/* Sticky CTA */}
            <div className="mt-6">
              <button
                type="button" onClick={submit} disabled={submitting} data-testid="confirm-booking"
                className="group relative w-full h-14 rounded-full bg-[#023020] hover:bg-[#0a3a26] text-white font-semibold text-base transition-all shadow-[0_15px_40px_-10px_rgba(2,48,32,0.55)] hover:shadow-[0_20px_50px_-10px_rgba(2,48,32,0.65)] overflow-hidden active:scale-[0.98]"
              >
                <span aria-hidden className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-[#D4A373]/30 to-transparent" />
                <span className="relative inline-flex items-center justify-center gap-2">
                  {submitting ? "Booking…" : <>Confirm appointment {selected.price ? `· €${selected.price.toFixed(0)}` : ""}</>}
                </span>
              </button>
              <p className="text-[11px] text-[#023020]/55 text-center pt-2.5">
                <ShieldCheck className="w-3 h-3 inline mr-1 text-[#D4A373]" />
                Secure · we&apos;ll confirm via email or WhatsApp.
              </p>
            </div>
          </div>
        </ScreenTransition>
      </AppShell>
    );
  }

  /* ---------- TIME pick screen ---------- */
  const activeSlots = activeDay ? (groupedByDay[activeDay] || []) : [];
  return (
    <AppShell>
      <ScreenTransition id="time">
        <div className="px-6 pt-2 pb-6">
          <button onClick={() => nav("/book")} data-testid="back-to-clinics"
            className="inline-flex items-center gap-1.5 text-sm text-[#023020]/65 hover:text-[#023020] active:scale-95 transition">
            <ArrowLeft className="w-4 h-4" /> Clinics
          </button>

          <div className="mt-3">
            <h1 className="font-display text-[26px] leading-tight font-medium tracking-tight text-[#023020]">
              {clinic?.name || "Loading…"}
            </h1>
            {clinic?.city && (
              <p className="text-xs text-[#023020]/60 mt-1 inline-flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#D4A373]" />
                {clinic.city}{clinic.address ? ` · ${clinic.address}` : ""}
              </p>
            )}
          </div>

          {/* Day pills */}
          {days.length > 0 && (
            <div className="mt-6 -mx-6 px-6 flex gap-2 overflow-x-auto no-scrollbar">
              {days.map((d) => {
                const dt = new Date(d);
                const active = d === activeDay;
                return (
                  <button
                    key={d}
                    data-testid={`day-${d}`}
                    onClick={() => setActiveDay(d)}
                    className={`shrink-0 px-3 h-16 w-16 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 active:scale-95 ${
                      active
                        ? "bg-[#023020] text-white shadow-[0_10px_25px_-8px_rgba(2,48,32,0.55)]"
                        : "bg-white border border-[#E5E7E2] text-[#023020] hover:border-[#D4A373]"
                    }`}
                  >
                    <span className={`text-[9px] uppercase tracking-[0.18em] font-bold ${active ? "text-[#D4A373]" : "text-[#023020]/45"}`}>
                      {dt.toLocaleDateString([], { weekday: "short" })}
                    </span>
                    <span className="font-display text-lg leading-none mt-0.5 tabular-nums">
                      {dt.getDate()}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Times */}
          <div className="mt-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-base font-medium text-[#023020]">
                {activeDay ? new Date(activeDay).toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" }) : "Pick a day"}
              </h2>
              <span className="text-[10px] tracking-[0.18em] uppercase font-bold text-[#D4A373] inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4A373] animate-pulse" /> Live
              </span>
            </div>

            {days.length === 0 ? (
              <div className="mt-5 bg-white rounded-3xl border border-dashed border-[#D4A373]/60 p-10 text-center text-sm text-[#023020]/65">
                <CalIcon className="w-6 h-6 text-[#D4A373] mx-auto" />
                <p className="mt-3">No availability yet.</p>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {activeSlots.map((s, i) => {
                  const isSelected = selected?.id === s.id;
                  return (
                    <motion.button
                      key={s.id}
                      data-testid={`slot-${s.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.025 }}
                      onClick={() => { setSelected(s); setStep("form"); }}
                      className={`relative h-14 rounded-2xl text-sm font-semibold tabular-nums transition-all duration-200 active:scale-95 ${
                        isSelected
                          ? "bg-[#023020] text-white shadow-[0_10px_25px_-8px_rgba(2,48,32,0.55)]"
                          : "bg-white border border-[#E5E7E2] hover:border-[#D4A373] text-[#023020]"
                      }`}
                    >
                      {new Date(s.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                    </motion.button>
                  );
                })}
                {activeSlots.length === 0 && (
                  <div className="col-span-3 bg-white rounded-2xl border border-dashed border-[#E5E7E2] p-6 text-center text-xs text-[#023020]/55">
                    No times on this day. Try another day.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </ScreenTransition>
    </AppShell>
  );
}

/* ===================================================================== */
/* SCREEN 3 — My Visits (Appointments tab)                                */
/* ===================================================================== */
export function BookingAppointments() {
  const [list, setList] = useState(() => readJSON(LS_APPTS, []));
  const upcoming = list.filter((a) => new Date(a.when) > new Date());
  const past = list.filter((a) => new Date(a.when) <= new Date());

  return (
    <AppShell>
      <ScreenTransition id="appointments">
        <div className="px-6 pt-2 pb-6">
          <div className="flex items-center justify-between">
            <Logo size="sm" />
            <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">My visits</span>
          </div>

          <h1 className="font-display mt-6 text-[32px] leading-tight font-medium tracking-tight text-[#023020]">
            Your appointments.
          </h1>
          <p className="mt-1.5 text-sm text-[#023020]/60">Everything you&apos;ve booked, all in one place.</p>

          {list.length === 0 && (
            <div className="mt-7 bg-white rounded-3xl border border-dashed border-[#D4A373]/60 p-8 text-center">
              <CalIcon className="w-7 h-7 text-[#D4A373] mx-auto" />
              <p className="mt-3 text-sm text-[#023020]/70">No appointments yet.</p>
              <Link to="/book" data-testid="empty-book-now"
                className="mt-4 inline-block h-11 px-5 rounded-full bg-[#023020] hover:bg-[#0a3a26] text-white text-sm font-semibold leading-[44px] transition active:scale-95">
                Book now
              </Link>
            </div>
          )}

          {upcoming.length > 0 && (
            <div className="mt-7">
              <p className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#D4A373]">Upcoming</p>
              <div className="mt-3 space-y-2.5">
                {upcoming.map((a, i) => <ApptCard key={a.id} a={a} delay={i * 0.06} />)}
              </div>
            </div>
          )}

          {past.length > 0 && (
            <div className="mt-7">
              <p className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#023020]/45">Past visits</p>
              <div className="mt-3 space-y-2.5">
                {past.map((a, i) => <ApptCard key={a.id} a={a} past delay={i * 0.06} />)}
              </div>
              <button onClick={() => { writeJSON(LS_APPTS, []); setList([]); }}
                data-testid="clear-history"
                className="mt-4 text-xs text-[#023020]/45 hover:text-[#023020]/70">
                Clear history
              </button>
            </div>
          )}
        </div>
      </ScreenTransition>
    </AppShell>
  );
}

function ApptCard({ a, past, delay = 0 }) {
  const dt = new Date(a.when);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay }}
      className={`bg-white rounded-3xl border ${past ? "border-[#E5E7E2] opacity-80" : "border-[#E5E7E2] hover:border-[#D4A373]"} p-4 flex items-center gap-3 transition-all`}
    >
      <div className={`w-14 rounded-2xl ${past ? "bg-[#FBFBF9] border border-[#E5E7E2]" : "bg-[#023020] text-white"} grid place-items-center shrink-0 py-2`}>
        <span className={`text-[9px] uppercase tracking-widest font-bold ${past ? "text-[#023020]/45" : "text-[#D4A373]"}`}>
          {dt.toLocaleDateString([], { month: "short" })}
        </span>
        <span className={`font-display text-xl leading-none tabular-nums ${past ? "text-[#023020]" : "text-white"}`}>{dt.getDate()}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-display text-base text-[#023020] truncate">{a.clinic}</p>
        <p className="text-[11px] text-[#023020]/55 truncate">{a.provider} · {a.procedure}</p>
        <p className="text-[11px] text-[#9C7240] font-semibold mt-0.5 tabular-nums">
          {dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
        </p>
      </div>
      {a.price > 0 && (
        <span className="font-display text-base text-[#023020] tabular-nums shrink-0">€{Number(a.price).toFixed(0)}</span>
      )}
    </motion.div>
  );
}

/* ===================================================================== */
/* SCREEN 4 — Clinic info tab                                             */
/* ===================================================================== */
export function BookingClinicInfo() {
  const [clinics, setClinics] = useState(null);
  useEffect(() => {
    axios.get(`${API}/public/clinics`).then((r) => setClinics(r.data)).catch(() => setClinics([]));
  }, []);
  return (
    <AppShell>
      <ScreenTransition id="clinics-info">
        <div className="px-6 pt-2 pb-6">
          <div className="flex items-center justify-between">
            <Logo size="sm" />
            <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">Clinics</span>
          </div>

          <h1 className="font-display mt-6 text-[32px] leading-tight font-medium tracking-tight text-[#023020]">
            Aurora clinics.
          </h1>
          <p className="mt-1.5 text-sm text-[#023020]/60">Hand-picked dental professionals across the Netherlands.</p>

          <div className="mt-6 space-y-3">
            {(clinics || []).map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.06 }}
                className="bg-white rounded-3xl border border-[#E5E7E2] p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-[#023020] text-white grid place-items-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-lg text-[#023020]">{c.name}</p>
                    <p className="text-xs text-[#023020]/55 mt-0.5">{[c.city, c.address].filter(Boolean).join(" · ")}</p>
                    <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-[#9C7240]">
                      <Star className="w-3 h-3 fill-[#D4A373] text-[#D4A373]" /> 4.9 · {c.open_slots} open slots
                    </div>
                  </div>
                  <Link to={`/book/c/${c.id}`} data-testid={`info-book-${c.id}`}
                    className="text-xs font-semibold text-[#9C7240] hover:text-[#023020] inline-flex items-center gap-1 active:scale-95">
                    Book <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </motion.div>
            ))}
            {clinics?.length === 0 && (
              <div className="bg-white rounded-3xl border border-dashed border-[#D4A373]/60 p-8 text-center text-sm text-[#023020]/60">
                No clinics published yet.
              </div>
            )}
            {clinics === null && [0, 1].map((i) => (
              <div key={i} className="h-24 rounded-3xl bg-white border border-[#E5E7E2] animate-pulse" />
            ))}
          </div>
        </div>
      </ScreenTransition>
    </AppShell>
  );
}

/* ===================================================================== */
/* SCREEN 5 — Profile tab                                                 */
/* ===================================================================== */
export function BookingProfile() {
  const [profile, setProfile] = useState(() => readJSON(LS_PROFILE, { patient_name: "", patient_email: "", patient_phone: "" }));
  const [saved, setSaved] = useState(false);
  const onSave = () => {
    writeJSON(LS_PROFILE, profile);
    setSaved(true);
    toast.success("Profile saved");
    setTimeout(() => setSaved(false), 1500);
  };
  const initials = (profile.patient_name || "AU").split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();

  return (
    <AppShell>
      <ScreenTransition id="profile">
        <div className="px-6 pt-2 pb-6">
          <div className="flex items-center justify-between">
            <Logo size="sm" />
            <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">Profile</span>
          </div>

          <div className="mt-7 flex flex-col items-center">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
              className="w-24 h-24 rounded-full bg-gradient-to-br from-[#023020] to-[#0a3a26] text-white font-display text-3xl grid place-items-center shadow-[0_15px_40px_-12px_rgba(2,48,32,0.55)] relative"
            >
              <span aria-hidden className="absolute inset-1 rounded-full border border-[#D4A373]/40 pointer-events-none" />
              {initials}
            </motion.div>
            <p className="font-display mt-4 text-xl text-[#023020]">{profile.patient_name || "Your profile"}</p>
            <p className="text-xs text-[#023020]/55 mt-0.5">{profile.patient_email || "Add your details to book faster"}</p>
          </div>

          <div className="mt-7 space-y-3">
            <FieldInput icon={UserIcon} value={profile.patient_name}
              onChange={(v) => setProfile((s) => ({ ...s, patient_name: v }))}
              placeholder="Full name" testid="profile-name" />
            <FieldInput icon={Mail} type="email" value={profile.patient_email}
              onChange={(v) => setProfile((s) => ({ ...s, patient_email: v }))}
              placeholder="Email address" testid="profile-email" />
            <FieldInput icon={Phone} value={profile.patient_phone}
              onChange={(v) => setProfile((s) => ({ ...s, patient_phone: v }))}
              placeholder="WhatsApp phone, +31 6…" testid="profile-phone" />

            <button onClick={onSave} data-testid="save-profile"
              className="w-full h-13 mt-3 py-3.5 rounded-full bg-[#023020] hover:bg-[#0a3a26] text-white font-semibold text-sm transition-all shadow-[0_10px_30px_-10px_rgba(2,48,32,0.55)] active:scale-[0.98]">
              {saved ? "Saved ✓" : "Save profile"}
            </button>
          </div>

          <div className="mt-8 rounded-3xl bg-[#023020] text-white p-5 relative overflow-hidden">
            <div aria-hidden className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-50"
                 style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.45), transparent 70%)" }} />
            <div className="relative">
              <p className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">For clinics</p>
              <p className="font-display text-lg mt-1.5">Own a dental clinic?</p>
              <p className="text-xs text-white/65 mt-1 leading-relaxed">
                Aurora is the all-in-one ops platform for dental owners — bookings, invoicing, AI assistant.
              </p>
              <Link to="/" data-testid="cta-owner"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#D4A373] hover:text-white">
                Open Aurora dashboard <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </ScreenTransition>
    </AppShell>
  );
}

/* ---------- Reusable input ---------- */
function FieldInput({ icon: Icon, value, onChange, placeholder, testid, type = "text", required }) {
  return (
    <div className="relative">
      <Icon className="w-4 h-4 text-[#D4A373] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        data-testid={testid} type={type} required={required}
        value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full bg-white border border-[#E5E7E2] focus:border-[#D4A373] focus:outline-none focus:ring-4 focus:ring-[#D4A373]/15 rounded-2xl h-12 pl-11 pr-3.5 text-sm transition-all placeholder-[#023020]/35"
      />
    </div>
  );
}
