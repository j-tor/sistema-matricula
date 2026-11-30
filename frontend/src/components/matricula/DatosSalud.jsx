import Box from '@mui/material/Box';
import PreguntaSiNo from './PreguntaSiNo';
import { rejilla } from './rejilla';

// Los nombres coinciden con la tabla "salud_matricula" de la base de datos
export const saludVacia = {
  padeceEnfermedad: false,
  enfermedadDetalle: '',
  tomaMedicamento: false,
  medicamentoDetalle: '',
  tieneProblemaFisico: false,
  problemaFisicoDetalle: '',
};

const preguntas = [
  { campo: 'padeceEnfermedad', detalle: 'enfermedadDetalle', texto: '¿Padece alguna enfermedad?' },
  { campo: 'tomaMedicamento', detalle: 'medicamentoDetalle', texto: '¿Toma algún medicamento?' },
  { campo: 'tieneProblemaFisico', detalle: 'problemaFisicoDetalle', texto: '¿Tiene algún problema físico?' },
];

export default function DatosSalud({ salud, errores = {}, onCambiar }) {
  return (
    <Box sx={{ ...rejilla(3), bgcolor: 'superficie.hundida', borderRadius: '18px', p: 2.25 }}>
      {preguntas.map(({ campo, detalle, texto }) => (
        <PreguntaSiNo
          key={campo}
          nombre={campo}
          pregunta={texto}
          respuesta={salud[campo]}
          detalle={salud[detalle]}
          error={errores[detalle]}
          onCambiar={(si, valor) => onCambiar({ ...salud, [campo]: si, [detalle]: valor })}
        />
      ))}
    </Box>
  );
}
