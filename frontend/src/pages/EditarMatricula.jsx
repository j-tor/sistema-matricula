import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import MenuItem from "@mui/material/MenuItem";
import PageIntro from "../components/layout/PageIntro";
import DatosAlumno, { alumnoVacio } from "../components/matricula/DatosAlumno";
import DatosResponsable, {
  responsableVacio,
} from "../components/matricula/DatosResponsable";
import SeccionPlegable from "../components/matricula/SeccionPlegable";
import BarraGuardar from "../components/matricula/BarraGuardar";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Campo from "../components/ui/Campo";
import {
  contarErrores,
  validarEdicionFicha,
} from "../components/matricula/validacion";
import api from "../services/api";

const CAMPOS_ALUMNO = [
  "nombreCompleto",
  "identidad",
  "fechaNacimiento",
  "telefono",
  "direccion",
];

const CAMPOS_RESPONSABLE = [
  "nombreCompleto",
  "identidad",
  "telefonoFijo",
  "celular",
  "correo",
  "fechaNacimiento",
  "ocupacion",
  "direccion",
  "departamento",
  "municipio",
  "aldeaColonia",
];

// Conserva los valores existentes y convierte fechas para los inputs.
const desdeApi = (datos, campos) =>
  Object.fromEntries(
    campos.map((campo) => [
      campo,
      campo === "fechaNacimiento"
        ? (datos?.[campo]?.slice(0, 10) ?? "")
        : (datos?.[campo] ?? ""),
    ]),
  );

// Solo devuelve los campos que realmente cambiaron.
const diferencias = (actual, original, campos) =>
  Object.fromEntries(
    campos
      .filter((campo) => actual[campo] !== original[campo])
      .map((campo) => [campo, actual[campo]]),
  );

const errorApi = (error, alternativo) => {
  const mensaje = error.response?.data?.message;

  return typeof mensaje === "string"
    ? mensaje
    : Array.isArray(mensaje)
      ? mensaje.join(" ")
      : alternativo;
};

