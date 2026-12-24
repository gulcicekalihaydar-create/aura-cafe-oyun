/* =========================================================
   AURA CAFE — Oyun Motoru (Açık Çekmece + Ayrı Müzik/Efekt)
   ========================================================= */

const SHIFT_DURATION = 300; // 5 dakika
const PATIENCE_DURATION = 65;
const REPAIR_CLICKS_REQUIRED = 3;
const REPAIR_COST = 10;
const BREAKDOWN_CHANCE = 0.2; // Arıza ihtimali (%20, rastgele)

const TAMP_STATION_CLOSED_IMG = "img/temp-istasyonu.webp";
const TAMP_STATION_OPEN_IMG = "img/temp-istasyonu-acik.webp";

const MENU = {
  espresso: {
    key: "espresso",
    name: "Espresso",
    price: 80,
    bos: "img/espresso-bos.webp",
    espresso: "img/espresso.webp",
    hazir: "img/espresso.webp",
    recipe: "Espresso fincanı → Öğüt → Temple → Cimbali'den çek → Çekmeceye boşalt → Servis alanı."
  },
  americano: {
    key: "americano",
    name: "Americano",
    price: 95,
    bos: "img/americano-bos.webp",
    espresso: "img/americano-espresso.webp",
    hazir: "img/americano-hazir.webp",
    recipe: "Americano kupası → Öğüt → Temple → Espresso çek → Çekmeceye boşalt → Sıcak su ekle → Servis alanı."
  },
  latte: {
    key: "latte",
    name: "Latte",
    price: 115,
    bos: "img/latte-bos.webp",
    espresso: "img/latte-espresso.webp",
    hazir: "img/latte-hazir.webp",
    recipe: "Latte fincanı → Öğüt → Temple → Espresso çek → Çekmeceye boşalt → Süt → Cimbali'de ısıt → Latte Art → Servis alanı."
  }
};

