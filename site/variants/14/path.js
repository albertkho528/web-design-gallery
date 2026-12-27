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
  const titles = options(1),
    types = options(3),
    sizes = [
      [960, 480],
      [720, 720],
      [600, 800],
    ];
  const wall = (detail = false) =>
    titles
      .map(
        (x, k) =>
          '<button class="sheet" data-poster="' +
          k +
          '" aria-pressed="' +
          (s[1] === k) +
          '"><img src="art' +
          k +
          '.svg" alt=""><span>0' +
          (k + 1) +
          " / " +
          x +
          " →</span>" +
          (detail ? "<small>" + steps[0][4].split("~")[k] + "</small>" : "") +
          "</button>",
      )
      .join("");
  function pick() {
    all(".sheet").forEach(
      (b, k) =>
        (b.onclick = () => {
          s[1] = k;
          save();
          if (n) {
            all(".sheet").forEach((el) =>
              el.setAttribute("aria-pressed", el === b),
            );
            text("#description", note(1));
            $("#source").src = "art" + k + ".svg";
            feedback("Selected · " + titles[k]);
          } else go(1);
        }),
    );
  }
  const v = (k) => s[k] ?? { x: 50, y: 50, zoom: 100, trim: 4 }[k] ?? 0;
  function poster(type, guide = false) {
    const [w, h] = sizes[v(2)],
      margin = Math.round((Math.min(w, h) * v("trim")) / 100),
      z = v("zoom") / 100;
    const iw = Math.max(w, (h * 4) / 3) * z,
      ih = iw * 0.75;
    const x = ((w - iw) * v("x")) / 100,
      y = ((h - ih) * v("y")) / 100;
    const image = m.pics[v(1)].replace(
      "<svg ",
      '<svg x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        iw +
        '" height="' +
        ih +
        '" ',
    );
    const copy = titles[v(1)],
      str =
        type === 0
          ? copy.toUpperCase()
          : type === 1
            ? "0" + (v(1) + 1) + "  /  " + copy
            : copy;
    const desc =
      copy +
      " · " +
      (selection(2) || "Sample") +
      " · " +
      v("zoom") +
      "% · Position " +
      v("x") +
      "/" +
      v("y") +
      " · Inset " +
      v("trim") +
      "% · " +
      types[type];
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      w +
      " " +
      h +
      '" role="img" aria-label="' +
      desc +
      '"><title>' +
      desc +
      '</title><rect width="100%" height="100%" fill="#fff"/>' +
      image +
      '<rect x="' +
      margin +
      '" y="' +
      (h - w * 0.15 - margin) +
      '" width="' +
      (w - 2 * margin) +
      '" height="' +
      w * 0.15 +
      '" fill="#151515"/><text x="' +
      (margin + w * 0.03) +
      '" y="' +
      (h - w * 0.05 - margin) +
      '" font-family="' +
      ["Arial,sans-serif", "monospace", "Georgia,serif"][type] +
      '" font-style="' +
      (type === 2 ? "italic" : "normal") +
      '" font-weight="' +
      (type === 0 ? "900" : "400") +
      '" font-size="' +
      w * [0.069, 0.046, 0.079][type] +
      '" fill="#faf8ed">' +
      str +
      "</text>" +
      (guide
        ? '<rect x="' +
          margin +
          '" y="' +
          margin +
          '" width="' +
          (w - margin * 2) +
          '" height="' +
          (h - margin * 2) +
          '" stroke="white" stroke-width="4" fill="none"/><rect x="' +
          margin +
          '" y="' +
          margin +
          '" width="' +
          (w - margin * 2) +
          '" height="' +
          (h - margin * 2) +
          '" stroke="black" stroke-width="3" stroke-dasharray="10,10" fill="none"/><rect width="200" height="48"/><text x="8" y="32" font-family="monospace" font-size="21" fill="#dafa42">' +
          v("zoom") +
          "% / " +
          margin +
          "px inset</text>"
        : "") +
      "</svg>"
    );
  }
  const jumps = (k, t) =>
    '<a class="action" href="' + urls[k] + '">' + t + " ↗</a>";
  if (n < 2) {
    root.innerHTML =
      "<small>AK✳ / Portfolio · Local proofing demo</small><h1>" +
      (n ? "Source plates" : "Proof wall") +
      "<i>.</i></h1><p>" +
      (n
        ? "Inspect a plate before cropping. Switching artwork keeps the frame settings."
        : "Four original studies. Choose an image to frame, set and take away.") +
      '</p><div class="wall">' +
      wall(!!n) +
      "</div>" +
      status +
      (n
        ? jumps(2, "Keep selected plate")
        : "<section><h2>Behind the posters</h2><p>I’m Albert Kho, a finance student and web developer. These illustrations interpret portfolio projects.</p>" +
          m.cases.join("") +
          "</section>");
    if (n) {
      $(".wall").outerHTML =
        '<div class="plates"><img id="source" src="art' +
        v(1) +
        '.svg" alt="Original artwork for the selected plate"><div>' +
        titles
          .map(
            (x, k) =>
              '<button class="sheet" data-poster="' +
              k +
              '" aria-pressed="' +
              (s[1] === k) +
              '">0' +
              (k + 1) +
              " / " +
              x +
              "</button>",
          )
          .join("") +
        '<p id="description">' +
        (note(1) || "Select a plate to read the art direction.") +
        "</p></div></div>";
    }
    pick();
    feedback(
      s[1] == null ? "Select a poster to begin." : "Selected · " + selection(1),
    );
    if (n)
      $(".action").onclick = (e) => {
        if (s[1] == null) {
          e.preventDefault();
          feedback("Select a source first.");
          $(".sheet").focus();
        }
      };
  } else if (n === 2) {
    root.innerHTML =
      '<div class="work"><div class="frame"><div id="proof"></div></div><form><small>02 / Print frame · Local demo</small><h1>Crop.</h1><p>' +
      (selection(1) || "Sample plate · " + link(1, "Choose source")) +
      '</p><label>Frame<select required><option value="">Select ratio</option>' +
      menu(options(2), s[2]) +
      "</select></label>" +
      ["zoom", "x", "y", "trim"]
        .map(
          (key, j) =>
            "<label>" +
            ["Scale", "Horizontal focus", "Vertical focus", "Trim inset"][j] +
            ' <output id="o' +
            key +
            '"></output><input id="' +
            key +
            '" type="range" min="' +
            ranges[14][key][0] +
            '" max="' +
            ranges[14][key][1] +
            '" value="' +
            v(key) +
            '"></label>',
        )
        .join("") +
      "<p>Use arrow keys on a slider to nudge by 1%. Focus shifts only where the image spills past the frame. The dashed line marks the title inset.</p>" +
      button("center", "Recenter") +
      '<button class="action">Compare type →</button>' +
      status +
      "</form></div>";
    function paint() {
      $("#proof").innerHTML = poster(v(3), true);
      all("input").forEach((x) => text("#o" + x.id, x.value + "%"));
    }
    all("input").forEach(
      (x) =>
        (x.oninput = () => {
          s[x.id] = +x.value;
          save();
          paint();
        }),
    );
    $("select").onchange = (e) => {
      if (e.target.value === "") delete s[2];
      else s[2] = +e.target.value;
      save();
      paint();
    };
    $("#center").onclick = () => {
      s.x = s.y = 50;
      $("#x").value = $("#y").value = 50;
      save();
      paint();
    };
    $("form").onsubmit = (e) => {
      e.preventDefault();
      s[1] === undefined ? feedback("Choose a source plate first.") : go(3);
    };
    paint();
  } else if (n === 3) {
    root.innerHTML =
      '<h1>Set type.</h1><p>Compare two treatments on the same image. Change the second proof to try the book jacket.</p><div class="compare"></div>' +
      status +
      jumps(4, "Review print");
    let alt = s[3] === 2 ? 2 : 1;
    function compare() {
      $(".compare").innerHTML = [0, alt]
        .map(
          (t, k) =>
            "<article>" +
            (k
              ? "<label>Proof B <select>" +
                menu(types, alt) +
                "</select></label>"
              : "<h2>Proof A · Shout</h2>") +
            poster(t) +
            "<p>" +
            steps[2][4].split("~")[t] +
            '</p><button data-type="' +
            t +
            '" aria-pressed="' +
            (s[3] === t) +
            '">Use ' +
            types[t] +
            "</button></article>",
        )
        .join("");
      $("select option").disabled = true;
      $("select").onchange = (e) => {
        alt = +e.target.value;
        compare();
        $("select").focus();
      };
      all("[data-type]").forEach(
        (b) =>
          (b.onclick = () => {
            s[3] = +b.dataset.type;
            save();
            all("[data-type]").forEach((el) =>
              el.setAttribute("aria-pressed", el === b),
            );
            feedback("Set in " + selection(3) + ".");
          }),
      );
    }
    compare();
    feedback(
      s[3] == null ? "Choose a treatment." : "Set in " + selection(3) + ".",
    );
    $(".action").onclick = (e) => {
      if (s[3] == null) {
        e.preventDefault();
        feedback("Choose a type proof before continuing.");
        $("[data-type]").focus();
      }
    };
  } else {
    root.innerHTML =
      '<div class="work">' +
      (flow()
        ? '<div class="frame" id="proof">' + poster(s[3]) + "</div>"
        : "") +
      "<section><h1>Print.</h1>" +
      [1, 2, 3]
        .map(
          (j) => "<p>" + link(j) + " / " + (selection(j) || "Needed") + "</p>",
        )
        .join("") +
      status +
      (flow()
        ? button("svg", "Save SVG") +
          button("download", "Text equivalent") +
          button("print", "Print proof")
        : "") +
      button("clear", "Reset") +
      "</section></div>";
    if (flow()) {
      const summary =
        $("svg title").textContent + "\n" + [1, 2, 3].map(note).join("\n");
      feedback(summary);
      $("#svg").onclick = () =>
        download("Cutout", poster(s[3]), "image/svg+xml", ".svg");
      $("#download").onclick = () => download("Cutout", summary);
      $("#print").onclick = () => print();
    } else feedback("Complete each marked field to produce a proof.");
    $("#clear").onclick = reset;
  }
})();
