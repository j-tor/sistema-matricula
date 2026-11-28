import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import PageIntro from '../components/layout/PageIntro';
import DatosAlumno, { alumnoVacio, saludVacia } from '../components/matricula/DatosAlumno';
import DatosEmergencia, { emergenciaVacia } from '../components/matricula/DatosEmergencia';
import DatosMatricula, { matriculaVacia } from '../components/matricula/DatosMatricula';
import DatosResponsable, { responsableVacio } from '../components/matricula/DatosResponsable';
import BarraGuardar from '../components/matricula/BarraGuardar';
// DATOS DE EJEMPLO: reemplazar por los cursos, secciones y bachilleratos del backend
import { cursosEjemplo, bachilleratosEjemplo } from '../mocks/cursos';

export default function NuevaMatricula() {
  const { anioLectivo } = useOutletContext();
  const [alumno, setAlumno] = useState(alumnoVacio);
  const [salud, setSalud] = useState(saludVacia);
  const [emergencia, setEmergencia] = useState(emergenciaVacia);
  const [matricula, setMatricula] = useState(matriculaVacia);
  const [responsable, setResponsable] = useState(responsableVacio);
  const [avisoGuardar, setAvisoGuardar] = useState(false);

  // Las secciones son de un año lectivo: si cambia el año hay que elegirla de nuevo
  useEffect(() => {
    setMatricula((actual) => ({ ...actual, idSeccion: '' }));
  }, [anioLectivo]);

  // Solo visual: el guardado se conecta con el backend en su propia tarea (#39)
  const handleSubmit = (e) => {
    e.preventDefault();
    setAvisoGuardar(true);
  };

  return (
    <>
      <PageIntro
        titulo="Registrar nueva matrícula"
        descripcion="Complete la información solicitada. Los campos con asterisco son obligatorios."
      />

      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}
      >
        <DatosAlumno alumno={alumno} salud={salud} onCambiarAlumno={setAlumno} onCambiarSalud={setSalud} />
        <DatosEmergencia emergencia={emergencia} onCambiar={setEmergencia} />
        <DatosMatricula
          matricula={matricula}
          anioLectivo={anioLectivo}
          cursos={cursosEjemplo}
          bachilleratos={bachilleratosEjemplo}
          onCambiar={setMatricula}
        />
        <DatosResponsable responsable={responsable} onCambiar={setResponsable} />

        {avisoGuardar && (
          <Alert severity="info" onClose={() => setAvisoGuardar(false)}>
            La ficha todavía no se guarda: falta conectarla con el sistema.
          </Alert>
        )}
        <BarraGuardar />
      </Box>
    </>
  );
}
