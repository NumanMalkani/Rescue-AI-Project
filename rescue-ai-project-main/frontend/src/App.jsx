import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";

// Auth
import Login from "./pages/Login.jsx";

// Admin pages
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminAlerts from "./pages/admin/AdminAlerts.jsx";
import AdminRescueStatus from "./pages/admin/AdminRescueStatus.jsx";
import AdminReliefCamps from "./pages/admin/AdminReliefCamps.jsx";
import AdminDonations from "./pages/admin/AdminDonations.jsx";
import AdminReports from "./pages/admin/AdminReports.jsx";
import AdminVolunteers from "./pages/admin/AdminVolunteers.jsx";
import AdminSOS from "./pages/admin/AdminSOS.jsx";
import AdminNotifications from "./pages/admin/AdminNotifications.jsx";
import AdminAnalytics from "./pages/admin/AdminAnalytics.jsx";

// Public pages
import PublicHome from "./pages/public/PublicHome.jsx";
import PublicRisk from "./pages/public/PublicRisk.jsx";
import PublicAlerts from "./pages/public/PublicAlerts.jsx";
import PublicRequestHelp from "./pages/public/PublicRequestHelp.jsx";
import PublicReliefCamps from "./pages/public/PublicReliefCamps.jsx";
import PublicDonate from "./pages/public/PublicDonate.jsx";
import ReportDisaster from "./pages/public/ReportDisaster.jsx";
import SOSPage from "./pages/public/SOSPage.jsx";
import VolunteerPage from "./pages/public/VolunteerPage.jsx";
import DonationTransparency from "./pages/public/DonationTransparency.jsx";
import DisasterMap from "./pages/public/DisasterMap.jsx";
import UserDashboard from "./pages/public/UserDashboard.jsx";

const App = () => {
  return (
    <Routes>
      {/* ── Public Portal ── */}
      <Route path="/" element={<PublicHome />} />
      <Route path="/alerts" element={<PublicAlerts />} />
      <Route path="/risk" element={<PublicRisk />} />
      <Route path="/request-help" element={<PublicRequestHelp />} />
      <Route path="/camps" element={<PublicReliefCamps />} />
      <Route path="/donate" element={<PublicDonate />} />
      <Route path="/map" element={<DisasterMap />} />
      <Route path="/transparency" element={<DonationTransparency />} />
      <Route path="/report-disaster" element={<ReportDisaster />} />
      <Route path="/sos" element={<SOSPage />} />
      <Route path="/volunteer" element={<VolunteerPage />} />

      {/* ── Auth ── */}
      <Route path="/login" element={<Login />} />

      {/* ── User Dashboard (auth required, any role) ── */}
      <Route
        path="/user/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin", "user", "volunteer", "rescue"]}>
            <UserDashboard />
          </ProtectedRoute>
        }
      />

      {/* ── Admin Portal ── */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/alerts"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminAlerts />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/rescue"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminRescueStatus />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/camps"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminReliefCamps />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/donations"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDonations />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/reports"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminReports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/volunteers"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminVolunteers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/sos"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminSOS />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminNotifications />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminAnalytics />
          </ProtectedRoute>
        }
      />

      {/* ── Redirects ── */}
      <Route path="/dashboard" element={<Navigate to="/admin" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
