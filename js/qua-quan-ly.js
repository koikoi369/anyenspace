/* LÀNG YÊN · Quản lý quà Giáng sinh 2026, dùng chung cho admin.html (admin) và account.html (nhà tài trợ).
   Kho quà: thêm, sửa số lượng, nạp mã e-voucher (mỗi dòng một mã), ẩn món quà.
   Admin gốc nhập, sửa, xoá quà và số lượng cho kho của từng nhà tài trợ; admin thường chỉ xem kho nhà tài trợ.
   Quà chờ duyệt: mọi quà (nhận ở gian hay được trao tay) nằm trong Túi An Yên chờ nhà tài trợ hoặc admin duyệt, duyệt xong tự sang thông báo nhận quà ở trang Tài khoản.
   Trao quà: chọn món trong kho cho một người. Mỗi email chỉ giữ một món quà.
   Danh sách đã tặng từng món: tên người chơi và trạng thái, xuất Excel (CSV). Nhà tài trợ không thấy email; admin thấy thêm email.
   Mọi quyền kiểm tra ở máy chủ (supabase_gifts.sql). */
(function(){
  const css='.qg-box{margin-top:12px}.qg-row{border:1px solid rgba(230,200,142,.35);border-radius:16px;padding:14px;margin-top:10px;background:rgba(0,0,0,.18)}'+
   '.qg-row h4{margin:0 0 4px;font-size:16px}.qg-mut{font-size:12.5px;opacity:.8}.qg-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}'+
   '.qg-b{min-height:36px;padding:6px 14px;border-radius:999px;border:1px solid rgba(230,200,142,.6);background:transparent;color:inherit;cursor:pointer;font:inherit;font-size:14px}'+
   '.qg-b.p{background:#d8b56b;color:#1d1a12;border-color:#d8b56b;font-weight:700}.qg-b.d{border-color:#d98a7a;color:#f2b7a8}.qg-b:disabled{opacity:.5;cursor:default}'+
   '.qg-f{display:block;margin-top:10px;font-size:13px;opacity:.9}.qg-f input,.qg-f textarea,.qg-sel{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:9px 12px;border-radius:12px;border:1px solid rgba(230,200,142,.4);background:rgba(0,0,0,.3);color:inherit;font:inherit;font-size:16px}'+
   '.qg-f textarea{min-height:70px;resize:vertical}.qg-two{display:grid;grid-template-columns:90px 1fr;gap:10px}.qg-msg{font-size:13px;margin-top:8px;color:#f3d38a}';
  function style(){if(document.getElementById('qgCss'))return;const s=document.createElement('style');s.id='qgCss';s.textContent=css;document.head.append(s)}
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  const b=(x,c,f)=>{const e=el('button','qg-b '+(c||''),x);e.type='button';e.onclick=f;return e};
  const errText=e=>{const m=String((e&&(e.message||e.details))||e||'');if(/function .* does not exist|Could not find the function/i.test(m))return 'Chưa có chức năng quà trên máy chủ. Hãy chạy supabase_gifts.sql trong Supabase SQL Editor.';return m||'Có lỗi, bạn thử lại nhé.'};
  async function call(c,n,a){const r=await c.rpc(n,a||{});if(r.error)throw r.error;return r.data}
  const KIND={product:'Sản phẩm',voucher:'E-voucher',service:'Dịch vụ, liệu trình',other:'Khác'};
  const EMO=['🎁','🕯️','🍚','🍵','📿','🌿','🧣','📖','🎟️','💐'];

  function field(label,input){const l=el('label','qg-f',label);l.append(input);return l}
  function stockForm(c,g,done,opt){opt=opt||{};
    const f=el('div','qg-row');f.append(el('h4','',g?'Sửa món quà':'Thêm món quà vào kho'));
    const name=el('input');name.maxLength=80;name.value=g?g.name:'';name.placeholder='Ví dụ: Nến thơm hoa sen';
    const emo=el('input');emo.maxLength=8;emo.value=g?g.emoji:'🎁';
    const pick=el('div','qg-acts');EMO.forEach(x=>pick.append(b(x,'',()=>{emo.value=x})));
    const desc=el('textarea');desc.maxLength=300;desc.value=g&&g.description||'';desc.placeholder='Vài dòng giới thiệu món quà';
    const red=el('textarea');red.maxLength=600;red.value=g&&g.redeem||'';red.placeholder='Cách nhận quà ngoài đời: địa chỉ, cách dùng mã, hạn dùng…';
    const qty=el('input');qty.type='number';qty.min='0';qty.max='10000';qty.value=g?g.remaining:'1';
    const kind=el('select','qg-sel');Object.keys(KIND).forEach(k=>{const o=el('option','',KIND[k]);o.value=k;o.style.color='#111';kind.append(o)});kind.value=g&&g.kind||'product';
    const codes=el('textarea');codes.placeholder='Mỗi dòng một mã. Để trống nếu quà không có mã.';
    const two=el('div','qg-two');two.append(field('Biểu tượng',emo),field('Tên món quà',name));
    // admin gốc chọn kho: Làng Yên hoặc một nhà tài trợ
    let owner=null;if(!g&&opt.owners&&opt.owners.length>1){owner=el('select','qg-sel');opt.owners.forEach(x=>{const o=el('option','',x.t);o.value=x.v;o.style.color='#111';owner.append(o)});f.append(field('Thuộc kho',owner))}
    f.append(two,pick,field('Loại quà',kind),field('Mô tả quà (người nhận thấy khi quà tới)',desc),field('Cách nhận quà (người chơi thấy trong thông báo ở trang Tài khoản sau khi nhận quà)',red),field(g?'Số quà còn trong kho (điền số mới khi quà tăng hoặc giảm; đã tặng '+((+g.pending||0)+(+g.opened||0))+' món)':'Số lượng',qty),
      field(g?'Nạp thêm mã e-voucher (tuỳ chọn)':'Mã e-voucher (tuỳ chọn)',codes));
    const m=el('p','qg-msg');const acts=el('div','qg-acts');
    acts.append(b(g?'Lưu':'Thêm vào kho','p',async()=>{
      m.textContent='';if(!name.value.trim()){m.textContent='Hãy đặt tên món quà.';return}
      const n=parseInt(qty.value,10);if(!(n>=0)){m.textContent='Số lượng chưa đúng.';return}
      try{await call(c,'anyen_gift_stock_save',{p_id:g?g.id:null,p_name:name.value,p_emoji:emo.value,p_desc:desc.value,p_redeem:red.value,p_quantity:n,p_codes:codes.value.trim()?codes.value:null,p_kind:kind.value,p_for:owner?owner.value:(opt.admin?'langyen':'sponsor')});done(g?'Đã lưu món quà.':'Đã thêm vào kho.')}
      catch(e){m.textContent=errText(e)}
    }));
    if(g)acts.append(b('Huỷ','',()=>done()));
    f.append(acts,m);return f;
  }
  async function stock(host,c,opt){
    style();opt=opt||{};host.replaceChildren();const box=el('div','qg-box');host.append(box);
    const m=el('p','qg-msg');
    const reload=t=>stock(host,c,opt).then(()=>{if(t){const x=host.querySelector('.qg-top-msg');if(x)x.textContent=t}});
    let list;try{list=await call(c,'anyen_gift_stock_list',{p_scope:opt.admin?null:'sponsor'})}catch(e){box.append(el('p','qg-msg',errText(e)));return}
    // admin gốc: được nhập quà cho nhà tài trợ
    let root=false;const owners=[{v:'langyen',t:'🎄 Kho quà Làng Yên (Ông già Noel)'}];
    if(opt.admin){try{root=(await call(c,'anyen_my_role'))==='root_admin'}catch(e){}
      if(root){try{(await call(c,'anyen_admin_list_sponsors',{p_filter:'all'})||[]).filter(x=>x.user_id&&(x.status==='approved'||x.status==='pending')).forEach(x=>owners.push({v:'sponsor:'+x.user_id,t:'🤝 Kho quà '+x.org_name}))}catch(e){}}}
    opt=Object.assign({},opt,{owners:root?owners:null});
    {const ap=el('div');box.append(ap);approvals(ap,c,()=>reload())}
    m.className='qg-msg qg-top-msg';box.append(m);
    box.append(el('p','qg-mut',opt.admin?(root?'Kho quà Làng Yên đứng tên Ông già Noel, dùng để trao theo ước nguyện. Là admin gốc, bạn cũng thêm, sửa số lượng và xoá quà trong kho của từng nhà tài trợ: chọn kho ở khung thêm quà bên dưới. Nhà tài trợ vẫn thấy và sửa được quà bạn nhập. Mốc mùa quà đặt ở khung 📅 bên trên.':'Quà admin nhập vào Kho quà Làng Yên, đứng tên Ông già Noel, dùng để trao theo ước nguyện. Bên dưới là kho của từng nhà tài trợ để bạn theo dõi; quà của nhà tài trợ do nhà tài trợ hoặc admin gốc thiết lập. Hạn cuối có quà của từng kho do admin gốc đặt.'):'Kho quà của bạn. Người chơi làm trọn hoạt động ở gian hàng của bạn tự nhận một món còn trong kho, tới hạn cuối có quà do Làng Yên đặt (ghi ở từng món).'));
    if(!list.length)box.append(el('p','qg-mut','Kho đang trống.'));
    const n=x=>+x||0,given=g=>n(g.pending)+n(g.opened);
    const groups=[];list.forEach(g=>{const k=g.sponsor?g.giver:'Làng Yên';let G=groups.find(x=>x.k===k);if(!G){G={k,items:[]};groups.push(G)}G.items.push(g)});
    const sum=(G)=>{const live=G.items.filter(g=>g.active!==false);const t={q:0,r:0,p:0,o:0};G.items.forEach(g=>{t.p+=n(g.pending);t.o+=n(g.opened)});live.forEach(g=>{t.q+=n(g.quantity);t.r+=n(g.remaining)});return t};
    groups.forEach(G=>{
      const t=sum(G);const h=el('div','qg-row');h.style.background='rgba(216,181,107,.12)';
      h.append(el('h4','',(G.k==='Làng Yên'?'🎄 Kho quà Làng Yên (Ông già Noel)':'🤝 Kho quà '+G.k)));
      h.append(el('div','','Còn '+t.r+' món · Đã tặng '+(t.p+t.o)+' món ('+t.o+' đã mở, '+t.p+' chờ mở)'));
      box.append(h);
      G.items.forEach(g=>{
      const d=el('div','qg-row');d.append(el('h4','',g.emoji+' '+g.name+(g.active===false?' · đã xoá khỏi kho':'')),el('div','qg-mut',KIND[g.kind]||''));
      d.append(el('div','','Còn '+n(g.remaining)+'/'+n(g.quantity)+' · Đã tặng '+given(g)+' ('+n(g.opened)+' đã mở, '+n(g.pending)+' chờ mở)'));
      d.append(el('div','qg-mut',(n(g.returned)?n(g.returned)+' lượt được trả lại và đã về kho':'')+(g.codes_free?(n(g.returned)?' · ':'')+g.codes_free+' mã chưa dùng':'')));
      if(g.description)d.append(el('p','',g.description));
      if(g.redeem)d.append(el('p','qg-mut','Cách nhận: '+g.redeem));
      // 08/12: hạn cuối có quà riêng kho này (admin gốc đặt). Qua hạn: người chơi vẫn trải nghiệm, chỉ không tự nhận quà từ kho này
      {const vn=x=>String(x).split('-').reverse().join('/');const ht=el('div','qg-mut',g.earn_until?('⏳ Hạn cuối có quà: hết '+vn(g.earn_until)+(g.earn_open===false?' · đã qua hạn, người chơi không tự nhận quà từ kho này nữa':'')):'⏳ Hạn cuối có quà: không giới hạn');d.append(ht);
       if(root&&g.active!==false){const di=el('input');di.type='date';di.value=g.earn_until||'';di.style.colorScheme='dark';di.className='qg-sel';di.style.display='inline-block';di.style.width='auto';
        const sv=async v=>{try{await call(c,'anyen_gift_stock_set_earn',{p_id:g.id,p_until:v||null});reload(v?'Đã đặt hạn cuối có quà cho "'+g.name+'": hết '+vn(v)+'.':'Đã bỏ hạn cuối có quà cho "'+g.name+'".')}catch(e){m.textContent=errText(e)}};
        const hb=el('div','qg-acts');hb.append(di,b('Lưu hạn','',()=>sv(di.value)),b('Không giới hạn','',()=>sv(null)));d.append(hb)}}
      const a=el('div','qg-acts');
      const can=g.can_edit!=null?!!g.can_edit:(g.mine||opt.admin);
      if(g.active!==false&&can){a.append(b('Sửa','',()=>{d.replaceWith(stockForm(c,g,reload,opt))}));
        a.append(b('Xoá quà','d',async()=>{if(!confirm('Xoá "'+g.name+'"? Xoá là kết thúc chương trình của món quà này: không trao thêm, và quà chưa nhận sẽ tự rời Túi An Yên của người chơi. Người đã nhận vẫn giữ quà, danh sách đã tặng vẫn còn để bạn xem.'))return;try{await call(c,'anyen_gift_stock_hide',{p_id:g.id});reload('Đã xoá món quà và kết thúc chương trình của món này.')}catch(e){m.textContent=errText(e)}}))}
      const rs=el('div');if(given(g)+n(g.returned))a.append(b('Danh sách đã tặng ('+(given(g)+n(g.returned))+')','',()=>{if(rs.firstChild){rs.replaceChildren();return}recipients(rs,c,g)}));
      d.append(a,rs);box.append(d);
      });
    });
    const nf=stockForm(c,null,reload,opt);if(opt.admin)nf.firstChild.textContent=root?'Thêm món quà vào kho':'Thêm món quà vào Kho quà Làng Yên';box.append(nf);
  }
  // nút trao quà cho một người
  async function award(host,c,userId,opt){
    style();opt=opt||{};host.replaceChildren();
    let list;try{list=(await call(c,'anyen_gift_stock_list')).filter(g=>g.active!==false&&g.remaining>0&&(opt.admin?!g.sponsor:g.mine))}catch(e){host.append(el('p','qg-msg',errText(e)));return}
    if(!list.length){host.append(el('p','qg-mut','Kho chưa có món quà nào còn số lượng.'));return}
    const sel=el('select','qg-sel');list.forEach(g=>{const o=el('option','',g.emoji+' '+g.name+' (còn '+g.remaining+')');o.value=g.id;sel.append(o)});
    const msg=el('input');msg.maxLength=300;msg.placeholder=opt.admin?'Lời nhắn của Ông già Noel (tuỳ chọn)':'Lời cảm ơn (tuỳ chọn)';
    const m=el('p','qg-msg');const a=el('div','qg-acts');
    a.append(b('Trao quà','p',async function(){this.disabled=true;m.textContent='';
      try{if(opt.greeting)await call(c,'anyen_admin_award_greeting',{p_greeting:opt.greeting,p_stock:sel.value,p_message:msg.value.trim()||null});else await call(c,'anyen_award_gift',{p_user:userId,p_stock:sel.value,p_message:msg.value.trim()||null});m.textContent='Đã trao quà. Quà nằm trong Túi An Yên của người nhận. Bấm Duyệt ở khung Quà chờ duyệt để quà sang Thông báo nhận quà.';if(opt.onDone)setTimeout(opt.onDone,1200)}
      catch(e){this.disabled=false;m.textContent=errText(e)}}),b('Đóng','',()=>{host.replaceChildren()}));
    host.append(field('Món quà',sel),field('Lời nhắn',msg),a,m);
  }
  // quà chờ duyệt: duyệt thì mã và cách nhận quà hiện ở trang Tài khoản người chơi; không duyệt thì quà về lại kho
  async function approvals(host,c,after){
    style();let r;try{r=await call(c,'anyen_gift_approvals')}catch(e){return}
    if(!r||!r.length){host.replaceChildren();return}
    const f=el('div','qg-row');f.style.borderColor='#d8b56b';
    f.append(el('h4','','🔔 Quà chờ duyệt ('+r.length+')'),el('p','qg-mut','Quà đang nằm trong Túi An Yên của người chơi. Duyệt thì quà chuyển sang thông báo nhận quà ở trang Tài khoản của họ, kèm mã và cách nhận. Không duyệt thì quà về lại kho.'));
    const m=el('p','qg-msg');
    const go=async(ids,ok,btn)=>{if(!ok&&!confirm('Không duyệt quà này? Quà sẽ rời Túi An Yên của người chơi và về lại kho.'))return;btn.disabled=true;
      try{await call(c,'anyen_gift_approve',{p_ids:ids,p_ok:ok});after&&after()}catch(e){btn.disabled=false;m.textContent=errText(e)}};
    r.forEach(x=>{const d=el('div');d.style.cssText='margin-top:10px;padding-top:10px;border-top:1px solid rgba(230,200,142,.2)';
      d.append(el('b','',x.name),el('div','qg-mut',x.gift+(r.some(y=>y.giver!==x.giver)?' · '+x.giver:'')+' · '+(x.status==='opened'?'đã nhận':'còn trong Túi An Yên')+' · '+dt(x.given_at)));
      const a=el('div','qg-acts');const ok=b('Duyệt','p',function(){go([x.id],true,this)});const no=b('Không duyệt','d',function(){go([x.id],false,this)});a.append(ok,no);d.append(a);f.append(d)});
    if(r.length>1){const a=el('div','qg-acts');a.append(b('Duyệt tất cả ('+r.length+')','p',function(){go(r.map(x=>x.id),true,this)}));f.append(a)}
    f.append(m);host.replaceChildren(f);
  }
  const ST={pending:'Chưa nhận (đang trong Túi An Yên)',opened:'Đã nhận (đã báo ở trang Tài khoản)',returned:'Người chơi trả lại',cancelled:'Đã huỷ (hết chương trình)'};
  const dt=x=>x?new Date(x).toLocaleString('vi-VN'):'';
  async function recipients(host,c,g){
    style();host.replaceChildren(el('p','qg-mut','Đang tải…'));
    let r;try{r=await call(c,'anyen_gift_recipients',{p_stock:g.id})}catch(e){host.replaceChildren(el('p','qg-msg',errText(e)));return}
    host.replaceChildren();
    const cnt={pending:0,opened:0,returned:0,cancelled:0};r.forEach(x=>cnt[x.status]=(cnt[x.status]||0)+1);
    host.append(el('p','qg-mut',cnt.opened+' đã nhận · '+cnt.pending+' chưa nhận'+(cnt.returned?' · '+cnt.returned+' trả lại':'')+(cnt.cancelled?' · '+cnt.cancelled+' đã huỷ':'')));
    const t=el('table');t.style.cssText='width:100%;border-collapse:collapse;font-size:13px;margin-top:6px';
    const tr=(cells,h)=>{const row=el('tr');cells.forEach(x=>{const td=el(h?'th':'td','',x);td.style.cssText='text-align:left;padding:5px 6px;border-bottom:1px solid rgba(230,200,142,.2);vertical-align:top';row.append(td)});return row};
    const em=r.some(x=>x.email);
    t.append(tr(['Người chơi'].concat(em?['Email']:[],['Trạng thái','Ngày tặng','Ngày nhận']),true));
    const stx=x=>x.status==='opened'&&x.approved===false?'Đã nhận, chờ duyệt':(ST[x.status]||x.status);
    r.forEach(x=>t.append(tr([x.name].concat(em?[x.email]:[],[stx(x),dt(x.given_at),dt(x.opened_at)]))));
    const wrap=el('div');wrap.style.overflowX='auto';wrap.append(t);host.append(wrap);
    const a=el('div','qg-acts');a.append(b('⬇ Xuất Excel','p',()=>{
      const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
      const rows=[['Món quà','Người tặng','Người chơi'].concat(em?['Email']:[],['Trạng thái','Mã quà','Ngày tặng','Ngày nhận'])].concat(r.map(x=>[g.name,g.giver==='Ông già Noel'?'Làng Yên':g.giver,x.name].concat(em?[x.email]:[],[stx(x),x.code||'',dt(x.given_at),dt(x.opened_at)])));
      const csv='﻿'+rows.map(z=>z.map(q).join(',')).join('\r\n');
      const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const l=el('a');l.href=u;l.download='danh-sach-qua-'+g.name.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^a-zA-Z0-9]+/g,'-').toLowerCase()+'.csv';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}));
    host.append(a);
  }
  // admin: nội dung thư mời nhà tài trợ theo mùa quà
  // 08/12: mốc mùa quà do admin gốc chọn (anyen_gift_settings). Ô trống là không giới hạn.
  // 08/12: mùa quà do admin gốc quản lý (anyen_gift_settings): số mùa, lời chúc của mùa, ngày cuối trao quà, bắt đầu mùa mới.
  // Mỗi tài khoản nhận một món trong một mùa. Duyệt là trao luôn (quà rời Túi An Yên, sang thông báo nhận quà).
  async function season(host,c){
    style();host.replaceChildren();
    let st;try{st=await call(c,'anyen_gift_settings_get')}catch(e){host.append(el('p','qg-msg',errText(e)));return}
    st=st||{};
    const f=el('div','qg-row');f.append(el('h4','','📅 Mùa tặng quà số '+(st.season||1)),
      el('p','qg-mut','Mỗi tài khoản nhận tối đa một món từ mỗi nguồn trong một mùa: một món Làng Yên theo ước nguyện, một món cho lời chúc hay, một món từ mỗi nhà tài trợ. Duyệt là trao luôn: quà rời Túi An Yên, sang thông báo nhận quà ở trang Tài khoản. Chỉ admin gốc lưu được.'));
    const m=el('p','qg-msg');
    // lời chúc của mùa
    const msg=el('textarea');msg.maxLength=300;msg.value=st.gift_message||'';msg.placeholder='Lời chúc gửi kèm quà mùa này';
    const fm=field('Lời chúc của mùa (gắn vào quà không có lời nhắn riêng)',msg);
    const am=el('div','qg-acts');am.append(b('Lưu lời chúc','p',async()=>{m.textContent='';try{st=await call(c,'anyen_gift_set_message',{p_message:msg.value})||st;m.textContent='Đã lưu lời chúc của mùa. Quà trao từ giờ mang lời chúc này.'}catch(e){m.textContent=errText(e)}}));
    // ngày cuối trao quà
    const award=el('input');award.type='date';award.value=st.award_until||'';award.style.colorScheme='dark';
    const fa=field('Ngày cuối trao quà (để trống: không giới hạn)',award);
    const aa=el('div','qg-acts');
    aa.append(b('Lưu ngày','',async()=>{m.textContent='';try{st=await call(c,'anyen_gift_settings_save',{p_earn_until:null,p_award_until:award.value||null,p_reveal_on:null})||st;m.textContent=award.value?'Đã lưu. Hết ngày '+award.value.split('-').reverse().join('/')+' không trao thêm quà.':'Đã lưu: trao quà không giới hạn ngày.'}catch(e){m.textContent=errText(e)}}),
      b('Không giới hạn','',()=>{award.value=''}),el('span','qg-mut','Hạn cuối có quà đặt riêng ở từng kho bên dưới.'));
    // mùa mới
    const an=el('div','qg-acts');an.style.marginTop='16px';
    an.append(b('🔄 Bắt đầu mùa tặng quà mới','d',async()=>{
      if(!confirm('Bắt đầu mùa tặng quà số '+((st.season||1)+1)+'?\n\n• Mọi tài khoản được nhận lại quà từ mỗi nguồn.\n• Quà đã duyệt mùa trước vẫn giữ trong thông báo của người nhận.\n• Quà mùa này chưa duyệt sẽ bị huỷ và về lại kho.\n• Điều ước được mở lại để nhận quà mùa mới.\n\nKhông hoàn tác được.'))return;
      m.textContent='';try{const r=await call(c,'anyen_gift_new_season',{p_message:msg.value});season(host,c).then(()=>{const x=host.querySelector('.qg-msg');if(x)x.textContent='Đã bắt đầu mùa số '+r.season+'.'+(r.cancelled?' Đã huỷ '+r.cancelled+' quà chưa duyệt của mùa trước, quà về lại kho.':'')})}catch(e){m.textContent=errText(e)}}));
    f.append(fm,am,fa,aa,an,m);host.append(f);
  }
  async function campaign(host,c){
    style();host.replaceChildren();
    let cp;try{cp=await call(c,'anyen_admin_get_campaign')}catch(e){host.append(el('p','qg-msg',errText(e)));return}
    cp=cp||{id:'',title:'',subject:'',body:'',link:'https://anyen.space/dong-hanh-giang-sinh.html'};
    const f=el('div','qg-row');f.append(el('h4','','✉️ Thư mời nhà tài trợ · '+(cp.title||'mùa quà mới')));
    f.append(el('p','qg-mut','Nút "Gửi lời mời" ở từng nhà tài trợ gửi thư này từ noreply@anyen.space. Đổi nội dung khi sang mùa quà mới. Người nhận bấm Trả lời thì thư về email của admin đã gửi.'));
    const det=el('details');det.append(el('summary','qg-mut','Sửa nội dung thư mời'));
    const inp=(v,max)=>{const x=el('input');x.value=v||'';x.maxLength=max;return x};
    const id=inp(cp.id,60),title=inp(cp.title,120),subj=inp(cp.subject,200),link=inp(cp.link,300);
    const body=el('textarea');body.maxLength=6000;body.value=cp.body||'';body.style.minHeight='220px';
    const m=el('p','qg-msg');
    det.append(field('Mã mùa quà (đổi mã khi sang mùa mới, ví dụ tet-2027)',id),field('Tên chương trình',title),field('Tiêu đề thư',subj),field('Nội dung thư (cách đoạn bằng một dòng trống)',body),field('Link lời mời đầy đủ',link));
    const a=el('div','qg-acts');a.append(b('Lưu nội dung','p',async()=>{m.textContent='';if(!/^https:\/\//.test(link.value.trim())){m.textContent='Link cần bắt đầu bằng https://';return}
      try{await call(c,'anyen_admin_save_campaign',{p_id:id.value.trim()||'mua-qua',p_title:title.value,p_subject:subj.value,p_body:body.value,p_link:link.value});m.textContent='Đã lưu nội dung thư mời.'}catch(e){m.textContent=errText(e)}}));
    det.append(a,m);f.append(det);host.append(f);
  }
  async function invite(c,email){
    const cfg=window.ANYEN_CONFIG||{};const {data}=await c.auth.getSession();const tok=data&&data.session&&data.session.access_token;
    const r=await fetch(cfg.supabaseUrl.replace(/\/$/,'')+'/functions/v1/send-sponsor-invite',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok,apikey:cfg.publishableKey||''},body:JSON.stringify({email})});
    const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error(j.error||'Chưa gửi được thư mời. Hàm gửi thư mời có thể chưa được cài trên máy chủ này.');return true;
  }
  // 07/12: admin gốc tạo sẵn tài khoản cho email nhà tài trợ đang được mời (Edge Function create-sponsor-account). email trống: mọi lời mời còn chờ
  async function createSponsor(c,email){
    const cfg=window.ANYEN_CONFIG||{};const {data}=await c.auth.getSession();const tok=data&&data.session&&data.session.access_token;
    const r=await fetch(cfg.supabaseUrl.replace(/\/$/,'')+'/functions/v1/create-sponsor-account',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok,apikey:cfg.publishableKey||''},body:JSON.stringify(email?{email}:{})});
    const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error(j.error||'Chưa tạo được tài khoản. Hàm tạo tài khoản nhà tài trợ có thể chưa được cài trên máy chủ.');
    const bad=(j.results||[]).filter(x=>x.status!=='sponsor');if(bad.length)throw new Error(bad.map(x=>x.email+': '+(x.error||'chưa xong')).join(' · '));return j.results||[];
  }
  // nhà tài trợ: lời người chơi gửi gian của mình (gian PINES: câu trả lời ở các chiếc lá). Chỉ tên hiển thị, không email.
  async function answers(host,c){
    style();host.replaceChildren();
    let r;try{r=await call(c,'anyen_sponsor_booth_answers')}catch(e){const m=errText(e);if(/chưa được gắn|Chưa có chức năng|does not exist|Could not find/i.test(m)){host.hidden=true;return}host.append(el('p','qg-msg',m));return}
    host.hidden=false;
    const f=el('div','qg-row');f.append(el('h4','','💬 Lời người chơi gửi gian của bạn'));
    if(!r||!r.length){f.append(el('p','qg-mut','Chưa có lời nào. Khi người chơi viết ở các chiếc lá trong gian của bạn, lời của họ sẽ hiện ở đây.'));host.append(f);return}
    const by=new Map();r.forEach(x=>{if(!by.has(x.player))by.set(x.player,{name:x.name,at:x.at,list:[]});by.get(x.player).list.push(x)});
    f.append(el('p','qg-mut',by.size+' người chơi · '+r.length+' câu trả lời. Người chơi đã được báo trước rằng lời của họ được gửi tới bạn, kèm tên hiển thị, không kèm email.'));
    by.forEach(p=>{const d=el('div');d.style.cssText='margin-top:12px;padding-top:10px;border-top:1px solid rgba(230,200,142,.2)';
      d.append(el('b','',p.name));d.append(el('span','qg-mut',' · '+dt(p.at)));
      p.list.slice().sort((a,b)=>a.item-b.item).forEach(x=>{const q=el('p','qg-mut',x.question);q.style.margin='8px 0 2px';const a=el('p','',x.answer);a.style.cssText='margin:0;white-space:pre-wrap';d.append(q,a)});
      f.append(d)});
    const a=el('div','qg-acts');a.append(b('⬇ Xuất Excel','p',()=>{
      const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
      const rows=[['Người chơi','Câu hỏi','Câu trả lời','Thời gian']].concat(r.map(x=>[x.name,x.question,x.answer,dt(x.at)]));
      const csv='﻿'+rows.map(z=>z.map(q).join(',')).join('\r\n');
      const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const l=el('a');l.href=u;l.download='loi-nguoi-choi.csv';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}));
    f.append(a);host.append(f);
  }
  window.anyenGiftUI={stock,award,recipients,campaign,season,invite,createSponsor,errText,answers,approvals};
})();
