import { useEffect, useState } from 'react';
import api from '../../services/api';
import { mensajeDeError } from '../../services/errores';

const hora = (fecha) => new Date(fecha).toLocaleTimeString('es-HN', { hour: 'numeric', minute: '2-digit' });

/** Totales de la pantalla de inicio. Se vuelven a pedir al cambiar el año lectivo. */
export default function useResumenInicio(anio) {
  const [estado, setEstado] = useState({ resumen: null, cargando: true, error: '' });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!anio) return undefined;
    const controller = new AbortController();
    setEstado({ resumen: null, cargando: true, error: '' });

    api
      .get('/dashboard', { params: { anio }, signal: controller.signal })
      .then(({ data }) => {
        if (!data?.totales || !Array.isArray(data.porCurso)) throw new Error('Respuesta inválida del servidor');
        if (controller.signal.aborted) return;
        const resumen = { ...data, hoy: { ...data.hoy, actualizado: hora(data.hoy.actualizado) } };
        setEstado({ resumen, cargando: false, error: '' });
      })
      .catch((causa) => {
        if (!controller.signal.aborted) {
          setEstado({ resumen: null, cargando: false, error: mensajeDeError(causa, 'No se pudo cargar el resumen.') });
        }
      });

    return () => controller.abort();
  }, [anio, intento]);

  // Sin año lectivo no hay nada que pedir (la estructura de la aplicación avisa si falló)
  return { ...estado, cargando: Boolean(anio) && estado.cargando, reintentar: () => setIntento((n) => n + 1) };
}
