const id = "219",
  brand = "Crossing Paths",
  routes = {
    home: "Conversation guide",
    talk: "Meet a mentor",
    topics: "Prioritize questions",
    agenda: "Meeting agenda",
    norms: "Ground rules",
  },
  initial = { path: -1, questions: [], done: false };
const themes = ["Studio courses", "Independent study", "Portfolio feedback"],
  answers = [
    "My studio afternoon starts with sketching. We pin one draft and ask for comments.",
    "I split an evening into a short reading block and a recap without notes.",
    "I show a rough version and ask the reviewer to follow one path through it.",
  ],
  prompts = [
    ["What should I bring to a critique?", "How do you use peer comments?"],
    [
      "How do you choose a first reading?",
      "What do you do if the recap stalls?",
    ],
    [
      "How do you choose a project to share?",
      "What question makes feedback specific?",
    ],
  ],
  responses = [
    [
      "A rough idea and one uncertainty are enough to start.",
      "I group repeated comments before changing a draft.",
    ],
    [
      "I look for a short overview and write down one question.",
      "I reread one paragraph and try to explain it using different words.",
    ],
    [
      "I choose a piece that shows a decision I can discuss.",
      "Try asking which step was hard to follow and why.",
    ],
  ];
const $ = (q) => document.querySelector(q),
  main = $("main"),
  key = "lesson-v2-" + id;
const link = (hash, label, cl = "") =>
  '<a href="#' +
  hash +
  '" class="' +
  cl +
  '">' +
  (label || routes[hash]) +
  "</a>";
const btn = (cmd, label, active) =>
  '<button type="button" data-action="' +
  cmd +
  '" ' +
  (active === undefined ? "" : 'aria-pressed="' + !!active + '"') +
  ">" +
  label +
  "</button>";
const nav = (items) =>
  '<nav aria-label="Activity">' +
  items.map(([k, v]) => link(k, v)).join("") +
  "</nav>";
const valid = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
const choices = (name, items, checked) =>
  items
    .map(
      (label, i) =>
        '<label><input type="radio" name="' +
        name +
        '" value="' +
        i +
        '" ' +
        (i === checked ? "checked" : "") +
        "><span>" +
        label +
        "</span></label>",
    )
    .join("");
