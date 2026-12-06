import { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getData, createEntity } from "../services/storageService";
import { defaultNavires } from "../services/navireService";
import { useNavigate } from "react-router-dom";

function AjouterNavire() {
  const navigate = useNavigate();
  const [navire, setNavire] = useState({ nom: "", immatriculation: "", pavillon: "", dateArrivee: "", dateDepart: "" });

  const handleChange = (e) => setNavire({ ...navire, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const existing = getData("navires", defaultNavires);
    if (existing.some((n) => n.nom?.trim().toLowerCase() === (navire.nom || "").trim().toLowerCase())) {
      alert(`⚠️ Erreur : Un navire portant le nom "${navire.nom}" existe déjà !`);
      return;
    }
    await createEntity("navires", "navires", navire, defaultNavires);
    alert("Navire ajouté avec succès !");
    navigate("/navires");
  };

  return (
    <MainLayout>
      <h2 className="mb-4">Ajouter un Navire</h2>
      <form onSubmit={handleSubmit}>
        {["nom", "immatriculation", "pavillon"].map((field) => (
          <div className="mb-3" key={field}>
            <label className="fw-bold">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
            <input type="text" className="form-control" name={field} value={navire[field]} onChange={handleChange} required={field === "nom"} />
          </div>
        ))}
        <div className="mb-3">
          <label className="fw-bold">Date d'arrivée</label>
          <input type="date" className="form-control" name="dateArrivee" value={navire.dateArrivee} onChange={handleChange} />
        </div>
        <div className="mb-4">
          <label className="fw-bold">Date de départ</label>
          <input type="date" className="form-control" name="dateDepart" value={navire.dateDepart} onChange={handleChange} />
        </div>
        <button type="submit" className="btn btn-success"><i className="bi bi-check-circle me-1"></i> Enregistrer</button>
      </form>
    </MainLayout>
  );
}

export default AjouterNavire;