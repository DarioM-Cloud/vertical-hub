// Retention of the audit log (`auditoria`), stated in the privacy policy: 12 months per entry.
export const MESES_RETENCION_AUDITORIA = 12;

/** Entries dated before this moment are past their retention. */
export function limiteRetencionAuditoria(ahora = new Date()) {
  const limite = new Date(ahora);
  limite.setUTCMonth(limite.getUTCMonth() - MESES_RETENCION_AUDITORIA);
  return limite;
}
