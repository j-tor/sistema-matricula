import { obtenerLogoDatos } from "./logoDatos";
export const INSTITUTO =
  "Centro de Educación Media Gubernamental Técnico «Dr. Jorge Fidel Durón»";

export async function generarExcel(titulo, columnas, filas, detalle = "") {
  const { default: ExcelJS } = await import("exceljs");
  const libro = new ExcelJS.Workbook();
  libro.creator = "Sistema de Matrícula Estudiantil";
  libro.created = new Date();

  const nombreHoja = titulo.toLowerCase().includes("encargado")
    ? "Encargados"
    : "Estudiantes";

  const hoja = libro.addWorksheet(nombreHoja, {
    views: [
      {
        state: "frozen",
        ySplit: 7,
        showGridLines: false,
      },
    ],
    pageSetup: {
      paperSize: 1,
      orientation: "landscape",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      horizontalCentered: true,
      margins: {
        left: 0.25,
        right: 0.25,
        top: 0.4,
        bottom: 0.4,
        header: 0.15,
        footer: 0.2,
      },
    },
  });

  const azul = "FF0D4F8B";
  const azulOscuro = "FF173856";
  const grisBorde = "FFCBD8E5";
  const fondoAlterno = "FFF1F6FA";

  const borde = {
    top: { style: "thin", color: { argb: grisBorde } },
    bottom: { style: "thin", color: { argb: grisBorde } },
    left: { style: "thin", color: { argb: grisBorde } },
    right: { style: "thin", color: { argb: grisBorde } },
  };

  const anchos = {
    "N.º": 9,
    "Nombre completo": 34,
    Identidad: 23,
    "Curso-Sección": 21,
    Edad: 11,
    Estado: 16,
    Parentesco: 19,
    Teléfono: 19,
    Procedencia: 36,
    "Estudiante(s) vinculado(s)": 43,
  };

  const centradas = new Set([
    "N.º",
    "Identidad",
    "Curso-Sección",
    "Edad",
    "Estado",
    "Parentesco",
    "Teléfono",
  ]);

  const comoTexto = new Set(["N.º", "Identidad", "Teléfono"]);

  hoja.getColumn(1).width = 10;
  columnas.forEach((nombre, indice) => {
    hoja.getColumn(indice + 2).width = anchos[nombre] ?? 26;
  });

  for (let numero = 1; numero <= 6; numero += 1) {
    hoja.addRow([]);
  }

  const alturas = [46, 21, 30, 25, 8, 11];
  alturas.forEach((alto, indice) => {
    hoja.getRow(indice + 1).height = alto;
  });

  const hacerLinea = (numero, contenido, fuente) => {
  const columnaInicio = nombreHoja === "Encargados" ? 2 : 3;

  hoja.mergeCells(
    numero,
    columnaInicio,
    numero,
    columnas.length + 1,
  );

  const celda = hoja.getCell(numero, columnaInicio);
    celda.value = contenido;
    celda.font = {
      name: "Aptos",
      ...fuente,
    };

    celda.alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true,
    };
  };

  hacerLinea(
    1,
    "CENTRO DE EDUCACIÓN MEDIA GUBERNAMENTAL TÉCNICO\n«DR. JORGE FIDEL DURÓN»",
    {
      bold: true,
      size: 11,
      color: { argb: azulOscuro },
    },
  );

  hacerLinea(2, "SAN FRANCISCO DE YOJOA · CORTÉS, HONDURAS", {
    size: 9,
    color: { argb: azul },
  });

  hacerLinea(3, titulo, {
    bold: true,
    size: 17,
    color: { argb: azul },
  });

  hacerLinea(4, detalle || "Listado general", {
    size: 11,
    color: { argb: azulOscuro },
  });

  const { base64, extension } = await obtenerLogoDatos();
  const idLogo = libro.addImage({
    base64,
    extension,
  });

  hoja.addImage(idLogo, {
    tl: { col: 1.9, row: 0.4 },
    ext: { width: 88, height: 88 },
  });

  const filaEncabezado = hoja.addRow(['', ...columnas]);
  filaEncabezado.height = 31;

  filaEncabezado.eachCell((celda, numeroColumna) => {
    if (numeroColumna === 1) return;
    celda.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: azul },
    };

    celda.font = {
      name: "Aptos",
      size: 10,
      bold: true,
      color: { argb: "FFFFFFFF" },
    };

    celda.alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true,
    };

    celda.border = borde;
  });

  filas.forEach((datos, indiceFila) => {
    const fila = hoja.addRow(['', ...datos]);

    const maxLineas = datos.reduce((maximo, valor, indiceColumna) => {
      const ancho = hoja.getColumn(indiceColumna + 2).width;
      const lineas = String(valor ?? "")
        .split("\n")
        .reduce(
          (suma, parte) =>
            suma +
            Math.max(1, Math.ceil(parte.length / Math.max(8, ancho - 5))),
          0,
        );

      return Math.max(maximo, lineas);
    }, 1);

    fila.height = Math.min(140, Math.max(25, maxLineas * 16));

    datos.forEach((_valor, indiceColumna) => {
      const celda = fila.getCell(indiceColumna + 2);
      const nombre = columnas[indiceColumna];

      celda.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: {
          argb: indiceFila % 2 === 0 ? "FFFFFFFF" : fondoAlterno,
        },
      };

      celda.font = {
        name: "Aptos",
        size: 10,
        color: { argb: azulOscuro },
      };

      celda.alignment = {
        horizontal: centradas.has(nombre) ? "center" : "left",
        vertical: "middle",
        wrapText: true,
        indent: centradas.has(nombre) ? 0 : 1,
      };

      celda.border = borde;

      if (comoTexto.has(nombre)) {
        celda.numFmt = "@";
      }
    });
  });

  const filaTotal = hoja.addRow([]);
  filaTotal.height = 30;

  hoja.mergeCells(
    filaTotal.number,
    2,
    filaTotal.number,
    columnas.length,
  );

  filaTotal.getCell(2).value = 'TOTAL DE REGISTROS';
  filaTotal.getCell(columnas.length + 1).value = filas.length;

  for (let col = 2; col <= columnas.length + 1; col += 1) {
    const celda = filaTotal.getCell(col);

    celda.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFE4EFF8" },
    };

    celda.font = {
      name: "Aptos",
      bold: true,
      size: 11,
      color: { argb: azul },
    };

    celda.alignment = {
      vertical: "middle",
      horizontal: col === columnas.length + 1 ? 'center' : 'left',
      indent: col === columnas.length + 1 ? 0 : 1,
    };

    celda.border = borde;
  }

  hoja.pageSetup.printTitlesRow = `${filaEncabezado.number}:${filaEncabezado.number}`;
  hoja.pageSetup.printArea = `A1:${hoja.getColumn(columnas.length + 1).letter}${filaTotal.number}`;
  hoja.headerFooter.oddFooter = "&CPágina &P de &N";
  const archivo = await libro.xlsx.writeBuffer();

  return new Blob([archivo], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}


