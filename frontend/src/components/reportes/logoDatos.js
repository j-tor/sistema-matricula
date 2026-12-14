import logoColegioUrl from "../../assets/logo-colegio.jpg";

let promesaLogo = null;

export function obtenerLogoDatos() {
  if (!promesaLogo) {
    promesaLogo = (async () => {
      const respuesta = await fetch(logoColegioUrl);

      if (!respuesta.ok) {
        throw new Error("No se pudo cargar el logo institucional.");
      }

      const blob = await respuesta.blob();

      const base64 = await new Promise((resolve, reject) => {
        const lector = new FileReader();

        lector.onload = () => resolve(lector.result);
        lector.onerror = () => reject(new Error("No se pudo leer el logo."));

        lector.readAsDataURL(blob);
      });

      return {
        base64,
        extension: blob.type === "image/png" ? "png" : "jpeg",
      };
    })();
  }

  return promesaLogo.catch((error) => {
    promesaLogo = null;
    throw error;
  });
}
