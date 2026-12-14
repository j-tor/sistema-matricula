import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

// Tarjeta de vidrio, base de los bloques de contenido (el estilo está en el tema)
export default function Tarjeta({ children, sx }) {
  return (
    <Paper elevation={0} sx={{ p: 3, ...sx }}>
      {children}
    </Paper>
  );
}

// Encabezado de tarjeta: título, descripción y un elemento opcional a la derecha
export function TarjetaEncabezado({ titulo, descripcion, extra }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2.5 }}>
      <Box>
        <Typography component="h3" sx={{ fontSize: 18, fontWeight: 600 }}>
          {titulo}
        </Typography>
        {descripcion && <Typography sx={{ color: 'text.secondary', fontSize: 12, mt: 0.5 }}>{descripcion}</Typography>}
      </Box>
      {extra}
    </Box>
  );
}
