import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { fetchAndSync, updateEntity, getData } from "../services/storageService";
import { defaultUsers } from "../services/authService";

function ModifierUtilisateur() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [utilisateur, setUtilisateur] = useState(() => 
    getData("utilisateurs", defaultUsers).find((u) => String(u.id) === String(id)) || 
    { nom: "", prenom: "", email: "", telephone: "", role: "Agent", motDePasse: "" }
  );

  useEffect(() => {
    fetchAndSync("utilisateurs", "utilisateurs", defaultUsers).then((items) => {
      const found = items.find((u) => String(u.id) === String(id));
      if (found) setUtilisateur(found);
    });
  }, [id]);

  const handleChange = (e) => setUtilisateur({ ...utilisateur, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const existing = getData("utilisateurs", defaultUsers);
    const otherUsers = existing.filter((u) => String(u.id) !== String(id));
    const inputEmail = (utilisateur.email || "").trim().toLowerCase();

    if (otherUsers.some((u) => u.email && u.email.trim().toLowerCase() === inputEmail)) {
      alert(`⚠️ Erreur : L'adresse e-mail "${utilisateur.email}" est déjà utilisée !`);
      return;
    }

    await updateEntity("utilisateurs", "utilisateurs", id, utilisateur, defaultUsers);
    alert("Utilisateur modifié avec succès !");
    navigate("/utilisateurs");
  };

  return (
    <MainLayout>
      <h2 className="mb-4">Modifier un Utilisateur</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="fw-bold">Nom</label>
          <input type="text" name="nom" className="form-control" value={utilisateur.nom || ""} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="fw-bold">Prénom</label>
          <input type="text" name="prenom" className="form-control" value={utilisateur.prenom || ""} onChange={handleChange} />
        </div>
        <div className="mb-3">
          <label className="fw-bold">Email</label>
          <input type="email" name="email" className="form-control" value={utilisateur.email || ""} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label className="fw-bold">Téléphone</label>
          <input type="text" name="telephone" className="form-control" value={utilisateur.telephone || ""} onChange={handleChange} />
        </div>
        <div className="mb-3">
          <label className="fw-bold">Rôle</label>
          <select name="role" className="form-select" value={utilisateur.role || "Agent"} onChange={handleChange}>
            <option value="Administrateur">Administrateur</option>
            <option value="Agent">Agent</option>
            <option value="Client">Client</option>
          </select>
        </div>
        <div className="mb-4">
          <label className="fw-bold">Mot de passe</label>
          <input type="password" name="motDePasse" className="form-control" value={utilisateur.motDePasse || ""} onChange={handleChange} />
        </div>
        <button type="submit" className="btn btn-primary"><i className="bi bi-save me-1"></i> Modifier</button>
      </form>
    </MainLayout>
  );
}

export default ModifierUtilisateur;