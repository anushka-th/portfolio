/* ==========================================================================
   THE NEUROTIC NERVE — shared behaviour
   1) ambient neuron-network canvas background
   2) "copy email" button
   3) "reach out" message form -> opens the visitor's mail client
   ========================================================================== */

(function ambientNeuronField(){
  const canvas = document.getElementById('neuron-field');
  if (!canvas) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ctx = canvas.getContext('2d');
  let width, height, dpr;
  let nodes = [];

  const NODE_COUNT_DENSITY = 1 / 18000; // nodes per square px
  const LINK_DIST = 150;
  const PINK = '255, 111, 174';
  const BLUE = '82, 184, 255';

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth = window.innerWidth;
    height = canvas.clientHeight = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedNodes();
  }

  function seedNodes(){
    const count = Math.max(18, Math.min(70, Math.floor(width * height * NODE_COUNT_DENSITY)));
    nodes = new Array(count).fill(0).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      r: 1 + Math.random() * 1.6,
      hue: Math.random() < 0.5 ? PINK : BLUE,
      pulse: Math.random() * Math.PI * 2
    }));
  }

  function step(){
    ctx.clearRect(0, 0, width, height);

    // links
    for (let i = 0; i < nodes.length; i++){
      for (let j = i + 1; j < nodes.length; j++){
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST){
          const alpha = (1 - dist / LINK_DIST) * 0.14;
          ctx.strokeStyle = `rgba(232, 228, 240, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // nodes
    for (const n of nodes){
      n.pulse += 0.02;
      const glow = 0.55 + Math.sin(n.pulse) * 0.35;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${n.hue}, ${glow})`;
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();

      if (!reduceMotion){
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }
    }

    if (!reduceMotion){
      requestAnimationFrame(step);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();
  step();
  if (reduceMotion){
    // draw a single static frame, no loop
    step();
  }
})();

/* -- copy email button ---------------------------------------------------- */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-copy-email]');
  if (!btn) return;
  const email = btn.getAttribute('data-copy-email');
  navigator.clipboard?.writeText(email).then(() => {
    const original = btn.textContent;
    btn.textContent = 'copied ✓';
    setTimeout(() => { btn.textContent = original; }, 1800);
  }).catch(() => {
    window.location.href = `mailto:${email}`;
  });
});

/* -- reach-out form: compose a mailto: with the visitor's message --------- */
document.addEventListener('submit', (e) => {
  const form = e.target.closest('#reach-out-form');
  if (!form) return;
  e.preventDefault();

  const to = form.getAttribute('data-to');
  const name = form.querySelector('#name')?.value.trim() || '';
  const message = form.querySelector('#message')?.value.trim() || '';

  const subject = encodeURIComponent(`Hello from ${name || 'a reader'} — The Neurotic Nerve`);
  const body = encodeURIComponent(`${message}\n\n—\n${name}`);

  window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
});
