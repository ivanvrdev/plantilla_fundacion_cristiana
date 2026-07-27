/* ============================================================
   FUNDACION IGLESIA 213 — JavaScript
   Funcionalidades: navbar scroll, menu mobile, tabs, contadores
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ---- NAVBAR scroll effect ----
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---- HAMBURGER / mobile menu ----
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });
  // Close menu on link click
  navLinks.querySelectorAll('.nav-link, .btn-nav').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // ---- MVV TABS (Mission / Vision / Valores) ----
  initTabs('.mvv-tabs', '.mvv-tab', '.mvv-panel');

  // ---- COLLAB TABS ----
  initTabs('.collab-tabs-wrapper', '.collab-tab', '.collab-panel');

  function initTabs(wrapperSel, tabSel, panelSel) {
    document.querySelectorAll(wrapperSel).forEach(wrapper => {
      const tabs   = wrapper.querySelectorAll(tabSel);
      const panels = wrapper.closest('section')
                     ? wrapper.closest('section').querySelectorAll(panelSel)
                     : document.querySelectorAll(panelSel);
      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => {
          tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
          panels.forEach(p => p.classList.remove('active'));
          tab.classList.add('active');
          tab.setAttribute('aria-selected', 'true');
          if (panels[i]) panels[i].classList.add('active');
        });
      });
    });
  }

  // ---- DONATION AMOUNT BUTTONS ----
  document.querySelectorAll('.donation-amounts').forEach(group => {
    group.querySelectorAll('.amount-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.amount-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });
  });

  // ---- ANIMATED COUNTERS (Intersection Observer) ----
  const counters = document.querySelectorAll('.metric-number[data-target]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const suffix = target > 100 ? '+' : '';
      let start = 0;
      const duration = 1800;
      const step = target / (duration / 16);
      const update = () => {
        start = Math.min(start + step, target);
        el.textContent = Math.floor(start) + suffix;
        if (start < target) requestAnimationFrame(update);
        else el.textContent = target + suffix;
      };
      requestAnimationFrame(update);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => countObserver.observe(c));

  // ---- SCROLL REVEAL (fade-in-up on scroll) ----
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  const revealEls = document.querySelectorAll(
    '.action-card, .team-card, .program-item, .stat-card, .testimonial-card, .need-item, .doc-item, .ally-logo'
  );
  revealEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = `opacity 0.6s ${i * 0.07}s, transform 0.6s ${i * 0.07}s cubic-bezier(0.4,0,0.2,1)`;
    revealObserver.observe(el);
  });

  // Apply 'revealed' class style via JS class (avoids needing extra CSS)
  document.addEventListener('animationend', () => {}, false); // warmup
  const style = document.createElement('style');
  style.textContent = '.revealed { opacity: 1 !important; transform: none !important; }';
  document.head.appendChild(style);

  // ---- CONTACT FORM ----
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('#btn-enviar-formulario');
      const nombre  = form.nombre.value.trim();
      const email   = form.email.value.trim();
      const tipo    = form.tipo.value;
      const mensaje = form.mensaje.value.trim();

      if (!nombre || !email || !tipo || !mensaje) {
        showFormMessage(form, 'Por favor, completa todos los campos requeridos.', 'error');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormMessage(form, 'Por favor, ingresa un correo electronico valido.', 'error');
        return;
      }

      btn.textContent = 'Enviando...';
      btn.disabled = true;

      // Simulate send (replace with real backend/FormSpree/EmailJS)
      setTimeout(() => {
        showFormMessage(form, '¡Mensaje enviado con exito! Nos comunicaremos a la brevedad.', 'success');
        form.reset();
        btn.textContent = 'Enviar mensaje';
        btn.disabled = false;
      }, 1500);
    });
  }

  function showFormMessage(form, msg, type) {
    let el = form.querySelector('.form-msg');
    if (!el) {
      el = document.createElement('div');
      el.className = 'form-msg';
      el.style.cssText = 'padding:12px 16px;border-radius:8px;font-size:0.9rem;font-weight:600;margin-bottom:16px;text-align:center;';
      form.insertBefore(el, form.querySelector('#btn-enviar-formulario'));
    }
    el.textContent = msg;
    el.style.background = type === 'success' ? 'rgba(64,145,108,0.25)' : 'rgba(200,85,61,0.25)';
    el.style.color = type === 'success' ? '#52b788' : '#e07060';
    el.style.border = type === 'success' ? '1px solid rgba(64,145,108,0.4)' : '1px solid rgba(200,85,61,0.4)';
    setTimeout(() => { if (el) el.remove(); }, 5000);
  }

  // ---- SMOOTH ACTIVE NAV on scroll ----
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-link');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });
  sections.forEach(s => sectionObserver.observe(s));

  // Add active nav style
  const navStyle = document.createElement('style');
  navStyle.textContent = '.nav-link.active { color: #ffffff; } .nav-link.active::after { transform: scaleX(1); }';
  document.head.appendChild(navStyle);

  // ---- PIE CHART (Canvas) ----
  const pieCanvas = document.getElementById('pie-chart');
  if (pieCanvas) {
    const PIE_DATA = [
      { label: 'Programas y actividades comunitarias', value: 65, color: '#40916c' },
      { label: 'Equipo humano y formacion',            value: 20, color: '#d4a017' },
      { label: 'Infraestructura y materiales',         value: 10, color: '#2e86ab' },
      { label: 'Administracion y comunicacion',        value:  5, color: '#c8553d' },
    ];

    const ctx        = pieCanvas.getContext('2d');
    const SIZE       = 300;
    const CX         = SIZE / 2;
    const CY         = SIZE / 2;
    const R_OUT      = 118;   // outer radius
    const R_IN       = 62;    // inner radius (donut hole)
    const GAP        = 0.018; // gap between slices in radians
    let   animated   = false;
    let   hoveredIdx = -1;

    // Scale canvas for hi-DPI screens
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    pieCanvas.width  = SIZE * dpr;
    pieCanvas.height = SIZE * dpr;
    pieCanvas.style.width  = SIZE + 'px';
    pieCanvas.style.height = SIZE + 'px';
    ctx.scale(dpr, dpr);

    function drawPie(progress, hovered) {
      ctx.clearRect(0, 0, SIZE, SIZE);

      const total = PIE_DATA.reduce((s, d) => s + d.value, 0);
      let startAngle = -Math.PI / 2; // start at 12 o'clock

      PIE_DATA.forEach((slice, i) => {
        const sliceAngle = (slice.value / total) * Math.PI * 2 * progress;
        const endAngle   = startAngle + sliceAngle - (progress < 1 ? 0 : GAP);
        const isHovered  = i === hovered;
        const POP        = isHovered ? 10 : 0;
        const midAngle   = startAngle + sliceAngle / 2;
        const ox         = Math.cos(midAngle) * POP;
        const oy         = Math.sin(midAngle) * POP;

        // Slice path
        ctx.beginPath();
        ctx.moveTo(CX + ox, CY + oy);
        ctx.arc(CX + ox, CY + oy, R_OUT, startAngle, endAngle);
        // inner arc (donut)
        ctx.arc(CX + ox, CY + oy, R_IN, endAngle, startAngle, true);
        ctx.closePath();

        // Shadow for hovered slice
        if (isHovered) {
          ctx.shadowColor = slice.color + '66';
          ctx.shadowBlur  = 18;
        } else {
          ctx.shadowBlur  = 0;
        }

        ctx.fillStyle = slice.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        startAngle += sliceAngle;
      });

      // Center label
      if (progress >= 1) {
        const centerSlice = hovered >= 0 ? PIE_DATA[hovered] : null;
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        if (centerSlice) {
          ctx.font      = 'bold 28px serif';
          ctx.fillStyle = centerSlice.color;
          ctx.fillText(centerSlice.value + '%', CX, CY - 10);
          ctx.font      = '11px sans-serif';
          ctx.fillStyle = '#6b7b6e';
          // Wrap long labels
          const words = centerSlice.label.split(' ');
          let line = '';
          let lines = [];
          words.forEach(w => {
            const test = line ? line + ' ' + w : w;
            if (ctx.measureText(test).width > R_IN * 1.6 && line) {
              lines.push(line);
              line = w;
            } else { line = test; }
          });
          if (line) lines.push(line);
          lines = lines.slice(0, 2);
          lines.forEach((l, li) => {
            ctx.fillText(l, CX, CY + 10 + li * 15);
          });
        } else {
          ctx.font      = 'bold 15px serif';
          ctx.fillStyle = '#2b3a30';
          ctx.fillText('100%', CX, CY - 8);
          ctx.font      = '11px sans-serif';
          ctx.fillStyle = '#6b7b6e';
          ctx.fillText('distribucion', CX, CY + 10);
          ctx.fillText('de fondos', CX, CY + 25);
        }
      }
    }

    // Spin-in animation
    function animatePie() {
      let start = null;
      const DURATION = 1200;
      function step(ts) {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / DURATION, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        drawPie(ease, hoveredIdx);
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    // Trigger animation when section enters viewport
    const pieObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          animatePie();
          pieObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    pieObserver.observe(pieCanvas);

    // Initial static draw (before animation triggers)
    drawPie(0, -1);

    // ---- Legend hover / click interactivity ----
    const legendItems = document.querySelectorAll('.pie-legend-item');
    legendItems.forEach((item) => {
      const idx = parseInt(item.dataset.index, 10);

      const activate = () => {
        legendItems.forEach(li => li.classList.remove('active'));
        item.classList.add('active');
        hoveredIdx = idx;
        if (animated) drawPie(1, hoveredIdx);
      };
      const deactivate = () => {
        item.classList.remove('active');
        hoveredIdx = -1;
        if (animated) drawPie(1, -1);
      };

      item.addEventListener('mouseenter', activate);
      item.addEventListener('mouseleave', deactivate);
      item.addEventListener('focus',      activate);
      item.addEventListener('blur',       deactivate);
      item.setAttribute('tabindex', '0');
    });

    // Canvas hover: detect which slice is under cursor
    pieCanvas.addEventListener('mousemove', (e) => {
      if (!animated) return;
      const rect = pieCanvas.getBoundingClientRect();
      const mx   = e.clientX - rect.left - CX;
      const my   = e.clientY - rect.top  - CY;
      const dist = Math.sqrt(mx * mx + my * my);

      if (dist < R_IN || dist > R_OUT) {
        if (hoveredIdx !== -1) {
          hoveredIdx = -1;
          legendItems.forEach(li => li.classList.remove('active'));
          drawPie(1, -1);
        }
        return;
      }

      let angle = Math.atan2(my, mx) + Math.PI / 2;
      if (angle < 0) angle += Math.PI * 2;

      const total = PIE_DATA.reduce((s, d) => s + d.value, 0);
      let cumAngle = 0;
      let newHovered = -1;
      PIE_DATA.forEach((slice, i) => {
        const sliceAngle = (slice.value / total) * Math.PI * 2;
        if (angle >= cumAngle && angle < cumAngle + sliceAngle) newHovered = i;
        cumAngle += sliceAngle;
      });

      if (newHovered !== hoveredIdx) {
        hoveredIdx = newHovered;
        legendItems.forEach((li, i) => li.classList.toggle('active', i === hoveredIdx));
        drawPie(1, hoveredIdx);
      }
    });

    pieCanvas.addEventListener('mouseleave', () => {
      if (!animated) return;
      hoveredIdx = -1;
      legendItems.forEach(li => li.classList.remove('active'));
      drawPie(1, -1);
    });
  }

});

