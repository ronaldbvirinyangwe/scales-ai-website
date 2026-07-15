(() => {
  'use strict';
  window.__scalesShell = true;

  const primaryNav = document.querySelector('body > nav, .site-nav');
  const main = document.querySelector('main, [role="main"]') || document.querySelector('body > section');

  if (primaryNav && main) {
    const skip = document.createElement('a');
    skip.className = 'skip-link';
    skip.href = `#${main.id || 'main-content'}`;
    skip.textContent = 'Skip to content';
    if (!main.id) main.id = 'main-content';
    if (!main.hasAttribute('role')) main.setAttribute('role', 'main');
    document.body.prepend(skip);
  }

  if (primaryNav) {
    const links = primaryNav.querySelector('.nav-links');
    if (links) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'nav-toggle';
      button.setAttribute('aria-label', 'Open navigation');
      button.setAttribute('aria-expanded', 'false');
      button.innerHTML = '<span></span>';
      primaryNav.append(button);

      const close = () => {
        primaryNav.classList.remove('is-open');
        button.setAttribute('aria-expanded', 'false');
        button.setAttribute('aria-label', 'Open navigation');
      };
      button.addEventListener('click', () => {
        const open = primaryNav.classList.toggle('is-open');
        button.setAttribute('aria-expanded', String(open));
        button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      });
      links.addEventListener('click', event => {
        if (event.target.closest('a')) close();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') close();
      });
    }
  }

  if (!document.querySelector('.site-progress, .progress, .sw-progress, #read-progress')) {
    const progress = document.createElement('div');
    progress.className = 'site-progress';
    progress.setAttribute('aria-hidden', 'true');
    progress.innerHTML = '<i></i>';
    document.body.append(progress);
    const fill = progress.firstElementChild;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      fill.style.width = `${Math.min(100, Math.max(0, window.scrollY / Math.max(max, 1) * 100))}%`;
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  const form = document.querySelector('#contactForm');
  if (form) {
    const submit = form.querySelector('[type="submit"]');
    const status = document.createElement('p');
    status.className = 'form-status';
    status.setAttribute('aria-live', 'polite');
    form.append(status);

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        status.textContent = 'Check the highlighted fields and try again.';
        return;
      }
      submit.disabled = true;
      submit.textContent = 'Sending message...';
      status.textContent = 'Sending your message.';
      try {
        const response = await fetch('https://formspree.io/f/xjgzgjnw', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        if (!response.ok) throw new Error('Request failed');
        form.hidden = true;
        const success = document.querySelector('#formSuccess');
        if (success) success.style.display = 'block';
      } catch {
        submit.disabled = false;
        submit.textContent = 'Send message';
        status.textContent = 'We could not send your message. Check your connection and try again, or email hello@scalesai.online.';
      }
    });
  }
})();
