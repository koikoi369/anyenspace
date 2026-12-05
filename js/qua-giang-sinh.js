/* LÀNG YÊN · Quà Giáng sinh 2026 (chỉ mùa này).
   Quà do admin (theo điều ước) hoặc nhà tài trợ (cảm ơn khi tham gia hoạt động ở gian) trao, nằm trong Túi An Yên.
   Lần vào trang kế tiếp: cảnh ông già Noel hoặc nhà tài trợ trao quà. Mở quà là chốt: quà rời khỏi túi, mã và cách nhận
   hiện thành thông báo ở trang Tài khoản (account.html#thong-bao) và ở mục "Quà đã nhận" của Nhật ký. Không gửi email:
   email chỉ dùng để đăng ký và đặt lại mật khẩu (05/12/2026). Quà chưa mở thì trả lại được.
   Mọi quà (nhận ở gian hay được trao tay) nằm trong túi chờ duyệt (approved=false, không có nút Nhận quà, vẫn trả lại được);
   nhà tài trợ hoặc admin duyệt thì quà tự rời túi sang thông báo nhận quà ở trang Tài khoản.
   Có quà mới chưa xem ở trang Tài khoản: nút tài khoản có một chấm vàng nhỏ (đánh dấu đã xem lưu trên máy, khoá anyen-noti-seen).
   Cần supabase_gifts.sql. Thiếu thì tệp này lặng lẽ không làm gì. */
