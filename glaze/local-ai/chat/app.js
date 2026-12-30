// The chat window. Everything a model wrote goes on the page as text, never as HTML.
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter((k) => k));
  return n;
};
const api = async (path, data) => {
  const r = await fetch(path, { method: data ? "POST" : "GET", headers: { "x-glazed": "1" }, body: data && JSON.stringify(data) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error);
  return j;
};

let state = { chats: [], kinds: {}, clients: [], rules: [], books: [] };
let chat = null; // the open chat, or null for a new one
let working = null; // { chat, status, text } while an answer is coming
let files = [];
const edits = new Map(); // drafts being edited, by file name: a redraw must not eat them
const here = () => working && (working.chat ? working.chat === chat : working.id === chat?.id);

/* Text from a model, made into paragraphs, lists, bold and code. */
function rich(text) {
  const out = document.createDocumentFragment();
  const inline = (s) =>
    s.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/).filter(Boolean).map((part) =>
      /^\*\*.+\*\*$/.test(part) ? el("strong", { textContent: part.slice(2, -2) }) : /^`.+`$/.test(part) ? el("code", { textContent: part.slice(1, -1) }) : part);
  text.split("```").forEach((block, i) => {
    if (i % 2) return out.append(el("pre", { textContent: block.replace(/^[\w-]*\n/, "").replace(/\n$/, "") }));
    for (const para of block.split(/\n{2,}/)) {
      let list = null, p = null;
      for (const line of para.split("\n")) {
        const li = line.match(/^\s*([-*•]|\d+\.)\s+(.*)$/);
        if (li) {
          const tag = /\d/.test(li[1]) ? "ol" : "ul";
          if (list?.localName !== tag) out.append((list = el(tag)));
          list.append(el("li", {}, ...inline(li[2])));
          p = null;
        } else if (line.trim()) {
          const bits = inline(line.replace(/^#{1,6}\s+(.*)$/, "**$1**"));
          if (p) p.append(el("br"), ...bits);
          else out.append((p = el("p", {}, ...bits)));
          list = null;
        }
      }
    }
  });
  return out;
}
/* A draft is shown exactly as it will be pasted, with the blanks marked. */
function piece(text, code) {
  const n = el("div", { className: `piece${code ? " code" : ""}` });
  // Any bracketed words are a blank, except a link's. Code is full of real brackets.
  for (const part of code ? [text] : text.split(/(\[[^\]\n]{3,}\](?!\())/)) n.append(/^\[[^\]\n]{3,}\]$/.test(part) ? el("mark", { textContent: part }) : part);
  return n;
}

function toast(text, label, action) {
  if (lost.on) return;
  const t = $("toast");
  t.replaceChildren(text);
  if (action) t.append(el("button", { textContent: label, onclick: () => { t.className = ""; action().catch(fail); } }));
  t.className = "up";
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (t.className = ""), action ? 8000 : 3500);
}
const gone = (e) => /failed to fetch|network error|load failed/i.test(e.message);
const fail = (e) => (gone(e) ? lost() : toast(e.message));
/** The kit has stopped. Say so and keep saying it, with everything typed here left
 *  alone, until it answers again: the desktop icon starts it and this window picks up. */
function lost() {
  if (lost.on) return;
  lost.on = true;
  clearTimeout(toast.t);
  $("toast").replaceChildren("The writer has stopped. Click the Glazed Web icon on your desktop to start it. Nothing you typed here is lost.");
  $("toast").className = "up";
  const again = setInterval(async () => {
    try {
      await api("/api/here", {});
      clearInterval(again);
      lost.on = false;
      toast("It is running again.");
      refresh().catch(fail);
    } catch {}
  }, 2000);
}

