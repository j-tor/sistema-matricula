import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import PageIntro from '../components/layout/PageIntro';
import Tarjeta, { TarjetaEncabezado } from '../components/ui/Tarjeta';
import AvisoEjemplo from '../components/listados/AvisoEjemplo';
import EstadoChip from '../components/listados/EstadoChip';
import FiltroLista from '../components/listados/FiltroLista';
import TablaDatos from '../components/listados/TablaDatos';
import usePendiente from '../components/listados/usePendiente';
import { ESTADOS, opcionesDe } from '../components/listados/etiquetas';
import PestanasReportes from '../components/reportes/PestanasReportes';
import BotonesExportar from '../components/reportes/BotonesExportar';
import ListadoImpresion from '../components/reportes/ListadoImpresion';
import AccionesEstudiante from '../components/reportes/AccionesEstudiante';
// DATOS DE EJEMPLO: reemplazar por el listado del backend
import { matriculasEjemplo } from '../mocks/listados';

const inicial = { anio: 2025, curso: '7mo', seccion: 1, bachillerato: '' };

export default function ReporteEstudiantes() {
  const navigate = useNavigate();
  const { pendiente, avisoPendiente } = usePendiente();
  const [filtro, setFiltro] = useState(inicial);
  const cambiar = (campo) => (valor) => setFiltro((actual) => ({ ...actual, [campo]: valor }));

  // El listado de una sección incluye solo las matrículas vigentes
  const estudiantes = matriculasEjemplo
    .filter(
      (m) =>
        m.estado === 'VIGENTE' &&
        ['anio', 'curso', 'seccion', 'bachillerato'].every((campo) => filtro[campo] === '' || m[campo] === filtro[campo]),
    )
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  const titulo = filtro.curso
    ? `${filtro.curso}${filtro.seccion === '' ? '' : `-${filtro.seccion}`}`
    : 'Todos los cursos';

  const detalle = ['Datos de ejemplo', filtro.anio, titulo, filtro.bachillerato].filter(Boolean).join(' · ');
  const columnas = [
    { id: 'numero', titulo: 'N.º', valor: (_, i) => String(i + 1).padStart(2, '0') },
    { id: 'nombre', titulo: 'Nombre completo', valor: (m) => m.nombre, celda: (m) => <b>{m.nombre}</b> },
    { id: 'identidad', titulo: 'Identidad', valor: (m) => m.identidad },
    { id: 'seccion', titulo: 'Curso-Sección', valor: (m) => `${m.curso}-${m.seccion}` },
    { id: 'edad', titulo: 'Edad', valor: (m) => m.edad },
    { id: 'estado', titulo: 'Estado', valor: (m) => ESTADOS[m.estado], celda: (m) => <EstadoChip estado={m.estado} /> },
    {
      id: 'acciones',
      titulo: 'Acciones',
      celda: (m) => (
        <AccionesEstudiante nombre={m.nombre} onVer={() => navigate(`/buscar-matriculas/${m.idMatricula}?ejemplo=1`)} onAccion={pendiente} />
      ),
    },
  ];

  return (
    <>
      <PestanasReportes />
      <PageIntro
        titulo="Listado de estudiantes"
        descripcion="Genere y exporte listados de matrícula."
        acciones={<BotonesExportar titulo="Listado de estudiantes" columnas={columnas} filas={estudiantes} detalle={detalle} />}
      />
      <AvisoEjemplo />

      <Tarjeta sx={{ px: 2.25, py: 2, mb: 2.25 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(4, 1fr)' }, gap: 1.5 }}>
          <FiltroLista label="Año" valor={filtro.anio} onCambiar={cambiar('anio')} opciones={opcionesDe(matriculasEjemplo, 'anio')} />
          <FiltroLista label="Curso" valor={filtro.curso} onCambiar={cambiar('curso')} opciones={opcionesDe(matriculasEjemplo, 'curso')} />
          <FiltroLista
            label="Sección"
            todos="Todas"
            valor={filtro.seccion}
            onCambiar={cambiar('seccion')}
            opciones={opcionesDe(matriculasEjemplo, 'seccion')}
          />
          <FiltroLista
            label="Bachillerato"
            valor={filtro.bachillerato}
            onCambiar={cambiar('bachillerato')}
            opciones={opcionesDe(matriculasEjemplo, 'bachillerato')}
          />
        </Box>
      </Tarjeta>

      <Tarjeta>
        <TarjetaEncabezado titulo={titulo} descripcion={filtro.anio ? `Año lectivo ${filtro.anio}` : 'Todos los años'} />
        <TablaDatos
          // Al cambiar los filtros se vuelve a la primera página
          key={JSON.stringify(filtro)}
          columnas={columnas}
          filas={estudiantes}
          clave={(m) => m.idMatricula}
          total="Total de estudiantes en el listado"
          vacio="No hay estudiantes con esos filtros."
        />
      </Tarjeta>
      <ListadoImpresion
        titulo="Listado de estudiantes"
        anio={filtro.anio}
        curso={filtro.curso}
        seccion={filtro.seccion}
        columnas={columnas.filter(({ id }) => id !== 'acciones')}
        filas={estudiantes}
        clave={(fila) => fila.idMatricula}
        total="Total de estudiantes"
        ejemplo
      />
      {avisoPendiente}
    </>
  );
}
