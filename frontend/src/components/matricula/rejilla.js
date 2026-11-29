// Rejilla de campos de la ficha: 1 columna en pantallas pequeñas y hasta `columnas` en escritorio
export const rejilla = (columnas = 3) => ({
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: `repeat(${columnas}, 1fr)` },
  gap: 2.125,
  alignItems: 'start',
});
