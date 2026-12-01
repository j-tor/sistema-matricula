import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import PageIntro from '../components/layout/PageIntro';
import Tarjeta, { TarjetaEncabezado } from '../components/ui/Tarjeta';
import AvisoEjemplo from '../components/listados/AvisoEjemplo';
import FiltroLista from '../components/listados/FiltroLista';
import TablaDatos from '../components/listados/TablaDatos';
import usePendiente from '../components/listados/usePendiente';
import { opcionesDe, PARENTESCOS } from '../components/listados/etiquetas';
import PestanasReportes from '../components/reportes/PestanasReportes';
import BotonesExportar from '../components/reportes/BotonesExportar';
// DATOS DE EJEMPLO: reemplazar por el listado del backend
import { encargadosEjemplo } from '../mocks/listados';

const inicial = { departamento: '', municipio: '', comunidad: '', parentesco: '' };

// Cada filtro de lugar borra los que dependen de él
const dependientes = { departamento: { municipio: '', comunidad: '' }, municipio: { comunidad: '' } };

export default function ReporteEncargados() {
  const { pendiente, avisoPendiente } = usePendiente();
  const [filtro, setFiltro] = useState(inicial);
  const cambiar = (campo) => (valor) => setFiltro((actual) => ({ ...actual, [campo]: valor, ...dependientes[campo] }));

  const coincide = (fila, campos) => campos.every((campo) => filtro[campo] === '' || fila[campo] === filtro[campo]);
  const encargados = encargadosEjemplo.filter((e) => coincide(e, Object.keys(inicial)));

  const columnas = [
    { id: 'nombre', titulo: 'Nombre completo', celda: (e) => <b>{e.nombre}</b> },
    { id: 'parentesco', titulo: 'Parentesco', celda: (e) => PARENTESCOS[e.parentesco] },
    { id: 'telefono', titulo: 'Teléfono', celda: (e) => <Box sx={{ whiteSpace: 'nowrap' }}>{e.telefono}</Box> },
    {
      id: 'procedencia',
      titulo: 'Procedencia',
      celda: (e) => `${e.comunidad}, ${e.municipio}, ${e.departamento}`,
    },
    {
      id: 'estudiantes',
      titulo: 'Estudiante(s) vinculado(s)',
      celda: (e) => e.estudiantes.map((nombre) => <Box key={nombre}>{nombre}</Box>),
    },
    {
      id: 'acciones',
      titulo: 'Acciones',
      celda: () => (
        <Button size="small" startIcon={<VisibilityOutlinedIcon />} onClick={() => pendiente('Ver datos del encargado')} sx={{ whiteSpace: 'nowrap' }}>
          Ver datos
        </Button>
      ),
    },
  ];

  return (
    <>
      <PestanasReportes />
      <PageIntro
        titulo="Padres o encargados"
        descripcion="Consulte los responsables vinculados a cada estudiante."
        acciones={<BotonesExportar onAccion={pendiente} />}
      />
      <AvisoEjemplo />

      <Tarjeta sx={{ px: 2.25, py: 2, mb: 2.25 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' }, gap: 1.5 }}>
          <FiltroLista
            label="Departamento"
            valor={filtro.departamento}
            onCambiar={cambiar('departamento')}
            opciones={opcionesDe(encargadosEjemplo, 'departamento')}
          />
          <FiltroLista
            label="Municipio"
            valor={filtro.municipio}
            onCambiar={cambiar('municipio')}
            opciones={opcionesDe(encargadosEjemplo.filter((e) => coincide(e, ['departamento'])), 'municipio')}
          />
          <FiltroLista
            label="Comunidad"
            todos="Todas"
            valor={filtro.comunidad}
            onCambiar={cambiar('comunidad')}
            opciones={opcionesDe(encargadosEjemplo.filter((e) => coincide(e, ['departamento', 'municipio'])), 'comunidad')}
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
          vacio="No hay padres o encargados con esos filtros."
        />
      </Tarjeta>
      {avisoPendiente}
    </>
  );
}
