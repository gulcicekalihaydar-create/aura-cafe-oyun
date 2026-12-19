/* =========================================================
   AURA CAFE - Oyun Motoru, Animasyonlar, Sürükle-Bırak ve Müzik
   ========================================================= */

const SHIFT_DURATION = 300; // 5 dakika (300 saniye)
const PATIENCE_DURATION = 65; // Müşteri başına 65 sn sabır
const REPAIR_CLICKS_REQUIRED = 3;
const REPAIR_COST = 10;

const MENU = {
  espresso: {
    key: "espresso",
    name: "Espresso",
    price: 80,
    bos: "img/espresso-bos.png",
    espresso: "img/espresso.png",
    hazir: "img/espresso.png",
    recipe: "Espresso fincanı → Öğüt → Temple → Cimbali'den çek → Çekmeceye boşalt → Çizgili alana koy."
  },
  americano: {
    key: "americano",
    name: "Americano",
    price: 95,
    bos: "img/americano-bos.png",
    espresso: "img/americano-espresso.png",
    hazir: "img/americano-hazir.png",
    recipe: "Americano kupası → Öğüt → Temple → Espresso çek → Çekmeceye boşalt → Cimbali'den sıcak su ekle → Çizgili alana koy."
  },
  latte: {
    key: "latte",
    name: "Latte",
    price: 115,
    bos: "img/latte-bos.png",
    espresso: "img/latte-espresso.png",
    hazir: "img/latte-hazir.png",
    recipe: "Latte fincanı → Öğüt → Temple → Espresso çek → Çekmeceye boşalt → Süt → Cimbali'de sütü ısıt → Pitcher ile Latte Art çiz → Çizgili alana koy."
  }
};

const CUSTOMERS = [
  {
    id: "ogrenci",
    name: "Öğrenci",
    img: "img/musteri-ogrenci.png",
    orders: {
      espresso: "Sınav haftası başladı... Bana sert bir Espresso verir misin?",
      americano: "Ders çalışacağım, uzunca içebileceğim bir Americano lütfen!",
      latte: "Bugün kendimi ödüllendireyim, güzel bir Latte alabilir miyim?"
    },
    happy: "Harika olmuş! Vizeden kesin 100 alacağım!",
    meh: "Biraz bekledim ama yine de güzel, ellerine sağlık.",
    angry: "Çok soğudu ve geç kaldım, bir dahakine daha hızlı olsun lütfen."
  },
  {
    id: "ofis",
    name: "Ofis Çalışanı",
    img: "img/musteri-ofis.png",
    orders: {
      espresso: "Toplantıya 5 dakika var, acil tek shot Espresso alabilir miyim?",
      americano: "E-postalar birikti... Sade bir Americano rica edeyim.",
      latte: "Uzun bir gün oldu, yumuşacık bir Latte iyi gelir."
    },
    happy: "Tam vaktinde ve mükemmel kıvamda! Süpersiniz.",
    meh: "İdare eder, toplantıya yetişeyim yeter.",
    angry: "Toplantım başladı bile, hız konusunda gelişmeniz lazım."
  },
  {
    id: "gurme",
    name: "Kahve Gurmesi",
    img: "img/musteri-gurme.png",
    orders: {
      espresso: "Bakalım çekirdeklerin hakkını verebiliyor musunuz: Bir Espresso.",
      americano: "Dengeli, acılaşmamış temiz bir Americano rica ediyorum.",
      latte: "Kreması ve desenini merak ediyorum. Özenli bir Latte lütfen."
    },
    happy: "Fevkalade! Gövde ve krema dengesi kusursuz.",
    meh: "Kötü sayılmaz ama biraz daha özen ve hız beklerdim.",
    angry: "Maalesef bu servis beklentimin çok altında kaldı."
  }
];

/* =========================================================
   WEB AUDIO: LO-FI KAFE MÜZİĞİ + SES EFEKTLERİ
   ========================================================= */
class CafeAudio {
  constructor() {
    this.ctx = null;
    this.musicOn = true;
    this.timer = null;
    this.step = 0;
  }

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  startMusic() {
    this.init();
    if (!this.ctx || this.timer) return;
    const chords = [
      [261.63, 329.63, 392.00, 493.88],
      [220.00, 261.63, 329.63, 392.00],
      [293.66, 349.23, 440.00, 523.25],
      [196.00, 246.94, 293.66, 349.23]
    ];
    const playChord = () => {
      if (!this.musicOn || !this.ctx) return;
      const now = this.ctx.currentTime;
      const chord = chords[this.step % chords.length];
      this.step++;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 820;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.042, now + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.45);

      filter.connect(gain);
      gain.connect(this.ctx.destination);

      chord.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        osc.type = i === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(i === 0 ? freq / 2 : freq, now);
        osc.connect(filter);
        osc.start(now + i * 0.04);
        osc.stop(now + 2.5);
      });
    };

    playChord();
    this.timer = setInterval(playChord, 2600);
  }

  toggle() {
    this.musicOn = !this.musicOn;
    if (this.musicOn) this.startMusic();
    return this.musicOn;
  }

  tone(freq, dur = 0.14, type = "sine", vol = 0.08, endFreq = null) {
    if (!this.musicOn || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  click() { this.tone(520, 0.07, "triangle", 0.06, 400); }
  grind() { this.tone(110, 1.55, "sawtooth", 0.045, 86); }
  tamp() { this.tone(165, 0.12, "triangle", 0.11, 65); }
  lock() {
    this.tone(300, 0.06, "triangle", 0.1, 180);
    setTimeout(() => this.tone(480, 0.09, "triangle", 0.09, 240), 65);
  }
  unlock() {
    this.tone(420, 0.06, "triangle", 0.08, 260);
    setTimeout(() => this.tone(250, 0.08, "triangle", 0.07, 170), 65);
  }
  knock() {
    this.tone(135, 0.08, "triangle", 0.14, 55);
    setTimeout(() => this.tone(125, 0.09, "triangle", 0.13, 50), 110);
  }
  brew() { this.tone(240, 0.65, "sine", 0.06, 360); }
  water() { this.tone(420, 0.5, "sine", 0.045, 510); }
  milk() { this.tone(360, 0.25, "sine", 0.06, 540); }
  beans() {
    for (let i = 0; i < 4; i++) {
      setTimeout(() => this.tone(280 + i * 40, 0.06, "triangle", 0.06, 180), i * 110);
    }
  }
  steam() {
    if (!this.musicOn || !this.ctx) return;
    const now = this.ctx.currentTime;
    const dur = 1.25;
    const bufferSize = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1800, now);
    filter.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    noise.stop(now + dur + 0.02);
  }
  bell() { this.tone(880, 0.35, "sine", 0.08); setTimeout(() => this.tone(1320, 0.45, "sine", 0.07), 90); }
  cash() { this.tone(660, 0.12, "triangle", 0.08); setTimeout(() => this.tone(990, 0.25, "triangle", 0.08), 100); }
  warn() { this.tone(210, 0.22, "square", 0.05, 140); }
  repair() { this.tone(420, 0.08, "square", 0.06, 620); }
}

const audio = new CafeAudio();

/* =========================================================
   OYUN DURUMU
   ========================================================= */
