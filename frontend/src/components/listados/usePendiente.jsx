import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

/**
 * Para los botones cuya función todavía no existe: `pendiente('Exportar a Excel')`
 * muestra un aviso. `avisoPendiente` debe colocarse en la pantalla.
 */
export default function usePendiente() {
  const [aviso, setAviso] = useState({ abierto: false, numero: 0, texto: '' });
  const cerrar = () => setAviso((a) => ({ ...a, abierto: false }));

  return {
    pendiente: (accion) =>
      setAviso((a) => ({ abierto: true, numero: a.numero + 1, texto: `“${accion}” todavía no está disponible.` })),
    avisoPendiente: (
      <Snackbar
        key={aviso.numero}
        open={aviso.abierto}
        autoHideDuration={4000}
        onClose={(_, motivo) => motivo !== 'clickaway' && cerrar()}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity="info" onClose={cerrar}>
          {aviso.texto}
        </Alert>
      </Snackbar>
    ),
  };
}
