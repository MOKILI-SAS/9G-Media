const fs = require('fs');
const path = require('path');

const file = path.join(process.cwd(), 'src/pages/CmsDashboardPage.tsx');
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('import { loginAdmin')) {
  content = content.replace(
    "import { listNews, type CatalogNews } from '../shared/lib/staticCatalog'",
    "import { type CatalogNews } from '../shared/lib/staticCatalog'\nimport { loginAdmin, adminCreateNews, adminUpdateNews, adminDeleteNews, fetchNews } from '../shared/lib/api'"
  );
}

const oldLogin = /const handleAdminLogin = \(e: React\.FormEvent\) => \{[\s\S]*?showToast\('Bienvenue sur l’Espace Rédaction 9G MÉDIA\.'\)\s*\} else \{[\s\S]*?\}\s*\}/;
content = content.replace(oldLogin, "const handleAdminLogin = async (e: React.FormEvent) => {\n    e.preventDefault()\n    setLoginError('')\n    try {\n      const token = await loginAdmin(adminEmail.trim().toLowerCase(), adminPassword.trim())\n      localStorage.setItem('9g_cms_auth', token)\n      setIsAdminAuth(true)\n      showToast('Bienvenue sur l’Espace Rédaction 9G MÉDIA.')\n    } catch {\n      setLoginError('Identifiant ou mot de passe incorrect. Veuillez vérifier vos accès.')\n    }\n  }");

const oldSave = /const handleSaveArticle = \(e: React\.FormEvent\) => \{[\s\S]*?setActiveTab\(isVideoRubric \? 'emissions' : 'articles'\)\s*\}/;
content = content.replace(oldSave, "const handleSaveArticle = async (e: React.FormEvent) => {\n    e.preventDefault()\n    if (!title.trim() || !body.trim()) {\n      showToast('Le titre et le contenu sont requis.')\n      return\n    }\n    const payload = {\n      slug: slug || undefined,\n      rubric,\n      type: 'story',\n      format: 'article',\n      titleFr: title,\n      titleEn: title,\n      excerptFr: excerpt || title,\n      excerptEn: excerpt || title,\n      bodyFr: body,\n      bodyEn: body,\n      authorFr: author,\n      authorEn: author,\n      coverTone,\n      isFeatured: false,\n      isPublished,\n      publishedAt: isPublished ? new Date().toISOString() : null,\n      youtubeUrl: youtubeUrl.trim() || undefined,\n      imageUrl: imageUrl.trim() || undefined,\n    }\n    try {\n      if (editingId) {\n        await adminUpdateNews(editingId, payload)\n      } else {\n        await adminCreateNews(payload)\n      }\n      reloadArticles()\n      const isVideoRubric = ['emissions', 'tasizomo', 'plateau-jeunes', 'ntoki-ya-kongo', 'documentaire'].includes(rubric) || !!youtubeUrl.trim()\n      showToast(editingId ? (isVideoRubric ? '✓ Émission mise à jour !' : '✓ Article mis à jour !') : (isVideoRubric ? '✓ Nouvelle émission publiée !' : '✓ Nouvel article publiée !'))\n      setActiveTab(isVideoRubric ? 'emissions' : 'articles')\n    } catch (err) {\n      showToast('Erreur lors de la sauvegarde')\n    }\n  }");

const oldDelete = /const handleDeleteArticle = \(id: string\) => \{[\s\S]*?showToast\('Article supprimé\.'\)\s*\}/;
content = content.replace(oldDelete, "const handleDeleteArticle = async (id: string) => {\n    if (!window.confirm('Voulez-vous supprimer définitivement cet article ?')) return\n    try {\n      await adminDeleteNews(id)\n      reloadArticles()\n      showToast('Article supprimé.')\n    } catch {\n      showToast('Erreur lors de la suppression')\n    }\n  }");

const oldReload = /const reloadArticles = \(\) => \{[\s\S]*?setArticles\(mapped\)\s*\}/;
content = content.replace(oldReload, "const reloadArticles = async () => {\n    const newsDtos = await fetchNews()\n    const mapped: CatalogNews[] = newsDtos.map((n) => ({\n      id: n.id,\n      slug: n.slug,\n      rubric: n.rubric,\n      type: n.type,\n      format: n.format,\n      titleFr: n.title,\n      titleEn: n.i18n.en.title || n.title,\n      excerptFr: n.excerpt,\n      excerptEn: n.i18n.en.excerpt || n.excerpt,\n      bodyFr: n.body,\n      bodyEn: n.i18n.en.body || n.body,\n      authorFr: n.author,\n      authorEn: n.author,\n      coverTone: n.coverTone,\n      isFeatured: n.isFeatured,\n      isPublished: true,\n      publishedAt: n.publishedAt || new Date().toISOString().slice(0, 10),\n      youtubeUrl: n.youtubeUrl,\n      imageUrl: n.imageUrl,\n    }))\n    setArticles(mapped)\n  }");

fs.writeFileSync(file, content, 'utf8');
console.log('CMS Updated');
