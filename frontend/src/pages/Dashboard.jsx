import React, { useEffect, useState } from "react";
import { Outlet, NavLink, Routes, Route } from "react-router-dom";
import Sidebar from "@/components/dashboard/Sidebar";
import Overview from "@/components/dashboard/views/Overview";
import Performance from "@/components/dashboard/views/Performance";
import Revenue from "@/components/dashboard/views/Revenue";
import Appointments from "@/components/dashboard/views/Appointments";
import Invoices from "@/components/dashboard/views/Invoices";
import DemoLeadPrompt from "@/components/dashboard/DemoLeadPrompt";
import { LeadDialogProvider } from "@/components/aurora/LeadDialog";

export default function Dashboard() {
  return (
    <LeadDialogProvider>
      <div data-testid="dashboard-page" className="min-h-screen bg-[#FBFBF9] text-[#023020] flex">
        <Sidebar />
        <main className="flex-1 min-w-0">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="performance" element={<Performance />} />
            <Route path="revenue" element={<Revenue />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="invoices" element={<Invoices />} />
          </Routes>
        </main>
        <DemoLeadPrompt />
      </div>
    </LeadDialogProvider>
  );
}
