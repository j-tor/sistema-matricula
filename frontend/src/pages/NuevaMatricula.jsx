import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext, useSearchParams  } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import PageIntro from '../components/layout/PageIntro';
import DatosAlumno, { alumnoVacio } from '../components/matricula/DatosAlumno';
import DatosSalud, { saludVacia } from '../components/matricula/DatosSalud';
import DatosEmergencia, { emergenciaVacia } from '../components/matricula/DatosEmergencia';
import DatosMatricula, { matriculaVacia } from '../components/matricula/DatosMatricula';
import DatosResponsable, { responsableVacio } from '../components/matricula/DatosResponsable';
import BarraGuardar from '../components/matricula/BarraGuardar';
import SeccionPlegable, { DURACION_PLEGADO } from '../components/matricula/SeccionPlegable';
import { contarErrores, validarFicha } from '../components/matricula/validacion';
import api from '../services/api';
import Campo from '../components/ui/Campo';

// Partes de la ficha, en el orden en que se llenan. `grupos` son sus bloques de validación.
const SECCIONES = [
  { id: 'alumno', titulo: 'Datos del alumno', grupos: ['alumno'] },
  { id: 'salud', titulo: 'Salud y contacto de emergencia', grupos: ['salud', 'emergencia'] },
  { id: 'responsable', titulo: 'Padre o encargado', grupos: ['responsable'] },
  { id: 'matricula', titulo: 'Datos de matrícula', grupos: ['matricula'] },
];

const faltantes = (errores, { grupos }) => grupos.reduce((total, g) => total + Object.keys(errores[g] ?? {}).length, 0);

const unir = (...partes) => partes.filter(Boolean).join(' · ');