/* ── The list of chats ── */
function dayName(iso) {
  const days = Math.round((new Date(new Date().toDateString()) - new Date(new Date(iso).toDateString())) / 864e5);
  return days <= 0 ? "Today" : days === 1 ? "Yesterday" : days < 7 ? "This week" : "Older";
}
let shown = [];
function drawChats(list = shown) {
  shown = list;
  const nav = $("chats");
  nav.replaceChildren();
  let day = "";
  for (const c of list) {
    const d = dayName(c.updated);
    if (d !== day) nav.append(el("h2", { textContent: (day = d) }));
    nav.append(
      el("div", { className: `chat${chat?.id === c.id ? " on" : ""}` },
        el("button", { className: `open${c.ask ? " ask" : ""}`, textContent: c.title, title: c.title, onclick: () => openChat(c.id) }),
        el("button", { className: "del", textContent: "Remove", ariaLabel: `Remove ${c.title}`, onclick: () => remove(c.id).catch(fail) })));
  }
  if (!list.length) nav.append(el("p", { className: "none", textContent: $("find").value ? "Nothing matches that." : "Your chats will be listed here." }));
}
async function refresh() {
  state = await api("/api/state");
  $("asof").textContent = `Our rules as of ${/^\d/.test(state.asOf) ? new Date(`${state.asOf}T12:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : state.asOf}`;
  $("rules-open").textContent = `Rules you taught it${state.rules.length ? ` (${state.rules.length})` : ""}`;
  $("books-open").textContent = `Books${state.books.length ? ` (${state.books.length})` : ""}`;
  if (state.busy && !working) follow(state.busy);
  drawChats($("find").value ? await api(`/api/chats?find=${encodeURIComponent($("find").value)}`) : state.chats);
}
async function openChat(id) {
  try {
    // The one being written is already in this window, and further along than the file.
    chat = working?.chat && working.chat.id === id ? working.chat : await api(`/api/chat?id=${id}`);
    document.body.classList.remove("side");
    draw(true);
    $("text").focus();
  } catch (e) { fail(e); }
}
function fresh(mode) {
  chat = mode === "ask" ? { id: null, mode, title: "", messages: [] } : null;
  document.body.classList.remove("side");
  draw(true);
  $("text").focus();
}
async function remove(id) {
  await api("/api/remove", { id });
  if (chat?.id === id) fresh();
  await refresh();
  toast("Chat removed.", "Bring it back", async () => { await api("/api/restore", { id }); await refresh(); });
}

/* ── The conversation ── */
const nearEnd = () => { const t = $("thread"); return t.scrollHeight - t.scrollTop - t.clientHeight < 80; };
function draw(toEnd) {
  const end = toEnd || nearEnd();
  const ask = chat?.mode === "ask";
  $("title").textContent = chat?.title || "";
  $("text").placeholder = ask ? "Ask anything" : "What do you need?";
  $("new").classList.toggle("here", !chat);
  $("ask").classList.toggle("here", ask && !chat.id);
  $("rename").hidden = !chat?.id;
  const messages = chat?.messages || [];
  const typing = document.activeElement?.closest?.(".paper") && document.activeElement.dataset.file;
  const caret = typing && [document.activeElement.selectionStart, document.activeElement.selectionEnd, document.activeElement.scrollTop];
  $("list").replaceChildren(...(messages.length ? messages.map((m, i) => drawMessage(m, i, i === messages.length - 1)) : [hello()]), ...(here() ? [drawWorking()] : []));
  const box = typing && [...document.querySelectorAll(".paper textarea")].find((t) => t.dataset.file === typing);
  if (box) {
    box.focus({ preventScroll: true });
    box.setSelectionRange(caret[0], caret[1]);
    box.scrollTop = caret[2];
  }
  drawChats();
  $("go").textContent = here() ? "Stop" : "Send";
  $("go").disabled = Boolean(working) && !here();
  if (end) $("thread").scrollTop = $("thread").scrollHeight;
}
function hello() {
  if (chat?.mode === "ask") return helloAsk();
  const tries = ["Write a short email asking a client for their photos", "What do we charge for a one-page site?", "Write the questions to ask a new bakery"];
  return el("div", { className: "hello" },
    el("h2", { textContent: "What do you need written?" }),
    el("p", { textContent: "Type it the way you would say it. Name the client if there is one, and put in any facts it should use. Then tell it what to change." }),
    el("div", { className: "tries" }, ...tries.map((t) => el("button", { textContent: t, onclick: () => { $("text").value = t; grow(); $("text").focus(); } }))));
}
function helloAsk() {
  const tries = ["How do I make creek water safe to drink?", "How do I hook up a generator to run the fridge?", "What does appendicitis feel like?"];
  const n = state.books.length;
  return el("div", { className: "hello" },
    el("h2", { textContent: "What do you want to know?" }),
    el("p", { textContent: n ? `It looks in the ${n === 1 ? "book" : `${n} books`} on this computer, then answers and shows you the pages. It works with the internet out. It can still be wrong, so open the page before you do anything that could hurt someone.` : "There are no books on this computer yet, so it answers from memory. It can be wrong, so check anything that could hurt someone." }),
    el("div", { className: "tries" }, ...tries.map((t) => el("button", { textContent: t, onclick: () => { $("text").value = t; grow(); $("text").focus(); } }))));
}
/* Emergency steps, exactly as they are in the kit. No model writes these. */
const steps = (list) => (list || []).map((f) => el("section", { className: "first" }, el("h2", { textContent: f.title }), rich(f.text), el("p", { className: "from", textContent: `From: ${f.source}` })));
function drawWorking() {
  return el("div", { id: "working" },
    ...steps(working.first),
    working.text && el("div", { className: "talk", textContent: working.text }),
    el("div", { className: "work" }, el("i"), el("span", { textContent: working.status })));
}
function drawMessage(m, i, last) {
  if (m.role === "you")
    return el("div", { className: "you" },
      ...(m.files || []).map((f) => el("span", { className: "pill", textContent: f.name })),
      m.text && el("div", { className: "said", textContent: m.text }),
      m.text && chat?.mode !== "ask" && el("button", { className: "plain", textContent: "Make this a rule", onclick: () => teach(m.text) }));
  if (m.role === "draft") return drawDraft(m, i, last);
  if (m.role === "ask")
    return el("div", { className: "talk" }, el("p", { textContent: m.text }),
      last && el("div", { className: "tries" }, ...m.choices.map((c) => el("button", { textContent: c.label, disabled: Boolean(working), onclick: () => send(c.go ? { card: c.go } : { client: c.client }) }))));
  if (m.role === "note") return el("div", { className: "talk note" }, m.partial && rich(m.partial), el("p", { textContent: m.text }));
  const heads = (t) => el("p", { className: "heads", textContent: t });
  // A Q&A page's first section is headed with the question again.
  // A scanned page was read by machine, so a number from it is checked against the page.
  const where = (s) => `${s.title}${s.head && s.head !== s.title ? `, ${s.head}` : ""}${s.page ? `, page ${s.page}` : ""}${s.scan ? " (scanned page: check its numbers)" : ""}`;
  if (m.looked)
    return el("div", { className: "talk" }, ...steps(m.first), rich(m.text),
      m.sources.length && el("div", { className: "pages" }, el("p", { textContent: "Open the page:" }),
        ...m.sources.map((s) => el("a", { href: s.link, target: "_blank", rel: "noreferrer", textContent: `[${s.n}] ${where(s)}` }, el("small", { textContent: s.book })))),
      !m.sources.length && m.text !== "Stopped." && !m.text.startsWith("Go by the steps above") && heads(m.noBooks ? "This is from its memory. There are no books on this computer yet." : "This is from its memory, not from a book here. Check it before you count on it."),
      !m.sources.length && m.near?.length && el("div", { className: "pages" }, el("p", { textContent: "The books have these close pages. Open one to check:" }),
        ...m.near.map((s) => el("a", { href: s.link, target: "_blank", rel: "noreferrer", textContent: where(s) }, el("small", { textContent: s.book })))),
      m.memory?.length && m.sources.length && heads(`These numbers are not on the pages it read: ${[...new Set(m.memory)].join(", ")}. Check them.`),
      m.dose && el("p", { className: "heads loud", textContent: `${Array.isArray(m.dose) ? `No book here gives this amount: ${m.dose.join(", ")}.` : "A dose in this answer did not come from a book."} Do not use it until you have checked the label, a pharmacist or a tested recipe.` }),
      m.phone?.length && el("p", { className: "heads loud", textContent: `No book here gives ${m.phone.length === 1 ? "this phone number" : "these phone numbers"}: ${m.phone.join(", ")}. ${m.phone.length === 1 ? "It may be made up. Find the real one" : "They may be made up. Find the real ones"} on a bill, a card or the thing itself before you call. In an emergency, call 911.` }),
      m.cut && heads("It ran out of room there. Ask it to go on."),
      m.dropped && heads("This chat is long, so it only went by the newest part. Start a new one for a new question."));
  return el("div", { className: "talk" }, rich(m.text),
    m.notGiven?.length && heads(`Not in your files, so check before you use it: ${[...new Set(m.notGiven.map((n) => n.shown))].join(", ")}`),
    m.cut && heads("It ran out of room there. Ask it to go on."),
    m.dropped && heads("This chat is long, so it only went by the newest part. Start a new chat for a new job."));
}
function pick(options, value, label, onpick, off) {
  const s = el("select", { ariaLabel: label, disabled: Boolean(off) }, ...options.map(([v, t]) => el("option", { value: v, textContent: t })));
  s.value = value;
  s.onchange = () => onpick(s.value);
  return s;
}
function drawDraft(m, i, last) {
  const off = !last || working;
  const text = m.yours || m.text;
  const card = el("article", { className: "paper" });
  const again = (kind, client) => send({ card: kind, client: client || null });
  const bad = (t) => el("p", { className: "bad", textContent: t });
  const items = (list) => el("ul", {}, ...list.map((x) => el("li", { textContent: x })));
  const found = el("div", { className: "found" });
  if (m.missing.length) found.append(bad("It needs this from you. Type it below and it will fill it in:"), items(m.missing.length > 7 ? [...m.missing.slice(0, 6), `and ${m.missing.length - 6} more, marked in the draft`] : m.missing));
  if (m.cut) found.append(bad("It ran out of room before the end. Ask for one section at a time."));
  if (!m.yours) {
    if (m.notGiven.length) found.append(bad("You did not give it these. Confirm each one, or tell it to take them out:"), items(m.notGiven.map((n) => `${n.shown} (${n.what})`)));
    if (m.claims?.length) found.append(bad("It says these, and nobody told it so. Check them, or tell it to take them out:"), items(m.claims.map((x) => x.sentence)));
    if (m.claims === null) found.append(bad("The check for made-up statements did not run on this one. Read every line."));
    else if (m.checked && !m.claims?.length && !m.notGiven.length) found.append(el("p", { className: "ok", textContent: "The fact checks came back clean. Give it a read before it goes out." }));
    if (m.tells === null) found.append(bad("The writing check did not run on this one."));
    const more = [...(m.toRead.length ? [`Names and small counts: ${m.toRead.join(", ")}`] : []), ...(m.tells || [])];
    if (more.length) found.append(el("details", {}, el("summary", { textContent: `${more.length} small thing${more.length > 1 ? "s" : ""} to glance at` }), items(more)));
  }
  card.append(
    el("div", { className: "bar" },
      pick(Object.entries(state.kinds), m.card, "Kind of piece", (v) => again(v, m.client), off), "for",
      pick([["", "no client on file"], ...state.clients.map((c) => [c.slug, c.title])], m.client || "", "Client", (v) => again(m.card, v), off),
      m.yours && el("b", { textContent: "Your version" })),
    piece(text, m.card === "code"),
    ...(found.childNodes.length ? [found] : []),
    el("div", { className: "acts" },
      el("button", { className: "main", textContent: "Copy", onclick: async () => {
        try { await navigator.clipboard.writeText(text); toast("Copied."); } catch { toast("The copy did not work. Select the words and press Ctrl+C."); }
      } }),
      el("button", { textContent: "Edit it myself", onclick: () => edit(card, m) })));
  if (edits.has(m.file)) edit(card, m, true);
  return card;
}
function edit(card, m, again) {
  if (!again) edits.set(m.file, m.yours || m.text);
  const box = el("textarea", { value: edits.get(m.file), ariaLabel: "Your version", oninput: () => edits.set(m.file, box.value) });
  box.dataset.file = m.file;
  card.querySelector(".piece").replaceWith(box);
  card.querySelector(".found")?.remove();
  box.style.height = `${Math.min(700, 60 + 28 * box.value.split("\n").reduce((n, l) => n + 1 + Math.floor(l.length / 75), 0))}px`;
  if (!again) box.focus();
  const id = chat.id;
  card.querySelector(".acts").replaceChildren(
    el("button", { className: "main", textContent: "Save my version", onclick: async () => {
      try {
        await api("/api/mine", { id, file: m.file, text: box.value });
        m.yours = box.value.trim();
        edits.delete(m.file);
        draw();
        toast("Saved. Claude can learn from what you changed.");
      } catch (e) { fail(e); }
    } }),
    el("button", { textContent: "Cancel", onclick: () => { edits.delete(m.file); draw(); } }));
}

/* ── Rules ── */
function openBox(title, ...kids) {
  $("box-title").textContent = title;
  $("box-body").replaceChildren(...kids.filter(Boolean));
  if (!$("box").open) $("box").showModal();
}
const closeBox = () => $("box").close();
const plainButton = (textContent, onclick, props = {}) => el("button", { type: "button", textContent, onclick, ...props });
function teach(text) {
  const rule = el("textarea", { id: "rule", rows: 3, value: text });
  const on = pick([["writing", "All writing"], ...Object.entries(state.kinds)], "writing", "Applies to", () => {});
  openBox("Make this a rule",
    el("p", { textContent: "Write it so it holds next time, for any client. It goes out with every matching job from now on." }),
    el("label", { htmlFor: "rule", textContent: "The rule" }), rule,
    el("label", { textContent: "Applies to" }), on,
    el("div", { className: "acts-right" }, plainButton("Cancel", closeBox), plainButton("Save rule", async () => {
      try { await api("/api/rule", { text: rule.value, on: on.value }); closeBox(); await refresh(); toast("Saved. It will follow that from now on."); } catch (e) { fail(e); closeBox(); }
    }, { className: "berry" })));
  rule.focus();
}
function showBooks() {
  openBox("Books on this computer",
    el("p", { textContent: state.books.length ? "They work with the internet out. Open one to read it yourself, or ask and it will find the page." : "None yet. Ask Claude to add some while you are online." }),
    // A book with no index used to be left out without a word.
    state.unread > 0 && el("p", { className: "heads", textContent: `${state.unread === 1 ? "One more book is" : `${state.unread} more books are`} on this computer but not ready to search. Ask Claude to index the books.` }),
    el("ul", {}, ...state.books.map((b) => el("li", {},
      el("span", {}, b.title, el("small", { textContent: `${b.what.replace(/\.$/, "")}.${b.date ? ` From ${new Date(`${b.date}T12:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" })}.` : ""}` })),
      b.link && el("a", { href: b.link, target: "_blank", rel: "noreferrer", textContent: "Open", ariaLabel: `Open ${b.title}` })))),
    el("div", { className: "acts-right" }, plainButton("Close", closeBox)));
}
function showRules() {
  openBox("Rules you taught it",
    el("p", { textContent: state.rules.length ? "These go out with every matching job, on top of the Glazed Web rules." : "None yet. Point at something you said in a chat and choose “Make this a rule”." }),
    el("ul", {}, ...state.rules.map((r) => el("li", {},
      el("span", {}, r.text, el("small", { textContent: r.on === "writing" ? "All writing" : state.kinds[r.on] || r.on })),
      plainButton("Remove", async () => { try { await api("/api/unrule", { line: r.line }); await refresh(); showRules(); } catch (e) { fail(e); closeBox(); } }, { className: "plain", ariaLabel: `Remove rule: ${r.text}` })))),
    el("div", { className: "acts-right" }, plainButton("Close", closeBox)));
}