const CUSTOMERS = [
  {
    id: "ogrenci",
    name: "Öğrenci",
    img: "img/musteri-ogrenci.webp",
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
    img: "img/musteri-ofis.webp",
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
    img: "img/musteri-gurme.webp",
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
   WEB AUDIO: AYRI MÜZİK & EFEKT KANALLARI + LO-FI MOTOR
   ========================================================= */
class CafeAudio {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.vinylBuffer = null;

    this.musicOn = true;
    this.sfxOn = true;
    this.musicVolume = 0.65;
    this.sfxVolume = 0.75;

    this.schedulerTimer = null;
    this.ambientSource = null;
    this.nextNoteTime = 0;
    this.subStep = 0; // 0..7 (sekizlik nota / ölçü)
    this.barIndex = 0; // 0..7 (8 ölçülük döngü)
    this.loopCount = 0;

    // 76 BPM yumuşak lo-fi kafe progresyonu (Fmaj7 - Em7 - Dm7 - Cmaj7 - Am7 - Dm7 - Fmaj7 - G7)
    this.progression = [
      { chords: [174.61, 220.00, 261.63, 329.63], bass: [87.31, 130.81], mel: [440.00, 523.25, 659.25, 392.00] },
      { chords: [164.81, 196.00, 246.94, 293.66], bass: [82.41, 123.47], mel: [392.00, 493.88, 587.33, 440.00] },
      { chords: [146.83, 174.61, 220.00, 261.63], bass: [73.42, 110.00], mel: [349.23, 440.00, 523.25, 659.25] },
      { chords: [130.81, 164.81, 196.00, 246.94], bass: [65.41, 98.00],  mel: [329.63, 392.00, 493.88, 587.33] },
      { chords: [164.81, 196.00, 220.00, 261.63], bass: [110.00, 82.41], mel: [523.25, 440.00, 392.00, 329.63] },
      { chords: [146.83, 174.61, 220.00, 261.63], bass: [73.42, 110.00], mel: [440.00, 392.00, 349.23, 523.25] },
      { chords: [174.61, 220.00, 261.63, 329.63], bass: [87.31, 110.00], mel: [659.25, 523.25, 440.00, 392.00] },
      { chords: [146.83, 174.61, 220.00, 261.63], bass: [98.00, 73.42],  mel: [587.33, 493.88, 392.00, 440.00] }
    ];
  }

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicOn ? this.musicVolume : 0;
        this.musicGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxOn ? this.sfxVolume : 0;
        this.sfxGain.connect(this.ctx.destination);

        // Tek seferlik beyaz gürültü ve hafif plak çıtırtısı buffer'ları
        const len = Math.floor(this.ctx.sampleRate * 2);
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const nd = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) nd[i] = Math.random() * 2 - 1;

        const vLen = Math.floor(this.ctx.sampleRate * 4);
        this.vinylBuffer = this.ctx.createBuffer(1, vLen, this.ctx.sampleRate);
        const vd = this.vinylBuffer.getChannelData(0);
        for (let i = 0; i < vLen; i++) {
          const base = (Math.random() * 2 - 1) * 0.04;
          const pop = Math.random() < 0.00055 ? (Math.random() * 2 - 1) * 0.55 : 0;
          vd[i] = base + pop;
        }
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setMusicVolume(val01) {
    this.musicVolume = Math.max(0, Math.min(1, val01));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicOn ? this.musicVolume : 0, this.ctx.currentTime, 0.03);
    }
  }

  setSfxVolume(val01) {
    this.sfxVolume = Math.max(0, Math.min(1, val01));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxOn ? this.sfxVolume : 0, this.ctx.currentTime, 0.02);
    }
  }

  toggleMusic() {
    this.init();
    this.musicOn = !this.musicOn;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicOn ? this.musicVolume : 0, this.ctx.currentTime, 0.03);
    }
    if (this.musicOn) this.startMusic();
    else this.stopMusic();
    return this.musicOn;
  }

  toggleSfx() {
    this.init();
    this.sfxOn = !this.sfxOn;
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxOn ? this.sfxVolume : 0, this.ctx.currentTime, 0.02);
    }
    return this.sfxOn;
  }

  /* ---------------- LO-FI KAFE MÜZİĞİ ---------------- */
  startMusic() {
    this.init();
    if (!this.musicOn || !this.ctx || !this.musicGain || this.schedulerTimer) return;

    this.startVinylBed();
    this.nextNoteTime = this.ctx.currentTime + 0.06;

    const lookAhead = 0.18;
    const eighthDur = 60 / 76 / 2; // ~0.3947 s (76 BPM)

    this.schedulerTimer = setInterval(() => {
      if (!this.musicOn || !this.ctx || !this.musicGain) return;
      if (this.nextNoteTime < this.ctx.currentTime - 0.35) {
        this.nextNoteTime = this.ctx.currentTime + 0.06;
      }
      while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
        const swing = this.subStep % 2 === 1 ? 0.036 : 0;
        this.scheduleMusicStep(this.nextNoteTime + swing, this.barIndex, this.subStep, this.loopCount);
        this.nextNoteTime += eighthDur;
        this.subStep++;
        if (this.subStep >= 8) {
          this.subStep = 0;
          this.barIndex = (this.barIndex + 1) % this.progression.length;
          if (this.barIndex === 0) this.loopCount++;
        }
      }
    }, 50);
  }

  stopMusic() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ambientSource) {
      const oldSrc = this.ambientSource;
      this.ambientSource = null;
      try {
        oldSrc.stop(this.ctx ? this.ctx.currentTime + 0.06 : 0);
      } catch {
        // Zaten durmuş
      }
    }
  }

  startVinylBed() {
    if (!this.ctx || !this.musicGain || !this.vinylBuffer || this.ambientSource) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.vinylBuffer;
    src.loop = true;

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1150;

    const g = this.ctx.createGain();
    g.gain.value = 0.085;

    src.connect(lp);
    lp.connect(g);
    g.connect(this.musicGain);
    src.start();
    this.ambientSource = src;
  }

  scheduleMusicStep(t, barIdx, sub, loop) {
    const bar = this.progression[barIdx];

    // Elektrik piyano / Rhodes akoru (her ölçü başında yumuşak arpej dokunuşu)
    if (sub === 0) {
      this.playRhodesChord(bar.chords, t, 2.95, 0.044);
    } else if (sub === 5 && barIdx % 2 === 1) {
      this.playRhodesChord(bar.chords.slice(1), t, 0.95, 0.017);
    }

    // Yumuşak bas
    if (sub === 0) {
      this.playWarmBass(bar.bass[0], t, 1.45, 0.085);
    } else if (sub === 4) {
      this.playWarmBass(bar.bass[1], t, 0.92, 0.062);
    } else if (sub === 7 && barIdx % 2 === 1) {
      this.playWarmBass(bar.bass[1] * 0.94, t, 0.34, 0.036);
    }

    // Lo-fi yumuşak kick / brushed snare / hi-hat
    if (sub === 0 || (sub === 5 && (barIdx % 2 === 0 || loop % 2 === 1))) {
      this.playLofiKick(t, sub === 0 ? 0.075 : 0.05);
    }
    if (sub === 2 || sub === 6) {
      this.playBrushSnare(t, sub === 6 ? 0.034 : 0.025);
    }
    if (sub % 2 === 1 || sub === 0) {
      this.playHat(t, sub % 2 === 1 ? 0.012 : 0.008);
    }

    // Seyrek ve yumuşak üst melodi (döngüye göre hafifçe değişir)
    const patternA = [
      { sub: 1, note: 0 },
      { sub: 3, note: 1 },
      { sub: 6, note: 2 }
    ];
    const patternB = [
      { sub: 2, note: 2 },
      { sub: 4, note: 3 },
      { sub: 7, note: 1 }
    ];
    const active = (loop + barIdx) % 3 === 0 ? patternB : patternA;
    const hit = active.find((p) => p.sub === sub);
    if (hit && barIdx % 4 !== 3) {
      this.playMelodyNote(bar.mel[hit.note], t, 0.9, 0.022);
    } else if (barIdx % 4 === 3 && sub === 3) {
      this.playMelodyNote(bar.mel[0], t, 1.3, 0.02);
    }
  }

  playRhodesChord(freqs, t, dur, vol) {
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(920, t);
    lp.frequency.exponentialRampToValueAtTime(520, t + dur);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    lp.connect(g);
    g.connect(this.musicGain);

    freqs.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = i === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, t);
      osc.detune.setValueAtTime((i % 2 === 0 ? -3 : 3), t);
      osc.connect(lp);
      osc.start(t + i * 0.028);
      osc.stop(t + dur + 0.06);

      // Hafif Rhodes sıcaklığı için düşük 2. harmonik
      const over = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      over.type = "sine";
      over.frequency.setValueAtTime(f * 2, t);
      og.gain.value = 0.08;
      over.connect(og);
      og.connect(lp);
      over.start(t + i * 0.028);
      over.stop(t + dur * 0.55);
    });
  }

  playWarmBass(freq, t, dur, vol) {
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, t);

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 240;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  playMelodyNote(freq, t, dur, vol) {
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);

    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1350;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0006, t + dur);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + dur + 0.04);
  }

  playLofiKick(t, vol) {
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(108, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.18);

    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  playBrushSnare(t, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1600, t);
    bp.Q.value = 0.9;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0006, t + 0.11);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.musicGain);
    src.start(t, Math.random() * 1.2, 0.14);
  }

  playHat(t, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 5400;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0004, t + 0.048);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicGain);
    src.start(t, Math.random() * 1.5, 0.06);
  }

  /* ---------------- SES EFEKTLERİ (BAĞIMSIZ sfxGain) ---------------- */
  sfxReady() {
    if (!this.sfxOn) return false;
    this.init();
    return Boolean(this.ctx && this.sfxGain);
  }

  tone(freq, dur = 0.14, type = "sine", vol = 0.06, endFreq = null, delay = 0, cutoff = 2200) {
    if (!this.sfxReady()) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;

    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + Math.min(0.015, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(start);
    osc.stop(start + dur + 0.03);
  }

  noiseBurst({ dur = 0.2, delay = 0, filterType = "bandpass", freq = 1200, endFreq = null, q = 1, vol = 0.05, attack = 0.02 }) {
    if (!this.sfxReady() || !this.noiseBuffer) return;
    const start = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = dur > 1.8;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, start);
    if (endFreq) filter.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + Math.min(attack, dur * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(start, Math.random() * 0.8, dur + 0.03);
  }

  click() {
    this.tone(520, 0.05, "triangle", 0.048, 340);
    this.noiseBurst({ dur: 0.028, freq: 1700, q: 1.5, vol: 0.024, attack: 0.004 });
  }

  cupPick() {
    this.tone(1180, 0.085, "sine", 0.034, 1020);
    this.tone(1760, 0.06, "sine", 0.018, 1650, 0.012);
    this.noiseBurst({ dur: 0.03, freq: 2900, q: 2.2, vol: 0.018, attack: 0.004 });
  }

  trash() {
    this.noiseBurst({ dur: 0.28, freq: 720, endFreq: 320, q: 0.9, vol: 0.07, attack: 0.02 });
    this.tone(240, 0.14, "sine", 0.042, 95, 0.02, 700);
  }

  beans() {
    const times = [0, 0.07, 0.14, 0.23, 0.31, 0.41, 0.51, 0.6];
    times.forEach((d, i) => {
      const f = 310 + ((i * 57) % 190);
      this.tone(f, 0.042, "triangle", 0.044, f * 0.68, d, 1600);
      this.noiseBurst({ dur: 0.028, delay: d, freq: 1450 + (i % 3) * 320, q: 2.4, vol: 0.036, attack: 0.004 });
    });
  }

  grind() {
    if (!this.sfxReady() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const dur = 1.75;

    // Motor uğultusu
    const osc = this.ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(84, now);
    osc.frequency.linearRampToValueAtTime(102, now + 0.18);
    osc.frequency.linearRampToValueAtTime(92, now + 1.48);
    osc.frequency.exponentialRampToValueAtTime(52, now + dur);

    const motorLP = this.ctx.createBiquadFilter();
    motorLP.type = "lowpass";
    motorLP.frequency.value = 340;

    const motorGain = this.ctx.createGain();
    motorGain.gain.setValueAtTime(0.0001, now);
    motorGain.gain.linearRampToValueAtTime(0.055, now + 0.12);
    motorGain.gain.setValueAtTime(0.05, now + 1.45);
    motorGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    osc.connect(motorLP);
    motorLP.connect(motorGain);
    motorGain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + dur + 0.04);

    // Çekirdek kırma / öğütme gürültüsü
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(950, now);
    bp.Q.value = 0.9;

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 26;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain);
    lfoGain.connect(bp.frequency);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.09);
    g.gain.setValueAtTime(0.08, now + 1.45);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    lfo.start(now);
    src.start(now);
    lfo.stop(now + dur + 0.03);
    src.stop(now + dur + 0.03);
  }

  tamp() {
    this.tone(158, 0.11, "triangle", 0.11, 52, 0, 500);
    this.noiseBurst({ dur: 0.065, freq: 860, q: 1.4, vol: 0.06, attack: 0.005 });
  }

  lock() {
    this.tone(290, 0.055, "triangle", 0.085, 165, 0, 1400);
    this.noiseBurst({ dur: 0.035, freq: 2100, q: 2.5, vol: 0.045, attack: 0.004 });
    this.tone(520, 0.08, "triangle", 0.075, 290, 0.065, 1800);
    this.noiseBurst({ dur: 0.04, delay: 0.065, freq: 2600, q: 3, vol: 0.04, attack: 0.004 });
  }

  unlock() {
    this.tone(430, 0.06, "triangle", 0.072, 240, 0, 1600);
    this.noiseBurst({ dur: 0.035, freq: 2300, q: 2.6, vol: 0.04, attack: 0.004 });
    this.tone(245, 0.07, "triangle", 0.06, 155, 0.065, 1200);
  }

  knock() {
    this.tone(142, 0.09, "triangle", 0.13, 46, 0, 480);
    this.noiseBurst({ dur: 0.09, freq: 520, q: 1.8, vol: 0.095, attack: 0.004 });
    this.tone(128, 0.095, "triangle", 0.12, 42, 0.115, 460);
    this.noiseBurst({ dur: 0.11, delay: 0.115, freq: 480, q: 1.6, vol: 0.085, attack: 0.004 });
    this.noiseBurst({ dur: 0.16, delay: 0.2, freq: 920, endFreq: 380, q: 1.2, vol: 0.04, attack: 0.02 });
  }

  brew() {
    if (!this.sfxReady()) return;
    const now = this.ctx.currentTime;
    const dur = 1.3;

    // Cimbali pompa titreşimi
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(58, now);
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 18;
    const lg = this.ctx.createGain();
    lg.gain.value = 4;
    lfo.connect(lg);
    lg.connect(osc.frequency);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.12);
    g.gain.setValueAtTime(0.052, now + 1.08);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.03);
    lfo.stop(now + dur + 0.03);

    // Espresso akış / basınçlı süzülme
    this.noiseBurst({ dur: 1.28, freq: 980, endFreq: 1450, q: 0.9, vol: 0.055, attack: 0.16 });
    this.tone(240, 0.3, "sine", 0.02, 340, 0.95, 900);
  }

  water() {
    this.noiseBurst({ dur: 1.0, freq: 880, endFreq: 1850, q: 0.75, vol: 0.068, attack: 0.08 });
    this.noiseBurst({ dur: 0.95, freq: 420, endFreq: 690, q: 2.1, vol: 0.025, attack: 0.1 });
  }

  milk(dur = 1.25) {
    if (!this.sfxReady() || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = dur > 1.8;

    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(460, now);
    bp.frequency.exponentialRampToValueAtTime(980, now + dur);
    bp.Q.value = 1.65;

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 11.5;
    const lg = this.ctx.createGain();
    lg.gain.value = 0.02;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.072, now + 0.08);
    g.gain.setValueAtTime(0.068, Math.max(now + 0.1, now + dur - 0.14));
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    lfo.connect(lg);
    lg.connect(g.gain);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);

    lfo.start(now);
    src.start(now, Math.random() * 0.6, dur + 0.04);
    lfo.stop(now + dur + 0.04);
  }

  steam() {
    // Süt ısındıkça buharın tınısı inceden kalına iner
    this.noiseBurst({ dur: 1.25, freq: 2450, endFreq: 1380, q: 0.85, vol: 0.095, attack: 0.12 });
    this.noiseBurst({ dur: 1.2, freq: 620, endFreq: 390, q: 2.0, vol: 0.03, attack: 0.18 });
  }

  bell() {
    this.tone(880, 0.34, "sine", 0.048, null, 0, 2600);
    this.tone(1760, 0.2, "sine", 0.015, null, 0, 3200);
    this.tone(1320, 0.4, "sine", 0.042, null, 0.095, 2800);
  }

  cash() {
    this.noiseBurst({ dur: 0.045, freq: 2800, q: 2.2, vol: 0.055, attack: 0.004 });
    this.tone(660, 0.12, "triangle", 0.058, null, 0.045, 2400);
    this.tone(990, 0.34, "sine", 0.062, null, 0.12, 3000);
    this.tone(1980, 0.22, "sine", 0.02, null, 0.12, 3600);
  }

  warn() {
    this.tone(250, 0.11, "triangle", 0.05, 195, 0, 900);
    this.tone(195, 0.15, "triangle", 0.048, 150, 0.11, 800);
  }

  repair() {
    this.noiseBurst({ dur: 0.03, freq: 2400, q: 3.0, vol: 0.05, attack: 0.003 });
    this.tone(390, 0.065, "triangle", 0.055, 610, 0.015, 2200);
    this.tone(660, 0.055, "triangle", 0.038, 790, 0.085, 2400);
  }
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
  knockboxOpen: false,
  pitcherFull: false,
  milkSteamed: false,
  isSteaming: false,
  latteArtBonus: 0,
  latteArtDataUrl: null,
  latteArtMeta: null,
  shiftArtworks: [],
  isBrewing: false,
  isAnimating: false,
  animToken: 0,

  beansLeft: 2,
  beansMax: 3,
  grinderBroken: false,
  grinderRepairClicks: 0,
  cimbaliBroken: false,
  cimbaliRepairClicks: 0,
  lastBrokenMachine: null,

  readyCupForCustomer: null,
  readyCupType: null,
  paymentOpen: false
};

