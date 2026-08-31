import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/", label: user?.role === "AUTHOR" ? "My Profile" : "Analytics", show: true, end: true },
    { to: "/publications/new", label: "Add Publication", show: user?.role === 'AUTHOR', end: true },
    { to: "/requests", label: "Pending Requests", show: user?.role === 'AUTHOR', end: true },
    { to: "/publications", label: user?.role === "AUTHOR" ? "View all Publications" : "Manage Publications", show: true, end: true },
    { to: "/users", label: "Manage Users", show: user?.role === 'ADMIN', end: true },
    { to: "/analytics", label: "Analytics", show: user?.role === 'AUTHOR', end: true },
  ].filter(item => item.show);

  return (
    <div className="app-shell">
      <aside className="sidebar flex flex-col justify-between h-screen">
        <div>
          <div>
            <p className="eyebrow">DBMS Academic Project</p>
            <h1>Research Publication Management</h1>
            <p className="sidebar-copy">
              Logged in as: <strong>{user?.username}</strong> 
              <br /><span style={{fontSize:'0.8rem', color:'#aaa'}}>Role: {user?.role}</span>
            </p>
          </div>

          <nav className="nav-menu mt-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        
        <div className="p-4 mt-auto">
          <button onClick={handleLogout} className="button secondary w-full" style={{borderColor:'#e11d48', color:'#e11d48'}}>
            Log Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