/* ── Sending. `forced` is a choice made on a draft or a question, not a new message. ── */
async function send(forced = null) {
  if (working) return;
  const text = $("text").value.trim();
  const sending = files;
  if (!forced) {
    if (!text && !sending.length) return $("text").focus();
    chat = chat || { id: null, title: "", messages: [] };
    chat.messages.push({ role: "you", text, files: sending.map((f) => ({ name: f.name })) });
    $("text").value = "";
    files = [];
    drawFiles();
    grow();
  } else if (chat.messages.at(-1).role === "ask") chat.messages.pop();
  const c = chat;
  working = { chat: c, status: "Reading", text: "" };
  $("say").textContent = "Working on it";
  draw(true);
  let reached = false;
  try {
    const r = await fetch("/api/send", { method: "POST", headers: { "x-glazed": "1" }, body: JSON.stringify({ id: c.id, mode: c.mode, ...(forced ? { forced } : { text, files: sending }) }) });
    if (!r.ok) throw new Error((await r.json()).error);
    reached = true;
    const dec = new TextDecoder();
    const reader = r.body.getReader();
    for (let buf = ""; ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop();
      for (const l of lines) {
        const e = JSON.parse(l);
        if (e.chat) Object.assign(c, e.chat);
        if (e.status) working.status = e.status;
        if (e.first) working.first = e.first;
        if (e.text) working.text = e.text;
        if (e.done) c.messages.push(e.done);
        if (e.unsaved) toast("This chat could not be saved to disk. Copy anything you need from it.");
      }
      if (here()) {
        const end = nearEnd();
        $("working")?.replaceWith(drawWorking());
        $("title").textContent = c.title;
        if (end) $("thread").scrollTop = $("thread").scrollHeight;
      }
    }
  } catch (e) {
    // It never reached the kit: hand the message back, so nothing he typed is lost.
    if (!reached && !forced) {
      c.messages.pop();
      if (chat === c && !c.id && !c.mode) chat = null;
      if (!$("text").value) $("text").value = text;
      files = sending;
      drawFiles();
      grow();
    }
    fail(e);
  }
  working = null;
  $("say").textContent = "Done";
  // The kit's copy is the real one: another window may have added to this chat.
  if (reached && c.id) {
    const saved = await api(`/api/chat?id=${c.id}`).catch(() => null);
    if (saved && chat === c && saved.messages.length >= c.messages.length) chat = saved;
  }
  draw();
  refresh().catch(fail);
}
/** It is writing and this window did not ask: a reload, or a second window. Show it,
 *  with Stop, and pick up the answer when it lands. */
