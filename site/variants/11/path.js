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
  if (!n) {
    choose(s[1] ?? 0);
    $("#fit .cta").onclick = () => {
      s[1] = active;
      go(1);
    };
    return;
  }
  const maps = [
    [
      "Catalog",
      "Specification",
      "Enquiry",
      "Waterstop.id",
      "Find model R2 in a sample catalog",
      "Check its dimensions in a labeled drawing",
      "Ask about R2 with the code intact",
    ],
    [
      "Profile",
      "Activity",
      "Join",
      "INTI Kepri",
      "Identify the purpose of the group",
      "Find a dated community update",
      "Locate the right participation route",
    ],
    [
      "Scenario",
      "Decision",
      "Outcome",
      "Market Lab",
      "Read a fictional maturity date",
      "Choose whether to refinance a loan",
      "Explain how the choice changes repayment",
    ],
  ];
  const tests = [
    "at 320 pixels without horizontal scrolling",
    "after switching language on a detail page",
    "using only Tab, Shift+Tab, Enter and Space",
  ];
  const details = [
    [
      "A trilingual supplier catalog gives buyers three ways to read the same product story.",
      "Use a product record with a model code, measurements and a 3D view.",
      "A WhatsApp action on the product page connects the question to that item.",
    ],
    [
      "The INTI Kepri interface presents the organization. Albert handled the design, front end and SEO.",
      "Vincent Yongky Pratama built the infrastructure and CMS. A publishing sample should include one article with a missing image.",
      "For this proposed test, put participation instructions beside a related update and ask someone to find them.",
    ],
    [
      "Harbor Quarter frames a decision around a fictional shipyard.",
      "Use the commercial paper example to isolate the funding decision.",
      "Show repayment, any remaining debt and the date a new obligation falls due.",
    ],
  ];
  function draw() {
    const j = s[1] ?? 0,
      row = maps[j];
    $("#map").innerHTML =
      '<div class="eyebrow">' +
      (s[1] == null ? "Sample" : "Live") +
      " route / " +
      row[3] +
      "</div><ol>" +
      row
        .slice(0, 3)
        .map(
          (x, k) =>
            '<li><a href="#proof' +
            k +
            '"><span>0' +
            (k + 1) +
            "</span> " +
            x +
            " ↘</a><p>" +
            row[4 + k] +
            "</p></li>",
        )
        .join("") +
      "</ol>";
    $("#evidence").innerHTML =
      "<h2>Evidence & checks</h2>" +
      details[j]
        .map(
          (x, k) =>
            '<article tabindex="-1" id="proof' +
            k +
            '"><h3>' +
            row[k] +
            "</h3><p>" +
            x +
            "</p>" +
            link(k + 1, "Edit " + m.names[k + 1] + " →") +
            "</article>",
        )
        .join("");
    text(
      "#test",
      s[1] == null
        ? "Select a visitor goal to specify the test."
        : row[4] +
            ", then " +
            row[5].toLowerCase() +
            ". " +
            row[6] +
            " " +
            (tests[s[3]] || "under your selected launch condition") +
            ".",
    );
  }
  root.innerHTML =
    '<div class="eyebrow">AK / FIELD SPECIFICATION &nbsp; 0' +
    n +
    " · DEMO</div><h1>" +
    (n === 4 ? "Build brief" : steps[n - 1][0]) +
    '</h1><section id="map" aria-label="Journey diagram"></section><div class="body"><section id="panel"></section><aside><h2>Acceptance test</h2><p id="test" aria-live="polite"></p><img src="art0.svg" alt=""></aside></div><section id="evidence"></section>';
  draw();
  if (n < 4) {
    const q = steps[n - 1];
    $("#panel").innerHTML =
      "<p>" +
      q[1] +
      "</p><form><fieldset><legend>" +
      q[2] +
      "</legend>" +
      options(n)
        .map(
          (x, k) =>
            '<label><input type="radio" required name="answer" ' +
            (k === s[n] ? "checked" : "") +
            ">" +
            x +
            "</label>",
        )
        .join("") +
      '</fieldset><p id="response" role="status">' +
      (note(n) || "Choose one route to continue.") +
      "</p><button>Next · " +
      m.names[n + 1] +
      " →</button></form><h2>" +
      q[5] +
      "</h2><p>" +
      q[6] +
      "</p>";
    all("input").forEach(
      (el, k) =>
        (el.onchange = () => {
          s[n] = k;
          save();
          text("#response", note(n));
          draw();
        }),
    );
    $("form").onsubmit = (e) => {
      e.preventDefault();
      go(n + 1);
    };
  } else {
    $("#panel").innerHTML =
      "<h2>Decisions</h2>" +
      steps
        .map(
          (x, k) =>
            "<article><h3>" +
            x[2] +
            "</h3><b>" +
            (selection(k + 1) || "Choice needed") +
            "</b><p>" +
            (note(k + 1) || "") +
            "</p>" +
            link(k + 1, "Revise " + m.names[k + 1]) +
            "</article>",
        )
        .join("") +
      status +
      button("download", "Save brief ↓") +
      button("clear", "Reset");
    $("#clear").onclick = reset;
    $("#download").hidden = !flow();
    feedback(
      flow()
        ? "All three decisions confirmed."
        : "Complete all decisions to export.",
    );
    $("#download").onclick = () =>
      download(
        "Blueprint",
        [
          $("#map").innerText,
          ...all("#panel article").map((x) => x.innerText),
          $("#test").innerText,
          $("#evidence").innerText,
        ].join("\n\n"),
      );
  }
})();