export default function EditarMatricula() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const desdeReportes = pathname.startsWith( "/reportes/estudiantes/" );
  const rutaFicha = desdeReportes ? `/reportes/estudiantes/${id}` : `/buscar-matriculas/${id}`;

  const [registro, setRegistro] = useState(null);
  const [alumno, setAlumno] = useState(null);
  const [originalAlumno, setOriginalAlumno] = useState(null);
  const [responsable, setResponsable] = useState(null);
  const [originalResponsable, setOriginalResponsable] = useState(null);
  const [idResponsable, setIdResponsable] = useState("");

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorGuardado, setErrorGuardado] = useState("");
  const [errores, setErrores] = useState({
    alumno: {},
    responsable: {},
  });

  const [abierta, setAbierta] = useState("alumno");
  const [confirmacion, setConfirmacion] = useState(null);
  const envioEnCurso = useRef(false);

  // Cargar ficha desde el servidor.
  useEffect(() => {
    const controller = new AbortController();
    const idNumero = Number(id);

    if (!Number.isSafeInteger(idNumero) || idNumero <= 0) {
      setErrorCarga("El identificador de matrícula no es válido.");
      setCargando(false);
      return () => controller.abort();
    }

    setCargando(true);
    setErrorCarga("");

    api
      .get(`/matriculas/${id}/ficha`, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!data?.alumno || !Array.isArray(data.alumno.responsables)) {
          throw new Error("La respuesta de la ficha no es válida.");
        }

        if (data.estado !== "VIGENTE" || data.alumno.activo !== true) {
          throw new Error(
            "Solo se pueden editar matrículas vigentes con expediente activo.",
          );
        }

        if (controller.signal.aborted) return;

        const a = {
          ...alumnoVacio,
          ...desdeApi(data.alumno, CAMPOS_ALUMNO),
        };

        setRegistro(data);
        setAlumno(a);
        setOriginalAlumno(a);

        const primero = data.alumno.responsables.find(
          (v) => v.responsable?.activo !== false,
        );

        if (primero) {
          const r = {
            ...responsableVacio,
            ...desdeApi(primero.responsable, CAMPOS_RESPONSABLE),
            idResponsable: primero.responsable.idResponsable,
            parentesco: primero.parentesco
          };

          setResponsable(r);
          setOriginalResponsable(r);
          setIdResponsable(String(r.idResponsable));
        } else {
          setResponsable(null);
          setOriginalResponsable(null);
          setIdResponsable("");
        }
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        const mensajeLocal = [
          "La respuesta de la ficha no es válida.",
          "Solo se pueden editar matrículas vigentes con expediente activo.",
        ].includes(error.message);

        setErrorCarga(
          mensajeLocal
            ? error.message
            : errorApi(error, "No se pudo cargar la ficha de matrícula."),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      });

    return () => controller.abort();
  }, [id]);

  // Comparar el formulario con los datos originales.
  const cambiosAlumno =
    alumno && originalAlumno
      ? diferencias(alumno, originalAlumno, CAMPOS_ALUMNO)
      : {};

  const cambiosResponsable =
    responsable && originalResponsable
      ? diferencias(responsable, originalResponsable, CAMPOS_RESPONSABLE)
      : {};

  const hayCambios =
    Object.keys(cambiosAlumno).length > 0 ||
    Object.keys(cambiosResponsable).length > 0;
  const validacionVisual =
    alumno && registro
      ? validarEdicionFicha({
          alumno,
          responsable,
          originalResponsable,
        })
      : { alumno: {}, responsable: {} };

  // Seleccionar qué responsable registrado se desea corregir.
  const cambiarResponsable = (nuevoId) => {
    if (
      Object.keys(cambiosResponsable).length > 0 &&
      !window.confirm(
        "Los cambios sin guardar del responsable actual se perderán. ¿Continuar?",
      )
    ) {
      return;
    }

    const vinculo = registro.alumno.responsables.find(
      (v) => String(v.responsable.idResponsable) === nuevoId,
    );

    if (!vinculo) return;

    const r = {
      ...responsableVacio,
      ...desdeApi(vinculo.responsable, CAMPOS_RESPONSABLE),
      idResponsable: vinculo.responsable.idResponsable,
      parentesco: vinculo.parentesco
    };

    setResponsable(r);
    setOriginalResponsable(r);
    setIdResponsable(nuevoId);
    setErrores((previos) => ({
      ...previos,
      responsable: {},
    }));
    setErrorGuardado("");
  };

  // Guardar por PATCH, con confirmación si el responsable es compartido.
  async function enviar(payload) {
    if (envioEnCurso.current) return;

    envioEnCurso.current = true;
    setGuardando(true);
    setErrorGuardado("");

    try {
      const { data } = await api.patch(`/matriculas/${id}/ficha`, payload);

      if (data?.idMatricula !== Number(id)) {
        throw new Error("El servidor no confirmó la actualización.");
      }

      const destino = idResponsable
        ? `${rutaFicha}?responsable=${idResponsable}`
        : rutaFicha;

      navigate(destino, { replace: true });
    } catch (error) {
      const detalle = error.response?.data;

      if (
        error.response?.status === 409 &&
        detalle?.codigo === "RESPONSABLE_COMPARTIDO" &&
        !payload.confirmarResponsableCompartido
      ) {
        setConfirmacion({
          payload,
          afectados: detalle.alumnosAfectados ?? [],
          cantidad: detalle.otrosAlumnos,
        });
      } else {
        setErrorGuardado(
          errorApi(error, "No se pudieron guardar los cambios."),
        );
      }
    } finally {
      envioEnCurso.current = false;
      setGuardando(false);
    }
  }

  function guardar(evento) {
    evento.preventDefault();

    if (envioEnCurso.current || cargando || !hayCambios) {
      return;
    }

    const encontrados = validarEdicionFicha({
      alumno,
      responsable:
        Object.keys(cambiosResponsable).length > 0
          ? responsable
          : null,
      originalResponsable,
    });

    setErrores(encontrados);

    if (contarErrores(encontrados) > 0) {
      setErrorGuardado("Corrija los campos marcados antes de guardar.");

      setAbierta(
        Object.keys(encontrados.alumno).length ? "alumno" : "responsable",
      );
      return;
    }

    const payload = {};

    if (Object.keys(cambiosAlumno).length) {
      payload.alumno = cambiosAlumno;
    }

    if (Object.keys(cambiosResponsable).length) {
      payload.idResponsable = Number(idResponsable);
      payload.responsable = cambiosResponsable;
    }

    void enviar(payload);
  }

  if (cargando) {
    return <Alert severity="info">Cargando ficha para edición…</Alert>;
  }

  if (errorCarga || !registro) {
    return (
      <Alert severity="error">
        {errorCarga || "No se pudo cargar la ficha."}
      </Alert>
    );
  }

  const responsablesDisponibles = registro.alumno.responsables.filter(
    (v) => v.responsable?.activo !== false,
  );

  return (
    <>
      <PageIntro
        titulo="Editar ficha de matrícula"
        descripcion={
          `Año ${registro.anio} · ` +
          `${registro.seccion.curso.codigo}-${registro.seccion.numero} · ` +
          `${registro.jornada ?? "Sin jornada"}`
        }
      />

      <Alert severity="info" sx={{ mb: 2 }}>
        Los datos personales del alumno se actualizan en su expediente para
        todos los años. Para cambiar sección, estado o responsables vinculados,
        utilice las opciones correspondientes.
      </Alert>

      {errorGuardado && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorGuardado}
        </Alert>
      )}

      <Box
        component="form"
        noValidate
        onSubmit={guardar}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target.tagName === "INPUT") {
            e.preventDefault();
          }
        }}
        sx={{ display: "grid", gap: 2.5 }}
      >
        <SeccionPlegable
          id="alumno"
          numero={1}
          titulo="Datos del alumno"
          resumen={alumno.nombreCompleto}
          abierta={abierta === "alumno"}
          onAlternar={() => setAbierta(abierta === "alumno" ? "" : "alumno")}
          estado={Object.keys(errores.alumno).length ? "errores" : Object.keys(validacionVisual.alumno).length ? "pendiente" : "completa"}
          faltan={Object.keys(errores.alumno).length}
        >
          <DatosAlumno
            alumno={alumno}
            errores={errores.alumno}
            onCambiarAlumno={setAlumno}
          />
        </SeccionPlegable>

        <SeccionPlegable
          id="responsable"
          numero={2}
          titulo="Padre o encargado"
          resumen={responsable?.nombreCompleto || "Sin responsable vinculado"}
          abierta={abierta === "responsable"}
          onAlternar={() =>
            setAbierta(abierta === "responsable" ? "" : "responsable")
          }
          estado={
            Object.keys(errores.responsable).length
              ? "errores"
              : Object.keys(validacionVisual.responsable).length
                ? "pendiente"
                : "completa"
          }
          faltan={Object.keys(errores.responsable).length}
        >
          {responsablesDisponibles.length > 1 && (
            <Box sx={{ mb: 2 }}>
              <Campo
                label="Responsable que desea corregir"
                select
                value={idResponsable}
                onChange={(e) => cambiarResponsable(e.target.value)}
              >
                {responsablesDisponibles.map(({ responsable: r }) => (
                  <MenuItem
                    key={r.idResponsable}
                    value={String(r.idResponsable)}
                  >
                    {r.nombreCompleto}
                  </MenuItem>
                ))}
              </Campo>
            </Box>
          )}

          {responsable ? (
            <DatosResponsable
              modoEdicion
              responsable={responsable}
              errores={errores.responsable}
              onCambiar={setResponsable}
            />
          ) : (
            <Alert severity="info">
              Esta ficha no tiene un responsable activo vinculado.
            </Alert>
          )}
        </SeccionPlegable>

        <BarraGuardar
          modoEdicion
          rutaCancelar={rutaFicha}
          guardando={guardando}
          pendientes={contarErrores(errores)}
          sinCambios={!hayCambios}
        />
      </Box>

      <ConfirmDialog
        abierto={Boolean(confirmacion)}
        titulo="Responsable compartido"
        mensaje={
          confirmacion
            ? `Cambiar los datos de este responsable afectará ` +
              `a ${confirmacion.cantidad} estudiante(s) más: ` +
              `${
                confirmacion.afectados
                  .map((a) => a.nombreCompleto)
                  .join(", ") || "otros alumnos vinculados"
              }. ¿Desea continuar?`
            : ""
        }
        textoConfirmar="Sí, guardar cambios"
        onCancelar={() => setConfirmacion(null)}
        onConfirmar={() => {
          if (!confirmacion || envioEnCurso.current) {
            return;
          }

          const payload = {
            ...confirmacion.payload,
            confirmarResponsableCompartido: true,
          };

          setConfirmacion(null);
          void enviar(payload);
        }}
      />
    </>
  );
}