async function follow(id) {
  working = { id, status: "Still writing", text: "" };
  draw();
  try {
    do await new Promise((r) => setTimeout(r, 1000));
    while ((await api("/api/state")).busy === id);
    if (chat?.id === id) chat = await api(`/api/chat?id=${id}`);
  } catch (e) { fail(e); }
  working = null;
  draw();
  refresh().catch(fail);
}

/* ── The box you type in ── */
function grow() {
  const t = $("text");
  t.style.height = "auto";
  t.style.height = `${Math.min(240, t.scrollHeight)}px`;
}
function drawFiles() {
  $("attached").replaceChildren(...files.map((f, i) => el("button", { type: "button", className: "pill", textContent: `${f.name}  ×`, ariaLabel: `Take off ${f.name}`, onclick: () => { files = files.filter((_, j) => j !== i); drawFiles(); } })));
}
async function take(list) {
  for (const f of list) {
    if (files.length >= 6) return toast("Six files at a time.");
    if (/^image\/(png|jpeg|webp)$/.test(f.type)) {
      const image = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
      files = [...files, { name: f.name || "picture.png", image }];
    } else if (f.type.startsWith("text/") || /\.(txt|md|csv|json|html?|css|[jt]sx?|mjs|xml|svg|ya?ml)$/i.test(f.name)) files = [...files, { name: f.name, text: await f.text() }];
    else toast(`It cannot read ${f.name}. Open it, copy the words, and paste them here.`);
    drawFiles();
  }
}

