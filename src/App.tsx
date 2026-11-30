import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import AuthPage from "./pages/Auth/AuthPage";
import DashboardPage from "./pages/Dashboard/DashboardPage";
import CompleteProfilePage from "./pages/CompleteProfile/CompleteProfilePage";
import ManageTeamPage from "./pages/ManageTeam/ManageTeamPage";
import TopUpPage from "./pages/TopUp/TopUpPage";
import FundManagementPage from "./pages/FundManagement/FundManagementPage";
import ProtectedRoute from "./components/ProtectedRoute";
import UiPreviewPage from "./ui/UiPreviewPage";
import TeamStartPage from "./pages/TeamSetup/TeamStartPage";
import JoinTeamPage from "./pages/TeamSetup/JoinTeamPage";
import CreateTeamPage from "./pages/TeamSetup/CreateTeamPage";
import './App.css'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          {/* Design system preview, dev builds only */}
          {import.meta.env.DEV && <Route path="/ui/*" element={<UiPreviewPage />} />}
          <Route path="/" element={<Navigate to="/auth" replace />} />
          <Route path="/signup" element={<Navigate to="/auth" replace />} />
          <Route path="/login" element={<Navigate to="/auth" replace />} />
          <Route path="/verify-email" element={<Navigate to="/auth" replace />} />
          <Route
            path="/complete-profile"
            element={
              <ProtectedRoute requireProfile={false}>
                <CompleteProfilePage />
              </ProtectedRoute>
            }
          />
          {/* New user without a team: create one or join one by code */}
          <Route path="/team-setup" element={<ProtectedRoute><TeamStartPage /></ProtectedRoute>} />
          <Route path="/team-setup/join" element={<ProtectedRoute><JoinTeamPage /></ProtectedRoute>} />
          <Route path="/team-setup/create" element={<ProtectedRoute><CreateTeamPage /></ProtectedRoute>} />
          <Route
            path="/:teamId/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/:teamId/manage"
            element={
              <ProtectedRoute minRole="CAPTAIN">
                <ManageTeamPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/:teamId/manage/fund"
            element={
              <ProtectedRoute minRole="CAPTAIN">
                <FundManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/:teamId/top-up"
            element={
              <ProtectedRoute>
                <TopUpPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
