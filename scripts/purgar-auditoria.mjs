// Deletes the audit log entries older than the retention in the privacy policy (12 months,
// lib/auditoria.js). Run by hand, never on a schedule: it deletes for good.
// It deletes only with --apply; without it, it prints how many entries would go and the oldest date.
//
//   node --env-file=.env.local scripts/purgar-auditoria.mjs           # dry run
//   node --env-file=.env.local scripts/purgar-auditoria.mjs --apply   # deletes
//
// GOOGLE_APPLICATION_CREDENTIALS: key of vertical-hub-eu.
import { readFileSync } from 'node:fs';
import { cert, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { limiteRetencionAuditoria, MESES_RETENCION_AUDITORIA } from '../lib/auditoria.js';

const PROYECTO = 'vertical-hub-eu';
const BATCH = 400;
const apply = process.argv.includes('--apply');

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!keyPath) fail('set GOOGLE_APPLICATION_CREDENTIALS.');
const key = JSON.parse(readFileSync(keyPath, 'utf8'));
if (key.project_id !== PROYECTO) fail(`the key belongs to another project, not "${PROYECTO}".`);
const db = getFirestore(initializeApp({ credential: cert(key), projectId: PROYECTO }));

const limite = limiteRetencionAuditoria();
const viejas = await db.collection('auditoria').where('fecha', '<', limite).orderBy('fecha').select('fecha').get();

console.log(`Retention: ${MESES_RETENCION_AUDITORIA} months. Entries before ${limite.toISOString()}: ${viejas.size}.`);
if (viejas.size > 0) console.log(`Oldest: ${viejas.docs[0].get('fecha').toDate().toISOString()}.`);

if (!apply) {
  console.log('Dry run: nothing deleted. Run again with --apply to delete them.');
  process.exit(0);
}

let borradas = 0;
for (let i = 0; i < viejas.docs.length; i += BATCH) {
  const batch = db.batch();
  for (const d of viejas.docs.slice(i, i + BATCH)) batch.delete(d.ref);
  await batch.commit();
  borradas += Math.min(BATCH, viejas.docs.length - i);
}
console.log(`Deleted ${borradas} entries.`);
