import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tarjeta, { TarjetaEncabezado } from '../ui/Tarjeta';

const iniciales = (nombre) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('');

const coloresAvatar = [
  { bgcolor: 'primary.light', color: 'primary.dark' },
  { bgcolor: 'secondary.light', color: 'secondary.main' },
];

// Matrículas registradas por cada matriculador y las registradas hoy
export default function PorMatriculador({ matriculadores = [], hoy }) {
  return (
    <Tarjeta sx={{ minHeight: 325 }}>
      <TarjetaEncabezado titulo="Por matriculador" descripcion="Matrículas vigentes del año seleccionado" />

      {matriculadores.length === 0 && (
        <Typography sx={{ fontSize: 13, color: 'text.secondary', py: 1.5 }}>Todavía no hay matrículas en este año.</Typography>
      )}

      {matriculadores.map((persona, i) => (
        <Box
          key={persona.idUsuario}
          sx={{ display: 'flex', alignItems: 'center', py: 1.5, borderBottom: 1, borderColor: 'divider' }}
        >
          <Avatar sx={{ width: 36, height: 36, fontSize: 11, fontWeight: 700, ...coloresAvatar[i % 2] }}>
            {iniciales(persona.nombre)}
          </Avatar>
          <Box sx={{ ml: 1.25, display: 'flex', flexDirection: 'column' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{persona.nombre}</Typography>
            <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.375 }}>{persona.matriculas === 1 ? '1 matrícula' : `${persona.matriculas} matrículas`}</Typography>
          </Box>
          <Typography sx={{ ml: 'auto', color: 'secondary.main', fontSize: 13, fontWeight: 700 }}>{persona.porcentaje}%</Typography>
        </Box>
      ))}

      {hoy && (
        <Box
          sx={{
            mt: 2.25,
            p: 1.625,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            bgcolor: 'secondary.light',
            borderLeft: '4px solid',
            borderColor: 'secondary.main',
            borderRadius: '14px',
          }}
        >
          <Typography sx={{ fontSize: 23, fontWeight: 700, color: 'secondary.main' }}>{hoy.matriculas}</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Matrículas registradas hoy</Typography>
            <Typography sx={{ fontSize: 11, color: 'text.secondary', mt: 0.375 }}>Última actualización: {hoy.actualizado}</Typography>
          </Box>
        </Box>
      )}
    </Tarjeta>
  );
}
