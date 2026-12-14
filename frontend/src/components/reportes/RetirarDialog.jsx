import { useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

export default function RetirarDialog({
  abierto,
  matricula,
  guardando = false,
  error = "",
  onCancelar,
  onConfirmar,
}) {
  const [motivo, setMotivo] = useState("");

  useEffect(() => {
    if (abierto) {
      setMotivo("");
    }
  }, [abierto, matricula?.idMatricula]);

  const motivoLimpio = motivo.trim();
  const valido = motivoLimpio.length >= 3 && motivoLimpio.length <= 200;

  const confirmar = () => {
    if (!guardando && valido) {
      onConfirmar(motivoLimpio);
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
          bgcolor: "#FDF0F0",
          color: "error.main",
          fontSize: 20,
          fontWeight: 800,
        }}
      >
        !
      </Box>

      <Typography
        component="h2"
        sx={{
          fontSize: 19,
          fontWeight: 600,
          lineHeight: 1.4,
        }}
      >
        ¿Retirar a este estudiante?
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
          ? `Se retirará a ${matricula.nombre} de la sección ` +
            `${matricula.curso}-${matricula.seccion}, ` +
            `año lectivo ${matricula.anio}.`
          : ""}
      </Typography>

      <Typography
        sx={{
          color: "text.secondary",
          fontSize: 13,
          mt: 1,
        }}
      >
        Su matrícula quedará como Retirada. El expediente del estudiante se
        conservará.
      </Typography>

      <TextField
        fullWidth
        required
        multiline
        rows={3}
        label="Motivo del retiro"
        placeholder="Escriba el motivo del retiro"
        value={motivo}
        disabled={guardando}
        onChange={(e) => setMotivo(e.target.value)}
        slotProps={{
          htmlInput: {
            maxLength: 200,
          },
        }}
        helperText={`${motivo.length}/200 caracteres · mínimo 3`}
        sx={{
          mt: 2.5,
          textAlign: "left",
        }}
      />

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
          color="error"
          disabled={!valido || guardando}
          onClick={confirmar}
        >
          {guardando ? "Retirando..." : "Confirmar retiro"}
        </Button>
      </Box>
    </Dialog>
  );
}
