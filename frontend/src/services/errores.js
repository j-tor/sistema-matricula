// Convierte un error de la API en un mensaje en español para mostrar al usuario
export const mensajeDeError = (error, porDefecto = 'Ocurrió un error. Intente de nuevo.') => {
  if (!error.response) return 'No se pudo conectar con el servidor. Intente de nuevo.';
  const { message } = error.response.data ?? {};
  if (Array.isArray(message)) return message.join(' ');
  return typeof message === 'string' && error.response.status < 500 ? message : porDefecto;
};
