#!/usr/bin/env python3
"""Nén các tệp cảnh 3D vào js/min/ để trình duyệt tải nhẹ hơn. Không cần chạy riêng: bump_versions.py tự gọi.
- Vẫn sửa trong js/world3d.js, js/bay3d.js, js/rooms3d.js, js/snow3d.js như cũ; js/min/ là bản sinh ra, đừng sửa tay.
- world3d/bay3d/rooms3d chạy chung phạm vi qua eval: esbuild tự giữ nguyên tên biến ở các phạm vi có eval, chỉ đổi tên biến cục bộ an toàn.
  snow3d là mô-đun ES tự chứa.
- Cần esbuild (npx esbuild, tự tải lần đầu). Không có esbuild thì chép nguyên bản sang js/min/ và cảnh báo, trang vẫn chạy đúng.
"""
import os, re, shutil, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
os.makedirs(os.path.join(ROOT, "js/min"), exist_ok=True)
FILES = {"world3d.js": "script", "bay3d.js": "script", "rooms3d.js": "script", "snow3d.js": "esm"}
def esbuild():
    for cmd in (["esbuild"], ["npx", "--yes", "esbuild@0.24.2"]):
        try:
            subprocess.run(cmd + ["--version"], check=True, capture_output=True, timeout=300); return cmd
        except Exception: pass
    return None
def build(src_name, kind, cmd, out):
    src = os.path.join(ROOT, "js", src_name)
    if not cmd:
        shutil.copyfile(src, out); return False
    flags = ["--minify"]
    flags += ["--format=esm"] if kind == "esm" else []
    r = subprocess.run(cmd + [src, "--charset=utf8", "--legal-comments=none", "--target=es2019", "--log-level=error", "--outfile=" + out] + flags, capture_output=True, text=True)
    if r.returncode:
        print("nen_3d: esbuild lỗi với", src_name, r.stderr[:500]); shutil.copyfile(src, out); return False
    return True
def run(rewrite):
    """rewrite(name, text) -> text: cho bump_versions đổi đường dẫn/số ?v= bên trong bản nén."""
    cmd = esbuild()
    if not cmd: print("nen_3d: CẢNH BÁO không có esbuild, js/min/ dùng bản chưa nén (vẫn chạy đúng, chỉ nặng hơn)")
    # bay3d, rooms3d trước vì world3d.js chứa số ?v= của hai tệp này
    for name in ["bay3d.js", "rooms3d.js", "snow3d.js", "world3d.js"]:
        out = os.path.join(ROOT, "js/min", name)
        ok = build(name, FILES[name], cmd, out)
        s = open(out, encoding="utf-8").read(); n = rewrite(name, s)
        if n != s: open(out, "w", encoding="utf-8").write(n)
        print("nen_3d:", name, os.path.getsize(os.path.join(ROOT, "js", name)), "->", os.path.getsize(out), "" if ok else "(chưa nén)")
