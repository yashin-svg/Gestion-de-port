import MainLayout from "../layouts/MainLayout";
import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchAndSync, getData } from "../services/storageService";
import { defaultConteneurs } from "../services/conteneurService";

function DetailsConteneur() {
  const { id } = useParams();
  const [conteneur, setConteneur] = useState(() => 
    getData("conteneurs", defaultConteneurs).find((item) => String(item.id) === String(id)) || null
  );

  useEffect(() => {
    fetchAndSync("conteneurs", "conteneurs", defaultConteneurs).then((items) => {
      const found = items.find((item) => String(item.id) === String(id));
      if (found) setConteneur(found);
    });
  }, [id]);

  if (!conteneur) {
    return (
      <MainLayout>
        <div className="alert alert-warning">Conteneur non trouvé.</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <h2 className="mb-4">Détails du Conteneur</h2>
      <div className="card shadow-sm">
        <div className="card-body">
          <p><strong>Numéro :</strong> {conteneur.numero}</p>
          <p><strong>Capacité :</strong> {conteneur.capacite || "N/A"}</p>
          <p><strong>Navire :</strong> {conteneur.navire || "N/A"}</p>
        </div>
      </div>
    </MainLayout>
  );
}

export default DetailsConteneur;
