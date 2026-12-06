import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { defaultMarchandises, STATUT_CONFIG } from "../services/marchandiseService";
import { fetchAndSync, updateEntity, getData } from "../services/storageService";
import { sendNotificationEmail } from "../services/emailService";

function ModifierMarchandise() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [marchandise, setMarchandise] = useState(() => {
    const found = getData("marchandises", defaultMarchandises).find((m) => String(m.id) === String(id));
    return found || { codeSH: "", designation: "", description: "", poids: "", statut: "En attente", client: "", navire: "", conteneur: "" };
  });

  useEffect(() => {
    fetchAndSync("marchandises", "marchandises", defaultMarchandises).then((items) => {
      const found = items.find((m) => String(m.id) === String(id));
      if (found) setMarchandise(found);
    });
  }, [id]);

  const handleChange = (e) => setMarchandise({ ...marchandise, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateEntity("marchandises", "marchandises", id, marchandise, defaultMarchandises);

    const clientInput = (marchandise.client || "").trim().toLowerCase();
    const matchedUser = getData("utilisateurs", []).find((u) => {
      const full = `${u.nom} ${u.prenom || ""}`.trim().toLowerCase();
      return clientInput === full || clientInput === (u.nom || "").trim().toLowerCase();
    });

    const recipientEmail = matchedUser?.email || (marchandise.client ? `${marchandise.client.toLowerCase().replace(/\s+/g, ".")}@gmail.com` : "client@portnet.ma");

    await sendNotificationEmail({
      toEmail: recipientEmail,
      recipientName: marchandise.client || "Client",
      subject: `[PORTNET] Mise à jour de Statut - ${marchandise.designation}`,
      message: `Bonjour ${marchandise.client || "Cher Client"},\n\nLe statut de votre marchandise "${marchandise.designation}" a été mis à jour avec succès sur PORTNET.\n\n- Nouveau statut : ${marchandise.statut}\n- Code SH : ${marchandise.codeSH || "N/A"}\n- Navire transporteur : ${marchandise.navire || "N/A"}\n- Conteneur : ${marchandise.conteneur || "N/A"}\n\nCordialement,\nL'Équipe PORTNET S.A.`,
    });

    alert(`✅ Marchandise modifiée avec succès !\n📧 Un e-mail de notification automatique a été envoyé au client (${marchandise.client}) à : ${recipientEmail}`);
    navigate("/marchandises");
  };

  return (
    <MainLayout>
      <h2 className="mb-4">Modifier une Marchandise</h2>

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="fw-bold">Désignation</label>
          <input type="text" className="form-control" name="designation" value={marchandise.designation || marchandise.nom || ""} onChange={handleChange} required />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Code SH (Saisie manuelle)</label>
          <input type="text" className="form-control" name="codeSH" value={marchandise.codeSH || ""} onChange={handleChange} placeholder="Ex: 8471.30.00" />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Description</label>
          <textarea className="form-control" rows="3" name="description" value={marchandise.description || ""} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Poids (Kg)</label>
          <input className="form-control" type="number" name="poids" value={marchandise.poids || ""} onChange={handleChange} />
        </div>

        <div className="mb-3">
          <label className="fw-bold">Statut</label>
          <select className="form-select" name="statut" value={marchandise.statut || "En attente"} onChange={handleChange}>
            {Object.keys(STATUT_CONFIG).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn btn-primary">
          <i className="bi bi-save me-1"></i> Modifier
        </button>
      </form>
    </MainLayout>
  );
}

export default ModifierMarchandise;