let mainLoopId = null;
let customerLeaveTimer = null;
let toastTimer = null;
let fxIntervals = [];
const activeDragCleanups = new Set();

let assetsPreloaded = false;
const preloadedImages = [];

const $ = (id) => document.getElementById(id);

function isBusy() {
  return state.isBrewing || state.isAnimating;
}

function cancelActiveDrags() {
  Array.from(activeDragCleanups).forEach((cancel) => cancel());
  activeDragCleanups.clear();
}

/* =========================================================
   GÖRSEL ÖN YÜKLEME
   ========================================================= */
function preloadGameImages() {
  if (assetsPreloaded) return;
  assetsPreloaded = true;

  const sources = new Set([
    ...Object.values(MENU).flatMap((m) => [m.bos, m.espresso, m.hazir]),
    ...CUSTOMERS.map((c) => c.img),
    TAMP_STATION_CLOSED_IMG,
    TAMP_STATION_OPEN_IMG,
    // Önce hemen görülecek bar arka planı ve başlangıç ekipmanları
    "img/tezgah-bar.webp",
    "img/ogutucu-normal.webp",
    "img/kahve-poseti.webp",
    "img/temper.webp",
    "img/portofiltre-bos.webp",
    "img/cimbali-normal.webp",
    "img/sut-kutusu.webp",
    "img/pitcher-bos.webp",
    // Ara durumlar, az çekirdek ve daha seyrek görülen arıza görselleri
    "img/ogutucu-az-uyari.webp",
    "img/ogutucu-ariza.webp",
    "img/portofiltre-ogutulmus.webp",
    "img/portofiltre-templenmis.webp",
    "img/cimbali-normal-takili.webp",
    "img/cimbali-ariza.webp",
    "img/cimbali-ariza-takili.webp",
    "img/pitcher-dolu.webp"
  ]);

  sources.forEach((src) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    if (img.decode) img.decode().catch(() => {});
    preloadedImages.push(img);
  });
}

/* =========================================================
   EFEKT YARDIMCILARI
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

function spawnGroundsBurst(leftPct = 10.75, topPct = 38.2) {
  const layer = ensureFxLayer();
  for (let i = 0; i < 7; i++) {
    const dot = document.createElement("div");
    dot.className = "fx-ground";
    dot.style.left = `${leftPct + (Math.random() - 0.5) * 1.9}%`;
    dot.style.top = `${topPct + (Math.random() - 0.5) * 1.4}%`;
    dot.style.setProperty("--gx", `${(Math.random() - 0.5) * 16}px`);
    dot.style.animationDuration = `${0.42 + Math.random() * 0.18}s`;
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 650);
  }
}

function spawnBeansBurst(leftPct = 13.5, topPct = 16.8) {
  const layer = ensureFxLayer();
  for (let i = 0; i < 10; i++) {
    const bean = document.createElement("div");
    bean.className = "fx-bean";
    bean.style.left = `${leftPct + (Math.random() - 0.5) * 2.2}%`;
    bean.style.top = `${topPct + (Math.random() - 0.5) * 1.4}%`;
    bean.style.setProperty("--bx", `${-4 - Math.random() * 14}px`);
    bean.style.animationDuration = `${0.46 + Math.random() * 0.22}s`;
    layer.appendChild(bean);
    setTimeout(() => bean.remove(), 740);
  }
}

function spawnTampDust(leftPct = 9.55, topPct = 76.5) {
  const layer = ensureFxLayer();
  ["left", "right"].forEach((dir) => {
    for (let i = 0; i < 3; i++) {
      const puff = document.createElement("div");
      puff.className = `fx-dust ${dir}`;
      puff.style.left = `${leftPct + (Math.random() - 0.5) * 2.0}%`;
      puff.style.top = `${topPct + (Math.random() - 0.5) * 1.5}%`;
      layer.appendChild(puff);
      setTimeout(() => puff.remove(), 480);
    }
  });
}

function spawnSteamPuff(leftPct, topPct, sizePx = 22) {
  const layer = ensureFxLayer();
  const puff = document.createElement("div");
  puff.className = "fx-steam";
  puff.style.left = `${leftPct + (Math.random() - 0.5) * 2.6}%`;
  puff.style.top = `${topPct + (Math.random() - 0.5) * 1.4}%`;
  const s = sizePx + Math.random() * 14;
  puff.style.width = `${s}px`;
  puff.style.height = `${s}px`;
  puff.style.setProperty("--drift", `${(Math.random() - 0.5) * 32}px`);
  layer.appendChild(puff);
  setTimeout(() => puff.remove(), 1180);
}

function spawnPopRing(leftPct, topPct) {
  const layer = ensureFxLayer();
  const ring = document.createElement("div");
  ring.className = "fx-pop-ring";
  ring.style.left = `${leftPct}%`;
  ring.style.top = `${topPct}%`;
  layer.appendChild(ring);
  setTimeout(() => ring.remove(), 460);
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
    dot.style.left = `${(isEspresso ? 43 : 50.9) + (Math.random() - 0.5) * 1.4}%`;
    dot.style.top = `${(isEspresso ? 44.7 : 45.5) + Math.random() * 0.4}%`;
    layer.appendChild(dot);
    setTimeout(() => dot.remove(), 380);

    if (!isEspresso) {
      spawnSteamPuff(50.9, 44.5, 16);
    } else if (Math.random() < 0.45) {
      spawnSteamPuff(43, 43.7, 13);
    }
  }, 115));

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
function hideToast() {
  clearTimeout(toastTimer);
  $("toast").classList.add("hidden");
}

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
  const custGuide = $("customer-step-guide");
  if (custGuide) {
    const showCustGuide = Boolean(state.readyCupForCustomer) && !state.paymentOpen && !recipeOpen;
    custGuide.classList.toggle("hidden", !showCustGuide);
  }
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

function syncAudioUI() {
  const musicBtn = $("btn-music");
  const musicSlider = $("music-volume-slider");
  if (musicBtn) {
    musicBtn.classList.toggle("is-muted", !audio.musicOn);
    musicBtn.setAttribute("aria-pressed", String(audio.musicOn));
  }
  if (musicSlider) {
    musicSlider.value = audio.musicOn ? String(Math.round(audio.musicVolume * 100)) : "0";
  }

  const sfxBtn = $("btn-sfx");
  const sfxSlider = $("sfx-volume-slider");
  if (sfxBtn) {
    sfxBtn.textContent = audio.sfxOn ? "🔊" : "🔇";
    sfxBtn.classList.toggle("is-muted", !audio.sfxOn);
    sfxBtn.setAttribute("aria-pressed", String(audio.sfxOn));
  }
  if (sfxSlider) {
    sfxSlider.value = audio.sfxOn ? String(Math.round(audio.sfxVolume * 100)) : "0";
  }
}

function updateHUD() {
  $("hud-timer").textContent = formatTime(state.timeLeft);
  $("hud-cash").textContent = state.cash;
  $("hud-served").textContent = state.served;

  if (state.currentCustomer && state.running) {
    $("hud-order-group").classList.remove("hidden");
    $("hud-order-text").textContent = MENU[state.orderKey].name.toUpperCase();
  } else {
    $("hud-order-group").classList.add("hidden");
  }

  const ratio = Math.max(0, Math.min(1, state.patience / PATIENCE_DURATION));
  const pct = Math.round(ratio * 100);
  const fill = $("patience-fill");
  fill.style.width = `${ratio * 100}%`;
  $("patience-wrap").setAttribute("aria-valuenow", String(pct));
  if (ratio > 0.6) fill.style.backgroundColor = "var(--ok)";
  else if (ratio > 0.25) fill.style.backgroundColor = "var(--warn)";
  else fill.style.backgroundColor = "var(--bad)";
}

/* =========================================================
   MÜŞTERİ & VARDİYA AKIŞI
   ========================================================= */
function startGame() {
  audio.init();
  if (audio.musicOn) audio.startMusic();
  audio.click();
  ensureFxLayer();
  syncAudioUI();
  hideToast();

  clearTimeout(customerLeaveTimer);
  customerLeaveTimer = null;
  cancelActiveDrags();

  preloadGameImages();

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
    lastBrokenMachine: null,
    knockboxOpen: false,
    shiftEnding: false,
    paymentOpen: false,
    readyCupForCustomer: null,
    readyCupType: null,
    latteArtDataUrl: null,
    latteArtMeta: null,
    shiftArtworks: []
  });

  $("start-overlay").classList.add("hidden");
  $("latte-overlay").classList.add("hidden");
  $("trash-overlay").classList.add("hidden");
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
      showToast("Müşteri sabırsızlanıp ayrıldı!", 2500);
      resetBarStation();
      switchScene("customer");
      clearTimeout(customerLeaveTimer);
      customerLeaveTimer = setTimeout(() => {
        customerLeaveTimer = null;
        if (!state.running) return;
        if (state.shiftEnding) endShift();
        else spawnCustomer();
      }, 900);
    }
  }

  updateHUD();
}

