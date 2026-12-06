import { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getData, createEntity } from "../services/storageService";
import { defaultUsers } from "../services/authService";
import { useNavigate } from "react-router-dom";
import { sendNotificationEmail } from "../services/emailService";

function AjouterUtilisateur() {
  const navigate = useNavigate();
  const [utilisateur, setUtilisateur] = useState({ nom: "", prenom: "", email: "", telephone: "", role: "Agent", motDePasse: "" });

  const handleChange = (e) => setUtilisateur({ ...utilisateur, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const existing = getData("utilisateurs", defaultUsers);
    const inputEmail = (utilisateur.email || "").trim().toLowerCase();

    if (existing.some((u) => u.email && u.email.trim().toLowerCase() === inputEmail)) {
      alert(`⚠️ Erreur : L'adresse e-mail "${utilisateur.email}" est déjà utilisée !`);
      return;
    }

    await createEntity("utilisateurs", "utilisateurs", utilisateur, defaultUsers);

    if (utilisateur.email) {
      await sendNotificationEmail({
        toEmail: utilisateur.email.trim(),
        recipientName: `${utilisateur.nom} ${utilisateur.prenom || ""}`.trim(),
        subject: `[PORTNET] Création de votre compte ${utilisateur.role}`,
        message: `Bonjour ${utilisateur.nom} ${utilisateur.prenom || ""},\n\nVotre compte ${utilisateur.role} sur PORTNET S.A. a été créé avec succès.\n\n- Identifiant : ${utilisateur.email}\n- Mot de passe : ${utilisateur.motDePasse || "Non spécifié"}\n- Rôle : ${utilisateur.role}\n\nCordialement,\nL'Équipe PORTNET S.A.`,
      });
    }

    alert(`✅ Utilisateur ajouté avec succès !\n📧 Un e-mail a été envoyé à : ${utilisateur.email}`);
    navigate("/utilisateurs");
  };

  return (
    <MainLayout>
      <h2 className="mb-4">Ajouter un Utilisateur</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="fw-bold">Nom</label>
          <input type="text" className="form-control" name="nom" value={utilisateur.nom} onChange={handleChange} required />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Prénom</label>
          <input type="text" className="form-control" name="prenom" value={utilisateur.prenom} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Email</label>
          <input type="email" className="form-control" name="email" placeholder="client@entreprise.ma" value={utilisateur.email} onChange={handleChange} required />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Téléphone</label>
          <input type="text" className="form-control" name="telephone" value={utilisateur.telephone} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Rôle</label>
          <select className="form-select" name="role" value={utilisateur.role} onChange={handleChange}>
            <option value="Administrateur">Administrateur</option>
            <option value="Agent">Agent</option>
            <option value="Client">Client</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="fw-bold">Mot de passe</label>
          <input type="password" className="form-control" name="motDePasse" value={utilisateur.motDePasse} onChange={handleChange} />
        </div>

        <button type="submit" className="btn btn-success"><i className="bi bi-check-circle me-1"></i> Enregistrer</button>
      </form>
    </MainLayout>
  );
}

export default AjouterUtilisateur;
