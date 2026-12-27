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
  window.reviewPendingNotes = () => {
    if (!portable || !personal()) return false;
    banner.scrollIntoView();
    banner.querySelector("button")?.focus();
    return true;
  };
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
          history.replaceState(history.state, "", location.pathname + location.search);
          feedback("Saved in this tab.");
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
  const a = m.articles;
  const walks = [
    "A ridge disappears into mist.",
    "A boat is waiting for the tide.",
    "A marker turns its edge toward us.",
  ];
  const prompt = (k) => a[k - 1][4].split("~")[s[k]];
  const panorama = (k) =>
    '<div class="vista"><img src="' +
    ["art0.svg", "water.svg", "stone.svg"][k - 1] +
    '" style="object-position:' +
    (k - 1) * 50 +
    '% center" alt="' +
    [
      "Ink mountains and a bank of mist",
      "A sailboat at anchor between two ridges",
      "A stone marker near the trail bend",
    ][k - 1] +
    '"></div>';
  if (n < 4) {
    const place = a[n - 1];
    root.innerHTML =
      '<div class="trailback">' +
      link(n - 1, "← Return to " + m.names[n - 1]) +
      "<small>STILL RIDGE &nbsp; / &nbsp; STOP 0" +
      n +
      '</small></div><section class="place">' +
      panorama(n) +
      "<div><h1>" +
      place[0] +
      "</h1><p>" +
      place[1] +
      "</p><details><summary>Field note · " +
      ["Forecasting", "Refinancing", "Finding a way"][n - 1] +
      "</summary><p>" +
      place[2] +
      "</p><p>" +
      place[3] +
      "</p></details></div></section><form><fieldset><legend>Carry a question</legend>" +
      place[4]
        .split("~")
        .map(
          (x, k) =>
            '<label><input type="radio" name="pick" required value="' +
            k +
            '" ' +
            (s[n] === k ? "checked" : "") +
            ">" +
            x +
            "</label>",
        )
        .join("") +
      '</fieldset><div><label for="reflection">Your observation · optional</label><p id="help">Use this fictional landscape only. No personal details. Up to 240 characters, kept in this tab.</p><textarea maxlength="240" id="reflection" aria-describedby="help" rows="4"></textarea>' +
      status +
      "<button>Continue to " +
      m.names[n + 1] +
      " →</button></div></form>";
    const area = $("textarea");
    area.value = s["note" + n] || "";
    if (portable) {
      area.readOnly = true;
      text(
        "#help",
        "Written notes need session storage and stay out of copied links. Choose a question to continue.",
      );
    }
    area.oninput = () => {
      s["note" + n] = area.value;
      save();
      feedback(
        portable
          ? "Unsaved. Use the recovery controls above."
          : area.value.length + " / 240 saved in this tab.",
      );
    };
    all("input").forEach(
      (el, k) =>
        (el.onchange = () => {
          s[n] = k;
          save();
        }),
    );
    $("form").onsubmit = (e) => {
      e.preventDefault();
      go(n + 1);
    };
  } else {
    root.innerHTML =
      "<h1>Field journal</h1><p>Three places on an imaginary walk. Return to a stop to revise a question or observation.</p>" +
      a
        .map(
          (x, k) =>
            '<article class="record">' +
            panorama(k + 1) +
            "<div><small>0" +
            (k + 1) +
            " / " +
            m.names[k + 1] +
            "</small><h2>" +
            x[0] +
            "</h2><p>" +
            walks[k] +
            "</p><p>" +
            (prompt(k + 1) || "Pick a question at this stop.") +
            "</p><blockquote></blockquote>" +
            link(k + 1, "Return to " + m.names[k + 1]) +
            "</div></article>",
        )
        .join("") +
      status +
      button("export", "Keep the journal ↓") +
      button("reset", "Begin again");
    all("blockquote").forEach((x, j) => {
      x.textContent = s["note" + (j + 1)] || "";
      x.hidden = !x.textContent;
    });
    $("#export").hidden = !flow();
    feedback(
      flow()
        ? "Your walk is complete."
        : "Visit each stop and choose a question to finish.",
    );
    $("#reset").onclick = reset;
    $("#export").onclick = () =>
      download(
        "Still Ridge",
        "STILL RIDGE / LOCAL JOURNAL\n\n" +
          all("article")
            .map((x) => x.innerText)
            .join("\n\n"),
      );
  }
})();
