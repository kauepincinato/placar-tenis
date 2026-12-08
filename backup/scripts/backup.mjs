// Backup semanal do Placar do Tênis: exporta todos os grupos do Firestore para backups/
import admin from 'firebase-admin';
import fs from 'node:fs';

const COLS = ['players', 'matches', 'days', 'votes', 'isoladas', 'compras', 'gastos', 'log'];

const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
if (!sa.project_id) { console.error('Secret FIREBASE_SERVICE_ACCOUNT ausente ou inválido'); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(sa) });
const db = admin.firestore();

const now = new Date();
const out = { app: 'placar-tenis', version: 1, kind: 'auto', exportedAt: now.toISOString(), groups: {} };

const groups = await db.collection('groups').get();
for (const g of groups.docs) {
  const entry = { gid: g.id, group: g.data() };
  for (const c of COLS) {
    const snap = await g.ref.collection(c).get();
    entry[c] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  }
  out.groups[g.id] = entry;
}

fs.mkdirSync('backups', { recursive: true });
const json = JSON.stringify(out, null, 1);
const day = now.toISOString().slice(0, 10);
fs.writeFileSync(`backups/backup-${day}.json`, json);
fs.writeFileSync('backups/latest.json', json);

for (const g of groups.docs) await g.ref.update({ lastAutoBackupAt: now.getTime() });
console.log(`Backup ok: ${groups.size} grupo(s) -> backups/backup-${day}.json`);
