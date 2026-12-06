import MainLayout from "../layouts/MainLayout";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchAndSync, deleteEntity, getData } from "../services/storageService";
import { defaultConteneurs } from "../services/conteneurService";
import { defaultMarchandises } from "../services/marchandiseService";

function Conteneurs() {
  const [data, setData] = useState(() => getData("conteneurs", defaultConteneurs));
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAndSync("conteneurs", "conteneurs", defaultConteneurs).then(setData);
  }, []);

  const confirmDelete = async () => {
    if (selectedId) {
      const conteneur = data.find((c) => String(c.id) === String(selectedId));
      const marchandises = getData("marchandises", defaultMarchandises);
      const assigned = marchandises.filter((m) => m.conteneur && conteneur && m.conteneur.trim().toLowerCase() === conteneur.numero?.trim().toLowerCase());

      if (assigned.length > 0) {
        alert(`⚠️ Impossible de supprimer le conteneur "${conteneur?.numero}" car il contient encore ${assigned.length} marchandise(s) associée(s) !`);
        setSelectedId(null);
        return;
      }

      const updated = await deleteEntity("conteneurs", "conteneurs", selectedId, defaultConteneurs);
      setData(updated);
    }
    setSelectedId(null);
  };

  const filteredData = data.filter((item) => {
    const q = search.toLowerCase();
    return (item.numero || "").toLowerCase().includes(q) || (item.capacite || "").toLowerCase().includes(q) || (item.navire || "").toLowerCase().includes(q);
  });

  return (
    <MainLayout>
      <div className="container-fluid p-0">
        <div className="page-header-sticky px-2 rounded mb-2">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h3 className="m-0">Gestion des Conteneurs</h3>
            <Link to="/ajouter-conteneur" className="btn btn-success"><i className="bi bi-plus-lg me-1"></i> Ajouter un conteneur</Link>
          </div>
          <input className="form-control" placeholder="Rechercher un conteneur par numéro, navire..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="table-responsive">
          <table className="table table-hover table-bordered bg-white mb-0">
            <thead className="table-dark">
              <tr>
                <th>Numéro</th>
                <th>Capacité</th>
                <th>Navire</th>
                <th className="text-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((c) => (
                <tr key={c.id}>
                  <td>{c.numero}</td>
                  <td>{c.capacite}</td>
                  <td>{c.navire || "N/A"}</td>
                  <td className="text-nowrap">
                    <Link to={`/modifier-conteneur/${c.id}`} className="btn btn-warning btn-sm me-1">Modifier</Link>
                    <button className="btn btn-danger btn-sm me-1" onClick={() => setSelectedId(c.id)}>Supprimer</button>
                    <Link to={`/details-conteneur/${c.id}`} className="btn btn-info btn-sm text-white">Voir</Link>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr><td colSpan="4" className="text-center text-muted py-4"><i className="bi bi-info-circle fs-4 d-block mb-1"></i>Aucun conteneur trouvé.</td></tr>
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
              <div className="modal-body">Voulez-vous vraiment supprimer ce conteneur ?</div>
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

export default Conteneurs;
