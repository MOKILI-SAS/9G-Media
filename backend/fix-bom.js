import fs from 'fs';
let schema = fs.readFileSync('prisma/schema.prisma', 'utf8');
schema = schema.replace(/^\uFEFF/, '');
fs.writeFileSync('prisma/schema.prisma', schema, 'utf8');