export default function NuevaMatricula() {
  const { anioLectivo } = useOutletContext();
  const [cursos, setCursos] = useState([]);
  const [bachilleratos, setBachilleratos] = useState([]);
  const [cargandoCursos, setCargandoCursos] = useState(true);
  const [errorCursos, setErrorCursos] = useState('');
  const [alumno, setAlumno] = useState(alumnoVacio);
  const [salud, setSalud] = useState(saludVacia);
  const [emergencia, setEmergencia] = useState(emergenciaVacia);
  const [matricula, setMatricula] = useState(matriculaVacia);
  const [responsable, setResponsable] = useState(responsableVacio);
  const [intentos, setIntentos] = useState(0); // veces que se pulsó "Guardar matrícula"
  const [abierta, setAbierta] = useState('alumno'); // solo una sección abierta a la vez
  const [revisadas, setRevisadas] = useState([]); // secciones donde se pulsó "Continuar"
  const [irA, setIrA] = useState(null); // sección a la que hay que desplazarse
  const formulario = useRef(null);
  const [guardando, setGuardando] = useState(false);
  const [guardada, setGuardada] = useState(false);
  const [fichaGuardada, setFichaGuardada] = useState(null);
  const [errorGuardado, setErrorGuardado] = useState('');
  const envioEnCurso = useRef(false);
  const [parametros] = useSearchParams();
  const parametroAlumno = parametros.get('alumno');
  const idAlumnoSolicitado =
    parametroAlumno && /^\d+$/.test(parametroAlumno)
      ? Number(parametroAlumno)
      : null;
  const [idAlumnoReutilizado, setIdAlumnoReutilizado] = useState(null);
  const [cargandoAlumno, setCargandoAlumno] = useState(false);
  const [errorAlumno, setErrorAlumno] = useState('');
  const [responsablesGuardados, setResponsablesGuardados] = useState([]);
  const [matriculasAnteriores, setMatriculasAnteriores] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    setIdAlumnoReutilizado(null);
    setResponsablesGuardados([]);
    setMatriculasAnteriores([]);
    setErrorAlumno('');

    if (!parametroAlumno) {
      setCargandoAlumno(false);
      return () => controller.abort();
    }

    if (
      !Number.isSafeInteger(idAlumnoSolicitado) ||
      idAlumnoSolicitado <= 0
    ) {
      setErrorAlumno('El identificador del estudiante no es válido.');
      setCargandoAlumno(false);
      return () => controller.abort();
    }

    setCargandoAlumno(true);

    api.get(`/alumnos/${idAlumnoSolicitado}/historial`, {
      signal: controller.signal,
    })
      .then(({ data }) => {
        if (
          !data?.alumno ||
          data.alumno.idAlumno !== idAlumnoSolicitado ||
          !Array.isArray(data.responsables) ||
          !Array.isArray(data.matriculas)
        ) {
          throw new Error('La información del estudiante no es válida.');
        }

        if (data.alumno.activo !== true) {
          throw new Error(
            'La ficha está archivada. Debe restaurarla antes de matricular.',
          );
        }

        if (controller.signal.aborted) return;

        const a = data.alumno;
        setAlumno({
          ...alumnoVacio,
          nombreCompleto: a.nombreCompleto ?? '',
          identidad: a.identidad ?? '',
          fechaNacimiento: a.fechaNacimiento?.slice(0, 10) ?? '',
          telefono: a.telefono ?? '',
          direccion: a.direccion ?? '',
        });

        setEmergencia({
          ...emergenciaVacia,
          emergenciaNombre: a.emergenciaNombre ?? '',
          emergenciaTelefono: a.emergenciaTelefono ?? '',
          emergenciaDireccion: a.emergenciaDireccion ?? '',
        });

        const responsables = data.responsables.filter(
          (r) => r.activo === true,
        );

        setResponsablesGuardados(responsables);
        setMatriculasAnteriores(data.matriculas);
        setSalud(saludVacia);

        if (responsables.length > 0) {
          setResponsable({
            ...responsableVacio,
            ...responsables[0],
            fechaNacimiento:
              responsables[0].fechaNacimiento?.slice(0, 10) ?? '',
          });
        } else {
          setResponsable({ ...responsableVacio });
        }
        setIdAlumnoReutilizado(a.idAlumno);
      })
      .catch((errorSolicitud) => {
        if (!controller.signal.aborted) {
          setErrorAlumno(
            errorSolicitud.response?.data?.message ||
            (
              errorSolicitud.message?.startsWith('La ficha') ||
              errorSolicitud.message?.startsWith('La información')
                ? errorSolicitud.message
                : 'No se pudieron recuperar los datos del estudiante.'
            ),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCargandoAlumno(false);
        }
      });

    return () => controller.abort();
  }, [parametroAlumno, idAlumnoSolicitado]);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarCursos() {
      setCargandoCursos(true);
      setErrorCursos('');
      setCursos([]);

      if (!anioLectivo) {
        setCargandoCursos(false);
        return;
      }

      try {
        const [respuestaCursos, respuestaSecciones, respuestaBachilleratos] =
          await Promise.all([
            api.get('/cursos', {
              signal: controller.signal,
            }),
            api.get('/secciones', {
              signal: controller.signal,
            }),
            api.get('/bachilleratos', {
              signal: controller.signal,
            }),
          ]);

        const listaCursos = respuestaCursos.data;
        const listaSecciones = respuestaSecciones.data;

        if (
          !Array.isArray(listaCursos) ||
          !Array.isArray(listaSecciones) ||
          !Array.isArray(respuestaBachilleratos.data)
        ) {
          throw new Error('Respuesta inválida del servidor');
        }

        const disponibles = listaCursos
          .filter((curso) => curso.activo === true)
          .map((curso) => ({
            ...curso,
            secciones: listaSecciones.filter(
              (seccion) =>
                seccion.activo === true &&
                seccion.anio === Number(anioLectivo) &&
                seccion.idCurso === curso.idCurso
            ),
          }))
          .filter((curso) => curso.secciones.length > 0);

        if (!controller.signal.aborted) {
          setCursos(disponibles);
          setBachilleratos(respuestaBachilleratos.data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setErrorCursos(
            'No se pudieron cargar los cursos y secciones.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setCargandoCursos(false);
        }
      }
    }

    cargarCursos();

    return () => controller.abort();
  }, [anioLectivo]);
  const revisarFichaActual = () => {
    const resultado = validarFicha({
      alumno,
      salud,
      emergencia,
      matricula,
      responsable,
      anioLectivo,
      cursos,
    });

    if (idAlumnoReutilizado) {
      resultado.alumno = {};
      resultado.emergencia = {};
    }
    return resultado;
  };
  const revision = revisarFichaActual();

  // Cada sección muestra sus errores tras pulsar "Continuar" en ella o "Guardar matrícula"
  const estaRevisada = (seccion) => intentos > 0 || revisadas.includes(seccion.id);
  const errores = Object.fromEntries(
    SECCIONES.filter(estaRevisada).flatMap((s) => s.grupos.map((g) => [g, revision[g]])),
  );
  const pendientes = intentos > 0 ? contarErrores(revision) : 0;

  // Las secciones son de un año lectivo: si cambia el año hay que elegirla de nuevo
  useEffect(() => {
    setMatricula((actual) => ({ ...actual, idSeccion: '' }));
  }, [anioLectivo]);

  // Cuando termina de abrirse la sección, se lleva al usuario al campo por corregir o a su inicio
  useEffect(() => {
    if (!irA) return undefined;
    const espera = window.setTimeout(() => {
      const seccion = formulario.current.querySelector(`#seccion-${irA.id}`);
      const marcado = irA.alError && seccion?.querySelector('.MuiInputBase-root.Mui-error');
      if (marcado) {
        marcado.scrollIntoView({ block: 'center' });
        marcado.querySelector('[role="combobox"], input:not([aria-hidden="true"])')?.focus({ preventScroll: true });
      } else {
        seccion?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      }
    }, DURACION_PLEGADO + 80);
    return () => window.clearTimeout(espera);
  }, [irA]);

  const abrirSeccion = (id, alError = false) => {
    setAbierta(id);
    setIrA({ id, alError });
  };

  // "Continuar" solo avanza si la sección actual no tiene nada pendiente
  const continuar = (indice) => {
    const seccion = SECCIONES[indice];
    setRevisadas((actuales) => (actuales.includes(seccion.id) ? actuales : [...actuales, seccion.id]));
    if (faltantes(revision, seccion) > 0) abrirSeccion(seccion.id, true);
    else abrirSeccion(SECCIONES[indice + 1].id);
  };

  // Enter dentro de un campo no debe guardar la ficha por accidente
  const evitarEnvioConEnter = (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.preventDefault();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (envioEnCurso.current || guardada) return;

    setIntentos((actual) => actual + 1);
    setErrorGuardado('');

    if (
      parametroAlumno &&
      (
        cargandoAlumno ||
        !idAlumnoReutilizado ||
        idAlumnoReutilizado !== idAlumnoSolicitado ||
        errorAlumno
      )
    ) {
      setErrorGuardado(
        'No se pudieron verificar los datos del estudiante existente.',
      );
      return;
    }

    if (
      idAlumnoReutilizado &&
      matriculasAnteriores.some(
        (m) =>
          Number(m.anio) === Number(anioLectivo) &&
          m.estado === 'VIGENTE',
      )
    ) {
      setErrorGuardado(
        'Este estudiante ya tiene una matrícula vigente en el año seleccionado. ' +
        'Seleccione otro año lectivo en la barra superior.',
      );
      return;
    }

    const erroresActuales = revisarFichaActual();

    if (contarErrores(erroresActuales) > 0) {
      // Se abre la primera sección con algo por corregir
      abrirSeccion(SECCIONES.find((s) => faltantes(erroresActuales, s) > 0).id, true);
      return;
    }

    if (cargandoCursos || errorCursos || cursos.length === 0) {
      setErrorGuardado(
        'No se pudieron verificar los cursos y secciones disponibles.',
      );
      return;
    }

    const payload = {
      anioLectivo: Number(anioLectivo),

      ...(idAlumnoReutilizado
        ? {
            idAlumno: idAlumnoReutilizado,
          }
        : {
            alumno: { ...alumno },
            emergencia: { ...emergencia },
          }),
      responsable: responsable.idResponsable
        ? { idResponsable: responsable.idResponsable, parentesco: responsable.parentesco }
        : responsable,
      salud: {
        ...salud,
      },
      matricula: {
        idCurso: Number(matricula.idCurso),
        idSeccion: Number(matricula.idSeccion),

        idBachillerato: matricula.idBachillerato
          ? Number(matricula.idBachillerato)
          : null,

        jornada: matricula.jornada,
        materiaRetrasada: matricula.materiaRetrasada.trim() || null,
      },
    };

    envioEnCurso.current = true;
    setGuardando(true);

    try {
      const respuesta = await api.post('/matriculas', payload);
      if (respuesta.status !== 201) {
        throw new Error('El servidor no confirmó el registro.');
      }

      setFichaGuardada(respuesta.data);
      setGuardada(true);
      setErrorGuardado('');
    } catch (error) {
      const estado = error.response?.status;
      const mensajeServidor = error.response?.data?.message;

      const detalle = Array.isArray(mensajeServidor)
        ? mensajeServidor.join(' ')
        : typeof mensajeServidor === 'string'
          ? mensajeServidor
          : '';

      if (estado === 400) {
        setErrorGuardado(
          detalle || 'La ficha contiene datos incorrectos.',
        );
      } else if (estado === 409) {
        setErrorGuardado(
          detalle || 'El alumno ya tiene una matrícula vigente.',
        );
      } else if (estado === 401) {
        setErrorGuardado('Su sesión expiró. Inicie sesión nuevamente.');
      } else if (estado === 403) {
        setErrorGuardado('No tiene permisos para registrar matrículas.');
      } else if (estado === 404) {
        setErrorGuardado(
          detalle || 'El curso o la sección seleccionados no existen.',
        );
      } else if (!error.response) {
        setErrorGuardado(
          'No se pudo confirmar el resultado. Verifique si la matrícula se registró antes de intentar nuevamente.',
        );
      } else {
        setErrorGuardado(
          detalle || 'Ocurrió un error al guardar la matrícula.',
        );
      }
    } finally {
      envioEnCurso.current = false;
      setGuardando(false);
    }
  };

  const cursoElegido = cursos.find((c) => String(c.idCurso) === String(matricula.idCurso));
  const seccionElegida = cursoElegido?.secciones.find((s) => String(s.idSeccion) === String(matricula.idSeccion));

  // Texto del encabezado de cada sección. No incluye datos de salud, para no dejarlos a la vista.
  const resumenes = {
    alumno: unir(alumno.nombreCompleto, alumno.identidad) || 'Información personal del estudiante',
    salud: emergencia.emergenciaNombre
      ? unir(`Emergencia: ${emergencia.emergenciaNombre}`, emergencia.emergenciaTelefono)
      : 'Preguntas de salud y a quién llamar',
    responsable: unir(responsable.nombreCompleto, responsable.celular) || 'Persona responsable del estudiante',
    matricula:
      unir(seccionElegida ? `${cursoElegido.codigo}-${seccionElegida.numero}` : cursoElegido?.codigo, matricula.jornada) ||
      'Curso, sección y jornada',
  };

  const contenidos = {
    alumno: idAlumnoReutilizado ? (
      <>
        <Alert severity="info" sx={{ mb: 2 }}>
          Estos datos ya pertenecen al expediente del estudiante.
          Se reutilizarán sin crear otra ficha.
        </Alert>

        <Box
          component="fieldset"
          disabled
          sx={{
            border: 0,
            p: 0,
            m: 0,
            minWidth: 0,
          }}
        >
          <DatosAlumno
            alumno={alumno}
            errores={{}}
            onCambiarAlumno={setAlumno}
          />
        </Box>
      </>
    ) : (
      <DatosAlumno
        alumno={alumno}
        errores={errores.alumno}
        onCambiarAlumno={setAlumno}
      />
    ),

    salud: (
      <>
        <DatosSalud
          salud={salud}
          errores={errores.salud}
          onCambiar={setSalud}
        />

        {idAlumnoReutilizado ? (
          <Alert severity="info" sx={{ mt: 2 }}>
            Se conserva el contacto de emergencia guardado:
            {' '}
            {emergencia.emergenciaNombre || 'No registrado'}.
            Los datos de salud se registrarán para la nueva matrícula.
          </Alert>
        ) : (
          <DatosEmergencia
            emergencia={emergencia}
            errores={errores.emergencia}
            onCambiar={setEmergencia}
          />
        )}
      </>
    ),

    responsable: (
      <>
        {idAlumnoReutilizado && responsablesGuardados.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Campo
              label="Responsable registrado"
              select
              value={responsable.idResponsable ?? ''}
              onChange={(e) => {
                const elegido = responsablesGuardados.find(
                  (r) =>
                    String(r.idResponsable) ===
                    String(e.target.value),
                );

                if (elegido) {
                  setResponsable({
                    ...responsableVacio,
                    ...elegido,
                    fechaNacimiento:
                      elegido.fechaNacimiento?.slice(0, 10) ?? '',
                  });
                }
              }}
            >
              {responsablesGuardados.map((r) => (
                <MenuItem
                  key={r.idResponsable}
                  value={r.idResponsable}
                >
                  {r.nombreCompleto}
                </MenuItem>
              ))}
            </Campo>
          </Box>
        )}

        <DatosResponsable
          responsable={responsable}
          errores={errores.responsable}
          onCambiar={setResponsable}
          permitirBusqueda
        />
      </>
    ),

    matricula: (
      <DatosMatricula
        matricula={matricula}
        anioLectivo={anioLectivo}
        cursos={cursos}
        bachilleratos={bachilleratos}
        errores={errores.matricula}
        onCambiar={setMatricula}
      />
    ),
  };

  return (
    <>
      <PageIntro
        titulo={idAlumnoReutilizado ? 'Matricular estudiante existente' : 'Registrar nueva matrícula'}
        descripcion="Complete la información solicitada. Los campos con asterisco son obligatorios."
      />

      <Box
        component="form"
        ref={formulario}
        noValidate
        onSubmit={handleSubmit}
        onKeyDown={evitarEnvioConEnter}
        sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}
      >
        {parametroAlumno && cargandoAlumno && (
          <Alert severity="info">
            Recuperando el expediente del estudiante...
          </Alert>
        )}

        {errorAlumno && (
          <Alert severity="error">
            {errorAlumno}
          </Alert>
        )}

        {idAlumnoReutilizado && (
          <Alert severity="success">
            Expediente existente recuperado correctamente.
            Se utilizará el mismo estudiante, sin duplicar sus datos.
            Seleccione el año de destino en la barra superior.
          </Alert>
        )}

        {idAlumnoReutilizado &&
          matriculasAnteriores.some(
            (m) =>
              m.anio === Number(anioLectivo) &&
              m.estado === 'VIGENTE',
          ) && (
            <Alert severity="warning">
              El estudiante ya tiene una matrícula vigente en
              {` ${anioLectivo}`}. Seleccione otro año lectivo
              disponible antes de guardar.
            </Alert>
        )}

        {cargandoCursos && (
          <Alert severity="info">
            Cargando cursos y secciones...
          </Alert>
        )}

        {errorCursos && (
          <Alert severity="error">
            {errorCursos}
          </Alert>
        )}

        {!cargandoCursos && !errorCursos && cursos.length === 0 && (
          <Alert severity="warning">
            No hay cursos con secciones activas para el año seleccionado.
          </Alert>
        )}

        {SECCIONES.map((seccion, indice) => {
          const faltan = faltantes(revision, seccion);
          let estado = 'pendiente';
          if (faltan === 0) estado = 'completa';
          else if (estaRevisada(seccion)) estado = 'errores';

          return (
            <SeccionPlegable
              key={seccion.id}
              id={seccion.id}
              numero={indice + 1}
              titulo={seccion.titulo}
              resumen={resumenes[seccion.id]}
              estado={estado}
              faltan={faltan}
              abierta={abierta === seccion.id}
              onAlternar={(_, abrir) => (abrir ? abrirSeccion(seccion.id) : setAbierta(null))}
              onAnterior={indice > 0 ? () => abrirSeccion(SECCIONES[indice - 1].id) : undefined}
              onContinuar={indice < SECCIONES.length - 1 ? () => continuar(indice) : undefined}
            >
              {contenidos[seccion.id]}
            </SeccionPlegable>
          );
        })}

        {errorGuardado && (
          <Alert severity="error">
            {errorGuardado}
          </Alert>
        )}
        {guardada && (
          <Alert severity="success" action={fichaGuardada?.idMatricula && (
            <Button color="inherit" component={Link}
              to={`/buscar-matriculas/${fichaGuardada.idMatricula}?responsable=${fichaGuardada.idResponsable}`}>
              Ver ficha para imprimir
            </Button>
          )}>
            Matrícula registrada correctamente
          </Alert>
        )}

        <BarraGuardar
          pendientes={pendientes}
          guardando={guardando}
          guardada={guardada}
        />
      </Box>
    </>
  );
}
