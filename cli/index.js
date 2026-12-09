#!/usr/bin/env node
"use strict";

/*
 * lairdscabar - an interactive terminal portfolio.
 *
 * Zero dependencies on purpose: `npx lairdscabar` should start the moment
 * npm has the tarball, not after it resolves a tree of colour libraries.
 * Everything below is plain Node plus ANSI escape codes.
 */

const { spawn } = require("child_process");
const D = require("./data.js");

/* ------------------------------------------------------------------ *
 * Terminal capabilities
 * ------------------------------------------------------------------ */

const argv = process.argv.slice(2);
const has = (...flags) => flags.some((f) => argv.includes(f));

const isTTY = Boolean(process.stdout.isTTY && process.stdin.isTTY);
const useColor =
  !has("--no-color") &&
  !process.env.NO_COLOR &&
  (process.env.FORCE_COLOR ? true : Boolean(process.stdout.isTTY));

const E = "\x1b[";
const sgr = (code) => (useColor ? E + code + "m" : "");

const RESET = sgr("0");
const BOLD = sgr("1");
const DIM = sgr("2");
const REV = sgr("7");
const UL = sgr("4");
const ACCENT = sgr("38;5;75");
const MUTED = sgr("38;5;245");
const FAINT = sgr("38;5;240");

const paint = (s, ...codes) => (useColor ? codes.join("") + s + RESET : s);

// Measure what the user actually sees, not the escape codes.
const ANSI_RE = /\x1b\[[0-9;]*m/g;
const width = (s) => s.replace(ANSI_RE, "").length;

const cols = () => Math.max(40, Math.min(process.stdout.columns || 80, 110));
const rows = () => Math.max(12, process.stdout.rows || 24);

/* ------------------------------------------------------------------ *
 * Text helpers
 * ------------------------------------------------------------------ */

function wrap(text, max) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    if (!line.length) line = w;
    else if (line.length + 1 + w.length <= max) line += " " + w;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line.length) lines.push(line);
  return lines.length ? lines : [""];
}

function rule(n, char) {
  return paint((char || "─").repeat(Math.max(0, n)), FAINT);
}

// Cut to a visible length, ignoring escape codes. Used so nothing can ever
// spill past the frame on a narrow terminal.
function clip(s, n) {
  if (width(s) <= n) return s;
  let out = "";
  let seen = 0;
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) === 27) {
      // Copy the whole escape sequence through without counting it.
      let j = i;
      while (j < s.length && !/[a-zA-Z]/.test(s[j])) j++;
      out += s.slice(i, j + 1);
      i = j;
      continue;
    }
    if (seen >= n - 1) break;
    out += s[i];
    seen++;
  }
  return out + (useColor ? RESET : "") + "\u2026";
}

function pad(s, n) {
  const gap = n - width(s);
  return gap > 0 ? s + " ".repeat(gap) : s;
}

/* ------------------------------------------------------------------ *
 * Opening links
 * ------------------------------------------------------------------ */

function openURL(url) {
  if (!url) return;
  let cmd, args;
  if (process.platform === "win32") {
    // The empty "" is the window title start() expects before the URL.
    cmd = "cmd";
    args = ["/c", "start", "", url];
  } else if (process.platform === "darwin") {
    cmd = "open";
    args = [url];
  } else {
    cmd = "xdg-open";
    args = [url];
  }
  try {
    const child = spawn(cmd, args, { detached: true, stdio: "ignore" });
    child.on("error", () => {});
    child.unref();
  } catch (_) {
    /* a terminal with no browser is not an error worth crashing over */
  }
}

/* ------------------------------------------------------------------ *
 * Content
 * ------------------------------------------------------------------ */

const TABS = ["About", "Experience", "Projects", "Skills", "Contact"];

function header(w) {
  const inner = w - 2;
  const spaced = D.name.toUpperCase().split("").join(" ");
  const out = [];
  out.push(paint("╭" + "─".repeat(inner) + "╮", FAINT));
  const room = inner - 2;
  out.push(
    paint("│", FAINT) + " " + pad(clip(paint(spaced, BOLD), room), inner - 1) + paint("│", FAINT)
  );
  out.push(
    paint("│", FAINT) + " " + pad(clip(paint(D.tagline, MUTED), room), inner - 1) + paint("│", FAINT)
  );
  out.push(paint("╰" + "─".repeat(inner) + "╯", FAINT));
  return out;
}

