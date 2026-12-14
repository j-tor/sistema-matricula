import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import { mensajeDeError } from '../../services/errores';

const rutas = ['/cursos', '/secciones', '/bachilleratos', '/anios-lectivos'];
const vacio = { cursos: [], secciones: [], bachilleratos: [], anios: [] };

/** Carga cursos, secciones, bachilleratos y años lectivos. `recargar` vuelve a pedirlos. */
export default function useEstructuraAcademica() {
  const [datos, setDatos] = useState(vacio);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(async (signal) => {
    try {
      const respuestas = await Promise.all(rutas.map((ruta) => api.get(ruta, { signal })));
      if (!respuestas.every((r) => Array.isArray(r.data))) throw new Error('Respuesta inválida del servidor');
      const [cursos, secciones, bachilleratos, anios] = respuestas.map((r) => r.data);
      setDatos({ cursos, secciones, bachilleratos, anios });
      setError('');
    } catch (causa) {
      if (!signal?.aborted) setError(mensajeDeError(causa, 'No se pudieron cargar los cursos y secciones.'));
    } finally {
      if (!signal?.aborted) setCargando(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    recargar(controller.signal);
    return () => controller.abort();
  }, [recargar]);

  return { ...datos, cargando, error, recargar: () => recargar() };
}
