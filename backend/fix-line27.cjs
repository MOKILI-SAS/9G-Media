const fs = require('fs');
let content = fs.readFileSync('src/infra/prismaStore.ts', 'utf8');
content = content.replace(/await this\.prisma\.\$\$.*/, 'await this.prisma.queryRaw\SELECT 1\');
fs.writeFileSync('src/infra/prismaStore.ts', content, 'utf8');
