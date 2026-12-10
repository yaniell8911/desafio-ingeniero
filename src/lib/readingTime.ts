export const calcularTiempoLectura = (mensaje: string) =>
  Math.max(5000, Math.min(10000, 3000 + mensaje.trim().length * 30));
