import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MoreVertIcon from '@mui/icons-material/MoreVert';

// "Ver datos" a la vista y el resto de acciones en un menú, para que la tabla no se ensanche
export default function AccionesEstudiante({ nombre, onVer, onAccion }) {
  const [ancla, setAncla] = useState(null);
  const elegir = (accion) => {
    setAncla(null);
    onAccion(accion);
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
      <Button size="small" onClick={onVer}>
        Ver datos
      </Button>
      <IconButton size="small" aria-label={`Más acciones para ${nombre}`} onClick={(e) => setAncla(e.currentTarget)}>
        <MoreVertIcon fontSize="small" />
      </IconButton>
      <Menu anchorEl={ancla} open={Boolean(ancla)} onClose={() => setAncla(null)}>
        <MenuItem onClick={() => elegir('Editar matrícula')}>Editar matrícula</MenuItem>
        <MenuItem onClick={() => elegir('Cambiar de sección')}>Cambiar de sección</MenuItem>
        <MenuItem onClick={() => elegir('Retirar de esta sección')} sx={{ color: 'error.main' }}>
          Retirar de esta sección
        </MenuItem>
      </Menu>
    </Box>
  );
}
