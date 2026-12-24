// Renders /data/findings.json (contract: insights docs/findings-contract.md).
// Every value from the file is escaped before it joins the page.
{
  const DOMAINS = { whoop: "sleep data from my watch", amex: "card data", tv: "TV data" };
  const esc = (v) =>
    String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pct = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x) + "%";
  const pos = (x) => (50 + (Math.max(-30, Math.min(30, x)) / 60) * 100).toFixed(1) + "%";
  const longDate = (iso) =>
    new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const plural = (n, unit) => n + " " + unit + (n === 1 ? "" : "s");

  function progress(f) {
    const p = f.progress;
    const share = Math.min(100, Math.round((p.have / p.need) * 100));
    return `<div><div class="bar" role="img" aria-label="${esc(p.have)} of ${esc(p.need)} ${esc(f.unit)}s"><span style="width:${share}%"></span></div>
      <p class="meta" style="margin-top:8px"><span>${esc(plural(p.have, f.unit))} so far, of the ${esc(p.need)} needed</span></p></div>`;
  }

  function effect(f) {
    const r = f.result;
    const left = pos(r.low_pct), width = (parseFloat(pos(r.high_pct)) - parseFloat(left)).toFixed(1) + "%";
    return `<div class="effect">
      <p style="color:var(--on-night-2);font-size:15px">Compared with the rest, for ${esc(f.group_label)}</p>
      <p class="big" style="margin-top:8px">${esc(pct(r.effect_pct))}</p>
      <div class="scale" role="img" aria-label="Estimate ${esc(pct(r.effect_pct))}, likely between ${esc(pct(r.low_pct))} and ${esc(pct(r.high_pct))}">
        <div class="zero"></div>
        <div class="ci" style="left:${left};width:${width}"></div>
        <div class="est" style="left:${pos(r.effect_pct)}"></div>
        <div class="ticks"><span>−30%</span><span>same as usual</span><span>+30%</span></div>
      </div>
      <p style="color:var(--on-night-3);font-size:13px;margin-top:10px">Dot: best estimate. Bar: where the true value probably lies (95%), from ${esc(r.low_pct)}% to ${esc(r.high_pct)}%.</p>
    </div>`;
  }

  function lines(f) {
    const L = f.lines;
    const n = L.weeks.length;
    const path = (vals) =>
      vals.map((v, i) => (i ? "L" : "M") + ((i * 600) / (n - 1)).toFixed(1) + " " + (100 - (v - 100) * 1.8).toFixed(1)).join(" ");
    return `<div class="lines">
      <svg viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="Weekly index lines, 100 is a typical week">
        <line x1="0" y1="100" x2="600" y2="100" stroke="#b9b2a6" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
        <path d="${path(L.exposure)}" fill="none" stroke="#3b5bdb" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
        <path d="${path(L.outcome)}" fill="none" stroke="#e8590c" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
      </svg>
      <p class="key">Week by week, 100 = a typical week. <b style="color:#3b5bdb">${esc(L.labels.exposure)}</b> · <b style="color:#e8590c">${esc(L.labels.outcome)}</b> · ${esc(n)} weeks from ${esc(longDate(L.weeks[0]))}</p>
    </div>`;
  }

  function body(f) {
    if (f.status === "waiting") {
      return ""; // said once, above the cards (see notice)
    }
    if (f.status === "not_enough_data") {
      return progress(f) + `<p class="takeaway pending">Not enough data yet to say anything honest.</p>`;
    }
    if (f.status === "undefined") {
      return progress(f) + `<p class="takeaway pending">The comparison can't be computed yet.</p>`;
    }
    // ok
    if (!f.result) {
      return progress(f) + `<p class="takeaway pending">There's enough data now. I'm reviewing the result before it goes up.</p>`;
    }
    const words = f.takeaway.state === "approved"
      ? `<p class="takeaway">${esc(f.takeaway.text)}</p>`
      : `<p class="takeaway pending">The result has moved since I last reviewed it. The charts are current; the summary is back under review.</p>`;
    const chart = f.lines ? lines(f) : "";
    const r = f.result;
    return `${words}<div class="result">${effect(f)}${chart}</div>
      <p class="meta"><span>${esc(plural(r.in_group + r.in_rest, f.unit))} compared, ${esc(r.in_group)} in the group</span>${
        f.period ? `<span>${esc(longDate(f.period.from))} to ${esc(longDate(f.period.to))}</span>` : ""}</p>`;
  }

  const CHIP = { waiting: ["Waiting", "wait"], not_enough_data: ["Collecting data", "wait"], undefined: ["Collecting data", "wait"], ok: ["Answered", "ok"] };

  function card(f) {
    const [label, cls] = CHIP[f.status] || ["", ""];
    const role = f.role === "follow_up" ? `<span class="chip">Follow-up</span>` : "";
    return `<article class="card${f.role === "primary" ? " primary" : ""}${f.result ? " answered" : ""}" id="${esc(f.id)}">
      <div style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip ${cls}">${esc(label)}</span>${role}</div>
      <h2>${esc(f.question)}</h2>
      <p class="how">${esc(f.plain)}</p>
      ${body(f)}
      <p class="meta"><a href="https://github.com/boconno/insights/blob/main/findings/${encodeURIComponent(f.id)}.yaml">Exact question and method</a></p>
    </article>`;
  }

  // One line above the cards for every source still to join, instead of one per card.
  function notice(list) {
    const waiting = [...new Set(list.filter((f) => f.status === "waiting").flatMap((f) => f.waiting_for))];
    if (!waiting.length) return "";
    const who = waiting.map((d) => DOMAINS[d] || d).join(" and ");
    return `<p class="notice">Waiting for ${esc(who)} to join the platform. The questions marked "Waiting" start as soon as it does.</p>`;
  }

  function render(doc) {
    // Answered first, then the main questions, then follow-ups.
    const order = (f) => (f.status === "ok" ? 0 : 2) + (f.role === "primary" ? 0 : 1);
    const list = [...doc.findings].sort((a, b) => order(a) - order(b));
    document.getElementById("findings").innerHTML = notice(list) + list.map(card).join("");
    const strip = document.getElementById("strip");
    const span = document.createElement("span");
    span.textContent = "Data through " + longDate(doc.data_through);
    strip.prepend(span);
  }

  const src = new URLSearchParams(location.search).has("sample") ? "/data/findings.sample.json" : "/data/findings.json";
  fetch(src, { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((doc) => {
      if (doc.schema_version !== 1) throw new Error("schema");
      render(doc);
    })
    .catch(() => {
      document.getElementById("findings").innerHTML =
        '<div class="err">The findings couldn\'t be loaded just now. Try again in a minute.</div>';
    });

  if (typeof module !== "undefined") module.exports = { card, render };
}
