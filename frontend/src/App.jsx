import { BrowserRouter, Routes, Route } from "react-router-dom";

import AppLayout from "./layouts/AppLayout";
import RequiereSesion from "./layouts/RequiereSesion";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NuevaMatricula from "./pages/NuevaMatricula";
import BuscarMatriculas from "./pages/BuscarMatriculas";
import CursosSecciones from "./pages/CursosSecciones";
import FichaMatricula from "./pages/FichaMatricula";
import Reportes from "./pages/Reportes";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<RequiereSesion />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/nueva-matricula" element={<NuevaMatricula />} />
            <Route path="/buscar-matriculas" element={<BuscarMatriculas />} />
            <Route path="/buscar-matriculas/:id" element={<FichaMatricula />} />
            <Route path="/cursos-secciones" element={<CursosSecciones />} />
            <Route path="/reportes" element={<Reportes />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