const state = {
  running: false,
  scene: "customer",
  timeLeft: SHIFT_DURATION,
  cash: 0,
  served: 0,
  repairSpent: 0,
  totalTipEarned: 0,
  customerIndex: 0,
  currentCustomer: null,
  orderKey: "espresso",
  orderAccepted: false,
  patience: PATIENCE_DURATION,
  patiencePaused: true,
  shiftEnding: false,

  cupType: null,
  cupStage: null,
  cupAt: "counter", // counter | espresso | water
  portafilter: "bos", // bos | ogutulmus | templenmis | kullanilmis
  pitcherFull: false,
  milkSteamed: false,
  isSteaming: false,
  latteArtBonus: 0,
  isBrewing: false,
  isAnimating: false,
  animToken: 0,

  beansLeft: 2,
  grinderBroken: false,
  grinderRepairClicks: 0,
  cimbaliBroken: false,
  cimbaliRepairClicks: 0,

  readyCupForCustomer: null,
  readyCupType: null,
  paymentOpen: false
};

let mainLoopId = null;
let toastTimer = null;
let fxIntervals = [];

const $ = (id) => document.getElementById(id);

function isBusy() {
  return state.isBrewing || state.isAnimating;
}

/* =========================================================
   EFEKT YARDIMCILARI (PARÇACIK, AKIŞ & ÇEKMECE)
   ========================================================= */
function ensureFxLayer() {
  let layer = $("fx-layer");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "fx-layer";
    layer.className = "fx-layer";
    $("scene-bar").appendChild(layer);
  }
  return layer;
}

function registerFxInterval(id) {
  fxIntervals.push(id);
  return id;
}

function clearFx() {
  fxIntervals.forEach((id) => clearInterval(id));
  fxIntervals = [];
  const layer = $("fx-layer");
  if (layer) layer.innerHTML = "";
}

function spawnGroundsBurst(leftPct = 10.6, topPct = 40.5) {
  const layer = ensureFxLayer();
  for (let i = 0; i < 4; i++) {
    const dot = document.createElement("div");
    dot.className = "fx-ground";
    dot.style.left = `${leftPct + (Math.random() - 0.5) * 2.2}%`;
    dot.style.top = `${topPct + (Math.random() - 0.5) * 1.4}%`;
    dot.style.animationDuration = `${0.4 + Math.random() * 0.16}s`;
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 600);
  }
}

function spawnBeansBurst(leftPct = 13.8, topPct = 15.5) {
  const layer = ensureFxLayer();
  for (let i = 0; i < 3; i++) {
    const bean = document.createElement("div");
    bean.className = "fx-bean";
    bean.style.left = `${leftPct + (Math.random() - 0.5) * 2.4}%`;
    bean.style.top = `${topPct + (Math.random() - 0.5) * 1.0}%`;
    layer.appendChild(bean);
    setTimeout(() => bean.remove(), 540);
  }
}

function spawnTampDust(leftPct = 8.7, topPct = 76.5) {
  const layer = ensureFxLayer();
  ["left", "right"].forEach((dir) => {
    for (let i = 0; i < 2; i++) {
      const puff = document.createElement("div");
      puff.className = `fx-dust ${dir}`;
      puff.style.left = `${leftPct + (Math.random() - 0.5) * 1.8}%`;
      puff.style.top = `${topPct + (Math.random() - 0.5) * 1.5}%`;
      layer.appendChild(puff);
      setTimeout(() => puff.remove(), 460);
    }
  });
}

function spawnSteamPuff(leftPct, topPct, sizePx = 18) {
  const layer = ensureFxLayer();
  const puff = document.createElement("div");
  puff.className = "fx-steam";
  puff.style.left = `${leftPct + (Math.random() - 0.5) * 2.2}%`;
  puff.style.top = `${topPct + (Math.random() - 0.5) * 1.2}%`;
  const s = sizePx + Math.random() * 10;
  puff.style.width = `${s}px`;
  puff.style.height = `${s}px`;
  puff.style.setProperty("--drift", `${(Math.random() - 0.5) * 24}px`);
  layer.appendChild(puff);
  setTimeout(() => puff.remove(), 1000);
}

function spawnPopRing(leftPct, topPct) {
  const layer = ensureFxLayer();
  const ring = document.createElement("div");
  ring.className = "fx-pop-ring";
  ring.style.left = `${leftPct}%`;
  ring.style.top = `${topPct}%`;
  layer.appendChild(ring);
  setTimeout(() => ring.remove(), 450);
}

function showOpenDrawer() {
  const layer = ensureFxLayer();
  let drawer = $("fx-drawer-open");
  if (!drawer) {
    drawer = document.createElement("div");
    drawer.id = "fx-drawer-open";
    drawer.className = "fx-drawer-open";
    drawer.innerHTML = `<div class="fx-drawer-grounds"></div><div class="fx-drawer-handle"></div>`;
    layer.appendChild(drawer);
  }
  void drawer.offsetWidth;
  drawer.classList.add("open");
  return drawer;
}

function closeOpenDrawer(drawer) {
  if (!drawer) return;
  drawer.classList.remove("open");
  setTimeout(() => drawer.remove(), 360);
}

function startStreamEffect(kind, token) {
  const layer = ensureFxLayer();
  const isEspresso = kind === "espresso";
  const wrap = document.createElement("div");
  wrap.className = `fx-stream-group ${isEspresso ? "fx-espresso" : "fx-water"}`;
  wrap.innerHTML = isEspresso
    ? `<div class="fx-stream-strand"></div><div class="fx-stream-strand"></div>`
    : `<div class="fx-stream-strand"></div>`;
  layer.appendChild(wrap);

  const fxTimer = registerFxInterval(setInterval(() => {
    if (token !== state.animToken || !wrap.isConnected) {
      clearInterval(fxTimer);
      return;
    }
    const dot = document.createElement("div");
    dot.className = `fx-splash-dot ${kind}`;
    dot.style.left = `${(isEspresso ? 44.9 : 52.7) + (Math.random() - 0.5) * 1.1}%`;
    dot.style.top = `${(isEspresso ? 45.2 : 45.8) + Math.random() * 0.4}%`;
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 360);

    if (!isEspresso && Math.random() < 0.6) {
      spawnSteamPuff(52.7, 44.5, 11);
    } else if (isEspresso && Math.random() < 0.35) {
      spawnSteamPuff(44.9, 44.2, 9);
    }
  }, 130));

  return () => {
    clearInterval(fxTimer);
    wrap.classList.add("retract");
    setTimeout(() => wrap.remove(), 220);
  };
}

function pulseCupBounce() {
  const cupZone = $("active-cup-zone");
  cupZone.classList.remove("cup-land");
  void cupZone.offsetWidth;
  cupZone.classList.add("cup-land");
  setTimeout(() => cupZone.classList.remove("cup-land"), 340);
}

function moveCupTo(target, token, onDone) {
  if (state.cupAt === target) {
    if (onDone) onDone();
    return;
  }
  state.cupAt = target;
  const cupZone = $("active-cup-zone");
  cupZone.classList.toggle("at-espresso", target === "espresso");
  cupZone.classList.toggle("at-water", target === "water");
  setTimeout(() => {
    if (token !== state.animToken) return;
    pulseCupBounce();
    if (onDone) onDone();
  }, 460);
}

/* =========================================================
   YARDIMCI FONKSİYONLAR
   ========================================================= */
function showToast(msg, ms = 2200) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), ms);
}

function toggleRecipeNote(forceOpen = null) {
  const note = $("recipe-note");
  const open = forceOpen === null ? note.classList.contains("hidden") : forceOpen;
  if (open && state.currentCustomer) {
    $("recipe-text").textContent = MENU[state.orderKey].recipe;
    note.classList.remove("hidden");
  } else {
    note.classList.add("hidden");
  }
  syncStepGuideVisibility();
}

