import { useAuth } from "../context/AuthContext";
import AnalyticsDashboardPage from "./AnalyticsDashboardPage";
import AuthorProfilePage from "./AuthorProfilePage";

function DashboardPage() {
  const { user } = useAuth();
  
  if (user?.role === "ADMIN") {
    return <AnalyticsDashboardPage />;
  }
  
  return <AuthorProfilePage />;
}

export default DashboardPage;
