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
    15: { count: [0, 100] },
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
      Object.entries(raw).filter(([k, v]) => {
        if (k === "count" && raw.qty !== undefined) {
          if (!valid("qty", raw.qty, publicOnly) || raw.qty[raw[1] ?? 1] !== v) return false;
        } else if (k === "count" && v === 0) return false;
        return valid(k, v, publicOnly);
      }),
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
  const types = ["Offer pages", "Product records", "Decision screens"],
    roles = ["Unassigned", "Editorial", "Product", "Experience"],
    langs = ["Source only", "Source + one", "Source + two"],
    extras = ["Extra language", "Custom artwork", "Content editing"];
  const legacy =
    s[2] == null
      ? s.count || 3
      : Math.max(
          [1, 6, 31][s[2]],
          Math.min([5, 30, 100][s[2]], s.count || [1, 6, 31][s[2]]),
        );
  const qty = s.qty || types.map((_, j) => (j === (s[1] ?? 1) ? legacy : 0));
  const lang = s.lang || types.map(() => (s.extras?.includes(0) ? 2 : 1));
  const owners = s.owners || [1, 0, 3];
  const line = (j) => qty[j] * lang[j],
    sum = () => types.reduce((t, _, j) => t + line(j), 0);
  const unassigned = () => types.filter((_, j) => !owners[j] && qty[j] > 0);
  const row = (j) =>
    types[j] + " · " + qty[j] + " × " + lang[j] + " = " + line(j) + " records";
  const active = () => types.map((_, j) => j).filter((j) => qty[j] > 0);
  const persist = () => {
    s.qty = qty;
    s.lang = lang;
    s.owners = owners;
    s.count = qty[s[1] ?? 1];
    s[2] = s.count > 30 ? 2 : s.count > 5 ? 1 : 0;
    s.extras = [
      ...(lang.some((x, j) => x > 1 && qty[j]) ? [0] : []),
      ...(s.extras || []).filter((x) => x !== 0),
    ];
    save();
  };
  const headline = (a, b) =>
    "<small>Scope Studio / Local planning demo</small><h1>" +
    a +
    "</h1><p>" +
    b +
    "</p>";
  const assignment = () =>
    types
      .map(
        (x, j) =>
          '<div class="line"><div><b>' +
          x +
          "</b> · " +
          line(j) +
          ' records</div><label>Reviewer <select aria-label="' +
          x +
          ' reviewer" data-owner="' +
          j +
          '">' +
          menu(roles, owners[j]) +
          "</select></label></div>",
      )
      .join("");
  const breakdown = () =>
    roles
      .map((role, r) => {
        const ids = active().filter((j) => owners[j] === r);
        return ids.length
          ? '<section class="group"><h2>' +
              role +
              " · " +
              ids.reduce((v, j) => v + line(j), 0) +
              "</h2>" +
              ids.map((j) => "<p>" + row(j) + "</p>").join("") +
              "</section>"
          : "";
      })
      .join("");
  const bind = () =>
    all("[data-owner]").forEach(
      (x, j) =>
        (x.onchange = () => {
          owners[j] = +x.value;
          persist();
          render();
        }),
    );
  function render() {
    $("#groups").innerHTML = breakdown();
    text("#total", sum() + " localized records");
    feedback(
      !sum()
        ? "Add one or more entries."
        : unassigned().length
          ? "Reviewer needed for " + unassigned().join(", ") + "."
          : "All active rows assigned.",
    );
  }
  if (n === 0 || n === 2) {
    const table =
      '<table><caption>Content inventory · up to 100 of each type</caption><thead><tr><th scope="col">Type</th><th scope="col">Entries</th><th scope="col">Language coverage</th><th scope="col">Reviewer</th><th scope="col">Records</th></tr></thead><tbody>' +
      types
        .map(
          (x, j) =>
            '<tr><th scope="row"><img src="art' +
            j +
            '.svg" alt="">' +
            x +
            '</th><td><label>Entries<input type="number" data-qty="' +
            j +
            '" aria-label="' +
            x +
            ' entries" min="0" max="100" step="1" required value="' +
            qty[j] +
            '"></label></td><td><label>Languages<select data-lang="' +
            j +
            '" aria-label="' +
            x +
            ' languages">' +
            menu(langs, lang[j] - 1) +
            '</select></label></td><td><label>Reviewer <select data-owner="' +
            j +
            '" aria-label="' +
            x +
            ' reviewer">' +
            menu(roles, owners[j]) +
            '</select></label></td><td><b id="r' +
            j +
            '">' +
            line(j) +
            "</b></td></tr>",
        )
        .join("") +
      "</tbody></table>";
    root.innerHTML =
      headline(
        n ? "Reconcile coverage" : "What needs review?",
        n
          ? "Each source entry creates one review per language. Check the owner of every active record."
          : "Edit the sample inventory to plan a site. Zero removes a content type from the queue. This planning tool collects no contact or payment details.",
      ) +
      "<form>" +
      table +
      '<div class="summary"><div><strong id="total"></strong>' +
      status +
      "</div><button>" +
      (n ? "Review assignments" : "Set project format") +
      ' →</button></div></form><div id="groups"></div>' +
      (n
        ? '<section class="help"><h2>What counts?</h2><p>Twelve items with an English source and a second language produce 24 reviews, even if they share one page layout. A diagram reused in both editions still needs two caption checks.</p></section>'
        : '<div class="help"><h2>Pricing questions</h2><details><summary>How does the count affect an estimate?</summary><p>The record count informs editing and translation. Unique layouts, integrations and artwork affect production separately. This demo provides no quote or checkout.</p></details><details><summary>Which projects inspired this?</summary><p>I’m Albert Kho. I built Waterstop.id, a trilingual supplier website with 3D product views. A second example, Market Lab, demonstrates how a simulation can involve many decisions even with very little copy.</p></details></div>');
    if (n) {
      $("form").insertAdjacentHTML(
        "beforebegin",
        '<div class="languages"></div>',
      );
    }
    function coverage() {
      if (!n) return;
      $(".languages").innerHTML = [
        "Source edition",
        "Translation 1",
        "Translation 2",
      ]
        .map((title, k) => {
          const count = active().reduce(
            (total, j) => total + (lang[j] > k ? qty[j] : 0),
            0,
          );
          return (
            "<section><h2>" +
            title +
            "</h2><strong>" +
            count +
            "</strong> reviews" +
            types
              .map(
                (x, j) =>
                  "<p>" + x + " · " + (lang[j] > k ? qty[j] : 0) + "</p>",
              )
              .join("") +
            "</section>"
          );
        })
        .join("");
    }
    coverage();
    function recalc() {
      if (!$("form").checkValidity()) {
        text("#total", "Pending correction");
        feedback(
          "Use whole numbers from 0 to 100. Last valid counts are preserved.",
        );
        if (n)
          text(
            ".languages",
            "Correct the entry count to see the language split.",
          );
        $("#groups").innerHTML = "";
        all("[data-qty]").forEach((el, j) =>
          text("#r" + j, el.validity.valid ? +el.value * lang[j] : "—"),
        );
        return false;
      }
      all("[data-qty]").forEach((el, j) => {
        qty[j] = +el.value;
        lang[j] = +all("[data-lang]")[j].value + 1;
        owners[j] = +all("[data-owner]")[j].value;
        text("#r" + j, line(j));
      });
      persist();
      coverage();
      render();
      return sum() > 0;
    }
    $("form").oninput = recalc;
    $("form").onsubmit = (e) => {
      e.preventDefault();
      if (recalc()) go(n ? 3 : 1);
      else $("[data-qty]").focus();
    };
    render();
  } else if (n === 1) {
    root.innerHTML =
      headline(
        "Choose a lead format",
        "A format defines the main interaction. It leaves your entry counts intact.",
      ) +
      '<form><fieldset><legend>Primary screen</legend><div class="plans">' +
      options(1)
        .map(
          (x, j) =>
            '<label><img src="art' +
            j +
            '.svg" alt=""><input required type="radio" name="plan" value="' +
            j +
            '" ' +
            (s[1] === j ? "checked" : "") +
            ">" +
            x +
            "<p>" +
            steps[0][4].split("~")[j] +
            "</p></label>",
        )
        .join("") +
      "</div></fieldset><fieldset><legend>Production extras</legend><p>Language work is calculated per inventory row. Use Coverage to change it.</p>" +
      extras
        .slice(1)
        .map(
          (x, j) =>
            '<label><input type="checkbox" ' +
            (s.extras?.includes(j + 1) ? "checked" : "") +
            ">" +
            x +
            "</label>",
        )
        .join("") +
      "</fieldset><button>Check language coverage →</button></form>";
    $("form").oninput = () => {
      if ($("input:checked[type=radio]"))
        s[1] = +$("input:checked[type=radio]").value;
      s.extras = all("input[type=checkbox]").flatMap((x, j) =>
        x.checked ? [j + 1] : [],
      );
      persist();
    };
    $("form").onsubmit = (e) => {
      e.preventDefault();
      persist();
      go(2);
    };
  } else if (n === 3) {
    root.innerHTML =
      headline(
        "Review queue",
        "Every active row needs an owner. Reassign a row here and watch the queues rebalance.",
      ) +
      '<div class="queues"><div><h2>Assignments</h2>' +
      assignment() +
      '<form><label>After launch <select id="delivery" required><option value="">Select maintenance</option>' +
      menu(options(3), s[3]) +
      '</select></label><p id="maintenance">' +
      (note(3) || "") +
      '</p><button>Reconcile scope →</button></form></div><aside><strong id="total"></strong>' +
      status +
      '<div id="groups"></div></aside></div>';
    bind();
    render();
    $("#delivery").onchange = (e) => {
      if (e.target.value === "") delete s[3];
      else s[3] = +e.target.value;
      persist();
      text("#maintenance", note(3) || "");
    };
    $("form").onsubmit = (e) => {
      e.preventDefault();
      if (!sum()) {
        feedback("Return to Inventory to add content.");
        return;
      }
      if (unassigned().length) {
        feedback("Choose a reviewer for " + unassigned().join(", ") + ".");
        all("[data-owner]")
          .find((x, j) => qty[j] && !owners[j])
          .focus();
        return;
      }
      persist();
      go(4);
    };
  } else {
    const previous = !s.qty && flow();
    const ready =
      sum() > 0 && s[1] != null && s[3] != null && !unassigned().length;
    root.innerHTML =
      headline(
        "Scope of work",
        "Demo production sheet · quantities are for editorial review. No order is placed.",
      ) +
      "<article><h2>" +
      link(1, selection(1) || "Choose format") +
      "</h2><p>" +
      (note(1) || "") +
      '</p><strong id="total"></strong><p>' +
      link(2, "Edit coverage") +
      '</p><div id="groups"></div><p id="package">Extras · ' +
      ([
        ...new Set([
          ...(lang.some((x, j) => x > 1 && qty[j]) ? [0] : []),
          ...(s.extras || []).filter((k) => k),
        ]),
      ]
        .map((j) => extras[j])
        .join(", ") || "None") +
      "</p><h2>" +
      link(3, selection(3) || "Assign maintenance") +
      "</h2><p>" +
      (note(3) || "") +
      "</p>" +
      status +
      "</article>" +
      (ready
        ? button("download", "Export scope ↓")
        : previous
          ? button("download", "Save previous outline ↓")
          : "") +
      button("clear", "Reset inventory");
    render();
    if (ready || previous)
      $("#download").onclick = () =>
        download("Scope Studio", "Planning demo\n" + $("article").innerText);
    if (!ready)
      feedback(
        previous
          ? "Prior outline restored. Assign an owner in Review queue before finalizing a new scope."
          : "To export, set a format, add entries, assign each reviewer and choose maintenance. " +
              linkText(),
      );
    function linkText() {
      return unassigned().length
        ? "Missing owner · " + unassigned().join(", ")
        : "";
    }
    $("#clear").onclick = reset;
  }
})();
