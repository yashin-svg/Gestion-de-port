import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser, changeUserPassword } from "../services/authService";

function Navbar({ onToggleSidebar }) {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const [showProfile, setShowProfile] = useState(false);
  const [showPassForm, setShowPassForm] = useState(false);
  const [passData, setPassData] = useState({ old: "", new: "", confirm: "" });
  const [passStatus, setPassStatus] = useState({ error: "", success: "", loading: false });

  const userName = currentUser ? `${currentUser.nom || ""} ${currentUser.prenom || ""}`.trim() || "Utilisateur" : "Yassine Ghazi";
  const userRole = currentUser?.role || "Administrateur";

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passData.new !== passData.confirm) {
      setPassStatus({ error: "Les nouveaux mots de passe ne correspondent pas.", success: "", loading: false });
      return;
    }
    setPassStatus({ error: "", success: "", loading: true });
    const res = await changeUserPassword(passData.old, passData.new);
    if (res.success) {
      setPassStatus({ error: "", success: res.message, loading: false });
      setPassData({ old: "", new: "", confirm: "" });
    } else {
      setPassStatus({ error: res.message, success: "", loading: false });
    }
  };

  const closeProfile = () => {
    setShowProfile(false);
    setShowPassForm(false);
    setPassStatus({ error: "", success: "", loading: false });
    setPassData({ old: "", new: "", confirm: "" });
  };

  return (
    <>
      <nav className="navbar bg-white shadow-sm px-2 px-md-4 py-2 border-bottom">
        <div className="container-fluid d-flex align-items-center justify-content-between flex-nowrap p-0">
          <div className="d-flex align-items-center me-2 flex-wrap flex-sm-nowrap">
            <button className="btn btn-light p-1 px-2 border d-lg-none me-1.5" onClick={onToggleSidebar} type="button">
              <i className="bi bi-list fs-4"></i>
            </button>

            <button className="btn btn-outline-secondary btn-sm me-2 shadow-sm d-flex align-items-center" onClick={() => navigate(-1)} type="button">
              <i className="bi bi-arrow-left me-1"></i>
              <span className="d-none d-md-inline">Retour</span>
            </button>

            <div className="d-flex align-items-center d-lg-none me-2">
              <img src="/portnet_brand_logo.jpg" alt="PORTNET Logo" className="rounded p-1 bg-white border" style={{ maxHeight: "32px", maxWidth: "100px", objectFit: "contain" }} />
            </div>

            <span className="text-dark fw-semibold lh-1" style={{ fontSize: "0.85rem" }}>
              👋 Bienvenue, <strong className="text-primary">{userName}</strong>
            </span>
          </div>

          <div className="dropdown ms-auto">
            <button className="btn btn-light dropdown-toggle d-flex align-items-center p-1 px-2.5 border shadow-sm rounded-3" type="button" data-bs-toggle="dropdown">
              <i className="bi bi-person-circle fs-4 me-1.5 text-primary"></i>
              <div className="text-start me-1">
                <div className="fw-bold small lh-1 text-truncate" style={{ maxWidth: "120px" }}>{userName}</div>
                <small className="text-muted d-none d-sm-block" style={{ fontSize: "0.68rem" }}>{userRole}</small>
              </div>
            </button>

            <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0">
              <li className="px-3 py-2 border-bottom bg-light">
                <div className="fw-bold text-dark">{userName}</div>
                <small className="text-muted">{userRole}</small>
              </li>
              <li>
                <button className="dropdown-item py-2" type="button" onClick={() => setShowProfile(true)}>
                  <i className="bi bi-person me-2 text-primary"></i>Mon Profil
                </button>
              </li>
              <li><hr className="dropdown-divider m-0" /></li>
              <li>
                <button className="dropdown-item py-2 text-danger" onClick={() => { logoutUser(); navigate("/"); }}>
                  <i className="bi bi-box-arrow-right me-2"></i>Déconnexion
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Profile & Security Modal */}
      {showProfile && (
        <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content shadow border-0">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title"><i className="bi bi-person-badge me-2"></i>Mon Profil & Sécurité</h5>
                <button type="button" className="btn-close btn-close-white" onClick={closeProfile}></button>
              </div>
              <div className="modal-body p-4">
                <div className="text-center mb-4">
                  <div className="bg-light d-inline-flex p-3 rounded-circle mb-2">
                    <i className="bi bi-person-circle fs-1 text-primary"></i>
                  </div>
                  <h4 className="fw-bold m-0">{userName}</h4>
                  <span className="badge bg-primary mt-1">{userRole}</span>
                </div>

                <ul className="list-group list-group-flush mb-3">
                  {[
                    { label: "Nom", val: currentUser?.nom || "Yassine", icon: "bi-person" },
                    { label: "Prénom", val: currentUser?.prenom || "Ghazi", icon: "bi-person" },
                    { label: "Email", val: currentUser?.email || "drogbayashin@gmail.com", icon: "bi-envelope" },
                    { label: "Téléphone", val: currentUser?.telephone || "0698765432", icon: "bi-telephone" },
                    { label: "Rôle", val: userRole, icon: "bi-shield-check" }
                  ].map((field, i) => (
                    <li key={i} className="list-group-item d-flex justify-content-between align-items-center py-2.5">
                      <span className="text-muted"><i className={`bi ${field.icon} me-2`}></i>{field.label} :</span>
                      <strong className="text-dark">{field.val}</strong>
                    </li>
                  ))}
                </ul>

                <div className="border-top pt-3 mt-3">
                  <button type="button" className="btn btn-outline-primary w-100 fw-semibold d-flex justify-content-between align-items-center py-2" onClick={() => setShowPassForm(!showPassForm)}>
                    <span><i className="bi bi-key-fill me-2"></i>Changer le mot de passe</span>
                    <i className={`bi bi-chevron-${showPassForm ? "up" : "down"}`}></i>
                  </button>

                  {showPassForm && (
                    <form onSubmit={handlePasswordSubmit} className="bg-light p-3 rounded-3 mt-3 border">
                      <h6 className="fw-bold mb-3 text-primary"><i className="bi bi-shield-lock me-2"></i>Modification du mot de passe</h6>
                      {passStatus.error && <div className="alert alert-danger py-2 small mb-3"><i className="bi bi-exclamation-triangle me-1"></i>{passStatus.error}</div>}
                      {passStatus.success && <div className="alert alert-success py-2 small mb-3"><i className="bi bi-check-circle me-1"></i>{passStatus.success}</div>}
                      
                      {["old", "new", "confirm"].map((f) => (
                        <div className="mb-3" key={f}>
                          <label className="form-label small fw-bold mb-1">
                            {f === "old" ? "Ancien mot de passe" : f === "new" ? "Nouveau mot de passe" : "Confirmer le nouveau mot de passe"}
                          </label>
                          <input
                            type="password"
                            className="form-control form-control-sm"
                            value={passData[f]}
                            onChange={(e) => setPassData({ ...passData, [f]: e.target.value })}
                            required
                          />
                        </div>
                      ))}

                      <div className="d-flex justify-content-end gap-2">
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setShowPassForm(false)}>Annuler</button>
                        <button type="submit" className="btn btn-sm btn-primary fw-bold" disabled={passStatus.loading}>
                          {passStatus.loading ? "Enregistrement..." : <><i className="bi bi-check-lg me-1"></i>Valider</>}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
              <div className="modal-footer bg-light">
                <button type="button" className="btn btn-secondary" onClick={closeProfile}>Fermer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;