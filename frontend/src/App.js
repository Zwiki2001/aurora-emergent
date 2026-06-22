import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/auth/AuthContext";
import ProtectedRoute from "@/auth/ProtectedRoute";
import Login from "@/auth/Login";
import Signup from "@/auth/Signup";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import {
  BookingClinicPicker,
  BookingClinicPage,
  BookingAppointments,
  BookingClinicInfo,
  BookingProfile,
} from "@/pages/Booking";
import { Toaster } from "@/components/ui/sonner";

function PublicOnly({ children }) {
  const { status } = useAuth();
  if (status === "authed") return <Navigate to="/dashboard" replace />;
  return children;
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
            <Route path="/signup" element={<PublicOnly><Signup /></PublicOnly>} />
            <Route path="/book" element={<BookingClinicPicker />} />
            <Route path="/book/appointments" element={<BookingAppointments />} />
            <Route path="/book/clinic" element={<BookingClinicInfo />} />
            <Route path="/book/profile" element={<BookingProfile />} />
            <Route path="/book/c/:clinic_id" element={<BookingClinicPage />} />
            <Route path="/book/:clinic_id" element={<Navigate to="/book" replace />} />
            <Route path="/" element={<ProtectedRoute><Landing /></ProtectedRoute>} />
            <Route path="/dashboard/*" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </div>
  );
}

export default App;
