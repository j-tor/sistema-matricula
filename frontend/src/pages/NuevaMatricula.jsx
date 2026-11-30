import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import PageIntro from '../components/layout/PageIntro';
import DatosAlumno, { alumnoVacio, saludVacia } from '../components/matricula/DatosAlumno';
import DatosEmergencia, { emergenciaVacia } from '../components/matricula/DatosEmergencia';
import DatosMatricula, { matriculaVacia } from '../components/matricula/DatosMatricula';
import DatosResponsable, { responsableVacio } from '../components/matricula/DatosResponsable';
import BarraGuardar from '../components/matricula/BarraGuardar';
import { contarErrores, validarFicha } from '../components/matricula/validacion';
// DATOS DE EJEMPLO: reemplazar por los cursos, secciones y bachilleratos del backend
import { cursosEjemplo, bachilleratosEjemplo } from '../mocks/cursos';
import api from '../services/api';

export default function NuevaMatricula() {
  const { anioLectivo } = useOutletContext();
  const [cursos, setCursos] = useState([]);
  const [cargandoCursos, setCargandoCursos] = useState(true);
  const [errorCursos, setErrorCursos] = useState('');
  const [alumno, setAlumno] = useState(alumnoVacio);
  const [salud, setSalud] = useState(saludVacia);
  const [emergencia, setEmergencia] = useState(emergenciaVacia);
  const [matricula, setMatricula] = useState(matriculaVacia);
  const [responsable, setResponsable] = useState(responsableVacio);
  const [intentos, setIntentos] = useState(0); // veces que se pulsó "Guardar matrícula"
  const formulario = useRef(null);
  const [guardando, setGuardando] = useState(false);
  const [guardada, setGuardada] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState('');
  const envioEnCurso = useRef(false);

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
        const [respuestaCursos, respuestaSecciones] =
          await Promise.all([
            api.get('/cursos', {
              signal: controller.signal,
            }),
            api.get('/secciones', {
              signal: controller.signal,
            }),
          ]);

        const listaCursos = respuestaCursos.data;
        const listaSecciones = respuestaSecciones.data;

        if (
          !Array.isArray(listaCursos) ||
          !Array.isArray(listaSecciones)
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
  const revision = validarFicha({
    alumno,
    salud,
    emergencia,
    matricula,
    responsable,
    anioLectivo,
    cursos,
  });
  const errores = intentos > 0 ? revision : {};
  const pendientes = intentos > 0 ? contarErrores(revision) : 0;

  // Las secciones son de un año lectivo: si cambia el año hay que elegirla de nuevo
  useEffect(() => {
    setMatricula((actual) => ({ ...actual, idSeccion: '' }));
  }, [anioLectivo]);

  // Al intentar guardar con errores, se lleva al usuario al primer campo por corregir
  useEffect(() => {
    if (intentos === 0) return;
    const marcado = formulario.current.querySelector('.MuiInputBase-root.Mui-error');
    if (!marcado) return;
    marcado.scrollIntoView({ block: 'center' });
    marcado.querySelector('[role="combobox"], input:not([aria-hidden="true"])')?.focus({ preventScroll: true });
  }, [intentos]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (envioEnCurso.current || guardada) return;

    setIntentos((actual) => actual + 1);
    setErrorGuardado('');

    const erroresActuales = validarFicha({
      alumno,
      salud,
      emergencia,
      matricula,
      responsable,
      anioLectivo,
      cursos,
    });

    if (contarErrores(erroresActuales) > 0) {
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

      alumno: {
        ...alumno,
      },
      emergencia: {
        ...emergencia,
      },
      responsable: {
        ...responsable,
      },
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

  return (
    <>
      <PageIntro
        titulo="Registrar nueva matrícula"
        descripcion="Complete la información solicitada. Los campos con asterisco son obligatorios."
      />

      <Box
        component="form"
        ref={formulario}
        noValidate
        onSubmit={handleSubmit}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}
      >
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

        <DatosAlumno
          alumno={alumno}
          salud={salud}
          errores={errores.alumno}
          erroresSalud={errores.salud}
          onCambiarAlumno={setAlumno}
          onCambiarSalud={setSalud}
        />
        <DatosEmergencia emergencia={emergencia} errores={errores.emergencia} onCambiar={setEmergencia} />
        <DatosMatricula
          matricula={matricula}
          anioLectivo={anioLectivo}
          cursos={cursos}
          bachilleratos={bachilleratosEjemplo}
          errores={errores.matricula}
          onCambiar={setMatricula}
        />
        <DatosResponsable responsable={responsable} errores={errores.responsable} onCambiar={setResponsable} />

        {errorGuardado && (
          <Alert severity="error">
            {errorGuardado}
          </Alert>
        )}
        {guardada && (
          <Alert severity="success">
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
