/* ═══════════════════════════════════════════════════════════
   ERICGENIUS STUDIOZ — MAIN JAVASCRIPT
   Three.js scenes, GSAP animations, modals, interactions
   ═══════════════════════════════════════════════════════════ */

/* ── LOADER ─────────────────────────────────────────────────── */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    initAll();
  }, 2200);
});

function initAll() {
  initCursor();
  initNav();
  initHeroCanvas();
  initAbout3D();
  initPortfolioThumbs();
  initReveal();
  initCounters();
  initFilters();
  initParallaxOrbs();
}

/* ── CUSTOM CURSOR ──────────────────────────────────────────── */
function initCursor() {
  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  function animRing() {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  }
  animRing();

  document.querySelectorAll('a, button, .service-card, .portfolio-item, .filter-btn').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });
}

/* ── NAV ────────────────────────────────────────────────────── */
function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });

  document.getElementById('navBurger').addEventListener('click', () => {
    document.getElementById('mobileMenu').classList.toggle('open');
  });
}

function closeMobileMenu() {
  document.getElementById('mobileMenu').classList.remove('open');
}

/* ── HERO THREE.JS CANVAS ──────────────────────────────────── */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  const W = window.innerWidth;
  const H = window.innerHeight;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000);
  camera.position.z = 30;

  // Particle field
  const geo = new THREE.BufferGeometry();
  const count = 3000;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    pos[i*3]   = (Math.random() - 0.5) * 120;
    pos[i*3+1] = (Math.random() - 0.5) * 80;
    pos[i*3+2] = (Math.random() - 0.5) * 60 - 10;
    const t = Math.random();
    col[i*3]   = 0.4 + t * 0.5;
    col[i*3+1] = 0.1 + t * 0.2;
    col[i*3+2] = 0.8 + t * 0.2;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.18, vertexColors: true,
    transparent: true, opacity: 0.75,
    sizeAttenuation: true
  });
  const stars = new THREE.Points(geo, mat);
  scene.add(stars);

  // Central rotating torus
  const torusGeo = new THREE.TorusKnotGeometry(6, 1.8, 180, 24, 2, 3);
  const torusMat = new THREE.MeshStandardMaterial({
    color: 0x9d4edd, emissive: 0x5c00d3,
    emissiveIntensity: 0.5,
    wireframe: true, transparent: true, opacity: 0.35
  });
  const torus = new THREE.Mesh(torusGeo, torusMat);
  scene.add(torus);

  // Outer ring
  const ringGeo = new THREE.TorusGeometry(10, 0.06, 16, 200);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xc77dff, transparent: true, opacity: 0.25 });
  const ring1 = new THREE.Mesh(ringGeo, ringMat);
  ring1.rotation.x = Math.PI / 2.5;
  scene.add(ring1);

  const ring2 = ring1.clone();
  ring2.rotation.x = Math.PI / 1.5;
  ring2.rotation.z = Math.PI / 4;
  scene.add(ring2);

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const pl = new THREE.PointLight(0x9d4edd, 3, 50);
  pl.position.set(0, 5, 10);
  scene.add(pl);
  const pl2 = new THREE.PointLight(0x00f5d4, 2, 40);
  pl2.position.set(-10, -5, 5);
  scene.add(pl2);

  // Mouse parallax
  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function animate() {
    requestAnimationFrame(animate);
    const t = Date.now() * 0.001;
    torus.rotation.x = t * 0.3;
    torus.rotation.y = t * 0.5;
    torus.rotation.z = t * 0.1;
    ring1.rotation.z = t * 0.1;
    ring2.rotation.y = t * 0.15;
    stars.rotation.y = t * 0.015;
    camera.position.x += (mx * 3 - camera.position.x) * 0.04;
    camera.position.y += (-my * 2 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });
}