function tabBar(active, w) {
  let line = "";
  TABS.forEach((t, i) => {
    const label = " " + (i + 1) + " " + t + " ";
    line += i === active ? paint(label, REV, BOLD) : paint(label, MUTED);
    if (i < TABS.length - 1) line += paint("·", FAINT);
  });

  if (width(line) > w) {
    // Not enough room for every name, so show just the current one.
    line =
      paint("‹ ", FAINT) +
      paint(" " + TABS[active] + " ", REV, BOLD) +
      paint(" ›", FAINT) +
      paint("  " + (active + 1) + "/" + TABS.length, FAINT);
  }
  return [clip(line, w), rule(w)];
}

function viewAbout(w) {
  const out = [];
  for (const l of D.about) {
    if (!l) out.push("");
    else out.push(...wrap(l, w));
  }
  out.push("");
  out.push(paint("EDUCATION", BOLD));
  out.push(paint(D.education.degree, ACCENT));
  out.push(paint(D.education.detail + " · " + D.education.school, MUTED));
  out.push(paint(D.education.grad, MUTED));
  out.push("");
  out.push(paint(D.seeking, ACCENT));
  out.push("");
  out.push(paint("CERTIFICATIONS", BOLD));
  for (const [short, long] of D.certs) {
    out.push(paint(short, ACCENT) + paint("  " + long, MUTED));
  }
  return out;
}

function viewExperience(w) {
  const out = [];
  D.experience.forEach((e, i) => {
    if (i) out.push("");
    out.push(paint(e.when, FAINT) + paint("   " + e.tag.toUpperCase(), FAINT));
    out.push(paint(e.role, BOLD));
    out.push(paint(e.org, ACCENT));
    for (const l of wrap(e.blurb, w)) out.push(paint(l, MUTED));
  });
  return out;
}

function viewProjectList(w, sel) {
  const out = [];
  out.push(paint("Pick one for the full story.", MUTED));
  out.push("");
  // Only show the category column if every row has room for it, otherwise
  // half the list gets one and it looks broken.
  const longest = Math.max(...D.projects.map((p) => p.title.length + p.kind.length));
  const showKind = longest + 4 <= w;

  D.projects.forEach((p, i) => {
    const on = i === sel;
    const marker = on ? paint("▸ ", ACCENT) : "  ";
    const title = on ? paint(p.title, BOLD, ACCENT) : p.title;
    const left = marker + clip(title, w - 2);
    if (!showKind) {
      out.push(left);
      return;
    }
    const kind = paint(p.kind, FAINT);
    const gap = w - width(left) - width(kind);
    out.push(left + " ".repeat(Math.max(1, gap)) + kind);
  });
  out.push("");
  out.push(rule(w));
  const p = D.projects[sel];
  for (const l of wrap(p.blurb, w)) out.push(paint(l, MUTED));
  return out;
}

function viewProject(w, sel) {
  const p = D.projects[sel];
  const out = [];
  out.push(paint(p.kind.toUpperCase(), FAINT));
  out.push(paint(p.title, BOLD));
  out.push("");
  for (const l of wrap(p.blurb, w)) out.push(paint(l, MUTED));
  out.push("");
  for (const l of p.detail) {
    for (const wl of wrap(l, w - 2)) out.push("  " + paint(wl, MUTED));
  }
  out.push("");
  out.push(rule(w));
  out.push(paint("Tools", FAINT) + "  " + p.tools.join(paint(" · ", FAINT)));
  out.push(paint("Page", FAINT) + "   " + paint(D.site + p.path, ACCENT, UL));
  return out;
}

function viewSkills(w) {
  const out = [];
  D.skills.forEach(([group, items], i) => {
    if (i) out.push("");
    out.push(paint(group.toUpperCase(), BOLD));
    for (const l of wrap(items.join("  ·  "), w)) out.push(paint(l, MUTED));
  });
  out.push("");
  out.push(rule(w));
  out.push(paint("Certified SolidWorks Professional and Associate.", MUTED));
  return out;
}

function viewContact(w, sel) {
  const out = [];
  out.push(paint("Enter or o opens the highlighted one.", MUTED));
  out.push("");
  D.contact.forEach(([label, shown], i) => {
    const on = i === sel;
    const marker = on ? paint("▸ ", ACCENT) : "  ";
    const name = pad(paint(label, on ? BOLD : MUTED), 10);
    const val = on ? paint(shown, ACCENT, UL) : paint(shown, MUTED);
    out.push(marker + name + val);
  });
  return out;
}

