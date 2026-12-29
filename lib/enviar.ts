export type Consulta = { nombre: string; email: string; telefono: string; motivo: string; rubro: string; mensaje: string };

/** Demostración: todavía no envía nada. Conectar acá el servicio de correo o la API. */
export async function enviarConsulta(_: Consulta): Promise<void> {
  await new Promise((ok) => setTimeout(ok, 500));
}