const note = '<div role="status" tabindex="-1" id="notice"></div>';
const message = (t) => {
  $("#notice").textContent = t;
  $("#notice").focus();
};
const download = (file, content) => {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
  a.download = file + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
let s = structuredClone(initial),
  route,
  locked = false,
  previous = null;
function temporary(text) {
  $("#temporary").textContent = text;
}
function save() {
  if (locked) return;
  try {
    if (sessionStorage.getItem(key) !== previous) throw Error();
    const next = JSON.stringify(s);
    // Revoke before writing so a full session cannot resurrect a withdrawn approval.
    if (id === "217" && !complete())
      sessionStorage.removeItem(key + "-approval");
    sessionStorage.setItem(key, next);
    previous = next;
    if (id === "217" && complete())
      sessionStorage.setItem(key + "-approval", s.final);
  } catch {
    locked = true;
    temporary(
      "Storage unavailable or changed. This working copy lasts until reload. The previous saved session is untouched.",
    );
  }
}
function show(control) {
  route = location.hash.slice(1);
  if (!Object.hasOwn(routes, route)) route = "home";
  main.dataset.route = route;
  main.innerHTML = view(route);
  document.title = routes[route] + " · " + brand + " demo";
  document
    .querySelectorAll("header a")
    .forEach((a) =>
      a.hash === "#" + route
        ? a.setAttribute("aria-current", "page")
        : a.removeAttribute("aria-current"),
    );
  if (control) {
    const focus = main.querySelector(control);
    if (focus) {
      focus.focus({ preventScroll: true });
      return;
    }
  }
  main.focus({ preventScroll: true });
  scrollTo(0, 0);
}
function jump(k) {
  save();
  if (k === route) show();
  else location.hash = k;
}
function boot() {
  $(".skip").onclick = (e) => {
    e.preventDefault();
    main.focus();
  };
  try {
    previous = sessionStorage.getItem(key);
    if (previous) {
      let old = JSON.parse(previous);
      if (
        !old ||
        typeof old !== "object" ||
        Array.isArray(old) ||
        !compatible(old)
      )
        throw Error();
      if (
        id === "217" &&
        old.edited &&
        sessionStorage.getItem(key + "-approval") !== old.final
      ) {
        old.edited = false;
        delete old.confirmed;
        delete old.final;
      }
      s = restore({ ...s, ...old });
    }
  } catch {
    locked = true;
    temporary(
      "Session unavailable or unrecognized. Existing data is protected. Changes last until reload.",
    );
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-action]");
    if (!b) return;
    const [cmd, num] = b.dataset.action.split("-");
    if (cmd === "restart") {
      s = structuredClone(initial);
      jump("home");
      return;
    }
    act(cmd, Number(num));
    save();
  });
  main.addEventListener("change", (e) => {
    change(e.target);
    save();
  });
  history.scrollRestoration = "manual";
  window.addEventListener("hashchange", () => show());
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
  show();
}
initial.time = Array(6).fill(5);
s.time = Array(6).fill(5);
const purposes = [
  "Plan a studio critique",
  "Build a study routine",
  "Improve a portfolio review",
];
const options = [20, 30, 40];
const cases = [
  [
    [
      "Noor",
      "I pin two charcoal layouts side by side. The group gets one minute to locate the focal point before I explain the brief.",
      "Two layouts are tested before discussion.",
    ],
    [
      "Ari",
      "I write down every comment after a pin-up. When three readers miss the same detail, I redraw that area first.",
      "A repeated concern guides the first change.",
    ],
  ],
  [
    [
      "Noor",
      "I start with a short survey chapter. One question in the margin gives my second reading a purpose.",
      "One question directs a second reading.",
    ],
    [
      "Ari",
      "I shut the book and sketch the argument from memory. A blank connection tells me which paragraph to read again.",
      "A gap in recall identifies which paragraph to revisit.",
    ],
  ],
  [
    [
      "Noor",
      "I show a rough prototype alongside the version I discarded. The two versions make one design decision visible.",
      "Two versions reveal one decision.",
    ],
    [
      "Ari",
      "I watch someone use the prototype in silence. I record the first hesitation and ask what they expected there.",
      "A pause identifies the moment to ask about.",
    ],
  ],
];
const follow = [
  [
    "Which difference between the layouts drew attention first?",
    "How did you verify that your redraw resolved the repeated concern?",
  ],
  [
    "What changed on the second reading once you had a question?",
    "How did you check the connection after revisiting the paragraph?",
  ],
  [
    "Which tradeoff did the discarded version help you explain?",
    "How did the reader’s expectation change your next prototype?",
  ],
];
const actions = [
  "Pin two rough layouts and ask a peer to identify the focal point.",
  "Write one margin question and try a closed-book recap.",
  "Show two prototype versions and record the first point of hesitation.",
];
const theme = (i) => Math.floor(i / 2),
  speaker = (i) => i % 2,
  topic = (i) => prompts[theme(i)][speaker(i)],
  evidence = (i) => cases[theme(i)][speaker(i)];
const saved = () => s.questions;
const length = () => options[s.slot ?? 0],
  minutes = (i) => s.time?.[i] ?? 5;
const used = () => saved().reduce((sum, i) => sum + minutes(i), 5);
const hasPurpose = () => valid(s.path, 2);
const ready = () =>
  hasPurpose() &&
  saved().length >= 2 &&
  saved().some((x) => theme(x) === s.path) &&
  used() <= length();
const signature = () =>
  [
    s.path,
    length(),
    ...saved().flatMap((i) => [i, minutes(i)]),
    s.lead,
    s.anchor,
    s.rehearse,
    s.action,
  ].join(".");
const trained = () =>
  ready() &&
  saved().includes(s.lead) &&
  s.anchor === s.lead &&
  s.rehearse === s.lead &&
  s.action === s.path;
const complete = () =>
  trained() && s.done === true && s.signoff === signature();
const compatible = (o) =>
  (o.path === -1 || valid(o.path, 2)) &&
  Array.isArray(o.questions) &&
  o.questions.length <= 6 &&
  new Set(o.questions).size === o.questions.length &&
  o.questions.every((x) => valid(x, 5)) &&
  (o.slot == null || valid(o.slot, 2)) &&
  (!o.time ||
    (Array.isArray(o.time) &&
      o.time.length === 6 &&
      o.time.every((x) => [5, 10, 15].includes(x))));
