import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchAndSync, deleteEntity, getData } from "../services/storageService";
import { defaultMarchandises, STATUT_CONFIG } from "../services/marchandiseService";
import { getCurrentUser } from "../services/authService";

function Marchandises() {
  const [data, setData] = useState(() => getData("marchandises", defaultMarchandises));
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [statutFilter, setStatutFilter] = useState("Tous");

  const currentUser = getCurrentUser();
  const isClient = currentUser?.role === "Client";

  useEffect(() => {
    fetchAndSync("marchandises", "marchandises", defaultMarchandises).then(setData);
  }, []);

  const confirmDelete = async () => {
    if (selectedId) {
      const updated = await deleteEntity("marchandises", "marchandises", selectedId, defaultMarchandises);
      setData(updated);
    }
    setSelectedId(null);
  };

  const renderBadge = (statut) => {
    const conf = STATUT_CONFIG[statut] || STATUT_CONFIG["En attente"];
    return (
      <span className={`badge ${conf.bg}`}>
        <i className={`bi ${conf.icon} me-1`}></i> {statut || "En attente"}
      </span>
    );
  };

  // Client filtering
  const userNom = (currentUser?.nom || "").trim().toLowerCase();
  const clientName = `${userNom} ${(currentUser?.prenom || "").trim().toLowerCase()}`.trim();
  const clientData = isClient
    ? data.filter((item) => {
        const c = (item.client || "").toLowerCase();
        return (userNom && c.includes(userNom)) || (clientName && c.includes(clientName));
      })
    : data;

  const filteredData = clientData.filter((item) => {
    const q = search.toLowerCase();
    const matchesSearch =
      (item.designation || item.nom || "").toLowerCase().includes(q) ||
      (item.codeSH || "").toLowerCase().includes(q) ||
      (item.client || "").toLowerCase().includes(q) ||
      (item.navire || "").toLowerCase().includes(q) ||
      (item.conteneur || "").toLowerCase().includes(q) ||
      (item.statut || "").toLowerCase().includes(q);

    const matchesStatut = statutFilter === "Tous" || (item.statut || "En attente").trim() === statutFilter;
    return matchesSearch && matchesStatut;
  });

  return (
    <MainLayout>
      <div className="container-fluid p-0">
        <div className="page-header-sticky px-2 rounded mb-2">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div>
              <h3 className="m-0">Gestion des Marchandises</h3>
              {isClient && <small className="text-muted"><i className="bi bi-info-circle me-1"></i> Mode Consultation Client</small>}
            </div>
            {!isClient && (
              <Link to="/ajouter-marchandise" className="btn btn-success">
                <i className="bi bi-plus-lg me-1"></i> Ajouter
              </Link>
            )}
          </div>

          <div className="row g-2">
            <div className="col-md-8">
              <input type="text" className="form-control" placeholder="Rechercher par marchandise, Code SH, client..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="col-md-4">
              <select className="form-select" value={statutFilter} onChange={(e) => setStatutFilter(e.target.value)}>
                <option value="Tous">Tous les statuts</option>
                {Object.keys(STATUT_CONFIG).map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-hover bg-white mb-0">
            <thead className="table-dark">
              <tr>
                <th>Marchandise</th>
                <th>Code SH</th>
                <th>Client</th>
                <th>Navire</th>
                <th>Conteneur</th>
                <th>Statut</th>
                <th className="text-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item) => (
                <tr key={item.id}>
                  <td>{item.designation || item.nom}</td>
                  <td><span className="badge bg-secondary">{item.codeSH || "N/A"}</span></td>
                  <td>{item.client}</td>
                  <td>{item.navire}</td>
                  <td>{item.conteneur}</td>
                  <td>{renderBadge(item.statut)}</td>
                  <td className="text-nowrap">
                    {!isClient && (
                      <>
                        <Link to={`/modifier-marchandise/${item.id}`} className="btn btn-warning btn-sm me-1">Modifier</Link>
                        <button onClick={() => setSelectedId(item.id)} className="btn btn-danger btn-sm me-1">Supprimer</button>
                      </>
                    )}
                    <Link to={`/details-marchandise/${item.id}`} className="btn btn-info btn-sm text-white">Voir</Link>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr><td colSpan="7" className="text-center text-muted py-4"><i className="bi bi-info-circle fs-4 d-block mb-1"></i>Aucune marchandise trouvée.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedId && (
        <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title"><i className="bi bi-exclamation-triangle me-2"></i>Confirmation</h5>
              </div>
              <div className="modal-body">Voulez-vous vraiment supprimer cette marchandise ?</div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setSelectedId(null)}>Annuler</button>
                <button className="btn btn-danger" onClick={confirmDelete}>Supprimer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

export default Marchandises;