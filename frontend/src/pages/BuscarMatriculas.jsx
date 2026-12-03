import GestionResponsables from "../components/matricula/GestionResponsables";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import InputAdornment from "@mui/material/InputAdornment";
import Typography from "@mui/material/Typography";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import HighlightOffOutlinedIcon from "@mui/icons-material/HighlightOffOutlined";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import PageIntro from "../components/layout/PageIntro";
import Campo from "../components/ui/Campo";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Tarjeta, { TarjetaEncabezado } from "../components/ui/Tarjeta";
import GestionArchivo from "../components/matricula/GestionArchivo";
import EstadoChip from "../components/listados/EstadoChip";
import FiltroLista from "../components/listados/FiltroLista";
import TablaDatos from "../components/listados/TablaDatos";
import usePendiente from "../components/listados/usePendiente";
import {
  ESTADOS,
  normalizar,
  opcionesDe,
} from "../components/listados/etiquetas";
import api from "../services/api";

const iniciales = (nombre) =>
  nombre
    .split(" ")
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();

const sinFiltros = {
  texto: "",
  curso: "",
  estado: "VIGENTE",
};

export default function BuscarMatriculas() {
  const navigate = useNavigate();
  const { anioLectivo } = useOutletContext();
  const { pendiente, avisoPendiente } = usePendiente();
  const [matriculas, setMatriculas] = useState([]);
  const [filtro, setFiltro] = useState(sinFiltros);
  const [elegida, setElegida] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [pendienteAnulacion, setPendienteAnulacion] = useState(null);
  const [anulando, setAnulando] = useState(false);
  const envioEnCurso = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    setMatriculas([]);
    setElegida(null);
    setError("");

    if (!anioLectivo) {
      setCargando(false);
      return () => controller.abort();
    }

    setCargando(true);

    api
      .get("/matriculas", {
        params: {
          anio: anioLectivo,
          estado: filtro.estado || "TODOS",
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
          setError(
            typeof mensaje === "string"
              ? mensaje
              : "No se pudieron cargar las matrículas.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      });

    return () => controller.abort();
  }, [anioLectivo, filtro.estado]);

  const cambiar = (campo) => (valor) => {
    setFiltro((actual) => ({ ...actual, [campo]: valor }));
  };
  const busqueda = normalizar(filtro.texto.trim());
  const resultados = matriculas.filter(
    (m) =>
      (filtro.curso === "" || m.curso === filtro.curso) &&
      (busqueda === "" ||
        [m.nombre, m.identidad, `${m.curso}-${m.seccion}`].some((valor) =>
          normalizar(valor).includes(busqueda),
        )),
  );

  const actual =
    resultados.find((m) => m.idMatricula === elegida) ?? resultados[0];

  function solicitarAnulacion(matricula) {
    if (matricula.estado !== "VIGENTE") return;

    setError("");
    setExito("");
    setPendienteAnulacion(matricula);
  }

  async function confirmarAnulacion() {
    if (!pendienteAnulacion || envioEnCurso.current) return;

    const matricula = pendienteAnulacion;
    envioEnCurso.current = true;
    setAnulando(true);
    setError("");

    try {
      const { data } = await api.patch(
        `/matriculas/${matricula.idMatricula}/anular`,
      );

      if (data.estado !== "ANULADA") {
        throw new Error("Respuesta de anulación inválida.");
      }
      setMatriculas((anteriores) =>
        anteriores
          .map((fila) =>
            fila.idMatricula === matricula.idMatricula
              ? { ...fila, estado: "ANULADA" }
              : fila,
          )
          .filter((fila) => !filtro.estado || fila.estado === filtro.estado),
      );

      setExito(
        `La matrícula de ${matricula.nombre} fue anulada correctamente.`,
      );
      setPendienteAnulacion(null);
    } catch (errorSolicitud) {
      const mensaje = errorSolicitud.response?.data?.message;

      setError(
        typeof mensaje === "string"
          ? mensaje
          : "No se pudo anular la matrícula. Inténtelo nuevamente.",
      );

      setPendienteAnulacion(null);
    } finally {
      envioEnCurso.current = false;
      setAnulando(false);
    }
  }

  const columnas = [
    {
      id: "nombre",
      titulo: "Estudiante",
      celda: (m) => (
        <>
          <b>{m.nombre}</b>
          <Box
            sx={{
              color: "text.secondary",
              fontSize: 12,
              whiteSpace: "nowrap",
            }}
          >
            {m.identidad}
          </Box>
        </>
      ),
    },
    {
      id: "seccion",
      titulo: "Sección y año",
      celda: (m) => (
        <Box sx={{ whiteSpace: "nowrap" }}>
          <Box
            component="span"
            sx={{
              bgcolor: "primary.light",
              color: "primary.dark",
              fontWeight: 700,
              borderRadius: "8px",
              px: 1,
              py: 0.5,
            }}
          >
            {m.curso}-{m.seccion}
          </Box>
          <Box component="span" sx={{ ml: 1, color: "text.secondary" }}>
            {m.anio}
          </Box>
        </Box>
      ),
    },
    {
      id: "estado",
      titulo: "Estado",
      celda: (m) => <EstadoChip estado={m.estado} />,
    },
    {
      id: "acciones",
      titulo: "Acciones",
      celda: (m) => (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            whiteSpace: "nowrap",
            gap: 0.5,
          }}
        >
          <Button
            size="small"
            startIcon={<VisibilityOutlinedIcon />}
            onClick={() => navigate(`/buscar-matriculas/${m.idMatricula}`)}
          >
            Ver ficha
          </Button>

          <Tooltip title="Editar">
            <IconButton
              size="small"
              aria-label={`Editar la ficha de ${m.nombre}`}
              onClick={() => pendiente("Editar la ficha")}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {m.estado === "VIGENTE" && (
            <Tooltip title="Anular matrícula">
              <IconButton
                size="small"
                aria-label={`Anular matrícula de ${m.nombre}`}
                disabled={anulando}
                onClick={(evento) => {
                  evento.stopPropagation();
                  solicitarAnulacion(m);
                }}
                sx={{
                  color: "error.main",
                  bgcolor: "#FDF0F0",
                  borderRadius: "50%",
                  "&:hover": {
                    bgcolor: "#FBE4E4",
                  },
                }}
              >
                <HighlightOffOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
    },
  ];

  return (
    <>
      <PageIntro
        titulo="Buscar matrículas"
        descripcion="Consulte expedientes e historial de estudiantes."
      />

      <GestionResponsables />
      <GestionArchivo />

      {error && (
        <Alert severity="error" onClose={() => setError("")} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {exito && (
        <Alert severity="success" onClose={() => setExito("")} sx={{ mb: 2 }}>
          {exito}
        </Alert>
      )}

      <Tarjeta sx={{ px: 2.25, py: 2, mb: 2.25 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "3fr 1fr 1fr",
            },
            gap: 1.5,
            alignItems: "end",
          }}
        >
          <Campo
            label="Buscar"
            placeholder="Nombre, identidad, curso o sección"
            value={filtro.texto}
            onChange={(e) => cambiar("texto")(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />

          <FiltroLista
            label="Curso"
            valor={filtro.curso}
            onCambiar={cambiar("curso")}
            opciones={opcionesDe(matriculas, "curso")}
          />

          <FiltroLista
            label="Estado"
            valor={filtro.estado}
            onCambiar={cambiar("estado")}
            opciones={Object.entries(ESTADOS).map(([valor, etiqueta]) => ({
              valor,
              etiqueta,
            }))}
          />
        </Box>
      </Tarjeta>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: 2.25,
          alignItems: "start",
          "@media (min-width: 1360px)": {
            gridTemplateColumns: "minmax(0, 1fr) 290px",
          },
        }}
      >
        <Tarjeta sx={{ minWidth: 0 }}>
          <TarjetaEncabezado
            titulo="Resultados de búsqueda"
            descripcion={
              cargando
                ? "Cargando matrículas..."
                : resultados.length === 1
                  ? "1 matrícula encontrada"
                  : `${resultados.length} matrículas encontradas`
            }
          />

          <TablaDatos
            columnas={columnas}
            filas={resultados}
            clave={(m) => m.idMatricula}
            elegida={actual?.idMatricula}
            alElegir={(m) => setElegida(m.idMatricula)}
            vacio={
              cargando
                ? "Cargando matrículas..."
                : anioLectivo
                  ? "No se encontraron matrículas con esa búsqueda."
                  : "Seleccione un año lectivo."
            }
          />
        </Tarjeta>

        {actual && (
          <Tarjeta>
            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                alignItems: "center",
                pb: 2,
                mb: 2,
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <Avatar
                sx={{
                  bgcolor: "primary.light",
                  color: "primary.dark",
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                {iniciales(actual.nombre)}
              </Avatar>

              <Box>
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {actual.nombre}
                </Typography>

                <Typography
                  sx={{
                    color: "text.secondary",
                    fontSize: 12,
                  }}
                >
                  {actual.identidad}
                </Typography>
              </Box>
            </Box>

            <Typography
              component="h4"
              sx={{ fontWeight: 600, fontSize: 15, mb: 1.5 }}
            >
              Matrícula seleccionada
            </Typography>

            <Typography sx={{ fontSize: 13, mb: 1 }}>
              Año lectivo: {actual.anio}
            </Typography>

            <Typography sx={{ fontSize: 13, mb: 1.5 }}>
              Curso y sección: {actual.curso}-{actual.seccion}
            </Typography>

            <EstadoChip estado={actual.estado} />

            <Typography
              sx={{
                color: "text.secondary",
                fontSize: 12,
                mt: 2,
              }}
            >
              El historial completo del estudiante se integrará próximamente.
            </Typography>
          </Tarjeta>
        )}
      </Box>

      <ConfirmDialog
        abierto={Boolean(pendienteAnulacion)}
        titulo="¿Anular esta matrícula?"
        mensaje={
          pendienteAnulacion
            ? `Se anulará la matrícula de ${pendienteAnulacion.nombre}, ` +
              `correspondiente al año ${pendienteAnulacion.anio}. ` +
              "Esta operación conservará el expediente del estudiante. " +
              "La matrícula dejará de estar vigente."
            : ""
        }
        textoConfirmar={anulando ? "Anulando..." : "Sí, anular matrícula"}
        onCancelar={() => {
          if (!anulando) {
            setPendienteAnulacion(null);
          }
        }}
        onConfirmar={confirmarAnulacion}
      />

      {avisoPendiente}
    </>
  );
}
