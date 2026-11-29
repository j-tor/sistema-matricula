import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import Campo from '../ui/Campo';
import { marcar } from './validacion';

/**
 * Pregunta de Sí/No. Al responder "Sí" aparece el campo "Especifique";
 * al volver a "No" el campo se oculta y su texto se borra.
 */
export default function PreguntaSiNo({ nombre, pregunta, respuesta, detalle, error, onCambiar }) {
  return (
    <Box>
      <Typography id={`${nombre}-pregunta`} sx={{ fontSize: 13, fontWeight: 600 }}>
        {pregunta}
      </Typography>
      <RadioGroup
        row
        aria-labelledby={`${nombre}-pregunta`}
        name={nombre}
        value={respuesta ? 'si' : 'no'}
        onChange={(e) => {
          const si = e.target.value === 'si';
          onCambiar(si, si ? detalle : '');
        }}
        sx={{ mt: 0.5, mb: respuesta ? 1 : 0 }}
      >
        <FormControlLabel value="no" control={<Radio size="small" />} label="No" />
        <FormControlLabel value="si" control={<Radio size="small" />} label="Sí" />
      </RadioGroup>
      {respuesta && (
        <Campo
          label="Especifique"
          placeholder="Detalle la información"
          required
          value={detalle}
          {...marcar(error)}
          onChange={(e) => onCambiar(true, e.target.value)}
          slotProps={{ htmlInput: { maxLength: 200 } }}
        />
      )}
    </Box>
  );
}
