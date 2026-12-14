import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Campo from '../ui/Campo';
import { mensajeDeError } from '../../services/errores';

const vacio = { idCurso: '', numero: '', idBachillerato: '' };

/**
 * Formulario para crear o editar una sección del año lectivo seleccionado.
 * - seccion: si viene, se editan su número y su bachillerato.
 * - bachilleratos: [{ idBachillerato, nombre }]; es obligatorio en cursos de nivel MEDIA.
 * - onGuardar: debe devolver una promesa; si falla, el error se muestra aquí.
 */
export default function SeccionFormDialog({
  abierto,
  cursos = [],
  bachilleratos = [],
  cursoInicial,
  seccion,
  anio,
  onCerrar,
  onGuardar,
}) {
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const editando = Boolean(seccion);
  const curso = cursos.find((c) => c.idCurso === form.idCurso);
  const esBachillerato = curso?.nivel === 'MEDIA';

  // El bachillerato no se puede cambiar cuando la sección ya tiene estudiantes
  const bachilleratoFijo = editando && (seccion.totalEstudiantes ?? 0) > 0;

  const iniciar = () => {
    setForm({
      idCurso: cursoInicial?.idCurso ?? '',
      numero: seccion?.numero ?? '',
      idBachillerato: seccion?.idBachillerato ?? '',
    });
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (guardando) return;
    const numero = Number(form.numero);
    if (!curso) return setError('Elija el curso.');
    if (!Number.isInteger(numero) || numero < 1 || numero > 32767) return setError('Escriba un número de sección válido.');
    if (esBachillerato && form.idBachillerato === '') return setError('Elija el bachillerato: es obligatorio de 10mo a 12vo.');

    setGuardando(true);
    setError('');
    try {
      const datos = {
        idCurso: curso.idCurso,
        anio: Number(anio),
        numero,
        idBachillerato: esBachillerato ? form.idBachillerato : null,
      };
      await onGuardar(datos);
    } catch (causa) {
      setError(mensajeDeError(causa, 'No se pudo guardar la sección.'));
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
        <DialogTitle sx={{ fontWeight: 600 }}>{editando ? 'Editar sección' : 'Crear sección'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
          {error && <Alert severity="error">{error}</Alert>}
          <Campo
            label="Curso"
            select
            required
            disabled={editando}
            value={form.idCurso}
            onChange={(e) => setForm({ ...form, idCurso: e.target.value, idBachillerato: '' })}
          >
            {cursos.length === 0 && (
              <MenuItem value="" disabled>
                No hay cursos registrados
              </MenuItem>
            )}
            {cursos.map((c) => (
              <MenuItem key={c.idCurso} value={c.idCurso}>
                {c.codigo}
              </MenuItem>
            ))}
          </Campo>
          <Campo
            label="Número de sección"
            type="number"
            placeholder="Ej. 1"
            required
            value={form.numero}
            onChange={(e) => setForm({ ...form, numero: e.target.value })}
            slotProps={{ htmlInput: { min: 1 } }}
          />
          <Campo label="Año lectivo" value={anio ?? ''} disabled ayuda="Se cambia en la barra superior" />
          <Campo
            label="Bachillerato"
            select
            required={esBachillerato}
            value={form.idBachillerato}
            onChange={(e) => setForm({ ...form, idBachillerato: e.target.value })}
            disabled={!esBachillerato || bachilleratoFijo}
            ayuda={
              bachilleratoFijo
                ? 'No se puede cambiar porque la sección ya tiene estudiantes.'
                : 'Obligatorio en los cursos de 10mo a 12vo.'
            }
          >
            {bachilleratos.map((b) => (
              <MenuItem key={b.idBachillerato} value={b.idBachillerato}>
                {b.nombre}
              </MenuItem>
            ))}
          </Campo>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button variant="outlined" onClick={onCerrar} disabled={guardando}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={guardando}>
            {guardando ? 'Guardando...' : editando ? 'Guardar cambios' : 'Crear sección'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
