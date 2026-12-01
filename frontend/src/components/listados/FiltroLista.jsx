import MenuItem from '@mui/material/MenuItem';
import Campo from '../ui/Campo';

// Lista desplegable de un filtro; el valor vacío significa "todos"
export default function FiltroLista({ label, valor, onCambiar, opciones, todos = 'Todos' }) {
  return (
    <Campo
      label={label}
      select
      value={valor}
      onChange={(e) => onCambiar(e.target.value)}
      slotProps={{ select: { displayEmpty: true } }}
    >
      <MenuItem value="">{todos}</MenuItem>
      {opciones.map((opcion) => {
        const { valor: v, etiqueta } = typeof opcion === 'object' ? opcion : { valor: opcion, etiqueta: opcion };
        return (
          <MenuItem key={v} value={v}>
            {etiqueta}
          </MenuItem>
        );
      })}
    </Campo>
  );
}
