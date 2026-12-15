// ===== MODO DEMONSTRAÇÃO: banco simulado no próprio navegador =====
const SEED = __SEED__;
const DEMO_GID = "__GID__";
SEED["groups/"+DEMO_GID].lastAutoBackupAt = Date.now() - 2*86400000;
const STORE_KEY = 'tenis.demo.store.v4';
let store;
try { const raw = localStorage.getItem(STORE_KEY); store = new Map(Object.entries(raw ? JSON.parse(raw) : SEED)); } catch { store = new Map(Object.entries(SEED)); }
try { if (!localStorage.getItem(STORE_KEY)) { localStorage.setItem('tenis.current', JSON.stringify(DEMO_GID)); localStorage.setItem('tenis.groups', JSON.stringify([{gid: DEMO_GID, name: 'Galera de quinta (demo)'}])); localStorage.setItem('tenis.me.' + DEMO_GID, JSON.stringify('p1')); } } catch {}
const persist = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(Object.fromEntries(store))); } catch {} };
const listeners = [];
const key = p => p.join('/');
const clone = v => JSON.parse(JSON.stringify(v));
const initializeApp = c => ({ c });
const persistentLocalCache = () => ({}), persistentMultipleTabManager = () => ({}), initializeFirestore = () => ({}), getFirestore = () => ({});
const doc = (db, ...p) => ({ type: 'doc', path: p, id: p[p.length - 1] });
const collection = (db, ...p) => ({ type: 'col', path: p });
const snapDoc = r => { const v = store.get(key(r.path)); return { exists: () => !!v, data: () => v && clone(v), id: r.id }; };
const notify = () => { persist(); setTimeout(() => listeners.forEach(l => l()), 0); };
function onSnapshot(ref, cb) {
  const f = ref.type === 'doc' ? () => cb(snapDoc(ref)) : () => {
    const pre = key(ref.path) + '/';
    const docs = [...store.entries()].filter(([k]) => k.startsWith(pre) && !k.slice(pre.length).includes('/')).map(([k, v]) => ({ id: k.slice(pre.length), data: () => clone(v) }));
    cb({ forEach: fn => docs.forEach(fn) });
  };
  listeners.push(f); setTimeout(f, 0);
  return () => { const i = listeners.indexOf(f); if (i >= 0) listeners.splice(i, 1); };
}
const getDoc = async r => snapDoc(r);
const orderBy = (f, dir = 'asc') => ({ k: 'order', f, dir }), limit = n => ({ k: 'limit', n });
const query = (ref, ...cons) => ({ ...ref, cons });
async function getDocs(q) {
  const pre = key(q.path) + '/';
  let docs = [...store.entries()].filter(([k]) => k.startsWith(pre) && !k.slice(pre.length).includes('/')).map(([k, v]) => ({ id: k.slice(pre.length), v }));
  (q.cons || []).forEach(c => {
    if (c.k === 'order') docs.sort((a, b) => ((a.v[c.f] > b.v[c.f]) - (a.v[c.f] < b.v[c.f])) * (c.dir === 'desc' ? -1 : 1));
    if (c.k === 'limit') docs = docs.slice(0, c.n);
  });
  docs = docs.map(({ id, v }) => ({ id, data: () => clone(v) }));
  return { docs, size: docs.length, forEach: fn => docs.forEach(fn) };
}
function setPath(o, k, v) { const ps = k.split('.'); let t = o; ps.slice(0, -1).forEach(p => t = t[p] ||= {}); t[ps.at(-1)] = v; }
// Como o Firestore de verdade: lista dentro de lista é recusada na hora.
function noNested(v, inArr) { if (Array.isArray(v)) { if (inArr) throw Object.assign(new Error('Nested arrays are not supported'), { code: 'invalid-argument' }); v.forEach(x => noNested(x, true)); } else if (v && typeof v === 'object') Object.values(v).forEach(x => noNested(x, false)); }
async function setDoc(r, d, opt) { noNested(d); const k = key(r.path); const cur = opt?.merge ? (store.get(k) || {}) : {}; store.set(k, { ...cur, ...clone(d) }); notify(); }
async function updateDoc(r, d) { const cur = store.get(key(r.path)); if (!cur) throw new Error('no doc'); Object.entries(d).forEach(([k, v]) => setPath(cur, k, clone(v))); notify(); }
async function deleteDoc(r) { store.delete(key(r.path)); notify(); }
function writeBatch() { const ops = []; return { set: (r, d, o) => { noNested(d); ops.push(() => setDoc(r, d, o)); }, update: (r, d) => ops.push(() => updateDoc(r, d)), delete: r => ops.push(() => deleteDoc(r)), commit: async () => { for (const o of ops) await o(); } }; }
window.confirm = () => true;
window.resetDemo = () => { try { Object.keys(localStorage).filter(k => k.startsWith('tenis.')).forEach(k => localStorage.removeItem(k)); } catch {} location.reload(); };
// ==================================================================
