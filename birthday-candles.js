class BirthdayCandles extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.run = 0;
    this.blowCount = 0;
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; min-height: 100vh; color: #573b4b; font-family: ui-rounded, "Trebuchet MS", sans-serif; }
        * { box-sizing: border-box; }
        .page { position: relative; min-height: 100vh; overflow: hidden; background: radial-gradient(circle at 50% 35%, #fffdf9 0, #fff7f1 48%, #f9e7e9 100%); }
        .wrap { position: relative; z-index: 1; width: min(100% - 32px, 620px); margin: auto; padding: 46px 0 35px; text-align: center; }
        .eyebrow { color: #d7787e; font-size: .75rem; font-weight: bold; letter-spacing: .22em; text-transform: uppercase; }
        h1 { margin: 12px 0 8px; color: #704456; font-family: Georgia, serif; font-size: clamp(2.4rem, 8vw, 4rem); font-weight: normal; line-height: 1.05; }
        .intro { margin: 0 0 24px; color: #947c84; line-height: 1.5; }
        form { display: flex; flex-wrap: wrap; align-items: end; justify-content: center; gap: 10px; }
        label { display: grid; gap: 6px; text-align: left; color: #826875; font-size: .75rem; font-weight: bold; letter-spacing: .04em; }
        input, select, button { min-height: 44px; border-radius: 12px; font: inherit; }
        input, select { width: 140px; border: 1px solid #e8d4d7; padding: 0 12px; background: #fff; color: #573b4b; }
        input[name="name"] { width: 160px; }
        input:focus-visible, select:focus-visible, button:focus-visible { outline: 3px solid #b478a0; outline-offset: 3px; }
        button { border: 0; padding: 0 22px; background: #d87f87; color: white; font-weight: bold; cursor: pointer; box-shadow: 0 5px 0 #bd6873; }
        button:hover { background: #c9707b; }
        button:active { transform: translateY(3px); box-shadow: 0 2px 0 #bd6873; }
        button:disabled { opacity: .55; cursor: default; }
        .scene { position: relative; height: 330px; margin: 8px auto 0; width: min(100%, 400px); }
        .sparkle { position: absolute; color: #e8b6a8; font-size: 24px; }
        .s1 { top: 72px; left: 9%; } .s2 { top: 120px; right: 7%; font-size: 17px; } .s3 { top: 28px; right: 23%; font-size: 13px; }
        .cake { position: absolute; bottom: 30px; left: 50%; width: min(75%, 290px); height: 145px; transform: translateX(-50%); border-radius: 16px 16px 22px 22px; background: repeating-linear-gradient(to bottom, #f1b3a5 0 39px, #fbe0ca 39px 48px); box-shadow: inset -12px 0 #e7a298, 0 12px 20px #c7908c38; }
        .icing { position: absolute; inset: 0 0 auto; height: 28px; border-radius: 15px 15px 40% 40%; background: #fff7e9; box-shadow: 0 5px 0 #f6dbca; }
        .icing::after { content: ""; position: absolute; top: 18px; left: 7%; width: 14%; height: 22px; border-radius: 0 0 50% 50%; background: #fff7e9; box-shadow: 67px 7px #fff7e9, 137px 2px #fff7e9, 198px 6px #fff7e9; }
        .plate { position: absolute; bottom: 20px; left: 50%; width: min(85%, 330px); height: 16px; transform: translateX(-50%); border-radius: 50%; background: #e2bec1; box-shadow: 0 5px 0 #cfa8af; }
        .candles { position: absolute; top: 0; bottom: 0; left: 50%; width: min(75%, 290px); transform: translateX(-50%); }
        .candle { position: absolute; bottom: 166px; width: 9px; height: 46px; border-radius: 3px 3px 1px 1px; background: repeating-linear-gradient(45deg, var(--color) 0 5px, #fff5e8 5px 9px); transform: translateX(-50%); animation: drop var(--duration) cubic-bezier(.2,.7,.25,1) var(--delay) both; }
        .candle::before { content: ""; position: absolute; left: 3px; top: -5px; width: 2px; height: 6px; background: #73565a; }
        .flame { position: absolute; left: 0; top: -20px; width: 9px; height: 15px; border-radius: 70% 30% 65% 35%; background: #ffc968; box-shadow: 0 0 12px 3px #ffd78b; transform: rotate(45deg); animation: flicker .6s ease-in-out infinite alternate; }
        .out .flame { display: none; }
        @keyframes drop { from { opacity: 0; transform: translate(-50%, -145px); } to { opacity: 1; transform: translate(-50%, 0); } }
        @keyframes flicker { to { transform: rotate(35deg) scale(.85); } }
        .status { min-height: 3em; margin: 0 auto 12px; color: #8d727d; line-height: 1.5; }
        .blow { background: #a688a2; box-shadow: 0 5px 0 #8e7189; }
        .blow:hover { background: #967991; }
        .hint { margin-top: 20px; color: #b19ba2; font-size: .8rem; }
        canvas { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; pointer-events: none; }
        [hidden] { display: none !important; }
        @media (max-width: 480px) { .wrap { padding-top: 30px; } form { gap: 10px 8px; } label { flex: 1 1 43%; } input, select, input[name="name"] { width: 100%; } form button { width: 100%; } .scene { height: 300px; } .icing::after { box-shadow: 55px 7px #fff7e9, 110px 2px #fff7e9, 165px 6px #fff7e9; } }
        @media (prefers-reduced-motion: reduce) { .candle, .flame { animation-duration: .01ms; animation-delay: 0ms; animation-iteration-count: 1; } }
      </style>
      <main class="page">
        <div class="wrap">
          <div class="eyebrow">A little wish, just for you</div>
          <h1>Make a wish.</h1>
          <p class="intro">A little cake for a big celebration.</p>
          <form>
            <label>Name <input name="name" maxlength="80" placeholder="Birthday person" autocomplete="given-name"></label>
            <label>Count by <select name="mode"><option value="count">Candles</option><option value="date">Birth date</option></select></label>
            <label class="count-label">Candles <input name="count" type="number" min="0" max="200" value="10" inputmode="numeric"></label>
            <label class="date-label" hidden>Birth date <input name="date" type="date"></label>
            <button type="submit">Celebrate</button>
          </form>
          <div class="scene" aria-hidden="true">
            <span class="sparkle s1">✳</span><span class="sparkle s2">✦</span><span class="sparkle s3">✦</span>
            <div class="plate"></div><div class="cake"><div class="icing"></div></div><div class="candles"></div>
          </div>
          <p class="status" role="status" aria-live="polite">Your cake is waiting. Make it yours above!</p>
          <button type="button" class="blow" hidden>Blow out candles</button>
          <p class="hint">Made for making wishes ✨</p>
        </div>
        <canvas aria-hidden="true"></canvas>
      </main>`;
  }

  connectedCallback() {
    const root = this.shadowRoot;
    this.form = root.querySelector("form");
    this.status = root.querySelector(".status");
    this.candles = root.querySelector(".candles");
    this.blowButton = root.querySelector(".blow");
    this.canvas = root.querySelector("canvas");
    this.fields = this.form.elements;
    const params = new URLSearchParams(location.search);
    this.fields.name.value = params.get("name") || "";
    const count = params.get("candles") ?? params.get("count");
    if (count !== null) this.fields.count.value = count;
    if (params.has("date")) {
      this.fields.date.value = params.get("date");
      this.fields.mode.value = "date";
    }
    this.message = (params.get("message") ?? params.get("word") ?? "Congratiolations").trim().slice(0, 80) || "Congratiolations";
    this.updateMode();
    this.onModeChange = () => this.updateMode();
    this.onSubmit = event => this.celebrate(event);
    this.onBlow = () => this.blow();
    this.fields.mode.addEventListener("change", this.onModeChange);
    this.form.addEventListener("submit", this.onSubmit);
    this.blowButton.addEventListener("click", this.onBlow);
  }

  disconnectedCallback() {
    this.run++;
    this.stopAudio();
    cancelAnimationFrame(this.confettiFrame);
    clearTimeout(this.dropTimer);
    this.fields.mode.removeEventListener("change", this.onModeChange);
    this.form.removeEventListener("submit", this.onSubmit);
    this.blowButton.removeEventListener("click", this.onBlow);
  }

  updateMode() {
    const byDate = this.fields.mode.value === "date";
    this.shadowRoot.querySelector(".count-label").hidden = byDate;
    this.shadowRoot.querySelector(".date-label").hidden = !byDate;
    this.fields.count.required = !byDate;
    this.fields.date.required = byDate;
  }

  celebrate(event) {
    event.preventDefault();
    let count;
    if (this.fields.mode.value === "date") {
      const date = this.fields.date.value;
      const today = new Date();
      const [year, month, day] = date.split("-").map(Number);
      count = today.getFullYear() - year - (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day) ? 1 : 0);
      if (!date || date > `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}` || count > 200) {
        this.status.textContent = "Please choose a birth date within the last 200 years.";
        return;
      }
    } else {
      count = this.fields.count.valueAsNumber;
      if (!Number.isInteger(count) || count < 0 || count > 200) {
        this.status.textContent = "Please choose between 0 and 200 candles.";
        return;
      }
    }

    const run = ++this.run;
    this.stopAudio();
    cancelAnimationFrame(this.confettiFrame);
    clearTimeout(this.dropTimer);
    this.canvas.getContext("2d").clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.candles.replaceChildren();
    this.blowCount = 0;
    this.ready = false;
    this.blowButton.hidden = true;
    const name = this.fields.name.value.trim();
    const greeting = name ? ` for ${name}` : "";
    this.status.textContent = `Setting ${count} ${count === 1 ? "candle" : "candles"} on the cake${greeting}…`;
    const colors = ["#d77d88", "#9d83aa", "#e7ae6e", "#8dbbb0", "#d596ac"];
    const duration = Math.max(180, 700 - count * 5);
    const interval = Math.min(140, 1800 / Math.max(count, 1));
    for (let i = 0; i < count; i++) {
      const candle = document.createElement("div");
      candle.className = "candle";
      candle.style.left = `${8 + ((i + 0.5) / count) * 84}%`;
      candle.style.setProperty("--color", colors[i % colors.length]);
      candle.style.setProperty("--duration", `${duration}ms`);
      candle.style.setProperty("--delay", `${i * interval}ms`);
      const flame = document.createElement("span");
      flame.className = "flame";
      candle.append(flame);
      this.candles.append(candle);
    }
    if (count === 0) {
      this.finish();
      return;
    }
    this.startAudio(run);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.dropTimer = setTimeout(() => {
      if (run !== this.run) return;
      this.ready = true;
      this.blowButton.hidden = false;
      this.status.textContent = `Make a wish${greeting}! Blow into your microphone, or use the button. Three blows will do it.`;
    }, reduced ? 0 : duration + (count - 1) * interval);
  }

  async startAudio(run) {
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (run !== this.run) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      this.stream = stream;
      this.audioContext = new AudioContext();
      const analyser = this.audioContext.createAnalyser();
      analyser.fftSize = 1024;
      this.audioContext.createMediaStreamSource(stream).connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      let armed = true;
      let quietSince = 0;
      const listen = time => {
        if (run !== this.run || !this.audioContext) return;
        analyser.getByteTimeDomainData(samples);
        let sum = 0;
        for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
        const volume = Math.sqrt(sum / samples.length);
        if (this.ready && armed && volume > 0.12) {
          this.blow();
          armed = false;
          quietSince = 0;
        } else if (volume < 0.05) {
          if (!quietSince) quietSince = time;
          if (time - quietSince > 400) armed = true;
        } else {
          quietSince = 0;
        }
        if (this.audioContext) this.audioFrame = requestAnimationFrame(listen);
      };
      this.audioFrame = requestAnimationFrame(listen);
    } catch {
      if (run === this.run) this.stopAudio();
    }
  }

  stopAudio() {
    cancelAnimationFrame(this.audioFrame);
    if (this.stream) this.stream.getTracks().forEach(track => track.stop());
    this.stream = null;
    if (this.audioContext) this.audioContext.close().catch(() => {});
    this.audioContext = null;
  }

  blow() {
    if (!this.ready) return;
    this.blowCount++;
    const candles = [...this.candles.children];
    const extinguished = Math.floor(candles.length * this.blowCount / 3);
    candles.forEach((candle, index) => candle.classList.toggle("out", index < extinguished));
    if (this.blowCount >= 3) {
      this.finish();
    } else {
      this.status.textContent = `Keep going! ${3 - this.blowCount} ${this.blowCount === 2 ? "blow" : "blows"} to go.`;
    }
  }

  finish() {
    this.run++;
    this.ready = false;
    this.stopAudio();
    this.blowButton.hidden = true;
    const name = this.fields.name.value.trim();
    this.status.textContent = `${this.message}${name ? `, ${name}` : ""}!`;
    this.confetti();
  }

  confetti() {
    const canvas = this.canvas;
    const width = canvas.width = canvas.clientWidth;
    const height = canvas.height = canvas.clientHeight;
    const context = canvas.getContext("2d");
    const mask = document.createElement("canvas");
    mask.width = width;
    mask.height = height;
    const text = mask.getContext("2d");
    let size = Math.min(64, width / 5);
    text.font = `bold ${size}px sans-serif`;
    if (text.measureText(this.message).width > width * 0.9) size *= width * 0.9 / text.measureText(this.message).width;
    text.font = `bold ${size}px sans-serif`;
    text.textAlign = "center";
    text.textBaseline = "middle";
    text.fillText(this.message, width / 2, Math.min(height * 0.47, 300));
    const pixels = text.getImageData(0, 0, width, height).data;
    const particles = [];
    const colors = ["#e5818c", "#eab97c", "#a48bb1", "#8ec2b1", "#e0a6b0"];
    const step = Math.max(3, Math.ceil(Math.sqrt(width * height / 35000)));
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        if (pixels[(y * width + x) * 4 + 3] > 128) {
          particles.push({ x, y, startX: Math.random() * width, startY: -Math.random() * height * 0.5, color: colors[particles.length % colors.length], delay: Math.random() * 600 });
        }
      }
    }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start;
    const draw = time => {
      if (start === undefined) start = time;
      context.clearRect(0, 0, width, height);
      let complete = true;
      for (const particle of particles) {
        const progress = reduced ? 1 : Math.max(0, Math.min(1, (time - start - particle.delay) / 1800));
        if (progress < 1) complete = false;
        const ease = 1 - (1 - progress) ** 3;
        context.fillStyle = particle.color;
        context.fillRect(particle.startX + (particle.x - particle.startX) * ease, particle.startY + (particle.y - particle.startY) * ease, step, step);
      }
      if (!complete) this.confettiFrame = requestAnimationFrame(draw);
    };
    this.confettiFrame = requestAnimationFrame(draw);
  }
}

customElements.define("birthday-candles", BirthdayCandles);
