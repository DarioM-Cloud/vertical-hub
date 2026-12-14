import { describe, expect, it } from 'vitest';
import { limiteRetencionAuditoria, MESES_RETENCION_AUDITORIA } from '@/lib/auditoria';
import { isSameOrigin } from '@/lib/same-origin';
import { usuario } from '@/lib/schemas';

const peticion = (cabeceras) => new Request('https://vertical-hub.test/api/session', { method: 'POST', headers: cabeceras });

describe('isSameOrigin', () => {
  it('accepts an Origin that matches the host', () => {
    expect(isSameOrigin(peticion({ origin: 'https://vertical-hub.test', host: 'vertical-hub.test' }))).toBe(true);
  });

  it('ignores a forged x-forwarded-host', () => {
    expect(isSameOrigin(peticion({
      origin: 'https://atacante.test', host: 'vertical-hub.test', 'x-forwarded-host': 'atacante.test',
    }))).toBe(false);
  });

  it('denies a missing or broken Origin', () => {
    expect(isSameOrigin(peticion({ host: 'vertical-hub.test' }))).toBe(false);
    expect(isSameOrigin(peticion({ origin: 'no es una url', host: 'vertical-hub.test' }))).toBe(false);
  });
});

describe('audit log retention', () => {
  it('is the 12 months the privacy policy states', () => {
    expect(MESES_RETENCION_AUDITORIA).toBe(12);
    expect(limiteRetencionAuditoria(new Date('2026-12-14T10:00:00Z')).toISOString()).toBe('2025-12-14T10:00:00.000Z');
  });
});

describe('profile photo', () => {
  const base = { nombre: 'Ana', creadoEn: new Date() };

  it('accepts https, or no photo', () => {
    expect(usuario.safeParse({ ...base, fotoPerfil: 'https://example.com/a.jpg' }).success).toBe(true);
    expect(usuario.safeParse(base).success).toBe(true);
  });

  it('denies any other scheme', () => {
    expect(usuario.safeParse({ ...base, fotoPerfil: 'http://example.com/a.jpg' }).success).toBe(false);
    expect(usuario.safeParse({ ...base, fotoPerfil: 'javascript:alert(1)' }).success).toBe(false);
  });
});
