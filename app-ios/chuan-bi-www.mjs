// Chép trang web Làng Yên (thư mục gốc repo) vào app-ios/www để Capacitor đóng gói vào app.
// Không có bước build: chỉ chép tệp, bỏ những thứ không cần trong app (SQL, công cụ, ghi chú, chính thư mục app-ios).
// Chạy: node app-ios/chuan-bi-www.mjs  (hoặc npm run www trong app-ios)
import { cpSync, rmSync, mkdirSync, readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = dirname(fileURLToPath(import.meta.url));
const ROOT = join(APP, '..');
const WWW = join(APP, 'www');

// Bỏ qua ở thư mục gốc
const BO_GOC = new Set([
  '.git', '.github', 'app-ios', 'node_modules', 'tools', 'supabase',
  'netlify.toml', 'README.md', '.nojekyll', '.gitignore',
]);
// Bỏ qua mọi nơi
const BO_TEN = [/\.sql$/i, /\.md$/i, /\.py$/i, /\.sh$/i, /^\.DS_Store$/];
// Bản three.js chưa nén chỉ để tham khảo, không trang nào tải
const BO_DUONG = new Set(['vendor/three.module.js']);

rmSync(WWW, { recursive: true, force: true });
mkdirSync(WWW, { recursive: true });

let soTep = 0, soByte = 0;
for (const ten of readdirSync(ROOT)) {
  if (BO_GOC.has(ten)) continue;
  cpSync(join(ROOT, ten), join(WWW, ten), {
    recursive: true,
    filter: (src) => {
      const rel = src.slice(ROOT.length + 1).replaceAll('\\', '/');
      const base = rel.split('/').pop();
      if (BO_DUONG.has(rel)) return false;
      if (BO_TEN.some((r) => r.test(base))) return false;
      const st = statSync(src);
      if (st.isFile()) { soTep++; soByte += st.size; }
      return true;
    },
  });
}

// Ghi lại bản dựng vào www để dễ đối chiếu (không ảnh hưởng trang)
try {
  const v = JSON.parse(readFileSync(join(ROOT, 'version.json'), 'utf8'));
  writeFileSync(join(WWW, 'app-build.json'), JSON.stringify({ web: v.build, luc: new Date().toISOString() }));
} catch (e) { /* không có version.json thì thôi */ }

console.log(`Đã chép ${soTep} tệp (${(soByte / 1048576).toFixed(1)} MB) vào app-ios/www`);
