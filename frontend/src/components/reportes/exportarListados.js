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
  const ancho = doc.internal.pageSize.getWidth() - 2 * margen;
  doc.setFontSize(9);
  const lineasInstituto = doc.splitTextToSize(INSTITUTO, ancho);
  doc.setFontSize(10);
  const lineasDetalle = detalle ? doc.splitTextToSize(detalle, ancho) : [];
  const posicionTitulo = 13 + lineasInstituto.length * 4;
  const posicionDetalle = posicionTitulo + 6;
  const posicionTabla = posicionDetalle + lineasDetalle.length * 4 + 3;

  autoTable(doc, {
    head: [columnas],
    body: filas,
    foot: [
      [
        {
          content: `Total de registros: ${filas.length}`,
          colSpan: columnas.length,
        },
      ],
    ],
    showFoot: "lastPage",
    margin: { top: posicionTabla, right: margen, bottom: margen, left: margen },
    styles: { fontSize: 9, overflow: "linebreak" },
    headStyles: { fillColor: "#0d4f8b" },
    footStyles: { fillColor: "#edf3f8", textColor: "#10233a" },
    willDrawPage: () => {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(lineasInstituto, margen, 13);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(titulo, margen, posicionTitulo);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      if (lineasDetalle.length)
        doc.text(lineasDetalle, margen, posicionDetalle);
    },
  });
  return doc.output("blob");
}
