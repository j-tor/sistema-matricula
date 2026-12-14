import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Campo from '../ui/Campo';
import { mensajeDeError } from '../../services/errores';
import { antetituloSx, fuenteTitulos } from '../../theme/theme';
import { GRADOS } from './grados';
import { NIVELES } from './niveles';

/**
 * Formulario para crear o editar un curso.
 * Al crear se elige el grado y el sistema asigna el código y el nivel.
 * Al editar solo cambia el nombre.
 * - existentes: cursos activos, para no ofrecer un grado ya creado.
 * - onGuardar: debe devolver una promesa; si falla, el error se muestra aquí.
 */
export default function CursoFormDialog({ abierto, curso, existentes = [], onCerrar, onGuardar }) {
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const editando = Boolean(curso);
  const grado = GRADOS.find((g) => g.nombre === nombre);
  const codigo = editando ? curso.codigo : grado?.codigo;
  const nivel = editando ? curso.nivel : grado?.nivel;

  const iniciar = () => {
    setNombre(curso?.nombre ?? '');
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (guardando) return;
    if (!nombre.trim()) {
      setError(editando ? 'Escriba el nombre del curso.' : 'Elija el grado del curso.');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await onGuardar(editando ? { nombre: nombre.trim() } : grado);
    } catch (causa) {
      setError(mensajeDeError(causa, 'No se pudo guardar el curso.'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog
      open={abierto}
      onClose={guardando ? undefined : onCerrar}
      fullWidth
      maxWidth="xs"
      slotProps={{ transition: { onEnter: iniciar } }}
    >
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 600 }}>{editando ? 'Editar curso' : 'Crear curso'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
          {/* El código lo asigna el sistema: es un dato informativo, no un campo para llenar */}
          <Box aria-live="polite">
            <Typography sx={antetituloSx}>Código del curso</Typography>
            {codigo ? (
              <Typography sx={{ fontFamily: fuenteTitulos, fontSize: 34, fontWeight: 700, color: 'primary.dark', lineHeight: 1.3 }}>
                {codigo}
              </Typography>
            ) : (
              <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.75 }}>
                Se genera automáticamente al elegir el grado.
              </Typography>
            )}
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
          {editando ? (
            <Campo
              label="Nombre"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 20 } }}
            />
          ) : (
            <Campo label="Grado" select required value={nombre} onChange={(e) => setNombre(e.target.value)}>
              {GRADOS.map((g) => (
                <MenuItem key={g.codigo} value={g.nombre} disabled={existentes.some((c) => c.codigo === g.codigo)}>
                  {g.nombre}
                </MenuItem>
              ))}
            </Campo>
          )}
          <Campo label="Nivel" value={NIVELES[nivel] ?? ''} placeholder="Se asigna según el grado" disabled />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="outlined" onClick={onCerrar} disabled={guardando}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={guardando}>
            {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear curso'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
