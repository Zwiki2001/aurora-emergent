import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Plus, Building2, Trash2, MapPin } from "lucide-react";
import Topbar from "@/components/dashboard/Topbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { useClinics } from "@/pages/Dashboard";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Clinics() {
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", city: "", address: "", chairs: 3 });
  const [submitting, setSubmitting] = useState(false);
  const { reload: reloadGlobal } = useClinics();

  const load = async () => {
    try {
      const { data } = await axios.get(`${API}/clinics`);
      setItems(data);
    } catch {
      toast.error("Could not load clinics.");
      setItems([]);
    }
  };

  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Please give the clinic a name.");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API}/clinics`, {
        name: form.name.trim(),
        city: form.city.trim() || null,
        address: form.address.trim() || null,
        chairs: Number(form.chairs) || 3,
      });
      toast.success(`${form.name} added.`);
      setOpen(false);
      setForm({ name: "", city: "", address: "", chairs: 3 });
      load();
      reloadGlobal();
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not add clinic.");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id, name) => {
    if (!window.confirm(`Remove ${name}? This can't be undone.`)) return;
    try {
      await axios.delete(`${API}/clinics/${id}`);
      toast.success(`${name} removed.`);
      load();
      reloadGlobal();
    } catch {
      toast.error("Could not remove clinic.");
    }
  };

  return (
    <>
      <Topbar
        title="Clinics"
        subtitle="Manage the locations connected to your Aurora workspace."
        right={
          <Button
            data-testid="add-clinic-btn"
            onClick={() => setOpen(true)}
            className="rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white h-10 px-5 font-medium"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Add clinic
          </Button>
        }
      />

      <div className="px-6 lg:px-10 py-8">
        {items === null && (
          <div className="text-sm text-[#023020]/55">Loading clinics…</div>
        )}

        {items && items.length === 0 && (
          <EmptyState onAdd={() => setOpen(true)} />
        )}

        {items && items.length > 0 && (
          <div data-testid="clinic-grid" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((c) => (
              <article
                key={c.id}
                data-testid={`clinic-card-${c.id}`}
                className="group bg-white rounded-2xl border border-[#E5E7E2] p-6 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(2,48,32,0.08)] hover:border-[#D4A373]/50 transition-all"
              >
                <div className="flex items-start justify-between">
                  <span className="w-11 h-11 rounded-xl bg-[#023020] text-white grid place-items-center">
                    <Building2 className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  <button
                    aria-label="Delete clinic"
                    data-testid={`delete-clinic-${c.id}`}
                    onClick={() => remove(c.id, c.name)}
                    className="opacity-0 group-hover:opacity-100 text-[#023020]/45 hover:text-rose-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-display mt-5 text-xl font-medium text-[#023020]">{c.name}</h3>
                {c.city && (
                  <p className="mt-1 text-sm text-[#023020]/65 inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D4A373]" /> {c.city}
                  </p>
                )}
                {c.address && <p className="mt-1 text-xs text-[#023020]/55">{c.address}</p>}
                <div className="mt-5 pt-4 border-t border-[#E5E7E2] flex items-center justify-between">
                  <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/55">Chairs</span>
                  <span className="font-display text-xl text-[#023020] tabular-nums">{c.chairs}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-testid="add-clinic-dialog" className="bg-white border border-[#E5E7E2] rounded-3xl p-8 max-w-md">
          <DialogHeader>
            <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">New clinic</span>
            <DialogTitle className="font-display text-2xl font-medium text-[#023020] mt-1">Add a clinic to your workspace</DialogTitle>
            <DialogDescription className="text-[#023020]/65">
              You can add as many as you like — Aurora will roll them up automatically.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={add} className="space-y-4 mt-2">
            <Field label="Clinic name" required testid="clinic-name">
              <Input
                data-testid="clinic-name-input" required value={form.name}
                onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                placeholder="Aurora Downtown"
                className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="City" testid="clinic-city">
                <Input
                  data-testid="clinic-city-input" value={form.city}
                  onChange={(e) => setForm((s) => ({ ...s, city: e.target.value }))}
                  placeholder="Casablanca"
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11"
                />
              </Field>
              <Field label="Chairs" testid="clinic-chairs">
                <Input
                  data-testid="clinic-chairs-input" type="number" min={1} max={40}
                  value={form.chairs}
                  onChange={(e) => setForm((s) => ({ ...s, chairs: e.target.value }))}
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11 tabular-nums"
                />
              </Field>
            </div>
            <Field label="Address (optional)" testid="clinic-address">
              <Input
                data-testid="clinic-address-input" value={form.address}
                onChange={(e) => setForm((s) => ({ ...s, address: e.target.value }))}
                placeholder="14 Boulevard Anfa"
                className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11"
              />
            </Field>
            <Button
              type="submit" data-testid="submit-clinic" disabled={submitting}
              className="w-full h-12 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white font-medium"
            >
              {submitting ? "Adding…" : "Add clinic"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Field({ label, required, children, testid }) {
  return (
    <div data-testid={`field-${testid}`} className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wider text-[#023020]/70">
        {label}{required && <span className="text-[#D4A373] ml-0.5">*</span>}
      </Label>
      {children}
    </div>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div data-testid="clinics-empty" className="bg-white rounded-3xl border border-dashed border-[#D4A373]/60 p-12 lg:p-16 text-center max-w-2xl mx-auto relative overflow-hidden">
      <div aria-hidden className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full opacity-50 pointer-events-none"
           style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.22), transparent 70%)" }} />
      <div className="relative">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[#023020] text-white grid place-items-center">
          <Building2 className="w-6 h-6" strokeWidth={1.5} />
        </div>
        <h2 className="font-display mt-6 text-3xl font-medium text-[#023020]">Let&apos;s add your first clinic.</h2>
        <p className="mt-3 text-[#023020]/65 max-w-md mx-auto leading-relaxed">
          Aurora unlocks your daily revenue, appointments and no-show insights as soon as
          you connect a clinic. You can add more later.
        </p>
        <Button
          onClick={onAdd}
          data-testid="empty-add-clinic-btn"
          className="mt-7 h-12 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white px-6 font-medium shadow-sm hover:shadow-md transition-all"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Add my first clinic
        </Button>
        <p className="mt-4 text-xs text-[#023020]/55">No credit card required.</p>
      </div>
    </div>
  );
}
