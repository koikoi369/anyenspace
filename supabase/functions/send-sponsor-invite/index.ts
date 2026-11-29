// Làng Yên · gửi thư mời nhà tài trợ theo mùa quà (hiện là "Giáng sinh an lành 2026") từ noreply@anyen.space qua Resend.
// Admin bấm "Gửi lời mời" ở admin.html: POST { email } kèm Authorization: Bearer <token admin>.
// Chỉ admin gọi được (kiểm tra bằng anyen_admin_get_campaign với token của người gọi), chỉ gửi tới email
// đang là nhà tài trợ hoặc đang được mời trong admin, mỗi email tối đa một thư mỗi 2 phút.
// Người nhận bấm "Trả lời" thì thư về email của admin đã gửi.
import { createClient } from "npm:@supabase/supabase-js@2";

const FROM = "Làng Yên <noreply@anyen.space>";
const SIGNUP = "https://anyen.space/account.html?nha-tai-tro";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const esc = (t: unknown) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

type Campaign = { id: string; title: string; subject: string; body: string; link: string };

function render(c: Campaign, org: string | null) {
  const paras = c.body.split(/\n\s*\n/).map((p) => `<p style="margin:0 0 14px;color:#3b2a1c;font-size:15px;line-height:1.7">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  const btn = (href: string, label: string, main: boolean) => `<a href="${esc(href)}" style="display:inline-block;margin:4px 6px;padding:11px 20px;border-radius:999px;text-decoration:none;font-size:15px;${main ? "background:#b8893f;color:#2a1c10" : "border:1px solid #b8893f;color:#7a5a2c"}">${label}</a>`;
  const html = `<!DOCTYPE html><html lang="vi"><body style="margin:0;background:#f6efe4;font-family:Georgia,'Times New Roman',serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6efe4;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffaf2;border:1px solid #e6d6bd;border-radius:18px;padding:28px 26px">
<tr><td align="center" style="color:#8a6d4e;font-size:13px;letter-spacing:.14em">LÀNG YÊN · ${esc(c.title.toUpperCase())}</td></tr>
<tr><td align="center" style="padding:10px 0 18px;color:#7a3a2c;font-size:22px">${org ? "Thư mời gửi " + esc(org) : "Lời mời đồng hành"}</td></tr>
<tr><td>${paras}</td></tr>
<tr><td align="center" style="padding:8px 0 4px">${btn(c.link, "Xem lời mời đầy đủ", true)}${btn(SIGNUP, "Đăng ký nhà tài trợ", false)}</td></tr>
<tr><td style="padding:20px 0 0;color:#a8957d;font-size:12px;line-height:1.6">Thư này được gửi từ anyen.space. Bạn có thể trả lời thư này để liên hệ trực tiếp với Làng Yên.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${c.body}\n\nXem lời mời đầy đủ: ${c.link}\nĐăng ký nhà tài trợ: ${SIGNUP}`;
  return { html, text };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const auth = req.headers.get("Authorization") ?? "";
  let body: { email?: string } = {};
  try { body = await req.json(); } catch { /* trống */ }
  const to = String(body.email ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) return json({ error: "Email chưa đúng" }, 400);

  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await userClient.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
  if (!u?.user?.email || u.user.is_anonymous) return json({ error: "Cần đăng nhập bằng tài khoản admin" }, 401);
  const { data: camp, error: ce } = await userClient.rpc("anyen_admin_get_campaign");
  if (ce) return json({ error: "Chỉ admin mới gửi được lời mời" }, 403);
  if (!camp) return json({ error: "Chưa có nội dung lời mời" }, 400);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const [{ data: sp }, { data: inv }] = await Promise.all([
    admin.from("anyen_sponsors").select("org_name").ilike("email", to).maybeSingle(),
    admin.from("anyen_sponsor_invites").select("org_name").ilike("email", to).maybeSingle(),
  ]);
  if (!sp && !inv) return json({ error: "Email này chưa có trong danh sách nhà tài trợ. Hãy tạo lời mời nhà tài trợ trước." }, 400);
  const since = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  const { count } = await admin.from("anyen_sponsor_invite_log").select("id", { count: "exact", head: true }).ilike("email", to).gte("sent_at", since).eq("ok", true);
  if ((count ?? 0) > 0) return json({ error: "Vừa gửi cho email này, bạn đợi vài phút rồi gửi lại nhé" }, 429);

  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return json({ error: "Thiếu RESEND_API_KEY" }, 500);
  const c = camp as Campaign;
  const m = render(c, (sp?.org_name ?? inv?.org_name) || null);
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], reply_to: u.user.email, subject: c.subject, html: m.html, text: m.text }),
  });
  const rb = await r.text();
  await admin.from("anyen_sponsor_invite_log").insert({ email: to, campaign: c.id, sent_by: u.user.id, ok: r.ok, error: r.ok ? null : `${r.status} ${rb.slice(0, 300)}` });
  return r.ok ? json({ ok: true }) : json({ error: "Chưa gửi được thư, bạn thử lại sau ít phút nhé" }, 502);
});
