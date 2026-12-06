import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchAndSync, deleteEntity, getData } from "../services/storageService";
import { defaultNavires } from "../services/navireService";
import { defaultConteneurs } from "../services/conteneurService";

function Navires() {
  const [data, setData] = useState(() => getData("navires", defaultNavires));
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAndSync("navires", "navires", defaultNavires).then(setData);
  }, []);

  const confirmDelete = async () => {
    if (selectedId) {
      const navire = data.find((n) => String(n.id) === String(selectedId));
      const conteneurs = getData("conteneurs", defaultConteneurs);
      const assigned = conteneurs.filter((c) => c.navire && navire && c.navire.trim().toLowerCase() === navire.nom?.trim().toLowerCase());

      if (assigned.length > 0) {
        alert(`⚠️ Impossible de supprimer le navire "${navire?.nom}" car il contient encore ${assigned.length} conteneur(s) associé(s) !`);
        setSelectedId(null);
        return;
      }

      const updated = await deleteEntity("navires", "navires", selectedId, defaultNavires);
      setData(updated);
    }
    setSelectedId(null);
  };

  const filteredData = data.filter((item) => {
    const q = search.toLowerCase();
    return (item.nom || "").toLowerCase().includes(q) || (item.immatriculation || "").toLowerCase().includes(q) || (item.pavillon || "").toLowerCase().includes(q);
  });

  return (
    <MainLayout>
      <div className="container-fluid p-0">
        <div className="page-header-sticky px-2 rounded mb-2">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h3 className="m-0">Gestion des Navires</h3>
            <Link to="/ajouter-navire" className="btn btn-success"><i className="bi bi-plus-lg me-1"></i> Ajouter</Link>
          </div>
          <input className="form-control" placeholder="Rechercher un navire par nom, pavillon..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="table-responsive">
          <table className="table table-striped table-bordered bg-white mb-0">
            <thead className="table-dark">
              <tr>
                <th>Nom</th>
                <th>Immatriculation</th>
                <th>Pavillon</th>
                <th>Date d'arrivée</th>
                <th className="text-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((n) => (
                <tr key={n.id}>
                  <td>{n.nom}</td>
                  <td>{n.immatriculation}</td>
                  <td>{n.pavillon}</td>
                  <td>{n.dateArrivee}</td>
                  <td className="text-nowrap">
                    <Link to={`/modifier-navire/${n.id}`} className="btn btn-warning btn-sm me-1">Modifier</Link>
                    <button className="btn btn-danger btn-sm me-1" onClick={() => setSelectedId(n.id)}>Supprimer</button>
                    <Link to={`/details-navire/${n.id}`} className="btn btn-info btn-sm text-white">Voir</Link>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr><td colSpan="5" className="text-center text-muted py-4"><i className="bi bi-info-circle fs-4 d-block mb-1"></i>Aucun navire trouvé.</td></tr>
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
              <div className="modal-body">Voulez-vous vraiment supprimer ce navire ?</div>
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

export default Navires;
