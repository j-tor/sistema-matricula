import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import PageIntro from '../components/layout/PageIntro';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import CursoCard from '../components/cursos/CursoCard';
import CursoFormDialog from '../components/cursos/CursoFormDialog';
import SeccionFormDialog from '../components/cursos/SeccionFormDialog';
import FiltroCursos, { filtroVacio } from '../components/cursos/FiltroCursos';
import useEstructuraAcademica from '../components/cursos/useEstructuraAcademica';
import { ordenDeCurso } from '../components/cursos/grados';
import { filtrarCursos, nombreSeccion, textoEstudiantes, totalEstudiantes } from '../components/cursos/niveles';
import api from '../services/api';
import { mensajeDeError } from '../services/errores';

const sinConfirmacion = { abierto: false };
const sinAviso = { abierto: false, numero: 0, tipo: 'success', texto: '' };

export default function CursosSecciones() {
  const { anioLectivo } = useOutletContext();
  const { cursos: todos, secciones, bachilleratos, anios, cargando, error, recargar } = useEstructuraAcademica();

  const [cursoDialog, setCursoDialog] = useState({ abierto: false, curso: null });
  const [seccionDialog, setSeccionDialog] = useState({ abierto: false, curso: null, seccion: null });
  const [confirmacion, setConfirmacion] = useState(sinConfirmacion);
  const [aviso, setAviso] = useState(sinAviso);
  const [filtro, setFiltro] = useState(filtroVacio);
  const [vista, setVista] = useState('cuadricula'); // "cuadricula" o "lista"

  // Los filtros de un año pueden no existir en otro
  useEffect(() => setFiltro(filtroVacio), [anioLectivo]);

  const nombreBachillerato = new Map(bachilleratos.map((b) => [b.idBachillerato, b.nombre]));

  // Cursos activos, cada uno con sus secciones del año seleccionado
  const cursos = todos
    .filter((curso) => curso.activo)
    .sort((a, b) => ordenDeCurso(a) - ordenDeCurso(b))
    .map((curso) => {
      const delAnio = secciones
        .filter((s) => s.idCurso === curso.idCurso && s.anio === Number(anioLectivo))
        .map((s) => ({ ...s, bachillerato: nombreBachillerato.get(s.idBachillerato) }));
      return {
        ...curso,
        secciones: delAnio.filter((s) => s.activo),
        desactivadas: delAnio.filter((s) => !s.activo),
        // El total incluye a los estudiantes de secciones desactivadas: siguen matriculados
        totalEstudiantes: delAnio.reduce((total, s) => total + (s.totalEstudiantes ?? 0), 0),
      };
    });

  // Una sección solo se puede crear en un año lectivo que ya esté registrado
  const anioSinRegistrar = Boolean(anioLectivo) && !anios.some((a) => a.anio === Number(anioLectivo));

  const cursosFiltrados = filtrarCursos(cursos, filtro);
  // Las tarjetas filtradas pueden ocultar secciones: para editar o eliminar se usa el curso completo
  const original = (curso) => cursos.find((c) => c.idCurso === curso.idCurso) ?? curso;

  const cerrarConfirmacion = () => setConfirmacion(sinConfirmacion);
  const avisar = (texto, tipo = 'success') => setAviso((a) => ({ abierto: true, numero: a.numero + 1, tipo, texto }));

  const guardarCurso = async (datos) => {
    const { curso } = cursoDialog;
    let mensaje = 'Curso actualizado.';
    if (curso) {
      await api.patch(`/cursos/${curso.idCurso}`, datos);
    } else {
      // Un curso desactivado conserva su código: en vez de duplicarlo se vuelve a activar
      const desactivado = todos.find((c) => !c.activo && c.codigo === datos.codigo);
      if (desactivado) {
        await api.patch(`/cursos/${desactivado.idCurso}`, { ...datos, activo: true });
        mensaje = `El curso ${datos.codigo} estaba desactivado y se volvió a activar.`;
      } else {
        await api.post('/cursos', datos);
        mensaje = `Curso ${datos.codigo} creado.`;
      }
    }
    await recargar();
    setCursoDialog({ abierto: false, curso: null });
    avisar(mensaje);
  };

  const cerrarSeccion = () => setSeccionDialog({ abierto: false, curso: null, seccion: null });

  const guardarSeccion = async (datos) => {
    const { seccion } = seccionDialog;
    let mensaje = 'Sección creada.';
    if (seccion) {
      const cambios = { numero: datos.numero };
      if (datos.idBachillerato !== seccion.idBachillerato) cambios.idBachillerato = datos.idBachillerato;
      await api.patch(`/secciones/${seccion.idSeccion}`, cambios);
      mensaje = 'Sección actualizada.';
    } else {
      // Si esa misma sección está desactivada, se vuelve a activar en vez de repetirla
      const desactivada = secciones.find(
        (s) =>
          !s.activo &&
          s.idCurso === datos.idCurso &&
          s.anio === datos.anio &&
          s.numero === datos.numero &&
          s.idBachillerato === datos.idBachillerato,
      );
      if (desactivada) {
        await api.patch(`/secciones/${desactivada.idSeccion}`, { activo: true });
        mensaje = 'Esa sección estaba desactivada y se volvió a activar.';
      } else {
        await api.post('/secciones', datos);
      }
    }
    await recargar();
    cerrarSeccion();
    avisar(mensaje);
  };

  const reactivarSeccion = (curso, seccion) =>
    ejecutar(async () => {
      await api.patch(`/secciones/${seccion.idSeccion}`, { activo: true });
      return `Sección ${nombreSeccion(curso, seccion)} reactivada.`;
    }, 'No se pudo reactivar la sección.');

  // Ejecuta una acción que no tiene formulario y muestra su resultado
  const ejecutar = async (accion, porDefecto) => {
    cerrarConfirmacion();
    try {
      const mensaje = await accion();
      await recargar();
      avisar(mensaje);
    } catch (causa) {
      avisar(mensajeDeError(causa, porDefecto), 'error');
    }
  };

  const registrarAnio = () =>
    ejecutar(async () => {
      await api.post('/anios-lectivos', { anio: Number(anioLectivo) });
      return `Año lectivo ${anioLectivo} registrado.`;
    }, 'No se pudo registrar el año lectivo.');

  // El backend borra el curso solo si nunca tuvo secciones; si las tuvo, lo desactiva
  const eliminarCurso = (curso) => {
    const tieneSecciones = secciones.some((s) => s.idCurso === curso.idCurso);
    const estudiantes = totalEstudiantes(curso);

    setConfirmacion({
      abierto: true,
      titulo: tieneSecciones
        ? `El curso ${curso.codigo} no se puede eliminar definitivamente`
        : `¿Desea eliminar el curso ${curso.codigo}?`,
      mensaje: tieneSecciones
        ? `${estudiantes > 0 ? `Tiene ${textoEstudiantes(estudiantes)} con matrícula vigente. ` : 'Tiene secciones registradas. '}Puede desactivarlo para conservar el historial.`
        : 'Esta acción no se puede deshacer.',
      textoConfirmar: tieneSecciones ? 'Desactivar' : 'Eliminar',
      accion: () =>
        ejecutar(async () => (await api.delete(`/cursos/${curso.idCurso}`)).data.mensaje, 'No se pudo eliminar el curso.'),
    });
  };

  // El backend borra la sección solo si no tiene matrículas; si las tiene, la desactiva
  const eliminarSeccion = (curso, seccion) => {
    const nombre = nombreSeccion(curso, seccion);
    const estudiantes = seccion.totalEstudiantes ?? 0;

    setConfirmacion({
      abierto: true,
      titulo: estudiantes > 0 ? `La sección ${nombre} no se puede eliminar` : `¿Desea eliminar la sección ${nombre}?`,
      mensaje:
        estudiantes > 0
          ? `Tiene ${textoEstudiantes(estudiantes)} con matrícula vigente. Puede desactivarla para conservar sus matrículas.`
          : 'Si tuvo matrículas antes, no se borrará: quedará desactivada.',
      textoConfirmar: estudiantes > 0 ? 'Desactivar' : 'Eliminar',
      accion: () =>
        ejecutar(async () => {
          const { data } = await api.delete(`/secciones/${seccion.idSeccion}`);
          return data.accion === 'desactivada'
            ? `La sección ${nombre} tiene matrículas: se desactivó.`
            : `Sección ${nombre} eliminada.`;
        }, 'No se pudo eliminar la sección.'),
    });
  };

  const bloqueado = cargando || Boolean(error);

  return (
    <>
      <PageIntro
        titulo="Cursos y secciones"
        descripcion={`Administre la estructura académica del año lectivo ${anioLectivo || ''}.`}
        acciones={
          <>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              disabled={bloqueado}
              onClick={() => setCursoDialog({ abierto: true, curso: null })}
            >
              Crear curso
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              disabled={bloqueado || !anioLectivo || anioSinRegistrar || cursos.length === 0}
              onClick={() => setSeccionDialog({ abierto: true, curso: null, seccion: null })}
            >
              Crear sección
            </Button>
          </>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} action={<Button onClick={recargar}>Reintentar</Button>}>
          {error}
        </Alert>
      )}

      {!bloqueado && anioSinRegistrar && (
        <Alert severity="warning" sx={{ mb: 2 }} action={<Button onClick={registrarAnio}>Registrar {anioLectivo}</Button>}>
          El año lectivo {anioLectivo} todavía no está registrado. Regístrelo para poder crear secciones.
        </Alert>
      )}

      {cargando && (
        <Box role="status" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1.5, py: 7 }}>
          <CircularProgress size={24} />
          <Typography>Cargando cursos y secciones...</Typography>
        </Box>
      )}

      {!bloqueado && cursos.length > 0 && (
        <FiltroCursos cursos={cursos} filtro={filtro} onCambiar={setFiltro} vista={vista} onCambiarVista={setVista} />
      )}

      {!bloqueado &&
        (cursosFiltrados.length === 0 ? (
          <Paper
            elevation={0}
            sx={{ py: 7, px: 3, textAlign: 'center', border: '1px dashed', borderColor: 'divider', color: 'text.secondary' }}
          >
            {cursos.length === 0 ? (
              <>
                <MenuBookOutlinedIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography sx={{ fontWeight: 700 }}>No hay cursos registrados</Typography>
                <Typography sx={{ fontSize: 13, mt: 0.5 }}>Use “Crear curso” para agregar el primero.</Typography>
              </>
            ) : (
              <>
                <SearchOffIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                <Typography sx={{ fontWeight: 700 }}>No hay cursos ni secciones que coincidan con los filtros</Typography>
                <Button onClick={() => setFiltro(filtroVacio)} sx={{ mt: 1 }}>
                  Limpiar filtros
                </Button>
              </>
            )}
          </Paper>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: vista === 'lista' ? '1fr' : { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
              gap: vista === 'lista' ? 1.25 : 2,
            }}
          >
            {cursosFiltrados.map((curso) => (
              <CursoCard
                key={curso.idCurso}
                vista={vista}
                curso={curso}
                puedeAgregar={!anioSinRegistrar}
                onEditar={(c) => setCursoDialog({ abierto: true, curso: original(c) })}
                onEliminar={(c) => eliminarCurso(original(c))}
                onAgregarSeccion={(c) => setSeccionDialog({ abierto: true, curso: c, seccion: null })}
                onEditarSeccion={(c, s) => setSeccionDialog({ abierto: true, curso: c, seccion: s })}
                onEliminarSeccion={eliminarSeccion}
                onReactivarSeccion={reactivarSeccion}
              />
            ))}
          </Box>
        ))}

      <CursoFormDialog
        abierto={cursoDialog.abierto}
        curso={cursoDialog.curso}
        existentes={cursos}
        onCerrar={() => setCursoDialog({ abierto: false, curso: null })}
        onGuardar={guardarCurso}
      />

      <SeccionFormDialog
        abierto={seccionDialog.abierto}
        cursos={cursos}
        bachilleratos={bachilleratos}
        cursoInicial={seccionDialog.curso}
        seccion={seccionDialog.seccion}
        anio={anioLectivo}
        onCerrar={cerrarSeccion}
        onGuardar={guardarSeccion}
      />

      <ConfirmDialog
        abierto={confirmacion.abierto}
        titulo={confirmacion.titulo}
        mensaje={confirmacion.mensaje}
        textoConfirmar={confirmacion.textoConfirmar}
        onCancelar={cerrarConfirmacion}
        onConfirmar={confirmacion.accion}
      />

      {/* La clave reinicia el temporizador con cada mensaje nuevo */}
      <Snackbar
        key={aviso.numero}
        open={aviso.abierto}
        autoHideDuration={aviso.tipo === 'error' ? null : 5000}
        onClose={(_, motivo) => motivo !== 'clickaway' && setAviso((a) => ({ ...a, abierto: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={aviso.tipo} onClose={() => setAviso((a) => ({ ...a, abierto: false }))}>
          {aviso.texto}
        </Alert>
      </Snackbar>
    </>
  );
}
