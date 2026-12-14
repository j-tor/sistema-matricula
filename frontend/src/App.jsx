import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AppLayout from "./layouts/AppLayout";
import RequiereSesion from "./layouts/RequiereSesion";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NuevaMatricula from "./pages/NuevaMatricula";
import BuscarMatriculas from "./pages/BuscarMatriculas";
import CursosSecciones from "./pages/CursosSecciones";
import FichaMatricula from "./pages/FichaMatricula";
import ReporteEstudiantes from "./pages/ReporteEstudiantes";
import ReporteEncargados from "./pages/ReporteEncargados";
import EditarMatricula from "./pages/EditarMatricula";
import Usuarios from "./pages/Usuarios";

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
            <Route path="/buscar-matriculas/:id/editar" element={<EditarMatricula />} />
            <Route path="/cursos-secciones" element={<CursosSecciones />} />
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/reportes" element={<Navigate to="/reportes/estudiantes" replace />} />
            <Route path="/reportes/estudiantes" element={<ReporteEstudiantes />} />
            <Route path="/reportes/encargados" element={<ReporteEncargados />} />
            <Route path="/reportes/estudiantes/:id" element={<FichaMatricula />} />
            <Route path="/reportes/estudiantes/:id/editar" element={<EditarMatricula />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
