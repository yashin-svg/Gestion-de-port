export const defaultMarchandises = [
  {
    id: 1,
    designation: "PC Dell",
    description: "Laptop Dell Latitude",
    poids: 15,
    statut: "En attente",
    client: "Ahmed",
    navire: "MSC Maria",
    conteneur: "CNT001"
  },
  {
    id: 2,
    designation: "Télévision",
    description: "Samsung 55 pouces",
    poids: 30,
    statut: "En transit",
    client: "Yassine",
    navire: "Atlantic",
    conteneur: "CNT002"
  }
];

export const STATUT_CONFIG = {
  "Livrée": { bg: "bg-success", icon: "bi-check-circle-fill" },
  "En transit": { bg: "bg-primary", icon: "bi-truck" },
  "Dédouanement": { bg: "bg-info text-dark", icon: "bi-shield-check" },
  "Stockée": { bg: "bg-secondary", icon: "bi-box-seam" },
  "En attente": { bg: "bg-warning text-dark", icon: "bi-clock-history" }
};