import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { fetchAndSync, updateEntity, getData } from "../services/storageService";
import { defaultConteneurs } from "../services/conteneurService";

function ModifierConteneur() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [conteneur, setConteneur] = useState(() => 
    getData("conteneurs", defaultConteneurs).find((c) => String(c.id) === String(id)) || 
    { numero: "", capacite: "", navire: "" }
  );

  useEffect(() => {
    fetchAndSync("conteneurs", "conteneurs", defaultConteneurs).then((items) => {
      const found = items.find((c) => String(c.id) === String(id));
      if (found) setConteneur(found);
    });
  }, [id]);

  const handleChange = (e) => setConteneur({ ...conteneur, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateEntity("conteneurs", "conteneurs", id, conteneur, defaultConteneurs);
    alert("Conteneur modifié avec succès !");
    navigate("/conteneurs");
  };

  return (
    <MainLayout>
      <h2 className="mb-4">Modifier un Conteneur</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="fw-bold">Numéro</label>
          <input type="text" name="numero" className="form-control" value={conteneur.numero || ""} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="fw-bold">Capacité</label>
          <input type="text" name="capacite" className="form-control" value={conteneur.capacite || ""} onChange={handleChange} />
        </div>
        <div className="mb-4">
          <label className="fw-bold">Navire</label>
          <input type="text" name="navire" className="form-control" value={conteneur.navire || ""} onChange={handleChange} />
        </div>
        <button type="submit" className="btn btn-primary"><i className="bi bi-save me-1"></i> Modifier</button>
      </form>
    </MainLayout>
  );
}

export default ModifierConteneur;