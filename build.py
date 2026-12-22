#!/usr/bin/env python3
"""Gabungkan public/ menjadi satu file HTML untuk dimainkan tanpa internet."""
import base64, pathlib, re

akar = pathlib.Path(__file__).parent
pub = akar / "public"
JENIS = {".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml"}


def data(nama):
    f = pub / nama
    return f"data:{JENIS[f.suffix]};base64," + base64.b64encode(f.read_bytes()).decode()


def skrip(m):
    return "<script>" + (pub / m[1]).read_text("utf-8").replace("</script", "<\\/script") + "</script>"


css = re.sub(r"url\((vendor/[^)]+)\)", lambda m: f"url({data(m[1])})", (pub / "style.css").read_text("utf-8"))
html = (pub / "index.html").read_text("utf-8")
html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>{css}</style>")
html = re.sub(r'(src|href)="(img/[^"]+)"', lambda m: f'{m[1]}="{data(m[2])}"', html)
html = re.sub(r'<script src="([^"]+)"></script>', skrip, html)

hasil = akar / "dist" / "penjaga-tanjung-pasir.html"
hasil.parent.mkdir(exist_ok=True)
hasil.write_text(html, "utf-8")
print(hasil, f"{hasil.stat().st_size / 1024:.0f} KB")