function syncStepGuideVisibility() {
  const recipeOpen = !$("recipe-note").classList.contains("hidden");
  $("step-guide").classList.toggle("hidden", recipeOpen);
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(s / 60)).padStart(2, "0");
  const r = String(s % 60).padStart(2, "0");
  return `${m}:${r}`;
}

function switchScene(target) {
  state.scene = target;
  $("scene-customer").classList.toggle("active", target === "customer");
  $("scene-bar").classList.toggle("active", target === "bar");
  syncStepGuideVisibility();
}

function updateHUD() {
  $("hud-timer").textContent = formatTime(state.timeLeft);
  $("hud-cash").textContent = state.cash;
  $("hud-served").textContent = state.served;

  if (state.currentCustomer && !state.shiftEnding) {
    $("hud-order-group").classList.remove("hidden");
    $("hud-order-text").textContent = MENU[state.orderKey].name.toUpperCase();
  } else {
    $("hud-order-group").classList.add("hidden");
  }

  const ratio = Math.max(0, Math.min(1, state.patience / PATIENCE_DURATION));
  const fill = $("patience-fill");
  fill.style.width = `${ratio * 100}%`;
  if (ratio > 0.6) fill.style.backgroundColor = "var(--ok)";
  else if (ratio > 0.25) fill.style.backgroundColor = "var(--warn)";
  else fill.style.backgroundColor = "var(--bad)";
}

/* =========================================================
   MÜŞTERİ & VARDİYA AKIŞI
   ========================================================= */
function startGame() {
  audio.startMusic();
  audio.click();
  ensureFxLayer();

  Object.assign(state, {
    running: true,
    timeLeft: SHIFT_DURATION,
    cash: 0,
    served: 0,
    repairSpent: 0,
    totalTipEarned: 0,
    customerIndex: 0,
    beansLeft: 2,
    grinderBroken: false,
    grinderRepairClicks: 0,
    cimbaliBroken: false,
    cimbaliRepairClicks: 0,
    shiftEnding: false,
    paymentOpen: false,
    readyCupForCustomer: null,
    readyCupType: null
  });

  $("start-overlay").classList.add("hidden");
  $("end-overlay").classList.add("hidden");
  $("payment-overlay").classList.add("hidden");
  $("hud-bar").classList.remove("hidden");
  toggleRecipeNote(false);

  spawnCustomer();

  clearInterval(mainLoopId);
  mainLoopId = setInterval(tick, 250);
}

function tick() {
  if (!state.running) return;

  if (state.timeLeft > 0) {
    state.timeLeft = Math.max(0, state.timeLeft - 0.25);
    if (state.timeLeft === 0) {
      state.shiftEnding = true;
      showToast("Süre doldu! Mevcut müşteriyi tamamla.", 3000);
    }
  }

  if (!state.patiencePaused && !state.paymentOpen && state.currentCustomer) {
    state.patience = Math.max(0, state.patience - 0.25);
    if (state.patience === 0) {
      audio.warn();
      state.patiencePaused = true;
      showToast("Müşteri sabırsızlanıp dükkândan ayrıldı!", 2500);
      resetBarStation();
      switchScene("customer");
      setTimeout(() => {
        if (state.shiftEnding) endShift();
        else spawnCustomer();
      }, 900);
    }
  }

  updateHUD();
}

function spawnCustomer() {
  if (state.shiftEnding) {
    endShift();
    return;
  }

  const cust = CUSTOMERS[state.customerIndex % CUSTOMERS.length];
  const orderKeys = ["espresso", "americano", "latte"];
  const orderKey = state.customerIndex < 3
    ? orderKeys[state.customerIndex]
    : orderKeys[Math.floor(Math.random() * orderKeys.length)];

  state.customerIndex++;
  state.currentCustomer = cust;
  state.orderKey = orderKey;
  state.orderAccepted = false;
  state.patience = PATIENCE_DURATION;
  state.patiencePaused = false;
  state.readyCupForCustomer = null;
  state.readyCupType = null;
  state.latteArtBonus = 0;
  toggleRecipeNote(false);

  if (state.served >= 2 && !state.cimbaliBroken && !state.grinderBroken) {
    const r = Math.random();
    if (r < 0.2) {
      state.cimbaliBroken = true;
      state.cimbaliRepairClicks = 0;
    } else if (r < 0.36) {
      state.grinderBroken = true;
      state.grinderRepairClicks = 0;
    }
  }

  resetBarStation();

  const custImg = $("customer-img");
  custImg.src = cust.img;
  custImg.className = `customer-${cust.id}`;
  $("customer-name").textContent = cust.name;
  $("order-chip").textContent = MENU[orderKey].name.toUpperCase();
  $("customer-dialogue").textContent = cust.orders[orderKey];
  $("speech-bubble").classList.remove("hidden");
  $("order-actions").classList.remove("hidden");
  $("customer-counter-cup").classList.add("hidden");
  $("customer-drag-hint").classList.add("hidden");
  $("customer-drop-zone").classList.remove("drop-active", "drop-hover");

  switchScene("customer");
  updateHUD();
}

function acceptOrder() {
  if (!state.currentCustomer || state.orderAccepted) return;
  audio.click();
  state.orderAccepted = true;
  $("order-actions").classList.add("hidden");
  switchScene("bar");
  renderBar();
}

function resetBarStation() {
  state.animToken++;
  clearFx();

  state.cupType = null;
  state.cupStage = null;
  state.cupAt = "counter";
  state.portafilter = "bos";
  state.pitcherFull = false;
  state.milkSteamed = false;
  state.isSteaming = false;
  state.latteArtBonus = 0;
  state.isBrewing = false;
  state.isAnimating = false;

  $("grinder-zone").classList.remove("grinding");
  $("temper-zone").classList.remove("tamping");
  $("cimbali-zone").classList.remove("working");
  $("coffee-bag-zone").classList.remove("pouring-beans");
  $("milk-box-zone").classList.remove("pouring-milk");

  const pfZone = $("portafilter-zone");
  pfZone.classList.remove("attaching", "locking", "unlocking", "detaching", "knocking");
  pfZone.style.left = "";
  pfZone.style.bottom = "";
  pfZone.style.width = "";
  pfZone.style.height = "";
  pfZone.style.transform = "";

  const cupZone = $("active-cup-zone");
  cupZone.classList.remove("no-transition", "cup-flying", "cup-land", "at-espresso", "at-water");
  cupZone.style.left = "";
  cupZone.style.bottom = "";
  cupZone.style.top = "";
  cupZone.style.width = "";
  cupZone.style.height = "";
  cupZone.style.transform = "";

  $("brew-progress-wrap").classList.add("hidden");
  $("brew-progress-fill").style.width = "0%";
  renderBar();
}

/* =========================================================
   BAR HAZIRLIK EKRANI GÖRÜNÜM & ADIM REHBERİ
   ========================================================= */
function clearHighlights() {
  document.querySelectorAll(".highlight").forEach((el) => el.classList.remove("highlight"));
}

