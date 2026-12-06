import { useState } from "react";
import MainLayout from "../layouts/MainLayout";
import { getData, createEntity } from "../services/storageService";
import { useNavigate } from "react-router-dom";
import { defaultMarchandises, STATUT_CONFIG } from "../services/marchandiseService";
import { defaultConteneurs } from "../services/conteneurService";
import { defaultNavires } from "../services/navireService";
import { sendNotificationEmail } from "../services/emailService";
import Select from "react-select";

function AjouterMarchandise() {
  const navigate = useNavigate();
  const utilisateurs = getData("utilisateurs", []);
  const navires = getData("navires", defaultNavires);
  const conteneurs = getData("conteneurs", defaultConteneurs);

  // Filter only clients if available
  const clientsOnly = utilisateurs.filter((u) => u.role === "Client");
  const usersToDisplay = clientsOnly.length > 0 ? clientsOnly : utilisateurs;

  const clientOptions = usersToDisplay.map((u) => ({
    value: `${u.nom} ${u.prenom || ""}`.trim(),
    label: `${u.nom} ${u.prenom || ""}`.trim() + (u.email ? ` (${u.email})` : ""),
    email: u.email || "",
  }));

  const conteneurOptions = conteneurs.map((c) => ({
    value: c.numero,
    label: `${c.numero}${c.navire ? ` (Navire: ${c.navire})` : ""}`,
  }));

  const navireOptions = navires.map((n) => ({ value: n.nom, label: n.nom }));

  const [marchandise, setMarchandise] = useState({
    codeSH: "",
    designation: "",
    description: "",
    poids: "",
    statut: "En attente",
    client: "",
    conteneur: "",
    navire: "",
  });

  const handleChange = (e) => setMarchandise({ ...marchandise, [e.target.name]: e.target.value });

  const handleConteneurChange = (selected) => {
    const val = selected ? selected.value : "";
    const matched = conteneurs.find((c) => c.numero === val);
    setMarchandise((prev) => ({ ...prev, conteneur: val, navire: matched?.navire || prev.navire }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createEntity("marchandises", "marchandises", marchandise, defaultMarchandises);

    // Find client email
    const clientInput = (marchandise.client || "").trim().toLowerCase();
    const matchedUser = utilisateurs.find((u) => {
      const full = `${u.nom} ${u.prenom || ""}`.trim().toLowerCase();
      return clientInput === full || clientInput === (u.nom || "").trim().toLowerCase();
    });

    const recipientEmail = matchedUser?.email || (marchandise.client ? `${marchandise.client.toLowerCase().replace(/\s+/g, ".")}@gmail.com` : "client@portnet.ma");

    await sendNotificationEmail({
      toEmail: recipientEmail,
      recipientName: marchandise.client || "Client",
      subject: `[PORTNET] Nouvelle Marchandise Créée - ${marchandise.designation}`,
      message: `Bonjour ${marchandise.client || "Cher Client"},\n\nUne nouvelle marchandise "${marchandise.designation}" a été créée sur votre espace PORTNET.\n\n- Statut initial : ${marchandise.statut}\n- Code SH : ${marchandise.codeSH || "N/A"}\n- Navire transporteur : ${marchandise.navire || "N/A"}\n- Conteneur : ${marchandise.conteneur || "N/A"}\n\nCordialement,\nL'Équipe PORTNET S.A.`,
    });

    alert(`✅ Marchandise ajoutée avec succès !\n📧 Un e-mail de notification automatique a été envoyé au client (${marchandise.client}) à : ${recipientEmail}`);
    navigate("/marchandises");
  };

  return (
    <MainLayout>
      <h2 className="mb-4">Ajouter une Marchandise</h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="fw-bold">Désignation</label>
          <input type="text" name="designation" className="form-control" placeholder="Ex: PC Dell Latitude" value={marchandise.designation} onChange={handleChange} required />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Code SH (Saisie manuelle)</label>
          <input type="text" name="codeSH" className="form-control" placeholder="Ex: 8471.30.00" value={marchandise.codeSH} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Description</label>
          <textarea name="description" className="form-control" rows="3" placeholder="Description détaillée..." value={marchandise.description} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Poids (Kg)</label>
          <input type="number" name="poids" className="form-control" placeholder="Ex: 15" value={marchandise.poids} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Statut</label>
          <select name="statut" className="form-select" value={marchandise.statut} onChange={handleChange}>
            {Object.keys(STATUT_CONFIG).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="mb-3">
          <label className="fw-bold">Client Destinataire</label>
          <Select
            options={clientOptions}
            placeholder="Sélectionner un client..."
            noOptionsMessage={() => "Aucun client disponible"}
            onChange={(selected) => setMarchandise({ ...marchandise, client: selected ? selected.value : "" })}
          />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Conteneur</label>
          <Select
            options={conteneurOptions}
            value={conteneurOptions.find((opt) => opt.value === marchandise.conteneur) || null}
            placeholder="Sélectionner un conteneur..."
            noOptionsMessage={() => "Aucun conteneur disponible"}
            onChange={handleConteneurChange}
          />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Navire</label>
          <Select
            options={navireOptions}
            value={navireOptions.find((opt) => opt.value === marchandise.navire) || null}
            placeholder="Sélectionner un navire..."
            noOptionsMessage={() => "Aucun navire disponible"}
            onChange={(selected) => setMarchandise({ ...marchandise, navire: selected ? selected.value : "" })}
          />
        </div>

        <button type="submit" className="btn btn-success">
          <i className="bi bi-check-circle me-1"></i> Enregistrer
        </button>
      </form>
    </MainLayout>
  );
}

export default AjouterMarchandise;
