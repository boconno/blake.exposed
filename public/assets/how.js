// How it works: the privacy stepper and the layers list.
{
  const STEPS = [
    ["1 · Inside the house", "7h 12m", "One night of sleep, exactly as my watch recorded it. This never leaves the computer at home."],
    ["2 · Compared with my usual", "103", "Divided by my own typical night and scaled so usual = 100. My “usual” is never published, so 103 can’t be turned back into hours."],
    ["3 · Blurred into weeks", "101", "Averaged with the rest of the week. One unusual night disappears into the other six."],
    ["4 · Spikes capped", "101", "Any week far outside the normal range is clipped, so a single trip or a big purchase can’t be spotted."],
    ["5 · Held back two weeks", "Published", "It goes online at least 14 days later, so nothing hints at where I am or what I’m doing now."],
  ];
  let step = 0;
  const show = () => {
    const [name, value, text] = STEPS[step];
    document.getElementById("s-name").textContent = name;
    document.getElementById("s-value").textContent = value;
    document.getElementById("s-text").textContent = text;
    document.getElementById("s-next").textContent = step === STEPS.length - 1 ? "Start again" : "Next step";
    document.querySelectorAll("#s-dots span").forEach((d, i) => d.classList.toggle("on", i <= step));
  };
  document.getElementById("s-next").addEventListener("click", () => { step = step === STEPS.length - 1 ? 0 : step + 1; show(); });
  document.getElementById("s-prev").addEventListener("click", () => { step = Math.max(0, step - 1); show(); });

  const GH = "https://github.com/boconno";
  const ADR = GH + "/insights/tree/main/docs/adr";
  const REPOS = [[GH + "/whoop-pipeline", "whoop-pipeline"], [GH + "/amex-pipeline", "amex-pipeline"], [GH + "/radar-activity", "radar-activity"]];
  const DOCS = [[ADR, "Decision records"]];
  const INSIGHTS = [[GH + "/insights", "insights"]];
  const LAYERS = [
    ["Sources", "WHOOP, Amex (through Plaid), the TV, a room sensor", "Each source has its own collector and its own repo, so one breaking never stops the others. The TV collector isn't public yet.", "ADR 001", REPOS, "#7d9bff"],
    ["Ingestion", "Dagster, plus small always-on collectors, on a Raspberry Pi", "WHOOP and Amex run as scheduled Dagster jobs with retries; the TV and room sensor are small collectors that run all the time. Each one reports its health to a monitoring app on my laptop.", "ADR 001", [...REPOS, [GH + "/pipeline-monitor", "pipeline-monitor"]], "#7d9bff"],
    ["Storage", "One DuckDB per source, Parquet exports", "Each source owns its database. Published tables are also exported as Parquet, so other parts read files, never databases.", "ADR 001, 003", DOCS, "#3fb37f"],
    ["Transform", "dbt with enforced model contracts", "Raw data is staged, cleaned and shaped into tables whose columns, types and grain are guaranteed by contract and tested on every run.", "ADR 002", DOCS, "#3fb37f"],
    ["Semantics", "MetricFlow metrics, defined once", "Every metric (sleep score, daily spending, late TV) is defined in one place, so my dashboard, my chatbot and this website always agree.", "ADR 004, 014", INSIGHTS, "#ff8a63"],
    ["Serving", "A read-only metrics API, reachable only through a locked-down tunnel", "Nothing reads the databases directly. Everything asks one read-only API that listens only inside the Pi.", "ADR 005, 015", INSIGHTS, "#ff8a63"],
    ["Public findings", "Pre-registered questions, relative values only", "Questions are written down before results are seen; code computes the statistics; I approve every summary before it goes live.", "ADR 010, 013", [[GH + "/insights/tree/main/findings", "The questions"]], "#c7b6ff"],
  ];
  const host = document.getElementById("layers");
  LAYERS.forEach(([name, tools, detail, adr, links, color], i) => {
    const d = document.createElement("details");
    if (i === 4) d.open = true;
    d.innerHTML = '<summary><span class="k"></span><b></b><span class="t"></span></summary><div class="in"><p></p><p class="small muted">Decision: <span></span></p></div>';
    d.querySelector(".k").style.background = color;
    d.querySelector("b").textContent = name;
    d.querySelector(".t").textContent = tools;
    d.querySelector(".in p").textContent = detail;
    d.querySelector(".in .small span").textContent = adr;
    const line = d.querySelector(".in .small");
    links.forEach(([href, label]) => {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = label;
      line.append(" · ", a);
    });
    host.appendChild(d);
  });
}
