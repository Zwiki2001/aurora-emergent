import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "@/components/dashboard/Sidebar";
import Overview from "@/components/dashboard/views/Overview";
import Performance from "@/components/dashboard/views/Performance";
import Revenue from "@/components/dashboard/views/Revenue";
import Appointments from "@/components/dashboard/views/Appointments";
import Invoices from "@/components/dashboard/views/Invoices";
import InvoiceDetail from "@/components/dashboard/views/InvoiceDetail";
import Clinics from "@/components/dashboard/views/Clinics";
import Availability from "@/components/dashboard/views/Availability";
import DemoLeadPrompt from "@/components/dashboard/DemoLeadPrompt";
import AssistantWidget from "@/components/dashboard/AssistantWidget";
import { LeadDialogProvider } from "@/components/aurora/LeadDialog";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ClinicsContext = React.createContext({ clinics: [], reload: () => {} });
export const useClinics = () => React.useContext(ClinicsContext);

export default function Dashboard() {
  const [clinics, setClinics] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const reload = async () => {
    try {
      const { data } = await axios.get(`${API}/clinics`);
      setClinics(data);
    } catch {
      setClinics([]);
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => { reload(); }, []);

  // Refetch when the clinics page redirects back, by listening to route changes
  useEffect(() => {
    const onFocus = () => reload();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  return (
    <LeadDialogProvider>
      <ClinicsContext.Provider value={{ clinics, reload, loaded }}>
        <div data-testid="dashboard-page" className="min-h-screen bg-[#FBFBF9] text-[#023020] flex">
          <Sidebar clinicsCount={clinics.length} />
          <main className="flex-1 min-w-0">
            <Routes>
              <Route index element={<Overview hasClinics={clinics.length > 0} loaded={loaded} />} />
              <Route path="performance" element={<GuardedView hasClinics={clinics.length > 0} loaded={loaded}><Performance /></GuardedView>} />
              <Route path="revenue" element={<GuardedView hasClinics={clinics.length > 0} loaded={loaded}><Revenue /></GuardedView>} />
              <Route path="appointments" element={<GuardedView hasClinics={clinics.length > 0} loaded={loaded}><Appointments /></GuardedView>} />
              <Route path="invoices" element={<GuardedView hasClinics={clinics.length > 0} loaded={loaded}><Invoices /></GuardedView>} />
              <Route path="invoices/:id" element={<GuardedView hasClinics={clinics.length > 0} loaded={loaded}><InvoiceDetail /></GuardedView>} />
              <Route path="clinics" element={<Clinics />} />
              <Route path="availability" element={<Availability />} />
            </Routes>
          </main>
          <DemoLeadPrompt />
          <AssistantWidget />
        </div>
      </ClinicsContext.Provider>
    </LeadDialogProvider>
  );
}

function GuardedView({ hasClinics, loaded, children }) {
  const nav = useNavigate();
  if (!loaded) return null;
  if (!hasClinics) {
    return (
      <div className="px-6 lg:px-10 py-10">
        <div className="bg-white rounded-3xl border border-dashed border-[#D4A373]/60 p-12 text-center max-w-xl mx-auto">
          <h2 className="font-display text-2xl text-[#023020] font-medium">No clinics yet.</h2>
          <p className="mt-3 text-[#023020]/65">Add a clinic to unlock this view.</p>
          <button
            onClick={() => nav("/dashboard/clinics")}
            data-testid="guarded-add-clinic"
            className="mt-6 h-11 px-5 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white font-medium"
          >
            Add a clinic
          </button>
        </div>
      </div>
    );
  }
  return children;
}
