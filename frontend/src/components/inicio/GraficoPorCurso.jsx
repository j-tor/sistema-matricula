import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tarjeta, { TarjetaEncabezado } from '../ui/Tarjeta';

const ALTURA_MAXIMA = 185; // px de la barra más alta posible
const DIVISIONES = 4;

// Gráfico de barras de estudiantes. Por defecto, agrupado por curso.
export default function GraficoPorCurso({
  datos = [],
  campo = 'curso',
  titulo = 'Estudiantes por curso',
  descripcion = 'Distribución de matrículas vigentes',
  vacio = 'Todavía no hay matrículas en este año.',
  anchoBarra = 50,
}) {
  // La escala se ajusta a los datos y siempre se divide en números enteros
  const mayor = Math.max(0, ...datos.map((d) => d.estudiantes));
  const maximo = Math.max(DIVISIONES, Math.ceil(mayor / DIVISIONES) * DIVISIONES);
  const escala = Array.from({ length: DIVISIONES + 1 }, (_, i) => maximo - (maximo / DIVISIONES) * i);
  const sinDatos = mayor === 0;

  return (
    <Tarjeta sx={{ minHeight: 325 }}>
      <TarjetaEncabezado
        titulo={titulo}
        descripcion={descripcion}
        extra={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary', fontSize: 11 }}>
            <Box component="i" sx={{ width: 8, height: 8, borderRadius: '2px', bgcolor: 'primary.main' }} />
            Estudiantes
          </Box>
        }
      />
      <Box sx={{ height: 235, display: 'flex' }}>
        <Box
          sx={{
            width: 35,
            pb: '25px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            color: 'text.secondary',
            fontSize: 10,
          }}
        >
          {escala.map((valor) => (
            <span key={valor}>{valor}</span>
          ))}
        </Box>
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
          {sinDatos && (
            <Typography sx={{ position: 'absolute', top: '40%', width: '100%', textAlign: 'center', fontSize: 13, color: 'text.secondary' }}>
              {vacio}
            </Typography>
          )}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'flex-end',
              borderBottom: 1,
              borderColor: 'divider',
              background: 'repeating-linear-gradient(to bottom, transparent 0, transparent 51px, #EDF1F6 52px)',
            }}
          >
            {datos.map(({ [campo]: etiqueta, estudiantes }) => (
              <Box key={etiqueta} sx={{ width: anchoBarra, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Typography sx={{ fontWeight: 700, fontSize: 11, mb: 0.625 }}>{estudiantes}</Typography>
                <Box
                  sx={{
                    width: 28,
                    height: (estudiantes / maximo) * ALTURA_MAXIMA,
                    background: 'linear-gradient(#2789D6, #0D4F8B)',
                    borderRadius: '10px 10px 0 0',
                  }}
                />
              </Box>
            ))}
          </Box>
          <Box sx={{ height: 25, display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
            {datos.map(({ [campo]: etiqueta }) => (
              <Typography
                key={etiqueta}
                noWrap
                title={etiqueta}
                sx={{ width: anchoBarra, textAlign: 'center', fontSize: 11, fontWeight: 700, color: 'text.secondary' }}
              >
                {etiqueta}
              </Typography>
            ))}
          </Box>
        </Box>
      </Box>
    </Tarjeta>
  );
}
