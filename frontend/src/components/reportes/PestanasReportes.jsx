import { NavLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';

const pestanas = [
  { ruta: '/reportes/estudiantes', texto: 'Listado de estudiantes', Icono: PeopleOutlinedIcon },
  { ruta: '/reportes/encargados', texto: 'Padres o encargados', Icono: PersonOutlinedIcon },
];

export default function PestanasReportes() {
  return (
    <Box component="nav" aria-label="Tipo de reporte" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
      {pestanas.map(({ ruta, texto, Icono }) => (
        <Button
          key={ruta}
          component={NavLink}
          to={ruta}
          startIcon={<Icono />}
          sx={{
            px: 2.25,
            color: 'text.secondary',
            border: 1,
            borderColor: 'divider',
            // NavLink marca con "active" el reporte que se está viendo
            '&.active': { bgcolor: 'primary.light', borderColor: 'primary.main', color: 'primary.dark' },
          }}
        >
          {texto}
        </Button>
      ))}
    </Box>
  );
}
