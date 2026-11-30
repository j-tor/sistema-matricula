import { Link } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

export default function BarraGuardar({
  pendientes = 0,
  guardando = false,
  guardada = false,
  modoEdicion = false,
}) {
  const tieneErrores = pendientes > 0;

  return (
    <Box
      sx={{
        position: "sticky",
        bottom: 0,
        zIndex: 14,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 1.5,
        px: 2.75,
        py: 1.75,
        bgcolor: "rgba(255,255,255,.97)",
        border: 1,
        borderColor: tieneErrores ? "error.main" : "divider",
        borderRadius: 2,
        boxShadow: "0 -4px 18px rgba(20,45,70,.1)",
      }}
    >
      <Box role={tieneErrores ? "alert" : undefined}>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 700,
            color: tieneErrores ? "error.main" : "text.primary",
          }}
        >
          {guardada
            ? "Matrícula registrada correctamente"
            : guardando
              ? "Guardando información..."
              : tieneErrores
                ? "No se puede guardar la matrícula"
                : "Revise los datos antes de guardar"}
        </Typography>

        <Typography
          sx={{
            fontSize: 12,
            color: "text.secondary",
            mt: 0.25,
          }}
        >
          {guardada && "El registro se guardó correctamente."}
          {!guardada &&
            guardando &&
            "Espere mientras se registra la matrícula."}
          {!guardada &&
            !guardando &&
            pendientes === 0 &&
            "La matrícula quedará registrada como vigente."}
          {!guardando &&
            pendientes === 1 &&
            "Falta corregir 1 campo marcado en rojo."}
          {!guardando &&
            pendientes > 1 &&
            `Faltan por corregir ${pendientes} campos marcados en rojo.`}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", gap: 1.25 }}>
        <Button component={Link} to="/" variant="outlined" disabled={guardando}>
          Cancelar
        </Button>

        <Button
          type="submit"
          variant="contained"
          disabled={guardando || guardada}
        >
          {guardando
            ? "Guardando..."
            : guardada
              ? "Guardada"
              : modoEdicion
                ? "Guardar cambios"
                : "Guardar matrícula"}
        </Button>
      </Box>
    </Box>
  );
}
