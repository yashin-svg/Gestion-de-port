import MainLayout from "../layouts/MainLayout";
import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchAndSync, getData } from "../services/storageService";
import { defaultUsers } from "../services/authService";

function DetailsUtilisateur() {
  const { id } = useParams();
  const [utilisateur, setUtilisateur] = useState(() => 
    getData("utilisateurs", defaultUsers).find((item) => String(item.id) === String(id)) || null
  );

  useEffect(() => {
    fetchAndSync("utilisateurs", "utilisateurs", defaultUsers).then((items) => {
      const found = items.find((item) => String(item.id) === String(id));
      if (found) setUtilisateur(found);
    });
  }, [id]);

  if (!utilisateur) {
    return (
      <MainLayout>
        <div className="alert alert-warning">Utilisateur non trouvé.</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <h2 className="mb-4">Détails de l'Utilisateur</h2>
      <div className="card shadow-sm">
        <div className="card-body">
          <p><strong>Nom :</strong> {utilisateur.nom}</p>
          <p><strong>Prénom :</strong> {utilisateur.prenom || "N/A"}</p>
          <p><strong>Email :</strong> {utilisateur.email}</p>
          <p><strong>Téléphone :</strong> {utilisateur.telephone || "N/A"}</p>
          <p><strong>Rôle :</strong> <span className="badge bg-primary">{utilisateur.role || "Agent"}</span></p>
        </div>
      </div>
    </MainLayout>
  );
}

export default DetailsUtilisateur;