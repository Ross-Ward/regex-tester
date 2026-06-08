/* FOUNDRY-BUILT · Regex Tester — Foundry Tools (web surface).
   Native RegExp. Live match highlighting, capture groups, named groups, replace preview. */
(function () {
  "use strict";
  const { el } = RW;
  const app = document.getElementById("app");
  const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

  const FLAGS = [["g", "global"], ["i", "ignore case"], ["m", "multiline"], ["s", "dotall"], ["u", "unicode"], ["y", "sticky"]];

  function render() {
    app.replaceChildren(el("div.rw-card", null,
      el("div.rw-field", null, el("label.rw-label", null, "Pattern"),
        el("div.rw-row", null,
          el("span", { style: { fontFamily: "var(--rw-mono)", color: "var(--rw-muted)" } }, "/"),
          el("input", { id: "pat", type: "text", spellcheck: "false", value: "(\\w+)@(\\w+)\\.(\\w+)", style: { fontFamily: "var(--rw-mono)" }, oninput: run }),
          el("span", { style: { fontFamily: "var(--rw-mono)", color: "var(--rw-muted)" } }, "/"))),
      el("div.rw-row", { style: { flexWrap: "wrap", marginBottom: ".4rem" } },
        ...FLAGS.map(([f, t]) => el("label", { title: t, style: { display: "flex", gap: ".3rem", alignItems: "center", fontFamily: "var(--rw-mono)", fontSize: ".9rem" } },
          el("input", { id: "f-" + f, type: "checkbox", checked: f === "g" ? "" : null, onchange: run }), f))),
      el("div.rw-field", null, el("label.rw-label", null, "Test string"),
        el("textarea", { id: "txt", spellcheck: "false", oninput: run }, "Contact us at hello@foundry.dev or sales@ross.io for details.")),
      el("div.rw-field", null, el("label.rw-label", null, "Replace with (optional, $1 $2 …)"),
        el("input", { id: "rep", type: "text", spellcheck: "false", placeholder: "$1 [$2.$3]", oninput: run }))),
      el("div.rw-card", { id: "out" }));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
    document.getElementById("txt").value = "Contact us at hello@foundry.dev or sales@ross.io for details.";
    run();
  }

  function flags() { return FLAGS.map(([f]) => document.getElementById("f-" + f).checked ? f : "").join(""); }

  function run() {
    const pat = document.getElementById("pat").value;
    const txt = document.getElementById("txt").value;
    const rep = document.getElementById("rep").value;
    const out = document.getElementById("out");
    if (!pat) { out.replaceChildren(el("p.rw-note", null, "Enter a pattern.")); return; }
    let re;
    try { re = new RegExp(pat, flags()); }
    catch (e) { out.innerHTML = `<p class="rw-err">Invalid regex: ${esc(e.message)}</p>`; return; }

    const g = re.global || re.sticky;
    const matches = [];
    if (g) { let m; const safe = new RegExp(pat, flags().includes("g") ? flags() : flags() + "g"); while ((m = safe.exec(txt)) !== null) { matches.push(m); if (m.index === safe.lastIndex) safe.lastIndex++; } }
    else { const m = re.exec(txt); if (m) matches.push(m); }

    // highlight
    let html = "", last = 0;
    matches.forEach(m => {
      html += esc(txt.slice(last, m.index));
      html += `<mark style="background:color-mix(in srgb,var(--rw-accent) 55%,transparent);border-radius:3px;padding:0 1px">${esc(m[0])}</mark>`;
      last = m.index + m[0].length;
    });
    html += esc(txt.slice(last));

    const groupsInfo = matches.slice(0, 20).map((m, i) => {
      const caps = m.slice(1).map((c, gi) => `$${gi + 1}=${c === undefined ? "∅" : JSON.stringify(c)}`).join("  ");
      const named = m.groups ? "  " + Object.entries(m.groups).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join("  ") : "";
      return `#${i + 1} @${m.index}: ${JSON.stringify(m[0])}${caps ? "  →  " + caps : ""}${named}`;
    }).join("\n");

    out.replaceChildren(
      el("p", { style: { marginTop: 0 } }, matches.length
        ? el("span.rw-ok", null, `✓ ${matches.length} match${matches.length === 1 ? "" : "es"}`)
        : el("span.rw-warn", null, "No matches")),
      el("div", { class: "rw-out", style: { padding: ".7rem", border: "1px solid var(--rw-line)", borderRadius: "9px", background: "var(--rw-paper)" } }),
      groupsInfo ? el("pre.rw-out", { style: { marginTop: ".7rem", fontSize: ".82rem" } }, groupsInfo) : "",
      rep ? el("div", { style: { marginTop: ".7rem" } }, el("label.rw-label", null, "Replace result"),
        el("div.rw-out", { style: { padding: ".7rem", border: "1px solid var(--rw-line)", borderRadius: "9px", whiteSpace: "pre-wrap" } }, safeReplace(txt, re, rep))) : "");
    out.querySelector(".rw-out").innerHTML = html || "<span class='rw-note'>(empty)</span>";
  }

  function safeReplace(txt, re, rep) { try { return txt.replace(re, rep); } catch { return "(invalid replacement)"; } }

  render();
})();
