import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

// Encabezado de cada parte de la ficha; `numero` es opcional (ej. "I.")
export default function TituloSeccion({ numero, titulo, subtitulo }) {
  return (
    <Box sx={{ borderBottom: '1px solid #E9ECF0', pb: 1.875, mb: 2.5 }}>
      <Typography component="h3" sx={{ color: 'primary.dark', fontSize: 17, fontWeight: 700 }}>
        {numero && `${numero} `}
        {titulo}
      </Typography>
      {subtitulo && <Typography sx={{ color: 'text.secondary', fontSize: 12, mt: 0.5 }}>{subtitulo}</Typography>}
    </Box>
  );
}
