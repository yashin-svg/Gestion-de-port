import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { useState, useEffect } from "react";
import { fetchAndSync, deleteEntity, getData } from "../services/storageService";
import { defaultUsers } from "../services/authService";
import { defaultMarchandises } from "../services/marchandiseService";

function Utilisateurs() {
  const [data, setData] = useState(() => getData("utilisateurs", defaultUsers));
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAndSync("utilisateurs", "utilisateurs", defaultUsers).then(setData);
  }, []);

  const confirmDelete = async () => {
    if (selectedId) {
      const userToDelete = data.find((u) => String(u.id) === String(selectedId));
      const marchandises = getData("marchandises", defaultMarchandises);
      const isClientRole = (userToDelete?.role || "").toLowerCase().includes("client");
      const clientLastName = (userToDelete?.nom || "").trim().toLowerCase();

      const clientMarchandises = isClientRole
        ? marchandises.filter((m) => (m.client || "").toLowerCase().includes(clientLastName))
        : [];

      const updatedUsers = await deleteEntity("utilisateurs", "utilisateurs", selectedId, defaultUsers);
      setData(updatedUsers);

      if (clientMarchandises.length > 0) {
        for (const m of clientMarchandises) {
          await deleteEntity("marchandises", "marchandises", m.id, defaultMarchandises);
        }
        alert(`⚠️ Le client "${userToDelete?.nom}" ainsi que ses ${clientMarchandises.length} marchandise(s) ont été supprimés !`);
      } else if (isClientRole) {
        alert(`Le client "${userToDelete?.nom}" a été supprimé avec succès !`);
      }
    }
    setSelectedId(null);
  };

  const filteredData = data.filter((item) => {
    const q = search.toLowerCase();
    return (item.nom || "").toLowerCase().includes(q) || (item.email || "").toLowerCase().includes(q) || (item.role || "").toLowerCase().includes(q);
  });

  return (
    <MainLayout>
      <div className="container-fluid p-0">
        <div className="page-header-sticky px-2 rounded mb-2">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="m-0 fs-3 fw-bold">Gestion des Utilisateurs</h2>
            <Link to="/ajouter-utilisateur" className="btn btn-success"><i className="bi bi-plus-lg me-1"></i> Ajouter un utilisateur</Link>
          </div>
          <input type="text" className="form-control" placeholder="Rechercher par nom, email, rôle..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-hover bg-white mb-0">
            <thead className="table-dark">
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th className="text-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((user) => (
                <tr key={user.id}>
                  <td>{user.nom} {user.prenom || ""}</td>
                  <td>{user.email}</td>
                  <td><span className="badge bg-primary">{user.role || "Agent"}</span></td>
                  <td className="text-nowrap">
                    <Link to={`/modifier-utilisateur/${user.id}`} className="btn btn-warning btn-sm me-1">Modifier</Link>
                    <button className="btn btn-danger btn-sm me-1" onClick={() => setSelectedId(user.id)}>Supprimer</button>
                    <Link to={`/details-utilisateur/${user.id}`} className="btn btn-info btn-sm text-white">Voir</Link>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr><td colSpan="4" className="text-center text-muted py-4"><i className="bi bi-info-circle fs-4 d-block mb-1"></i>Aucun utilisateur trouvé.</td></tr>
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
              <div className="modal-body">Voulez-vous vraiment supprimer cet utilisateur ?</div>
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

export default Utilisateurs;
