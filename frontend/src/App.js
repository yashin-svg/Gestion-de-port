import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Marchandises from "./pages/Marchandises";
import AjouterMarchandise from "./pages/AjouterMarchandise";
import ModifierMarchandise from "./pages/ModifierMarchandise";
import DetailsMarchandise from "./pages/DetailsMarchandise";
import Navires from "./pages/Navires";
import AjouterNavire from "./pages/AjouterNavire";
import ModifierNavire from "./pages/ModifierNavire";
import DetailsNavire from "./pages/DetailsNavire";
import Conteneurs from "./pages/Conteneurs";
import AjouterConteneur from "./pages/AjouterConteneur";
import ModifierConteneur from "./pages/ModifierConteneur";
import DetailsConteneur from "./pages/DetailsConteneur";
import Utilisateurs from "./pages/Utilisateurs";
import AjouterUtilisateur from "./pages/AjouterUtilisateur";
import ModifierUtilisateur from "./pages/ModifierUtilisateur";
import DetailsUtilisateur from "./pages/DetailsUtilisateur";
import Historique from "./pages/Historique";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/historique" element={<Historique />} />

        {/* Marchandises */}
        <Route path="/marchandises" element={<Marchandises />} />
        <Route path="/ajouter-marchandise" element={<AjouterMarchandise />} />
        <Route path="/modifier-marchandise/:id" element={<ModifierMarchandise />} />
        <Route path="/details-marchandise/:id" element={<DetailsMarchandise />} />

        {/* Navires */}
        <Route path="/navires" element={<Navires />} />
        <Route path="/ajouter-navire" element={<AjouterNavire />} />
        <Route path="/modifier-navire/:id" element={<ModifierNavire />} />
        <Route path="/details-navire/:id" element={<DetailsNavire />} />

        {/* Conteneurs */}
        <Route path="/conteneurs" element={<Conteneurs />} />
        <Route path="/ajouter-conteneur" element={<AjouterConteneur />} />
        <Route path="/modifier-conteneur/:id" element={<ModifierConteneur />} />
        <Route path="/details-conteneur/:id" element={<DetailsConteneur />} />

        {/* Utilisateurs */}
        <Route path="/utilisateurs" element={<Utilisateurs />} />
        <Route path="/ajouter-utilisateur" element={<AjouterUtilisateur />} />
        <Route path="/modifier-utilisateur/:id" element={<ModifierUtilisateur />} />
        <Route path="/details-utilisateur/:id" element={<DetailsUtilisateur />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
