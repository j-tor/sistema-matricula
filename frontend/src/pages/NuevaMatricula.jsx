import { useState } from 'react';
import Box from '@mui/material/Box';
import PageIntro from '../components/layout/PageIntro';
import DatosAlumno, { alumnoVacio, saludVacia } from '../components/matricula/DatosAlumno';

export default function NuevaMatricula() {
  const [alumno, setAlumno] = useState(alumnoVacio);
  const [salud, setSalud] = useState(saludVacia);

  return (
    <>
      <PageIntro
        titulo="Registrar nueva matrícula"
        descripcion="Complete la información solicitada. Los campos con asterisco son obligatorios."
      />

      <Box
        component="form"
        noValidate
        onSubmit={(e) => e.preventDefault()}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}
      >
        <DatosAlumno alumno={alumno} salud={salud} onCambiarAlumno={setAlumno} onCambiarSalud={setSalud} />
      </Box>
    </>
  );
}
