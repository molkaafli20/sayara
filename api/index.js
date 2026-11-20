/**
 * API REST pour le site déployé sur Vercel (même routes que le serveur JSON) :
 *   GET/POST /api/voitures, GET/PUT/PATCH/DELETE /api/voitures/:id
 *   (idem pour /api/demandesEssai et /api/admins)
 *
 * En local, on utilise le vrai serveur JSON : « npm run server ».
 * Sur Vercel, les données partent de db.json et les modifications restent en mémoire
 * tant que le serveur reste actif (elles sont réinitialisées au redémarrage).
 */
const fs = require('fs');
const path = require('path');

let db = null;

function getDb() {
  if (!db) db = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'db.json'), 'utf8'));
  return db;
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body || '{}');
  } catch {
    return {};
  }
}

module.exports = (req, res) => {
  const data = getDb();
  const [name, id] = String(req.query.path || '')
    .split('/')
    .filter(Boolean);
  const collection = data[name];
  if (!Array.isArray(collection)) {
    return res.status(404).json({ error: `Collection « ${name} » introuvable` });
  }
  const index = id ? collection.findIndex((item) => String(item.id) === id) : -1;
  if (id && index === -1) return res.status(404).json({ error: 'Élément introuvable' });

  switch (req.method) {
    case 'GET':
      return res.status(200).json(id ? collection[index] : collection);
    case 'POST': {
      const body = readBody(req);
      const item = { ...body, id: body.id || Math.random().toString(36).slice(2, 10) };
      collection.push(item);
      return res.status(201).json(item);
    }
    case 'PUT':
    case 'PATCH': {
      if (!id) return res.status(400).json({ error: 'Identifiant manquant' });
      const body = readBody(req);
      const item = req.method === 'PUT' ? { ...body, id } : { ...collection[index], ...body, id };
      collection[index] = item;
      return res.status(200).json(item);
    }
    case 'DELETE': {
      if (!id) return res.status(400).json({ error: 'Identifiant manquant' });
      const [removed] = collection.splice(index, 1);
      return res.status(200).json(removed);
    }
    default:
      return res.status(405).json({ error: 'Méthode non autorisée' });
  }
};
