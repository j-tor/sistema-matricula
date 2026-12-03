import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MoreVertIcon from "@mui/icons-material/MoreVert";

export default function AccionesEstudiante({
  nombre,
  onVer,
  onAccion,
  onCambiarSeccion,
  onRetirar,
  cambiando = false,
  retirando = false,
}) {
  const [ancla, setAncla] = useState(null);

  const elegir = (accion) => {
    setAncla(null);
    onAccion(accion);
  };

  const solicitarCambio = () => {
    setAncla(null);
    onCambiarSeccion();
  };

  const solicitarRetiro = () => {
    setAncla(null);
    onRetirar();
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        whiteSpace: "nowrap",
      }}
    >
      <Button size="small" onClick={onVer}>
        Ver datos
      </Button>

      <IconButton
        size="small"
        aria-label={`Más acciones para ${nombre}`}
        onClick={(e) => setAncla(e.currentTarget)}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>

      <Menu
        anchorEl={ancla}
        open={Boolean(ancla)}
        onClose={() => setAncla(null)}
      >
        <MenuItem onClick={() => elegir("Editar matrícula")}>
          Editar matrícula
        </MenuItem>

        <MenuItem disabled={cambiando || retirando} onClick={solicitarCambio}>
          Cambiar de sección
        </MenuItem>

        <MenuItem
          disabled={retirando || cambiando}
          onClick={solicitarRetiro}
          sx={{ color: "error.main" }}
        >
          Retirar de esta sección
        </MenuItem>
      </Menu>
    </Box>
  );
}
