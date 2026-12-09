/*
  script.js: lo que la web HACE.
  Está dividido en bloques numerados e independientes.
*/

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 0. Avisar al CSS de que este script funciona ("no-js" pasa a "js").
        Lo hace este archivo y no otro: si script.js no llegara a cargarse,
        el CSS no esconde nada y la web se ve completa, solo que sin animaciones. */
  document.documentElement.classList.replace('no-js', 'js');

  /* 1. Año actual en el pie de página (así no hay que cambiarlo cada enero) */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* 2. Menú del móvil: abrir y cerrar */
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('menu');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.sr-only').textContent = open ? 'Close menu' : 'Open menu';
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Al pulsar un enlace del menú, se cierra
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });

    // Se cierra al pulsar fuera de la cabecera...
    document.addEventListener('click', (event) => {
      if (nav.classList.contains('is-open') && !header.contains(event.target)) setMenu(false);
    });

    // ...o con la tecla Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    // Si la ventana se hace ancha (modo ordenador), el menú desplegable no hace falta
    window.matchMedia('(min-width: 48rem)').addEventListener('change', (event) => {
      if (event.matches) setMenu(false);
    });
  }

  /* 3. Marcar en el menú la sección que estás leyendo */
  const links = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const sections = links.map((link) => document.querySelector(link.getAttribute('href')));

  function updateActiveLink() {
    // La sección activa es la última cuyo principio ya ha pasado del 40 % de la pantalla
    const line = window.innerHeight * 0.4;
    let active = -1;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= line) active = i;
    });

    // Al llegar al final de la página, se marca la última sección (Contact)
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) active = sections.length - 1;

    links.forEach((link, i) => {
      const isActive = i === active;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  updateActiveLink();
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  window.addEventListener('resize', updateActiveLink);

  /* 4. Animaciones al hacer scroll: cada elemento con data-reveal aparece al entrar en pantalla */
  const revealItems = document.querySelectorAll('[data-reveal]');

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    // Solo ahora, con todo listo para mostrarlos, se esconden los elementos (clase "reveal")
    document.documentElement.classList.add('reveal');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target); // solo una vez
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* 5. Reflejo de luz que sigue al ratón dentro de las tarjetas de cristal */
  if (window.matchMedia('(hover: hover)').matches && !prefersReducedMotion) {
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }

  /* 6. Botón "Copy address" */
  const copyButton = document.querySelector('.copy-button');
  const copyStatus = document.getElementById('copy-status');
  let statusTimer;

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Plan B para navegadores que no permiten el portapapeles moderno
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      area.remove();
      return ok;
    }
  }

  if (copyButton && copyStatus) {
    copyButton.addEventListener('click', async () => {
      const ok = await copyText(copyButton.dataset.copy);
      copyStatus.textContent = ok
        ? 'Address copied.'
        : 'Couldn’t copy. Select the address and copy it manually.';
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => {
        copyStatus.textContent = '';
      }, 4000);
    });
  }
})();