function spawnCustomer() {
  clearTimeout(customerLeaveTimer);
  customerLeaveTimer = null;

  if (state.shiftEnding) {
    endShift();
    return;
  }

  hideToast();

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
  toggleRecipeNote(false);

  if (state.served >= 2 && !state.cimbaliBroken && !state.grinderBroken) {
    if (Math.random() < BREAKDOWN_CHANCE) {
      let machineToBreak;
      if (!state.lastBrokenMachine) {
        machineToBreak = Math.random() < 0.5 ? "cimbali" : "grinder";
      } else {
        const switchToOther = Math.random() < 0.7;
        machineToBreak = switchToOther
          ? (state.lastBrokenMachine === "cimbali" ? "grinder" : "cimbali")
          : state.lastBrokenMachine;
      }

      if (machineToBreak === "cimbali") {
        state.cimbaliBroken = true;
        state.cimbaliRepairClicks = 0;
      } else {
        state.grinderBroken = true;
        state.grinderRepairClicks = 0;
      }
      state.lastBrokenMachine = machineToBreak;
    }
  }

  resetBarStation();

  const custImg = $("customer-img");
  custImg.src = cust.img;
  custImg.className = `customer-${cust.id}`;
  void custImg.offsetWidth;
  custImg.classList.add("customer-enter");

  $("customer-name").textContent = cust.name;
  $("order-chip").textContent = MENU[orderKey].name.toUpperCase();
  $("customer-dialogue").textContent = cust.orders[orderKey];
  $("speech-bubble").classList.remove("hidden");
  $("order-actions").classList.remove("hidden");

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
  cancelActiveDrags();
  clearFx();

  $("latte-overlay").classList.add("hidden");
  $("trash-overlay").classList.add("hidden");
  isDrawingLatte = false;
  lastLattePt = null;

  state.cupType = null;
  state.cupStage = null;
  state.cupAt = "counter";
  state.readyCupForCustomer = null;
  state.readyCupType = null;
  state.portafilter = "bos";
  state.knockboxOpen = false;
  state.pitcherFull = false;
  state.milkSteamed = false;
  state.isSteaming = false;
  state.latteArtBonus = 0;
  state.latteArtDataUrl = null;
  state.latteArtMeta = null;
  syncCupArtOverlays();
  state.isBrewing = false;
  state.isAnimating = false;

  const custCup = $("customer-counter-cup");
  custCup.classList.add("hidden");
  custCup.classList.remove("dragging");
  custCup.style.left = "";
  custCup.style.top = "";
  custCup.style.bottom = "";
  $("customer-drop-zone").classList.remove("drop-hover");

  $("grinder-zone").classList.remove("grinding", "drop-hover");
  $("temper-zone").classList.remove("tamping");
  $("cimbali-zone").classList.remove("working", "drop-hover");
  $("serving-zone").classList.remove("drop-hover");

  const bagZone = $("coffee-bag-zone");
  bagZone.classList.remove("pouring-beans", "dragging");
  bagZone.style.left = "";
  bagZone.style.top = "";
  bagZone.style.bottom = "";

  $("milk-box-zone").classList.remove("pouring-milk");

  const pitcherZone = $("pitcher-zone");
  pitcherZone.classList.remove("dragging");
  pitcherZone.style.left = "";
  pitcherZone.style.top = "";
  pitcherZone.style.bottom = "";

  const pfZone = $("portafilter-zone");
  pfZone.classList.remove("attaching", "locking", "unlocking", "detaching", "knocking");
  pfZone.style.left = "";
  pfZone.style.bottom = "";
  pfZone.style.width = "";
  pfZone.style.height = "";
  pfZone.style.transform = "";

  $("active-cup-img").removeAttribute("src");

  const cupZone = $("active-cup-zone");
  cupZone.classList.remove(
    "no-transition", "cup-flying", "cup-land", "at-espresso", "at-water",
    "cup-is-espresso", "cup-is-americano", "cup-is-latte", "dragging"
  );
  cupZone.style.left = "";
  cupZone.style.bottom = "";
  cupZone.style.top = "";
  cupZone.style.width = "";
  cupZone.style.height = "";
  cupZone.style.transform = "";

  renderBar();
}

/* =========================================================
   BAR GÖRÜNÜMÜ (YALNIZCA ÜSTTEKİ BEYAZ KUTU YÖNLENDİRİR)
   ========================================================= */
function renderBar() {
  const gImg = $("grinder-img");
  const showBeansEmptyWarning =
    state.beansLeft <= 0 &&
    state.portafilter === "bos" &&
    (!state.cupType || state.cupStage === "bos");

  if (state.grinderBroken) {
    gImg.src = "img/ogutucu-ariza.webp";
  } else if (showBeansEmptyWarning) {
    gImg.src = "img/ogutucu-az-uyari.webp";
  } else {
    gImg.src = "img/ogutucu-normal.webp";
  }

  const tampWrap = $("tamp-station-wrap");
  const tampImg = $("tamp-station-img");
  const targetTampSrc = state.knockboxOpen ? TAMP_STATION_OPEN_IMG : TAMP_STATION_CLOSED_IMG;
  if (tampImg && tampImg.getAttribute("src") !== targetTampSrc) {
    tampImg.src = targetTampSrc;
  }
  if (tampWrap) {
    tampWrap.classList.toggle("is-open", state.knockboxOpen);
  }

  const isLockedInCimbali = state.portafilter === "templenmis";
  const cImg = $("cimbali-img");
  if (state.cimbaliBroken) {
    cImg.src = isLockedInCimbali ? "img/cimbali-ariza-takili.webp" : "img/cimbali-ariza.webp";
  } else {
    cImg.src = isLockedInCimbali ? "img/cimbali-normal-takili.webp" : "img/cimbali-normal.webp";
  }

  const pfZone = $("portafilter-zone");
  const pfMap = {
    bos: "img/portofiltre-bos.webp",
    ogutulmus: "img/portofiltre-ogutulmus.webp",
    templenmis: "img/portofiltre-templenmis.webp",
    kullanilmis: "img/portofiltre-templenmis.webp"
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

  const needsKnock = state.portafilter === "kullanilmis";
  $("knockbox-zone").classList.toggle("active", needsKnock);

  const pitcherZone = $("pitcher-zone");
  $("pitcher-img").src = state.pitcherFull ? "img/pitcher-dolu.webp" : "img/pitcher-bos.webp";
  pitcherZone.classList.toggle("steaming", state.isSteaming);

  const cupZone = $("active-cup-zone");
  const trashBtn = $("btn-trash-cup");
  cupZone.classList.remove("cup-is-espresso", "cup-is-americano", "cup-is-latte");

  if (state.cupType && state.cupStage) {
    cupZone.classList.remove("hidden");
    cupZone.classList.add(`cup-is-${state.cupType}`);
    cupZone.classList.toggle("at-espresso", state.cupAt === "espresso");
    cupZone.classList.toggle("at-water", state.cupAt === "water");
    $("active-cup-img").src =
      state.cupType === "latte" && state.cupStage === "hazir" && state.latteArtDataUrl
        ? MENU.latte.espresso
        : MENU[state.cupType][state.cupStage];
    syncCupArtOverlays();
    trashBtn.classList.remove("hidden");
  } else {
    cupZone.classList.add("hidden");
    cupZone.classList.remove("at-espresso", "at-water");
    syncCupArtOverlays();
    trashBtn.classList.add("hidden");
  }

  const nextRepairCost = Math.min(state.cash, REPAIR_COST);
  const repairLabel = nextRepairCost > 0 ? `-₺${nextRepairCost}` : "ücretsiz";

  const guide = $("step-guide");
  if (state.grinderBroken) {
    guide.textContent = `Öğütücüyü tamir et (${state.grinderRepairClicks}/${REPAIR_CLICKS_REQUIRED}, ${repairLabel})`;
  } else if (state.cimbaliBroken) {
    guide.textContent = `Cimbali'yi tamir et (${state.cimbaliRepairClicks}/${REPAIR_CLICKS_REQUIRED}, ${repairLabel})`;
  } else if (state.isSteaming) {
    guide.textContent = "Süt köpürtülüyor...";
  } else if (state.knockboxOpen) {
    guide.textContent = "Posa boşaltılıyor...";
  } else if (needsKnock) {
    guide.textContent = "Çekmeceye dokun, posayı boşalt";
  } else if (!state.cupType) {
    guide.textContent = `${MENU[state.orderKey].name} fincanı seç`;
  } else if (state.cupStage === "bos") {
    if (showBeansEmptyWarning) {
      guide.textContent = "Kahve poşetiyle çekirdek ekle";
    } else if (state.portafilter === "bos") {
      guide.textContent = "Öğütücüde kahve öğüt";
    } else if (state.portafilter === "ogutulmus") {
      guide.textContent = "Temper ile sıkıştır";
    } else {
      guide.textContent = "Cimbali'den espresso çek";
    }
  } else if (state.cupStage === "espresso") {
    if (state.cupType === "americano") {
      guide.textContent = "Cimbali'den sıcak su ekle";
    } else if (state.cupType === "latte") {
      if (!state.pitcherFull) {
        guide.textContent = "Süt kutusuyla pitcher'ı doldur";
      } else if (!state.milkSteamed) {
        guide.textContent = "Pitcher'ı Cimbali'ye getir (ısıt)";
      } else {
        guide.textContent = "Pitcher ile Latte Art çiz";
      }
    }
  } else if (state.cupStage === "hazir") {
    guide.textContent = "Fincanı servis alanına bırak";
  }

  syncStepGuideVisibility();
}

/* =========================================================
   BAR ETKİLEŞİMLERİ
   ========================================================= */
function selectCup(type) {
  if (isBusy()) return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  if (state.cupStage && state.cupStage !== "bos") {
    showToast("Önce bu fincanı servis et veya dök!");
    return;
  }
  audio.cupPick();
  const token = state.animToken;

  const shelfEl = $(`cup-shelf-${type}`);
  const stageRect = $("game-stage").getBoundingClientRect();
  const shelfRect = shelfEl.getBoundingClientRect();
  const cupZone = $("active-cup-zone");

  state.isAnimating = true;
  state.cupType = type;
  state.cupStage = "bos";
  state.cupAt = "counter";
  state.latteArtBonus = 0;
  state.latteArtDataUrl = null;
  state.latteArtMeta = null;
  syncCupArtOverlays();
  $("active-cup-img").src = MENU[type].bos;

  cupZone.classList.remove("hidden", "at-espresso", "at-water", "cup-land", "cup-is-espresso", "cup-is-americano", "cup-is-latte");
  cupZone.classList.add("no-transition", "cup-flying", `cup-is-${type}`);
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

function refillBeans() {
  if (isBusy()) return;
  if (state.grinderBroken) {
    audio.warn();
    showToast("Önce öğütücüyü tamir et!");
    return;
  }
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  if (state.beansLeft > 0) {
    showToast("Öğütücüde hâlâ çekirdek var.");
    return;
  }

  const token = state.animToken;
  state.isAnimating = true;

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
      spawnBeansBurst(13.5, 16.8);
    }, 70));
  }, 240);

  setTimeout(() => {
    if (beansTimer) clearInterval(beansTimer);
  }, 900);

  setTimeout(() => {
    if (token !== state.animToken) return;
    bag.classList.remove("pouring-beans");
    state.beansLeft = state.beansMax;
    state.isAnimating = false;
    showToast("Çekirdek haznesi dolduruldu!");
    renderBar();
  }, 1180);
}

