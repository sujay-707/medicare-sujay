
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";

// Authentication
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminDoctorsPage from "./pages/admin/DoctorsPage";
import AdminPatientsPage from "./pages/admin/PatientsPage";
import AdminAppointmentsPage from "./pages/admin/AppointmentsPage";
import AdminPharmacyPage from "./pages/admin/PharmacyPage";
import LabTestsPage from "./pages/admin/LabTestsPage";
import ReportsPage from "./pages/admin/ReportsPage";

// Doctor
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorAppointmentsPage from "./pages/doctor/AppointmentsPage";
import DoctorPatientsPage from "./pages/doctor/PatientsPage";
import PatientDetailsPage from "./pages/doctor/PatientDetailsPage";
import DoctorPrescriptionsPage from "./pages/doctor/PrescriptionsPage";
import LabRequestsPage from "./pages/doctor/LabRequestsPage";
import SchedulePage from "./pages/doctor/SchedulePage";

// Patient
import PatientDashboard from "./pages/patient/PatientDashboard";
import BookAppointmentPage from "./pages/patient/BookAppointmentPage";
import MyAppointmentsPage from "./pages/patient/MyAppointmentsPage";
import PatientPrescriptionsPage from "./pages/patient/PrescriptionsPage";
import LabReportsPage from "./pages/patient/LabReportsPage";
import PatientPharmacyPage from "./pages/patient/PharmacyPage";
import OrderHistoryPage from "./pages/patient/OrderHistoryPage";

// Pharmacist
import PharmacistDashboard from "./pages/pharmacist/PharmacistDashboard";
import InventoryPage from "./pages/pharmacist/InventoryPage";
import PharmacistOrdersPage from "./pages/pharmacist/OrdersPage";
import PharmacistPrescriptionsPage from "./pages/pharmacist/PrescriptionsPage";
import DispensingPage from "./pages/pharmacist/DispensingPage";
import StockAlertsPage from "./pages/pharmacist/StockAlertsPage";
import LabManagementPage from "./pages/pharmacist/LabManagementPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin routes */}
        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route
            path="/admin"
            element={<Navigate to="/admin/dashboard" replace />}
          />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<AdminDoctorsPage />} />
          <Route path="/admin/patients" element={<AdminPatientsPage />} />
          <Route
            path="/admin/appointments"
            element={<AdminAppointmentsPage />}
          />
          <Route path="/admin/pharmacy" element={<AdminPharmacyPage />} />
          <Route path="/admin/lab-tests" element={<LabTestsPage />} />
          <Route path="/admin/reports" element={<ReportsPage />} />
        </Route>

        {/* Doctor routes */}
        <Route element={<ProtectedRoute allowedRoles={["DOCTOR"]} />}>
          <Route
            path="/doctor"
            element={<Navigate to="/doctor/dashboard" replace />}
          />
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route
            path="/doctor/appointments"
            element={<DoctorAppointmentsPage />}
          />
          <Route path="/doctor/patients" element={<DoctorPatientsPage />} />
          <Route
            path="/doctor/patients/:id"
            element={<PatientDetailsPage />}
          />
          <Route
            path="/doctor/prescriptions"
            element={<DoctorPrescriptionsPage />}
          />
          <Route path="/doctor/lab-requests" element={<LabRequestsPage />} />
          <Route path="/doctor/schedule" element={<SchedulePage />} />
        </Route>

        {/* Patient routes */}
        <Route element={<ProtectedRoute allowedRoles={["PATIENT"]} />}>
          <Route
            path="/patient"
            element={<Navigate to="/patient/dashboard" replace />}
          />
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route
            path="/patient/book-appointment"
            element={<BookAppointmentPage />}
          />
          <Route
            path="/patient/appointments"
            element={<MyAppointmentsPage />}
          />
          <Route
            path="/patient/prescriptions"
            element={<PatientPrescriptionsPage />}
          />
          <Route path="/patient/lab-reports" element={<LabReportsPage />} />
          <Route
            path="/patient/pharmacy"
            element={<PatientPharmacyPage />}
          />
          <Route path="/patient/orders" element={<OrderHistoryPage />} />
        </Route>

        {/* Pharmacist routes */}
        <Route element={<ProtectedRoute allowedRoles={["PHARMACIST"]} />}>
          <Route
            path="/pharmacist"
            element={<Navigate to="/pharmacist/dashboard" replace />}
          />
          <Route
            path="/pharmacist/dashboard"
            element={<PharmacistDashboard />}
          />
          <Route path="/pharmacist/inventory" element={<InventoryPage />} />
          <Route
            path="/pharmacist/orders"
            element={<PharmacistOrdersPage />}
          />
          <Route
            path="/pharmacist/prescriptions"
            element={<PharmacistPrescriptionsPage />}
          />
          <Route path="/pharmacist/dispensing" element={<DispensingPage />} />
          <Route
            path="/pharmacist/stock-alerts"
            element={<StockAlertsPage />}
          />
          <Route
            path="/pharmacist/lab-management"
            element={<LabManagementPage />}
          />
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
