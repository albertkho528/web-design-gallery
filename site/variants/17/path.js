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
  const articles = m.articles;
  const flag = (x) => String(1 + Math.floor(x / 4)) + "-" + (x % 4);
  const active = Array.from({ length: 12 }, (_, j) => j).filter(
    (x) => s[flag(x)],
  );
  let list = [
    ...new Set([
      ...(s.order || []).filter((x) => active.includes(x)),
      ...active,
    ]),
  ];
  const source = (x) => 1 + Math.floor(x / 4);
  const para = (x) => articles[source(x) - 1][1 + (x % 4)];
  const minutes = () => {
    let words = list.map(para).join(" ").split(/\s+/).filter(Boolean).length;
    let seconds = Math.ceil((words * 60) / 200);
    return (
      words +
      " words / " +
      Math.floor(seconds / 60) +
      "m " +
      (seconds % 60) +
      "s at 200 words per minute"
    );
  };
  const commit = () => {
    s.order = list;
    save();
  };
  if (n < 4) {
    const a = articles[n - 1];
    root.innerHTML =
      '<div class="kicker"><b>THE KHO REVIEW &nbsp; / &nbsp; 0' +
      n +
      "</b>" +
      link(4, "Edition desk ↗") +
      "</div><h1>" +
      a[0] +
      '</h1><div class="reading"><div class="column">' +
      a
        .slice(1)
        .map(
          (p, k) =>
            '<section tabindex="-1" id="p' +
            (k + 1) +
            '"><button data-clip="' +
            k +
            '"></button><p>' +
            p +
            "</p></section>",
        )
        .join("") +
      "</div><aside>" +
      (n === 1
        ? '<img src="art0.svg" alt="Geometric illustration of market movement">'
        : n === 2
          ? "<h2>The two dates</h2><p>Tonight · Note matures</p><hr><p>Next week · Invoice clears</p>"
          : "<h2>Credits</h2><p>Interface and front end<br>Albert Kho</p><hr><p>INTI Kepri infrastructure and CMS<br>Vincent Yongky Pratama</p>") +
      '<h2>Clippings (<span id="count"></span>)</h2>' +
      status +
      link(4, "Edit my edition →") +
      '</aside></div><div class="kicker">' +
      link(n - 1, "← " + m.names[n - 1]) +
      link(n + 1, m.names[n + 1] + " →") +
      "</div>";
    function marks() {
      text("#count", list.length);
      feedback(minutes());
      all("[data-clip]").forEach((b, k) => {
        const x = (n - 1) * 4 + k;
        b.textContent = (s[flag(x)] ? "− Remove " : "+ Mark ") + (k + 1);
        b.setAttribute("aria-pressed", !!s[flag(x)]);
        b.onclick = () => {
          s[flag(x)] = !s[flag(x)];
          list = s[flag(x)] ? [...list, x] : list.filter((y) => y !== x);
          commit();
          marks();
        };
      });
    }
    marks();
    const hash = /^#p[1-4]$/.test(location.hash) ? location.hash : null;
    if (hash) $(hash).focus();
  } else {
    root.innerHTML =
      '<small>The Kho Review / Pocket edition</small><h1>Edition desk</h1><div class="desk"><aside><h2>Running order</h2><ol></ol>' +
      status +
      button("export", "Save edition ↓") +
      button("reset", "Clear edition") +
      '</aside><div id="cuts"></div></div>';
    function desk() {
      $("ol").innerHTML = list
        .map(
          (x) => "<li>" + m.names[source(x)] + " · ¶" + (1 + (x % 4)) + "</li>",
        )
        .join("");
      $("#export").hidden = !list.length;
      $("#cuts").innerHTML =
        list
          .map(
            (x, k) =>
              '<article class="record"><small>CLIP ' +
              (k + 1) +
              " / ¶" +
              ((x % 4) + 1) +
              "</small><h2>" +
              articles[source(x) - 1][0] +
              "</h2><p>" +
              para(x) +
              '</p><div class="tools"><a href="' +
              urls[source(x)] +
              (portable ? "" : "#p" + ((x % 4) + 1)) +
              '">Read source ↗</a><button data-up ' +
              (k ? "" : "disabled") +
              ">↑ Earlier</button><button data-down " +
              (k === list.length - 1 ? "disabled" : "") +
              ">↓ Later</button><button data-remove>Remove</button></div></article>",
          )
          .join("") ||
        "<h2>No passages yet</h2><p>Choose a paragraph to start the edition. Each clipping keeps its source and paragraph number.</p>" +
          [1, 2, 3]
            .map((j) => "<p>" + link(j, articles[j - 1][0]) + "</p>")
            .join("");
      feedback(minutes());
      all(".record").forEach((r, k) => {
        for (const b of r.querySelectorAll("button"))
          b.onclick = () => {
            const dest = b.hasAttribute("data-up")
              ? k - 1
              : b.hasAttribute("data-down")
                ? k + 1
                : k;
            if (dest === k) {
              s[flag(list[k])] = false;
              list.splice(k, 1);
            } else [list[k], list[dest]] = [list[dest], list[k]];
            commit();
            desk();
            feedback(
              (dest === k ? "Removed. " : "Moved to " + (dest + 1) + ". ") +
                minutes(),
            );
            const row = all(".record")[Math.min(dest, list.length - 1)];
            if (!row) {
              $("#reset").focus();
              return;
            }
            const match = row.querySelector(
              "button[" + b.attributes[0].name + "]:enabled",
            );
            (match || row.querySelector("button:enabled")).focus();
          };
      });
    }
    desk();
    $("#export").onclick = () =>
      download(
        "The Kho Review",
        "THE KHO REVIEW / LOCAL EDITION\n" +
          minutes() +
          "\n\n" +
          list
            .map(
              (x, k) =>
                k +
                1 +
                ". " +
                articles[source(x) - 1][0] +
                " · " +
                urls[source(x)] +
                "#p" +
                ((x % 4) + 1) +
                "\n" +
                para(x),
            )
            .join("\n\n"),
      );
    $("#reset").onclick = reset;
  }
})();
