import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import ProtectedRoute from "./components/ProtectedRoute";
import ControlPanelPage from "./pages/ControlPanelPage";
import DashboardPage from "./pages/DashboardPage";
import DigitalTwinPage from "./pages/DigitalTwinPage";
import EmergencyPage from "./pages/EmergencyPage";
import EnergyPage from "./pages/EnergyPage";
import HRPage from "./pages/HRPage";
import LoginPage from "./pages/LoginPage";
import MaintenancePage from "./pages/MaintenancePage";
import SecurityPage from "./pages/SecurityPage";
import SignupPage from "./pages/SignupPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="digital-twin" element={<DigitalTwinPage />} />
          <Route path="energy" element={<EnergyPage />} />
          <Route path="maintenance" element={<MaintenancePage />} />
          <Route path="control" element={<ControlPanelPage />} />
          <Route path="security" element={<SecurityPage />} />
          <Route path="hr" element={<HRPage />} />
          <Route path="emergency" element={<EmergencyPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
