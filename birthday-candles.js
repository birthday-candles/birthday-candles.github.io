const MIC_TEST_KEY = "birthday-candles:mic-test"; // localStorage: {"threshold":n} after a test, {"skipped":true} after skipping
const SETTINGS_KEY = "birthday-candles:settings"; // localStorage: the form fields {name, mode, count, date, message}
const DEFAULT_MESSAGE = "Congratulations";
const ROOM_LISTEN_MS = 1200; // without a saved Blow threshold, listen to the room this long first
const METER_MAX = 0.3; // RMS level shown as a full meter
// Cake geometry, in cqw (1% of the cake's width). The CSS reads these through --rx, --ry and --ty.
// A deeper top oval (bigger CAKE_RY) means the cake is seen more from above, which leaves room for bigger candles.
const CAKE_RX = 44; // half the cake's width
const CAKE_RY = 22; // half the depth of the top oval
const CAKE_TOP = 36; // y of the top oval's centre
const TOP_RX = CAKE_RX * 0.86; // candles keep clear of the rim
const TOP_RY = CAKE_RY * 0.8;
const CANDLE_SPAN = 3; // width a full-size candle with its flame needs, plus a small gap
const FLAME_SPAN = 5.8; // height of a full-size flame and wick, which must stay visible

class BirthdayCandles extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.run = 0;
    this.blowCount = 0;
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; min-height: 100vh; color: #f3e3e8; font-family: ui-rounded, "Trebuchet MS", sans-serif; }
        * { box-sizing: border-box; }
        page-wrap, eyebrow-text, level-meter, meter-track, meter-fill, meter-mark, mic-actions, cake-screen, cake-reveal, cake-scene, cake-3d, cake-stand, cake-shadow, cake-side, cake-drips, base-border, cake-top, top-border, cake-candles, after-actions, cake-drip, cake-rosette, cake-candle { display: block; }
        .page { position: relative; min-height: 100vh; overflow: hidden; background: radial-gradient(ellipse at 50% 30%, #6a4159 0, #46283a 50%, #2a1723 100%); }
        page-wrap { position: relative; z-index: 1; width: min(100% - 32px, 620px); margin: auto; padding: 46px 0 35px; text-align: center; }
        eyebrow-text { color: #f4a9b4; font-size: .75rem; font-weight: bold; letter-spacing: .22em; text-transform: uppercase; }
        h1 { margin: 12px 0 8px; color: #fff3f5; font-family: Georgia, serif; font-size: clamp(2.4rem, 8vw, 4rem); font-weight: normal; line-height: 1.05; }
        .intro { margin: 0 0 24px; color: #dcc2cd; line-height: 1.5; }
        form { display: flex; flex-wrap: wrap; align-items: end; justify-content: center; gap: 10px; }
        label { display: grid; gap: 6px; text-align: left; color: #ecd3dc; font-size: .75rem; font-weight: bold; letter-spacing: .04em; }
        input, select, button { min-height: 44px; border-radius: 12px; font: inherit; }
        input, select { width: 140px; border: 1px solid #ffffff40; padding: 0 12px; background: #fffafb; color: #4a2c3c; }
        input[name="name"] { width: 160px; }
        input:focus-visible, select:focus-visible, button:focus-visible, summary:focus-visible { outline: 3px solid #f6c56b; outline-offset: 3px; }
        button { border: 0; padding: 0 22px; background: #e07f8c; color: white; font-weight: bold; cursor: pointer; box-shadow: 0 5px 0 #b45f6d; }
        button:hover { background: #d16f7d; }
        button:active { transform: translateY(3px); box-shadow: 0 2px 0 #b45f6d; }
        button:disabled { opacity: .55; cursor: default; }
        cake-scene { position: relative; width: min(100%, 560px); margin: 8px auto 0; }
        cake-sparkle { position: absolute; color: #f6d58a; font-size: 24px; text-shadow: 0 0 10px #f6d58a99; }
        .s1 { top: 12%; left: 2%; } .s2 { top: 22%; right: 1%; font-size: 17px; } .s3 { top: 2%; right: 18%; font-size: 13px; }
        /* The cake is drawn in container units: 1cqw = 1% of the cake's width. --rx, --ry, --ty come from the script. */
        cake-3d { container-type: inline-size; position: relative; width: 100%; aspect-ratio: 100 / 93; }
        cake-stand { position: absolute; left: 0; top: calc(var(--ty) + 28cqw - var(--ry) - 3cqw); width: 100cqw; height: calc(var(--ry) * 2 + 6cqw); border-radius: 50%; background: radial-gradient(ellipse at 50% 38%, #ffffff, #eee7ee 55%, #c9bccb 100%); box-shadow: 0 1.6cqw 0 #a493a8, 0 3cqw 0 #6d5470, 0 6cqw 7cqw #0000008c; }
        cake-shadow { position: absolute; left: calc(50cqw - var(--rx) - 2cqw); top: calc(var(--ty) + 25cqw - var(--ry) * .7); width: calc(var(--rx) * 2 + 4cqw); height: calc(var(--ry) * 1.9); border-radius: 50%; background: radial-gradient(ellipse, #3d24335e 40%, #0000 70%); }
        /* Buttercream sides: cylinder shading, light spatula strokes, a little darker towards the base. */
        cake-side { position: absolute; left: calc(50cqw - var(--rx)); top: var(--ty); width: calc(var(--rx) * 2); height: calc(25cqw + var(--ry)); border-radius: 0 0 var(--rx) var(--rx) / 0 0 var(--ry) var(--ry);
          background: linear-gradient(to right, #6b2f4a59, #0000 18%, #ffffff47 40%, #ffffff14 52%, #0000 70%, #6b2f4a66), repeating-linear-gradient(90deg, #ffffff12 0 .6cqw, #0000 .6cqw 2.3cqw, #a0405a0d 2.3cqw 2.8cqw, #0000 2.8cqw 4.1cqw), linear-gradient(#0000 55%, #b8607618), #f2b9c6; }
        cake-drip { position: absolute; border-radius: 0 0 999px 999px; background: linear-gradient(to right, #ffffff, #fff5f7 55%, #e9cdd6); box-shadow: 0 .4cqw .6cqw #7a3a5326; }
        cake-top { position: absolute; left: calc(50cqw - var(--rx)); top: calc(var(--ty) - var(--ry)); width: calc(var(--rx) * 2); height: calc(var(--ry) * 2); border-radius: 50%; background: radial-gradient(ellipse at 40% 35%, #ffffff, #fff6f8 45%, #f6e2e8 80%, #ecccd6); box-shadow: inset 0 -.8cqw 1.2cqw #d9a9b866; }
        /* Piped buttercream rosettes: a swirl of ridges on a lit dome, squashed for perspective. */
        cake-rosette { position: absolute; width: var(--size); height: calc(var(--size) * .72); translate: -50% -60%; border-radius: 50%;
          background: repeating-conic-gradient(from var(--turn), #ffffff00 0 14deg, #c9839833 14deg 24deg), radial-gradient(circle at 42% 32%, #ffffff 0 12%, #ffe9ef 35%, #f4bfcd 70%, #db97aa); box-shadow: 0 .35cqw .5cqw #7a3a5340; }
        cake-rosette.white { background: repeating-conic-gradient(from var(--turn), #ffffff00 0 14deg, #c9a2ae33 14deg 24deg), radial-gradient(circle at 42% 32%, #ffffff 0 20%, #fbf2f5 50%, #ead3db 85%); }
        cake-candles { position: absolute; inset: 0; }
        cake-candle { position: absolute; width: var(--w); height: var(--h); translate: -50% -100%; scale: var(--s); transform-origin: 50% 100%; border-radius: calc(var(--w) * .3) calc(var(--w) * .3) 1px 1px; background: linear-gradient(to right, #0000002a, #0000 35%, #ffffff70 50%, #0000 65%, #0000002a), repeating-linear-gradient(-35deg, var(--color) 0 calc(var(--w) * .6), #fff5e8 0 calc(var(--w) * 1.1)); animation: drop var(--duration) cubic-bezier(.2,.7,.25,1) var(--delay) both; }
        cake-candle::before { content: ""; position: absolute; left: 50%; top: calc(var(--w) * -.55); width: max(1px, calc(var(--w) * .18)); height: calc(var(--w) * .6); translate: -50% 0; background: #4f3a3e; }
        candle-flame { position: absolute; left: 50%; top: calc(var(--w) * -2.4); width: calc(var(--w) * 1.1); height: calc(var(--w) * 1.9); margin-left: calc(var(--w) * -.55); border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%; background: radial-gradient(ellipse at 50% 72%, #fffbe6, #ffc968 55%, #ff9f43); box-shadow: 0 0 calc(var(--w) * 1.6) calc(var(--w) * .5) #ffd78bcc; transform-origin: 50% 100%; animation: flicker .6s ease-in-out infinite alternate; }
        .out candle-flame { display: none; }
        @keyframes drop { from { opacity: 0; transform: translateY(-40cqw); } to { opacity: 1; transform: none; } }
        @keyframes flicker { from { transform: rotate(-4deg); } to { transform: rotate(4deg) scaleY(.85); } }
        .status { min-height: 3em; margin: 0 auto 12px; color: #ecd6de; line-height: 1.5; }
        level-meter { display: grid; gap: 6px; width: min(100%, 260px); margin: 0 auto 16px; color: #ecd3dc; font-size: .75rem; font-weight: bold; letter-spacing: .04em; }
        meter-track { position: relative; height: 12px; border-radius: 6px; background: #ffffff26; overflow: hidden; }
        meter-fill { position: absolute; inset: 0 auto 0 0; width: 0; background: #b99ab5; }
        meter-fill.strong { background: #f6c56b; }
        meter-mark { position: absolute; top: 0; bottom: 0; width: 2px; background: #fff3f5; }
        .mic-test { margin: 0 auto 26px; padding: 22px 22px 16px; border: 1px solid #ffffff2e; border-radius: 18px; background: #ffffff12; }
        .mic-test h2 { margin: 0 0 8px; color: #fff3f5; font-family: Georgia, serif; font-size: 1.4rem; font-weight: normal; }
        .mic-text { margin: 0 auto 14px; max-width: 30em; color: #e5ccd6; line-height: 1.5; }
        .mic-test level-meter { margin-bottom: 14px; }
        .blow-dots { display: flex; justify-content: center; gap: 10px; margin: 0 0 16px; padding: 0; list-style: none; }
        .blow-dots li { width: 16px; height: 16px; border: 2px solid #ffffff59; border-radius: 50%; transition: background .2s; }
        .blow-dots li.done { border-color: #f6c56b; background: #f6c56b; }
        mic-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
        .link { min-height: 0; padding: 4px 10px; background: none; box-shadow: none; color: #f2b8c6; font-weight: normal; text-decoration: underline; }
        .link:hover { background: none; color: #fff3f5; }
        .link:active { transform: none; box-shadow: none; }
        .mic-help { margin-top: 14px; text-align: left; color: #dcc3cd; font-size: .85rem; line-height: 1.5; }
        .mic-help summary { cursor: pointer; text-align: center; color: #f2b8c6; }
        .mic-help ul { margin: 10px 0 0; padding-left: 1.2em; }
        .mic-help li + li { margin-top: 6px; }
        .mic-help b { color: #fff3f5; }
        .secondary { background: #9d7fa6; box-shadow: 0 5px 0 #765b80; }
        .secondary:hover { background: #8e7097; }
        .secondary:active { box-shadow: 0 2px 0 #765b80; }
        cake-reveal { margin: 4px 0 6px; }
        .reveal-text { margin: 0 0 14px; color: #fff3f5; font-family: Georgia, serif; font-size: 1.6rem; }
        after-actions { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px; margin-bottom: 8px; }
        .blow { background: #9d7fa6; box-shadow: 0 5px 0 #765b80; }
        .blow:hover { background: #8e7097; }
        .hint { margin-top: 20px; color: #b893a5; font-size: .8rem; }
        canvas { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; pointer-events: none; }
        [hidden] { display: none !important; }
        @media (max-width: 480px) { page-wrap { padding-top: 30px; } form { gap: 10px 8px; } label { flex: 1 1 43%; } input, select, input[name="name"] { width: 100%; } form button { width: 100%; } }
        @media (prefers-reduced-motion: reduce) { cake-candle, candle-flame { animation-duration: .01ms; animation-delay: 0ms; animation-iteration-count: 1; } }
      </style>
      <main class="page">
        <page-wrap>
          <eyebrow-text>A little wish, just for you</eyebrow-text>
          <h1>Make a wish.</h1>
          <p class="intro">A little cake for a big celebration.</p>
          <section class="mic-test" aria-labelledby="mic-title">
            <h2 id="mic-title">First, a quick microphone test</h2>
            <p class="mic-text" role="status" aria-live="polite">You'll blow the candles out by blowing at your screen. First we listen to the room for a moment, then you blow 3 times so the cake knows how strong your blow is.</p>
            <level-meter class="test-meter" hidden aria-hidden="true">
              <meter-label>Microphone level</meter-label>
              <meter-track><meter-fill></meter-fill><meter-mark hidden></meter-mark></meter-track>
            </level-meter>
            <ol class="blow-dots" aria-hidden="true"><li></li><li></li><li></li></ol>
            <mic-actions>
              <button type="button" class="mic-start">Start microphone test</button>
              <button type="button" class="link mic-skip">Skip the test</button>
            </mic-actions>
            <details class="mic-help">
              <summary>How to turn on the microphone</summary>
              <ul>
                <li>When your browser asks to use the microphone, choose <b>Allow</b>.</li>
                <li><b>Chrome or Edge:</b> click the icon left of the web address, open <b>Site settings</b>, set <b>Microphone</b> to <b>Allow</b>, then reload the page.</li>
                <li><b>Safari on a Mac:</b> in the Safari menu choose <b>Settings for this website</b> and set <b>Microphone</b> to <b>Allow</b>. <b>iPhone or iPad:</b> tap <b>aA</b> in the address bar, then <b>Website settings</b>, <b>Microphone</b>, <b>Allow</b>.</li>
                <li><b>Firefox:</b> click the microphone icon left of the web address, remove the block, then reload the page.</li>
                <li><b>Still silent?</b> Your computer may be blocking the browser. On Windows open <b>Settings → Privacy &amp; security → Microphone</b> and turn on microphone access for apps and desktop apps. On a Mac open <b>System Settings → Privacy &amp; Security → Microphone</b> and turn on your browser.</li>
                <li>Check that your microphone isn't muted and is chosen as the input device in your sound settings.</li>
              </ul>
            </details>
          </section>
          <cake-screen hidden>
          <form>
            <label>Name <input name="name" maxlength="80" placeholder="Birthday person" autocomplete="given-name"></label>
            <label>Count by <select name="mode"><option value="count">Candles</option><option value="date">Birth date</option></select></label>
            <label class="count-label">Candles <input name="count" type="number" min="0" max="200" value="10" inputmode="numeric"></label>
            <label class="date-label" hidden>Birth date <input name="date" type="date"></label>
            <label>Message <input name="message" maxlength="80" placeholder="${DEFAULT_MESSAGE}"></label>
            <button type="submit">Celebrate</button>
            <button type="button" class="secondary share">Share</button>
          </form>
          <cake-reveal hidden>
            <p class="reveal-text"></p>
            <button type="button" class="light">Tap to light the candles</button>
          </cake-reveal>
          <cake-scene aria-hidden="true">
            <cake-sparkle class="s1">✳</cake-sparkle><cake-sparkle class="s2">✦</cake-sparkle><cake-sparkle class="s3">✦</cake-sparkle>
            <cake-3d>
              <cake-stand></cake-stand>
              <cake-shadow></cake-shadow>
              <cake-side></cake-side>
              <cake-drips></cake-drips>
              <base-border></base-border>
              <cake-top></cake-top>
              <top-border></top-border>
              <cake-candles></cake-candles>
            </cake-3d>
          </cake-scene>
          <p class="status" role="status" aria-live="polite">Your cake is waiting. Make it yours above!</p>
          <level-meter class="cake-meter" hidden aria-hidden="true">
            <meter-label>Blow strength</meter-label>
            <meter-track><meter-fill></meter-fill><meter-mark></meter-mark></meter-track>
          </level-meter>
          <button type="button" class="blow" hidden>Blow out candles</button>
          <button type="button" class="link cancel" hidden>Cancel</button>
          <after-actions hidden>
            <button type="button" class="again">Light the candles again</button>
            <button type="button" class="link own">Make your own cake</button>
          </after-actions>
          <p class="hint">Made for making wishes ✨</p>
          <button type="button" class="link mic-again">Test the microphone again</button>
          </cake-screen>
        </page-wrap>
        <canvas aria-hidden="true"></canvas>
      </main>`;
    this.frostCake();
  }

  // Frosting details: drips over the front edge and piped rosettes around the top rim and the base.
  frostCake() {
    const root = this.shadowRoot;
    const cake = root.querySelector("cake-3d");
    cake.style.setProperty("--rx", `${CAKE_RX}cqw`);
    cake.style.setProperty("--ry", `${CAKE_RY}cqw`);
    cake.style.setProperty("--ty", `${CAKE_TOP}cqw`);
    const drips = root.querySelector("cake-drips");
    const dripCount = 15;
    for (let i = 0; i < dripCount; i++) {
      const angle = Math.PI * (0.06 + 0.88 * (i + 0.5) / dripCount);
      const width = 3.5 + (i * 7 % 3);
      const drip = document.createElement("cake-drip");
      drip.style.left = `${50 + CAKE_RX * Math.cos(angle) - width / 2}cqw`;
      drip.style.top = `${CAKE_TOP + CAKE_RY * Math.sin(angle) - 1}cqw`;
      drip.style.width = `${width}cqw`;
      drip.style.height = `${4 + (i * 5 % 7)}cqw`;
      drips.append(drip);
    }
    const ring = (container, count, from, to, centreY, size, className) => {
      const spots = Array.from({ length: count }, (_, i) => from + (to - from) * (to - from >= 2 * Math.PI ? i / count : i / (count - 1)));
      spots.sort((a, b) => Math.sin(a) - Math.sin(b)); // back to front
      spots.forEach((angle, i) => {
        const rosette = document.createElement("cake-rosette");
        if (className) rosette.className = className;
        rosette.style.left = `${50 + CAKE_RX * Math.cos(angle)}cqw`;
        rosette.style.top = `${centreY + CAKE_RY * Math.sin(angle)}cqw`;
        rosette.style.setProperty("--size", `${size * (0.88 + 0.12 * Math.sin(angle))}cqw`);
        rosette.style.setProperty("--turn", `${i * 47 % 360}deg`);
        container.append(rosette);
      });
    };
    ring(root.querySelector("top-border"), 36, 0, 2 * Math.PI, CAKE_TOP, 5.4, "");
    ring(root.querySelector("base-border"), 26, -0.12, Math.PI + 0.12, CAKE_TOP + 25, 6.2, "white");
  }

  // Candles on concentric circles in a unit disc; ring k holds a share of candles proportional to its radius.
  static rings(count, ringCount, twist) {
    const radii = Array.from({ length: ringCount }, (_, k) => count === 1 ? 0 : (k + 1) / ringCount);
    const total = radii.reduce((a, b) => a + b, 0);
    const perRing = radii.map(r => Math.floor(count * r / total));
    let left = count - perRing.reduce((a, b) => a + b, 0);
    for (let k = ringCount - 1; left > 0; k = (k - 1 + ringCount) % ringCount, left--) perRing[k]++;
    const spots = [];
    radii.forEach((r, k) => {
      for (let j = 0; j < perRing[k]; j++) {
        const angle = Math.PI / 2 + twist * k + 2 * Math.PI * (j + 0.5 * (k % 2)) / perRing[k];
        spots.push({ x: r * Math.cos(angle), y: r * Math.sin(angle) });
      }
    });
    return spots;
  }

  // Largest candle scale (1 = full size) at which no two candles overlap side by side
  // and no candle hides the flame of a candle behind it.
  static fit(spots) {
    let scale = 1;
    for (let i = 0; i < spots.length; i++) {
      for (let j = i + 1; j < spots.length; j++) {
        const dx = Math.abs(spots[i].x - spots[j].x) * TOP_RX;
        const dy = Math.abs(spots[i].y - spots[j].y) * TOP_RY;
        scale = Math.min(scale, Math.max(dx / CANDLE_SPAN, dy / FLAME_SPAN));
      }
    }
    return scale;
  }

  // Try ring counts and twists; keep the arrangement that allows the biggest candles.
  static layout(count) {
    let best = { spots: [], scale: 1 };
    for (let ringCount = 1; ringCount <= 14 && ringCount <= count; ringCount++) {
      for (const twist of [0, 0.3, 0.7, 1, 1.618]) {
        const spots = BirthdayCandles.rings(count, ringCount, twist);
        const scale = BirthdayCandles.fit(spots);
        if (!best.spots.length || scale > best.scale + 0.01) best = { spots, scale };
      }
    }
    best.spots.sort((a, b) => a.y - b.y); // back to front
    return best;
  }

  connectedCallback() {
    const root = this.shadowRoot;
    this.form = root.querySelector("form");
    this.status = root.querySelector(".status");
    this.candles = root.querySelector("cake-candles");
    this.blowButton = root.querySelector(".blow");
    this.cancelButton = root.querySelector(".cancel");
    this.canvas = root.querySelector("canvas");
    this.meter = root.querySelector(".cake-meter");
    this.meterFill = this.meter.querySelector("meter-fill");
    this.meterMark = this.meter.querySelector("meter-mark");
    this.meterLabel = this.meter.querySelector("meter-label");
    this.meterTrack = this.meter.querySelector("meter-track");
    this.testMeter = root.querySelector(".test-meter");
    this.testFill = this.testMeter.querySelector("meter-fill");
    this.testMark = this.testMeter.querySelector("meter-mark");
    this.micText = root.querySelector(".mic-text");
    this.micStart = root.querySelector(".mic-start");
    this.micSkip = root.querySelector(".mic-skip");
    this.micAgain = root.querySelector(".mic-again");
    this.micHelp = root.querySelector(".mic-help");
    this.micSection = root.querySelector(".mic-test");
    this.micIntro = this.micText.textContent;
    this.party = root.querySelector("cake-screen");
    this.blowDots = [...root.querySelectorAll(".blow-dots li")];
    this.shareButton = root.querySelector(".share");
    this.reveal = root.querySelector("cake-reveal");
    this.revealText = root.querySelector(".reveal-text");
    this.lightButton = root.querySelector(".light");
    this.after = root.querySelector("after-actions");
    this.againButton = root.querySelector(".again");
    this.ownButton = root.querySelector(".own");
    this.threshold = BirthdayCandles.loadMicTest()?.threshold || 0;
    this.fields = this.form.elements;
    // The form always holds this device's own saved settings; a Cake link never changes them.
    const settings = BirthdayCandles.loadSettings();
    for (const key of ["name", "mode", "count", "date", "message"]) if (typeof settings[key] === "string") this.fields[key].value = settings[key];
    if (!["count", "date"].includes(this.fields.mode.value)) this.fields.mode.value = "count";
    const params = new URLSearchParams(location.search);
    this.cakeLink = BirthdayCandles.readCakeLink(params);
    if (!this.cakeLink) {
      // A link with only a name or a Message just fills in the form.
      if (params.has("name")) this.fields.name.value = params.get("name").slice(0, 80);
      const message = params.get("message") ?? params.get("word");
      if (message !== null) this.fields.message.value = message.slice(0, 80);
    }
    this.updateMode();
    this.showScreen(this.cakeLink ? "link" : this.micTestDone() ? "party" : "test");
    this.onModeChange = () => this.updateMode();
    this.onFieldInput = () => this.saveSettings();
    this.form.addEventListener("input", this.onFieldInput);
    this.onSubmit = event => this.celebrate(event);
    this.onBlow = () => this.blow();
    this.onShare = () => this.share();
    this.onLight = () => this.lightCakeLink();
    this.onOwn = () => this.makeOwnCake();
    this.shareButton.addEventListener("click", this.onShare);
    this.lightButton.addEventListener("click", this.onLight);
    this.againButton.addEventListener("click", this.onLight);
    this.ownButton.addEventListener("click", this.onOwn);
    this.onMicStart = () => this.micTest();
    this.onMicSkip = () => this.skipMicTest();
    this.onMicAgain = () => this.showScreen("test");
    this.micAgain.addEventListener("click", this.onMicAgain);
    this.fields.mode.addEventListener("change", this.onModeChange);
    this.form.addEventListener("submit", this.onSubmit);
    this.blowButton.addEventListener("click", this.onBlow);
    this.onCancel = () => this.cancel();
    this.cancelButton.addEventListener("click", this.onCancel);
    this.micStart.addEventListener("click", this.onMicStart);
    this.micSkip.addEventListener("click", this.onMicSkip);
  }

  disconnectedCallback() {
    this.run++;
    this.stopAudio();
    cancelAnimationFrame(this.confettiFrame);
    clearTimeout(this.dropTimer);
    this.micStart.removeEventListener("click", this.onMicStart);
    this.micSkip.removeEventListener("click", this.onMicSkip);
    this.micAgain.removeEventListener("click", this.onMicAgain);
    this.fields.mode.removeEventListener("change", this.onModeChange);
    this.form.removeEventListener("submit", this.onSubmit);
    this.form.removeEventListener("input", this.onFieldInput);
    this.blowButton.removeEventListener("click", this.onBlow);
    this.cancelButton.removeEventListener("click", this.onCancel);
    this.shareButton.removeEventListener("click", this.onShare);
    this.lightButton.removeEventListener("click", this.onLight);
    this.againButton.removeEventListener("click", this.onLight);
    this.ownButton.removeEventListener("click", this.onOwn);
  }

  // A link is a Cake link when it has a Candle count, or (older links) a Birth date: then it opens a ready cake.
  // Share never writes a Birth date into a link; see docs/adr/0001.
  static readCakeLink(params) {
    const candles = params.get("candles") ?? params.get("count");
    let count = NaN;
    if (candles !== null) count = Number(candles);
    else if (params.has("date")) count = BirthdayCandles.ageOn(params.get("date"));
    if (!Number.isInteger(count) || count < 0 || count > 200) return null;
    return { count, name: (params.get("name") ?? "").trim().slice(0, 80), message: BirthdayCandles.cleanMessage(params.get("message") ?? params.get("word")) };
  }

  static cleanMessage(text) {
    return (text ?? "").trim().slice(0, 80) || DEFAULT_MESSAGE;
  }

  // Age today for a YYYY-MM-DD Birth date; NaN for a missing, invalid or future date.
  static ageOn(date) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date ?? "");
    if (!match) return NaN;
    const [year, month, day] = match.slice(1).map(Number);
    const today = new Date();
    const age = today.getFullYear() - year - (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day) ? 1 : 0);
    return age >= 0 ? age : NaN;
  }

  micTestDone() {
    return BirthdayCandles.loadMicTest() !== null;
  }

  static loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
      return saved && typeof saved === "object" ? saved : {};
    } catch {
      return {};
    }
  }

  saveSettings() {
    const { name, mode, count, date, message } = this.fields;
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ name: name.value, mode: mode.value, count: count.value, date: date.value, message: message.value }));
    } catch {} // storage blocked: settings just aren't remembered
  }

  updateMode() {
    const byDate = this.fields.mode.value === "date";
    this.shadowRoot.querySelector(".count-label").hidden = byDate;
    this.shadowRoot.querySelector(".date-label").hidden = !byDate;
    this.fields.count.required = !byDate;
    this.fields.date.required = byDate;
  }

  // The cake the form describes, with the Age worked out now; null (and a hint in the status) if it isn't valid.
  readForm() {
    let count;
    if (this.fields.mode.value === "date") {
      count = BirthdayCandles.ageOn(this.fields.date.value);
      if (!(count <= 200)) {
        this.status.textContent = "Please choose a birth date within the last 200 years.";
        return null;
      }
    } else {
      count = this.fields.count.valueAsNumber;
      if (!Number.isInteger(count) || count < 0 || count > 200) {
        this.status.textContent = "Please choose between 0 and 200 candles.";
        return null;
      }
    }
    return { count, name: this.fields.name.value.trim(), message: BirthdayCandles.cleanMessage(this.fields.message.value) };
  }

  celebrate(event) {
    event.preventDefault();
    const cake = this.readForm();
    if (cake) this.light(cake);
  }

  // Share the cake as a Cake link: name, Candle count and Message, never the Birth date (docs/adr/0001).
  async share() {
    const cake = this.readForm();
    if (!cake) return;
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    if (cake.name) url.searchParams.set("name", cake.name);
    url.searchParams.set("candles", String(cake.count));
    if (cake.message !== DEFAULT_MESSAGE) url.searchParams.set("message", cake.message);
    const link = url.href;
    const forWhom = cake.name ? ` to ${cake.name}` : "";
    // On phones and tablets use the share sheet; elsewhere copy the link.
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: cake.name ? `A birthday cake for ${cake.name}` : "A birthday cake", url: link });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      this.status.textContent = `Cake link copied. Send it${forWhom}!`;
    } catch {
      this.status.textContent = `Copy this Cake link and send it${forWhom}: ${link}`;
    }
  }

  lightCakeLink() {
    this.reveal.hidden = true;
    this.after.hidden = true;
    this.light(this.cakeLink);
  }

  // Leave the Cake link: drop it from the address (so a reload doesn't reopen it) and show this device's own form.
  makeOwnCake() {
    this.cakeLink = null;
    history.replaceState(null, "", location.pathname + location.hash);
    this.showScreen(this.micTestDone() ? "party" : "test");
  }

  // Stop the Celebration and go back to the form, or to the Cake link's "Tap to light" screen.
  cancel() {
    this.showScreen(this.cakeLink ? "link" : "party");
  }

  // One Celebration: candles appear, are lit, are blown out, and the Message is shown.
  light({ count, name, message }) {
    this.celebration = { name, message };
    this.after.hidden = true;
    this.form.hidden = true;
    this.cancelButton.hidden = false;
    this.micAgain.hidden = true;
    const run = ++this.run;
    this.stopAudio();
    cancelAnimationFrame(this.confettiFrame);
    clearTimeout(this.dropTimer);
    this.canvas.getContext("2d").clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.candles.replaceChildren();
    this.blowCount = 0;
    this.ready = false;
    this.blowButton.hidden = true;
    const greeting = name ? ` for ${name}` : "";
    this.status.textContent = `Setting ${count} ${count === 1 ? "candle" : "candles"} on the cake${greeting}…`;
    const colors = ["#d77d88", "#9d83aa", "#e7ae6e", "#8dbbb0", "#d596ac"];
    const duration = Math.max(180, 700 - count * 5);
    const interval = Math.min(140, 1800 / Math.max(count, 1));
    const { spots, scale: size } = BirthdayCandles.layout(count);
    spots.forEach(({ x, y }, i) => {
      const candle = document.createElement("cake-candle");
      // Project the unit disc onto the top oval (centre 50,30), keeping clear of the rim.
      candle.style.left = `${50 + x * TOP_RX}cqw`;
      candle.style.top = `${CAKE_TOP + y * TOP_RY}cqw`;
      candle.style.zIndex = Math.round((y + 1) * 100);
      candle.style.setProperty("--w", `${2.2 * size}cqw`);
      candle.style.setProperty("--h", `${12 * size}cqw`);
      candle.style.setProperty("--s", (0.85 + 0.15 * (y + 1) / 2).toFixed(3));
      candle.style.setProperty("--color", colors[i % colors.length]);
      candle.style.setProperty("--duration", `${duration}ms`);
      candle.style.setProperty("--delay", `${i * interval}ms`);
      const flame = document.createElement("candle-flame");
      candle.append(flame);
      this.candles.append(candle);
    });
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

  // Opens the microphone and calls onVolume(volume, time) every frame until this.run changes or stopAudio().
  // Call it straight from a click handler: the AudioContext is created before the first await, while the
  // browser still counts it as user-initiated; otherwise it may stay suspended and only hear silence.
  // Resolves true once listening, false if a newer run took over; rejects with the microphone error.
  async listenMic(run, onVolume) {
    if (!window.isSecureContext) throw new DOMException("Insecure context", "InsecureContextError");
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) throw new DOMException("No microphone API", "NotSupportedError");
    const context = new AudioContext();
    this.audioContext = context;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      if (this.audioContext === context) this.stopAudio();
      else context.close().catch(() => {});
      throw error;
    }
    if (run !== this.run || this.audioContext !== context) {
      stream.getTracks().forEach(track => track.stop());
      context.close().catch(() => {});
      return false;
    }
    this.stream = stream;
    await context.resume();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    const listen = time => {
      if (run !== this.run || this.audioContext !== context) return;
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
      onVolume(Math.sqrt(sum / samples.length), time);
      if (this.audioContext === context) this.audioFrame = requestAnimationFrame(listen);
    };
    this.audioFrame = requestAnimationFrame(listen);
    return true;
  }

  micProblem(error) {
    switch (error?.name) {
      case "InsecureContextError": return "The microphone only works when this page is opened over https (or on localhost).";
      case "NotSupportedError": return "This browser can't use a microphone here.";
      case "NotAllowedError":
      case "SecurityError": return "Microphone access is blocked.";
      case "NotFoundError":
      case "OverconstrainedError": return "No microphone was found. Plug one in or check your sound settings.";
      case "NotReadableError": return "The microphone is in use by another app, or your computer is blocking it.";
      default: return "The microphone could not start.";
    }
  }

  // Fill a meter for the current level; the mark shows the blow threshold (hidden when there is none).
  drawMeter(fill, mark, level, threshold) {
    const max = Math.max(METER_MAX, threshold * 2.5);
    fill.style.width = `${Math.min(1, level / max) * 100}%`;
    fill.classList.toggle("strong", threshold > 0 && level > threshold);
    mark.hidden = !threshold;
    mark.style.left = `${Math.min(1, threshold / max) * 100}%`;
  }

  // The stored microphone test result: {threshold} after a test, {skipped: true} after skipping, or null.
  static loadMicTest() {
    try {
      const saved = JSON.parse(localStorage.getItem(MIC_TEST_KEY));
      if (saved?.skipped === true) return { skipped: true };
      return saved?.threshold > 0 && saved.threshold < 1 ? { threshold: saved.threshold } : null;
    } catch {
      return null;
    }
  }

  static saveMicTest(result) {
    try {
      localStorage.setItem(MIC_TEST_KEY, JSON.stringify(result));
    } catch {} // storage blocked: the test simply shows again next visit
  }

  // "test" shows only the microphone test; "party" shows the settings and the cake.
  showScreen(screen) {
    this.run++;
    this.stopAudio();
    clearTimeout(this.dropTimer);
    cancelAnimationFrame(this.confettiFrame);
    this.canvas.getContext("2d").clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ready = false;
    this.micSection.hidden = screen !== "test";
    this.party.hidden = screen === "test";
    // "link": a Cake link's ready cake, waiting for a tap; the form stays hidden.
    this.form.hidden = screen !== "party";
    this.micAgain.hidden = screen !== "party";
    this.reveal.hidden = screen !== "link";
    this.after.hidden = true;
    this.blowButton.hidden = true;
    this.cancelButton.hidden = true;
    this.candles.replaceChildren();
    if (screen === "party") this.status.textContent = "Your cake is waiting. Make it yours above!";
    if (screen === "link") {
      const { name } = this.cakeLink;
      this.revealText.textContent = name ? `${name}, your cake is ready.` : "Your cake is ready.";
      this.status.textContent = "";
    }
    if (screen === "test") {
      this.endMicTest(this.micIntro, "Start microphone test");
      this.blowDots.forEach(dot => dot.classList.remove("done"));
      this.micSkip.hidden = false;
      this.micStart.hidden = false;
    }
  }

  // Step 1: listen to the room, then to three blows, and set the blow threshold from them.
  async micTest() {
    const run = ++this.run;
    this.stopAudio();
    clearTimeout(this.dropTimer);
    this.ready = false;
    this.blowButton.hidden = true;
    this.micStart.disabled = true;
    this.micHelp.open = false;
    this.blowDots.forEach(dot => dot.classList.remove("done"));
    this.testMeter.hidden = false;
    this.testFill.style.width = "0";
    this.testMark.hidden = true;
    this.micText.textContent = "Allow the microphone when your browser asks…";
    let phase = "noise";
    let start = 0;
    let noise = 0;
    let peak = 0;
    let fallingSince = 0;
    let level = 0;
    const peaks = [];
    const trigger = () => Math.min(0.3, Math.max(0.03, noise * 3));
    try {
      const started = await this.listenMic(run, (volume, time) => {
        level = Math.max(volume, level * 0.92);
        this.drawMeter(this.testFill, this.testMark, level, phase === "noise" ? 0 : trigger());
        if (phase === "noise") {
          start ||= time;
          noise = Math.max(noise, volume);
          if (time - start > 1500) {
            phase = "blow";
            this.micText.textContent = "Now blow at your screen, as if you're blowing out candles. Blow 1 of 3.";
          }
        } else if (volume > trigger()) {
          peak = Math.max(peak, volume);
          fallingSince = 0;
        } else if (peak) {
          fallingSince ||= time;
          if (time - fallingSince > 250) {
            peaks.push(peak);
            peak = 0;
            fallingSince = 0;
            this.blowDots[peaks.length - 1].classList.add("done");
            if (peaks.length < 3) this.micText.textContent = `Nice! Blow ${peaks.length + 1} of 3.`;
            else this.finishMicTest(noise, peaks);
          }
        }
      });
      if (started && phase === "noise") this.micText.textContent = "Listening to the room. Stay quiet for a moment…";
    } catch (error) {
      if (run !== this.run) return;
      this.endMicTest(`${this.micProblem(error)} See "How to turn on the microphone" below, then try again.`, "Try again");
      this.micHelp.open = true;
    }
  }

  finishMicTest(noise, peaks) {
    // Halfway to the softest test blow and above the room's noise, but always low enough that a blow
    // like the softest test blow still counts (a noisy room must not make blowing impossible).
    const softest = Math.min(...peaks);
    this.threshold = Math.min(softest * 0.8, Math.max(0.02, noise * 1.5, softest * 0.5));
    BirthdayCandles.saveMicTest({ threshold: this.threshold });
    this.run++;
    this.stopAudio();
    this.returnFromMicTest();
    this.status.textContent = this.cakeLink ? "Microphone ready. Tap to light the candles!" : "Microphone ready: the cake knows how strong your blow is. Make it yours above!";
  }

  skipMicTest() {
    if (!this.threshold) BirthdayCandles.saveMicTest({ skipped: true });
    this.returnFromMicTest();
  }

  // Back to where the Microphone test was opened from: the Cake link's cake, or the form.
  returnFromMicTest() {
    this.showScreen(this.cakeLink ? "link" : "party");
  }

  endMicTest(text, startLabel) {
    this.testMeter.hidden = true;
    this.micStart.disabled = false;
    this.micStart.textContent = startLabel;
    this.micText.textContent = text;
  }

  async startAudio(run) {
    this.meter.hidden = false;
    this.meterNote("Waiting for the microphone…");
    // A saved Microphone test wins; otherwise listen to the room for a moment and set the threshold above it.
    let threshold = this.threshold;
    let noise = 0;
    let listeningSince = 0;
    let armed = true;
    let quietSince = 0;
    let level = 0;
    try {
      const started = await this.listenMic(run, (volume, time) => {
        level = Math.max(volume, level * 0.92);
        if (!threshold) {
          listeningSince ||= time;
          noise = Math.max(noise, volume);
          if (time - listeningSince > ROOM_LISTEN_MS) threshold = Math.min(0.3, Math.max(0.04, noise * 3));
        }
        this.drawMeter(this.meterFill, this.meterMark, level, threshold);
        if (!threshold) return;
        if (this.ready && armed && volume > threshold) {
          this.blow();
          armed = false;
          quietSince = 0;
        } else if (volume < threshold * 0.45) {
          quietSince ||= time;
          if (time - quietSince > 400) armed = true;
        } else {
          quietSince = 0;
        }
      });
      if (started) this.meterNote("Blow strength", true);
    } catch (error) {
      if (run !== this.run) return;
      this.meter.hidden = false;
      this.meterNote(`${this.micProblem(error)} Use the button, or test the microphone below.`);
      this.micAgain.hidden = false; // the note points to it, also mid-Celebration and on a Cake link
    }
  }

  meterNote(text, showBar = false) {
    this.meterLabel.textContent = text;
    this.meterTrack.hidden = !showBar;
  }

  stopAudio() {
    cancelAnimationFrame(this.audioFrame);
    if (this.stream) this.stream.getTracks().forEach(track => track.stop());
    this.stream = null;
    if (this.audioContext) this.audioContext.close().catch(() => {});
    this.audioContext = null;
    if (this.meter) {
      this.meter.hidden = true;
      this.meterFill.style.width = "0";
    }
  }

  blow() {
    if (!this.ready) return;
    this.blowCount++;
    const candles = [...this.candles.children].reverse(); // front rows go out first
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
    const { name, message } = this.celebration;
    this.status.textContent = `${message}${name ? `, ${name}` : ""}!`;
    this.after.hidden = !this.cakeLink;
    this.form.hidden = !!this.cakeLink;
    this.cancelButton.hidden = true;
    this.micAgain.hidden = !!this.cakeLink;
    this.confetti(message);
  }

  confetti(message) {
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
    if (text.measureText(message).width > width * 0.9) size *= width * 0.9 / text.measureText(message).width;
    text.font = `bold ${size}px sans-serif`;
    text.textAlign = "center";
    text.textBaseline = "middle";
    text.fillText(message, width / 2, Math.min(height * 0.47, 300));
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
