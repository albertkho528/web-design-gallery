const id = "217",
  brand = "Margin Colloquium",
  routes = {
    home: "Workshop notes",
    abstracts: "Choose an abstract",
    margins: "Annotate draft",
    evidence: "Match evidence",
    revision: "Author response",
    session: "Peer protocol",
  },
  initial = { paper: 0, notes: [-1, -1], links: [], edited: false };
const papers = [
  [
    "Sunday opening",
    "Twelve volunteers recorded more library visits after Sunday opening.",
    "The new hours caused everyone to read more.",
    "Twelve diaries with higher visit counts",
    "No reading measures or comparison group",
    "The volunteers recorded more visits after Sunday opening. The study cannot show why or how much they read.",
  ],
  [
    "An extra bench",
    "Seven visitors sat on the new courtyard bench at noon.",
    "The bench improved satisfaction for every visitor.",
    "One noon tally of seven seated visitors",
    "No survey of visitor satisfaction",
    "Seven visitors used the bench at noon. Satisfaction was not measured.",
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
const questions = [
  "What is the sample?",
  "What else could explain this?",
  "What was actually measured?",
  "Can we generalize?",
];
const disputes = [
  {
    phrase: "caused everyone to read more.",
    fact: "The new hours ",
    challenge: [
      "There was no count of pages read.",
      "The library was closed on Sundays.",
      "The volunteers did not visit.",
    ],
    variants: [
      "Opening on Sundays made the volunteers read more.",
      papers[0][5],
      "Library use rose for everyone in town.",
    ],
    reasons: [
      "A larger population makes the claim stronger.",
      "The diaries record visits, so they establish cause.",
      "The wording stays with volunteer reports and separates visits from reading.",
    ],
    correct: [0, 1, 2],
    unit: "diaries",
    quantity: "12",
  },
  {
    phrase: "improved satisfaction for every visitor.",
    fact: "The bench ",
    challenge: [
      "The bench was never used.",
      "Nobody asked visitors about satisfaction.",
      "The count covers every hour of the day.",
    ],
    variants: [
      "The courtyard is now more welcoming to all visitors.",
      "The seven seated visitors felt happier at noon.",
      papers[1][5],
    ],
    reasons: [
      "The tally supports a count at one time. It says nothing about feelings.",
      "A noon observation represents a full day.",
      "Everyone who sat down must have felt satisfied.",
    ],
    correct: [1, 2, 0],
    unit: "seated visitors",
    quantity: "07",
  },
];
$("header").innerHTML =
  link("home", "Margin <em>Colloquium</em>", "brand") +
  nav([
    ["abstracts", "Claims"],
    ["margins", "Questions"],
    ["evidence", "Proof board"],
    ["revision", "Author response"],
    ["session", "Protocol"],
  ]);
const compatible = (o) =>
  valid(o.paper, 1) &&
  Array.isArray(o.notes) &&
  o.notes.length === 2 &&
  o.notes.every((x) => x === -1 || valid(x, 3)) &&
  Array.isArray(o.links) &&
  o.links.length <= 2 &&
  o.links.every((x) => valid(x, 2));
const annotated = () =>
  s.notes.length === 2 && s.notes.every((x) => valid(x, 3));
const matched = () =>
  annotated() && s.links.length === 2 && s.links[0] === 2 && s.links[1] === 1;
const signature = () =>
  [s.paper, ...s.notes, ...s.links, s.challenge].join(".");
const eligible = () =>
  matched() &&
  s.challenge === disputes[s.paper].correct[0] &&
  s.confirmed === signature();
const complete = () =>
  eligible() &&
  s.edited === true &&
  s.choice === disputes[s.paper].correct[1] &&
  s.reason === disputes[s.paper].correct[2] &&
  s.final === signature();
function restore(o) {
  s = o;
  // An old edited flag alone never unlocks a conclusion. Keep the actual work.
  if (!complete()) {
    s.edited = false;
    delete s.final;
  }
  if (!eligible()) delete s.confirmed;
  return s;
}
function invalidate(proof = true) {
  s.edited = false;
  delete s.final;
  if (proof) {
    delete s.confirmed;
    delete s.choice;
    delete s.reason;
  }
}
const tag = (t) => '<div class="tag">' + t + "</div>";
const dispute = (k) =>
  "<span>" + disputes[k].fact + "</span><del>" + disputes[k].phrase + "</del>";
const intro = (a, b) => tag(a) + "<h1>" + b + "</h1>";
const cta = (action, t) =>
  '<button class="cta" data-action="' + action + '">' + t + " →</button>";
function view(r) {
  const p = papers[s.paper],
    d = disputes[s.paper];
  if (r === "home")
    return (
      '<div class="claim">' +
      tag("Fictional writing workshop / Disputed inference") +
      "<h1>" +
      dispute(s.paper) +
      '</h1><div class="bottom"><div class="stamp">' +
      d.quantity +
      "<small>" +
      d.unit +
      "</small></div><div><h2>The observation</h2><p>" +
      p[1] +
      "</p>" +
      cta("read-" + s.paper, "Review this claim") +
      " " +
      link("abstracts", "Switch study") +
      '</div></div></div><section class="manual"><h2>Two roles, one argument</h2><p>As reviewer, challenge the leap from observation to inference. As author, choose a narrower conclusion and defend each word.</p>' +
      link("session", "Read the workshop protocol") +
      "</section>"
    );
  if (r === "abstracts")
    return (
      intro(
        "Case files / Two fictional studies",
        "Choose an inference to test.",
      ) +
      '<div class="files">' +
      papers
        .map(
          (paper, k) =>
            "<article>" +
            tag("Study 0" + (k + 1) + " / " + paper[0]) +
            "<h2>" +
            dispute(k) +
            "</h2><p>" +
            paper[1] +
            "</p>" +
            cta("read-" + k, "Review draft " + (k + 1)) +
            "</article>",
        )
        .join("") +
      "</div><p>Switching studies keeps each draft’s work separate.</p>"
    );
  if (r === "session")
    return (
      intro("Protocol / Fictional data only", "How to read the board") +
      '<ol class="rules"><li><b>Question the wording.</b> A sentence about who was counted needs a different question from a sentence about what caused a change.</li><li><b>Connect two records.</b> Give the observed event its actual source. Give the inference its missing measure. Each record can support only one connection.</li><li><b>Challenge a link.</b> Explain what the evidence cannot establish. Changing a connection cancels author approval.</li><li><b>Take the author’s chair.</b> Compare three rewrites. Choose one and explain why the population and measurement are defensible.</li></ol>' +
      link("abstracts", "Open studies →", "cta")
    );
  if (r === "margins")
    return (
      intro("Reviewer / " + p[0], "Question both sentences.") +
      '<div class="pairs">' +
      [0, 1]
        .map(
          (i) =>
            "<article>" +
            tag(i ? "02 / Inference" : "01 / Observation") +
            "<h2>" +
            p[1 + i] +
            "</h2><fieldset><legend>Attach a question</legend>" +
            choices("q" + i, questions, s.notes[i]) +
            "</fieldset></article>",
        )
        .join("") +
      "</div>" +
      note +
      cta("attach", "Open proof board")
    );
  if (!annotated())
    return (
      intro("Session prerequisite", "Two questions first.") +
      "<p>Choose a study and attach one question to each sentence before linking evidence.</p>" +
      link("margins", "Open " + p[0] + " →", "cta") +
      " " +
      link("abstracts", "Change draft")
    );
  if (r === "evidence")
    return (
      intro("Reviewer / " + p[0], "Test each link.") +
      '<p>Give each sentence a distinct record. Then challenge the inference.</p><div class="board">' +
      [0, 1]
        .map(
          (i) =>
            "<section><div>" +
            tag(i ? "02 / Inference" : "01 / Observation") +
            "<h2>" +
            p[i + 1] +
            "</h2><p>" +
            questions[s.notes[i]] +
            '</p></div><strong id="wire' +
            i +
            '">' +
            ["?", "B", "A"][s.links[i] || 0] +
            "</strong><fieldset><legend>Link sentence " +
            (i + 1) +
            "</legend>" +
            choices(
              "link" + i,
              ["No link", "B · " + p[4], "A · " + p[3]],
              s.links[i] || 0,
            ) +
            "</fieldset></section>",
        )
        .join("") +
      '</div><fieldset class="challenge"><legend>Challenge the inference. Which objection holds?</legend>' +
      choices("challenge", d.challenge, s.challenge) +
      "</fieldset>" +
      note +
      cta("match", "Switch to author")
    );
  if (!eligible())
    return (
      intro("Author / Locked", "The review is incomplete.") +
      "<p>Confirm two distinct, current record links and a valid challenge before rewriting the claim. Any evidence change reopens the review.</p>" +
      link("evidence", "Resolve the proof board →", "cta")
    );
  if (complete())
    return (
      intro("Author / Revision accepted", p[0]) +
      '<div class="change"><article><h2>Disputed inference</h2><p>' +
      p[2] +
      "</p><small>" +
      d.challenge[s.challenge] +
      "</small></article><article><h2>Revised conclusion</h2><p>" +
      d.variants[s.choice] +
      "</p><small>" +
      d.reasons[s.reason] +
      "</small></article></div><section><h2>Proof trail</h2>" +
      s.links
        .map(
          (v, i) =>
            "<p>" + questions[s.notes[i]] + " → " + p[v === 2 ? 3 : 4] + "</p>",
        )
        .join("") +
      "</section>" +
      btn("edit", "Edit revision") +
      " " +
      btn("export", "Save revision") +
      " " +
      link("evidence", "Reopen evidence")
    );
  return (
    intro("Author / " + p[0], "What can you defend?") +
    "<blockquote>" +
    p[2] +
    '</blockquote><div class="pairs"><fieldset><legend>Choose a narrower claim</legend>' +
    choices("choice", d.variants, s.choice) +
    "</fieldset><fieldset><legend>Justify the change</legend>" +
    choices("reason", d.reasons, s.reason) +
    "</fieldset></div>" +
    note +
    cta("finish", "Compare with the original")
  );
}
function change(el) {
  const k = el.name,
    v = +el.value;
  if (k.startsWith("q")) {
    invalidate();
    s.notes[+k[1]] = v;
    s.links = [];
    delete s.challenge;
  } else if (k.startsWith("link")) {
    invalidate();
    const i = +k[4];
    s.links = [s.links[0] || 0, s.links[1] || 0];
    s.links[i] = v;
    $("#wire" + i).textContent = ["?", "B", "A"][v];
  } else if (k === "challenge") {
    invalidate();
    s.challenge = v;
  } else {
    invalidate(false);
    s[k] = v;
  }
  $("#notice").textContent = "";
}
function act(cmd, i) {
  if (cmd === "read") {
    if (s.paper !== i) {
      const { drafts = {}, ...prior } = s;
      const saved = { ...drafts, [s.paper]: prior };
      const other =
        compatible(saved[i] || {}) && saved[i].paper === i
          ? saved[i]
          : { ...structuredClone(initial), paper: i };
      s = restore({ ...other, drafts: saved });
    }
    jump("margins");
  }
  if (cmd === "attach") {
    if (!annotated()) return message("Attach a question to each sentence.");
    jump("evidence");
  }
  if (cmd === "match") {
    invalidate();
    if (!s.links[0] || !s.links[1])
      return message("Both sentences need a link. Choose records A and B.");
    if (s.links[0] === s.links[1])
      return message(
        "Repeated record. Use each record once. The earlier author response is locked.",
      );
    if (!matched())
      return message(
        "The observation needs a count. The inference needs a missing measure. Reverse the connections.",
      );
    if (s.challenge !== disputes[s.paper].correct[0])
      return message(
        "Challenge the measurement. Choose the objection that explains which information is missing.",
      );
    s.confirmed = signature();
    jump("revision");
  }
  if (cmd === "finish") {
    invalidate(false);
    if (!eligible()) return jump("evidence");
    const correct = disputes[s.paper].correct;
    if (s.choice !== correct[1])
      return message(
        "Check the scope. Choose a claim about the observed people and the recorded measure only.",
      );
    if (s.reason !== correct[2])
      return message(
        "The reason must distinguish what was counted from what was never measured.",
      );
    s.edited = true;
    s.final = signature();
    show();
  }
  if (cmd === "edit") {
    invalidate(false);
    show();
  }
  if (cmd === "export" && complete())
    download(
      "Margin Colloquium",
      "Fictional workshop · " +
        [...main.querySelectorAll("h1, article, section")]
          .map((node) => node.innerText)
          .join("\n\n"),
    );
}

boot();