function handleGrinderClick() {
  if (isBusy()) return;
  if (state.grinderBroken) {
    repairMachine("grinder");
    return;
  }
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  if (state.beansLeft <= 0) {
    audio.warn();
    showToast("Çekirdek bitti! Poşeti öğütücüye dök.");
    return;
  }
  if (state.portafilter !== "bos") return;

  const token = state.animToken;
  state.isAnimating = true;
  state.beansLeft--;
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
    spawnGroundsBurst(10.75, 38.2);
  }, 65));

  setTimeout(() => {
    if (token !== state.animToken) return;
    $("portafilter-img").src = "img/portofiltre-ogutulmus.webp";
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
      spawnTampDust(9.35, 79);
      state.isAnimating = false;
      renderBar();
    }, 430);
  }, 1800);
}

function handleTemperClick() {
  if (isBusy()) return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı boşalt!");
    return;
  }
  if (state.portafilter === "bos") return;
  if (state.portafilter === "templenmis") return;

  const token = state.animToken;
  state.isAnimating = true;

  const temper = $("temper-zone");
  temper.classList.remove("tamping");
  void temper.offsetWidth;
  temper.classList.add("tamping");

  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.tamp();
    spawnTampDust(9.55, 77.5);
  }, 360);

  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.tamp();
    spawnTampDust(9.55, 78);
  }, 750);

  setTimeout(() => {
    if (token !== state.animToken) return;
    temper.classList.remove("tamping");
    attachPortafilterToCimbali(token);
  }, 1120);
}

function attachPortafilterToCimbali(token) {
  const pfZone = $("portafilter-zone");
  $("portafilter-img").src = "img/portofiltre-templenmis.webp";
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
            renderBar();
          });
        }, 160);
      } else {
        state.isAnimating = false;
        renderBar();
      }
    }, 330);
  }, 700);
}

function detachPortafilterToTamp(token, onDone) {
  const pfZone = $("portafilter-zone");
  const cImg = $("cimbali-img");

  cImg.src = state.cimbaliBroken ? "img/cimbali-ariza.webp" : "img/cimbali-normal.webp";
  $("portafilter-img").src = "img/portofiltre-templenmis.webp";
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

function handleKnockboxClick() {
  if (isBusy()) return;
  if (state.portafilter !== "kullanilmis") return;

  const token = state.animToken;
  state.isAnimating = true;
  state.knockboxOpen = true;
  renderBar();

  const pfZone = $("portafilter-zone");

  // Çekmece açıldıktan hemen sonra portafiltre ters dönüp posayı boşaltır
  setTimeout(() => {
    if (token !== state.animToken) return;
    pfZone.classList.remove("knocking");
    void pfZone.offsetWidth;
    pfZone.classList.add("knocking");
  }, 180);

  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.knock();
    spawnTampDust(10.5, 84.5);
    spawnGroundsBurst(10.5, 82);
  }, 520);

  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.knock();
    spawnTampDust(10.5, 84.5);
    spawnGroundsBurst(10.5, 82);
  }, 770);

  setTimeout(() => {
    if (token !== state.animToken) return;
    pfZone.classList.remove("knocking");
    state.portafilter = "bos";
    renderBar();
  }, 1060);

  setTimeout(() => {
    if (token !== state.animToken) return;
    state.knockboxOpen = false;
    state.isAnimating = false;
    renderBar();
  }, 1300);
}

function handleCimbaliClick() {
  if (isBusy()) return;
  if (state.cimbaliBroken) {
    repairMachine("cimbali");
    return;
  }
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  if (!state.cupType) {
    showToast("Önce fincan seç!");
    return;
  }

  if (state.cupType === "americano" && state.cupStage === "espresso") {
    const token = state.animToken;
    state.isAnimating = true;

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
            renderBar();
          });
        }, 280);
      });
    });
    return;
  }

  if (state.cupType === "latte" && state.cupStage === "espresso") {
    if (!state.pitcherFull) {
      showToast("Önce süt kutusuyla pitcher'ı doldur!");
      return;
    }
    if (!state.milkSteamed) {
      handleSteamMilk();
      return;
    }
  }

  if (state.cupStage !== "bos") return;

  if (state.grinderBroken && state.portafilter === "bos") {
    audio.warn();
    showToast("Önce öğütücüyü tamir et!");
    return;
  }

  if (state.portafilter !== "templenmis") {
    showToast("Önce kahveyi öğütüp temple!");
    return;
  }

  const token = state.animToken;
  state.isAnimating = true;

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
            renderBar();
          });
        });
      }, 280);
    });
  });
}

// Düz ilerleme çubuğu olmadan yalnızca işlem süresini bekler
function runProgress(duration, onDone) {
  const token = state.animToken;
  state.isBrewing = true;
  setTimeout(() => {
    state.isBrewing = false;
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
      const cost = applyRepairCost();
      const costText = cost > 0 ? `(-₺${cost})` : "(Ücretsiz)";
      spawnPopRing(13.5, 36);
      showToast(`Öğütücü tamir edildi ${costText}`);
    }
  } else {
    state.cimbaliRepairClicks++;
    if (state.cimbaliRepairClicks >= REPAIR_CLICKS_REQUIRED) {
      state.cimbaliBroken = false;
      state.cimbaliRepairClicks = 0;
      const cost = applyRepairCost();
      const costText = cost > 0 ? `(-₺${cost})` : "(Ücretsiz)";
      spawnPopRing(47.5, 39);
      showToast(`Cimbali tamir edildi ${costText}`);
    }
  }
  renderBar();
}

function applyRepairCost() {
  const cost = Math.min(state.cash, REPAIR_COST);
  state.cash -= cost;
  state.repairSpent += cost;
  updateHUD();
  return cost;
}

function handleMilkClick() {
  if (isBusy()) return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  if (state.pitcherFull) return;

  const token = state.animToken;
  state.isAnimating = true;

  const milkBox = $("milk-box-zone");
  milkBox.classList.remove("pouring-milk");
  void milkBox.offsetWidth;
  milkBox.classList.add("pouring-milk");

  let streamEl = null;
  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.milk(1.25);
    const layer = ensureFxLayer();
    streamEl = document.createElement("div");
    streamEl.className = "fx-milk-stream";
    layer.appendChild(streamEl);
  }, 260);

  setTimeout(() => {
    if (streamEl) {
      streamEl.classList.add("retract");
      setTimeout(() => streamEl.remove(), 220);
    }
    if (token !== state.animToken) return;
    state.pitcherFull = true;
    state.milkSteamed = false;
    $("pitcher-img").src = "img/pitcher-dolu.webp";
  }, 1500);

  setTimeout(() => {
    if (token !== state.animToken) return;
    milkBox.classList.remove("pouring-milk");
    state.isAnimating = false;
    renderBar();
  }, 1930);
}

function handleSteamMilk() {
  if (isBusy()) return;
  if (state.cimbaliBroken) {
    repairMachine("cimbali");
    return;
  }
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  if (!state.pitcherFull || state.milkSteamed) return;
  if (state.cupType !== "latte" || state.cupStage !== "espresso") {
    showToast("Önce Latte fincanına espresso çek!");
    return;
  }

  const token = state.animToken;
  state.isAnimating = true;
  state.isSteaming = true;
  hideToast();
  renderBar();

  setTimeout(() => {
    if (token !== state.animToken) return;
    audio.steam();

    const steamTimer = registerFxInterval(setInterval(() => {
      if (token !== state.animToken || !state.isSteaming) {
        clearInterval(steamTimer);
        return;
      }
      spawnSteamPuff(51.8, 43.2, 22);
      spawnSteamPuff(53.2, 44.5, 17);
    }, 85));

    runProgress(1250, () => {
      clearInterval(steamTimer);
      if (token !== state.animToken) return;
      state.isSteaming = false;
      state.milkSteamed = true;
      renderBar();

      setTimeout(() => {
        if (token !== state.animToken) return;
        spawnSteamPuff(63.2, 46.5, 19);
        setTimeout(() => {
          if (token === state.animToken) spawnSteamPuff(64.2, 45.5, 16);
        }, 180);
        state.isAnimating = false;
        audio.bell();
        renderBar();
      }, 420);
    });
  }, 340);
}

function handlePitcherClick() {
  if (isBusy()) return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  if (!state.pitcherFull) {
    showToast("Önce süt kutusuyla pitcher'ı doldur!");
    return;
  }
  if (state.cupType !== "latte" || state.cupStage !== "espresso") {
    showToast("Önce Latte fincanına espresso çek!");
    return;
  }
  if (!state.milkSteamed) {
    showToast("Önce pitcher'ı Cimbali'ye getirip sütü ısıt!");
    return;
  }
  audio.milk(0.38);
  openLatteArtModal();
}