function restore(o) {
  s = o;
  // Preserve the original ordering and 10/5-minute split. Older agendas have no rehearsal.
  if (!JSON.parse(previous).time) {
    s.time = Array.from({ length: 6 }, (_, i) => (i === saved()[0] ? 10 : 5));
  }
  if (s.slot == null) s.slot = options.findIndex((x) => x >= used());
  if (!complete()) s.done = false;
  return s;
}
function update(restart = false) {
  s.done = false;
  delete s.signoff;
  if (restart) {
    delete s.lead;
    delete s.anchor;
    delete s.rehearse;
  }
}
const stamp = (m) => String(m).padStart(2, "0");
const intro = (cap, title) =>
  "<small>" + cap + "</small><h1>" + title + "</h1>";
const call = (cmd, x) =>
  '<button class="cta" data-action="' + cmd + '">' + x + " →</button>";
const tabs = () =>
  '<div class="slots">' +
  options
    .map((x, k) => btn("length-" + k, x + " min", x === length()))
    .join("") +
  "</div>";
function timeline() {
  const start = length() - 5;
  const time = used() - 5;
  let cursor = 0;
  const chunks = saved()
    .map((i, k) => {
      const at = cursor;
      cursor += minutes(i);
      return (
        '<div class="block tone' +
        (k % 3) +
        '" style="grid-column:span ' +
        minutes(i) / 5 +
        '"><b>' +
        stamp(at) +
        "</b><span>Q" +
        (k + 1) +
        "</span></div>"
      );
    })
    .join("");
  const free = start - time;
  return (
    '<div class="timeline"><div class="top"><h2>' +
    length() +
    " minute meeting</h2>" +
    (route === "agenda" ? "" : tabs()) +
    '</div><div class="track" style="--units:' +
    Math.max(used(), length()) / 5 +
    '">' +
    chunks +
    (free > 0
      ? '<div class="block empty" style="grid-column:span ' +
        free / 5 +
        '"><b>' +
        stamp(cursor) +
        "</b><span>" +
        (!saved().length ? "Questions" : "Buffer") +
        "</span></div>"
      : "") +
    '<div class="block close"><b>' +
    stamp(Math.max(start, time)) +
    '</b><span>End</span></div></div><div class="counts"><span>' +
    (free < 0 ? -free + " minutes over budget" : free + " minutes open") +
    "</span><span>Final 5 min · action</span></div></div>"
  );
}
$("header").innerHTML =
  link("home", "Crossing Paths", "brand") +
  nav([
    ["home", "Plan"],
    ["talk", "Case notes"],
    ["topics", "Rehearse"],
    ["agenda", "Brief"],
    ["norms", "Ground rules"],
  ]);
const purposesUI = () =>
  '<div class="purpose">' +
  purposes.map((p, k) => btn("path-" + k, p, k === s.path)).join("") +
  "</div>";
