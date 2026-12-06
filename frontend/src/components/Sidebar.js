import { Link, useLocation } from "react-router-dom";
import { getCurrentUser } from "../services/authService";

function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const role = (getCurrentUser()?.role || "Administrateur").trim().toLowerCase();
  const isAdmin = role.includes("admin");
  const isAgent = role.includes("agent") || isAdmin;

  const navItems = [
    { path: "/dashboard", icon: "bi-speedometer2 text-info", label: "Dashboard", show: true },
    { path: "/marchandises", icon: "bi-box-seam text-warning", label: "Marchandises", show: true },
    { path: "/navires", icon: "bi-water text-primary", label: "Navires", show: isAdmin || isAgent },
    { path: "/conteneurs", icon: "bi-truck text-success", label: "Conteneurs", show: isAdmin || isAgent },
    { path: "/utilisateurs", icon: "bi-people text-danger", label: "Utilisateurs", show: isAdmin },
    { path: "/historique", icon: "bi-clock-history text-light", label: "Historique", show: true },
  ];

  return (
    <aside className={`sidebar-container p-3 ${isOpen ? "show" : ""}`}>
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom border-secondary border-opacity-50">
        <img
          src="/portnet_brand_logo.jpg"
          alt="PORTNET Logo"
          className="rounded-3 shadow-sm bg-white p-1"
          style={{ maxHeight: "42px", maxWidth: "170px", objectFit: "contain" }}
        />
        <button
          type="button"
          className="btn btn-outline-light btn-sm d-lg-none"
          onClick={onClose}
          aria-label="Fermer le menu"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>

      <ul className="nav flex-column">
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li className="nav-item" key={item.path}>
                <Link
                  className={`nav-link sidebar-nav-link px-3 py-2.5 mb-1 ${isActive ? "active-link" : ""}`}
                  to={item.path}
                  onClick={onClose}
                >
                  <i className={`bi ${item.icon} me-2.5 fs-5`}></i>
                  <span>&nbsp;&nbsp;{item.label}</span>
                </Link>
              </li>
            );
          })}
      </ul>
    </aside>
  );
}

export default Sidebar;
