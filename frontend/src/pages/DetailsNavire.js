import MainLayout from "../layouts/MainLayout";
import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchAndSync, getData } from "../services/storageService";
import { defaultNavires } from "../services/navireService";

function DetailsNavire() {
  const { id } = useParams();
  const [navire, setNavire] = useState(() => 
    getData("navires", defaultNavires).find((n) => String(n.id) === String(id)) || null
  );

  useEffect(() => {
    fetchAndSync("navires", "navires", defaultNavires).then((items) => {
      const found = items.find((n) => String(n.id) === String(id));
      if (found) setNavire(found);
    });
  }, [id]);

  if (!navire) {
    return (
      <MainLayout>
        <div className="alert alert-warning">Navire non trouvé.</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <h2 className="mb-4">Détails du Navire</h2>
      <div className="card shadow-sm">
        <div className="card-body">
          <p><strong>Nom :</strong> {navire.nom}</p>
          <p><strong>Immatriculation :</strong> {navire.immatriculation || "N/A"}</p>
          <p><strong>Pavillon :</strong> {navire.pavillon || "N/A"}</p>
          <p><strong>Date d'arrivée :</strong> {navire.dateArrivee || "N/A"}</p>
          <p><strong>Date de départ :</strong> {navire.dateDepart || "N/A"}</p>
        </div>
      </div>
    </MainLayout>
  );
}

export default DetailsNavire;
