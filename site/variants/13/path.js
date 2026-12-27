(() => {
  "use strict";
  const $ = (q) => document.querySelector(q),
    all = (q) => Array.from(document.querySelectorAll(q));
  const m = JSON.parse($("#model").textContent),
    id = m.id || m.i,
    n = Number(document.body.dataset.page || 0);
  const urls =
    m.urls ||
    m.names.map((x, k) =>
      k ? x.toLowerCase().replaceAll(" ", "-") + ".html" : "index.html",
    );
  const steps = m.steps || [],
    options = (k) => steps[k - 1][3].split("~"),
    selection = (k) => options(k)[s[k]],
    note = (k) => steps[k - 1][4].split("~")[s[k]];
  const key = (id < 16 ? "portfolio-path-" : "kho-demo-") + id;
  const ranges = {
    11: {},
    12: { arr: [0, 5], ink: [0, 2] },
    13: { duration: [15, 60], weight: [0, 2] },
    14: { zoom: [100, 180], x: [0, 100], y: [0, 100], trim: [0, 12] },
    15: { count: [1, 100] },
    17: {},
    20: {},
  };
  for (let k = 1; k <= 3; k++)
    if (id !== 17) ranges[id][k] = [0, id === 20 ? 1 : options(k).length - 1];
  const listRules = {
    15: {
      extras: [0, 2, 0, 3],
      qty: [0, 100, 3, 3],
      lang: [1, 3, 3, 3],
      owners: [0, 3, 3, 3],
    },
    17: { order: [0, 11, 0, 12] },
  };
  function valid(k, v, publicOnly) {
    const r = ranges[id][k],
      rule = listRules[id]?.[k];
    if (Array.isArray(r)) return Number.isInteger(v) && v >= r[0] && v <= r[1];
    if (Array.isArray(rule))
      return (
        Array.isArray(v) &&
        v.length >= rule[2] &&
        v.length <= rule[3] &&
        v.every((x) => Number.isInteger(x) && x >= rule[0] && x <= rule[1])
      );
    if (id === 17 && /^[1-3]-[0-3]$/.test(k)) return typeof v === "boolean";
    return (
      !publicOnly &&
      id === 20 &&
      /^note[1-3]$/.test(k) &&
      typeof v === "string" &&
      v.length <= 240
    );
  }
  const safe = (raw, publicOnly) =>
    Object.fromEntries(
      Object.entries(raw).filter(([k, v]) => valid(k, v, publicOnly)),
    );
  // The previous planner and meeting clock wrote slider values as strings.
  function parseDraft(raw) {
    const obj = JSON.parse(raw);
    const field = id === 13 ? "duration" : id === 15 ? "count" : null;
    if (field && typeof obj?.[field] === "string" && /^\d+$/.test(obj[field]))
      obj[field] = Number(obj[field]);
    return obj;
  }
  let stored = null,
    s = {},
    portable = location.protocol === "file:",
    locked = false;
  try {
    stored = sessionStorage.getItem(key);
    if (stored !== null) {
      const obj = parseDraft(stored);
      if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw Error();
      s = safe(obj, false);
      if (Object.keys(obj).length !== Object.keys(s).length) locked = true;
    }
    // Verify write access without modifying any pre-existing key.
    if (!locked && !portable) {
      const probe = key + "-test-" + Math.random();
      if (sessionStorage.getItem(probe) === null) {
        sessionStorage.setItem(probe, "1");
        sessionStorage.removeItem(probe);
      }
    }
  } catch {
    portable = true;
  }
  // URL snapshots never write over an existing session. Free text is excluded.
  const incoming =
    new URLSearchParams(location.hash.substring(1)).get("choices") ||
    (location.protocol === "file:" &&
      new URLSearchParams(location.search).get("choices"));
  if (incoming) {
    portable = true;
    try {
      const obj = parseDraft(incoming);
      if (JSON.stringify(safe(obj, true)) === JSON.stringify(obj)) s = obj;
      else locked = true;
    } catch {
      locked = true;
    }
  }
  portable = portable || locked;
  const banner = document.createElement("div");
  banner.id = "demoStorage";
  banner.setAttribute("role", "status");
  banner.hidden = true;
  document.querySelector(".skip").after(banner);
  const personal = () =>
    id === 20 && Object.keys(s).some((k) => k.startsWith("note") && s[k]);
  function notice() {
    banner.hidden = false;
    banner.textContent =
      (locked
        ? "Unrecognized data. Original record protected. "
        : location.protocol === "file:"
          ? "Local file mode. "
          : incoming
            ? "Link copy. "
            : "Session storage unavailable or full. ") +
      (personal()
        ? "Written reflections cannot travel in a link. Save a text copy or retry before leaving."
        : "Only demo choices travel in the URL. Copied links include these choices. Previous records are untouched.");
    if (personal()) {
      const b = document.createElement("button");
      b.textContent = "Save notes locally";
      b.type = "button";
      b.onclick = () =>
        download(
          "Ridge notes",
          [1, 2, 3]
            .map((k) => m.names[k] + " — " + (s["note" + k] || ""))
            .join("\n"),
        );
      banner.append(b);
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Retry storage";
      retry.onclick = () => {
        if (locked || incoming || location.protocol === "file:") return;
        portable = false;
        save();
        if (!portable) {
          banner.textContent = "Saved in this tab. You can continue.";
        }
      };
      if (!locked && !incoming && location.protocol !== "file:")
        banner.append(retry);
      const leave = document.createElement("button");
      leave.type = "button";
      leave.textContent = "Continue without written notes";
      leave.onclick = () => {
        for (let k = 1; k < 4; k++) delete s["note" + k];
        save();
        location.reload();
      };
      banner.append(leave);
    }
  }
  const hash = () =>
    "#choices=" + encodeURIComponent(JSON.stringify(safe(s, true)));
  function save() {
    // Compare before replacing so another view cannot silently lose its edits.
    if (!portable)
      try {
        if (sessionStorage.getItem(key) !== stored) {
          locked = true;
          throw Error();
        }
        const next = JSON.stringify(s);
        sessionStorage.setItem(key, next);
        stored = next;
      } catch {
        portable = true;
      }
    if (portable) {
      notice();
      try {
        history.replaceState(history.state, "", location.pathname + hash());
      } catch {}
    }
  }
  function go(k) {
    save();
    if (portable && personal()) {
      banner.scrollIntoView();
      banner.querySelector("button").focus();
      return;
    }
    location.assign(urls[k] + (portable ? hash() : ""));
  }
  if (portable) save();
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || !portable || e.defaultPrevented) return;
    const k = urls.indexOf(a.getAttribute("href"));
    if (k >= 0) {
      e.preventDefault();
      go(k);
    } else if (a.hash && a.getAttribute("href").startsWith("#")) {
      const node = document.getElementById(a.hash.slice(1));
      if (node) {
        e.preventDefault();
        node.tabIndex = -1;
        node.focus();
        node.scrollIntoView();
      }
    }
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
  window.addEventListener("popstate", () => {
    if (portable || location.hash.startsWith("#choices=")) location.reload();
  });
  function download(
    label,
    content,
    mime = "text/plain;charset=utf-8",
    ext = ".txt",
  ) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = label + ext;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  const root = $("main"),
    feedback = (text) => ($("#feedback").textContent = text);
  const link = (p, label) =>
    '<a href="' + urls[p] + '">' + (label || m.names[p]) + "</a>";
  const button = (action, text) =>
    '<button type="button" id="' + action + '">' + text + "</button>";
  const reset = () => {
    s = {};
    go(1);
  };
  const text = (selector, value) => ($(selector).textContent = value);
  const selected = (a, b) => (a === b ? " selected" : "");
  const menu = (list, value) =>
    list
      .map(
        (x, i) =>
          '<option value="' +
          i +
          '"' +
          selected(i, value) +
          ">" +
          x +
          "</option>",
      )
      .join("");
  const flow = () => [1, 2, 3].every((k) => s[k] != null);
  const status = '<p id="feedback" role="status"></p>';
  if (!n) return;
  const exhibits = [
    [
      "Return forecast · The team compared next-day returns with the historical mean.",
      "Waterstop.id · Explore the same product in three languages.",
      "INTI Kepri · Interface and publishing infrastructure had separate owners.",
    ],
    [
      "2018–21 training / 2022–23 selection / 2024–25 holdout",
      "Catalog / 3D detail / product enquiry",
      "UI and SEO / Albert Kho. Infrastructure and CMS / Vincent Yongky Pratama.",
    ],
    [
      "Five-minute critique · one limitation and a concrete revision",
      "Paired walkthrough · narrator and observer exchange roles",
      "Written reflection · evidence, uncertainty and next check",
    ],
  ];
  const questions = [
    [
      "Which alternative benchmark would you test next?",
      "What must remain visible when a buyer switches languages?",
      "Where did design decisions require input from the CMS owner?",
    ],
    [
      "What was known on the day each prediction was made?",
      "How does the question preserve the selected product?",
      "Who checks an article when its cover image is unavailable?",
    ],
    [
      "How would we recognize an improvement?",
      "Which assumption changed when roles switched?",
      "Which piece of evidence would resolve the largest uncertainty?",
    ],
  ];
  const clock = (k) =>
    String(Math.floor(k / 60)).padStart(2, "0") +
    ":" +
    String(k % 60).padStart(2, "0");
  const label = (k) => m.names[k + 1];
  root.innerHTML =
    '<div class="mast"><div><small>MERIDIAN / WORKING PAPERS</small><h1>' +
    (n < 4 ? steps[n - 1][0] : "Review agenda") +
    '</h1></div><img src="art0.svg" alt=""></div><section id="schedule"><h2>Meeting clock</h2><div class="knobs"><label>Minutes · <output id="mins"></output><input id="duration" min="15" max="60" step="5" type="range" value="' +
    (s.duration || 30) +
    '"></label><label>Give more time to <select id="priority">' +
    menu(["Mandate", "Evidence", "Interview"], s.weight ?? 1) +
    '</select></label></div><div id="timing" role="status"></div><div id="bar"></div></section><div id="page"></div><section><h2>Chair’s copy</h2><div id="minutes"></div>' +
    status +
    "</section>";
  function render() {
    const total = +$("#duration").value,
      weights = [2, 2, 2];
    weights[+$("#priority").value] = 4;
    const minimum = s[3] === 0 ? 5 : 0;
    const times = weights.map((w) =>
      Math.floor(((total - 2 - minimum) * w) / 8),
    );
    times[2] += minimum;
    times[+$("#priority").value] += total - 2 - times.reduce((a, b) => a + b);
    let t = 0;
    text("#mins", total);
    text(
      "#timing",
      total + " min / " + times.join(" + ") + " + 2 minutes for corrections",
    );
    $("#bar").innerHTML = times
      .map(
        (v, k) =>
          '<a href="' +
          urls[k + 1] +
          '" style="flex:' +
          v +
          '">' +
          label(k) +
          "<br>" +
          v +
          " min</a>",
      )
      .join("");
    $("#minutes").innerHTML =
      times
        .map((v, k) => {
          const start = t;
          t += v;
          const choice = s[k + 1];
          return (
            "<article><div><small>" +
            clock(start) +
            " – " +
            clock(t) +
            "</small><h3>" +
            link(k + 1, label(k)) +
            "</h3>" +
            v +
            " min</div><div><b>" +
            (selection(k + 1) || "Topic open") +
            "</b><p>" +
            (note(k + 1) || "Choose a topic for this time slot.") +
            "</p><p><em>Exhibit</em> · " +
            (exhibits[k][choice] || "Pending") +
            "</p><p><em>Unresolved</em> · " +
            (questions[k][choice] || "Pending") +
            "</p></div></article>"
          );
        })
        .join("") +
      "<article><small>" +
      clock(t) +
      " – " +
      clock(total) +
      "</small><p>Corrections · 2 min. Read back the open questions and confirm the next exhibit needed.</p></article>";
  }
  $("#duration").oninput = $("#priority").onchange = () => {
    s.duration = +$("#duration").value;
    s.weight = +$("#priority").value;
    save();
    render();
  };
  if (n < 4) {
    const x = steps[n - 1];
    $("#page").innerHTML =
      "<h2>" +
      x[2] +
      "</h2><p>" +
      x[1] +
      "</p><form>" +
      options(n)
        .map(
          (opt, k) =>
            '<button type="button" aria-pressed="' +
            (k === s[n]) +
            '">' +
            opt +
            "</button>",
        )
        .join("") +
      '<div id="detail" role="status"></div><button id="advance">Continue to ' +
      m.names[n + 1] +
      " →</button></form><details><summary>" +
      x[5] +
      "</summary><p>" +
      x[6] +
      "</p></details>";
    const detail = () =>
      text(
        "#detail",
        note(n) || "Select a topic to attach an exhibit and question.",
      );
    detail();
    all("[aria-pressed]").forEach(
      (b, k) =>
        (b.onclick = () => {
          s[n] = k;
          save();
          all("[aria-pressed]").forEach((x) =>
            x.setAttribute("aria-pressed", x === b),
          );
          render();
          detail();
        }),
    );
    $("form").onsubmit = (e) => {
      e.preventDefault();
      if (s[n] == null) {
        text("#detail", "Choose a topic first.");
        $("form button").focus();
      } else go(n + 1);
    };
  } else {
    $("#page").innerHTML =
      button("download", "Save timed agenda") + button("clear", "Start again");
    $("#download").hidden = !flow();
    feedback(
      flow() ? "Agenda ready." : "Open each pending topic before saving.",
    );
    $("#download").onclick = () =>
      download(
        "Meridian agenda",
        $("#timing").innerText + "\n" + $("#minutes").innerText,
      );
    $("#clear").onclick = reset;
  }
  render();
})();
