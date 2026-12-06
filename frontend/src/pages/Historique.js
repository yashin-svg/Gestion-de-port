import MainLayout from "../layouts/MainLayout";
import { useState } from "react";
import { getData } from "../services/storageService";
import { getCurrentUser } from "../services/authService";

function Historique() {
  const [logs] = useState(() => getData("historique", []));
  const [search, setSearch] = useState("");

  const currentUser = getCurrentUser();
  const role = currentUser?.role || "Administrateur";
  const isAdmin = role.trim().toLowerCase().includes("admin");

  const userNom = (currentUser?.nom || "").trim().toLowerCase();
  const userPrenom = (currentUser?.prenom || "").trim().toLowerCase();
  const userEmail = (currentUser?.email || "").trim().toLowerCase();
  const fullName = `${userNom} ${userPrenom}`.trim();

  const roleFilteredLogs = isAdmin
    ? logs
    : logs.filter((item) => {
        const u = (item.utilisateur || "").toLowerCase();
        const d = (item.details || "").toLowerCase();
        return (userNom && u.includes(userNom)) || (userPrenom && u.includes(userPrenom)) || (fullName && u.includes(fullName)) || (userEmail && u.includes(userEmail)) || (role.toLowerCase().includes("client") && ((userNom && d.includes(userNom)) || (fullName && d.includes(fullName))));
      });

  const filteredLogs = roleFilteredLogs.filter((item) => {
    const q = search.toLowerCase();
    return (item.action || "").toLowerCase().includes(q) || (item.utilisateur || "").toLowerCase().includes(q) || (item.details || "").toLowerCase().includes(q) || (item.date || "").toLowerCase().includes(q);
  });

  return (
    <MainLayout>
      <div className="container-fluid p-0">
        <div className="page-header-sticky px-2 rounded mb-2">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="m-0 fs-3 fw-bold">Historique des Activités</h2>
            <span className="badge bg-secondary fs-6"><i className="bi bi-clock-history me-1"></i> Logs {isAdmin ? "Système (Complet)" : "Personnels"}</span>
          </div>
          <input type="text" className="form-control" placeholder="Rechercher par date, utilisateur, action..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-hover bg-white mb-0">
            <thead className="table-dark">
              <tr><th>Date & Heure</th><th>Utilisateur</th><th>Action</th><th>Détails</th></tr>
            </thead>
            <tbody>
              {filteredLogs.map((item, index) => (
                <tr key={item.id || index}>
                  <td className="text-nowrap">{item.date}</td>
                  <td><strong className="text-primary">{item.utilisateur}</strong></td>
                  <td><span className="badge bg-dark">{item.action}</span></td>
                  <td>{item.details || "-"}</td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr><td colSpan="4" className="text-center text-muted py-4"><i className="bi bi-info-circle fs-3 d-block mb-2"></i>Aucune activité enregistrée.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </MainLayout>
  );
}

export default Historique;