import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import AddPublicationPage from "./pages/AddPublicationPage";
import AnalyticsDashboardPage from "./pages/AnalyticsDashboardPage";
import DashboardPage from "./pages/DashboardPage";
import PublicationsPage from "./pages/PublicationsPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import RequestsPage from "./pages/RequestsPage";
import UserManagementPage from "./pages/UserManagementPage";
import AuthorProfilePage from "./pages/AuthorProfilePage";
import { AuthProvider, useAuth } from "./context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children; // For more complex routing, add role checks here
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/admin-login" element={<AdminLoginPage />} />
      
      <Route element={
        <ProtectedRoute>
          <AppLayout />
        </ProtectedRoute>
      }>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/publications/new" element={<AddPublicationPage />} />
        <Route path="/publications" element={<PublicationsPage />} />
        <Route path="/requests" element={<RequestsPage />} />
        <Route path="/users" element={<UserManagementPage />} />
        <Route path="/authors/:id" element={<AuthorProfilePage />} />
        <Route path="/analytics" element={<AnalyticsDashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