$("form").onsubmit = (e) => { e.preventDefault(); if (here()) { working.status = "Stopping"; draw(); api("/api/stop", {}).catch(fail); } else send(); };
$("text").oninput = grow;
$("text").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } };
$("text").onpaste = (e) => { if (e.clipboardData.files.length) { e.preventDefault(); take([...e.clipboardData.files]).catch(fail); } };
$("attach").onclick = () => $("file").click();
$("file").onchange = () => { const list = [...$("file").files]; $("file").value = ""; take(list).catch(fail); };
document.ondragover = (e) => { e.preventDefault(); document.body.classList.add("drop"); };
document.ondragleave = (e) => { if (!e.relatedTarget) document.body.classList.remove("drop"); };
document.ondrop = (e) => { e.preventDefault(); document.body.classList.remove("drop"); take([...e.dataTransfer.files]).catch(fail); };
$("new").onclick = () => fresh();
$("ask").onclick = () => fresh("ask");
$("books-open").onclick = showBooks;
$("menu").onclick = (e) => { e.stopPropagation(); document.body.classList.toggle("side"); };
document.querySelector("main").onclick = () => document.body.classList.remove("side");
document.onkeydown = (e) => { if (e.key === "Escape") document.body.classList.remove("side"); };
$("rules-open").onclick = showRules;
$("rename").onclick = () => {
  const c = chat;
  const t = el("input", { id: "new-title", value: c.title, maxLength: 80 });
  const save = async () => {
    try { await api("/api/rename", { id: c.id, title: t.value }); c.title = t.value.trim() || c.title; closeBox(); await refresh(); draw(); } catch (e) { fail(e); closeBox(); }
  };
  t.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); save(); } };
  openBox("Rename this chat", el("label", { htmlFor: "new-title", textContent: "Name" }), t,
    el("div", { className: "acts-right" }, plainButton("Cancel", closeBox), plainButton("Save", save, { className: "berry" })));
  t.select();
};
let finding;
$("find").oninput = () => { clearTimeout(finding); finding = setTimeout(() => refresh().catch(fail), 150); };
setInterval(() => api("/api/here", {}).catch(fail), 60000);

await refresh().catch(fail);
if (state.busy) await openChat(state.busy);
else draw(true);
$("text").focus();
