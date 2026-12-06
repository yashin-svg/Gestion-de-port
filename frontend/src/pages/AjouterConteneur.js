import { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getData, createEntity } from "../services/storageService";
import { defaultConteneurs } from "../services/conteneurService";
import { defaultNavires } from "../services/navireService";
import { useNavigate } from "react-router-dom";
import Select from "react-select";

function AjouterConteneur() {
  const navigate = useNavigate();
  const navires = getData("navires", defaultNavires);
  const navireOptions = navires.map((n) => ({ value: n.nom, label: n.nom }));

  const [conteneur, setConteneur] = useState({ numero: "", capacite: "", navire: "" });

  const handleChange = (e) => setConteneur({ ...conteneur, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const existing = getData("conteneurs", defaultConteneurs);
    if (existing.some((c) => c.numero?.trim().toLowerCase() === (conteneur.numero || "").trim().toLowerCase())) {
      alert(`⚠️ Erreur : Un conteneur avec le numéro "${conteneur.numero}" existe déjà !`);
      return;
    }

    await createEntity("conteneurs", "conteneurs", conteneur, defaultConteneurs);
    alert("Conteneur ajouté avec succès !");
    navigate("/conteneurs");
  };

  return (
    <MainLayout>
      <h2 className="mb-4">Ajouter un Conteneur</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="fw-bold">Numéro</label>
          <input type="text" name="numero" className="form-control" placeholder="Ex: CNT001" value={conteneur.numero} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="fw-bold">Capacité</label>
          <input type="text" name="capacite" className="form-control" placeholder="Ex: 28 Tonnes" value={conteneur.capacite} onChange={handleChange} />
        </div>
        <div className="mb-3">
          <label className="fw-bold">Navire</label>
          <Select
            options={navireOptions}
            placeholder="Rechercher un navire..."
            onChange={(sel) => setConteneur({ ...conteneur, navire: sel ? sel.value : "" })}
          />
        </div>
        <button type="submit" className="btn btn-success"><i className="bi bi-check-circle me-1"></i> Enregistrer</button>
      </form>
    </MainLayout>
  );
}

export default AjouterConteneur;