function renderBar() {
  clearHighlights();

  const busy = isBusy();

  const gImg = $("grinder-img");
  const gBadge = $("grinder-badge");
  if (state.grinderBroken) {
    gImg.src = "img/ogutucu-ariza.png";
    gBadge.textContent = `TAMİR ${state.grinderRepairClicks}/${REPAIR_CLICKS_REQUIRED}`;
    gBadge.classList.remove("hidden");
    if (!busy) $("grinder-zone").classList.add("highlight");
  } else if (state.beansLeft <= 0) {
    gImg.src = "img/ogutucu-az-uyari.png";
    gBadge.textContent = "ÇEKİRDEK EKLE!";
    gBadge.classList.remove("hidden");
    if (!busy) $("coffee-bag-zone").classList.add("highlight");
  } else {
    gImg.src = "img/ogutucu-normal.png";
    gBadge.classList.add("hidden");
  }

  const isLockedInCimbali = state.portafilter === "templenmis";

  const cImg = $("cimbali-img");
  const cBadge = $("cimbali-badge");
  if (state.cimbaliBroken) {
    cImg.src = isLockedInCimbali ? "img/cimbali-ariza-takili.png" : "img/cimbali-ariza.png";
    cBadge.textContent = `TAMİR ${state.cimbaliRepairClicks}/${REPAIR_CLICKS_REQUIRED}`;
    cBadge.classList.remove("hidden");
    if (!busy) $("cimbali-zone").classList.add("highlight");
  } else {
    cImg.src = isLockedInCimbali ? "img/cimbali-normal-takili.png" : "img/cimbali-normal.png";
    cBadge.classList.add("hidden");
  }

  const pfZone = $("portafilter-zone");
  const pfMap = {
    bos: "img/portofiltre-bos.png",
    ogutulmus: "img/portofiltre-ogutulmus.png",
    templenmis: "img/portofiltre-templenmis.png",
    kullanilmis: "img/portofiltre-templenmis.png"
  };
  $("portafilter-img").src = pfMap[state.portafilter];
  pfZone.classList.toggle("hidden", isLockedInCimbali);
  if (
    !pfZone.classList.contains("attaching") &&
    !pfZone.classList.contains("locking") &&
    !pfZone.classList.contains("unlocking") &&
    !pfZone.classList.contains("detaching") &&
    !pfZone.classList.contains("knocking")
  ) {
    pfZone.classList.toggle("at-grinder", state.portafilter === "bos");
    pfZone.classList.toggle("at-tamp", state.portafilter === "ogutulmus" || state.portafilter === "kullanilmis");
    pfZone.classList.toggle("at-cimbali", isLockedInCimbali);
  }
  pfZone.classList.toggle("used", state.portafilter === "kullanilmis");

  const knockboxZone = $("knockbox-zone");
  const needsKnock = state.portafilter === "kullanilmis";
  knockboxZone.classList.toggle("active", needsKnock);
  if (!busy && needsKnock) knockboxZone.classList.add("highlight");

  const pitcherZone = $("pitcher-zone");
  $("pitcher-img").src = state.pitcherFull ? "img/pitcher-dolu.png" : "img/pitcher-bos.png";
  pitcherZone.classList.toggle("steaming", state.isSteaming);
  pitcherZone.classList.toggle("steamed", state.pitcherFull && state.milkSteamed);

  const cupZone = $("active-cup-zone");
  const trashBtn = $("btn-trash-cup");
  if (state.cupType && state.cupStage) {
    cupZone.classList.remove("hidden");
    cupZone.classList.toggle("at-espresso", state.cupAt === "espresso");
    cupZone.classList.toggle("at-water", state.cupAt === "water");
    $("active-cup-img").src = MENU[state.cupType][state.cupStage];
    trashBtn.classList.remove("hidden");
  } else {
    cupZone.classList.add("hidden");
    cupZone.classList.remove("at-espresso", "at-water");
    trashBtn.classList.add("hidden");
  }

  const serveZone = $("serving-zone");
  const isCupReady = state.cupStage === "hazir" && !needsKnock && !busy;
  serveZone.classList.toggle("ready", isCupReady);
  $("serving-label").textContent = isCupReady ? "BURAYA KOY (MÜŞTERİYE GEÇ)" : "SERVİS ALANI";

  const guide = $("step-guide");
  if (state.grinderBroken) {
    guide.textContent = "Öğütücü arızalı! Tıklayarak tamir et (-₺10)";
  } else if (state.cimbaliBroken) {
    guide.textContent = "Cimbali arızalı! Tıklayarak tamir et (-₺10)";
  } else if (state.isSteaming) {
    guide.textContent = "Süt ısıtılıyor ve köpürtülüyor...";
  } else if (needsKnock) {
    guide.textContent = "Tamp tezgâhındaki çekmeceye dokunup portafiltreyi boşalt";
  } else if (!state.cupType) {
    guide.textContent = `Adım 1: Sağ üstten ${MENU[state.orderKey].name} fincanı seç`;
    if (!busy) $(`cup-shelf-${state.orderKey}`).classList.add("highlight");
  } else if (state.cupStage === "bos") {
    if (state.beansLeft <= 0 && state.portafilter === "bos") {
      guide.textContent = "Çekirdek azaldı! Kahve poşetini öğütücüye sürükle veya tıkla";
    } else if (state.portafilter === "bos") {
      guide.textContent = "Adım 2: Öğütücüye veya portafiltreye tıkla (kahve öğüt)";
      if (!busy) $("grinder-zone").classList.add("highlight");
    } else if (state.portafilter === "ogutulmus") {
      guide.textContent = "Adım 3: Temper'a tıkla (kahveyi sıkıştır)";
      if (!busy) $("temper-zone").classList.add("highlight");
    } else {
      guide.textContent = "Adım 4: Cimbali makinesine tıkla (espresso çek)";
      if (!busy) $("cimbali-zone").classList.add("highlight");
    }
  } else if (state.cupStage === "espresso") {
    if (state.cupType === "americano") {
      guide.textContent = "Adım 5: Cimbali'ye tekrar tıkla (sıcak su ekle)";
      if (!busy) $("cimbali-zone").classList.add("highlight");
    } else if (state.cupType === "latte") {
      if (!state.pitcherFull) {
        guide.textContent = "Adım 5: Süt kutusuna tıkla (pitcher doldur)";
        if (!busy) $("milk-box-zone").classList.add("highlight");
      } else if (!state.milkSteamed) {
        guide.textContent = "Adım 6: Pitcher'ı Cimbali'ye sürükle veya Cimbali'ye tıkla (sütü ısıt)";
        if (!busy) {
          $("pitcher-zone").classList.add("highlight");
          $("cimbali-zone").classList.add("highlight");
        }
      } else {
        guide.textContent = "Adım 7: Pitcher'a tıkla (köpürt & Latte Art çiz)";
        if (!busy) $("pitcher-zone").classList.add("highlight");
      }
    }
  } else if (state.cupStage === "hazir") {
    guide.textContent = "Hazır! Fincanı sağ alttaki çizgili alana sürükle veya tıkla";
    if (!busy) $("active-cup-zone").classList.add("highlight");
  }

  syncStepGuideVisibility();
}

/* =========================================================
   BAR ETKİLEŞİMLERİ (ANİMASYONLU)
   ========================================================= */
