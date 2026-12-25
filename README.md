# Kateryna Ipek, profile page

My profile page: one static page, no framework, no cookies, nothing loaded from other sites.

`index.html` is generated. To add or change a project, edit one record in `projects.json` and run:

```bash
python3 build.py          # writes index.html (Python 3.12 or newer, no packages)
python3 build.py --check  # fails if index.html is out of date
```

Every number is copied from the repository its card links to. The text around the projects is in `src/template.html`,
the design in `src/style.css`, the 3D toys in `js/scenes.js`. After changing a toy, `node tools/posters.mjs` redraws
the still pictures shown to visitors who switched motion off or whose device cannot draw 3D.

Three.js is under the MIT License (`vendor/three-LICENSE.txt`). Fonts: Fraunces and Host Grotesk, both under the
SIL Open Font License (texts in `fonts/`).
