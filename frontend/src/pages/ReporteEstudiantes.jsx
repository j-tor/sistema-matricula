import { useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import PageIntro from "../components/layout/PageIntro";
import Tarjeta, { TarjetaEncabezado } from "../components/ui/Tarjeta";
import EstadoChip from "../components/listados/EstadoChip";
import FiltroLista from "../components/listados/FiltroLista";
import TablaDatos from "../components/listados/TablaDatos";
import usePendiente from "../components/listados/usePendiente";
import { ESTADOS, opcionesDe } from "../components/listados/etiquetas";
import PestanasReportes from "../components/reportes/PestanasReportes";
import BotonesExportar from "../components/reportes/BotonesExportar";
import ListadoImpresion from "../components/reportes/ListadoImpresion";
import AccionesEstudiante from "../components/reportes/AccionesEstudiante";
import RetirarDialog from "../components/reportes/RetirarDialog";
import CambiarSeccionDialog from "../components/reportes/CambiarSeccionDialog";
import api from "../services/api";

const filtroInicial = {
  anio: "",
  curso: "",
  seccion: "",
  bachillerato: "",
};

export default function ReporteEstudiantes() {
  const navigate = useNavigate();
  const { anioLectivo } = useOutletContext();
  const { pendiente, avisoPendiente } = usePendiente();
  const [filtro, setFiltro] = useState(filtroInicial);
  const [aniosDisponibles, setAniosDisponibles] = useState([]);
  const [matriculas, setMatriculas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [errorCarga, setErrorCarga] = useState("");
  const [exito, setExito] = useState("");
  const [matriculaRetiro, setMatriculaRetiro] = useState(null);
  const [retirando, setRetirando] = useState(false);
  const [errorRetiro, setErrorRetiro] = useState("");
  const envioEnCurso = useRef(false);
  const [secciones, setSecciones] = useState([]);
  const [errorSecciones, setErrorSecciones] = useState("");
  const [matriculaCambio, setMatriculaCambio] = useState(null);
  const [cambiandoSeccion, setCambiandoSeccion] = useState(false);
  const [errorCambio, setErrorCambio] = useState("");
  const cambioEnCurso = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    api
      .get("/secciones", {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!Array.isArray(data)) {
          throw new Error("Respuesta inválida de secciones.");
        }

        if (!controller.signal.aborted) {
          setSecciones(data);
          setErrorSecciones("");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setErrorSecciones(
            "No se pudieron cargar las secciones disponibles.",
          );
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    setFiltro({
      anio: anioLectivo ? Number(anioLectivo) : "",
      curso: "",
      seccion: "",
      bachillerato: "",
    });
  }, [anioLectivo]);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarAnios() {
      try {
        const [respuestaAnios, respuestaActual] = await Promise.all([
          api.get("/anios-lectivos", {
            signal: controller.signal,
          }),
          api.get("/anios-lectivos/actual", {
            signal: controller.signal,
          }),
        ]);

        const registros = respuestaAnios.data;
        const anioActual = respuestaActual.data?.anioActual;

        if (!Array.isArray(registros) || !Number.isInteger(anioActual)) {
          throw new Error("Respuesta de años inválida.");
        }

        const disponibles = registros
          .filter(
            (registro) =>
              registro.activo === true &&
              Number.isInteger(registro.anio) &&
              registro.anio <= anioActual,
          )
          .map((registro) => registro.anio)
          .sort((a, b) => b - a);

        if (!controller.signal.aborted) {
          setAniosDisponibles(disponibles);
        }
      } catch {
        if (!controller.signal.aborted) {
          setErrorCarga("No se pudieron consultar los años lectivos.");
        }
      }
    }

    void cargarAnios();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setMatriculas([]);
    setErrorCarga("");

    if (!filtro.anio) {
      setCargando(false);
      return () => controller.abort();
    }

    setCargando(true);

    api
      .get("/matriculas", {
        params: {
          anio: filtro.anio,
          estado: "VIGENTE",
        },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!Array.isArray(data)) {
          throw new Error("Respuesta inválida del servidor.");
        }

        if (!controller.signal.aborted) {
          setMatriculas(data);
        }
      })
      .catch((errorSolicitud) => {
        if (!controller.signal.aborted) {
          const mensaje = errorSolicitud.response?.data?.message;

          setErrorCarga(
            typeof mensaje === "string"
              ? mensaje
              : "No se pudieron cargar los estudiantes.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      });

    return () => controller.abort();
  }, [filtro.anio]);

  const cambiar = (campo) => (valor) => {
    setFiltro((actual) => ({
      ...actual,
      [campo]: valor,
      ...(campo === "anio" ? { curso: "", seccion: "", bachillerato: "" } : {}),
      ...(campo === "curso" ? { seccion: "", bachillerato: "" } : {}),
    }));
  };

  const estudiantes = matriculas
    .filter(
      (m) =>
        m.estado === "VIGENTE" &&
        (filtro.curso === "" || m.curso === filtro.curso) &&
        (filtro.seccion === "" || m.seccion === Number(filtro.seccion)) &&
        (filtro.bachillerato === "" || m.bachillerato === filtro.bachillerato),
    )
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  const seccionOrigen = secciones.find(
    (s) => s.idSeccion === matriculaCambio?.idSeccion,
  );

  const opcionesCambio = seccionOrigen
    ? secciones
        .filter(
          (s) =>
            s.activo === true &&
            s.anio === matriculaCambio.anio &&
            s.idCurso === seccionOrigen.idCurso &&
            s.idBachillerato ===
              seccionOrigen.idBachillerato &&
            s.idSeccion !== seccionOrigen.idSeccion,
        )
        .sort((a, b) => a.numero - b.numero)
    : [];
  const cursosFiltrados = matriculas.filter(
    (m) => filtro.curso === "" || m.curso === filtro.curso,
  );

  const titulo = filtro.curso
    ? `${filtro.curso}${filtro.seccion === "" ? "" : `-${filtro.seccion}`}`
    : "Todos los cursos";

  const detalle = [filtro.anio, titulo, filtro.bachillerato]
    .filter(Boolean)
    .join(" · ");

  function solicitarRetiro(matricula) {
    if (matricula.estado !== "VIGENTE") return;

    setExito("");
    setErrorRetiro("");
    setMatriculaRetiro(matricula);
  }

  async function confirmarRetiro(motivo) {
    if (!matriculaRetiro || envioEnCurso.current) return;

    const matricula = matriculaRetiro;

    envioEnCurso.current = true;
    setRetirando(true);
    setErrorRetiro("");

    try {
      const { data } = await api.patch(
        `/matriculas/${matricula.idMatricula}/retirar`,
        { motivo },
      );

      if (data.estado !== "RETIRADA") {
        throw new Error("Respuesta de retiro inválida.");
      }

      setMatriculas((anteriores) =>
        anteriores.filter((fila) => fila.idMatricula !== matricula.idMatricula),
      );

      setExito(
        `${matricula.nombre} fue retirado de la sección ` +
          `${matricula.curso}-${matricula.seccion} correctamente.`,
      );

      setMatriculaRetiro(null);
    } catch (errorSolicitud) {
      const mensaje = errorSolicitud.response?.data?.message;

      setErrorRetiro(
        typeof mensaje === "string"
          ? mensaje
          : "No se pudo retirar al estudiante. Inténtelo nuevamente.",
      );
    } finally {
      envioEnCurso.current = false;
      setRetirando(false);
    }
  }

  function solicitarCambioSeccion(matricula) {
    if (matricula.estado !== "VIGENTE") return;

    if (
      !secciones.some(
        (s) => s.idSeccion === matricula.idSeccion,
      )
    ) {
      setErrorSecciones(
        "No se encontró la sección actual. Actualice la página.",
      );
      return;
    }

    setExito("");
    setErrorCambio("");
    setMatriculaCambio(matricula);
  }

  async function confirmarCambioSeccion(idSeccionDestino) {
    if (!matriculaCambio || cambioEnCurso.current) return;

    const matricula = matriculaCambio;
    const destino = opcionesCambio.find(
      (s) => s.idSeccion === idSeccionDestino,
    );

    if (!destino) {
      setErrorCambio(
        "Debe seleccionar una sección de destino válida.",
      );
      return;
    }

    cambioEnCurso.current = true;
    setCambiandoSeccion(true);
    setErrorCambio("");

    try {
      const { data } = await api.patch(
        `/matriculas/${matricula.idMatricula}/cambiar-seccion`,
        { idSeccionDestino },
      );

      if (
        data.idSeccion !== idSeccionDestino ||
        data.estado !== "VIGENTE"
      ) {
        throw new Error(
          "La respuesta del cambio de sección no es válida.",
        );
      }

      setMatriculas((anteriores) =>
        anteriores.map((fila) =>
          fila.idMatricula === matricula.idMatricula
            ? {
                ...fila,
                idSeccion: data.idSeccion,
                seccion: data.seccion,
              }
            : fila,
        ),
      );

      setExito(
        `${matricula.nombre} fue cambiado de ` +
          `${matricula.curso}-${matricula.seccion} a ` +
          `${matricula.curso}-${data.seccion} correctamente.`,
      );

      setMatriculaCambio(null);
    } catch (errorSolicitud) {
      const mensaje = errorSolicitud.response?.data?.message;

      setErrorCambio(
        typeof mensaje === "string"
          ? mensaje
          : "No se pudo cambiar de sección. Inténtelo nuevamente.",
      );
    } finally {
      cambioEnCurso.current = false;
      setCambiandoSeccion(false);
    }
  }

  const columnas = [
    {
      id: "numero",
      titulo: "N.º",
      valor: (_, i) => String(i + 1).padStart(2, "0"),
    },
    {
      id: "nombre",
      titulo: "Nombre completo",
      valor: (m) => m.nombre,
      celda: (m) => <b>{m.nombre}</b>,
    },
    {
      id: "identidad",
      titulo: "Identidad",
      valor: (m) => m.identidad,
    },
    {
      id: "seccion",
      titulo: "Curso-Sección",
      valor: (m) => `${m.curso}-${m.seccion}`,
    },
    {
      id: "edad",
      titulo: "Edad",
      valor: (m) => m.edad ?? "—",
    },
    {
      id: "estado",
      titulo: "Estado",
      valor: (m) => ESTADOS[m.estado],
      celda: (m) => <EstadoChip estado={m.estado} />,
    },
    {
      id: "acciones",
      titulo: "Acciones",
      celda: (m) => (
        <AccionesEstudiante
          nombre={m.nombre}
          onVer={() => navigate(`/reportes/estudiantes/${m.idMatricula}`) }
          onEditar={() => navigate(`/reportes/estudiantes/${m.idMatricula}/editar`) }
          editable={m.estado === "VIGENTE"}
          onCambiarSeccion={() => solicitarCambioSeccion(m)}
          onRetirar={() => solicitarRetiro(m)}
          cambiando={cambiandoSeccion}
          retirando={retirando}
        />
      ),
    },
  ];

  return (
    <>
      <PestanasReportes />

      <PageIntro
        titulo="Listado de estudiantes"
        descripcion="Genere y exporte listados de matrícula."
        acciones={
          <BotonesExportar
            titulo="Listado de estudiantes"
            columnas={columnas}
            filas={estudiantes}
            detalle={detalle}
          />
        }
      />

      {errorSecciones && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorSecciones}
        </Alert>
      )}

      {errorCarga && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorCarga}
        </Alert>
      )}

      {exito && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setExito("")}>
          {exito}
        </Alert>
      )}

      <Tarjeta sx={{ px: 2.25, py: 2, mb: 2.25 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(4, 1fr)",
            },
            gap: 1.5,
          }}
        >
          <FiltroLista
            label="Año"
            valor={filtro.anio}
            onCambiar={cambiar("anio")}
            opciones={aniosDisponibles}
          />

          <FiltroLista
            label="Curso"
            valor={filtro.curso}
            onCambiar={cambiar("curso")}
            opciones={opcionesDe(matriculas, "curso")}
          />

          <FiltroLista
            label="Sección"
            todos="Todas"
            valor={filtro.seccion}
            onCambiar={cambiar("seccion")}
            opciones={opcionesDe(cursosFiltrados, "seccion")}
          />

          <FiltroLista
            label="Bachillerato"
            valor={filtro.bachillerato}
            onCambiar={cambiar("bachillerato")}
            opciones={opcionesDe(cursosFiltrados, "bachillerato")}
          />
        </Box>
      </Tarjeta>

      <Tarjeta>
        <TarjetaEncabezado
          titulo={titulo}
          descripcion={
            filtro.anio
              ? `Año lectivo ${filtro.anio}`
              : "Seleccione un año lectivo"
          }
        />

        <TablaDatos
          key={JSON.stringify(filtro)}
          columnas={columnas}
          filas={estudiantes}
          clave={(m) => m.idMatricula}
          total="Total de estudiantes en el listado"
          vacio={
            cargando
              ? "Cargando estudiantes..."
              : "No hay estudiantes vigentes con esos filtros."
          }
        />
      </Tarjeta>

      <ListadoImpresion
        titulo="Listado de estudiantes"
        anio={filtro.anio}
        curso={filtro.curso}
        seccion={filtro.seccion}
        columnas={columnas.filter(({ id }) => id !== "acciones")}
        filas={estudiantes}
        clave={(fila) => fila.idMatricula}
        total="Total de estudiantes"
      />

      <RetirarDialog
        abierto={Boolean(matriculaRetiro)}
        matricula={matriculaRetiro}
        guardando={retirando}
        error={errorRetiro}
        onCancelar={() => {
          if (!retirando) {
            setMatriculaRetiro(null);
            setErrorRetiro("");
          }
        }}
        onConfirmar={confirmarRetiro}
      />

      <CambiarSeccionDialog
        abierto={Boolean(matriculaCambio)}
        matricula={matriculaCambio}
        opciones={opcionesCambio}
        guardando={cambiandoSeccion}
        error={errorCambio}
        onCancelar={() => {
          if (!cambiandoSeccion) {
            setMatriculaCambio(null);
            setErrorCambio("");
          }
        }}
        onConfirmar={confirmarCambioSeccion}
      />

      {avisoPendiente}
    </>
  );
}
