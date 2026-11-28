import { Link } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

// Barra fija al pie de la ficha, siempre visible mientras se llena
export default function BarraGuardar() {
  return (
    <Box
      sx={{
        position: 'sticky',
        bottom: 0,
        zIndex: 14,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 1.5,
        px: 2.75,
        py: 1.75,
        bgcolor: 'rgba(255,255,255,.97)',
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        boxShadow: '0 -4px 18px rgba(20,45,70,.1)',
      }}
    >
      <Box>
        <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Revise los datos antes de guardar</Typography>
        <Typography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }}>
          La matrícula quedará registrada como vigente.
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 1.25 }}>
        <Button component={Link} to="/" variant="outlined">
          Cancelar
        </Button>
        <Button type="submit" variant="contained">
          Guardar matrícula
        </Button>
      </Box>
    </Box>
  );
}