/* =========================================================
   FİNCAN DÖKME ONAY PENCERESİ
   ========================================================= */
function openTrashModal() {
  if (isBusy()) return;
  if (!state.cupType) return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  audio.click();
  $("trash-confirm-text").textContent = state.pitcherFull
    ? "Hazırladığın fincan ve sürahideki süt dökülecek. Emin misin?"
    : "Hazırladığın fincan dökülecek. Emin misin?";
  $("trash-overlay").classList.remove("hidden");
}

function closeTrashModal() {
  audio.click();
  $("trash-overlay").classList.add("hidden");
}

function confirmTrashCup() {
  $("trash-overlay").classList.add("hidden");
  if (isBusy()) return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  if (!state.cupType) return;
  audio.trash();
  const hadMilk = state.pitcherFull;
  state.cupType = null;
  state.cupStage = null;
  state.cupAt = "counter";
  state.pitcherFull = false;
  state.milkSteamed = false;
  state.isSteaming = false;
  state.latteArtBonus = 0;
  state.latteArtDataUrl = null;
  state.latteArtMeta = null;
  syncCupArtOverlays();
  showToast(hadMilk ? "Fincan ve sürahi boşaltıldı." : "Fincan boşaltıldı.");
  renderBar();
}

/* =========================================================
   LATTE ART (TEMİZ REHBER, SIKI PUANLAMA, TESLİMDE KAYIT)
   ========================================================= */
const latteCanvas = $("latte-canvas");
const lctx = latteCanvas.getContext("2d");

const ART_SIZE = 320;
const ART_STORAGE_KEY = "auraCafe_latteArtGallery";
const ART_RULES = {
  brushRadius: 8.5,
  coverageDist: 11,
  softOutDist: 15,
  minDrawnPoints: 24
};

const strokeCanvas = document.createElement("canvas");
strokeCanvas.width = ART_SIZE;
strokeCanvas.height = ART_SIZE;
const sctx = strokeCanvas.getContext("2d");

// Kesişen rehber şeritlerinin üst üste binip leke yapmaması için ayrı katman
const guideCanvas = document.createElement("canvas");
guideCanvas.width = ART_SIZE;
guideCanvas.height = ART_SIZE;
const gctx = guideCanvas.getContext("2d");

function sampleQuadratic(p0, p1, p2, steps = 26) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    pts.push({
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    });
  }
  return pts;
}

function sampleCubic(p0, p1, p2, p3, steps = 32) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    pts.push({
      x: u*u*u*p0.x + 3*u*u*t*p1.x + 3*u*t*t*p2.x + t*t*t*p3.x,
      y: u*u*u*p0.y + 3*u*u*t*p1.y + 3*u*t*t*p2.y + t*t*t*p3.y
    });
  }
  return pts;
}

function sampleLine(p0, p1, steps = 24) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push({ x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t });
  }
  return pts;
}

const LATTE_PATTERNS = [
  {
    id: "heart",
    name: "Kalp",
    buildStrokes: () => [
      sampleCubic({ x: 160, y: 120 }, { x: 112, y: 74 }, { x: 70, y: 130 }, { x: 160, y: 228 }),
      sampleCubic({ x: 160, y: 120 }, { x: 208, y: 74 }, { x: 250, y: 130 }, { x: 160, y: 228 }),
      sampleCubic({ x: 160, y: 142 }, { x: 130, y: 112 }, { x: 108, y: 144 }, { x: 160, y: 196 }, 24),
      sampleCubic({ x: 160, y: 142 }, { x: 190, y: 112 }, { x: 212, y: 144 }, { x: 160, y: 196 }, 24)
    ]
  },
  {
    id: "tulip",
    name: "Lale",
    buildStrokes: () => [
      sampleQuadratic({ x: 92, y: 186 }, { x: 160, y: 244 }, { x: 228, y: 186 }),
      sampleQuadratic({ x: 102, y: 152 }, { x: 160, y: 204 }, { x: 218, y: 152 }),
      sampleQuadratic({ x: 118, y: 124 }, { x: 160, y: 168 }, { x: 202, y: 124 }),
      sampleCubic({ x: 160, y: 110 }, { x: 136, y: 92 }, { x: 126, y: 122 }, { x: 160, y: 144 }, 20),
      sampleCubic({ x: 160, y: 110 }, { x: 184, y: 92 }, { x: 194, y: 122 }, { x: 160, y: 144 }, 20),
      sampleLine({ x: 160, y: 94 }, { x: 160, y: 232 }, 22)
    ]
  },
  {
    id: "rosetta",
    name: "Rosetta",
    buildStrokes: () => [
      sampleQuadratic({ x: 90, y: 200 }, { x: 160, y: 246 }, { x: 230, y: 200 }),
      sampleCubic({ x: 96, y: 180 }, { x: 126, y: 198 }, { x: 142, y: 202 }, { x: 160, y: 194 }, 18),
      sampleCubic({ x: 224, y: 180 }, { x: 194, y: 198 }, { x: 178, y: 202 }, { x: 160, y: 194 }, 18),
      sampleCubic({ x: 106, y: 154 }, { x: 132, y: 172 }, { x: 146, y: 174 }, { x: 160, y: 168 }, 18),
      sampleCubic({ x: 214, y: 154 }, { x: 188, y: 172 }, { x: 174, y: 174 }, { x: 160, y: 168 }, 18),
      sampleQuadratic({ x: 120, y: 130 }, { x: 160, y: 158 }, { x: 200, y: 130 }),
      sampleQuadratic({ x: 134, y: 108 }, { x: 160, y: 130 }, { x: 186, y: 108 }),
      sampleQuadratic({ x: 160, y: 90 }, { x: 154, y: 160 }, { x: 162, y: 236 }, 24)
    ]
  },
  {
    id: "swan",
    name: "Kuğu",
    buildStrokes: () => [
      sampleQuadratic({ x: 94, y: 180 }, { x: 160, y: 242 }, { x: 222, y: 176 }),
      sampleCubic({ x: 98, y: 178 }, { x: 128, y: 140 }, { x: 168, y: 152 }, { x: 198, y: 174 }, 26),
      sampleQuadratic({ x: 108, y: 154 }, { x: 144, y: 168 }, { x: 182, y: 184 }),
      sampleCubic({ x: 198, y: 174 }, { x: 228, y: 138 }, { x: 208, y: 88 }, { x: 164, y: 104 }, 34),
      sampleLine({ x: 164, y: 104 }, { x: 144, y: 112 }, 10)
    ]
  }
];

let currentPattern = LATTE_PATTERNS[0];
let lastPatternId = null;
let guideStrokes = [];
let guidePoints = [];
let hitGuide = new Uint8Array(0);
let isDrawingLatte = false;
let lastLattePt = null;
let drawnPointsCount = 0;
let outsidePointsCount = 0;
let artHistory = [];

function rebuildGuideCanvas() {
  gctx.clearRect(0, 0, ART_SIZE, ART_SIZE);
  gctx.save();
  gctx.lineCap = "round";
  gctx.lineJoin = "round";
  gctx.strokeStyle = "#FAF3E8";
  gctx.lineWidth = ART_RULES.softOutDist * 1.6;
  guideStrokes.forEach((pts) => {
    gctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? gctx.moveTo(p.x, p.y) : gctx.lineTo(p.x, p.y)));
    gctx.stroke();
  });
  gctx.restore();
}

function pushArtSnapshot() {
  if (artHistory.length >= 25) artHistory.shift();
  artHistory.push({
    image: sctx.getImageData(0, 0, ART_SIZE, ART_SIZE),
    hitGuide: new Uint8Array(hitGuide),
    drawnPointsCount,
    outsidePointsCount
  });
}

function undoLastLatteStroke() {
  if (artHistory.length === 0) return;
  audio.click();
  const snap = artHistory.pop();
  sctx.putImageData(snap.image, 0, 0);
  hitGuide = snap.hitGuide;
  drawnPointsCount = snap.drawnPointsCount;
  outsidePointsCount = snap.outsidePointsCount;
  renderLatteCanvasFrame();
  updateLatteLiveUI();
}

function ensureCupArtOverlay(containerEl, id) {
  if (!containerEl) return null;
  let img = $(id);
  if (!img) {
    img = document.createElement("img");
    img.id = id;
    img.className = "cup-latte-art-overlay hidden";
    img.alt = "Çizilen latte art";
    containerEl.appendChild(img);
  }
  return img;
}

function syncCupArtOverlays() {
  const barOverlay = ensureCupArtOverlay($("active-cup-zone"), "active-cup-art");
  const custOverlay = ensureCupArtOverlay($("customer-counter-cup"), "customer-cup-art");

  const showBar = state.cupType === "latte" && state.cupStage === "hazir" && Boolean(state.latteArtDataUrl);
  if (barOverlay) {
    if (showBar) {
      barOverlay.src = state.latteArtDataUrl;
      barOverlay.classList.remove("hidden");
    } else {
      barOverlay.classList.add("hidden");
    }
  }

  const showCust = state.readyCupType === "latte" && Boolean(state.latteArtDataUrl);
  if (custOverlay) {
    if (showCust) {
      custOverlay.src = state.latteArtDataUrl;
      custOverlay.classList.remove("hidden");
    } else {
      custOverlay.classList.add("hidden");
    }
  }
}

