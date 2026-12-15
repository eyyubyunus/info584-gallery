"""Build the class gallery page (index.html) from dashboards/<slug>/info.json."""
import html
import json
from datetime import date
from pathlib import Path

ROOT = Path(__file__).parent
cards = []
for folder in sorted((ROOT / "dashboards").iterdir()):
    if not (folder / "index.html").exists():
        continue  # skip anything that is not a student folder with a dashboard
    info = {"name": folder.name, "title": "Untitled dashboard", "summary": ""}
    try:
        info.update(json.loads((folder / "info.json").read_text(encoding="utf-8")))
    except (FileNotFoundError, json.JSONDecodeError):
        pass  # missing or broken info.json: use defaults
    e = lambda key: html.escape(str(info.get(key, "")))
    cards.append(
        f'<a class="card" href="dashboards/{folder.name}/">'
        f'<h2>{e("title")}</h2><p>{e("summary")}</p><span>{e("name")}</span></a>'
    )

page = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>INFO 584 Dashboard Gallery</title>
<style>
 body {{ font-family: system-ui, sans-serif; max-width: 1100px; margin: 2rem auto; padding: 0 1rem; color: #222; }}
 .grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; }}
 .card {{ display: block; border: 1px solid #ddd; border-radius: 10px; padding: 1rem; text-decoration: none; color: inherit; }}
 .card:hover {{ border-color: #1f6feb; box-shadow: 0 2px 8px rgba(0,0,0,.08); }}
 .card h2 {{ font-size: 1.05rem; margin: 0 0 .5rem; }}
 .card p {{ font-size: .9rem; color: #555; }}
 .card span {{ font-size: .8rem; color: #888; }}
</style></head><body>
<h1>INFO 584 &middot; Visualization with AI</h1>
<p>{len(cards)} student dashboards &middot; updated {date.today():%B %d, %Y}</p>
<div class="grid">
{chr(10).join(cards)}
</div>
</body></html>
"""
(ROOT / "index.html").write_text(page, encoding="utf-8")
print(f"Gallery built with {len(cards)} dashboards.")
