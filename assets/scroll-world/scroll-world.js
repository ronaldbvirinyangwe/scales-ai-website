/* Scroll World: video-first scroll scrubber with CSS fallbacks until media is available. */
function mountScrollWorld(root, config) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const scenes = config.scenes || [];
  if (!root || !scenes.length) return;

  root.className = 'sw-shell';
  root.innerHTML = '<div class="sw-progress"><i></i></div><div class="sw-stage"></div><div class="sw-route" aria-label="Journey sections"></div><div class="sw-track"></div>';
  const stage = root.querySelector('.sw-stage');
  const route = root.querySelector('.sw-route');
  const progress = root.querySelector('.sw-progress i');
  const copies = [];
  const media = [];

  scenes.forEach((scene, index) => {
    const layer = document.createElement('section');
    layer.className = 'sw-scene';
    layer.style.setProperty('--fallback', scene.fallback || '#111');
    layer.setAttribute('aria-label', scene.title);
    (scene.visual || '').split(' ').forEach(name => {
      if (name) layer.appendChild(Object.assign(document.createElement('div'), { className: 'sw-' + name }));
    });
    const clip = mobile() && scene.mobileClip ? scene.mobileClip : scene.clip;
    if (!reduce && clip) loadClip(layer, clip, index, media);
    stage.appendChild(layer);

    const copy = document.createElement('article');
    copy.className = 'sw-copy';
    copy.style.setProperty('--accent', scene.accent || '#fff');
    copy.innerHTML = '<span class="sw-count">' + String(index + 1).padStart(2, '0') + ' / ' + String(scenes.length).padStart(2, '0') + '</span>' +
      '<span class="sw-kicker">' + escapeHtml(scene.eyebrow || '') + '</span><h1>' + escapeHtml(scene.title || '') + '</h1><p>' + escapeHtml(scene.body || '') + '</p>' +
      (scene.tags ? '<ul class="sw-tags">' + scene.tags.map(tag => '<li>' + escapeHtml(tag) + '</li>').join('') + '</ul>' : '') +
      (scene.cta ? '<div class="sw-actions">' + scene.cta.map((item, i) => '<a class="sw-button' + (i ? ' sw-button--quiet' : '') + '" href="' + item[1] + '">' + escapeHtml(item[0]) + '</a>').join('') + '</div>' : '');
    stage.appendChild(copy);
    copies.push(copy);

    const dot = document.createElement('button');
    dot.type = 'button'; dot.setAttribute('aria-label', 'Go to ' + scene.eyebrow);
    dot.addEventListener('click', () => window.scrollTo({ top: root.offsetTop + index * window.innerHeight * 2.35, behavior: reduce ? 'auto' : 'smooth' }));
    route.appendChild(dot);
  });
  const hint = Object.assign(document.createElement('div'), { className: 'sw-hint', textContent: 'Scroll to explore' });
  stage.appendChild(hint);

  let active = -1;
  let scheduled = false;
  function render() {
    scheduled = false;
    const distance = Math.max(1, root.offsetHeight - innerHeight);
    const position = Math.max(0, Math.min(1, (scrollY - root.offsetTop) / distance));
    const index = Math.min(scenes.length - 1, Math.floor(position * scenes.length));
    progress.style.width = (position * 100).toFixed(2) + '%';
    if (index !== active) {
      active = index;
      [...stage.querySelectorAll('.sw-scene')].forEach((el, i) => el.classList.toggle('is-active', i === index));
      copies.forEach((el, i) => el.classList.toggle('is-active', i === index));
      [...route.children].forEach((el, i) => el.classList.toggle('is-active', i === index));
    }
    const sceneProgress = Math.min(.999, position * scenes.length - index);
    media.forEach((entry, i) => {
      const near = Math.abs(entry.scene - index) <= 1;
      if (near && !entry.requested) { entry.requested = true; entry.video.load(); }
      if (entry.scene === index && entry.loaded && entry.video.duration) {
        const time = sceneProgress * entry.video.duration;
        if (!entry.video.seeking && Math.abs(entry.video.currentTime - time) > .04) entry.video.currentTime = time;
      }
    });
  }
  function requestRender() { if (!scheduled) { scheduled = true; requestAnimationFrame(render); } }
  addEventListener('scroll', requestRender, { passive:true });
  addEventListener('resize', requestRender, { passive:true });
  requestRender();
}

function loadClip(layer, source, scene, media) {
  const video = document.createElement('video');
  video.muted = true; video.playsInline = true; video.preload = 'none'; video.loop = true;
  video.src = source;
  const entry = { video, scene, loaded:false, requested:false };
  video.addEventListener('loadedmetadata', () => { entry.loaded = true; layer.classList.add('has-video'); video.pause(); }, { once:true });
  video.addEventListener('error', () => video.remove(), { once:true });
  layer.appendChild(video);
  media.push(entry);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' })[char]);
}