function selectCup(type) {
  if (isBusy()) return;
  if (state.cupStage && state.cupStage !== "bos") {
    showToast("Önce bu fincanı servis et veya 'Fincanı Dök'e bas!");
    return;
  }
  audio.click();
  const token = state.animToken;

  const shelfEl = $(`cup-shelf-${type}`);
  const stageRect = $("game-stage").getBoundingClientRect();
  const shelfRect = shelfEl.getBoundingClientRect();
  const cupZone = $("active-cup-zone");

  state.isAnimating = true;
  state.cupType = type;
  state.cupStage = "bos";
  state.cupAt = "counter";
  $("active-cup-img").src = MENU[type].bos;
  clearHighlights();

  cupZone.classList.remove("hidden", "at-espresso", "at-water", "cup-land");
  cupZone.classList.add("no-transition", "cup-flying");
  cupZone.style.left = `${((shelfRect.left - stageRect.left) / stageRect.width) * 100}%`;
  cupZone.style.bottom = `${((stageRect.bottom - shelfRect.bottom) / stageRect.height) * 100}%`;
  cupZone.style.width = `${(shelfRect.width / stageRect.width) * 100}%`;
  cupZone.style.height = `${(shelfRect.height / stageRect.height) * 100}%`;
  cupZone.style.transform = "scale(0.85)";
  void cupZone.offsetWidth;

  cupZone.classList.remove("no-transition");
  cupZone.style.left = "";
  cupZone.style.bottom = "";
  cupZone.style.width = "";
  cupZone.style.height = "";
  cupZone.style.transform = "";

  if (type !== state.orderKey) {
    showToast(`Dikkat: Müşteri ${MENU[state.orderKey].name} istedi!`);
  }

  setTimeout(() => {
    if (token !== state.animToken) return;
    cupZone.classList.remove("cup-flying");
    pulseCupBounce();
    state.isAnimating = false;
    renderBar();
  }, 470);
}

// Kahve çekirdeği dökme animasyonu
function refillBeans() {
  if (isBusy()) return;
  if (state.beansLeft > 0) {
    showToast("Öğütücüde hâlâ çekirdek var.");
    return;
  }

  const token = state.animToken;
  state.isAnimating = true;
  clearHighlights();

  const bag = $("coffee-bag-zone");
  bag.classList.remove("pouring-beans");
  void bag.offsetWidth;
  bag.classList.add("pouring-beans");

  let beansTimer = null;
  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.beans();
    beansTimer = registerFxInterval(setInterval(() => {
      if (token !== state.animToken) {
        clearInterval(beansTimer);
        return;
      }
      spawnBeansBurst(13.6, 15.2);
    }, 105));
  }, 260);

  setTimeout(() => {
    if (beansTimer) clearInterval(beansTimer);
  }, 880);

  setTimeout(() => {
    if (token !== state.animToken) return;
    bag.classList.remove("pouring-beans");
    state.beansLeft = 3;
    state.isAnimating = false;
    showToast("Çekirdek dolduruldu!");
    renderBar();
  }, 1180);
}

// Öğütücüden kahve çekilmesi — daha uzun dökülüp portafiltre yavaşça dolsun
function handleGrinderClick() {
  if (isBusy()) return;
  if (state.grinderBroken) {
    repairMachine("grinder");
    return;
  }
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce tamp tezgâhındaki çekmeceye dokunup portafiltreyi boşalt!");
    return;
  }
  if (state.beansLeft <= 0) {
    showToast("Önce kahve poşetini öğütücüye sürükle veya tıkla!");
    audio.warn();
    return;
  }
  if (state.portafilter !== "bos") {
    showToast("Portafiltre zaten dolu! Temper'a tıkla.");
    return;
  }

  const token = state.animToken;
  state.isAnimating = true;
  state.beansLeft--;
  clearHighlights();
  audio.grind();

  const grinder = $("grinder-zone");
  grinder.classList.add("grinding");

  const layer = ensureFxLayer();
  const mound = document.createElement("div");
  mound.className = "fx-pf-mound";
  layer.appendChild(mound);
  requestAnimationFrame(() => mound.classList.add("filling"));

  const grindTimer = registerFxInterval(setInterval(() => {
    if (token !== state.animToken) {
      clearInterval(grindTimer);
      return;
    }
    spawnGroundsBurst(10.8, 40.5);
  }, 75));

  // Yarıda portafiltre dolu görseline yumuşak geçiş
  setTimeout(() => {
    if (token !== state.animToken) return;
    $("portafilter-img").src = "img/portofiltre-ogutulmus.png";
  }, 950);

  setTimeout(() => {
    clearInterval(grindTimer);
    mound.remove();
    if (token !== state.animToken) return;
    grinder.classList.remove("grinding");
    state.portafilter = "ogutulmus";
    renderBar();

    setTimeout(() => {
      if (token !== state.animToken) return;
      spawnTampDust(8.5, 79);
      state.isAnimating = false;
      showToast("Kahve öğütüldü ve tamp yuvasına alındı!");
      renderBar();
    }, 430);
  }, 1800);
}

// Templenme + Portafiltreyi Cimbali'ye takma + Fincanı Cimbali'ye koyma
function handleTemperClick() {
  if (isBusy()) return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Kullanılmış posa var! Önce çekmeceye dokunup boşalt.");
    return;
  }
  if (state.portafilter === "bos") {
    showToast("Önce portafiltreye kahve öğüt!");
    return;
  }
  if (state.portafilter === "templenmis") {
    showToast("Kahve zaten templendi, Cimbali'ye tıkla!");
    return;
  }

  const token = state.animToken;
  state.isAnimating = true;
  clearHighlights();

  const temper = $("temper-zone");
  temper.classList.remove("tamping");
  void temper.offsetWidth;
  temper.classList.add("tamping");

  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.tamp();
    spawnTampDust(8.7, 77.5);
  }, 350);

  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.tamp();
    spawnTampDust(8.7, 78);
  }, 760);

  setTimeout(() => {
    if (token !== state.animToken) return;
    temper.classList.remove("tamping");
    attachPortafilterToCimbali(token);
  }, 1120);
}

function attachPortafilterToCimbali(token) {
  const pfZone = $("portafilter-zone");
  $("portafilter-img").src = "img/portofiltre-templenmis.png";
  void pfZone.offsetWidth;

  pfZone.classList.remove("at-tamp", "at-grinder");
  pfZone.classList.add("at-cimbali", "attaching");

  setTimeout(() => {
    if (token !== state.animToken) return;
    pfZone.classList.remove("attaching");
    pfZone.classList.add("locking");
    audio.lock();
    spawnPopRing(43, 39.5);

    setTimeout(() => {
      if (token !== state.animToken) return;
      pfZone.classList.remove("locking");
      state.portafilter = "templenmis";
      renderBar();

      if (state.cupType && state.cupStage === "bos" && state.cupAt === "counter") {
        setTimeout(() => {
          if (token !== state.animToken) return;
          moveCupTo("espresso", token, () => {
            state.isAnimating = false;
            showToast("Portafiltre takıldı ve fincan hazır! Cimbali'ye tıkla.");
            renderBar();
          });
        }, 160);
      } else {
        state.isAnimating = false;
        showToast("Kahve sıkıştırıldı ve Cimbali'ye takıldı!");
        renderBar();
      }
    }, 330);
  }, 700);
}

// Portafiltreyi Cimbali'den çekip tamp istasyonuna koyma animasyonu
function detachPortafilterToTamp(token, onDone) {
  const pfZone = $("portafilter-zone");
  const cImg = $("cimbali-img");

  cImg.src = state.cimbaliBroken ? "img/cimbali-ariza.png" : "img/cimbali-normal.png";
  $("portafilter-img").src = "img/portofiltre-templenmis.png";
  pfZone.classList.remove("hidden", "at-tamp", "at-grinder");
  pfZone.classList.add("at-cimbali", "used", "unlocking");
  audio.unlock();

  setTimeout(() => {
    if (token !== state.animToken) return;
    pfZone.classList.remove("unlocking", "at-cimbali");
    pfZone.classList.add("at-tamp", "detaching");

    setTimeout(() => {
      if (token !== state.animToken) return;
      pfZone.classList.remove("detaching");
      state.portafilter = "kullanilmis";
      if (onDone) onDone();
    }, 660);
  }, 330);
}

