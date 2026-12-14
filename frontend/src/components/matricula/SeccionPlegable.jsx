import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import CheckIcon from '@mui/icons-material/Check';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import { fuenteTitulos } from '../../theme/theme';

export const DURACION_PLEGADO = 250; // ms

// Aspecto del número y la etiqueta según el estado de la sección
const estados = {
  completa: { circulo: { bgcolor: 'success.main', color: '#FFFFFF' }, etiqueta: { bgcolor: '#EAF7EF', color: 'success.main' } },
  errores: { circulo: { bgcolor: 'error.main', color: '#FFFFFF' }, etiqueta: { bgcolor: '#FDF0F0', color: 'error.main' } },
  pendiente: { circulo: { bgcolor: 'primary.light', color: 'primary.dark' }, etiqueta: { bgcolor: 'superficie.hundida', color: 'text.secondary' } },
};

const textoEstado = (estado, faltan) => {
  if (estado === 'completa') return 'Completa';
  if (estado === 'errores') return faltan === 1 ? 'Falta 1 campo' : `Faltan ${faltan} campos`;
  return 'Pendiente';
};

/**
 * Una parte de la ficha que se puede abrir y cerrar.
 * El contenido sigue montado al cerrarla, así que no se pierde lo escrito.
 * - estado: "completa", "errores" o "pendiente"
 * - resumen: lo ya escrito, para reconocer la sección cuando está cerrada
 */
export default function SeccionPlegable({
  id,
  numero,
  titulo,
  resumen,
  estado,
  faltan,
  abierta,
  onAlternar,
  onAnterior,
  onContinuar,
  children,
}) {
  const aspecto = estados[estado];

  return (
    <Accordion
      id={`seccion-${id}`}
      expanded={abierta}
      onChange={onAlternar}
      disableGutters
      slotProps={{ transition: { timeout: DURACION_PLEGADO } }}
      sx={{
        // Deja visible el encabezado bajo la barra superior al desplazarse hasta la sección
        scrollMarginTop: 112,
        '&.MuiAccordion-root': { borderRadius: '22px' },
        '&::before': { display: 'none' },
        ...(abierta && { '&.MuiAccordion-root': { borderRadius: '22px', borderColor: 'primary.main' } }),
      }}
    >
      <AccordionSummary
        id={`seccion-${id}-titulo`}
        aria-controls={`seccion-${id}-contenido`}
        expandIcon={<ExpandMoreIcon />}
        sx={{ px: 3, py: 0.75, '& .MuiAccordionSummary-content': { alignItems: 'center', gap: 1.75, minWidth: 0 } }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            flexShrink: 0,
            borderRadius: '13px',
            display: 'grid',
            placeItems: 'center',
            fontFamily: fuenteTitulos,
            fontWeight: 700,
            ...aspecto.circulo,
          }}
        >
          {estado === 'completa' && <CheckIcon fontSize="small" />}
          {estado === 'errores' && <PriorityHighIcon fontSize="small" />}
          {estado === 'pendiente' && numero}
        </Box>
        <Box component="span" sx={{ display: 'block', minWidth: 0, flex: 1 }}>
          <Typography component="span" sx={{ display: 'block', fontFamily: fuenteTitulos, fontSize: 17, fontWeight: 600 }}>
            {titulo}
          </Typography>
          <Typography component="span" noWrap sx={{ display: 'block', fontSize: 12.5, color: 'text.secondary' }}>
            {resumen}
          </Typography>
        </Box>
        <Chip component="span" size="small" label={textoEstado(estado, faltan)} sx={{ mr: 1, fontWeight: 600, ...aspecto.etiqueta }} />
      </AccordionSummary>

      <AccordionDetails id={`seccion-${id}-contenido`} sx={{ px: 3, pt: 2.5, pb: 2.5, borderTop: 1, borderColor: 'divider' }}>
        {children}

        {(onAnterior || onContinuar) && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.25, mt: 2.5 }}>
            {onAnterior && (
              <Button variant="outlined" onClick={onAnterior}>
                Anterior
              </Button>
            )}
            {onContinuar && (
              <Button variant="contained" onClick={onContinuar}>
                Continuar
              </Button>
            )}
          </Box>
        )}
      </AccordionDetails>
    </Accordion>
  );
}
