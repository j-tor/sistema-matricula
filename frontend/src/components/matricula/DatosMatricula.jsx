import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Campo from '../ui/Campo';
import { nombreSeccion } from '../cursos/niveles';
import { rejilla } from './rejilla';
import { marcar, requiereBachillerato, areaDeCurso } from './validacion';

// El año lectivo no está aquí: se toma del selector de la barra superior
export const matriculaVacia = {
  idCurso: '',
  idBachillerato: '',
  idSeccion: '',
  area: '',
  jornada: '',
  materiaRetrasada: '',
};

const JORNADAS = ['Matutina', 'Vespertina'];

// Propiedades comunes de las listas: muestran "Seleccionar" mientras no hay valor
const lista = {
  select: true,
  slotProps: {
    select: {
      displayEmpty: true,
    },
  },
};

const sinSeleccion = (
  <MenuItem value="" disabled>
    Seleccionar
  </MenuItem>
);

export default function DatosMatricula({ matricula, anioLectivo, cursos = [], bachilleratos = [], errores = {}, onCambiar }) {
  const curso = cursos.find((c) => c.idCurso === matricula.idCurso);
  const esBachillerato = requiereBachillerato(curso);
  const delCurso = curso?.secciones ?? [];
  // En 10mo a 12vo solo se ofrecen las secciones del bachillerato elegido
  const secciones = esBachillerato
    ? delCurso.filter((s) => String(s.idBachillerato) === String(matricula.idBachillerato))
    : delCurso;
  // y solo los bachilleratos que tienen alguna sección en ese curso
  const bachilleratosDelCurso = bachilleratos.filter((b) => delCurso.some((s) => s.idBachillerato === b.idBachillerato));
  const faltaBachillerato = esBachillerato && !matricula.idBachillerato;
  const ayudaSeccion = !curso ? 'Elija primero el curso' : faltaBachillerato ? 'Elija primero el bachillerato' : undefined;

  const cambiar = (campo) => (e) => onCambiar({ ...matricula, [campo]: e.target.value });
  const cambiarCurso = (e) => {
    const idCurso = e.target.value;

    const cursoSeleccionado = cursos.find(
      (c) => String(c.idCurso) === String(idCurso),
    );

    onCambiar({
      ...matricula,
      idCurso,
      idSeccion: "",
      idBachillerato: "",
      area: areaDeCurso(cursoSeleccionado),
    });
  };

  return (
    <>

      <Box sx={rejilla(4)}>
        <Campo
          label="Año lectivo"
          required
          value={anioLectivo ?? ''}
          placeholder="—"
          ayuda="Se cambia en la barra superior"
          {...marcar(errores.anioLectivo)}
          slotProps={{ input: { readOnly: true, sx: { bgcolor: 'superficie.hundida', color: 'text.secondary' } } }}
        />
        <Campo label="Curso" required {...lista} value={matricula.idCurso} onChange={cambiarCurso} {...marcar(errores.idCurso)}>
          {sinSeleccion}
          {cursos.map((c) => (
            <MenuItem key={c.idCurso} value={c.idCurso}>
              {c.codigo}
            </MenuItem>
          ))}
        </Campo>
        <Campo
          label="Bachillerato"
          required={esBachillerato}
          {...lista}
          value={matricula.idBachillerato}
          // La sección depende del bachillerato, así que se borra al cambiarlo
          onChange={(e) => onCambiar({ ...matricula, idBachillerato: e.target.value, idSeccion: '' })}
          disabled={!esBachillerato}
          {...marcar(errores.idBachillerato)}
        >
          {sinSeleccion}
          {bachilleratosDelCurso.map((b) => (
            <MenuItem key={b.idBachillerato} value={b.idBachillerato}>
              {b.nombre}
            </MenuItem>
          ))}
        </Campo>
        <Campo
          label="Sección"
          required
          {...lista}
          value={matricula.idSeccion}
          onChange={cambiar('idSeccion')}
          disabled={!curso || faltaBachillerato}
          ayuda={ayudaSeccion}
          {...marcar(errores.idSeccion)}
        >
          {sinSeleccion}
          {secciones.map((s) => (
            <MenuItem key={s.idSeccion} value={s.idSeccion}>
              {nombreSeccion(curso, s)}
            </MenuItem>
          ))}
        </Campo>
        <Campo
          label="Área"
          required
          value={matricula.area}
          placeholder="—"
          ayuda="Se asigna automáticamente según el curso"
          {...marcar(errores.area)}
          slotProps={{
            input: {
              readOnly: true,
              sx: {
                bgcolor: "superficie.hundida",
                color: "text.secondary",
              },
            },
          }}
        />
        <Campo label="Jornada" required {...lista} value={matricula.jornada} onChange={cambiar('jornada')} {...marcar(errores.jornada)}>
          {sinSeleccion}
          {JORNADAS.map((jornada) => (
            <MenuItem key={jornada} value={jornada}>
              {jornada}
            </MenuItem>
          ))}
        </Campo>
        <Campo
          label="Materia(s) retrasada(s)"
          placeholder="Ninguna"
          value={matricula.materiaRetrasada}
          onChange={cambiar('materiaRetrasada')}
          {...marcar(errores.materiaRetrasada)}
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
      </Box>

      <Typography
        sx={{ mt: 2.25, px: 1.625, py: 1.25, bgcolor: 'secondary.light', color: '#6C5010', border: '1px solid #EFD46F', borderRadius: '14px', fontSize: 12 }}
      >
        El campo Bachillerato se habilita al seleccionar 10mo, 11vo o 12vo, y en esos cursos es obligatorio.
      </Typography>
    </>
  );
}