// Posa dökme ve çekmece açılma animasyonu
function handleKnockboxClick() {
  if (isBusy()) return;
  if (state.portafilter !== "kullanilmis") {
    showToast("Portafiltrede boşaltılacak posa yok.");
    return;
  }

  const token = state.animToken;
  state.isAnimating = true;
  clearHighlights();

  const drawer = showOpenDrawer();
  const pfZone = $("portafilter-zone");

  setTimeout(() => {
    if (token !== state.animToken) {
      closeOpenDrawer(drawer);
      return;
    }
    pfZone.classList.remove("knocking");
    void pfZone.offsetWidth;
    pfZone.classList.add("knocking");

    setTimeout(() => {
      if (token !== state.animToken) return;
      audio.knock();
      spawnTampDust(11.5, 86.5);
      spawnGroundsBurst(11.5, 84.5);
    }, 340);

    setTimeout(() => {
      if (token !== state.animToken) return;
      audio.knock();
      spawnTampDust(11.5, 86.5);
    }, 590);

    setTimeout(() => {
      if (token !== state.animToken) return;
      pfZone.classList.remove("knocking");
      closeOpenDrawer(drawer);

      setTimeout(() => {
        if (token !== state.animToken) return;
        state.portafilter = "bos";
        state.isAnimating = false;
        showToast("Posa boşaltıldı! Portafiltre öğütücüye döndü.");
        renderBar();
      }, 280);
    }, 880);
  }, 240);
}

// Cimbali'den espresso dökülmesi + Americano sıcak su koyma
function handleCimbaliClick() {
  if (isBusy()) return;
  if (state.cimbaliBroken) {
    repairMachine("cimbali");
    return;
  }
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce tamp tezgâhındaki çekmeceye dokunup portafiltreyi boşalt!");
    return;
  }
  if (!state.cupType) {
    showToast("Önce sağ üstten fincan seç!");
    return;
  }

  // Americano sıcak su akışı
  if (state.cupType === "americano" && state.cupStage === "espresso") {
    const token = state.animToken;
    state.isAnimating = true;
    clearHighlights();

    moveCupTo("water", token, () => {
      audio.water();
      $("cimbali-zone").classList.add("working");
      const stopWater = startStreamEffect("water", token);

      runProgress(1000, () => {
        stopWater();
        $("cimbali-zone").classList.remove("working");
        if (token !== state.animToken) return;

        state.cupStage = "hazir";
        $("active-cup-img").src = MENU.americano.hazir;
        pulseCupBounce();

        setTimeout(() => {
          if (token !== state.animToken) return;
          moveCupTo("counter", token, () => {
            state.isAnimating = false;
            audio.bell();
            showToast("Americano hazır! Çizgili alana koy.");
            renderBar();
          });
        }, 280);
      });
    });
    return;
  }

  // Latte süt ısıtma kısayolu
  if (state.cupType === "latte" && state.cupStage === "espresso") {
    if (!state.pitcherFull) {
      showToast("Önce süt kutusuna tıkla ve pitcher'ı doldur!");
      return;
    }
    if (!state.milkSteamed) {
      handleSteamMilk();
      return;
    }
  }

  if (state.cupStage !== "bos") {
    showToast("Bu fincan için Cimbali işlemi tamamlandı.");
    return;
  }

  if (state.portafilter !== "templenmis") {
    showToast("Önce kahveyi öğütüp temple!");
    return;
  }

  // Espresso çekimi + sonrasında fincanın ve portafiltrenin geri dönmesi
  const token = state.animToken;
  state.isAnimating = true;
  clearHighlights();

  moveCupTo("espresso", token, () => {
    audio.brew();
    $("cimbali-zone").classList.add("working");
    const stopEspresso = startStreamEffect("espresso", token);

    runProgress(1300, () => {
      stopEspresso();
      $("cimbali-zone").classList.remove("working");
      if (token !== state.animToken) return;

      const nextStage = state.cupType === "espresso" ? "hazir" : "espresso";
      state.cupStage = nextStage;
      $("active-cup-img").src = MENU[state.cupType][nextStage];
      pulseCupBounce();

      setTimeout(() => {
        if (token !== state.animToken) return;
        moveCupTo("counter", token, () => {
          detachPortafilterToTamp(token, () => {
            state.isAnimating = false;
            audio.bell();
            showToast("Espresso çekildi! Çekmeceye dokunup portafiltreyi boşalt.");
            renderBar();
          });
        });
      }, 280);
    });
  });
}

function runProgress(duration, onDone) {
  const token = state.animToken;
  state.isBrewing = true;
  const wrap = $("brew-progress-wrap");
  const fill = $("brew-progress-fill");
  wrap.classList.remove("hidden");
  fill.style.transition = "none";
  fill.style.width = "0%";
  requestAnimationFrame(() => {
    fill.style.transition = `width ${duration}ms linear`;
    fill.style.width = "100%";
  });
  setTimeout(() => {
    state.isBrewing = false;
    wrap.classList.add("hidden");
    fill.style.width = "0%";
    if (token !== state.animToken) return;
    onDone();
  }, duration + 40);
}

function repairMachine(which) {
  audio.repair();
  if (which === "grinder") {
    state.grinderRepairClicks++;
    if (state.grinderRepairClicks >= REPAIR_CLICKS_REQUIRED) {
      state.grinderBroken = false;
      state.grinderRepairClicks = 0;
      applyRepairCost();
      spawnPopRing(13.5, 36);
      showToast("Öğütücü tamir edildi!");
    }
  } else {
    state.cimbaliRepairClicks++;
    if (state.cimbaliRepairClicks >= REPAIR_CLICKS_REQUIRED) {
      state.cimbaliBroken = false;
      state.cimbaliRepairClicks = 0;
      applyRepairCost();
      spawnPopRing(47.5, 39);
      showToast("Cimbali tamir edildi!");
    }
  }
  renderBar();
}

function applyRepairCost() {
  const cost = Math.min(state.cash, REPAIR_COST);
  state.cash -= cost;
  state.repairSpent += cost;
  updateHUD();
}

// Süt boşaltma animasyonu
function handleMilkClick() {
  if (isBusy()) return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce tamp tezgâhındaki çekmeceye dokunup portafiltreyi boşalt!");
    return;
  }
  if (state.pitcherFull) {
    showToast(state.milkSteamed ? "Pitcher zaten sıcak süt dolu!" : "Pitcher dolu! Şimdi Cimbali'de sütü ısıt.");
    return;
  }

  const token = state.animToken;
  state.isAnimating = true;
  clearHighlights();

  const milkBox = $("milk-box-zone");
  milkBox.classList.remove("pouring-milk");
  void milkBox.offsetWidth;
  milkBox.classList.add("pouring-milk");

  let streamEl = null;
  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.milk();
    const layer = ensureFxLayer();
    streamEl = document.createElement("div");
    streamEl.className = "fx-milk-stream";
    layer.appendChild(streamEl);
  }, 280);

  setTimeout(() => {
    if (streamEl) {
      streamEl.classList.add("retract");
      setTimeout(() => streamEl.remove(), 220);
    }
    if (token !== state.animToken) return;
    state.pitcherFull = true;
    state.milkSteamed = false;
    $("pitcher-img").src = "img/pitcher-dolu.png";
  }, 880);

  setTimeout(() => {
    if (token !== state.animToken) return;
    milkBox.classList.remove("pouring-milk");
    state.isAnimating = false;
    showToast("Pitcher soğuk süt ile dolduruldu! Şimdi Cimbali'de ısıt.");
    renderBar();
  }, 1180);
}

