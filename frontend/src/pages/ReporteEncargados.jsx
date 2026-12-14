import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import api from '../services/api';
import PageIntro from '../components/layout/PageIntro';
import Tarjeta, { TarjetaEncabezado } from '../components/ui/Tarjeta';
import FiltroLista from '../components/listados/FiltroLista';
import TablaDatos from '../components/listados/TablaDatos';
import { opcionesDe, PARENTESCOS } from '../components/listados/etiquetas';
import PestanasReportes from '../components/reportes/PestanasReportes';
import BotonesExportar from '../components/reportes/BotonesExportar';
import ListadoImpresion from '../components/reportes/ListadoImpresion';

const inicial = { departamento: '', municipio: '', comunidad: '', parentesco: '' };

// Cada filtro de lugar borra los que dependen de él
const dependientes = { departamento: { municipio: '', comunidad: '' }, municipio: { comunidad: '' } };

export default function ReporteEncargados() {
  const [encargadosRegistrados, setEncargadosRegistrados] = useState([]);
  const [estado, setEstado] = useState('cargando');

  useEffect(() => {
    const controller = new AbortController();
    api.get('/reportes/encargados', { signal: controller.signal })
      .then(({ data }) => {
        setEncargadosRegistrados(data);
        setEstado('listo');
      })
      .catch(() => {
        if (!controller.signal.aborted) setEstado('error');
      });
    return () => controller.abort();
  }, []);
  const [filtro, setFiltro] = useState(inicial);
  const cambiar = (campo) => (valor) => setFiltro((actual) => ({ ...actual, [campo]: valor, ...dependientes[campo] }));

  const coincide = (fila, campos) => campos.every((campo) => filtro[campo] === '' || fila[campo] === filtro[campo]);
  const encargados = encargadosRegistrados.filter((e) =>
    coincide(e, ['departamento', 'municipio', 'comunidad']) &&
    (!filtro.parentesco || e.estudiantes.some(({ parentesco }) => parentesco === filtro.parentesco))
  );

  const titulo = 'Padres o encargados';
  const lugares = [filtro.departamento, filtro.municipio, filtro.comunidad].filter(Boolean);
  const detalle = [...lugares, PARENTESCOS[filtro.parentesco]].filter(Boolean).join(' · ') || 'Todos los lugares y parentescos';

  const columnas = [
    { id: 'nombre', titulo: 'Nombre completo', valor: (e) => e.nombre, celda: (e) => <b>{e.nombre}</b> },
    { id: 'parentesco', titulo: 'Parentesco', valor: (e) => Array.from(new Set(e.estudiantes.map(({ parentesco }) => PARENTESCOS[parentesco]))).join(", ") },
    { id: 'telefono', titulo: 'Teléfono', valor: (e) => e.telefono || '—', celda: (e) => <Box sx={{ whiteSpace: 'nowrap' }}>{e.telefono || '—'}</Box> },
    {
      id: 'procedencia',
      titulo: 'Procedencia',
      valor: (e) => [e.comunidad, e.municipio, e.departamento].filter(Boolean).join(', ') || '—',
    },
    {
      id: 'estudiantes',
      titulo: 'Estudiante(s) vinculado(s)',
      valor: (e) => e.estudiantes.map(({ nombre }) => nombre).join(', '),
      celda: (e) => e.estudiantes.map(({ id, nombre }) => <Box key={id}>{nombre}</Box>),
    },
  ];

  return (
    <>
      <PestanasReportes />
      <PageIntro
        titulo={titulo}
        descripcion="Consulte los responsables vinculados a cada estudiante."
        acciones={<BotonesExportar titulo={titulo} columnas={columnas} filas={encargados} detalle={detalle} />}
      />
      {estado === 'error' && <Alert severity="error">No se pudo cargar el listado de responsables.</Alert>}
      {estado === 'cargando' && <Alert severity="info">Cargando responsables…</Alert>}

      <Tarjeta sx={{ px: 2.25, py: 2, mb: 2.25 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' }, gap: 1.5 }}>
          <FiltroLista
            label="Departamento"
            valor={filtro.departamento}
            onCambiar={cambiar('departamento')}
            opciones={opcionesDe(encargadosRegistrados, 'departamento')}
          />
          <FiltroLista
            label="Municipio"
            valor={filtro.municipio}
            onCambiar={cambiar('municipio')}
            opciones={opcionesDe(encargadosRegistrados.filter((e) => coincide(e, ['departamento'])), 'municipio')}
          />
          <FiltroLista
            label="Comunidad"
            todos="Todas"
            valor={filtro.comunidad}
            onCambiar={cambiar('comunidad')}
            opciones={opcionesDe(encargadosRegistrados.filter((e) => coincide(e, ['departamento', 'municipio'])), 'comunidad')}
          />
          <FiltroLista
            label="Parentesco"
            valor={filtro.parentesco}
            onCambiar={cambiar('parentesco')}
            opciones={Object.entries(PARENTESCOS).map(([valor, etiqueta]) => ({ valor, etiqueta }))}
          />
        </Box>
      </Tarjeta>

      <Tarjeta>
        <TarjetaEncabezado titulo="Padres o encargados registrados" descripcion="Resultados según los filtros seleccionados" />
        <TablaDatos
          key={JSON.stringify(filtro)}
          columnas={columnas}
          filas={encargados}
          clave={(e) => e.id}
          total="Total de padres o encargados"
          vacio={estado === 'listo' ? 'No hay padres o encargados con esos filtros.' : 'Listado no disponible.'}
        />
      </Tarjeta>
      <ListadoImpresion titulo={titulo} columnas={columnas} filas={encargados} detalle={detalle}
        clave={(fila) => fila.id} total="Total de padres o encargados" />
    </>
  );
}
