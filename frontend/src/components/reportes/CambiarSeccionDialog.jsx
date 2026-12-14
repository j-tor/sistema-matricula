import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

export default function CambiarSeccionDialog({
  abierto,
  matricula,
  opciones = [],
  guardando = false,
  error = "",
  onCancelar,
  onConfirmar,
}) {
  const [idDestino, setIdDestino] = useState("");

  useEffect(() => {
    if (abierto) {
      setIdDestino("");
    }
  }, [abierto, matricula?.idMatricula]);

  const seleccionValida = opciones.some(
    (seccion) => seccion.idSeccion === idDestino,
  );

  const confirmar = () => {
    if (!guardando && seleccionValida) {
      onConfirmar(idDestino);
    }
  };

  return (
    <Dialog
      open={abierto}
      onClose={guardando ? undefined : onCancelar}
      disableEscapeKeyDown={guardando}
      slotProps={{
        paper: {
          sx: {
            width: 440,
            maxWidth: "calc(100% - 32px)",
            p: 3.75,
            textAlign: "center",
            borderRadius: 3,
          },
        },
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          mx: "auto",
          mb: 2,
          display: "grid",
          placeItems: "center",
          borderRadius: "50%",
          bgcolor: "primary.light",
          color: "primary.main",
          fontSize: 24,
          fontWeight: 700,
        }}
      >
        ↔
      </Box>

      <Typography
        component="h2"
        sx={{
          fontSize: 19,
          fontWeight: 600,
          lineHeight: 1.4,
        }}
      >
        ¿Cambiar de sección?
      </Typography>

      <Typography
        sx={{
          color: "text.secondary",
          fontSize: 13,
          lineHeight: 1.6,
          mt: 1.25,
        }}
      >
        {matricula
          ? `Estudiante: ${matricula.nombre}. Año lectivo: ${matricula.anio}.`
          : ""}
      </Typography>

      <Typography
        sx={{
          fontWeight: 600,
          fontSize: 14,
          mt: 2,
        }}
      >
        Sección actual:{" "}
        {matricula ? `${matricula.curso}-${matricula.seccion}` : "—"}
      </Typography>

      <TextField
        select
        fullWidth
        required
        label="Nueva sección"
        value={idDestino}
        disabled={guardando || opciones.length === 0}
        onChange={(e) => setIdDestino(Number(e.target.value))}
        sx={{ mt: 2.5, textAlign: "left" }}
      >
        <MenuItem value="" disabled>
          Seleccione una sección
        </MenuItem>

        {opciones.map((seccion) => (
          <MenuItem key={seccion.idSeccion} value={seccion.idSeccion}>
            {matricula?.curso}-{seccion.numero}
          </MenuItem>
        ))}
      </TextField>

      {opciones.length === 0 && (
        <Alert severity="info" sx={{ mt: 2, textAlign: "left" }}>
          No hay otra sección activa y compatible para este curso y año lectivo.
        </Alert>
      )}

      {seleccionValida && (
        <Typography
          sx={{
            mt: 2,
            color: "text.secondary",
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          Confirme el cambio. La matrícula seguirá vigente y el expediente del
          estudiante se conservará.
        </Typography>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2, textAlign: "left" }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          gap: 1.25,
          mt: 3,
        }}
      >
        <Button variant="outlined" disabled={guardando} onClick={onCancelar}>
          Cancelar
        </Button>

        <Button
          variant="contained"
          disabled={!seleccionValida || guardando}
          onClick={confirmar}
        >
          {guardando ? "Guardando..." : "Confirmar cambio"}
        </Button>
      </Box>
    </Dialog>
  );
}