/* ------------------------------------------------------------------ *
 * State and rendering
 * ------------------------------------------------------------------ */

const state = { tab: 0, project: 0, contact: 0, detail: false, scroll: 0 };

function body(w) {
  switch (state.tab) {
    case 0:
      return viewAbout(w);
    case 1:
      return viewExperience(w);
    case 2:
      return state.detail ? viewProject(w, state.project) : viewProjectList(w, state.project);
    case 3:
      return viewSkills(w);
    case 4:
      return viewContact(w, state.contact);
    default:
      return [];
  }
}

function hints(w) {
  const parts = [];
  if (state.detail) parts.push("esc back");
  else parts.push("←/→ tabs");
  if (state.tab === 2 && !state.detail) parts.push("↑/↓ pick", "enter open");
  else if (state.tab === 4) parts.push("↑/↓ pick", "enter visit");
  else parts.push("↑/↓ scroll");
  parts.push("o browser", "q quit");

  // Drop the middle hints before the essential ones when space runs out.
  const build = (list) => paint(list.join(paint("   ", FAINT)), FAINT);
  let line = build(parts);
  while (width(line) > w && parts.length > 2) {
    parts.splice(parts.length - 2, 1);
    line = build(parts);
  }
  return clip(line, w);
}

function render() {
  if (!isTTY) return;
  const w = cols();
  const h = rows();
  const inner = w - 4;

  const top = [...header(w), "", ...tabBar(state.tab, w)];
  const foot = [rule(w), hints(w)];
  const room = Math.max(3, h - top.length - foot.length - 1);

  const lines = body(inner);

  // When the content overflows, give the scroll marker its own line rather
  // than letting it sit on top of a line the reader has not seen yet.
  const scrollable = lines.length > room;
  const view = scrollable ? room - 1 : room;
  const maxScroll = Math.max(0, lines.length - view);
  if (state.scroll > maxScroll) state.scroll = maxScroll;
  const slice = lines.slice(state.scroll, state.scroll + view);

  const out = [];
  out.push(...top);
  for (let i = 0; i < view; i++) {
    out.push(slice[i] === undefined ? "" : "  " + clip(slice[i], w - 2));
  }
  if (scrollable) {
    const atTop = state.scroll === 0;
    const atEnd = state.scroll >= maxScroll;
    const pos = atEnd ? "end" : atTop ? "more below" : "more";
    const arrows = (atTop ? " " : "\u2191") + (atEnd ? " " : "\u2193");
    out.push("  " + paint(arrows + "  " + pos, FAINT));
  }
  out.push(...foot);

  // One write, cleared line by line, so the screen never flickers.
  process.stdout.write(E + "H" + out.map((l) => l + E + "K").join("\n") + E + "J");
}

/* ------------------------------------------------------------------ *
 * Input
 * ------------------------------------------------------------------ */

function setTab(i) {
  state.tab = (i + TABS.length) % TABS.length;
  state.detail = false;
  state.scroll = 0;
}

function currentURL() {
  if (state.tab === 2) return D.site + D.projects[state.project].path;
  if (state.tab === 4) return D.contact[state.contact][2];
  if (state.tab === 1) return D.experience[0].url;
  return D.site;
}

function onKey(key) {
  switch (key) {
    case "\x03": // ctrl-c
    case "q":
      return quit();

    case "\x1b": // esc
    case "\x7f": // backspace
      if (state.detail) {
        state.detail = false;
        state.scroll = 0;
      } else return;
      break;

    case "\x1b[C": // right
    case "l":
    case "\t":
      setTab(state.tab + 1);
      break;

    case "\x1b[D": // left
    case "h":
    case "\x1b[Z": // shift-tab
      setTab(state.tab - 1);
      break;

    case "\x1b[B": // down
    case "j":
      if (state.tab === 2 && !state.detail) {
        state.project = (state.project + 1) % D.projects.length;
        state.scroll = 0;
      } else if (state.tab === 4) {
        state.contact = (state.contact + 1) % D.contact.length;
      } else state.scroll += 1;
      break;

    case "\x1b[A": // up
    case "k":
      if (state.tab === 2 && !state.detail) {
        state.project = (state.project - 1 + D.projects.length) % D.projects.length;
        state.scroll = 0;
      } else if (state.tab === 4) {
        state.contact = (state.contact - 1 + D.contact.length) % D.contact.length;
      } else state.scroll = Math.max(0, state.scroll - 1);
      break;

    case "\r":
    case "\n":
      if (state.tab === 2 && !state.detail) {
        state.detail = true;
        state.scroll = 0;
      } else if (state.tab === 4) openURL(D.contact[state.contact][2]);
      else if (state.detail) openURL(currentURL());
      break;

    case "o":
      openURL(currentURL());
      break;

    case "g":
      state.scroll = 0;
      break;
    case "G":
      state.scroll = 1e9;
      break;

    default:
      if (/^[1-5]$/.test(key)) setTab(Number(key) - 1);
      else return;
  }
  render();
}