function saveLatteArtToGallery(entry) {
  state.shiftArtworks.push(entry);
  try {
    const raw = localStorage.getItem(ART_STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.unshift(entry);
    localStorage.setItem(ART_STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    // Kota / gizli sekme
  }
}

function pickLattePattern() {
  const pool = LATTE_PATTERNS.filter((p) => p.id !== lastPatternId);
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  lastPatternId = chosen.id;
  return chosen;
}

function computeLatteStats() {
  let covered = 0;
  for (let i = 0; i < hitGuide.length; i++) if (hitGuide[i]) covered++;
  const coverage = hitGuide.length > 0 ? covered / hitGuide.length : 0;
  const accuracy = drawnPointsCount > 0 ? Math.max(0, 1 - outsidePointsCount / drawnPointsCount) : 1;

  let bonus = 0;
  let tier = "Geliştirilmeli";
  let tierClass = "failed";

  if (drawnPointsCount >= ART_RULES.minDrawnPoints) {
    if (coverage >= 0.85 && accuracy >= 0.86) {
      bonus = 25;
      tier = "Altın";
      tierClass = "tier-gold";
    } else if (coverage >= 0.68 && accuracy >= 0.65) {
      bonus = 15;
      tier = "Başarılı";
      tierClass = "tier-mid";
    } else if (coverage >= 0.50 && accuracy >= 0.45) {
      bonus = 8;
      tier = "İdare Eder";
      tierClass = "tier-low";
    }
  }

  return {
    coverage,
    accuracy,
    bonus,
    tier,
    tierClass,
    passed: bonus > 0,
    failed: bonus === 0 && drawnPointsCount >= ART_RULES.minDrawnPoints
  };
}

function updateLatteLiveUI() {
  const stats = computeLatteStats();
  const el = $("latte-live-stats");
  if (!el) return;

  const covPct = Math.round(stats.coverage * 100);
  const accPct = Math.round(stats.accuracy * 100);

  el.classList.remove("tier-gold", "tier-mid", "tier-low", "failed");
  latteCanvas.classList.remove("art-ok", "art-failed");

  if (drawnPointsCount === 0) {
    el.textContent = "Altın (+₺25) • Başarılı (+₺15) • İdare Eder (+₺8)";
    return;
  }

  el.classList.add(stats.tierClass);
  if (stats.bonus > 0) {
    latteCanvas.classList.add("art-ok");
    el.textContent = `${stats.tier}! +₺${stats.bonus} (İz: %${covPct} • Doğ: %${accPct})`;
  } else {
    if (stats.failed) latteCanvas.classList.add("art-failed");
    el.textContent = `İzleme: %${covPct} • Doğruluk: %${accPct} (En az %50 izle)`;
  }
}

function renderLatteCanvasFrame(lastErrorPt = null) {
  lctx.fillStyle = "#5C3D28";
  lctx.fillRect(0, 0, ART_SIZE, ART_SIZE);

  const cremaGrad = lctx.createRadialGradient(148, 140, 20, 160, 160, 142);
  cremaGrad.addColorStop(0, "#8E5E3E");
  cremaGrad.addColorStop(0.75, "#744A30");
  cremaGrad.addColorStop(1, "#573620");

  lctx.beginPath();
  lctx.arc(160, 160, 138, 0, Math.PI * 2);
  lctx.fillStyle = cremaGrad;
  lctx.fill();
  lctx.lineWidth = 4;
  lctx.strokeStyle = "#3B2314";
  lctx.stroke();

  lctx.save();
  lctx.globalAlpha = 0.16;
  lctx.drawImage(guideCanvas, 0, 0);
  lctx.restore();

  lctx.save();
  lctx.lineCap = "round";
  lctx.lineJoin = "round";
  lctx.setLineDash([6, 6]);
  lctx.strokeStyle = "rgba(250, 243, 232, 0.72)";
  lctx.lineWidth = 2;
  guideStrokes.forEach((pts) => {
    lctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? lctx.moveTo(p.x, p.y) : lctx.lineTo(p.x, p.y)));
    lctx.stroke();
  });
  lctx.setLineDash([]);
  lctx.restore();

  if (drawnPointsCount === 0 && guideStrokes[0]?.[0]) {
    const s = guideStrokes[0][0];
    lctx.beginPath();
    lctx.arc(s.x, s.y, 7.5, 0, Math.PI * 2);
    lctx.fillStyle = "#E8A23E";
    lctx.fill();
    lctx.lineWidth = 2;
    lctx.strokeStyle = "#2B2118";
    lctx.stroke();
  }

  lctx.drawImage(strokeCanvas, 0, 0);

  if (lastErrorPt) {
    lctx.beginPath();
    lctx.arc(lastErrorPt.x, lastErrorPt.y, 11, 0, Math.PI * 2);
    lctx.strokeStyle = "rgba(214, 92, 68, 0.78)";
    lctx.lineWidth = 2.5;
    lctx.stroke();
  }
}

function resetLatteCanvas(pickNew = false) {
  if (pickNew) currentPattern = pickLattePattern();

  guideStrokes = currentPattern.buildStrokes();
  guidePoints = guideStrokes.flat();
  hitGuide = new Uint8Array(guidePoints.length);
  artHistory = [];
  rebuildGuideCanvas();

  isDrawingLatte = false;
  lastLattePt = null;
  drawnPointsCount = 0;
  outsidePointsCount = 0;

  sctx.clearRect(0, 0, ART_SIZE, ART_SIZE);

  const titleEl = $("latte-pattern-name");
  if (titleEl) titleEl.textContent = `Desen: ${currentPattern.name}`;

  renderLatteCanvasFrame();
  updateLatteLiveUI();
}

function openLatteArtModal() {
  resetLatteCanvas(true);
  $("latte-overlay").classList.remove("hidden");
}

function canvasPos(e) {
  const rect = latteCanvas.getBoundingClientRect();
  const innerLeft = rect.left + latteCanvas.clientLeft;
  const innerTop = rect.top + latteCanvas.clientTop;
  const innerW = latteCanvas.clientWidth || rect.width;
  const innerH = latteCanvas.clientHeight || rect.height;
  return {
    x: ((e.clientX - innerLeft) / innerW) * ART_SIZE,
    y: ((e.clientY - innerTop) / innerH) * ART_SIZE
  };
}

function nearestGuideDistance(x, y) {
  let minD = Infinity;
  for (let i = 0; i < guidePoints.length; i++) {
    const d = Math.hypot(x - guidePoints[i].x, y - guidePoints[i].y);
    if (d < minD) minD = d;
    if (d <= ART_RULES.coverageDist) hitGuide[i] = 1;
  }
  return minD;
}

function stampArtPoint(x, y) {
  drawnPointsCount++;
  const dist = nearestGuideDistance(x, y);
  const errorPt = dist > ART_RULES.softOutDist ? { x, y } : null;
  if (errorPt) outsidePointsCount++;

  const r = ART_RULES.brushRadius;
  const grad = sctx.createRadialGradient(x, y, r * 0.15, x, y, r);
  grad.addColorStop(0, "rgba(255, 252, 245, 0.82)");
  grad.addColorStop(0.55, "rgba(249, 237, 218, 0.48)");
  grad.addColorStop(1, "rgba(244, 226, 198, 0)");

  sctx.fillStyle = grad;
  sctx.beginPath();
  sctx.arc(x, y, r, 0, Math.PI * 2);
  sctx.fill();

  return errorPt;
}

latteCanvas.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  latteCanvas.setPointerCapture?.(e.pointerId);
  pushArtSnapshot();
  isDrawingLatte = true;
  const p = canvasPos(e);
  lastLattePt = p;
  const err = stampArtPoint(p.x, p.y);
  renderLatteCanvasFrame(err);
  updateLatteLiveUI();
});

latteCanvas.addEventListener("pointermove", (e) => {
  if (!isDrawingLatte) return;
  const p = canvasPos(e);
  const prev = lastLattePt || p;
  const segLen = Math.hypot(p.x - prev.x, p.y - prev.y);
  const steps = Math.max(1, Math.ceil(segLen / 2.5));

  let lastErr = null;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const err = stampArtPoint(prev.x + (p.x - prev.x) * t, prev.y + (p.y - prev.y) * t);
    if (err) lastErr = err;
  }

  lastLattePt = p;
  renderLatteCanvasFrame(lastErr);
  updateLatteLiveUI();
});

const stopLatteDraw = () => {
  isDrawingLatte = false;
  lastLattePt = null;
};
window.addEventListener("pointerup", stopLatteDraw);
window.addEventListener("pointercancel", stopLatteDraw);

$("btn-latte-undo").addEventListener("click", undoLastLatteStroke);

$("btn-latte-clear").addEventListener("click", () => {
  audio.click();
  resetLatteCanvas(false);
});

$("btn-latte-done").addEventListener("click", () => {
  const stats = computeLatteStats();
  const hasDrawing = drawnPointsCount >= 10;

  state.latteArtBonus = stats.bonus;
  state.latteArtDataUrl = hasDrawing ? strokeCanvas.toDataURL("image/png") : null;
  state.latteArtMeta = {
    patternName: currentPattern.name,
    coverage: Math.round(stats.coverage * 100),
    accuracy: Math.round(stats.accuracy * 100),
    bonus: stats.bonus,
    tier: stats.tier,
    passed: stats.passed,
    createdAt: Date.now()
  };

  state.pitcherFull = false;
  state.milkSteamed = false;
  state.cupStage = "hazir";
  state.cupAt = "counter";
  $("latte-overlay").classList.add("hidden");
  audio.bell();
  renderBar();
  pulseCupBounce();
  spawnPopRing(48.5, 76.5);

  showToast(
    stats.bonus > 0
      ? `${currentPattern.name}: ${stats.tier} (+₺${stats.bonus})`
      : "Latte bonussuz tamamlandı."
  );
});

/* =========================================================
   SERVİS ALANI -> MÜŞTERİ TEZGÂHI
   ========================================================= */
