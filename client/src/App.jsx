import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Contacts from "./pages/Contacts.jsx";
import Deals from "./pages/Deals.jsx";
import Sidebar from "./components/Sidebar.jsx";
import "./styles.css";

function AppShell() {
  const { user } = useAuth();
  const [active, setActive] = useState("dashboard");

  if (!user) return <Login />;

  const pages = {
    dashboard: <Dashboard />,
    contacts: <Contacts />,
    deals: <Deals />,
  };

  return (
    <div className="app-layout">
      <Sidebar active={active} setActive={setActive} />
      <main className="main-content">{pages[active]}</main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
