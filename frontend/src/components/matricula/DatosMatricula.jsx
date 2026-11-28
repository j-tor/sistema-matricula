import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import Campo from '../ui/Campo';
import Tarjeta from '../ui/Tarjeta';
import TituloSeccion from '../ui/TituloSeccion';
import { nombreSeccion } from '../cursos/niveles';
import { rejilla } from './rejilla';

// El año lectivo no está aquí: se toma del selector de la barra superior
export const matriculaVacia = {
  idCurso: '',
  idBachillerato: '',
  idSeccion: '',
  area: '',
  jornada: '',
  materiaRetrasada: '',
};

const AREAS = ['Ciclo básico', 'Educación media'];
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

export default function DatosMatricula({ matricula, anioLectivo, cursos = [], bachilleratos = [], onCambiar }) {
  const curso = cursos.find((c) => c.idCurso === matricula.idCurso);
  const esBachillerato = curso?.nivel === 'MEDIA';
  const secciones = curso?.secciones ?? [];

  const cambiar = (campo) => (e) => onCambiar({ ...matricula, [campo]: e.target.value });

  // Al cambiar de curso se borran la sección y el bachillerato, que dependen de él
  const cambiarCurso = (e) => onCambiar({ ...matricula, idCurso: e.target.value, idSeccion: '', idBachillerato: '' });

  return (
    <Tarjeta>
      <TituloSeccion titulo="Datos de matrícula" subtitulo="Asignación académica para el año lectivo" />

      <Box sx={rejilla(4)}>
        <Campo
          label="Año lectivo"
          required
          value={anioLectivo ?? ''}
          placeholder="—"
          ayuda="Se cambia en la barra superior"
          slotProps={{ input: { readOnly: true, sx: { bgcolor: '#F0F2F5', color: 'text.secondary' } } }}
        />
        <Campo label="Curso" required {...lista} value={matricula.idCurso} onChange={cambiarCurso}>
          {sinSeleccion}
          {cursos.map((c) => (
            <MenuItem key={c.idCurso} value={c.idCurso}>
              {c.codigo}
            </MenuItem>
          ))}
        </Campo>
        <Campo
          label="Sección"
          required
          {...lista}
          value={matricula.idSeccion}
          onChange={cambiar('idSeccion')}
          disabled={!curso}
          ayuda={curso ? undefined : 'Elija primero el curso'}
        >
          {sinSeleccion}
          {secciones.map((s) => (
            <MenuItem key={s.idSeccion} value={s.idSeccion}>
              {nombreSeccion(curso, s)}
            </MenuItem>
          ))}
        </Campo>
        <Campo
          label="Bachillerato"
          {...lista}
          value={matricula.idBachillerato}
          onChange={cambiar('idBachillerato')}
          disabled={!esBachillerato}
        >
          {sinSeleccion}
          {bachilleratos.map((b) => (
            <MenuItem key={b.idBachillerato} value={b.idBachillerato}>
              {b.nombre}
            </MenuItem>
          ))}
        </Campo>
        <Campo label="Área" {...lista} value={matricula.area} onChange={cambiar('area')}>
          {sinSeleccion}
          {AREAS.map((area) => (
            <MenuItem key={area} value={area}>
              {area}
            </MenuItem>
          ))}
        </Campo>
        <Campo label="Jornada" required {...lista} value={matricula.jornada} onChange={cambiar('jornada')}>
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
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />
      </Box>

      <Typography
        sx={{ mt: 2.25, px: 1.625, py: 1.25, bgcolor: 'secondary.light', color: '#765C13', borderRadius: '7px', fontSize: 12 }}
      >
        El campo Bachillerato se habilita únicamente al seleccionar 10mo, 11vo o 12vo.
      </Typography>
    </Tarjeta>
  );
}
