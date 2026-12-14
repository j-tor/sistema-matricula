import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { antetituloSx } from '../../theme/theme';

/**
 * Encabezado de cada pantalla: antetítulo opcional, título, descripción
 * y, a la derecha, las acciones principales (botones).
 * La última palabra del título se resalta con el color de acento.
 */
export default function PageIntro({ antetitulo, titulo, descripcion, acciones }) {
  const palabras = titulo.trim().split(' ');
  const acento = palabras.pop();

  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3, px: 0.5 }}>
      <Box>
        {antetitulo && <Typography sx={antetituloSx}>{antetitulo}</Typography>}
        <Typography component="h2" sx={{ fontSize: 34, fontWeight: 400, lineHeight: 1.2, mt: 0.75, mb: 1 }}>
          {palabras.length > 0 && `${palabras.join(' ')} `}
          <Box component="span" sx={{ color: 'secondary.main', fontWeight: 700 }}>
            {acento}
          </Box>
        </Typography>
        {descripcion && (
          <Typography sx={{ color: 'text.secondary', fontSize: 14, letterSpacing: '.02em' }}>{descripcion}</Typography>
        )}
      </Box>
      {acciones && <Box sx={{ display: 'flex', gap: 1.25, flexShrink: 0 }}>{acciones}</Box>}
    </Box>
  );
}
