import { useState } from 'react';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

/**
 * Tabla de resultados con total y páginas.
 * - columnas: [{ id, titulo, valor o celda: (fila, posicion) => contenido }]
 * - clave: (fila) => identificador único
 * - alElegir / elegida: permiten marcar una fila
 * - total: texto del pie (por ejemplo "Total de estudiantes")
 */
export default function TablaDatos({ columnas, filas, clave, alElegir, elegida, total, vacio = 'No hay resultados.' }) {
  const [pagina, setPagina] = useState(0);
  const [porPagina, setPorPagina] = useState(5);
  // Al filtrar puede quedar menos de una página: se vuelve a la última que exista
  const paginaActual = Math.min(pagina, Math.max(0, Math.ceil(filas.length / porPagina) - 1));
  const visibles = filas.slice(paginaActual * porPagina, paginaActual * porPagina + porPagina);

  if (filas.length === 0) {
    return <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 5 }}>{vacio}</Typography>;
  }

  return (
    <>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'superficie.hundida' }}>
              {columnas.map((c) => (
                <TableCell key={c.id} sx={{ fontWeight: 700, fontSize: 12, color: 'text.secondary', py: 1.25 }}>
                  {c.titulo}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibles.map((fila, i) => (
              <TableRow
                key={clave(fila)}
                hover
                selected={elegida !== undefined && clave(fila) === elegida}
                onClick={alElegir ? () => alElegir(fila) : undefined}
                sx={{ cursor: alElegir ? 'pointer' : 'default' }}
              >
                {columnas.map((c) => (
                  <TableCell key={c.id} sx={{ fontSize: 13, py: 1.25 }}>
                    {(c.celda ?? c.valor)(fila, paginaActual * porPagina + i)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 1 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{total && `${total}: ${filas.length}`}</Typography>
        <TablePagination
          component="div"
          count={filas.length}
          page={paginaActual}
          onPageChange={(_, nueva) => setPagina(nueva)}
          rowsPerPage={porPagina}
          rowsPerPageOptions={[5, 10, 25]}
          onRowsPerPageChange={(e) => {
            setPorPagina(Number(e.target.value));
            setPagina(0);
          }}
          labelRowsPerPage="Filas por página"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          getItemAriaLabel={(tipo) => (tipo === 'next' ? 'Página siguiente' : 'Página anterior')}
        />
      </Box>
    </>
  );
}
