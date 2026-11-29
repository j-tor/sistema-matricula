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

export default function NuevaMatricula() {
  const { anioLectivo } = useOutletContext();
  const [alumno, setAlumno] = useState(alumnoVacio);
  const [salud, setSalud] = useState(saludVacia);
  const [emergencia, setEmergencia] = useState(emergenciaVacia);
  const [matricula, setMatricula] = useState(matriculaVacia);
  const [responsable, setResponsable] = useState(responsableVacio);
  const [intentos, setIntentos] = useState(0); // veces que se pulsó "Guardar matrícula"
  const formulario = useRef(null);

  // Los errores se muestran desde el primer intento de guardar y se quitan al corregir cada campo
  const revision = validarFicha({
    alumno,
    salud,
    emergencia,
    matricula,
    responsable,
    anioLectivo,
    cursos: cursosEjemplo,
  });
  const errores = intentos > 0 ? revision : {};
  const pendientes = intentos > 0 ? contarErrores(revision) : 0;
  const fichaCompleta = intentos > 0 && pendientes === 0;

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

  // Solo valida: el guardado con el backend no forma parte de esta tarea
  const handleSubmit = (e) => {
    e.preventDefault();
    setIntentos((actual) => actual + 1);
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
          cursos={cursosEjemplo}
          bachilleratos={bachilleratosEjemplo}
          errores={errores.matricula}
          onCambiar={setMatricula}
        />
        <DatosResponsable responsable={responsable} errores={errores.responsable} onCambiar={setResponsable} />

        {fichaCompleta && (
          <Alert severity="info">La ficha está completa, pero todavía no se guarda: falta conectarla con el sistema.</Alert>
        )}
        <BarraGuardar pendientes={pendientes} />
      </Box>
    </>
  );
}
