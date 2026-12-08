# -*- coding: utf-8 -*-
"""Stamp every resume link with the PDF's own content hash.

GitHub Pages serves the file with Cache-Control: max-age=600, and browsers
hang onto an already-open PDF well past that. Tagging the URL with a hash of
the file's bytes means a new resume is a new URL, so nobody can be served a
stale one. Re-run this after replacing the PDF.
"""
import hashlib
import io
import os
import re

base = r"C:\Users\laird\OneDrive\Desktop\Current Website"
pdf = os.path.join(base, "assets", "Laird-Scabar-Resume.pdf")

stamp = hashlib.sha256(io.open(pdf, "rb").read()).hexdigest()[:8]
print("resume content hash: %s" % stamp)

# Matches the filename with or without an existing ?v=... stamp.
link = re.compile(r"Laird-Scabar-Resume\.pdf(\?v=[0-9a-f]+)?")

targets = [
    "about.html",
    "index.html",
    "project-arm.html",
    "project-balancebot.html",
    "project-claw.html",
    "project-collar.html",
    "project-maglev.html",
    "project-mua.html",
    "project-scraper.html",
    "project-submarine.html",
    "project-wedoo.html",
    os.path.join("cli", "data.js"),
    os.path.join("v2", "index.html"),
]

total = 0
for name in targets:
    p = os.path.join(base, name)
    s = io.open(p, encoding="utf-8").read()
    s, n = link.subn("Laird-Scabar-Resume.pdf?v=" + stamp, s)
    assert n, name + ": no resume link found"
    io.open(p, "w", encoding="utf-8", newline="").write(s)
    total += n
    print("%-28s %d link(s)" % (name, n))

print("total: %d" % total)
