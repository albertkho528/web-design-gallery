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
  const names = ["The bread cart", "The mending bench", "The reading room"];
  const goods = [
    ["Loaf", "Pretzel", "Bun"],
    ["Needle", "Spool", "Scissors"],
    ["Book", "Lamp", "Cup"],
  ];
  const objects = [
    '<ellipse rx="43" ry="22" fill="#da8d38"/><path d="M-25 -17l8 16m8-20L0-4m8-17l10 17" stroke="#ffe6a0" stroke-width="6"/>',
    '<path d="M-20 19 Q38 -54 36 -4T-36 -4Q-38 -54 20 19" fill="none" stroke="#a95329" stroke-width="12"/>',
    '<path d="M-32 17Q-35 -27 0 -24Q35 -27 32 17Z" fill="#edb454"/><path d="M-14 -15l4 6M6 -17l4 6M17 -8l4 6"/>',
    '<path d="M-34 27L18 -22Q41 -32 27 -14Z" fill="#bcd1cb"/><path d="M24 -18Q-27 -43 -25 -11T18 24" fill="none" stroke="#b54428"/>',
    '<rect x="-22" y="-28" width="44" height="56" fill="#ecb465"/><path d="M-25 -20H25V20H-25Z" fill="#a44220"/><path d="M-20 -8L20 -12M-20 4L20 0M-20 16L20 12" stroke="#f6b87a"/>',
    '<path d="M-16 12L29 -32L-6 15M15 12L-32 -34L6 15" fill="#cddecf"/><circle cx="-17" cy="18" r="11" fill="#ea9a52"/><circle cx="13" cy="18" r="11" fill="#ea9a52"/>',
    '<path d="M-40 -24L0 -15L40 -24V20L0 28L-40 20Z" fill="#fffbe7"/><path d="M0 -15V28M-35 -9L-6 -3M6 -3L35 -9M-35 0L-6 6M6 6L35 0"/>',
    '<path d="M0 -5V29M-18 29H18"/><path d="M-14 -30H14L30 4H-30Z" fill="#f4ba3c"/>',
    '<path d="M21 -5Q48 -13 38 3T19 13" fill="none"/><path d="M-24 -9H24Q24 30 0 25Q-24 30 -24 -9" fill="#ec7847"/><path d="M-6 -16Q-14 -20 -5 -34M6 -16Q-2 -20 8 -34" fill="none"/>',
  ];
  const orders = [
    [0, 1, 2],
    [1, 0, 2],
    [2, 1, 0],
    [0, 2, 1],
    [2, 0, 1],
    [1, 2, 0],
  ];
  const order = () => orders[s.arr ?? s[2] ?? 0];
  const stock = (k) => order().map((o) => goods[k][o]);
  const colors = ["#ab462b", "#166056", "#885232"];
  function stall(k) {
    const signs = [
      ["Fresh batch", "Morning bakes", "Oven notes"],
      ["New hems", "Repair list", "At the bench"],
      ["Story hour", "Reading list", "From a reader"],
    ];
    const sign =
      s[2] == null
        ? ""
        : '<rect x="89" y="157" width="182" height="28" rx="3" fill="' +
          ["#ffd780", "#16483e", "#ffefcc"][s[2]] +
          '"/><text x="180" y="177" font-size="18" font-style="' +
          (s[2] === 2 ? "italic" : "normal") +
          '" text-anchor="middle" stroke="none" fill="' +
          (s[2] === 1 ? "white" : "#143f34") +
          '">' +
          signs[k][s[2]] +
          "</text>";
    const paint = colors[s.ink ?? k],
      display = order()
        .map(
          (o, j) =>
            '<g transform="translate(' +
            (75 + 105 * j) +
            ' 223) scale(.93)">' +
            objects[k * 3 + o] +
            "</g>",
        )
        .join("");
    return (
      '<svg viewBox="0 0 360 325" role="img" aria-label="' +
      names[k] +
      ". " +
      (selection(2) || "") +
      ". From left to right, " +
      stock(k).join(", ") +
      '"><g stroke="#143f34" stroke-width="3" stroke-linejoin="round"><path d="M13 302V44L180 8L347 44V302Z" fill="' +
      ["#f7cf7c", "#a7c5ae", "#f7a779"][k] +
      '"/><rect x="23" y="46" width="314" height="56" rx="5" fill="' +
      paint +
      '"/><text x="180" y="84" text-anchor="middle" font-size="28" font-family="Georgia,serif" font-weight="bold" stroke="none" fill="#fffbea">' +
      names[k] +
      '</text><rect x="30" y="132" width="300" height="131" fill="#fff5db"/>' +
      Array.from(
        { length: 10 },
        (_, i) =>
          '<path d="M' +
          (10 + i * 34) +
          ' 110h34v37q-17 24 -34 0Z" fill="' +
          (i % 2 ? "#fff3c9" : paint) +
          '"/>',
      ).join("") +
      sign +
      display +
      '<path d="M20 258H340V272H20Z" fill="#8e5337"/><path d="M4 302H356V314H4Z" fill="#f7e3ad"/></g></svg>'
    );
  }
  const k = s[1] ?? 0;
  const btns = () =>
    names
      .map(
        (x, j) =>
          '<button class="shop" data-shop="' +
          j +
          '" aria-pressed="' +
          (s[1] === j) +
          '">' +
          stall(j) +
          "<span>0" +
          (j + 1) +
          " · " +
          x +
          " ↗</span></button>",
      )
      .join("");
  const heading = (h, p) =>
    "<small>Harbor Corner · Fictional street</small><h1>" +
    h +
    "</h1><p>" +
    p +
    "</p>";
  const side = (x, p) => "<aside><h2>" + x + "</h2><p>" + p + "</p></aside>";
  const actions = (prev, next, call) =>
    '<div class="actions">' +
    link(prev, "← " + m.names[prev]) +
    button("next", call + " →") +
    "</div>";
  const pick = () =>
    all("[data-shop]").forEach(
      (b, j) =>
        (b.onclick = () => {
          s[1] = j;
          save();
          if (!n) go(1);
          else {
            all("[data-shop]").forEach((el) =>
              el.setAttribute("aria-pressed", el === b),
            );
            feedback(steps[0][4].split("~")[j]);
            text("#chosen", names[j]);
            $("#front").innerHTML = stall(j);
          }
        }),
    );
  if (!n) {
    root.innerHTML =
      '<section class="street">' +
      heading(
        "A morning at the quay",
        "Pick a shop on this make-believe street. Arrange its window, then print a postcard to take home.",
      ) +
      '<div class="shops">' +
      btns() +
      '</div></section><section class="walk"><img src="art0.svg" alt="An illustrated harbor corner"><div><h2>Behind the shutters</h2><p>I’m Albert Kho, a finance student and web developer. A shop window has the same job as a project page. Show enough detail that a visitor knows what to ask next.</p>' +
      link(1, "Meet the shopkeepers →") +
      '</div></section><section id="window"><h2>In the window</h2><label>Show <select id="filter"><option>All work</option><option>Websites</option><option>Finance</option></select></label><div class="works">' +
      m.projects.join("") +
      "</div></section>";
    pick();
    $("#filter").onchange = (e) =>
      all(".works article").forEach(
        (el, i) =>
          (el.hidden =
            e.target.selectedIndex === 1
              ? i > 1
              : e.target.selectedIndex === 2
                ? i < 2
                : false),
      );
  } else if (n === 1) {
    root.innerHTML =
      heading(
        "Meet the neighbors",
        "The baker needs a collection sign, the tailor wants to show repairs, and the reading room has an open chair. Choose which story to tell.",
      ) +
      '<div class="bench"><div id="front">' +
      stall(k) +
      '</div><div class="ledger"><small>Market directory · Three stalls</small><div class="directory">' +
      names
        .map(
          (x, j) =>
            '<button class="shop" data-shop="' +
            j +
            '" aria-pressed="' +
            (s[1] === j) +
            '"><span>0' +
            (j + 1) +
            " / " +
            x +
            "</span></button>",
        )
        .join("") +
      '</div><h2 id="chosen">' +
      (selection(1) || "Choose a shop") +
      "</h2>" +
      status +
      actions(0, 2, "Arrange the shelf") +
      "</div></div>";
    feedback(note(1) || "Choose a storefront before opening its window.");
    pick();
    $("#next").onclick = () => {
      if (s[1] == null) {
        feedback("Choose one of the three shops first.");
        $(".shop").focus();
      } else go(2);
    };
  } else if (n === 2) {
    root.innerHTML =
      heading(
        "Dress the window",
        "Use the swap buttons to put the most important piece in the middle. Pick a sign for the week.",
      ) +
      '<div class="bench"><div id="display"></div><div class="tools"><h2>' +
      names[k] +
      "</h2>" +
      button("left", "Left ↔ Middle") +
      button("right", "Middle ↔ Right") +
      '<label>Window sign<select id="sign"><option value="">Choose a sign</option>' +
      menu(options(2), s[2]) +
      "</select></label>" +
      status +
      actions(1, 3, "Wrap a parcel") +
      "</div></div>" +
      side("A note from the counter", steps[1][6]);
    function display() {
      $("#display").innerHTML = stall(k);
      feedback(stock(k).join(" / ") + " · " + (note(2) || "Choose a sign."));
    }
    for (const [j, b] of ["#left", "#right"].entries())
      $(b).onclick = () => {
        const a = [...order()];
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        s.arr = orders.findIndex((o) => o.join() === a.join());
        save();
        display();
      };
    $("#sign").onchange = (e) => {
      s.arr ??= s[2] ?? 0;
      if (e.target.value === "") delete s[2];
      else s[2] = +e.target.value;
      save();
      display();
    };
    display();
    $("#next").onclick = () => {
      if (s[1] == null) {
        feedback("First choose a neighbor at the counter.");
        return;
      }
      if (s[2] == null) {
        feedback("Choose your sign first.");
        $("#sign").focus();
        return;
      }
      go(3);
    };
  } else if (n === 3) {
    root.innerHTML =
      heading(
        "At the wrapping desk",
        "Choose the ink for your shopfront and a small invitation to tuck behind the card.",
      ) +
      '<div class="bench"><div id="display">' +
      stall(k) +
      '</div><div class="tools"><label>Sign ink<select id="ink">' +
      menu(["Terracotta", "Pine green", "Chestnut"], s.ink ?? k) +
      "</select></label><h2>Enclosures</h2>" +
      options(3)
        .map(
          (x, j) =>
            '<button aria-pressed="' + (s[3] === j) + '">' + x + "</button>",
        )
        .join("") +
      status +
      actions(2, 4, "Turn the card") +
      "</div></div>";
    $("#ink").onchange = (e) => {
      s.ink = +e.target.value;
      save();
      $("#display").innerHTML = stall(k);
    };
    all(".tools [aria-pressed]").forEach(
      (b, j) =>
        (b.onclick = () => {
          s[3] = j;
          save();
          all(".tools [aria-pressed]").forEach((x) =>
            x.setAttribute("aria-pressed", x === b),
          );
          feedback(note(3));
        }),
    );
    feedback(note(3) || "Choose a message for the back.");
    $("#next").onclick = () =>
      s[3] == null ? feedback("Choose one enclosure first.") : go(4);
  } else {
    const message = [
      [
        "Look for our red flour tin by the steps on the next market morning.",
        "Which loaf would you like set aside for the weekend?",
        "Bring a cloth bag and the name of the loaf you picked.",
      ],
      [
        "Meet the tailor beside the brass bell after the morning ferry.",
        "Which seam needs a little help?",
        "Bring the garment, its spare button and a thread sample.",
      ],
      [
        "Join us by the garden gate at the next Sunday reading.",
        "Which story should we read aloud next?",
        "Bring a short story and a pencil for trading notes.",
      ],
    ][k][s[3]];
    root.innerHTML = flow()
      ? '<div class="post"><section>' +
        stall(k) +
        "<h1>" +
        names[k] +
        "</h1><p>" +
        selection(2) +
        " · " +
        stock(k).join(" / ") +
        "</p></section><section><small>Harbor Corner · Fictional postcard</small><h2>Wish you were here.</h2><p>" +
        message +
        "</p><p>" +
        selection(3) +
        " · " +
        note(3) +
        '</p><i>From the quay, with love.</i></section></div><div class="actions">' +
        button("print", "Print postcard") +
        button("download", "Save text") +
        button("clear", "New card") +
        "</div>"
      : heading(
          "A postcard in progress",
          "Finish the marked stops to print your shop.",
        ) +
        [1, 2, 3]
          .map(
            (j) =>
              "<p>" + link(j) + " · " + (selection(j) || "Needed") + "</p>",
          )
          .join("") +
        button("clear", "Start over");
    if (flow()) {
      $("#print").onclick = () => print();
      $("#download").onclick = () =>
        download(
          "Harbor Corner",
          $(".post").innerText + "\n" + [1, 2, 3].map(note).join("\n"),
        );
    }
    $("#clear").onclick = reset;
  }
})();
