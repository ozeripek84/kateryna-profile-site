"""Builds index.html from projects.json. Run: python3 build.py   (--check: fail if index.html is out of date)"""
import json
import sys
from html import escape
from pathlib import Path
from string import Template

ROOT = Path(__file__).parent


def project(p, i):
    return f"""  <article class="band band--{i + 1}">
    <div class="container">
      <div class="band__text">
        <h3>{escape(p["name"])}</h3>
        <p class="lead">{escape(p["problem"])}</p>
        <p class="result"><strong>{escape(p["result"])}</strong> {escape(p["means"])}</p>
        <p class="note">{escape(p["note"])}</p>
        <p class="note">Made with {escape(", ".join(p["tools"]))}.</p>
        <a class="btn btn--primary" href="{escape(p["url"])}">See the code<span class="sr">: {escape(p["name"])}</span></a>
      </div>
      <div class="scene" data-scene="{p["scene"]}" role="img" aria-label="{escape(p["scene_text"])}"><img src="posters/{p["scene"]}.webp" alt="" width="1200" height="800" loading="lazy"></div>
    </div>
  </article>"""


def build():
    projects = json.loads((ROOT / "projects.json").read_text())
    return Template((ROOT / "src/template.html").read_text()).substitute(
        css=(ROOT / "src/style.css").read_text(),
        projects="\n".join(project(p, i) for i, p in enumerate(projects)),
    )


if __name__ == "__main__":
    out = ROOT / "index.html"
    if "--check" in sys.argv:
        sys.exit(0 if out.exists() and out.read_text() == build() else "index.html is out of date: run python3 build.py")
    out.write_text(build())