function gate() {
  return (
    intro("Session prerequisite", "Choose a purpose first.") +
    "<p>Decide what this fictional meeting should accomplish. Pick a length, then compare two notes written for the same situation.</p>" +
    link("home", "Set a purpose →", "cta")
  );
}
function view(r) {
  if (r === "home")
    return (
      '<div class="home">' +
      intro(
        "A fictional mentor meeting / Local practice",
        "Make room for a better question.",
      ) +
      timeline() +
      '<section class="start"><div><h2>What should you leave with?</h2><p>Choose a purpose. Read two accounts of the same study task, then arrange questions in five-minute blocks.</p></div><div>' +
      purposesUI() +
      note +
      call("begin", "Compare mentor notes") +
      '</div></section><section class="guide"><h2>Practice before you meet</h2><p>Reserve the last five minutes for a single next step. No meeting is booked. The notes, questions and actions are fictional.</p>' +
      link("norms", "Review ground rules") +
      "</section></div>"
    );
  if (r === "norms")
    return (
      intro("Ground rules", "Use the example, keep it specific.") +
      '<div class="guides"><article><h2>01 / Ask about the work</h2><p>Look for one decision in a mentor’s note. Ask what changed after that decision. Names, grades and private situations are outside this exercise.</p></article><article><h2>02 / Make time to listen</h2><p>Give each question at least five minutes. A follow-up fits inside its parent question’s block. Open minutes are a buffer.</p></article><article><h2>03 / Close the loop</h2><p>Choose one small action related to the purpose. Restate it at the end of the meeting so both people know what happens next.</p></article></div>' +
      link("home", "Plan my meeting →", "cta")
    );
  if (!hasPurpose() && r === "talk")
    return (
      intro(
        "Mentor notes / Pick a purpose",
        "What would you like to compare?",
      ) +
      "<p>Choose one focus to open both case notes. Your two fictional mentors approach the same task differently.</p>" +
      purposesUI() +
      '<div class="notes"><article><small>Case A</small><h2>Noor</h2><p>Prepares contrasting examples before asking for input.</p></article><article><small>Case B</small><h2>Ari</h2><p>Observes what happens during the task and tests one change afterward.</p></article></div>' +
      link("home", "Change meeting length")
    );
  if (!hasPurpose()) return gate();
  if (r === "talk")
    return (
      intro("Two perspectives / Fictional mentors", purposes[s.path]) +
      "<p>Compare the details. Add one question from each note or bring a saved question from another purpose.</p>" +
      purposesUI() +
      '<div class="notes">' +
      cases[s.path]
        .map(([who, body, fact], j) => {
          const i = s.path * 2 + j,
            yes = saved().includes(i);
          return (
            "<article><small>CASE " +
            (j ? "B" : "A") +
            " / " +
            themes[s.path] +
            "</small><h2>" +
            who +
            "</h2><p>" +
            body +
            "</p><b>Question</b><p>" +
            topic(i) +
            "</p>" +
            btn(
              "ask-" + i,
              yes ? "Remove from meeting" : "Add to meeting",
              yes,
            ) +
            (yes
              ? "<details><summary>Likely reply</summary><p>" +
                responses[s.path][j] +
                "</p></details>"
              : "") +
            "</article>"
          );
        })
        .join("") +
      note +
      '<div class="bottom"><b>' +
      saved().length +
      " questions selected</b>" +
      call("place", "Place on timeline") +
      "</div>"
    );
  if (r === "topics") {
    const lead = saved().includes(s.lead) ? s.lead : null;
    return (
      intro("Meeting planner / " + themes[s.path], "Order and rehearse.") +
      timeline() +
      '<div class="planning"><section><h2>Question blocks</h2><p>Move a question up or change its time. Leave five minutes for the closing action.</p>' +
      saved()
        .map(
          (i, k) =>
            '<article class="row"><small>Q' +
            (k + 1) +
            " / " +
            evidence(i)[0] +
            "</small><h3>" +
            topic(i) +
            '</h3><div class="tools"><label>Time <select name="time" data-q="' +
            i +
            '" aria-label="Minutes for question ' +
            (k + 1) +
            '">' +
            [5, 10, 15]
              .map(
                (m) =>
                  '<option value="' +
                  m +
                  '" ' +
                  (m === minutes(i) ? "selected" : "") +
                  ">" +
                  m +
                  " min</option>",
              )
              .join("") +
            "</select></label>" +
            (k ? btn("top-" + k, "Make first") : "") +
            btn("drop-" + k, "Remove") +
            "</div></article>",
        )
        .join("") +
      link("talk", "Add questions ↗") +
      '</section><section class="practice"><h2>Rehearse one follow-up</h2>' +
      (saved().length < 2
        ? "<p>Save at least two different questions in Case notes to unlock this exercise.</p>"
        : "<fieldset><legend>Which block will you practise?</legend>" +
          saved()
            .map((v, k) => btn("lead-" + v, "Q" + (k + 1), lead === v))
            .join("") +
          "</fieldset>" +
          (lead === null
            ? "<p>Choose a block to see its source note and two possible follow-ups.</p>"
            : rehearsal(lead))) +
      "</section></div>" +
      note +
      call("make", "Build timed brief")
    );
  }
  if (!complete())
    return (
      intro("Brief pending", "Finish the rehearsal.") +
      "<p>The current meeting needs at least two questions within budget, one follow-up tied to its case note and a closing action that fits the purpose.</p>" +
      link(
        saved().length >= 2 ? "topics" : "talk",
        saved().length >= 2 ? "Continue rehearsal →" : "Compare notes →",
        "cta",
      )
    );
  let at = 0;
  return (
    intro("Timed brief / " + length() + " min", purposes[s.path]) +
    timeline() +
    '<section id="brief">' +
    saved()
      .map((v, k) => {
        let start = at;
        at += minutes(v);
        return (
          "<article><b>" +
          stamp(start) +
          "–" +
          stamp(at) +
          " min</b><div><h2>" +
          topic(v) +
          "</h2><p>" +
          evidence(v)[0] +
          " · " +
          evidence(v)[2] +
          "</p>" +
          (v === s.lead
            ? "<p><b>Follow-up</b> · " + follow[theme(v)][speaker(v)] + "</p>"
            : "") +
          "</div></article>"
        );
      })
      .join("") +
    (at < length() - 5
      ? "<p>" +
        stamp(at) +
        "–" +
        stamp(length() - 5) +
        " min · Open discussion</p>"
      : "") +
    '<article class="closing"><b>' +
    stamp(length() - 5) +
    "–" +
    length() +
    " min</b><div><h2>One next step</h2><p>" +
    actions[s.action] +
    "</p></div></article></section>" +
    btn("export", "Save text brief") +
    " " +
    link("topics", "Edit schedule") +
    note
  );
}
function rehearsal(i) {
  const a = theme(i);
  function radios(k, items, flip) {
    return (flip ? [1, 0] : [0, 1])
      .map(
        (j) =>
          '<label><input type="radio" name="' +
          k +
          '" value="' +
          (2 * a + j) +
          '" ' +
          (s[k] === 2 * a + j ? "checked" : "") +
          ">" +
          items[j] +
          "</label>",
      )
      .join("");
  }
  return (
    "<blockquote>" +
    evidence(i)[0] +
    " · " +
    evidence(i)[1] +
    "</blockquote><fieldset><legend>What did this mentor observe?</legend>" +
    radios(
      "anchor",
      cases[a].map((x) => x[2]),
      false,
    ) +
    "</fieldset><fieldset><legend>Which question builds on that evidence?</legend>" +
    radios("rehearse", follow[a], true) +
    "</fieldset><fieldset><legend>One action for this meeting’s purpose</legend>" +
    choices("action", actions, s.action) +
    "</fieldset>"
  );
}
function change(el) {
  update();
  if (el.name === "time") {
    s.time[+el.dataset.q] = +el.value;
    show('[data-q="' + el.dataset.q + '"]');
    return;
  }
  s[el.name] = +el.value;
  $("#notice").textContent = "";
}
function act(cmd, i) {
  if (cmd === "begin") {
    if (!hasPurpose()) return message("Choose one purpose for the meeting.");
    return jump("talk");
  }
  if (cmd === "place") {
    if (saved().length < 2)
      return message("Add at least two different questions.");
    return jump("topics");
  }
  if (cmd === "make") {
    update();
    if (saved().length < 2)
      return message("You need two questions. Add one from each note.");
    if (!saved().some((x) => theme(x) === s.path))
      return message(
        "Include at least one question about the current purpose.",
      );
    if (used() > length())
      return message(
        "Reduce the blocks by " +
          (used() - length()) +
          " minutes or extend the meeting.",
      );
    if (!saved().includes(s.lead))
      return message("Choose a question block to rehearse.");
    if (s.anchor !== s.lead)
      return message(
        "Find the observation that appears in the selected mentor’s note.",
      );
    if (s.rehearse !== s.lead)
      return message("Choose a follow-up about the detail in that note.");
    if (s.action !== s.path)
      return message("Choose an action that serves the meeting purpose.");
    s.done = true;
    s.signoff = signature();
    return jump("agenda");
  }
  if (cmd === "export" && complete()) {
    download(
      "Crossing Paths",
      purposes[s.path] +
        " / " +
        length() +
        " minutes\n" +
        $("#brief").innerText,
    );
    return;
  }
  if (cmd === "path") {
    if (s.path !== i) {
      update(true);
      s.path = i;
      delete s.action;
    }
    return show('[data-action="path-' + i + '"]');
  }
  update();
  if (cmd === "length") s.slot = i;
  if (cmd === "lead") {
    update(true);
    s.lead = i;
  }
  if (cmd === "top") saved().unshift(...saved().splice(i, 1));
  if (cmd === "ask") {
    if (saved().includes(i)) {
      s.questions = saved().filter((x) => x !== i);
      if (s.lead === i) update(true);
    } else saved().push(i);
  }
  if (cmd === "drop") {
    if (saved()[i] === s.lead) update(true);
    saved().splice(i, 1);
  }
  show(
    cmd === "top"
      ? '[data-q="' + saved()[0] + '"]'
      : cmd === "drop"
        ? saved().length
          ? '[data-q="' + saved()[Math.min(i, saved().length - 1)] + '"]'
          : 'a[href="#talk"]'
        : '[data-action="' + cmd + "-" + i + '"]',
  );
}

boot();
