(() => {
  'use strict';
  window.__scalesJournal = true;

  const postsUrl = 'posts.json?v=1';
  const escapeHtml = value => String(value).replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);

  function renderPostCard(post) {
    const link = document.createElement('a');
    link.className = 'article-card';
    link.href = `journal/${encodeURIComponent(post.id)}.html`;
    link.innerHTML = `<div class="article-meta"><span class="card-tag">${escapeHtml(post.tag)}</span><span class="article-date">${escapeHtml(post.date)}</span></div><h2 class="article-title">${escapeHtml(post.title)}</h2><p class="article-excerpt">${escapeHtml(post.excerpt)}</p><span class="card-link">Read article <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7H11M11 7L8 4M11 7L8 10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
    return link;
  }

  function renderIndex(posts) {
    const grid = document.querySelector('#blog-grid-container');
    const buttons = [...document.querySelectorAll('.filter-btn')];
    if (!grid) return;

    const render = category => {
      const visible = category === 'All' ? posts : posts.filter(post => post.tag === category);
      grid.replaceChildren(...visible.map(renderPostCard));
      if (!visible.length) grid.innerHTML = '<p class="loader">No updates are published in this topic yet. Explore another area of the journal.</p>';
    };

    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.classList.contains('active')));
      button.addEventListener('click', () => {
        buttons.forEach(item => {
          const active = item === button;
          item.classList.toggle('active', active);
          item.setAttribute('aria-pressed', String(active));
        });
        render(button.dataset.filter);
      });
    });
    render('All');
  }

  fetch(postsUrl)
    .then(response => {
      if (!response.ok) throw new Error('Unable to load journal posts');
      return response.json();
    })
    .then(renderIndex)
    .catch(() => {
      const target = document.querySelector('#blog-grid-container');
      if (target) target.innerHTML = '<p class="loader">We could not load the Journal right now. Please refresh or try again shortly.</p>';
    });
})();
