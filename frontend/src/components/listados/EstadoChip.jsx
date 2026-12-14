import Chip from '@mui/material/Chip';
import { ESTADOS } from './etiquetas';

const colores = {
  VIGENTE: { bgcolor: '#EAF7EF', color: 'success.main' },
  RETIRADA: { bgcolor: 'secondary.light', color: 'secondary.main' },
  ANULADA: { bgcolor: '#FDF0F0', color: 'error.main' },
};

export default function EstadoChip({ estado }) {
  return <Chip size="small" label={ESTADOS[estado] ?? estado} sx={{ fontWeight: 700, fontSize: 11, ...colores[estado] }} />;
}
