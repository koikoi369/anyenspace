"""Cập nhật số ?v= theo nội dung tệp (md5, 8 ký tự). Chạy sau mỗi lần sửa: python3 tools/bump_versions.py
Thứ tự quan trọng: dữ liệu vịnh -> bay3d.js -> world3d.js -> index.html, vì tệp sau chứa số ?v= của tệp trước.
Vịnh Yên (bay3d.js và data/world-halong_bay.json) được lưu trên máy người dùng và chỉ tải lại khi số ?v= đổi."""
import hashlib, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
def h(p): return hashlib.md5(open(os.path.join(ROOT, p), "rb").read()).hexdigest()[:8]
def sub(f, path):
    fp = os.path.join(ROOT, f); s = open(fp, encoding="utf-8").read()
    n = re.sub(re.escape(path) + r"\?v=[0-9a-f]+", path + "?v=" + h(path), s)
    if n != s: open(fp, "w", encoding="utf-8").write(n); print(f, "->", path, h(path))
sub("js/bay3d.js", "data/world-halong_bay.json")
for p in ["js/bay3d.js", "js/rooms3d.js"]: sub("js/world3d.js", p)

# Bản nén cảnh 3D (js/min/): sinh lại từ bản gốc, trỏ bay3d/rooms3d sang bản nén kèm số ?v= của bản nén
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import nen_3d
def _rw(name, s):
    if name == "world3d.js":
        for q in ["bay3d.js", "rooms3d.js"]:
            s = re.sub(r"js/" + re.escape(q) + r"\?v=[0-9a-f]+", "js/min/" + q + "?v=" + h("js/min/" + q), s)
    return s
nen_3d.run(_rw)
for f in ["admin.html", "account.html"]: sub(f, "js/qua-quan-ly.js")
sub("index.html", "activity-lock.js")
for p in ["js/min/world3d.js", "js/min/snow3d.js", "js/forest-sound.js", "js/yen-info.js", "js/mot-hang.js", "js/tui-hinh.js", "js/qua-giang-sinh.js", "js/gian-2d.js", "js/gian-tro-choi.js", "js/lite-2d.js", "js/i18n.js", "space-chat.js", "lich-nhac.js", "css/langyen.css"]: sub("index.html", p)

# Mã bản dựng chung: băm index.html (bỏ chính dòng mã) rồi ghi vào index.html và version.json
fp = os.path.join(ROOT, "index.html"); s = open(fp, encoding="utf-8").read()
base = re.sub(r"window\.ANYEN_BUILD='[0-9a-f]+'", "window.ANYEN_BUILD='x'", s)
b = hashlib.md5(base.encode("utf-8")).hexdigest()[:8]
n = re.sub(r"window\.ANYEN_BUILD='[0-9a-f]+'", "window.ANYEN_BUILD='" + b + "'", s)
if n != s: open(fp, "w", encoding="utf-8").write(n); print("index.html -> build", b)
open(os.path.join(ROOT, "version.json"), "w").write('{"build":"' + b + '"}\n')
