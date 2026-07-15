const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const siteUrl = 'https://www.scalesai.online';
const postsPath = path.join(root, 'posts.json');
const posts = JSON.parse(fs.readFileSync(postsPath, 'utf8'));
const journalDir = path.join(root, 'journal');

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const escapeJson = value => JSON.stringify(value).replace(/<\//g, '<\\/');
const dateToIso = value => new Date(`${value} UTC`).toISOString().slice(0, 10);

function renderArticle(post) {
  const relativeRoot = '..';
  const url = `${siteUrl}/journal/${post.id}.html`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: dateToIso(post.date),
    author: { '@type': 'Organization', name: 'Scales AI', url: siteUrl },
    publisher: { '@type': 'Organization', name: 'Scales AI', url: siteUrl },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#090719">
  <meta name="description" content="${escapeHtml(post.excerpt)}">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${escapeHtml(post.title)} | Scales AI">
  <meta property="og:description" content="${escapeHtml(post.excerpt)}">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${url}">
  <meta name="twitter:card" content="summary_large_image">
  <title>${escapeHtml(post.title)} | Scales AI</title>
  <link rel="icon" type="image/svg+xml" href="${relativeRoot}/favicon.svg">
  <link rel="manifest" href="${relativeRoot}/site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Syne:wght@500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${relativeRoot}/assets/site-shell.css">
  <link rel="stylesheet" href="${relativeRoot}/assets/article-static.css">
  <script type="application/ld+json">${escapeJson(structuredData)}</script>
</head>
<body>
  <nav class="site-nav" aria-label="Primary">
    <a class="nav-logo" href="${relativeRoot}/index.html">Scales AI</a>
    <ul class="nav-links"><li><a href="${relativeRoot}/index.html">Home</a></li><li><a href="${relativeRoot}/projects.html">Products</a></li><li><a href="${relativeRoot}/about.html">Story</a></li><li><a class="active" href="${relativeRoot}/blog.html">Journal</a></li><li><a href="${relativeRoot}/documentation.html">Docs</a></li></ul>
    <a class="nav-cta" href="${relativeRoot}/contact.html">Talk to us</a>
  </nav>
  <main>
    <header class="article-hero"><div class="article-hero__inner"><a class="article-back" href="${relativeRoot}/blog.html">All updates</a><p class="article-tag">${escapeHtml(post.tag)}</p><h1 class="article-title">${escapeHtml(post.title)}</h1><div class="article-byline"><span>Scales AI Journal</span><i></i><time datetime="${dateToIso(post.date)}">${escapeHtml(post.date)}</time></div></div></header>
    <section class="article-content"><article class="article-prose">${post.content}<section class="article-cta"><p class="article-cta__label">Continue the conversation</p><h2>Build what matters with us.</h2><p>Talk to the Scales AI team about partnerships, early access, or a practical AI challenge worth solving.</p><div class="article-actions"><a href="${relativeRoot}/contact.html">Talk to us</a><a href="${relativeRoot}/blog.html">More updates</a></div></section></article></section>
  </main>
  <footer><div><div class="footer-brand">Scales AI</div><div class="footer-copy">Copyright 2026 Scales AI. Building African intelligence.</div></div><ul class="footer-links"><li><a href="${relativeRoot}/projects.html">Products</a></li><li><a href="${relativeRoot}/about.html">Story</a></li><li><a href="${relativeRoot}/contact.html">Contact</a></li></ul></footer>
  <script src="${relativeRoot}/assets/site-shell.js"></script>
</body>
</html>`;
}

fs.mkdirSync(journalDir, { recursive: true });
const normalizedPosts = posts.map(post => ({ ...post, link: `journal/${post.id}.html` }));
for (const post of normalizedPosts) fs.writeFileSync(path.join(journalDir, `${post.id}.html`), renderArticle(post));
fs.writeFileSync(postsPath, `${JSON.stringify(normalizedPosts, null, 2)}\n`);

const staticUrls = [
  ['/', 'monthly', '1.0'],
  ['/about.html', 'monthly', '0.9'],
  ['/projects.html', 'monthly', '0.8'],
  ['/blog.html', 'weekly', '0.8'],
  ['/contact.html', 'monthly', '0.7']
];
const sitemapEntries = [
  ...staticUrls.map(([url, changefreq, priority]) => `  <url>\n    <loc>${siteUrl}${url}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`),
  ...normalizedPosts.map(post => `  <url>\n    <loc>${siteUrl}/journal/${post.id}.html</loc>\n    <lastmod>${dateToIso(post.date)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`)
];
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.join('\n\n')}\n</urlset>\n`);
console.log(`Generated ${normalizedPosts.length} static Journal articles.`);
