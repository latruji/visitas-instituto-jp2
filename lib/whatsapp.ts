export function limpiarNumero(numero: string): string {
  return numero.replace(/[^\d]/g, "");
}

export function armarLinkWhatsapp(numero: string, mensaje: string): string {
  const limpio = limpiarNumero(numero);
  const base = limpio ? `https://wa.me/${limpio}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(mensaje)}`;
}

export function mensajeIngreso(params: {
  numeroRegistro: string;
  fechaHora: string;
  nombre: string;
  dependencia: string;
  observaciones: string;
  registradoPor: string;
}): string {
  const { numeroRegistro, fechaHora, nombre, dependencia, observaciones, registradoPor } =
    params;
  return [
    `🏫 *Registro de visita* Nº ${numeroRegistro}`,
    `📅 ${fechaHora}`,
    `👤 Visitante: ${nombre}`,
    `🏢 Dependencia: ${dependencia}`,
    `📝 Observaciones: ${observaciones ? observaciones : "Sin observaciones"}`,
    `✅ Registrado por: ${registradoPor}`,
  ].join("\n");
}

export function mensajeSalida(params: {
  numeroRegistro: string;
  fechaHoraSalida: string;
  nombre: string;
  dependencia: string;
  registradoPor: string;
}): string {
  const { numeroRegistro, fechaHoraSalida, nombre, dependencia, registradoPor } = params;
  return [
    `🏫 *Salida registrada* Nº ${numeroRegistro}`,
    `📅 ${fechaHoraSalida}`,
    `👤 Visitante: ${nombre}`,
    `🏢 Dependencia: ${dependencia}`,
    `✅ Registrado por: ${registradoPor}`,
  ].join("\n");
}