/* ── ABOUT CARD 3D TILT ─────────────────────────────────────── */
function initAbout3D() {
  const card = document.getElementById('aboutCard3D');
  if (!card) return;
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width  - 0.5;
    const y = (e.clientY - r.top)  / r.height - 0.5;
    card.style.transform = `rotateY(${x*18}deg) rotateX(${-y*12}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'rotateY(0) rotateX(0)';
  });
}

/* ── MINI THREE.JS SCENES FOR PORTFOLIO THUMBS ──────────────── */
function makeThumbScene(containerId, type) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const parent = container.parentElement;
  const W = parent ? parent.offsetWidth  || 400 : 400;
  const H = parent ? parent.offsetHeight || 280 : 280;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = false;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(60, W / H, 0.1, 100);
  cam.position.z = 5;

  const amb = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(amb);
  const pLight = new THREE.PointLight(0x9d4edd, 4, 20);
  pLight.position.set(3, 3, 3); scene.add(pLight);
  const pLight2 = new THREE.PointLight(0x00f5d4, 2, 15);
  pLight2.position.set(-3, -2, 2); scene.add(pLight2);

  let meshes = [];

  if (type === 'character') {
    const geo = new THREE.IcosahedronGeometry(1.2, 1);
    const mat = new THREE.MeshStandardMaterial({ color: 0xc77dff, emissive: 0x5c00d3, emissiveIntensity: 0.4, wireframe: false, roughness: 0.3, metalness: 0.7 });
    const m = new THREE.Mesh(geo, mat); scene.add(m); meshes.push(m);
    const wgeo = new THREE.IcosahedronGeometry(1.25, 1);
    const wmat = new THREE.MeshBasicMaterial({ color: 0xc77dff, wireframe: true, transparent: true, opacity: 0.2 });
    const wm = new THREE.Mesh(wgeo, wmat); scene.add(wm); meshes.push(wm);
  } else if (type === 'web') {
    const geo = new THREE.TorusKnotGeometry(1, 0.35, 100, 16, 2, 3);
    const mat = new THREE.MeshStandardMaterial({ color: 0x9d4edd, emissive: 0x3d0099, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.8 });
    const m = new THREE.Mesh(geo, mat); scene.add(m); meshes.push(m);
  } else if (type === 'motion') {
    for (let i = 0; i < 5; i++) {
      const geo = new THREE.SphereGeometry(0.15, 16, 16);
      const mat = new THREE.MeshStandardMaterial({ color: [0xff6b35,0x9d4edd,0x00f5d4,0xc77dff,0xff9500][i], emissive: [0xff3300,0x5c00d3,0x00c4a7,0x9d4edd,0xff6b35][i], emissiveIntensity: 0.8 });
      const m = new THREE.Mesh(geo, mat);
      m.userData.offset = (i / 5) * Math.PI * 2;
      m.userData.r = 1.5 + i * 0.2;
      scene.add(m); meshes.push(m);
    }
  } else if (type === 'brand') {
    const geo = new THREE.OctahedronGeometry(1.3, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00c4a7, emissiveIntensity: 0.5, roughness: 0.1, metalness: 0.9 });
    const m = new THREE.Mesh(geo, mat); scene.add(m); meshes.push(m);
  } else if (type === 'shorts') {
    const geo = new THREE.CylinderGeometry(0.5, 0.5, 2.5, 32);
    const mat = new THREE.MeshStandardMaterial({ color: 0xff6b35, emissive: 0xcc3300, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.6 });
    const m = new THREE.Mesh(geo, mat); scene.add(m); meshes.push(m);
  } else {
    const geo = new THREE.DodecahedronGeometry(1.2, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0xc77dff, emissive: 0x5c00d3, emissiveIntensity: 0.4, roughness: 0.2, metalness: 0.7 });
    const m = new THREE.Mesh(geo, mat); scene.add(m); meshes.push(m);
  }

  // Particle ring
  const pgeo = new THREE.BufferGeometry();
  const pc = 300, pp = new Float32Array(pc * 3);
  for (let i = 0; i < pc; i++) {
    const a = (i / pc) * Math.PI * 2;
    const r = 2.5 + (Math.random() - 0.5) * 0.8;
    pp[i*3]   = Math.cos(a) * r;
    pp[i*3+1] = (Math.random() - 0.5) * 2;
    pp[i*3+2] = Math.sin(a) * r;
  }
  pgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pm = new THREE.Points(pgeo, new THREE.PointsMaterial({ color: 0x9d4edd, size: 0.04, transparent: true, opacity: 0.5 }));
  scene.add(pm);

  function animate() {
    requestAnimationFrame(animate);
    const t = Date.now() * 0.001;
    if (type === 'motion') {
      meshes.forEach(m => {
        m.position.x = Math.cos(t + m.userData.offset) * m.userData.r;
        m.position.y = Math.sin(t * 1.3 + m.userData.offset) * 0.8;
        m.position.z = Math.sin(t + m.userData.offset) * m.userData.r;
      });
    } else {
      meshes.forEach(m => {
        m.rotation.x = t * 0.4;
        m.rotation.y = t * 0.7;
      });
    }
    pm.rotation.y = t * 0.2;
    renderer.render(scene, cam);
  }
  animate();
}

function initPortfolioThumbs() {
  const types = ['character','web','motion','brand','shorts','web'];
  // Defer until after first paint so containers have real dimensions
  requestAnimationFrame(() => {
    setTimeout(() => {
      ['pThumb1','pThumb2','pThumb3','pThumb4','pThumb5','pThumb6'].forEach((id, i) => {
        makeThumbScene(id, types[i]);
      });
    }, 100);
  });
}

/* ── REVEAL ON SCROLL ──────────────────────────────────────── */
function initReveal() {
  const els = document.querySelectorAll('.service-card, .portfolio-item, .about-text, .about-visual, .contact-link, .stat-block');
  els.forEach(el => el.classList.add('reveal'));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 60);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => io.observe(el));
}

/* ── COUNTER ANIMATION ─────────────────────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll('.stat-num, .stat-num-big');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => io.observe(c));
}

function animateCounter(el) {
  const target = parseInt(el.dataset.count || el.textContent);
  let start = 0;
  const duration = 1800;
  const startTime = performance.now();
  function update(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target;
  }
  requestAnimationFrame(update);
}

/* ── PORTFOLIO FILTERS ─────────────────────────────────────── */
function initFilters() {
  const btns  = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.portfolio-item');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      items.forEach(item => {
        const show = filter === 'all' || item.dataset.cat === filter;
        item.style.opacity    = show ? '1' : '0.2';
        item.style.pointerEvents = show ? 'auto' : 'none';
        item.style.transform  = show ? 'scale(1)' : 'scale(0.95)';
        item.style.transition = 'all 0.3s ease';
      });
    });
  });
}

/* ── PARALLAX ORBS ─────────────────────────────────────────── */
function initParallaxOrbs() {
  document.addEventListener('mousemove', e => {
    const x = (e.clientX / window.innerWidth  - 0.5);
    const y = (e.clientY / window.innerHeight - 0.5);
    const orbs = document.querySelectorAll('.orb');
    orbs.forEach((orb, i) => {
      const factor = (i + 1) * 15;
      orb.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
    });
  });
}

/* ── MODAL SYSTEM ─────────────────────────────────────────── */
function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    document.body.style.overflow = '';
  }
});

/* ── SERVICE MODAL DATA ──────────────────────────────────────── */
const serviceData = {
  animation: {
    label: 'Animation',
    title: '2D & 3D Animation',
    color: '#9d4edd',
    desc: 'From expressive character animation to sweeping cinematic sequences, Ericgenius Studioz brings imagination to life frame by frame. Every motion is choreographed with precision — timing, weight, personality — to create animation that resonates and remembers.',
    features: [
      'Character rigging & performance animation',
      'Cinematic sequence design',
      '2D frame-by-frame & digital cel animation',
      '3D sculpting & procedural motion',
      'Explainer and product demo animation',
      'Full post-production compositing'
    ],
    sceneType: 'character',
    imgs: ['character', 'web']
  },
  motion: {
    label: 'Motion Graphics',
    title: 'Motion Graphics',
    color: '#ff6b35',
    desc: 'Kinetic design that moves with purpose. Motion graphics for brand reveals, title sequences, social campaigns, and everything in between. If it needs to move beautifully and communicate clearly — this is the craft.',
    features: [
      'Brand reveal & logo animation',
      'Kinetic typography & title sequences',
      'Social-ready motion content (Reels, Shorts, TikTok)',
      'Lower thirds & broadcast graphics',
      'Infographic animation',
      'Event openers & intros'
    ],
    sceneType: 'motion',
    imgs: ['motion', 'brand']
  },
  webdev: {
    label: 'Web Development',
    title: 'Web Development',
    color: '#00f5d4',
    desc: 'Websites that feel like experiences. Built with Three.js, GSAP, and cutting-edge CSS — every site from Ericgenius Studioz is a statement. No templates. No compromise. Just immersive, performant, beautifully-crafted digital spaces that showcase your brand at its best.',
    features: [
      'Immersive 3D / WebGL websites',
      'Portfolio & creative agency sites',
      'GitHub Pages & Netlify deployment',
      'Responsive mobile-first design',
      'Smooth scroll & GSAP animations',
      'Performance-optimized clean code'
    ],
    sceneType: 'web',
    imgs: ['web', 'shorts'],
    showcaseImages: [
      { label: 'Three.js Scenes', desc: 'Real-time 3D in-browser' },
      { label: 'GSAP Animations', desc: 'Silky smooth interactions' },
      { label: 'Responsive Design', desc: 'Perfect on every screen' },
      { label: 'GitHub Pages Ready', desc: 'Deploy in minutes' }
    ]
  },
  brand: {
    label: 'Brand Identity',
    title: 'Brand Identity',
    color: '#c77dff',
    desc: 'Your brand is more than a logo — it\'s a feeling, a world, a promise. Ericgenius Studioz crafts complete visual identities: mark design, color systems, typography, motion language and the brand guidelines that keep it all consistent and powerful.',
    features: [
      'Logo design & mark development',
      'Visual identity systems',
      'Color palette & typography selection',
      'Brand motion language',
      'Style guide & brand guidelines',
      'Stationery & collateral design'
    ],
    sceneType: 'brand',
    imgs: ['brand', 'character']
  },
  shorts: {
    label: 'YouTube Shorts',
    title: 'YouTube Shorts',
    color: '#ff4444',
    desc: 'Vertical video optimized for attention spans measured in seconds. Ericgenius Studioz produces animated YouTube Shorts designed to hook, entertain and convert — from concept through animation through final delivery.',
    features: [
      'Concept & storyboard development',
      'Animated Shorts (9:16 vertical)',
      'Trending hooks and formats',
      'Voiceover & sound design',
      'Optimized thumbnails',
      'Series & consistent content strategies'
    ],
    sceneType: 'shorts',
    imgs: ['shorts', 'motion']
  },
  direction: {
    label: 'Creative Direction',
    title: 'Creative Direction',
    color: '#9d4edd',
    desc: 'Sometimes what a project needs most is vision. As Creative Director, Ericgenius Studio provides big-picture thinking, concept development, and the art direction that holds a campaign or project together across every medium and touchpoint.',
    features: [
      'Campaign concept development',
      'Art direction for photography & video',
      'Creative strategy & brand vision',
      'Team & freelancer art direction',
      'Mood boards & visual research',
      'Cross-platform creative consistency'
    ],
    sceneType: 'character',
    imgs: ['character', 'brand']
  }
};

/* ── OPEN SERVICE MODAL ─────────────────────────────────────── */
let serviceCanvasCleanup = null;

function openServiceModal(key) {
  const d = serviceData[key];
  const content = document.getElementById('service-modal-content');

  if (serviceCanvasCleanup) { serviceCanvasCleanup(); serviceCanvasCleanup = null; }

  content.innerHTML = `
    <div class="sm-hero" style="background:linear-gradient(135deg,${d.color}22,var(--bg2))">
      <canvas class="sm-canvas" id="smCanvas"></canvas>
      <div class="sm-label">${d.label}</div>
    </div>
    <div class="sm-title">${d.title}</div>
    <div class="sm-desc">${d.desc}</div>
    <ul class="sm-features">
      ${d.features.map(f => `<li>${f}</li>`).join('')}
    </ul>
    <div class="sm-imgs">
      ${makeMiniCanvas(d.imgs[0], d.color)}
      ${makeMiniCanvas(d.imgs[1], d.color)}
    </div>
    <div class="sm-cta-row">
      <a class="btn-primary" href="https://wa.me/2348029006238?text=Hello!%20I%20came%20across%20Ericgenius%20and%20I'm%20interested%20in%20your%20${encodeURIComponent(d.title)}%20services.%20Can%20we%20discuss%20how%20you%20can%20help%20me%3F" target="_blank" rel="noopener">
        Discuss a Project ✦
      </a>
      ${key === 'shorts' ? '<a class="btn-ghost" href="https://www.youtube.com/@Ericgenius" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:0.4rem">&#9654; Watch on YouTube</a>' : '<button class="btn-ghost" onclick="closeModal(\'service-modal\')">Close</button>'}
    </div>
  `;

  openModal('service-modal');

  // Spin up the hero 3D canvas
  setTimeout(() => {
    makeServiceHeroScene('smCanvas', d.sceneType, d.color);
    initMiniCanvases();
  }, 100);
}

function makeMiniCanvas(type, color) {
  return `<div class="sm-img" style="background:linear-gradient(135deg,${color}22,var(--bg2))">
    <canvas id="mini_${type}_${Date.now()}" class="mini-canvas" data-type="${type}"></canvas>
    <div style="position:absolute;bottom:0.75rem;left:0.75rem;font-size:0.65rem;letter-spacing:0.1em;text-transform:uppercase;color:var(--purple-l)">${type}</div>
  </div>`;
}

function initMiniCanvases() {
  document.querySelectorAll('.mini-canvas').forEach(canvas => {
    const type = canvas.dataset.type;
    miniScene(canvas, type);
  });
}

function miniScene(canvas, type) {
  if (!canvas || canvas.offsetWidth === 0) return;
  const w = canvas.parentElement.offsetWidth || 240;
  const h = canvas.parentElement.offsetHeight || 120;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(window.devicePixelRatio);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(60, w/h, 0.1, 100);
  cam.position.z = 4;
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const pl = new THREE.PointLight(0x9d4edd, 4, 20); pl.position.set(3,3,3); scene.add(pl);

  let geo, mat, mesh;
  if (type === 'character') {
    geo = new THREE.IcosahedronGeometry(1, 1);
    mat = new THREE.MeshStandardMaterial({ color: 0xc77dff, wireframe: true, transparent: true, opacity: 0.7 });
  } else if (type === 'web') {
    geo = new THREE.TorusGeometry(1, 0.3, 12, 60);
    mat = new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00c4a7, emissiveIntensity: 0.6, roughness: 0.2 });
  } else if (type === 'motion') {
    geo = new THREE.SphereGeometry(1, 8, 8);
    mat = new THREE.MeshStandardMaterial({ color: 0xff6b35, wireframe: true, transparent: true, opacity: 0.7 });
  } else if (type === 'brand') {
    geo = new THREE.OctahedronGeometry(1, 0);
    mat = new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x009980, emissiveIntensity: 0.5 });
  } else if (type === 'shorts') {
    geo = new THREE.ConeGeometry(0.8, 1.8, 32);
    mat = new THREE.MeshStandardMaterial({ color: 0xff4444, emissive: 0xcc2200, emissiveIntensity: 0.5 });
  } else {
    geo = new THREE.DodecahedronGeometry(1, 0);
    mat = new THREE.MeshStandardMaterial({ color: 0x9d4edd, wireframe: true, transparent: true, opacity: 0.7 });
  }
  mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  function animate() {
    requestAnimationFrame(animate);
    mesh.rotation.x += 0.012;
    mesh.rotation.y += 0.018;
    renderer.render(scene, cam);
  }
  animate();
}

function makeServiceHeroScene(canvasId, type, colorHex) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const w = canvas.parentElement.offsetWidth || 600;
  const h = canvas.parentElement.offsetHeight || 200;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(window.devicePixelRatio);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(60, w/h, 0.1, 100);
  cam.position.z = 5;

  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const pl = new THREE.PointLight(0x9d4edd, 4, 20); pl.position.set(3, 3, 3); scene.add(pl);
  const pl2 = new THREE.PointLight(0x00f5d4, 2, 15); pl2.position.set(-3, -2, 2); scene.add(pl2);

  // Background particles
  const pgeo = new THREE.BufferGeometry();
  const pc = 500, pp = new Float32Array(pc * 3);
  for (let i = 0; i < pc; i++) {
    pp[i*3]   = (Math.random()-0.5)*20;
    pp[i*3+1] = (Math.random()-0.5)*10;
    pp[i*3+2] = (Math.random()-0.5)*10 - 5;
  }
  pgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  scene.add(new THREE.Points(pgeo, new THREE.PointsMaterial({ color: 0x9d4edd, size: 0.06, transparent: true, opacity: 0.4 })));

  // Main shape
  let geo, mat;
  if (type === 'character') {
    geo = new THREE.IcosahedronGeometry(1.5, 1);
    mat = new THREE.MeshStandardMaterial({ color: 0xc77dff, emissive: 0x5c00d3, emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.8 });
  } else if (type === 'web') {
    geo = new THREE.TorusKnotGeometry(1.2, 0.38, 120, 16, 2, 3);
    mat = new THREE.MeshStandardMaterial({ color: 0x9d4edd, emissive: 0x3d0099, emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.9 });
  } else if (type === 'motion') {
    geo = new THREE.SphereGeometry(1.5, 32, 32);
    mat = new THREE.MeshStandardMaterial({ color: 0xff6b35, emissive: 0xcc2200, emissiveIntensity: 0.4, wireframe: true, transparent: true, opacity: 0.7 });
  } else if (type === 'brand') {
    geo = new THREE.OctahedronGeometry(1.5, 0);
    mat = new THREE.MeshStandardMaterial({ color: 0x00f5d4, emissive: 0x00a080, emissiveIntensity: 0.5, roughness: 0.1, metalness: 0.9 });
  } else if (type === 'shorts') {
    geo = new THREE.CylinderGeometry(0.8, 0.8, 3, 32);
    mat = new THREE.MeshStandardMaterial({ color: 0xff4444, emissive: 0xcc0000, emissiveIntensity: 0.5, roughness: 0.3, metalness: 0.6 });
  } else {
    geo = new THREE.DodecahedronGeometry(1.5, 0);
    mat = new THREE.MeshStandardMaterial({ color: 0x9d4edd, emissive: 0x5c00d3, emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.7 });
  }
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  let frame;
  function animate() {
    frame = requestAnimationFrame(animate);
    const t = Date.now() * 0.001;
    mesh.rotation.x = t * 0.35;
    mesh.rotation.y = t * 0.6;
    renderer.render(scene, cam);
  }
  animate();

  serviceCanvasCleanup = () => {
    cancelAnimationFrame(frame);
    renderer.dispose();
  };
}

/* ── PORTFOLIO MODAL DATA ────────────────────────────────────── */
const portfolioData = {
  p1: {
    title: 'Cosmic Character Rig',
    cat: 'Animation',
    year: '2024',
    desc: 'A full character animation project built around a cosmic entity with custom IK rigs, procedural secondary motion, and particle-based energy effects. Delivered as a 90-second animated sequence.',
    tools: ['Blender', 'After Effects', 'GSAP'],
    sceneType: 'character'
  },
  p2: {
    title: 'Ericgenius Studioz — Live Site',
    cat: 'Web Development',
    year: '2026',
    desc: 'The studio\'s flagship website — a deep-space purple cosmos experience built with vanilla HTML/CSS/JS and Three.js. Three pages, full 3D, deployed on GitHub Pages with zero frameworks.',
    tools: ['HTML/CSS', 'Three.js', 'GSAP', 'GitHub Pages'],
    sceneType: 'web',
    link: '#'
  },
  p3: {
    title: 'Brand Reveal Sequence',
    cat: 'Motion Graphics',
    year: '2024',
    desc: 'A 20-second cinematic brand reveal for a tech startup. Particles coalesce into the logo mark with a massive energy burst — built entirely in After Effects with custom expressions.',
    tools: ['After Effects', 'Cinema 4D', 'Trapcode'],
    sceneType: 'motion'
  },
  p4: {
    title: 'Nebula Identity System',
    cat: 'Brand Identity',
    year: '2024',
    desc: 'A complete visual identity for a blockchain/AI tech startup. The mark is derived from the Orion Nebula — abstracted into a precise geometric system. Includes brand guidelines, motion language and stationery.',
    tools: ['Illustrator', 'Figma', 'After Effects'],
    sceneType: 'brand'
  },
  p5: {
    title: 'Viral Animation Shorts',
    cat: 'YouTube Shorts',
    year: '2026',
    desc: 'Animated YouTube Shorts designed for the algorithm — bold character design, snappy pacing, and a hook in the first 2 seconds. Watch two live Shorts from the channel below, then head to the full @Ericgenius YouTube channel for more.',
    tools: ['Animate', 'After Effects', 'Audition'],
    sceneType: 'shorts',
    link: 'https://www.youtube.com/@Ericgenius',
    shorts: [
      'https://youtube.com/shorts/NsBP5k5FVNY?si=j6YW-aV8vTn5WPz_',
      'https://youtube.com/shorts/HPcNgO-gM8E?si=VC4Ljz8sYydRDNp6'
    ]
  },
  p6: {
    title: '3D Product Configurator',
    cat: 'Web Development',
    year: '2026',
    desc: 'A real-time WebGL product configurator with material switching, lighting control, and 360-degree interaction. Built with Three.js and integrated with a headless e-commerce CMS.',
    tools: ['Three.js', 'React', 'Strapi CMS'],
    sceneType: 'web'
  }
};

/* ── OPEN PORTFOLIO MODAL ───────────────────────────────────── */
function openPortfolioModal(key) {
  const d = portfolioData[key];
  const content = document.getElementById('portfolio-modal-content');

  content.innerHTML = `
    <div class="sm-hero" style="height:260px; background:linear-gradient(135deg,#1a0035,var(--bg2))">
      <canvas class="sm-canvas" id="pmCanvas"></canvas>
      <div class="sm-label">${d.cat}</div>
      <div style="position:absolute;bottom:1rem;left:1.5rem;">
        <div style="font-family:var(--font-head);font-size:1.6rem;font-weight:800">${d.title}</div>
        <div style="font-size:0.75rem;color:var(--muted);letter-spacing:0.1em">${d.year}</div>
      </div>
    </div>
    <br/>
    <div class="sm-desc">${d.desc}</div>
    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:1.5rem">
      ${d.tools.map(t => `<span style="padding:.3rem .8rem;background:var(--surface);border:1px solid var(--border);border-radius:50px;font-size:.75rem;color:var(--purple-l)">${t}</span>`).join('')}
    </div>
    ${d.shorts ? `
    <div style="margin-bottom:1.5rem;">
      <div style="font-size:0.7rem;letter-spacing:0.15em;text-transform:uppercase;color:var(--purple-l);margin-bottom:0.9rem;">▶ Live Shorts from the Channel</div>
      <div class="shorts-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
        ${d.shorts.map(url => {
          const id = url.match(/shorts\/([^?]+)/)?.[1] || '';
          return `<div style="position:relative;padding-bottom:177%;height:0;border-radius:14px;overflow:hidden;border:1px solid var(--border);">
            <iframe src="https://www.youtube.com/embed/${id}?rel=0&modestbranding=1" 
              style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;" 
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowfullscreen loading="lazy"></iframe>
          </div>`;
        }).join('')}
      </div>
    </div>` : ''}
    <div class="sm-cta-row">
      <a class="btn-primary" href="https://wa.me/2348029006238?text=Hello!%20I%20came%20across%20Ericgenius%20and%20I'm%20interested%20in%20commissioning%20work%20similar%20to%20your%20${encodeURIComponent(d.title)}%20project.%20Can%20we%20discuss%20how%20you%20can%20help%20me%3F" target="_blank" rel="noopener">
        Commission Similar Work ✦
      </a>
      ${d.link ? '<a class="btn-ghost" href="' + d.link + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:0.4rem">&#9654; Watch on YouTube</a>' : '<button class="btn-ghost" onclick="closeModal(\'portfolio-modal\')">Close</button>'}
    </div>
  `;

  openModal('portfolio-modal');

  setTimeout(() => {
    makeServiceHeroScene('pmCanvas', d.sceneType, '#9d4edd');
  }, 100);
}

/* ── CONTACT FORM ──────────────────────────────────────────── */
function submitContactForm() {
  const name    = document.getElementById('cName').value.trim();
  const email   = document.getElementById('cEmail').value.trim();
  const service = document.getElementById('cService').value;
  const msg     = document.getElementById('cMsg').value.trim();

  if (!name || !email || !service || !msg) {
    alert('Please fill in all fields!');
    return;
  }

  const subject = encodeURIComponent(`Project Inquiry — ${service}`);
  const body = encodeURIComponent(
    `Hi Ericgenius Studioz,\n\nMy name is ${name}.\n\nI'm interested in your ${service} services.\n\n${msg}\n\nBest,\n${name}\n${email}`
  );

  window.location.href = `mailto:ericesther735@gmail.com,ericgodwin629@gmail.com?subject=${subject}&body=${body}`;
  closeModal('contact-modal');
}

/* ── ACTIVE NAV LINK ON SCROLL ──────────────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navLinks.forEach(link => {
    link.style.color = link.getAttribute('href') === `#${current}` ? 'var(--white)' : '';
  });
});