function moveCupToCustomerCounter() {
  if (isBusy()) return;
  if (state.cupStage !== "hazir") return;
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  audio.bell();
  hideToast();
  toggleRecipeNote(false);
  state.readyCupForCustomer = MENU[state.cupType].hazir;
  state.readyCupType = state.cupType;

  $("customer-cup-img").src =
    state.cupType === "latte" && state.latteArtDataUrl
      ? MENU.latte.espresso
      : state.readyCupForCustomer;
  syncCupArtOverlays();

  const cupEl = $("customer-counter-cup");
  cupEl.style.left = "";
  cupEl.style.bottom = "";
  cupEl.style.top = "";
  cupEl.classList.remove("hidden");
  $("customer-dialogue").textContent = "Harika kokuyor!";

  switchScene("customer");
}

/* =========================================================
   ÖDEME DİYALOĞU (TEK "ÖDEMEYİ AL" BUTONU)
   ========================================================= */
function deliverCoffeeToCustomer() {
  if (!state.running || state.patience === 0 || !state.readyCupForCustomer || state.paymentOpen) return;
  audio.cash();
  hideToast();
  state.patiencePaused = true;
  state.paymentOpen = true;
  toggleRecipeNote(false);

  $("customer-counter-cup").classList.add("hidden");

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
    tierText = "Yüksek Sabır Bahşişi";
    tip = 25;
    reaction = state.currentCustomer.happy;
  } else if (ratio > 0.25) {
    tierText = "Standart Bahşiş";
    tip = 10;
    reaction = state.currentCustomer.meh;
  } else {
    tierText = "Geç Servis";
    tip = 0;
    reaction = state.currentCustomer.angry;
  }

  const artBonus = correct ? state.latteArtBonus : 0;
  const total = Math.max(20, basePrice + tip + artBonus);

  // Galeriye yalnızca gerçekten teslim edilen latte art kaydedilir
  if (state.readyCupType === "latte" && state.latteArtDataUrl && state.latteArtMeta) {
    saveLatteArtToGallery({
      ...state.latteArtMeta,
      dataUrl: state.latteArtDataUrl
    });
  }

  state.cash += total;
  state.served++;
  state.totalTipEarned += Math.max(0, tip) + artBonus;
  updateHUD();

  $("payment-title").textContent = correct ? "Ödeme Hazır!" : "Sipariş Uyuşmadı";
  $("payment-text").textContent = `"${reaction}"`;

  let html = `
    <div class="payment-row"><span>${MENU[state.orderKey].name} Taban Fiyat</span><strong>₺${basePrice}</strong></div>
    <div class="payment-row"><span>${tierText}</span><strong>${tip >= 0 ? `+₺${tip}` : `-₺${Math.abs(tip)}`}</strong></div>
  `;
  if (artBonus > 0) {
    const label = state.latteArtMeta?.tier ? ` (${state.latteArtMeta.tier})` : "";
    html += `<div class="payment-row"><span>Latte Art Bonusu${label}</span><strong>+₺${artBonus}</strong></div>`;
  }
  html += `<div class="payment-row total"><span>Toplam Kazanç</span><strong>₺${total}</strong></div>`;

  if (state.readyCupType === "latte" && state.latteArtDataUrl && state.latteArtMeta) {
    const m = state.latteArtMeta;
    html += `
      <div class="payment-art-preview">
        <div class="payment-art-cup"><img src="${state.latteArtDataUrl}" alt="${m.patternName} deseni"></div>
        <div class="payment-art-info">
          <strong>${m.patternName} (${m.tier})</strong><br>
          İzleme: %${m.coverage} • Doğruluk: %${m.accuracy}<br>
          <span>${artBonus > 0 ? `Bonus: +₺${artBonus}` : (!correct && m.bonus > 0 ? "Yanlış sipariş (bonus eklenmedi)" : "Bonus yok")}</span>
        </div>
      </div>
    `;
  }

  $("payment-breakdown").innerHTML = html;
  $("payment-overlay").classList.remove("hidden");
}

function collectPayment() {
  if (!state.paymentOpen) return;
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
  clearTimeout(customerLeaveTimer);
  customerLeaveTimer = null;
  cancelActiveDrags();
  clearFx();
  hideToast();
  state.readyCupForCustomer = null;
  state.readyCupType = null;
  state.knockboxOpen = false;
  $("customer-counter-cup").classList.add("hidden");
  $("latte-overlay").classList.add("hidden");
  $("trash-overlay").classList.add("hidden");
  $("payment-overlay").classList.add("hidden");
  $("hud-order-group").classList.add("hidden");
  toggleRecipeNote(false);
  updateHUD();
  $("end-stats").innerHTML = `
    <div class="payment-row"><span>Vardiya Süresi</span><strong>05:00</strong></div>
    <div class="payment-row"><span>Servis Edilen Müşteri</span><strong>${state.served} kişi</strong></div>
    <div class="payment-row"><span>Toplam Bahşiş / Bonus</span><strong>₺${state.totalTipEarned}</strong></div>
    <div class="payment-row"><span>Tamir Gideri</span><strong>-₺${state.repairSpent}</strong></div>
    <div class="payment-row total"><span>Toplam Kasa</span><strong>₺${state.cash}</strong></div>
  `;

  if (state.shiftArtworks.length > 0) {
    const cards = state.shiftArtworks
      .map((a) => `
        <div class="art-gallery-item">
          <div class="payment-art-cup"><img src="${a.dataUrl}" alt="${a.patternName}"></div>
          <span>${a.patternName}</span>
        </div>
      `)
      .join("");
    $("end-stats").innerHTML += `
      <div class="art-gallery-strip">
        <div class="art-gallery-title">Kaydedilen Latte Artlar (${state.shiftArtworks.length})</div>
        <div class="art-gallery-grid">${cards}</div>
      </div>
    `;
  }

  $("end-overlay").classList.remove("hidden");
}

/* =========================================================
   EVRENSEL SÜRÜKLE-BIRAK
   ========================================================= */
function makeDraggable(el, targetEl, { canStart, onDrop, onClick }) {
  let dragging = false;
  let moved = false;
  let startX = 0, startY = 0;
  let origLeft = 0, origTop = 0;
  const stage = $("game-stage");

  el.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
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

      targetEl.classList.toggle("drop-hover", isOverlapping(el, targetEl));
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.classList.remove("dragging");
      targetEl.classList.remove("drop-hover");
      el.style.left = "";
      el.style.top = "";
      el.style.bottom = "";
      dragging = false;
      activeDragCleanups.delete(cleanup);
    };

    const onUp = () => {
      if (!dragging) return;
      const hit = moved && isOverlapping(el, targetEl);
      cleanup();
      if (hit && onDrop) onDrop();
      else if (!moved && onClick) onClick();
    };

    activeDragCleanups.add(cleanup);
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

/* Müzik Kontrolleri (Efektleri etkilemez) */
$("btn-music").addEventListener("click", () => {
  if (!audio.musicOn && audio.musicVolume === 0) {
    audio.setMusicVolume(0.65);
  }
  audio.toggleMusic();
  syncAudioUI();
});

$("music-volume-slider").addEventListener("input", (e) => {
  const val = Number(e.target.value) / 100;
  audio.setMusicVolume(val);
  if (val === 0 && audio.musicOn) {
    audio.musicOn = false;
    audio.stopMusic();
  } else if (val > 0 && !audio.musicOn) {
    audio.musicOn = true;
    audio.startMusic();
  }
  syncAudioUI();
});

/* Ses Efekt Kontrolleri (Müziği etkilemez) */
$("btn-sfx").addEventListener("click", () => {
  if (!audio.sfxOn && audio.sfxVolume === 0) {
    audio.setSfxVolume(0.75);
  }
  const on = audio.toggleSfx();
  syncAudioUI();
  if (on) audio.click();
});

$("sfx-volume-slider").addEventListener("input", (e) => {
  const val = Number(e.target.value) / 100;
  audio.setSfxVolume(val);
  if (val === 0 && audio.sfxOn) {
    audio.sfxOn = false;
  } else if (val > 0 && !audio.sfxOn) {
    audio.sfxOn = true;
  }
  syncAudioUI();
});

$("grinder-zone").addEventListener("click", handleGrinderClick);
$("portafilter-zone").addEventListener("click", () => {
  if (isBusy()) return;
  if (state.portafilter === "bos") handleGrinderClick();
  else if (state.portafilter === "ogutulmus") handleTemperClick();
  else if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
  } else handleCimbaliClick();
});
$("temper-zone").addEventListener("click", handleTemperClick);
$("knockbox-zone").addEventListener("click", handleKnockboxClick);
$("cimbali-zone").addEventListener("click", handleCimbaliClick);
$("milk-box-zone").addEventListener("click", handleMilkClick);
$("serving-zone").addEventListener("click", moveCupToCustomerCounter);

$("btn-trash-cup").addEventListener("click", openTrashModal);
$("btn-trash-cancel").addEventListener("click", closeTrashModal);
$("btn-trash-confirm").addEventListener("click", confirmTrashCup);
$("trash-overlay").addEventListener("click", (e) => {
  if (e.target === $("trash-overlay")) closeTrashModal();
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
  onClick: () => showToast("Kahveyi müşteriye uzat!")
});

makeDraggable($("active-cup-zone"), $("serving-zone"), {
  canStart: () => state.cupStage === "hazir" && !isBusy(),
  onDrop: moveCupToCustomerCounter,
  onClick: moveCupToCustomerCounter
});

makeDraggable($("coffee-bag-zone"), $("grinder-zone"), {
  canStart: () => state.beansLeft <= 0 && !state.grinderBroken && state.portafilter !== "kullanilmis" && !isBusy(),
  onDrop: refillBeans,
  onClick: refillBeans
});

$("coffee-bag-zone").addEventListener("click", () => {
  if (isBusy()) return;
  if (state.grinderBroken) {
    audio.warn();
    showToast("Önce öğütücüyü tamir et!");
    return;
  }
  if (state.portafilter === "kullanilmis") {
    audio.warn();
    showToast("Önce posayı çekmeceye boşalt!");
    return;
  }
  if (state.beansLeft > 0) refillBeans();
});

syncAudioUI();