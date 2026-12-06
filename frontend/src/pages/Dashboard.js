import { useState, useEffect } from "react";
import MainLayout from "../layouts/MainLayout";
import { getCurrentUser } from "../services/authService";
import { getData } from "../services/storageService";
import { defaultMarchandises, STATUT_CONFIG } from "../services/marchandiseService";

function Dashboard() {
  const currentUser = getCurrentUser();
  const role = currentUser?.role || "Administrateur";
  const isAdmin = role.trim().toLowerCase().includes("admin");
  const isClient = role.trim().toLowerCase().includes("client");

  const [stats, setStats] = useState({ marchandises: 0, navires: 0, conteneurs: 0, utilisateurs: 0 });
  const [statusStats, setStatusStats] = useState({ "En attente": 0, "Dédouanement": 0, "Stockée": 0, "En transit": 0, "Livrée": 0 });
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    const m = getData("marchandises", defaultMarchandises);
    const n = getData("navires", []);
    const c = getData("conteneurs", []);
    const u = getData("utilisateurs", []);
    const logs = getData("historique", []);

    const user = getCurrentUser();
    const userNom = (user?.nom || "").trim().toLowerCase();
    const userPrenom = (user?.prenom || "").trim().toLowerCase();
    const userEmail = (user?.email || "").trim().toLowerCase();
    const fullName = `${userNom} ${userPrenom}`.trim();

    const clientMarchandises = isClient
      ? m.filter((item) => {
          const itemClient = (item.client || "").toLowerCase();
          return (userNom && itemClient.includes(userNom)) || (userPrenom && itemClient.includes(userPrenom)) || (fullName && itemClient.includes(fullName)) || (userEmail && itemClient.includes(userEmail));
        })
      : m;

    const displayMarchandises = isClient ? clientMarchandises : m;

    const counts = { "En attente": 0, "Dédouanement": 0, "Stockée": 0, "En transit": 0, "Livrée": 0 };
    displayMarchandises.forEach((item) => {
      const s = (item.statut || "").trim();
      if (counts[s] !== undefined) counts[s]++;
    });

    setStatusStats(counts);
    setStats({
      marchandises: displayMarchandises.length,
      navires: n.length,
      conteneurs: c.length,
      utilisateurs: u.length,
    });

    const roleFiltered = isAdmin
      ? logs
      : logs.filter((item) => {
          const logUser = (item.utilisateur || "").toLowerCase();
          const logDetails = (item.details || "").toLowerCase();
          return (userNom && logUser.includes(userNom)) || (fullName && logUser.includes(fullName)) || (userEmail && logUser.includes(userEmail)) || (isClient && ((userNom && logDetails.includes(userNom)) || (fullName && logDetails.includes(fullName))));
        });

    setRecentActivities(roleFiltered.slice(0, 5));
  }, [isAdmin, isClient]);

  const statusCards = [
    { label: "En attente", desc: "Déchargement / Contrôle", count: statusStats["En attente"] },
    { label: "Dédouanement", desc: "Contrôle Douanier", count: statusStats["Dédouanement"] },
    { label: "Stockée", desc: "Sur Quai / Conteneur", count: statusStats["Stockée"] },
    { label: "En transit", desc: "En cours de Transport", count: statusStats["En transit"] },
    { label: "Livrée", desc: "Livraison Finale", count: statusStats["Livrée"] },
  ];

  return (
    <MainLayout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Tableau de Bord</h2>
        <span className="badge bg-primary fs-6"><i className="bi bi-shield-check me-1"></i> Mode {role}</span>
      </div>

      {/* Metrics Row */}
      <div className="row mb-4">
        <div className={`${isClient ? "col-md-12" : "col-md-3"} mb-3 mb-md-0`}>
          <div className="card bg-primary text-white shadow-sm border-0 h-100">
            <div className="card-body d-flex align-items-center justify-content-between">
              <div>
                <h6 className="text-white-50">{isClient ? "Total Mes Marchandises" : "Total Marchandises"}</h6>
                <h2 className="fw-bold mb-0">{stats.marchandises}</h2>
              </div>
              <i className="bi bi-box-seam display-4 opacity-50"></i>
            </div>
          </div>
        </div>

        {!isClient && (
          <>
            <div className="col-md-3 mb-3 mb-md-0">
              <div className="card bg-dark text-white shadow-sm border-0 h-100">
                <div className="card-body d-flex align-items-center justify-content-between">
                  <div><h6 className="text-white-50">Navires</h6><h2 className="fw-bold mb-0">{stats.navires}</h2></div>
                  <i className="bi bi-water display-4 opacity-50"></i>
                </div>
              </div>
            </div>

            <div className="col-md-3 mb-3 mb-md-0">
              <div className="card bg-secondary text-white shadow-sm border-0 h-100">
                <div className="card-body d-flex align-items-center justify-content-between">
                  <div><h6 className="text-white-50">Conteneurs</h6><h2 className="fw-bold mb-0">{stats.conteneurs}</h2></div>
                  <i className="bi bi-truck display-4 opacity-50"></i>
                </div>
              </div>
            </div>
          </>
        )}

        {isAdmin && (
          <div className="col-md-3 mb-3 mb-md-0">
            <div className="card bg-danger text-white shadow-sm border-0 h-100">
              <div className="card-body d-flex align-items-center justify-content-between">
                <div><h6 className="text-white-50">Utilisateurs</h6><h2 className="fw-bold mb-0">{stats.utilisateurs}</h2></div>
                <i className="bi bi-people display-4 opacity-50"></i>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white fw-bold py-3">
          <i className="bi bi-pie-chart-fill me-2 text-primary"></i>
          {isClient ? "Répartition de Tous mes Statuts de Marchandises" : "Statistiques des Statuts de Marchandises"}
        </div>
        <div className="card-body p-3 p-md-4">
          <div className="row row-cols-2 row-cols-md-5 g-3 align-items-stretch">
            {statusCards.map(({ label, desc, count }) => {
              const conf = STATUT_CONFIG[label] || STATUT_CONFIG["En attente"];
              return (
                <div className="col" key={label}>
                  <div className="p-3 border rounded bg-light text-center h-100 d-flex flex-column justify-content-between shadow-sm">
                    <div>
                      <span className={`badge ${conf.bg} px-2 py-1.5 mb-2 w-100 text-truncate`}>
                        <i className={`bi ${conf.icon} me-1`}></i> {label}
                      </span>
                      <h3 className="fw-bold my-2 text-dark">{count}</h3>
                    </div>
                    <small className="text-muted" style={{ fontSize: "0.75rem" }}>{desc}</small>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white fw-bold py-3 d-flex justify-content-between align-items-center">
          <span><i className="bi bi-activity me-2 text-primary"></i> Dernières activités {isAdmin ? "(Toutes)" : "(Personnelles)"}</span>
          <span className="badge bg-light text-dark fw-normal">Temps réel</span>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-striped table-hover mb-0">
              <thead className="table-dark">
                <tr><th>Date & Heure</th><th>Utilisateur</th><th>Action</th><th>Détails</th></tr>
              </thead>
              <tbody>
                {recentActivities.map((act, index) => (
                  <tr key={act.id || index}>
                    <td className="text-nowrap">{act.date}</td>
                    <td><strong className="text-primary">{act.utilisateur}</strong></td>
                    <td><span className="badge bg-secondary">{act.action}</span></td>
                    <td>{act.details || "-"}</td>
                  </tr>
                ))}
                {recentActivities.length === 0 && (
                  <tr><td colSpan="4" className="text-center text-muted py-4"><i className="bi bi-clock-history fs-4 d-block mb-1"></i>Aucune activité récente.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Dashboard;