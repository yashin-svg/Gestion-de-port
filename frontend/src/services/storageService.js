import { fetchApi } from "./apiService";

export const defaultHistorique = [];

export const getData = (key, defaultData) => {
  const data = localStorage.getItem(key);
  if (data) {
    try {
      return JSON.parse(data);
    } catch(e) {
      return defaultData;
    }
  }
  localStorage.setItem(key, JSON.stringify(defaultData));
  return defaultData;
};

export const saveData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const addHistoryLog = (action, details = "") => {
  const sessionUser = localStorage.getItem("currentUser");
  let userName = "Système";
  if (sessionUser) {
    try {
      const parsed = JSON.parse(sessionUser);
      userName = `${parsed.nom || ""} ${parsed.prenom || ""}`.trim() || "Utilisateur";
    } catch (e) {}
  }

  const currentHistory = getData("historique", []);
  const now = new Date();
  const dateStr =
    now.toLocaleDateString("fr-FR") +
    " " +
    now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

  const newLog = {
    id: Date.now(),
    date: dateStr,
    utilisateur: userName,
    action: action,
    details: details || "-",
  };

  const updated = [newLog, ...currentHistory];
  saveData("historique", updated);
  return updated;
};

export const fetchAndSync = async (key, endpoint, defaultData) => {
  const localData = getData(key, defaultData);
  const apiData = await fetchApi(`${endpoint}/`);
  if (apiData && Array.isArray(apiData)) {
    saveData(key, apiData);
    return apiData;
  }
  return localData;
};

export const createEntity = async (key, endpoint, newItem, defaultData) => {
  const localItems = getData(key, defaultData);
  const res = await fetchApi(`${endpoint}/`, "POST", newItem);
  
  const entityName = newItem.designation || newItem.nom || newItem.numero || newItem.email || "";
  addHistoryLog(`Ajout dans ${key}`, entityName ? `Élément: ${entityName}` : `Nouvel élément créé`);

  if (res && res.id) {
    const updated = [res, ...localItems.filter((i) => i.id !== res.id)];
    saveData(key, updated);
    return res;
  } else {
    const lastId = localItems.length > 0 ? Math.max(...localItems.map((i) => Number(i.id) || 0)) : 0;
    const itemWithId = { id: lastId + 1, ...newItem };
    const updated = [itemWithId, ...localItems];
    saveData(key, updated);
    return itemWithId;
  }
};

export const updateEntity = async (key, endpoint, id, updatedItem, defaultData) => {
  const localItems = getData(key, defaultData);
  const res = await fetchApi(`${endpoint}/${id}/`, "PUT", updatedItem);
  const finalObj = res || { id: Number(id), ...updatedItem };
  const updated = localItems.map((i) => (String(i.id) === String(id) ? { ...i, ...finalObj } : i));
  saveData(key, updated);

  const entityName = updatedItem.designation || updatedItem.nom || updatedItem.numero || updatedItem.email || "";
  addHistoryLog(`Modification dans ${key}`, `ID ${id} ${entityName ? `(${entityName})` : ""}`);

  return finalObj;
};

export const deleteEntity = async (key, endpoint, id, defaultData) => {
  const localItems = getData(key, defaultData);
  await fetchApi(`${endpoint}/${id}/`, "DELETE");
  const updated = localItems.filter((i) => String(i.id) !== String(id));
  saveData(key, updated);

  addHistoryLog(`Suppression dans ${key}`, `ID ${id} supprimé`);

  return updated;
};