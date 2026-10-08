const fs = require('fs');
const path = require('path');

function fixFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/dǸj ǸtǸ envoyǸe/g, 'déjà été envoyée');
  content = content.replace(/Une demande pour ce service a.*?au cours des derni.*?res 24/s, 'Une demande pour ce service a déjà été envoyée avec cet e-mail au cours des dernières 24');
  content = content.replace(/TǸlǸphone/g, 'Téléphone');
  content = content.replace(/Acc.*?s non autoris.*?/g, 'Accès non autorisé');
  content = content.replace(/Site 9G M.*DIA.*mǸdia panafricain, Kinshasa.*diaspora/, 'Site 9G MEDIA - média panafricain, Kinshasa - diaspora');
  fs.writeFileSync(filePath, content, 'utf8');
}

const files = [
  'backend/src/infra/jsonStore.ts',
  'backend/src/infra/prismaStore.ts',
  'backend/src/lib/schemas.ts',
  'backend/src/infra/errors.ts',
  'backend/package.json'
];

files.forEach(f => fixFile(path.join(process.cwd(), f)));
console.log('UTF-8 fixes applied.');
