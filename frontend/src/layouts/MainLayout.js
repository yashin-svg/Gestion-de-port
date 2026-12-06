import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { getCurrentUser } from "../services/authService";

function MainLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const role = (getCurrentUser()?.role || "Administrateur").trim().toLowerCase();
  const isAdmin = role.includes("admin");
  const isClient = role.includes("client") && !isAdmin;
  const path = location.pathname;

  // Permissions
  let isAccessDenied = false;
  let accessErrorMessage = "";

  if (path.includes("utilisateur") && !isAdmin) {
    isAccessDenied = true;
    accessErrorMessage = "Seul l'Administrateur a l'autorisation de gérer la liste des utilisateurs.";
  } else if ((path.includes("navire") || path.includes("conteneur") || path.startsWith("/ajouter-marchandise") || path.startsWith("/modifier-marchandise")) && isClient) {
    isAccessDenied = true;
    accessErrorMessage = "En tant que Client, vous avez accès uniquement au Dashboard, aux Marchandises et à l'Historique.";
  }

  return (
    <div className="d-flex min-vh-100 bg-light position-relative">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {sidebarOpen && <div className="sidebar-overlay d-lg-none" onClick={() => setSidebarOpen(false)}></div>}

      <div className="flex-grow-1 main-content d-flex flex-column min-vh-100">
        <div className="sticky-navbar-wrapper">
          <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        </div>

        <main className="container-fluid px-2 px-sm-3 px-md-4 py-2 flex-grow-1">
          {isAccessDenied ? (
            <div className="card shadow-sm border-danger my-4">
              <div className="card-header bg-danger text-white fw-bold">
                <i className="bi bi-shield-lock-fill me-2"></i> Accès Refusé
              </div>
              <div className="card-body p-4 text-center">
                <div className="text-danger mb-3">
                  <i className="bi bi-slash-circle display-1"></i>
                </div>
                <h4>Vous n'avez pas les droits d'accès à cette page</h4>
                <p className="text-muted mt-2">{accessErrorMessage}</p>
                <Link to="/dashboard" className="btn btn-primary mt-3">
                  <i className="bi bi-house-door me-1"></i> Retour au Dashboard
                </Link>
              </div>
            </div>
          ) : (
            children
          )}
        </main>

        <footer className="sticky-footer py-2.5 px-3 small">
          <div className="container-fluid d-flex flex-column flex-sm-row justify-content-between align-items-center gap-1">
            <div>
              © {new Date().getFullYear()} <strong className="text-info">PORTNET S.A.</strong> - Guichet Unique du Commerce Extérieur
            </div>
            <div className="text-white-50">
              <i className="bi bi-shield-check text-success me-1"></i> Système de Gestion Portuaire
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default MainLayout;