(function(){
  const SEASON_END=Date.parse('2027-01-07T00:00:00+07:00');
  if(Date.now()>SEASON_END+30*864e5)return;
  const SANTA='Ông già Noel';
  let client=null,gifts=[],ready=false,busy=false;
  const el=(t,css,txt)=>{const e=document.createElement(t);if(css)e.style.cssText=css;if(txt!=null)e.textContent=txt;return e};
  const btnCss='border:1px solid #e6c88e88;background:#3a2a1c;color:#f6e7c8;border-radius:18px;padding:7px 14px;font:inherit;font-size:14px;cursor:pointer;min-height:36px';
  const btnMain=btnCss+';background:#b8893f;color:#2a1c10;border-color:#e6c88e';

  async function getClient(){
    if(client)return client;
    for(let i=0;i<40&&!window.anyenAuthClient;i++)await new Promise(r=>setTimeout(r,250));
    if(!window.anyenAuthClient)return null;
    try{client=await window.anyenAuthClient()}catch(e){client=null}
    return client;
  }
  async function emailUser(){
    const c=await getClient();if(!c)return null;
    try{const {data}=await c.auth.getSession();const u=data&&data.session&&data.session.user;return u&&!u.is_anonymous&&u.email?u:null}catch(e){return null}
  }
  async function load(){
    const u=await emailUser();if(!u){gifts=[];ready=true;render();dot();return}
    const {data,error}=await client.rpc('anyen_my_gifts');
    gifts=error||!Array.isArray(data)?[]:data;ready=true;render();dot();
    const fresh=gifts.find(g=>g.status==='pending'&&!g.shown);
    if(fresh)scene(fresh);
  }

  // ---------- cảnh trao quà ----------
  function scene(g){
    if(document.getElementById('qgsScene'))return;
    const santa=g.giver===SANTA;
    const wrap=el('div','position:fixed;inset:0;z-index:9000;background:radial-gradient(circle at 50% 35%,#1d3550,#0b1422 75%);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;transition:opacity .8s;font-family:Cambria,Noto Serif,Georgia,serif;overflow:hidden');
    wrap.id='qgsScene';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-label','Có quà Giáng sinh cho bạn');
    const st=el('style');st.textContent='@keyframes qgsSnow{to{transform:translateY(110vh)}}@keyframes qgsIn{from{transform:translateX(-60vw)}to{transform:none}}@keyframes qgsBox{0%{transform:translateY(-14px) scale(.6);opacity:0}100%{transform:none;opacity:1}}@keyframes qgsGlow{50%{box-shadow:0 0 34px #f3d38a88}}';wrap.append(st);
    for(let i=0;i<40;i++){const f=el('i','position:absolute;top:-10px;left:'+(Math.random()*100)+'%;width:'+(2+Math.random()*4)+'px;height:'+(2+Math.random()*4)+'px;border-radius:50%;background:#fff;opacity:'+(.35+Math.random()*.5)+';animation:qgsSnow '+(6+Math.random()*8)+'s linear '+(-Math.random()*12)+'s infinite');wrap.append(f)}
    const card=el('div','position:relative;max-width:420px;width:100%;text-align:center;color:#f6ead2;background:#1a2433cc;border:1px solid #e6c88e66;border-radius:22px;padding:24px 20px;backdrop-filter:blur(4px)');
    const who=el('div','font-size:64px;line-height:1;animation:qgsIn 2.4s ease-out both',santa?'🎅':'🤝');
    const box=el('div','font-size:46px;margin:6px 0 2px;animation:qgsBox 1s ease-out 2.2s both',g.emoji||'🎁');
    const h=el('div','font-size:20px;margin:10px 0 6px;color:#f3d38a',santa?'Ông già Noel ghé thăm bạn':esc(g.giver)+' gửi bạn lời cảm ơn');
    const p=el('p','font-size:15px;line-height:1.6;margin:0 0 6px',santa?'Ông đã đọc điều ước của bạn và đặt một món quà vào Túi An Yên.':'Cảm ơn bạn đã ghé gian hàng ở Hội Chợ Giáng Sinh Xứ Yên. Một món quà nhỏ đã nằm trong Túi An Yên.');
    card.append(who,box,h,p);
    if(g.message){card.append(el('p','font-size:14px;font-style:italic;color:#e9d9b8;margin:4px 0 8px','“'+g.message+'”'))}
    const row=el('div','display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px');
    const go=el('button',btnMain+';animation:qgsGlow 2.6s ease-in-out infinite','Xem món quà');go.type='button';
    const later=el('button',btnCss,'Để sau');later.type='button';
    row.append(go,later);card.append(row);wrap.append(card);document.body.append(wrap);
    requestAnimationFrame(()=>wrap.style.opacity='1');
    if(client)client.rpc('anyen_gift_mark_shown',{p_id:g.id}).then(()=>{g.shown=true},()=>{});
    const close=()=>{wrap.style.opacity='0';setTimeout(()=>wrap.remove(),700)};
    later.onclick=close;
    go.onclick=()=>{card.style.textAlign='left';card.replaceChildren(giftCard(g,true));const r2=el('div','text-align:center;margin-top:10px');const l2=el('button',btnCss,'Để sau, quà vẫn nằm trong Túi An Yên');l2.type='button';l2.onclick=close;r2.append(l2);card.append(r2)};
  }
  const esc=t=>String(t==null?'':t);
  // sau khi mở hoặc trả quà từ cảnh trao quà: báo kết quả ngay trong cảnh
  function sceneDone(text,toJournal){
    const w=document.getElementById('qgsScene');if(!w)return;const card=w.lastChild;card.style.textAlign='center';
    card.replaceChildren(el('div','font-size:44px','🎄'),el('p','font-size:15px;line-height:1.6;margin:10px 0',text));
    const row=el('div','display:flex;gap:10px;justify-content:center;flex-wrap:wrap');
    const j=[...document.querySelectorAll('[data-go="journal"],[data-page="journal"]')].find(x=>x.offsetParent!==null);
    if(toJournal&&j){const b1=el('button',btnCss,'Xem trong Nhật ký');b1.type='button';b1.onclick=()=>{w.remove();j.click();setTimeout(()=>{const x=document.getElementById('qgsJ2');if(x)x.scrollIntoView({behavior:'smooth'})},300)};row.append(b1)}
    if(toJournal){const b0=el('a',btnMain+';text-decoration:none;display:inline-flex;align-items:center','Xem cách nhận quà');b0.href='account.html?next=index.html#thong-bao';row.append(b0)}
    const b2=el('button',btnCss,'Đóng');b2.type='button';b2.onclick=()=>w.remove();row.append(b2);card.append(row);
  }

  // ---------- trong Túi An Yên ----------
  function giftCard(g,inScene){
    const d=el('div','border:1px solid #e6c88e77;border-radius:14px;padding:12px;margin:8px 0;background:linear-gradient(135deg,#3b2618,#24301f)');
    const top=el('div','display:flex;gap:10px;align-items:center');
    top.append(el('span','font-size:34px;line-height:1',g.emoji||'🎁'));
    const t=el('div','flex:1;min-width:0');t.append(el('b','display:block;color:#f3d38a;font-size:15px',g.name),el('small','color:#e2cda0','Quà Giáng sinh từ '+g.giver));
    top.append(t);d.append(top);
    if(g.message)d.append(el('p','margin:8px 0 0;font-size:13px;font-style:italic;color:#ecdcbc','“'+g.message+'”'));
    if(g.description)d.append(el('p','margin:6px 0 0;font-size:13px;color:#e2cda0',g.description));
    const note=el('p','margin:8px 0 0;font-size:12px;color:#d9c39a',(g.approved===false?'Quà đang chờ '+(g.giver==='Ông già Noel'?'Làng Yên':g.giver)+' duyệt. Duyệt xong, quà tự rời túi sang trang Tài khoản của bạn, mục Thông báo, kèm mã (nếu có) và cách nhận quà. ':'Nhận quà là chốt quà này: quà rời khỏi túi, mã (nếu có) và cách nhận quà hiện ở trang Tài khoản của bạn, mục Thông báo, và trong Nhật ký. ')+(g.giver===SANTA?'':g.giver+' chỉ thấy tên hiển thị của bạn. ')+'Nếu chưa muốn nhận, bạn có thể trả lại để nhận một món khác.');
    const row=el('div','display:flex;gap:8px;flex-wrap:wrap;margin-top:10px');
    const open=el('button',btnMain,'🎁 Nhận quà');open.type='button';
    const back=el('button',btnCss,'Trả lại quà');back.type='button';
    const msg=el('p','margin:8px 0 0;font-size:12px;color:#f3d38a');msg.setAttribute('role','status');
    if(g.approved!==false)row.append(open);row.append(back);d.append(note,row,msg);
    let armed=null;
    open.onclick=async()=>{
      if(busy)return;
      if(armed!=='open'){armed='open';open.textContent='Chạm lần nữa để nhận và chốt quà';msg.textContent='Nhận quà là chốt quà này. Chạm lần nữa nếu bạn chắc chắn.';return}
      busy=true;open.disabled=back.disabled=true;msg.textContent='Đang nhận quà…';
      const {data:og,error}=await client.rpc('anyen_open_gift',{p_id:g.id});
      if(error){busy=false;open.disabled=back.disabled=false;msg.textContent='Chưa mở được quà, bạn thử lại sau nhé.';return}
      busy=false;await load();
      const t=og&&og.approved===false?'🎁 Bạn đã nhận quà. Khi '+(g.giver==='Ông già Noel'?'Làng Yên':g.giver)+' duyệt, mã và cách nhận quà sẽ hiện ở trang Tài khoản, mục Thông báo.':'🎁 Bạn đã nhận quà. Mã và cách nhận quà nằm ở trang Tài khoản, mục Thông báo, và trong Nhật ký, mục Quà đã nhận.';
      if(inScene)sceneDone(t,true);
      journalNote(t);
    };
    back.onclick=async()=>{
      if(busy)return;
      if(armed!=='back'){armed='back';back.textContent='Chạm lần nữa để trả lại';msg.textContent='Quà sẽ về lại kho để trao cho người khác, và bạn có thể nhận một món khác.';return}
      busy=true;open.disabled=back.disabled=true;
      const {data,error}=await client.rpc('anyen_return_gift',{p_id:g.id});busy=false;
      if(error||!data){open.disabled=back.disabled=false;msg.textContent='Chưa trả lại được, bạn thử lại sau nhé.';return}
      await load();bagNote('Đã trả lại quà. Cảm ơn bạn đã nhường cho người khác.');if(inScene)sceneDone('Đã trả lại quà. Cảm ơn bạn đã nhường cho người khác. Bạn vẫn có thể nhận một món quà khác.',false);
    };
    return d;
  }
  function bagNote(t){const m=document.getElementById('zenBagMessage');if(m)m.textContent=t}
  function journalNote(t){bagNote(t);const m=document.getElementById('qgsBagMsg');if(m)m.textContent=t}
  function renderBagBox(){
    const host=document.getElementById('zenBagContents');if(!host)return;
    let box=document.getElementById('qgsBag');
    const pend=gifts.filter(g=>g.status==='pending');
    if(!pend.length){if(box)box.remove();const m=document.getElementById('qgsBagMsg');if(!m&&box)box.remove();return}
    if(!box){box=el('div');box.id='qgsBag';host.before(box)}
    box.replaceChildren(el('b','display:block;margin-top:8px;color:#f3d38a','🎄 Quà Giáng sinh'));
    pend.forEach(g=>box.append(giftCard(g)));
  }

  // ---------- Nhật ký: Quà đã nhận ----------
  function receivedList(){
    const done=gifts.filter(g=>g.status==='opened');
    const wrap=el('div','margin:12px 0');
    wrap.append(el('div','font-size:12px;letter-spacing:.12em;color:#e6c88e;margin-bottom:6px','🎁 QUÀ ĐÃ NHẬN'));
    const m=el('p','font-size:12px;color:#f3d38a;margin:0 0 6px');m.setAttribute('role','status');
    done.forEach(g=>{
      const d=el('div','border:1px solid #e6c88e55;border-radius:12px;padding:10px 12px;margin:6px 0;font-size:14px');
      d.append(el('b','color:#f3d38a',(g.emoji||'🎁')+' '+g.name),el('div','font-size:12px;color:#d9c39a','Từ '+g.giver+(g.opened_at?' · mở ngày '+new Date(g.opened_at).toLocaleDateString('vi-VN'):'')));
      if(g.message)d.append(el('div','font-size:13px;font-style:italic;margin-top:4px','“'+g.message+'”'));
      if(g.code)d.append(el('div','margin-top:6px;font-family:Menlo,Consolas,monospace;font-size:15px;background:#00000033;border-radius:8px;padding:4px 8px;display:inline-block','Mã: '+g.code));
      if(g.redeem)d.append(el('div','font-size:13px;margin-top:6px;white-space:pre-line','Cách nhận quà: '+g.redeem));
      if(!g.redeem)d.append(el('div','font-size:12px;margin-top:6px;color:#d9c39a',g.approved===false?(g.giver==='Ông già Noel'?'Làng Yên':g.giver)+' đang duyệt quà. Duyệt xong, mã và cách nhận quà sẽ hiện ở đây và ở trang Tài khoản.':'Cách nhận quà sẽ được cập nhật ở trang Tài khoản, mục Thông báo.'));
      wrap.append(d);
    });
    wrap.append(m);
    return done.length?wrap:null;
  }
  function renderJournal(){
    [['zenJournalEntries','qgsJ1'],['entries','qgsJ2']].forEach(([anchor,id])=>{
      const a=document.getElementById(anchor);const old=document.getElementById(id);if(old)old.remove();
      if(!a)return;const w=receivedList();if(!w)return;w.id=id;a.before(w);
    });
  }
  function render(){if(!ready)return;renderBagBox();renderJournal()}

  // ---------- chấm báo nhẹ trên nút tài khoản: có quà mới chưa xem ở trang Tài khoản ----------
  // Khoá xem = id:trạng thái, nên quà vừa nhận (mã và cách nhận mới hiện) cũng tính là thông báo mới.
  const SEEN='anyen-noti-seen';
  function unseen(){let seen=[];try{seen=JSON.parse(localStorage.getItem(SEEN)||'[]')}catch(e){}return gifts.filter(g=>seen.indexOf(g.id+':'+(g.status==='opened'&&g.approved===false?'wait':g.status))<0).length}
  function dot(){
    if(!document.getElementById('qgsDotCss')){const st=el('style');st.id='qgsDotCss';st.textContent='.qgs-dot::after{content:"";display:inline-block;width:7px;height:7px;margin-left:6px;border-radius:50%;background:#f3d38a;box-shadow:0 0 6px #f3d38a99;vertical-align:middle}';document.head.append(st)}
    const n=unseen();
    ['signIn','profileSignIn','navSignIn'].forEach(id=>{const a=document.getElementById(id);if(!a)return;a.classList.toggle('qgs-dot',n>0);
      if(n>0){a.setAttribute('href','account.html?next=index.html#thong-bao');a.title='Tài khoản · có thông báo quà mới'}else if(a.title==='Tài khoản · có thông báo quà mới'){a.setAttribute('href','account.html?next=index.html');a.title='Tài khoản'}});
  }

  // giữ ô quà khi túi vẽ lại
  function watch(){
    const host=document.getElementById('zenBagContents');
    if(!host){setTimeout(watch,800);return}
    new MutationObserver(()=>{if(!document.getElementById('qgsBag')&&gifts.some(g=>g.status==='pending'))renderBagBox()}).observe(host.parentNode,{childList:true});
  }

  window.anyenGifts={
    refresh:load,
    // ghi nhận đã tham gia hoạt động ở gian (để nhà tài trợ gửi quà cảm ơn); chỉ khi đăng nhập email
    // làm trọn hoạt động ở gian: ghi nhận và tự trao quà của nhà tài trợ gắn với gian (nếu email chưa giữ quà nào)
    async boothComplete(booth){const u=await emailUser();if(!u)return{status:'login'};
      try{let {data,error}=await client.rpc('anyen_booth_complete',{p_booth:booth});
        if(error&&/does not exist|Could not find/i.test(error.message||'')){const r2=await client.rpc('anyen_booth_visit',{p_booth:booth});return{status:r2.error?'error':'visited'}}
        if(error)return{status:'error'};if(data&&data.status==='awarded')load();return data||{status:'error'}}catch(e){return{status:'error'}}},
    // gian PINES: gửi câu trả lời một chiếc lá về cho nhà tài trợ (chỉ kèm tên hiển thị, không email). Trả về {status, count}
    async boothAnswer(booth,item,question,answer){const u=await emailUser();if(!u)return{status:'login'};
      try{const {data,error}=await client.rpc('anyen_booth_answer',{p_booth:booth,p_item:item,p_question:question,p_answer:answer});
        if(error&&/does not exist|Could not find/i.test(error.message||''))return{status:'missing'};
        if(error)return{status:'error'};return data||{status:'error'}}catch(e){return{status:'error'}}},
    async showPending(){await load();const g=gifts.find(x=>x.status==='pending');if(g){const w=document.getElementById('qgsScene');if(w)w.remove();scene(g)}},
    async boothVisit(booth){const u=await emailUser();if(!u)return false;try{const {data,error}=await client.rpc('anyen_booth_visit',{p_booth:booth});return !error&&data===true}catch(e){return false}},
    async loggedIn(){return !!(await emailUser())}
  };
  const start=()=>{watch();setTimeout(load,1500)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&ready)load()});
})();
