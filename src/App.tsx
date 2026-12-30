import { BrowserRouter, Routes, Route, Navigate, Outlet, useParams } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import AuthPage from "./pages/Auth/AuthPage";
import DashboardPage from "./pages/Dashboard/DashboardPage";
import CompleteProfilePage from "./pages/CompleteProfile/CompleteProfilePage";
import TopUpPage from "./pages/TopUp/TopUpPage";
import GamesPage from "./pages/Games/GamesPage";
import GameFormPage from "./pages/Games/GameFormPage";
import GameDetailsPage from "./pages/Games/GameDetailsPage";
import GamePlayersPage from "./pages/Games/GamePlayersPage";
import GameHistoryPage from "./pages/Games/GameHistoryPage";
import ConfirmPlayersPage from "./pages/Games/ConfirmPlayersPage";
import { features } from "./lib/features";
import FinancePage from "./pages/Finance/FinancePage";
import TopUpRequestsPage from "./pages/Finance/TopUpRequestsPage";
import TransactionsPage from "./pages/Finance/TransactionsPage";
import TeamCreditPage from "./pages/Finance/TeamCreditPage";
import TeamPage from "./pages/Team/TeamPage";
import MembersPage from "./pages/Team/MembersPage";
import EquipmentPage from "./pages/Team/EquipmentPage";
import ProtectedRoute from "./components/ProtectedRoute";
import UiPreviewPage from "./ui/UiPreviewPage";
import TeamStartPage from "./pages/TeamSetup/TeamStartPage";
import JoinTeamPage from "./pages/TeamSetup/JoinTeamPage";
import CreateTeamPage from "./pages/TeamSetup/CreateTeamPage";
import './App.css'

/** <Navigate> for old team routes: fills in :teamId, which Navigate doesn't do itself. */
function TeamRedirect({ to }: { to: string }) {
  const { teamId } = useParams<{ teamId: string }>();
  return <Navigate to={`/${teamId}/${to}`} replace />;
}

/** Screens behind a feature flag: while it's off, send people to the screen that says "coming soon". */
function FeatureRoute({ on, fallback, children }: { on: boolean; fallback: string; children: React.ReactNode }) {
  const { teamId } = useParams<{ teamId: string }>();
  return on ? <>{children}</> : <Navigate to={`/${teamId}/${fallback}`} replace />;
}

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
          {/* Captain-only screens: the bottom tab bar's Games, Finance and Team, and their sub-screens */}
          <Route
            path="/:teamId"
            element={
              <ProtectedRoute minRole="CAPTAIN">
                <Outlet />
              </ProtectedRoute>
            }
          >
            <Route path="games" element={<GamesPage />} />
            <Route path="games/new" element={<FeatureRoute on={features.games} fallback="games"><GameFormPage /></FeatureRoute>} />
            <Route path="games/:gameId/edit" element={<FeatureRoute on={features.games} fallback="games"><GameFormPage /></FeatureRoute>} />
            <Route path="games/:gameId/confirm" element={<FeatureRoute on={features.games} fallback="games"><ConfirmPlayersPage /></FeatureRoute>} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="finance/top-ups" element={<TopUpRequestsPage />} />
            <Route path="finance/transactions" element={<TransactionsPage />} />
            <Route path="finance/team-credit" element={<TeamCreditPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="team/members" element={<MembersPage />} />
            <Route path="team/equipment" element={<EquipmentPage />} />
            {/* Old Manage team routes, kept for bookmarks. Remove after one release. */}
            <Route path="manage" element={<TeamRedirect to="team" />} />
            <Route path="manage/fund" element={<TeamRedirect to="finance" />} />
          </Route>
          {/* Game screens shared by players and captains */}
          <Route
            path="/:teamId"
            element={
              <ProtectedRoute>
                <FeatureRoute on={features.games} fallback="dashboard">
                  <Outlet />
                </FeatureRoute>
              </ProtectedRoute>
            }
          >
            <Route path="games/:gameId" element={<GameDetailsPage />} />
            <Route path="games/:gameId/players" element={<GamePlayersPage />} />
            <Route path="history" element={<GameHistoryPage />} />
          </Route>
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