export async function generarPdf(titulo, columnas, filas, detalle = "") {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "letter",
  });

  const margen = 12;
  const anchoPagina = doc.internal.pageSize.getWidth();
  const altoPagina = doc.internal.pageSize.getHeight();
  const anchoTabla = anchoPagina - margen * 2;
  const centro = anchoPagina / 2;

  const { base64, extension } = await obtenerLogoDatos();
  const formatoLogo = extension === "png" ? "PNG" : "JPEG";
  const propiedadesLogo = doc.getImageProperties(base64);
  const factor = Math.min(
    26 / propiedadesLogo.width,
    26 / propiedadesLogo.height,
  );
  const anchoLogo = propiedadesLogo.width * factor;
  const altoLogo = propiedadesLogo.height * factor;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  const lineasDetalle = doc.splitTextToSize(
    detalle || "Listado general",
    anchoTabla - 55,
  );

  const yDetalle = 41;
  const inicioTabla = yDetalle + lineasDetalle.length * 4.5 + 7;
  const fecha = new Intl.DateTimeFormat("es-HN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Tegucigalpa",
  }).format(new Date());

  const anchosBase = {
    "N.º": 14,
    "Nombre completo": 68,
    Identidad: 46,
    "Curso-Sección": 41,
    Edad: 16,
    Estado: 30,
    Parentesco: 28,
    Teléfono: 29,
    Procedencia: 65,
    "Estudiante(s) vinculado(s)": 68,
  };

  const pesos = columnas.map(
    (nombre) => anchosBase[nombre] ?? 40,
  );

  const totalPesos = pesos.reduce(
    (total, valor) => total + valor,
    0,
  );

  const columnStyles = Object.fromEntries(
    pesos.map((peso, indice) => [
      indice,
      {
        cellWidth: (peso / totalPesos) * anchoTabla,
      },
    ]),
  );

  const columnasCentradas = new Set([
    "N.º",
    "Identidad",
    "Curso-Sección",
    "Edad",
    "Estado",
    "Parentesco",
    "Teléfono",
  ]);

  const dibujarEncabezado = () => {
    doc.addImage(
      base64,
      formatoLogo,
      margen + 5,
      10 + (26 - altoLogo) / 2,
      anchoLogo,
      altoLogo,
    );

    doc.setTextColor(23, 56, 86);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);

    doc.text(
      "CENTRO DE EDUCACIÓN MEDIA GUBERNAMENTAL TÉCNICO",
      centro,
      14,
      { align: "center" },
    );

    doc.text(
      "«DR. JORGE FIDEL DURÓN»",
      centro,
      19,
      { align: "center" },
    );

    doc.setTextColor(13, 79, 139);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      "SAN FRANCISCO DE YOJOA · CORTÉS, HONDURAS",
      centro,
      25,
      { align: "center" },
    );
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(titulo, centro, 34, {
      align: "center",
    });
    doc.setTextColor(23, 56, 86);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(lineasDetalle, centro, yDetalle, {
      align: "center",
      lineHeightFactor: 1.3,
    });

    doc.setDrawColor(203, 216, 229);
    doc.setLineWidth(0.2);
    doc.line(
      margen,
      inicioTabla - 3.5,
      anchoPagina - margen,
      inicioTabla - 3.5,
    );
  };

  autoTable(doc, {
    head: [columnas],

    body: filas.map((fila) =>
      fila.map((valor) => String(valor ?? "")),
    ),

    foot: [
      [
        {
          content: `TOTAL DE REGISTROS: ${filas.length}`,
          colSpan: columnas.length,
        },
      ],
    ],

    showHead: "everyPage",
    showFoot: "lastPage",
    startY: inicioTabla,

    margin: {
      top: inicioTabla,
      right: margen,
      bottom: 20,
      left: margen,
    },

    tableWidth: anchoTabla,
    rowPageBreak: "avoid",

    styles: {
      font: "helvetica",
      fontSize: 9,
      textColor: [23, 56, 86],
      overflow: "linebreak",
      valign: "middle",
      cellPadding: 2.5,
      lineColor: [203, 216, 229],
      lineWidth: 0.15,
    },

    headStyles: {
      fillColor: [13, 79, 139],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
      minCellHeight: 9,
    },

    alternateRowStyles: {
      fillColor: [241, 246, 250],
    },

    footStyles: {
      fillColor: [228, 239, 248],
      textColor: [13, 79, 139],
      fontStyle: "bold",
      halign: "left",
      minCellHeight: 9,
    },

    columnStyles,

    didParseCell: ({ section, column, cell }) => {
      if (section === "head") {
        cell.styles.halign = "center";
      } else if (section === "body") {
        cell.styles.halign = columnasCentradas.has(
          columnas[column.index],
        )
          ? "center"
          : "left";
      }
    },

    didDrawPage: dibujarEncabezado,
  });

  const totalPaginas = doc.getNumberOfPages();

  for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
    doc.setPage(pagina);

    doc.setDrawColor(203, 216, 229);
    doc.setLineWidth(0.2);
    doc.line(
      margen,
      altoPagina - 15,
      anchoPagina - margen,
      altoPagina - 15,
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(83, 107, 128);

    doc.text(
      `Fecha: ${fecha}`,
      margen,
      altoPagina - 9,
    );

    doc.text(
      `Página ${pagina} de ${totalPaginas}`,
      centro,
      altoPagina - 9,
      { align: "center" },
    );
  }

  return doc.output("blob");
}
