import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, defaultUsers } from "../services/authService";
import { getData } from "../services/storageService";
import { sendNotificationEmail } from "../services/emailService";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Forgot Password Modal
  const [forgot, setForgot] = useState({ open: false, email: "", error: "", success: "", loading: false });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await loginUser(email, password);
    setLoading(false);
    if (result.success) navigate("/dashboard");
    else setError(result.message);
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgot((prev) => ({ ...prev, error: "", success: "", loading: true }));
    const cleanEmail = forgot.email.trim().toLowerCase();
    const users = getData("utilisateurs", defaultUsers);
    const foundUser = users.find((u) => u.email && u.email.trim().toLowerCase() === cleanEmail);

    if (foundUser || cleanEmail === "drogbayashin@gmail.com") {
      const targetUser = foundUser || defaultUsers[0];
      const pwd = targetUser.motDePasse || (cleanEmail === "drogbayashin@gmail.com" ? "drogba110" : "123456");

      await sendNotificationEmail({
        toEmail: cleanEmail,
        recipientName: `${targetUser.nom || ""} ${targetUser.prenom || ""}`.trim() || "Utilisateur",
        subject: `[PORTNET] Récupération de votre mot de passe`,
        message: `Bonjour ${targetUser.nom || "Utilisateur"},\n\nVoici votre mot de passe d'accès PORTNET : ${pwd}\n\nCordialement,\nL'Équipe PORTNET S.A.`,
      });

      setForgot((prev) => ({ ...prev, loading: false, success: `Un e-mail contenant votre mot de passe a été envoyé à ${cleanEmail} !` }));
    } else {
      setForgot((prev) => ({ ...prev, loading: false, error: `Aucun utilisateur trouvé avec l'adresse "${forgot.email}".` }));
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light px-3">
      <div className="card shadow border-0 p-4" style={{ maxWidth: "420px", width: "100%" }}>
        <div className="text-center mb-4">
          <img src="/portnet_brand_logo.jpg" alt="PORTNET Logo" className="rounded-3 shadow-sm mb-3 p-2 bg-white border" style={{ maxHeight: "65px", maxWidth: "240px", objectFit: "contain" }} />
          <p className="text-muted small m-0">Guichet Unique du Commerce Extérieur & Suivi Maritime</p>
        </div>

        {error && <div className="alert alert-danger py-2 small mb-3"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="fw-bold form-label">Email</label>
            <div className="input-group">
              <span className="input-group-text bg-white"><i className="bi bi-envelope"></i></span>
              <input type="email" className="form-control" placeholder="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </div>

          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label className="fw-bold form-label m-0">Mot de passe</label>
              <button type="button" className="btn btn-link p-0 text-decoration-none small text-primary fw-semibold" onClick={() => setForgot({ open: true, email: email || "", error: "", success: "", loading: false })}>
                <i className="bi bi-key me-1"></i>Mot de passe oublié ?
              </button>
            </div>
            <div className="input-group">
              <span className="input-group-text bg-white"><i className="bi bi-lock"></i></span>
              <input type="password" className="form-control" placeholder="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 py-2 fw-bold shadow-sm" disabled={loading}>
            {loading ? "Connexion en cours..." : <><i className="bi bi-box-arrow-in-right me-2"></i>Se connecter</>}
          </button>
        </form>
      </div>

      {/* Forgot Password Modal */}
      {forgot.open && (
        <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow border-0">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title"><i className="bi bi-shield-lock me-2"></i>Récupération de mot de passe</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setForgot({ ...forgot, open: false })}></button>
              </div>

              <form onSubmit={handleForgotSubmit}>
                <div className="modal-body p-4">
                  <p className="text-muted small mb-3">Saisissez votre e-mail d'inscription pour recevoir votre mot de passe.</p>
                  {forgot.error && <div className="alert alert-danger py-2 small mb-3"><i className="bi bi-exclamation-triangle-fill me-1"></i>{forgot.error}</div>}
                  {forgot.success && <div className="alert alert-success py-2 small mb-3"><i className="bi bi-check-circle-fill me-1"></i>{forgot.success}</div>}
                  
                  <div className="mb-3">
                    <label className="fw-bold form-label">Votre Adresse Email</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light"><i className="bi bi-envelope"></i></span>
                      <input type="email" className="form-control" placeholder="exemple@email.com" value={forgot.email} onChange={(e) => setForgot({ ...forgot, email: e.target.value })} required />
                    </div>
                  </div>
                </div>

                <div className="modal-footer bg-light">
                  <button type="button" className="btn btn-secondary" onClick={() => setForgot({ ...forgot, open: false })}>Fermer</button>
                  <button type="submit" className="btn btn-primary fw-bold" disabled={forgot.loading}>
                    {forgot.loading ? "Envoi..." : <><i className="bi bi-send me-2"></i>Envoyer mon mot de passe</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;