// Latte süt ısıtma ve köpürtme animasyonu
function handleSteamMilk() {
  if (isBusy()) return;
  if (state.cimbaliBroken) {
    repairMachine("cimbali");
    return;
  }
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce tamp tezgâhındaki çekmeceye dokunup portafiltreyi boşalt!");
    return;
  }
  if (!state.pitcherFull) {
    showToast("Önce süt kutusuna tıklayıp pitcher'ı doldur!");
    return;
  }
  if (state.milkSteamed) {
    showToast("Süt zaten ısındı! Pitcher'a tıklayıp Latte Art çiz.");
    return;
  }
  if (state.cupType !== "latte" || state.cupStage !== "espresso") {
    showToast("Önce Latte fincanına espresso çek!");
    return;
  }

  const token = state.animToken;
  state.isAnimating = true;
  state.isSteaming = true;
  renderBar();

  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.steam();

    const steamTimer = registerFxInterval(setInterval(() => {
      if (token !== state.animToken || !state.isSteaming) {
        clearInterval(steamTimer);
        return;
      }
      spawnSteamPuff(51.8, 46.2, 16);
      if (Math.random() < 0.65) {
        spawnSteamPuff(53.4, 48.0, 12);
      }
    }, 135));

    runProgress(1250, () => {
      clearInterval(steamTimer);
      if (token !== state.animToken) return;
      state.isSteaming = false;
      state.milkSteamed = true;
      renderBar();

      setTimeout(() => {
        if (token !== state.animToken) return;
        spawnSteamPuff(65.5, 49.5, 13);
        setTimeout(() => {
          if (token === state.animToken) spawnSteamPuff(66.2, 48.5, 11);
        }, 190);
        state.isAnimating = false;
        audio.bell();
        showToast("Süt ısındı! Pitcher'a tıklayıp Latte Art çiz.");
        renderBar();
      }, 420);
    });
  }, 360);
}

function handlePitcherClick() {
  if (isBusy()) return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce tamp tezgâhındaki çekmeceye dokunup portafiltreyi boşalt!");
    return;
  }
  if (!state.pitcherFull) {
    showToast("Önce süt kutusuna tıklayıp pitcher'ı doldur!");
    return;
  }
  if (state.cupType !== "latte" || state.cupStage !== "espresso") {
    showToast("Önce Latte fincanına espresso çek!");
    return;
  }
  if (!state.milkSteamed) {
    showToast("Önce pitcher'ı Cimbali'ye sürükle veya Cimbali'ye tıkla (sütü ısıt)!");
    return;
  }
  audio.milk();
  openLatteArtModal();
}

/* =========================================================
   LATTE ART ÇİZİM (CANVAS)
   ========================================================= */
const latteCanvas = $("latte-canvas");
const lctx = latteCanvas.getContext("2d");
let isDrawingLatte = false;
let lattePoints = 0;

function resetLatteCanvas() {
  lattePoints = 0;
  lctx.fillStyle = "#5C3D28";
  lctx.fillRect(0, 0, 320, 320);

  lctx.beginPath();
  lctx.arc(160, 160, 138, 0, Math.PI * 2);
  lctx.fillStyle = "#7D5236";
  lctx.fill();
  lctx.lineWidth = 4;
  lctx.strokeStyle = "#3E2616";
  lctx.stroke();

  lctx.strokeStyle = "rgba(250, 243, 232, 0.25)";
  lctx.lineWidth = 2;
  lctx.beginPath();
  lctx.moveTo(160, 215);
  lctx.bezierCurveTo(90, 165, 95, 95, 160, 135);
  lctx.bezierCurveTo(225, 95, 230, 165, 160, 215);
  lctx.stroke();
}

function openLatteArtModal() {
  resetLatteCanvas();
  $("latte-overlay").classList.remove("hidden");
}

function canvasPos(e) {
  const rect = latteCanvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * latteCanvas.width,
    y: ((e.clientY - rect.top) / rect.height) * latteCanvas.height
  };
}

latteCanvas.addEventListener("pointerdown", (e) => {
  isDrawingLatte = true;
  const p = canvasPos(e);
  lctx.beginPath();
  lctx.moveTo(p.x, p.y);
  lctx.strokeStyle = "#FAF3E8";
  lctx.lineWidth = 18;
  lctx.lineCap = "round";
  lctx.lineJoin = "round";
});

latteCanvas.addEventListener("pointermove", (e) => {
  if (!isDrawingLatte) return;
  const p = canvasPos(e);
  lctx.lineTo(p.x, p.y);
  lctx.stroke();
  lattePoints++;
});

window.addEventListener("pointerup", () => { isDrawingLatte = false; });

$("btn-latte-clear").addEventListener("click", () => {
  audio.click();
  resetLatteCanvas();
});

$("btn-latte-done").addEventListener("click", () => {
  state.latteArtBonus = lattePoints >= 12 ? 20 : 0;
  state.pitcherFull = false;
  state.milkSteamed = false;
  state.cupStage = "hazir";
  state.cupAt = "counter";
  $("latte-overlay").classList.add("hidden");
  audio.bell();
  renderBar();
  pulseCupBounce();
  spawnPopRing(48.5, 76.5);
  showToast(state.latteArtBonus > 0 ? "Harika desen! (+₺20 bonus)" : "Latte hazır! Çizgili alana koy.");
});

/* =========================================================
   SERVİS ALANI -> MÜŞTERİ TEZGÂHI GEÇİŞİ
   ========================================================= */
function moveCupToCustomerCounter() {
  if (isBusy()) return;
  if (state.cupStage !== "hazir") {
    showToast("Önce içeceği tamamen hazırla!");
    return;
  }
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Servis etmeden önce çekmeceye dokunup portafiltreyi boşalt!");
    return;
  }
  audio.bell();
  toggleRecipeNote(false);
  state.readyCupForCustomer = MENU[state.cupType].hazir;
  state.readyCupType = state.cupType;

  $("customer-cup-img").src = state.readyCupForCustomer;
  const cupEl = $("customer-counter-cup");
  cupEl.style.left = "";
  cupEl.style.bottom = "";
  cupEl.style.top = "";
  cupEl.classList.remove("hidden");
  $("customer-drag-hint").classList.remove("hidden");
  $("customer-drop-zone").classList.add("drop-active");
  $("customer-dialogue").textContent = "Harika kokuyor! Tezgâhtan bana doğru sürükler misin?";

  switchScene("customer");
}

/* =========================================================
   ÖDEME DİYALOĞU
   ========================================================= */
