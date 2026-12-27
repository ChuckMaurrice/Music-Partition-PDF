/**
 * Sert les partitions d'un dossier Google Drive à l'appli « Mes partitions ».
 * Lecture seule sur Drive. Toute demande sans la bonne clé est refusée.
 */
const MINUTES = 30;

/**
 * À exécuter une fois : crée la clé, l'affiche dans le journal et permet
 * de choisir le dossier depuis l'appli pendant 30 minutes.
 * À relancer pour changer de dossier plus tard : la clé reste la même.
 */
function installer() {
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('cle')) p.setProperty('cle', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  p.setProperty('choix', String(Date.now() + MINUTES * 60000));
  console.log('Drive accessible : ' + DriveApp.getRootFolder().getName());
  console.log('Clé : ' + p.getProperty('cle'));
}

function doPost(e) {
  let r;
  try { r = repondre_(JSON.parse(e.postData.contents)); }
  catch (err) { console.error(err); r = { erreur: 'interne' }; }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

function repondre_(q) {
  const p = PropertiesService.getScriptProperties(), cle = p.getProperty('cle');
  if (!cle || q.cle !== cle) return { erreur: 'cle' };
  if (q.action === 'dossiers' || q.action === 'choisir') {
    // Hors de ce délai, la clé n'ouvre que le dossier déjà choisi.
    if (Date.now() > Number(p.getProperty('choix') || 0)) return { erreur: 'verrou' };
    if (q.action === 'dossiers') return { dossiers: sousDossiers_(q.id) };
    const d = DriveApp.getFolderById(String(q.id));
    if (d.getId() === DriveApp.getRootFolder().getId()) return { erreur: 'racine' };
    p.setProperty('dossier', d.getId());
    p.deleteProperty('choix');
    return { nom: d.getName() };
  }
  const dossier = p.getProperty('dossier');
  if (q.action === 'morceaux') {
    if (!dossier) return { erreur: 'dossier' };
    const out = [], racine = DriveApp.getFolderById(dossier);
    parcourir_(racine, '', out);
    return { morceaux: out, nom: racine.getName() };
  }
  if (q.action === 'pdf') {
    const f = DriveApp.getFileById(String(q.id));
    if (f.getMimeType() !== 'application/pdf' || !dossier || !dedans_(f, dossier, 0)) return { erreur: 'interdit' };
    return { pdf: Utilities.base64Encode(f.getBlob().getBytes()) };
  }
  if (q.action === 'listes') {
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      (q.changes || []).forEach(function (l) {
        const k = 'liste:' + String(l.id).slice(0, 60);
        if (l.del) return p.deleteProperty(k);
        p.setProperty(k, JSON.stringify({ name: String(l.name), at: Number(l.at) || 0, items: l.items }));
      });
      const all = p.getProperties();
      return { listes: Object.keys(all).filter(function (k) { return k.indexOf('liste:') === 0; })
        .map(function (k) { return Object.assign({ id: k.slice(6) }, JSON.parse(all[k])); }) };
    } finally { lock.releaseLock(); }
  }
  return { erreur: 'action' };
}

function sousDossiers_(id) {
  const ds = id === 'partages' ? DriveApp.searchFolders('sharedWithMe = true')
    : (id ? DriveApp.getFolderById(String(id)) : DriveApp.getRootFolder()).getFolders();
  const out = [];
  while (ds.hasNext() && out.length < 500) { const d = ds.next(); out.push({ id: d.getId(), nom: d.getName() }); }
  return out.sort(function (a, b) { return a.nom.localeCompare(b.nom); });
}

function parcourir_(dossier, nom, out) {
  const fs = dossier.getFilesByType('application/pdf');
  while (fs.hasNext()) {
    const f = fs.next();
    out.push({ id: f.getId(), title: f.getName(), m: f.getLastUpdated().toISOString(), dir: nom });
  }
  const ds = dossier.getFolders();
  while (ds.hasNext()) { const d = ds.next(); parcourir_(d, d.getName(), out); }
}

/** Vrai si le fichier est dans le dossier des partitions ou un sous-dossier. */
function dedans_(x, dossier, n) {
  if (n > 10) return false;
  const ps = x.getParents();
  while (ps.hasNext()) { const d = ps.next(); if (d.getId() === dossier || dedans_(d, dossier, n + 1)) return true; }
  return false;
}
