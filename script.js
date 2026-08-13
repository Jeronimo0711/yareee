// ---------- SVG de murciélago reutilizable ----------
function batSVG(){
  return `
    <svg viewBox="0 0 100 60">
      <path class="wing wing-left" d="M50,30 C35,10 10,5 0,20 C15,22 25,28 45,32 Z"/>
      <path class="wing wing-right" d="M50,30 C65,10 90,5 100,20 C85,22 75,28 55,32 Z"/>
      <ellipse cx="50" cy="30" rx="6" ry="8"/>
    </svg>`;
}

// ---------- Murciélagos de fondo, volando continuamente ----------
function spawnBackgroundBat(){
  const layer = document.getElementById('bats-layer');
  const bat = document.createElement('div');
  bat.className = 'bat';
  bat.innerHTML = batSVG();

  const top = Math.random() * 80 + 5; // % vertical
  const duration = Math.random() * 8 + 7; // 7-15s
  const scale = Math.random() * 0.6 + 0.5;
  const drift = (Math.random() - 0.5) * 200;

  bat.style.top = top + '%';
  bat.style.setProperty('--s', scale.toFixed(2));
  bat.style.setProperty('--drift', drift + 'px');
  bat.style.animation = `fly-across ${duration}s linear forwards`;

  layer.appendChild(bat);
  setTimeout(() => bat.remove(), duration * 1000 + 200);
}

// arranque continuo de murciélagos de fondo
spawnBackgroundBat();
setInterval(spawnBackgroundBat, 1800);

// ---------- Navegación entre escenas ----------
const sceneCover = document.getElementById('scene-cover');
const sceneLetter = document.getElementById('scene-letter');
const sceneQuestion = document.getElementById('scene-question');
const sceneCelebration = document.getElementById('scene-celebration');

function swapScene(hideEl, showEl){
  hideEl.classList.add('hidden');
  showEl.classList.remove('hidden');
  window.scrollTo({top:0, behavior:'smooth'});
}

document.getElementById('open-letter').addEventListener('click', () => {
  swapScene(sceneCover, sceneLetter);
});

document.getElementById('continue-btn').addEventListener('click', () => {
  swapScene(sceneLetter, sceneQuestion);
  buildHeartFormation();
});

// ---------- Formación de corazón con murciélagos ----------
function buildHeartFormation(){
  const container = document.getElementById('heart-formation');
  if(container.dataset.built) return; // solo una vez
  container.dataset.built = "1";

  const w = container.clientWidth;
  const h = container.clientHeight;
  const centerX = w / 2;
  const centerY = h * 0.42;
  const scale = Math.min(w, h) * 0.018;

  const points = 26;
  for(let i = 0; i < points; i++){
    const t = (i / points) * Math.PI * 2;
    // ecuación paramétrica de corazón
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));

    const tx = centerX + hx * scale;
    const ty = centerY + hy * scale;

    const fx = centerX + (Math.random() - 0.5) * w * 1.2;
    const fy = centerY + (Math.random() - 0.5) * h * 1.2;

    const bat = document.createElement('div');
    bat.className = 'heart-bat';
    bat.innerHTML = batSVG();
    bat.style.left = '0px';
    bat.style.top = '0px';
    bat.style.setProperty('--fx', fx + 'px');
    bat.style.setProperty('--fy', fy + 'px');
    bat.style.setProperty('--tx', tx + 'px');
    bat.style.setProperty('--ty', ty + 'px');
    bat.style.setProperty('--delay', (Math.random() * 0.6) + 's');

    container.appendChild(bat);
  }
}

// ---------- Botón "No" esquivo ----------
const btnNo = document.getElementById('btn-no');
const btnYes = document.getElementById('btn-yes');
const buttonsRow = document.querySelector('.buttons-row');
let dodgeCount = 0;

function dodgeNo(){
  dodgeCount++;
  const rowRect = buttonsRow.getBoundingClientRect();
  const btnRect = btnNo.getBoundingClientRect();

  const maxX = rowRect.width - btnRect.width;
  const maxY = rowRect.height - btnRect.height;

  const randX = Math.random() * maxX - (rowRect.width/2 - btnRect.width/2);
  const randY = (Math.random() * maxY) - maxY/2;

  btnNo.style.position = 'relative';
  btnNo.style.transform = `translate(${randX}px, ${randY}px)`;

  // el "sí" crece un poco cada vez que el "no" escapa
  const growth = Math.min(1 + dodgeCount * 0.06, 1.6);
  btnYes.style.transform = `scale(${growth})`;
  btnYes.style.fontSize = `calc(0.95rem * ${Math.min(1 + dodgeCount * 0.03, 1.3)})`;

  if(dodgeCount === 1){
    btnNo.textContent = '¿Segura? 🦇';
  } else if(dodgeCount === 3){
    btnNo.textContent = 'No me atrapas';
  } else if(dodgeCount === 6){
    btnNo.textContent = 'Solo di que sí...';
  }
}

btnNo.addEventListener('mouseenter', dodgeNo);
btnNo.addEventListener('click', (e) => {
  e.preventDefault();
  dodgeNo();
});
// soporte táctil: al tocar, también escapa
btnNo.addEventListener('touchstart', (e) => {
  e.preventDefault();
  dodgeNo();
}, { passive:false });

btnYes.addEventListener('click', () => {
  swapScene(sceneQuestion, sceneCelebration);
  startHeartRain();
});

// ---------- Lluvia de corazones en la celebración ----------
function startHeartRain(){
  const layer = document.getElementById('hearts-layer');
  const symbols = ['🖤','💜','🦇','💗'];

  function spawnHeart(){
    const el = document.createElement('span');
    el.className = 'floating-heart';
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.left = Math.random() * 100 + '%';
    const duration = Math.random() * 4 + 5;
    el.style.animationDuration = duration + 's';
    el.style.fontSize = (Math.random() * 1.2 + 0.9) + 'rem';
    layer.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000 + 200);
  }

  spawnHeart();
  const heartInterval = setInterval(spawnHeart, 350);
  setTimeout(() => clearInterval(heartInterval), 20000); // se calma tras 20s
}
