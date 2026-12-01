import Alert from '@mui/material/Alert';

// Deja claro que lo que se ve no son datos reales del centro
export default function AvisoEjemplo() {
  return (
    <Alert severity="info" sx={{ mb: 2 }}>
      Datos de ejemplo: esta pantalla todavía no está conectada con el sistema.
    </Alert>
  );
}
