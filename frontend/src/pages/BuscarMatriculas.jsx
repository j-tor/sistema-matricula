import GestionResponsables from '../components/matricula/GestionResponsables';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import InputAdornment from '@mui/material/InputAdornment';
import Typography from '@mui/material/Typography';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PageIntro from '../components/layout/PageIntro';
import Campo from '../components/ui/Campo';
import Tarjeta, { TarjetaEncabezado } from '../components/ui/Tarjeta';
import AvisoEjemplo from '../components/listados/AvisoEjemplo';
import GestionArchivo from '../components/matricula/GestionArchivo';
import EstadoChip from '../components/listados/EstadoChip';
import FiltroLista from '../components/listados/FiltroLista';
import TablaDatos from '../components/listados/TablaDatos';
import usePendiente from '../components/listados/usePendiente';
import { ESTADOS, normalizar, opcionesDe } from '../components/listados/etiquetas';
// DATOS DE EJEMPLO: reemplazar por la búsqueda del backend
import { historialEjemplo, matriculasEjemplo } from '../mocks/listados';

const iniciales = (nombre) =>
  nombre
    .split(' ')
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toUpperCase();

const sinFiltros = { texto: '', curso: '', estado: '' };

export default function BuscarMatriculas() {
  const navigate = useNavigate();
  const { pendiente, avisoPendiente } = usePendiente();
  const [filtro, setFiltro] = useState(sinFiltros);
  const [elegida, setElegida] = useState(matriculasEjemplo[0].idMatricula);

  const cambiar = (campo) => (valor) => setFiltro((actual) => ({ ...actual, [campo]: valor }));
  const busqueda = normalizar(filtro.texto.trim());
  const resultados = matriculasEjemplo.filter(
    (m) =>
      (filtro.curso === '' || m.curso === filtro.curso) &&
      (filtro.estado === '' || m.estado === filtro.estado) &&
      (busqueda === '' ||
        [m.nombre, m.identidad, `${m.curso}-${m.seccion}`].some((v) => normalizar(v).includes(busqueda))),
  );
  // El historial acompaña a la fila elegida, mientras siga entre los resultados
  const actual = resultados.find((m) => m.idMatricula === elegida) ?? resultados[0];

  const columnas = [
    {
      id: 'nombre',
      titulo: 'Estudiante',
      celda: (m) => (
        <>
          <b>{m.nombre}</b>
          <Box sx={{ color: 'text.secondary', fontSize: 12, whiteSpace: 'nowrap' }}>{m.identidad}</Box>
        </>
      ),
    },
    {
      id: 'seccion',
      titulo: 'Sección y año',
      celda: (m) => (
        <Box sx={{ whiteSpace: 'nowrap' }}>
          <Box component="span" sx={{ bgcolor: 'primary.light', color: 'primary.dark', fontWeight: 700, borderRadius: '8px', px: 1, py: 0.5 }}>
            {m.curso}-{m.seccion}
          </Box>
          <Box component="span" sx={{ ml: 1, color: 'text.secondary' }}>
            {m.anio}
          </Box>
        </Box>
      ),
    },
    { id: 'estado', titulo: 'Estado', celda: (m) => <EstadoChip estado={m.estado} /> },
    {
      id: 'acciones',
      titulo: 'Acciones',
      celda: (m) => (
        <Box sx={{ display: 'flex', whiteSpace: 'nowrap' }}>
          <Button size="small" startIcon={<VisibilityOutlinedIcon />} onClick={() => navigate(`/buscar-matriculas/${m.idMatricula}?ejemplo=1`)}>
            Ver ficha
          </Button>
          <Tooltip title="Editar">
            <IconButton size="small" aria-label={`Editar la ficha de ${m.nombre}`} onClick={() => pendiente('Editar la ficha')}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <PageIntro titulo="Buscar matrículas" descripcion="Consulte expedientes e historial de estudiantes." />
      <GestionResponsables />
      <AvisoEjemplo />
      <GestionArchivo />

      <Tarjeta sx={{ px: 2.25, py: 2, mb: 2.25 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '3fr 1fr 1fr' }, gap: 1.5, alignItems: 'end' }}>
          <Campo
            label="Buscar"
            placeholder="Nombre, identidad, curso o sección"
            value={filtro.texto}
            onChange={(e) => cambiar('texto')(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
          <FiltroLista label="Curso" valor={filtro.curso} onCambiar={cambiar('curso')} opciones={opcionesDe(matriculasEjemplo, 'curso')} />
          <FiltroLista
            label="Estado"
            valor={filtro.estado}
            onCambiar={cambiar('estado')}
            opciones={Object.entries(ESTADOS).map(([valor, etiqueta]) => ({ valor, etiqueta }))}
          />
        </Box>
      </Tarjeta>

      {/* En escritorio el historial va al lado de los resultados */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: 2.25,
          alignItems: 'start',
          '@media (min-width: 1360px)': { gridTemplateColumns: 'minmax(0, 1fr) 290px' },
        }}
      >
        <Tarjeta sx={{ minWidth: 0 }}>
          <TarjetaEncabezado
            titulo="Resultados de búsqueda"
            descripcion={resultados.length === 1 ? '1 matrícula encontrada' : `${resultados.length} matrículas encontradas`}
          />
          <TablaDatos
            columnas={columnas}
            filas={resultados}
            clave={(m) => m.idMatricula}
            elegida={actual?.idMatricula}
            alElegir={(m) => setElegida(m.idMatricula)}
            vacio="No se encontraron matrículas con esa búsqueda."
          />
        </Tarjeta>

        {actual && (
          <Tarjeta>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', pb: 2, mb: 2, borderBottom: 1, borderColor: 'divider' }}>
              <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.dark', fontWeight: 700, fontSize: 13 }}>
                {iniciales(actual.nombre)}
              </Avatar>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{actual.nombre}</Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{actual.identidad}</Typography>
              </Box>
            </Box>
            <Typography component="h4" sx={{ fontWeight: 600, fontSize: 15, mb: 1.5 }}>
              Historial de matrículas
            </Typography>
            {historialEjemplo(actual).map((paso) => (
              <Box key={paso.anio} sx={{ borderLeft: 2, borderColor: 'primary.light', pl: 2, pb: 2, position: 'relative' }}>
                <Box sx={{ position: 'absolute', left: -6, top: 5, width: 10, height: 10, borderRadius: '50%', bgcolor: 'primary.main' }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 700 }}>
                    {paso.anio} · {paso.seccion}
                  </Typography>
                  <EstadoChip estado={paso.estado} />
                </Box>
                <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{paso.nota}</Typography>
              </Box>
            ))}
          </Tarjeta>
        )}
      </Box>
      {avisoPendiente}
    </>
  );
}
