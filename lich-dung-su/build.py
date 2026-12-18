"""Publish a verified Lịch Dụng Sự data release to Cloudflare Pages."""
import base64
import hashlib
import io
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import zipfile
import zlib
from kinh.embed import embed, camera_worker

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "packages"
LIMIT = 25 * 1024**2
OUT = HERE / "public"


def require(condition, label):
    if not condition:
        raise ValueError(label)


def release():
    # Use the newest numbered public archive. The original APK data ships in parts.
    candidates = {}
    for src in SOURCE.glob("*.zip"):
        match = re.fullmatch(r"Du-lieu-Lich-1900-2100-r([1-9][0-9]{0,8})\.zip", src.name)
        require(match, "Unexpected archive " + src.name)
        candidates[int(match[1])] = src
    if candidates:
        rev = max(candidates)
        with zipfile.ZipFile(candidates[rev]) as z:
            data_name = f"data-{rev}.zip"
            require(len(z.infolist()) == len(set(z.namelist())), "Duplicated entries")
            require(set(z.namelist()) <= {"manifest.json", data_name, "index.html", "_headers", "giay-phep.txt"}, "Unexpected files")
            require(z.getinfo(data_name).file_size <= LIMIT and z.getinfo("manifest.json").file_size < 16384, "Archive size")
            return rev, z.read("manifest.json"), z.read(data_name)
    parts = [SOURCE / "parts-1" / f"p{i:03}" for i in range(6)]
    return 1, (SOURCE / "manifest.json").read_bytes(), b"".join(p.read_bytes() for p in parts)


def verify(rev, raw, data):
    info = json.loads(raw)
    require(info["schema"] == 1 and info["revision"] == rev, "Incompatible manifest")
    sha = hashlib.sha256(data).hexdigest()
    require(sha == info["sha256"] and 0 < len(data) < LIMIT, "Damaged data")
    with tempfile.TemporaryDirectory() as td:
        sig = Path(td) / 'sig'
        sig.write_bytes(base64.b64decode(info["signature"], validate=True))
        subprocess.run(["openssl", "dgst", "-sha256", "-verify", str(HERE/"public-key.pem"),
                        "-signature", str(sig)], input=f"LDS/1/{rev}/{sha}".encode(), check=True)
    return sha


def calendar_html(data):
    expected = ["core.json"] + [f"y/{y}.json" for y in range(1900, 2101)]
    rows = []
    total = 0
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        require(sorted(z.namelist()) == expected, "Missing or unexpected files")
        for path in expected:
            require(0 < z.getinfo(path).file_size < 2500000, path)
            content = z.read(path)
            item = json.loads(content)
            key = Path(path).stem
            if key == 'core':
                require(item["B"]["batDau"] == 1900 and item["B"]["ketThuc"] == 2100, "Date range")
            else:
                dates = {k for k in item["vn"] if k.startswith(key + "-")}
                require(len(dates) in (365, 366) and item["vn"].keys() == item["kc"].keys(), path)
                total += len(dates)
            blob = base64.b64encode(zlib.compress(content, 6)[2:-4]).decode()
            rows.append(f'<script id="offline-{key}" type="application/octet-stream">{blob}</script>')
    require(total == 73414, 'Missing calendar dates')
    tpl = (HERE / 'lich-template.html').read_text(encoding="utf8")
    require(tpl.count("<!--LICH_DATA-->") == 1, "Calendar template")
    page = embed(tpl).replace("<!--LICH_DATA-->", "\n".join(rows)).encode("utf8")
    require(len(page) < LIMIT, "Calendar HTML exceeds Cloudflare size limit")
    return page


def build():
    rev, raw, data = release()
    digest = verify(rev, raw, data)
    page = calendar_html(data)
    if OUT.exists():
        # Only allow removal of a previous build's known generated assets.
        def portraits(d):
            return (d.name=='bao-sam' and d.is_dir() and not d.is_symlink()
                    and all(f.is_file() and re.fullmatch(r'(?:0[0-8][0-9]|090)\.webp',f.name) for f in d.iterdir()))
        require(not OUT.is_symlink() and all(portraits(e) or e.is_file() and re.fullmatch(
            r"(index\.html|lich\.html|404\.html|manifest\.json|data-\d+\.zip|_headers|giay-phep\.txt|le-lay-116\.js)", e.name)
            for e in OUT.iterdir()), "Unexpected public directory")
        shutil.rmtree(OUT)
    OUT.mkdir()
    (OUT/"bao-sam").mkdir()
    # Keep the 90 portraits separate so opening the calendar never fetches the whole album.
    for index in range(1,91):
        name=f"{index:03d}.webp"
        image=(HERE/"kinh"/"bao-sam"/name).read_bytes()
        require(image[:4]==b"RIFF" and image[8:12]==b"WEBP" and 1024 < len(image)<500000,name)
        (OUT/"bao-sam"/name).write_bytes(image)
    (OUT / f"data-{rev}.zip").write_bytes(data)
    (OUT / "manifest.json").write_bytes(raw)
    (OUT / "lich.html").write_bytes(page)
    (OUT / "index.html").write_text((HERE / "index-template.html").read_text(encoding="utf8").replace("%%REV%%", str(rev)), encoding="utf8")
    (OUT / "404.html").write_text('<meta charset="utf-8"><a href="/">Trở về Lịch Dụng Sự</a>', encoding='utf8')
    (OUT / "_headers").write_text("/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(self), microphone=()\n  X-Frame-Options: DENY\n/manifest.json\n  Cache-Control: no-store\n/lich.html\n  Cache-Control: no-cache\n/\n  Cache-Control: no-cache\n", encoding="utf8")
    (OUT / "le-lay-116.js").write_text(camera_worker(), encoding="utf8")
    with (OUT / "_headers").open("a", encoding="utf8") as f:
        f.write("/le-lay-116.js\n  Content-Security-Policy: default-src 'none'; connect-src data:; script-src 'wasm-unsafe-eval'\n"
                "  Cross-Origin-Resource-Policy: same-origin\n  Cache-Control: public, max-age=86400\n"
                "/lich\n  Cache-Control: no-cache\n")
    (OUT / "giay-phep.txt").write_text(
        (HERE / "giay-phep.txt").read_text(encoding="utf8")+"\n\n"+
        (HERE/"kinh"/"vendor"/"LICENSES.txt").read_text(encoding="utf8"), encoding="utf8")
    print(f"Verified release {rev} | 1900–2100 | 73,414 days | SHA-256 {digest}")


if __name__ == '__main__':
    build()
