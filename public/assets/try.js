// Try it yourself: the findings method on a made-up person. Nothing here is real data.
{
  const $ = (id) => document.getElementById(id);
  const state = { effect: 10, nights: 90, seed: 3, shuffles: [], qseed: 0 };

  const rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const pos = (x) => 50 + (Math.max(-30, Math.min(30, x)) / 60) * 100;
  const pct = (x) => (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(0) + "%";

  // One night per row: bad night or not, and that day's spending (log-normal, as real
  // spending is), raised by the true effect after a bad night.
  function data() {
    const r = rng(state.seed * 7919 + 1);
    const ys = [], flags = [];
    for (let i = 0; i < state.nights; i++) {
      const z = Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
      const bad = r() < 0.25;
      flags.push(bad);
      ys.push(Math.exp(z * 0.55) * (bad ? 1 + state.effect / 100 : 1));
    }
    return { ys, flags };
  }

  function diff(ys, flags) {
    let sb = 0, nb = 0, sg = 0, ng = 0;
    ys.forEach((y, i) => { if (flags[i]) { sb += y; nb++; } else { sg += y; ng++; } });
    return nb && ng ? ((sb / nb) / (sg / ng) - 1) * 100 : 0;
  }

  let current = data();

  function method() {
    const { ys, flags } = current;
    const est = diff(ys, flags);
    const bad = ys.filter((_, i) => flags[i]), good = ys.filter((_, i) => !flags[i]);
    const r = rng(state.seed * 31 + state.nights + state.effect * 1000);
    const boots = [];
    for (let k = 0; k < 400; k++) {
      let sb = 0, sg = 0;
      for (let i = 0; i < bad.length; i++) sb += bad[Math.floor(r() * bad.length)];
      for (let i = 0; i < good.length; i++) sg += good[Math.floor(r() * good.length)];
      boots.push(((sb / bad.length) / (sg / good.length) - 1) * 100);
    }
    boots.sort((a, b) => a - b);
    return { est, lo: boots[10], hi: boots[389] };
  }

  function drawMethod() {
    const { est, lo, hi } = method();
    const found = lo > 0;
    $("effect-out").textContent = "+" + state.effect + "%";
    $("nights-out").textContent = state.nights;
    $("verdict").textContent = found ? "Found an effect" : "Can’t tell yet";
    $("verdict").style.color = found ? "var(--spend)" : "#fff";
    $("verdict-text").textContent = found
      ? "The whole 95% range is above zero, so luck is an unlikely explanation."
      : "The 95% range still includes zero, so this could be luck. Try more nights, or a bigger effect.";
    $("truth").style.left = $("truth-l").style.left = pos(state.effect) + "%";
    $("est").style.left = pos(est) + "%";
    $("ci").style.left = pos(lo) + "%";
    $("ci").style.width = pos(hi) - pos(lo) + "%";
    $("legend").textContent = `Orange dot: the estimate (${pct(est)}). Orange bar: 95% range (${pct(lo)} to ${pct(hi)}). Blue line: the truth you chose.`;
    $("real").style.left = pos(est) + "%";
    return est;
  }

  function drawShuffles() {
    const est = diff(current.ys, current.flags);
    const counts = new Array(30).fill(0);
    state.shuffles.forEach((v) => counts[Math.max(0, Math.min(29, Math.floor((v + 30) / 2)))]++);
    const mx = Math.max(1, ...counts);
    const bars = $("bars");
    bars.querySelectorAll("div").forEach((d) => d.remove());
    counts.forEach((c) => {
      const d = document.createElement("div");
      d.style.height = (c / mx) * 100 + "%";
      bars.insertBefore(d, $("real"));
    });
    const n = state.shuffles.length;
    const asBig = state.shuffles.filter((v) => Math.abs(v) >= Math.abs(est)).length;
    $("shuffle-text").textContent = n
      ? `${asBig} of ${n} shuffles (${Math.round((asBig / n) * 100)}%) were at least as far from zero as the real result.`
      : "No shuffles yet. Press the button to see what luck alone looks like.";
  }

  function drawQuestions() {
    const r = rng(state.qseed * 104729 + 5);
    const host = $("qs");
    host.textContent = "";
    let hits = 0;
    for (let i = 0; i < 20; i++) {
      const hit = state.qseed > 0 && r() < 0.05;
      hits += hit;
      const d = document.createElement("div");
      if (hit) d.className = "hit";
      d.append("Q" + (i + 1));
      const b = document.createElement("b");
      b.textContent = state.qseed ? (hit ? "Looks real!" : "Nothing") : "?";
      d.append(b);
      host.append(d);
    }
    $("q-text").textContent = state.qseed
      ? `${hits} of 20 questions look “real”, and every one is a fluke.`
      : "Press the button. Every answer comes from random numbers.";
  }

  const refresh = () => { current = data(); state.shuffles = []; drawMethod(); drawShuffles(); };
  $("effect").addEventListener("input", (e) => { state.effect = +e.target.value; refresh(); });
  $("nights").addEventListener("input", (e) => { state.nights = +e.target.value; refresh(); });
  $("rerun").addEventListener("click", () => { state.seed++; refresh(); });
  $("shuffle").addEventListener("click", () => {
    const r = rng(Date.now() % 100000);
    for (let k = 0; k < 50; k++) {
      const f = current.flags.slice();
      for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; }
      state.shuffles.push(diff(current.ys, f));
    }
    drawShuffles();
  });
  $("clear").addEventListener("click", () => { state.shuffles = []; drawShuffles(); });
  $("ask").addEventListener("click", () => { state.qseed++; drawQuestions(); });

  drawMethod();
  drawShuffles();
  drawQuestions();
}
