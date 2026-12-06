import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { fetchAndSync, updateEntity, getData } from "../services/storageService";
import { defaultNavires } from "../services/navireService";

function ModifierNavire() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [navire, setNavire] = useState(() => 
    getData("navires", defaultNavires).find((n) => String(n.id) === String(id)) || 
    { nom: "", immatriculation: "", pavillon: "", dateArrivee: "", dateDepart: "" }
  );

  useEffect(() => {
    fetchAndSync("navires", "navires", defaultNavires).then((items) => {
      const found = items.find((n) => String(n.id) === String(id));
      if (found) setNavire(found);
    });
  }, [id]);

  const handleChange = (e) => setNavire({ ...navire, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateEntity("navires", "navires", id, navire, defaultNavires);
    alert("Navire modifié avec succès !");
    navigate("/navires");
  };

  return (
    <MainLayout>
      <h2 className="mb-4">Modifier un Navire</h2>
      <form onSubmit={handleSubmit}>
        {["nom", "immatriculation", "pavillon"].map((field) => (
          <div className="mb-3" key={field}>
            <label className="fw-bold">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
            <input type="text" name={field} className="form-control" value={navire[field] || ""} onChange={handleChange} required={field === "nom"} />
          </div>
        ))}
        <div className="mb-3">
          <label className="fw-bold">Date d'arrivée</label>
          <input type="date" className="form-control" name="dateArrivee" value={navire.dateArrivee || ""} onChange={handleChange} />
        </div>
        <div className="mb-4">
          <label className="fw-bold">Date de départ</label>
          <input type="date" className="form-control" name="dateDepart" value={navire.dateDepart || ""} onChange={handleChange} />
        </div>
        <button type="submit" className="btn btn-primary"><i className="bi bi-save me-1"></i> Modifier</button>
      </form>
    </MainLayout>
  );
}

export default ModifierNavire;