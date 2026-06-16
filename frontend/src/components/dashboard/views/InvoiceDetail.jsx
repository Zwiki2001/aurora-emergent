import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Download, Printer } from "lucide-react";
import Topbar from "@/components/dashboard/Topbar";
import { Button } from "@/components/ui/button";
import { api, StatusPill } from "@/components/dashboard/utils";
import Logo from "@/components/aurora/Logo";

const fmtEUR = (n) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n ?? 0);
const TOKEN_KEY = "aurora_token";

export default function InvoiceDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [inv, setInv] = useState(null);
  const [error, setError] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setInv(null);
    setError(false);
    api.get(`/dashboard/invoices/${id}`)
      .then((r) => setInv(r.data))
      .catch(() => setError(true));
  }, [id]);

  const download = async () => {
    setDownloading(true);
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const res = await fetch(
        `${process.env.REACT_APP_BACKEND_URL}/api/dashboard/invoices/${id}/pdf`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${inv?.number || "invoice"}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Invoice downloaded.");
    } catch {
      toast.error("Could not download invoice. Try again.");
    } finally {
      setDownloading(false);
    }
  };

  if (error) {
    return (
      <>
        <Topbar title="Invoice" subtitle="Detail" />
        <div className="px-6 lg:px-10 py-10">
          <div className="bg-white rounded-2xl border border-[#E5E7E2] p-10 text-center max-w-lg mx-auto">
            <h3 className="font-display text-2xl text-[#023020]">Invoice not found.</h3>
            <Button onClick={() => nav("/dashboard/invoices")} className="mt-6 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to invoices
            </Button>
          </div>
        </div>
      </>
    );
  }

  if (!inv) {
    return (
      <>
        <Topbar title="Loading invoice…" />
        <div className="px-6 lg:px-10 py-10">
          <div className="bg-white rounded-3xl border border-[#E5E7E2] p-10 max-w-4xl mx-auto h-[60vh] animate-pulse" />
        </div>
      </>
    );
  }

  return (
    <>
      <Topbar
        title={`Invoice ${inv.number}`}
        subtitle={`Issued ${inv.issued} · due ${inv.due}`}
        right={
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <Button
              data-testid="back-to-invoices"
              variant="ghost"
              onClick={() => nav("/dashboard/invoices")}
              className="rounded-full text-[#023020] hover:bg-[#023020]/5"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" /> All invoices
            </Button>
            <div className="flex items-center gap-2">
              <Button
                data-testid="print-invoice"
                variant="outline"
                onClick={() => window.print()}
                className="rounded-full h-10 border-[#E5E7E2] text-[#023020] hover:border-[#D4A373]"
              >
                <Printer className="w-3.5 h-3.5 mr-1.5" /> Print
              </Button>
              <Button
                data-testid="download-invoice"
                onClick={download}
                disabled={downloading}
                className="rounded-full h-10 bg-[#023020] hover:bg-[#023020]/90 text-white px-5 font-medium shadow-sm hover:shadow-md transition-all"
              >
                <Download className="w-3.5 h-3.5 mr-1.5" />
                {downloading ? "Preparing…" : "Download PDF"}
              </Button>
            </div>
          </div>
        }
      />

      <div className="px-6 lg:px-10 py-8 print:p-0 print:py-0">
        <article
          data-testid="invoice-detail"
          className="bg-white rounded-3xl border border-[#E5E7E2] max-w-4xl mx-auto overflow-hidden print:rounded-none print:border-0 print:shadow-none"
        >
          {/* Top band */}
          <div className="relative px-10 lg:px-14 pt-12 pb-8">
            <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 aurora-gold-line" />
            <div className="flex items-start justify-between gap-6">
              <Logo size="lg" />
              <div className="text-right">
                <p className="text-[10px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">Invoice</p>
                <h1 className="font-display text-3xl lg:text-4xl text-[#023020] mt-1 tabular-nums">{inv.number}</h1>
                <div className="mt-3"><StatusPill status={inv.status} /></div>
              </div>
            </div>
          </div>

          <div className="h-px bg-[#D4A373]" />

          {/* From / To */}
          <div className="px-10 lg:px-14 py-10 grid sm:grid-cols-2 gap-10">
            <div data-testid="invoice-from">
              <p className="text-[10px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">From</p>
              <p className="font-display text-lg font-medium text-[#023020] mt-2">{inv.clinic.name}</p>
              <address className="not-italic text-sm text-[#023020]/70 leading-relaxed mt-1">
                {inv.clinic.address}<br />
                {inv.clinic.postal_code} {inv.clinic.city}<br />
                {inv.clinic.country}
              </address>
              <dl className="mt-4 text-[13px] text-[#023020]/75 space-y-1">
                <Meta label="KVK" value={inv.clinic.kvk} />
                <Meta label="BTW" value={inv.clinic.btw} />
                <Meta label="IBAN" value={inv.clinic.iban} />
                <Meta label="Phone" value={inv.clinic.phone} />
                <Meta label="Email" value={inv.clinic.email} />
              </dl>
            </div>

            <div data-testid="invoice-to">
              <p className="text-[10px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">Bill to</p>
              <p className="font-display text-lg font-medium text-[#023020] mt-2">{inv.patient.name}</p>
              <address className="not-italic text-sm text-[#023020]/70 leading-relaxed mt-1">
                {inv.patient.address.line1}<br />
                {inv.patient.address.postal_code} {inv.patient.address.city}<br />
                {inv.patient.address.country}
              </address>
              <dl className="mt-4 text-[13px] text-[#023020]/75 space-y-1">
                <Meta label="Provider" value={inv.provider.name} />
                <Meta label="Treatment" value={inv.appointment.procedure} />
                <Meta label="Treatment date" value={inv.appointment.date} />
              </dl>
            </div>
          </div>

          {/* Dates strip */}
          <div className="mx-10 lg:mx-14 border-y border-[#E5E7E2] py-5 grid grid-cols-2 sm:grid-cols-4 gap-6">
            <MetaTile label="Invoice number" value={inv.number} />
            <MetaTile label="Issue date" value={inv.issued} />
            <MetaTile label="Due date" value={inv.due} />
            <MetaTile label="Currency" value={inv.currency} />
          </div>

          {/* Line items */}
          <div className="px-10 lg:px-14 pt-8" data-testid="invoice-items">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#023020] text-[#D4A373]">
                  <th className="text-left text-[10px] uppercase tracking-wider font-bold px-4 py-3 rounded-l-xl">Description</th>
                  <th className="text-right text-[10px] uppercase tracking-wider font-bold px-2 py-3">Qty</th>
                  <th className="text-right text-[10px] uppercase tracking-wider font-bold px-2 py-3">Unit (excl.)</th>
                  <th className="text-right text-[10px] uppercase tracking-wider font-bold px-2 py-3">BTW</th>
                  <th className="text-right text-[10px] uppercase tracking-wider font-bold px-2 py-3">Subtotal (excl.)</th>
                  <th className="text-right text-[10px] uppercase tracking-wider font-bold px-4 py-3 rounded-r-xl">Total (incl.)</th>
                </tr>
              </thead>
              <tbody>
                {inv.line_items.map((l, i) => (
                  <tr key={i} data-testid={`item-${i}`} className="border-b border-[#E5E7E2] last:border-0">
                    <td className="px-4 py-4 text-[#023020] font-medium">{l.description}</td>
                    <td className="px-2 py-4 text-right tabular-nums text-[#023020]/85">{l.quantity}</td>
                    <td className="px-2 py-4 text-right tabular-nums text-[#023020]/85">{fmtEUR(l.unit_price_excl)}</td>
                    <td className="px-2 py-4 text-right tabular-nums text-[#023020]/65">{Math.round(l.vat_rate * 100)}%</td>
                    <td className="px-2 py-4 text-right tabular-nums text-[#023020]/85">{fmtEUR(l.subtotal_excl)}</td>
                    <td className="px-4 py-4 text-right tabular-nums text-[#023020] font-medium">{fmtEUR(l.total_incl)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="px-10 lg:px-14 pt-8 pb-2 flex justify-end">
            <div data-testid="invoice-totals" className="w-full sm:w-80 bg-[#FBFBF9] rounded-2xl p-5 border border-[#E5E7E2]">
              <Row label="Subtotal (excl. BTW)" value={fmtEUR(inv.subtotal_excl)} />
              <Row label={`BTW ${Math.round(inv.vat_rate * 100)}%`} value={fmtEUR(inv.vat_total)} />
              <div className="h-px bg-[#D4A373]/60 my-3" />
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] tracking-[0.24em] uppercase font-bold text-[#023020]/65">Total · incl. BTW</span>
                <span data-testid="total-amount" className="font-display text-2xl font-medium text-[#023020] tabular-nums">{fmtEUR(inv.total_incl)}</span>
              </div>
            </div>
          </div>

          {/* Payment note */}
          <div className="px-10 lg:px-14 pt-8 pb-10">
            <p className="text-[10px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">Payment</p>
            <p className="mt-2 text-sm text-[#023020]/75 leading-relaxed max-w-2xl">
              Please transfer <span className="font-medium text-[#023020]">{fmtEUR(inv.total_incl)}</span> to{" "}
              <span className="font-mono text-[#023020]">{inv.clinic.iban}</span> ({inv.clinic.name}) by{" "}
              <span className="font-medium text-[#023020]">{inv.due}</span>. Reference: <span className="font-mono text-[#023020]">{inv.number}</span>.
            </p>
            <p className="mt-3 text-xs text-[#023020]/55 leading-relaxed max-w-2xl">{inv.notes}</p>
          </div>

          {/* Footer */}
          <div className="px-10 lg:px-14 py-5 border-t border-[#E5E7E2] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#023020]/55">
            <span>{inv.clinic.name} · KVK {inv.clinic.kvk} · BTW {inv.clinic.btw}</span>
            <span className="text-[#D4A373]">aurora-dental.app · invoicing</span>
          </div>
        </article>
      </div>
    </>
  );
}

function Meta({ label, value }) {
  return (
    <div className="flex">
      <dt className="w-16 text-[#023020]/45">{label}</dt>
      <dd className="font-mono text-[#023020]/85 tabular-nums">{value}</dd>
    </div>
  );
}

function MetaTile({ label, value }) {
  return (
    <div>
      <p className="text-[9px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">{label}</p>
      <p className="font-display text-base text-[#023020] mt-1 tabular-nums">{value}</p>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between py-1.5">
      <span className="text-sm text-[#023020]/65">{label}</span>
      <span className="text-sm font-medium text-[#023020] tabular-nums">{value}</span>
    </div>
  );
}
