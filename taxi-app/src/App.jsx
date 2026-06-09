import { useAuth } from "./contexts/AuthContext";
import LoginPage from "./pages/LoginPage";
import AdminPanel from "./pages/AdminPanel";
import TaxiApp from "./component/TaxiApp";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a", color: "#94a3b8", fontFamily: "system-ui", fontSize: 15 }}>
      🚖 Lädt...
    </div>
  );

  if (!user) return <LoginPage />;
  if (user.role === "admin") return <AdminPanel />;
  return <TaxiApp />;
}