function deliverCoffeeToCustomer() {
  if (!state.readyCupForCustomer || state.paymentOpen) return;
  audio.cash();
  state.patiencePaused = true;
  state.paymentOpen = true;
  toggleRecipeNote(false);

  $("customer-counter-cup").classList.add("hidden");
  $("customer-drag-hint").classList.add("hidden");
  $("customer-drop-zone").classList.remove("drop-active", "drop-hover");

  const correct = state.readyCupType === state.orderKey;
  const basePrice = MENU[state.orderKey].price;
  const ratio = state.patience / PATIENCE_DURATION;

  let tierText = "";
  let tip = 0;
  let reaction = "";

  if (!correct) {
    tierText = "Yanlış İçecek Kesintisi";
    tip = -Math.round(basePrice * 0.4);
    reaction = `Ama ben ${MENU[state.orderKey].name} istemiştim... Bu ${MENU[state.readyCupType].name} olmuş.`;
  } else if (ratio > 0.6) {
    tierText = "Yüksek Sabır Bahşişi (Yeşil)";
    tip = 25;
    reaction = state.currentCustomer.happy;
  } else if (ratio > 0.25) {
    tierText = "Standart Bahşiş (Turuncu)";
    tip = 10;
    reaction = state.currentCustomer.meh;
  } else {
    tierText = "Geç Servis (Kırmızı)";
    tip = 0;
    reaction = state.currentCustomer.angry;
  }

  const artBonus = correct ? state.latteArtBonus : 0;
  const total = Math.max(20, basePrice + tip + artBonus);

  state.cash += total;
  state.served++;
  state.totalTipEarned += Math.max(0, tip) + artBonus;
  updateHUD();

  $("payment-title").textContent = correct ? "Ödeme Hazır!" : "Sipariş Uyuşmadı";
  $("payment-text").textContent = `"${reaction}"`;

  let html = `
    <div class="payment-row"><span>${MENU[state.orderKey].name} Taban Fiyat</span><strong>₺${basePrice}</strong></div>
    <div class="payment-row"><span>${tierText}</span><strong>${tip >= 0 ? "+" : ""}₺${tip}</strong></div>
  `;
  if (artBonus > 0) {
    html += `<div class="payment-row"><span>Latte Art Bonusu</span><strong>+₺${artBonus}</strong></div>`;
  }
  html += `<div class="payment-row total"><span>Toplam Kazanç</span><strong>₺${total}</strong></div>`;
  $("payment-breakdown").innerHTML = html;

  $("payment-overlay").classList.remove("hidden");
}

function collectPayment() {
  audio.click();
  state.paymentOpen = false;
  $("payment-overlay").classList.add("hidden");
  if (state.shiftEnding) {
    endShift();
  } else {
    spawnCustomer();
  }
}

function endShift() {
  state.running = false;
  clearInterval(mainLoopId);
  clearFx();
  toggleRecipeNote(false);
  $("end-stats").innerHTML = `
    <div class="payment-row"><span>Vardiya Süresi</span><strong>05:00</strong></div>
    <div class="payment-row"><span>Servis Edilen Müşteri</span><strong>${state.served} kişi</strong></div>
    <div class="payment-row"><span>Toplam Bahşiş / Bonus</span><strong>₺${state.totalTipEarned}</strong></div>
    <div class="payment-row"><span>Tamir Gideri</span><strong>-₺${state.repairSpent}</strong></div>
    <div class="payment-row total"><span>Toplam Kasa</span><strong>₺${state.cash}</strong></div>
  `;
  $("end-overlay").classList.remove("hidden");
}

/* =========================================================
   EVRENSEL SÜRÜKLE-BIRAK (Mouse + Mobil Dokunmatik)
   ========================================================= */
function makeDraggable(el, targetEl, { canStart, onDrop, onClick }) {
  let dragging = false;
  let moved = false;
  let startX = 0, startY = 0;
  let origLeft = 0, origTop = 0;
  const stage = $("game-stage");

  el.addEventListener("pointerdown", (e) => {
    if (canStart && !canStart()) return;
    e.preventDefault();
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;

    const stageRect = stage.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    origLeft = elRect.left - stageRect.left;
    origTop = elRect.top - stageRect.top;

    const onMove = (ev) => {
      if (!dragging) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (Math.hypot(dx, dy) > 8) moved = true;
      if (!moved) return;

      el.classList.add("dragging");
      el.style.left = `${origLeft + dx}px`;
      el.style.top = `${origTop + dy}px`;
      el.style.bottom = "auto";

      const hit = isOverlapping(el, targetEl);
      targetEl.classList.toggle("drop-hover", hit);
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);

      const hit = moved && isOverlapping(el, targetEl);
      el.classList.remove("dragging");
      targetEl.classList.remove("drop-hover");
      el.style.left = "";
      el.style.top = "";
      el.style.bottom = "";

      if (hit && onDrop) {
        onDrop();
      } else if (!moved && onClick) {
        onClick();
      }
      dragging = false;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  });
}

function isOverlapping(a, b) {
  const ra = a.getBoundingClientRect();
  const rb = b.getBoundingClientRect();
  const cx = ra.left + ra.width / 2;
  const cy = ra.top + ra.height / 2;
  return cx >= rb.left - 25 && cx <= rb.right + 25 && cy >= rb.top - 25 && cy <= rb.bottom + 25;
}

/* =========================================================
   OLAY BAĞLANTILARI
   ========================================================= */
$("btn-start").addEventListener("click", startGame);
$("btn-restart").addEventListener("click", startGame);
$("btn-accept-order").addEventListener("click", acceptOrder);
$("btn-hint-order").addEventListener("click", () => {
  audio.click();
  toggleRecipeNote();
});
$("hud-order-badge").addEventListener("click", () => {
  audio.click();
  toggleRecipeNote();
});
$("btn-close-recipe").addEventListener("click", () => {
  audio.click();
  toggleRecipeNote(false);
});
$("btn-collect-payment").addEventListener("click", collectPayment);

$("btn-music").addEventListener("click", () => {
  const on = audio.toggle();
  $("btn-music").textContent = on ? "🎵" : "🔇";
  showToast(on ? "Müzik açıldı" : "Müzik kapatıldı", 1200);
});

$("grinder-zone").addEventListener("click", handleGrinderClick);
$("portafilter-zone").addEventListener("click", () => {
  if (isBusy()) return;
  if (state.portafilter === "bos") handleGrinderClick();
  else if (state.portafilter === "ogutulmus") handleTemperClick();
  else if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce tamp tezgâhındaki çekmeceye dokunup boşalt!");
  } else handleCimbaliClick();
});
$("temper-zone").addEventListener("click", handleTemperClick);
$("knockbox-zone").addEventListener("click", handleKnockboxClick);
$("cimbali-zone").addEventListener("click", handleCimbaliClick);
$("milk-box-zone").addEventListener("click", handleMilkClick);
$("serving-zone").addEventListener("click", moveCupToCustomerCounter);

$("btn-trash-cup").addEventListener("click", () => {
  if (isBusy()) return;
  audio.click();
  state.cupType = null;
  state.cupStage = null;
  state.cupAt = "counter";
  state.latteArtBonus = 0;
  showToast("Fincan boşaltıldı.");
  renderBar();
});

document.querySelectorAll(".cup-hotspot").forEach((btn) => {
  btn.addEventListener("click", () => selectCup(btn.dataset.cup));
});

makeDraggable($("pitcher-zone"), $("cimbali-zone"), {
  canStart: () => state.pitcherFull && !state.milkSteamed && !isBusy(),
  onDrop: handleSteamMilk,
  onClick: handlePitcherClick
});

$("pitcher-zone").addEventListener("click", () => {
  if (!state.pitcherFull || state.milkSteamed) handlePitcherClick();
});

makeDraggable($("customer-counter-cup"), $("customer-drop-zone"), {
  canStart: () => Boolean(state.readyCupForCustomer && !state.paymentOpen),
  onDrop: deliverCoffeeToCustomer,
  onClick: () => showToast("Kahveyi müşteriye doğru sürükle!")
});

makeDraggable($("active-cup-zone"), $("serving-zone"), {
  canStart: () => state.cupStage === "hazir" && !isBusy(),
  onDrop: moveCupToCustomerCounter
});

makeDraggable($("coffee-bag-zone"), $("grinder-zone"), {
  canStart: () => state.beansLeft <= 0 && !state.grinderBroken && !isBusy(),
  onDrop: refillBeans,
  onClick: refillBeans
});