import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ERROR_GENERICO, textoErrorRol } from '@/lib/mensajesRoles';

// Error codes the role actions can return, read from the source so a new code fails here.
const codigos = [...new Set(
  [...readFileSync('lib/actions/roles.js', 'utf8').matchAll(/error: '([a-z_]+)'/g)].map(m => m[1]),
)];

describe('textoErrorRol', () => {
  it('finds the codes in lib/actions/roles.js', () => {
    expect(codigos.length).toBeGreaterThanOrEqual(6);
  });

  it.each(codigos)('has its own message for %s', (codigo) => {
    expect(textoErrorRol(codigo)).not.toBe(ERROR_GENERICO);
  });

  it('falls back to the generic message for an unknown code', () => {
    expect(textoErrorRol('algo_nuevo')).toBe(ERROR_GENERICO);
    expect(textoErrorRol(undefined)).toBe(ERROR_GENERICO);
  });
});
