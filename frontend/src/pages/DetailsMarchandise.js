import MainLayout from "../layouts/MainLayout";
import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchAndSync, getData } from "../services/storageService";
import { defaultMarchandises, STATUT_CONFIG } from "../services/marchandiseService";

function DetailsMarchandise() {
  const { id } = useParams();
  const [marchandise, setMarchandise] = useState(() => 
    getData("marchandises", defaultMarchandises).find((item) => String(item.id) === String(id)) || null
  );

  useEffect(() => {
    fetchAndSync("marchandises", "marchandises", defaultMarchandises).then((items) => {
      const found = items.find((item) => String(item.id) === String(id));
      if (found) setMarchandise(found);
    });
  }, [id]);

  if (!marchandise) {
    return (
      <MainLayout>
        <div className="alert alert-warning">Marchandise non trouvée.</div>
      </MainLayout>
    );
  }

  const conf = STATUT_CONFIG[marchandise.statut] || STATUT_CONFIG["En attente"];
  const currentDate = new Date().toLocaleDateString("fr-FR");

  return (
    <MainLayout>
      <style>{`
        @media print {
          body { background-color: #fff !important; }
          .sidebar-container, .navbar, .no-print, button { display: none !important; }
          .main-content { margin: 0 !important; padding: 0 !important; }
          .print-header { display: block !important; border-bottom: 2px solid #003366; padding-bottom: 15px; margin-bottom: 20px; }
          .print-signatures { display: flex !important; justify-content: space-between; margin-top: 60px; }
        }
        .print-header, .print-signatures { display: none; }
      `}</style>

      <div className="d-flex justify-content-between align-items-center mb-4 no-print">
        <h2>Détails de la Marchandise</h2>
        <button className="btn btn-dark shadow-sm" onClick={() => window.print()}>
          <i className="bi bi-printer me-2"></i> Imprimer le Bordereau
        </button>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body p-4">
          <div className="print-header text-center">
            <h1 className="fw-bold text-primary m-0">PORTNET</h1>
            <h4 className="text-secondary mb-1">BORDEREAU DE LIVRAISON ET DE SUIVI MARITIME</h4>
            <small className="text-muted">Date d'édition : {currentDate}</small>
          </div>

          <div className="row mb-3 align-items-center">
            <div className="col-md-6 mb-2">
              <h4 className="fw-bold text-primary m-0">{marchandise.designation || marchandise.nom || "Marchandise"}</h4>
            </div>
            <div className="col-md-6 mb-2 text-md-end">
              <span className="text-muted me-2 small">Statut :</span>
              <span className={`badge ${conf.bg} px-3 py-2 fs-6`}>
                <i className={`bi ${conf.icon} me-1`}></i> {marchandise.statut || "En attente"}
              </span>
            </div>
          </div>

          <hr />

          <div className="row g-3">
            <div className="col-md-6">
              <div className="p-3 bg-light rounded">
                <h6 className="fw-bold text-primary mb-2">Informations Générales</h6>
                <p className="mb-1"><strong>Désignation :</strong> {marchandise.designation || marchandise.nom || "N/A"}</p>
                <p className="mb-1"><strong>Code SH :</strong> <span className="badge bg-secondary">{marchandise.codeSH || "Non renseigné"}</span></p>
                <p className="mb-1"><strong>Poids :</strong> {marchandise.poids || 0} Kg</p>
                <p className="mb-0"><strong>Description :</strong> {marchandise.description || "Aucune description"}</p>
              </div>
            </div>

            <div className="col-md-6">
              <div className="p-3 bg-light rounded">
                <h6 className="fw-bold text-primary mb-2">Assignation Logistique</h6>
                <p className="mb-1"><strong>Client Destinataire :</strong> {marchandise.client || "Non assigné"}</p>
                <p className="mb-1"><strong>Navire Transporteur :</strong> {marchandise.navire || "Non assigné"}</p>
                <p className="mb-0"><strong>Conteneur de Stockage :</strong> {marchandise.conteneur || "Non assigné"}</p>
              </div>
            </div>
          </div>

          <div className="print-signatures pt-4">
            <div className="text-center" style={{ width: "200px" }}>
              <p className="fw-bold mb-5">Signature l'Agent Portuaire</p>
              <div className="border-bottom border-secondary"></div>
            </div>
            <div className="text-center" style={{ width: "200px" }}>
              <p className="fw-bold mb-5">Signature le Client</p>
              <div className="border-bottom border-secondary"></div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default DetailsMarchandise;
