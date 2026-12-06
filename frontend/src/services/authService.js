import { fetchAndSync, getData, saveData, updateEntity, addHistoryLog } from "./storageService";

export const defaultUsers = [
  {
    id: 1,
    nom: "Yassine",
    prenom: "Ghazi",
    email: "drogbayashin@gmail.com",
    motDePasse: "drogba110",
    telephone: "0698765432",
    role: "Administrateur",
  },
  {
    id: 2,
    nom: "Ahmed",
    prenom: "El Amrani",
    email: "ahmed@gmail.com",
    motDePasse: "123456",
    telephone: "0612345678",
    role: "Agent",
  },
];

export const getCurrentUser = () => {
  const session = localStorage.getItem("currentUser");
  if (session) {
    try {
      return JSON.parse(session);
    } catch (e) {
      return null;
    }
  }
  return defaultUsers[0];
};

export const setCurrentUser = (user) => {
  localStorage.setItem("currentUser", JSON.stringify(user));
};

export const logoutUser = () => {
  localStorage.removeItem("currentUser");
};

export const loginUser = async (email, password) => {
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanPassword = (password || "").trim();

  // Fetch current up-to-date users
  const users = await fetchAndSync("utilisateurs", "utilisateurs", defaultUsers);

  // Check matched user
  const found = users.find((u) => {
    const emailMatch = u.email?.trim().toLowerCase() === cleanEmail;
    const userPass = u.motDePasse ? u.motDePasse.trim() : (cleanEmail === "drogbayashin@gmail.com" ? "drogba110" : "123456");
    return emailMatch && userPass === cleanPassword;
  });

  if (found) {
    setCurrentUser(found);
    addHistoryLog("Connexion Utilisateur", `Connexion réussie (${found.email || found.nom})`);
    return { success: true, user: found };
  }

  // Fallback for default Admin if first time before sync
  if (cleanEmail === "drogbayashin@gmail.com" && cleanPassword === "drogba110") {
    const adminUser = defaultUsers[0];
    setCurrentUser(adminUser);
    addHistoryLog("Connexion Utilisateur", `Connexion réussie (${adminUser.email})`);
    return { success: true, user: adminUser };
  }

  return { success: false, message: "Email ou mot de passe incorrect." };
};

export const changeUserPassword = async (oldPassword, newPassword) => {
  const user = getCurrentUser();
  if (!user) {
    return { success: false, message: "Aucun utilisateur connecté." };
  }

  const userActualPass = user.motDePasse || (user.email?.toLowerCase().includes("drogba") ? "drogba110" : "123456");

  if (oldPassword.trim() !== userActualPass.trim()) {
    return { success: false, message: "L'ancien mot de passe est incorrect." };
  }

  if (!newPassword || newPassword.trim().length < 4) {
    return { success: false, message: "Le nouveau mot de passe doit contenir au moins 4 caractères." };
  }

  // Update current user object
  const updatedUser = { ...user, motDePasse: newPassword.trim() };
  setCurrentUser(updatedUser);

  // Update user in users array in LocalStorage and Sync API
  const users = getData("utilisateurs", defaultUsers);
  const updatedUsers = users.map((u) =>
    String(u.id) === String(user.id) || u.email?.toLowerCase() === user.email?.toLowerCase()
      ? { ...u, motDePasse: newPassword.trim() }
      : u
  );

  saveData("utilisateurs", updatedUsers);

  try {
    if (user.id) {
      await updateEntity("utilisateurs", "utilisateurs", user.id, updatedUser, defaultUsers);
    }
  } catch (err) {
    console.warn("API password sync warning:", err);
  }

  addHistoryLog("Changement Mot de Passe", `Mot de passe mis à jour par ${user.nom || user.email}`);

  return { success: true, message: "Votre mot de passe a été modifié avec succès !" };
};