/* ------------------------------------------------------------------ *
 * Lifecycle
 * ------------------------------------------------------------------ */

let exiting = false;

function quit(code) {
  if (exiting) return;
  exiting = true;
  if (isTTY) {
    try {
      process.stdin.setRawMode(false);
    } catch (_) {}
    process.stdout.write(E + "?25h" + E + "?1049l");
    process.stdin.pause();
  }
  process.stdout.write(
    paint("  " + D.site, MUTED) + "   " + paint("thanks for stopping by", FAINT) + "\n"
  );
  process.exit(code || 0);
}

/* A terminal that can't be driven (a pipe, a CI log, `| less`) still gets
 * the whole portfolio, just printed straight through. */
function printStatic() {
  const w = Math.min((process.stdout.columns || 80) - 2, 88);
  const say = (s) => process.stdout.write(s + "\n");

  say("");
  say(paint(D.name.toUpperCase().split("").join(" "), BOLD));
  say(paint(D.tagline, MUTED));
  say("");

  say(paint("ABOUT", BOLD));
  for (const l of D.about) say(l ? paint(wrap(l, w).join("\n"), MUTED) : "");
  say("");

  say(paint("EDUCATION", BOLD));
  say(D.education.degree);
  say(paint(D.education.detail + " · " + D.education.school, MUTED));
  say(paint(D.education.grad, MUTED));
  say("");
  say(paint(D.seeking, ACCENT));
  say("");

  say(paint("EXPERIENCE", BOLD));
  for (const e of D.experience) {
    say(paint(e.when, FAINT) + "  " + paint(e.role, BOLD) + paint(" · " + e.org, MUTED));
    for (const l of wrap(e.blurb, w - 2)) say("  " + paint(l, MUTED));
    say("");
  }

  say(paint("PROJECTS", BOLD));
  for (const p of D.projects) {
    say(paint(p.title, BOLD) + paint("  " + p.kind, FAINT));
    for (const l of wrap(p.blurb, w - 2)) say("  " + paint(l, MUTED));
    say("  " + paint(D.site + p.path, ACCENT));
    say("");
  }

  say(paint("SKILLS", BOLD));
  for (const [group, items] of D.skills) {
    say(paint(pad(group, 14), FAINT) + paint(items.join(" · "), MUTED));
  }
  say("");

  say(paint("CONTACT", BOLD));
  for (const [label, shown] of D.contact) {
    say(paint(pad(label, 11), FAINT) + paint(shown, ACCENT));
  }
  say("");
  say(paint("Run this in an interactive terminal for the full TUI.", FAINT));
  say("");
}

function main() {
  if (has("-h", "--help")) {
    process.stdout.write(
      [
        "",
        "  " + paint("lairdscabar", BOLD) + paint("  an interactive terminal portfolio", MUTED),
        "",
        "  Usage:  npx lairdscabar [options]",
        "",
        "  Options:",
        "    --plain      print everything without the interactive UI",
        "    --no-color   disable colour output",
        "    -h, --help   show this",
        "",
        "  In the TUI:  1-5 or arrows to move, enter to open, o for browser, q to quit.",
        "",
      ].join("\n") + "\n"
    );
    return;
  }

  if (has("--plain") || !isTTY) {
    printStatic();
    return;
  }

  process.stdout.write(E + "?1049h" + E + "?25l");
  process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", onKey);
  process.stdout.on("resize", render);
  process.on("SIGINT", () => quit());
  process.on("SIGTERM", () => quit());
  process.on("uncaughtException", (err) => {
    if (isTTY) {
      try {
        process.stdin.setRawMode(false);
      } catch (_) {}
      process.stdout.write(E + "?25h" + E + "?1049l");
    }
    console.error(err && err.stack ? err.stack : err);
    process.exit(1);
  });

  render();
}

main();
