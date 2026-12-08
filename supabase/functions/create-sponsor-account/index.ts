// Làng Yên · tạo sẵn tài khoản cho nhà tài trợ được admin gốc mời (07/12/2026).
// Admin gốc nhập email + tên đơn vị ở admin.html: lời mời được tạo (anyen_admin_grant_sponsor), rồi trang gọi hàm này.
// POST { email } tạo tài khoản cho một email đang được mời; POST {} tạo cho mọi lời mời còn chờ.
// Tài khoản tạo bằng quyền quản trị Supabase, email coi như đã xác thực, không gửi thư. Sau đó
// anyen_sponsor_from_invite chuyển lời mời thành nhà tài trợ đã duyệt, gắn gian và tạo kho quà 999 phần (supabase_sponsor_tao_san.sql).
// Nhà tài trợ muốn đăng nhập thì vào account.html, bấm "Quên mật khẩu" để đặt mật khẩu.
// Chỉ admin gốc gọi được (kiểm tra anyen_is_root_admin bằng token của người gọi).
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const url = Deno.env.get("SUPABASE_URL")!;
  const auth = req.headers.get("Authorization") ?? "";
  let body: { email?: string } = {};
  try { body = await req.json(); } catch { /* trống */ }
  const one = String(body.email ?? "").trim().toLowerCase();

  const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
  const { data: u } = await userClient.auth.getUser(auth.replace(/^Bearer\s+/i, ""));
  if (!u?.user?.email || u.user.is_anonymous) return json({ error: "Cần đăng nhập bằng tài khoản admin gốc" }, 401);
  const { data: root, error: re } = await userClient.rpc("anyen_is_root_admin");
  if (re || root !== true) return json({ error: "Chỉ admin gốc mới tạo được tài khoản nhà tài trợ" }, 403);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  let q = admin.from("anyen_sponsor_invites").select("email, org_name");
  if (one) q = q.eq("email", one);
  const { data: invites, error: ie } = await q;
  if (ie) return json({ error: "Chưa đọc được danh sách lời mời" }, 500);
  if (one && !invites?.length) return json({ error: "Email này không có trong danh sách lời mời nhà tài trợ" }, 400);

  const results: { email: string; status: string; error?: string }[] = [];
  for (const inv of invites ?? []) {
    const { data: c, error: ce } = await admin.auth.admin.createUser({
      email: inv.email,
      email_confirm: true,
      user_metadata: { display_name: inv.org_name, created_for: "sponsor" },
    });
    if (ce || !c?.user) {
      // email đã có tài khoản (thường là tự đăng ký nhưng chưa xác thực): không tự xác thực hộ, để người đó tự xác thực
      results.push({ email: inv.email, status: "skipped", error: ce?.message ?? "Chưa tạo được tài khoản" });
      continue;
    }
    // trigger trên anyen_profiles thường đã chuyển xong; gọi lại cho chắc (lời mời đã chuyển thì hàm trả false, không sao)
    const { error: se } = await admin.rpc("anyen_sponsor_from_invite", { p_uid: c.user.id });
    const { data: sp } = await admin.from("anyen_sponsors").select("status").eq("user_id", c.user.id).maybeSingle();
    results.push(sp?.status === "approved" ? { email: inv.email, status: "sponsor" }
      : { email: inv.email, status: "created", error: "Đã tạo tài khoản nhưng chưa thành nhà tài trợ" + (se ? ": " + se.message : "") });
  }
  return json({ ok: true, results });
});
