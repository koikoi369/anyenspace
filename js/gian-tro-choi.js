/* LÀNG YÊN · Bốn gian mẫu ở hội chợ Xứ Yên (08/12/2026, người dùng dặn).
   g06 Ghép hình khám phá · g07 Săn tìm vật phẩm bí mật · g08 Thử thách trí nhớ · g09 Ném vòng nhận quà.
   Chạm vào gian (3D) hoặc nút gian (bản lite) thì mở một khung 2D đè lên trang để chơi; một độ khó, chủ yếu vui, không có thua.
   Mỗi gian theo Hành trình An Yên: một câu mở đầu nhẹ, chơi, rồi dòng "Mang Yên về đời thực". Bấm Dừng là xong hẳn.
   Thông tin gian (tên, logo, 3 hình sản phẩm, lời giới thiệu) do admin gốc nhập (supabase_gian_mau.sql, anyen_booths_public).
   Gian chưa có nhà tài trợ vẫn chơi bình thường với hình mặc định của Làng Yên, chỉ không có quà.
   Có nhà tài trợ: chơi xong gọi window.anyenGifts.boothComplete(slot) (một món mỗi nguồn mỗi mùa, chờ duyệt).
   Dùng chung cho Xứ Yên 3D (js/snow3d.js) và bản lite (js/gian-2d.js). Tệp chỉ tải khi chạm vào gian.
   Thử: anyenGianGame.open('g06') · anyenGianGame.info() */
(function(){
  if(window.anyenGianGame)return;
  const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const journal=(quote,title)=>window.dispatchEvent(new CustomEvent('anyen-journal-add',{detail:{lake:'Xứ Yên',quote:String(quote).slice(0,400),at:Date.now(),title:String(title).slice(0,40)}}));
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const reduce=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})();

  // ---------- bốn gian ----------
  const SLOTS={
    g06:{no:'06',game:'puzzle',color:'#c0607e',light:'#f8dde5',icon:'🧩',title:'Ghép hình khám phá',
      open:'Từng mảnh nhỏ, đặt đúng chỗ, bức tranh sẽ tự hiện ra. Không cần vội.',
      how:'Kéo từng mảnh vào khung, hoặc chạm một mảnh rồi chạm vào ô.',
      home:'Hôm nay, hoàn thành một việc nhỏ còn dang dở, từng bước một, như ghép từng mảnh.'},
    g07:{no:'07',game:'hunt',color:'#7a828a',light:'#e3e5e8',icon:'🔍',title:'Săn tìm vật phẩm bí mật',
      open:'Nhìn chậm lại một chút. Những điều đẹp thường nằm ngay trước mắt.',
      how:'Mỗi lượt là một cảnh ngẫu nhiên trong ba cảnh. Tìm đủ ba vật đang nấp trong cảnh, thấy thì chạm vào.',
      home:'Trên đường về, tìm ba điều đẹp quanh bạn mà thường ngày bạn vẫn đi qua.'},
    g08:{no:'08',game:'memory',color:'#b8862a',light:'#f7e8b8',icon:'🃏',title:'Thử thách trí nhớ',
      open:'Lật từng thẻ, nhớ nhẹ nhàng. Không tính giờ, không tính lượt.',
      how:'Lật hai thẻ một lần. Hai thẻ giống nhau thì giữ mở; khác nhau thì úp lại.',
      home:'Tối nay, nhớ lại ba khoảnh khắc dễ chịu trong ngày trước khi ngủ.'},
    g09:{no:'09',game:'rings',color:'#4a86b8',light:'#dbeaf6',icon:'⭕',title:'Ném vòng nhận quà',
      open:'Thở ra, thả lỏng tay, rồi ném thật nhẹ nhàng.',
      how:'Khay có 3 vòng. Mỗi lượt chọn 1 vòng rồi ném vào cột có cùng biểu tượng. Ba lượt là xong.',
      home:'Lần tới việc không như ý, thở ra một hơi rồi thử lại thật nhẹ nhàng.'}};

  // ---------- hình mặc định của Làng Yên (gian chưa có nhà tài trợ) ----------
  const ART={};
  function art(kind){if(ART[kind])return ART[kind];const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');const W=512;
    const round=(x,y,w,h,r,fill)=>{g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fillStyle=fill;g.fill()};
    if(kind==='scene'){const sky=g.createLinearGradient(0,0,0,W);sky.addColorStop(0,'#0e2236');sky.addColorStop(.6,'#24486a');sky.addColorStop(1,'#cfe0ea');g.fillStyle=sky;g.fillRect(0,0,W,W);
      for(const [y,col] of [[120,'rgba(110,230,170,.35)'],[160,'rgba(140,120,230,.25)']]){g.strokeStyle=col;g.lineWidth=46;g.beginPath();g.moveTo(-20,y+40);for(let x=0;x<=W+40;x+=40)g.lineTo(x,y+Math.sin(x/70)*30);g.stroke()}
      g.fillStyle='#fff';for(let i=0;i<60;i++){const x=(i*97)%W,y=(i*53)%230;g.globalAlpha=.4+(i%5)*.12;g.fillRect(x,y,2,2)}g.globalAlpha=1;
      g.fillStyle='#e9f1f6';g.beginPath();g.moveTo(0,380);g.quadraticCurveTo(160,330,300,370);g.quadraticCurveTo(420,400,W,350);g.lineTo(W,W);g.lineTo(0,W);g.fill();
      const pine=(x,y,s)=>{g.fillStyle='#24473a';for(let k=0;k<3;k++){g.beginPath();g.moveTo(x,y-s*(1.1-k*.32));g.lineTo(x-s*(.5-k*.08),y-s*(.35-k*.3));g.lineTo(x+s*(.5-k*.08),y-s*(.35-k*.3));g.fill()}g.fillStyle='#fff';g.beginPath();g.moveTo(x,y-s*1.1);g.lineTo(x-s*.18,y-s*.82);g.lineTo(x+s*.18,y-s*.82);g.fill()};
      [[40,400,90],[110,390,120],[440,380,110],[490,400,80],[380,410,70]].forEach(p=>pine(...p));
      round(210,300,120,90,6,'#8a5a3a');g.fillStyle='#f4f8fb';g.beginPath();g.moveTo(196,306);g.lineTo(270,250);g.lineTo(344,306);g.fill();round(256,340,26,50,3,'#5a3a24');round(226,322,22,20,3,'#ffd58a');round(296,322,22,20,3,'#ffd58a');
      g.fillStyle='#fff';g.font='bold 38px Georgia,serif';g.textAlign='center';g.fillText('Xứ Yên',W/2,470)}
    else if(kind==='logo'){round(0,0,W,W,120,'#f5ecd8');g.fillStyle='#2f5a48';g.beginPath();g.ellipse(256,210,70,120,-.5,0,7);g.fill();g.strokeStyle='#f5ecd8';g.lineWidth=8;g.beginPath();g.moveTo(205,300);g.quadraticCurveTo(250,210,300,130);g.stroke();
      g.fillStyle='#2f5a48';g.font='bold 64px Georgia,serif';g.textAlign='center';g.fillText('Làng Yên',256,420)}
    else{const bg={gift:'#f3e2d8',star:'#dfe7f1',cone:'#e3ecdf',flake:'#e8eef3'}[kind]||'#eee';round(0,0,W,W,60,bg);
      if(kind==='gift'){round(126,226,260,190,14,'#b8322c');round(110,180,292,62,12,'#c9443a');round(236,180,40,236,4,'#f2d27a');round(110,198,292,26,4,'#f2d27a');
        g.fillStyle='#f2d27a';for(const s of [-1,1]){g.beginPath();g.ellipse(256+s*44,160,48,26,s*.5,0,7);g.fill()}g.beginPath();g.arc(256,170,18,0,7);g.fill()}
      if(kind==='star'){g.fillStyle='#e8b93a';g.beginPath();for(let i=0;i<10;i++){const r=i%2?78:170,a=-Math.PI/2+i*Math.PI/5;g.lineTo(256+Math.cos(a)*r,270+Math.sin(a)*r)}g.closePath();g.fill();g.fillStyle='#f6dc8a';g.beginPath();g.arc(256,270,40,0,7);g.fill()}
      if(kind==='flake'){g.strokeStyle='#5d7d96';g.lineWidth=16;g.lineCap='round';for(let i=0;i<6;i++){const a=i*Math.PI/3;g.beginPath();g.moveTo(256,256);g.lineTo(256+Math.cos(a)*170,256+Math.sin(a)*170);g.stroke();for(const d of [80,130]){const bx=256+Math.cos(a)*d,by=256+Math.sin(a)*d;for(const s2 of [-1,1]){g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(a+s2*.8)*44,by+Math.sin(a+s2*.8)*44);g.stroke()}}}}
      if(kind==='cone'){for(let row=0;row<7;row++){const n=row<4?row+2:9-row,y=130+row*40;for(let i=0;i<n;i++){const x=256+(i-(n-1)/2)*44;g.fillStyle=row%2?'#8a5a34':'#a06a3c';g.beginPath();g.ellipse(x,y,26,22,0,0,7);g.fill();g.fillStyle='#6e4426';g.beginPath();g.ellipse(x,y+8,16,8,0,0,7);g.fill()}}
        g.fillStyle='#3f6f52';g.beginPath();g.moveTo(256,90);g.lineTo(220,40);g.lineTo(292,40);g.fill()}}
    return ART[kind]=c.toDataURL('image/png')}

  // ---------- dữ liệu gian ----------
  let cache=null,cacheAt=0;
  async function client(){for(let i=0;i<20&&!window.anyenAuthClient;i++)await new Promise(r=>setTimeout(r,200));if(!window.anyenAuthClient)return null;try{return await window.anyenAuthClient()}catch(e){return null}}
  async function info(force){if(cache&&!force&&Date.now()-cacheAt<60000)return cache;const out={};
    try{const c=await client();if(c){const {data,error}=await c.rpc('anyen_booths_public');if(!error&&Array.isArray(data))data.forEach(b=>{out[b.slot]=b})}}catch(e){}
    cache=out;cacheAt=Date.now();return out}
  function view(slot,b){const S=SLOTS[slot],has=!!(b&&b.name);const imgs=(b&&b.imgs||[]).map(x=>x||null);
    /* 08/12 (người dùng dặn): gian chưa có nhà tài trợ ghi tên trò chơi, để trống logo */
    return {slot,S,sponsor:has,gift:!!(b&&b.gift),name:has?b.name:S.title,intro:has?(b.intro||''):'Mời bạn chơi cho vui.',
      website:has&&b.website||'',logo:has&&b.logo||'',
      imgs:[imgs[0]||(has?b.logo:null)||(S.game==='puzzle'?art('scene'):art('gift')),imgs[1]||art('star'),imgs[2]||art('cone')],
      puzzleImg:imgs[0]||art('scene')}}

  // ---------- khung ----------
  const CSS=`.gt{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(6,14,20,.72);opacity:0;transition:opacity .25s;font-family:inherit;color:#f6efe0}
.gt.on{opacity:1}.gt *{box-sizing:border-box}
.gt-c{position:relative;width:min(560px,96vw);max-height:94vh;overflow:auto;background:linear-gradient(180deg,#1d2a30,#13201f);border:1px solid rgba(230,200,142,.45);border-radius:22px;padding:16px 16px 18px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.gt-top{display:flex;align-items:center;gap:10px;margin:0 0 10px}.gt-no{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:#f5ecd8;color:#2a2a2a;font-size:15px}
.gt-ttl{flex:1;min-width:0}.gt-ttl b{display:block;font-size:17px;line-height:1.25}.gt-ttl small{opacity:.8;font-size:12.5px}
.gt-stop{flex:none;border:1px solid rgba(230,200,142,.6);background:transparent;color:#f6e7c8;border-radius:16px;padding:7px 12px;font:inherit;font-size:13.5px;cursor:pointer;min-height:38px}
.gt-brand{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.06);border-radius:16px;padding:10px;margin:6px 0 10px}.gt-brand img{width:64px;height:64px;object-fit:contain;border-radius:12px;background:#f5ecd8;flex:none}
.gt-brand b{display:block;font-size:15.5px}.gt-brand p{margin:2px 0 0;font-size:13px;opacity:.85;line-height:1.4}
.gt p{line-height:1.5}.gt-open{font-size:15px;font-style:italic;opacity:.95;margin:8px 0}.gt-how{font-size:13px;opacity:.8;margin:4px 0 10px}
.gt-rw{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px}.gt-rw button,.gt-rw a{border:1px solid rgba(230,200,142,.6);background:rgba(255,255,255,.06);color:#f6efe0;border-radius:18px;padding:10px 18px;font:inherit;font-size:14.5px;cursor:pointer;min-height:44px;text-decoration:none;display:inline-flex;align-items:center}
.gt-rw .go{background:var(--gc);border-color:#e6c88e;color:#fff}
.gt-gift{font-size:14px;margin:10px 0 0;text-align:center;min-height:1em}.gt-home{margin:12px 0 0;padding:10px 12px;border-radius:14px;background:rgba(230,200,142,.12);font-size:14px}.gt-home b{color:#f2dca8}
.gt-msg{text-align:center;font-size:14px;min-height:1.6em;margin:8px 0 0;opacity:.95}
.gt-board{position:relative;margin:0 auto;border-radius:12px;overflow:hidden;background:rgba(255,255,255,.08);display:grid;gap:2px;touch-action:none}
.gt-cell{background:rgba(255,255,255,.07);outline:1px dashed rgba(255,255,255,.18);outline-offset:-1px;background-repeat:no-repeat}
.gt-cell.hi{outline:2px solid #f2dca8}.gt-tray{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px auto 0;touch-action:none}
.gt-pc{border-radius:6px;background-repeat:no-repeat;cursor:grab;box-shadow:0 2px 6px rgba(0,0,0,.4);touch-action:none}.gt-pc.sel{outline:3px solid #f2dca8}.gt-pc.drag{position:fixed;z-index:2147483001;pointer-events:none;opacity:.9}
.gt-shake{animation:gtSh .35s}@keyframes gtSh{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.gt-want{display:flex;gap:10px;justify-content:center;margin:4px 0 10px}.gt-want span{position:relative;width:54px;height:54px;border-radius:12px;background:#f5ecd8;display:grid;place-items:center;overflow:hidden}
.gt-want img{width:46px;height:46px;object-fit:contain}.gt-want span.ok::after{content:'✓';position:absolute;inset:0;display:grid;place-items:center;background:rgba(47,90,72,.75);color:#fff;font-size:26px;font-weight:700}
.gt-shelf{position:relative;margin:0 auto;border-radius:14px;background:linear-gradient(180deg,#f3ead8,#e7d8bc);overflow:hidden;touch-action:manipulation}
.gt-shelf i.pl{position:absolute;left:4%;right:4%;height:8px;background:#b98a5c;border-radius:3px;box-shadow:0 3px 4px rgba(0,0,0,.25)}
.gt-it{position:absolute;transform:translate(-50%,-100%);border:0;background:none;padding:0;cursor:pointer;line-height:1;font-size:30px;min-width:40px;min-height:40px;display:grid;place-items:end center}
.gt-it img{width:40px;height:40px;object-fit:contain;border-radius:8px;opacity:.95}.gt-it.found{animation:gtGlow .9s forwards}
@keyframes gtGlow{0%{filter:drop-shadow(0 0 0 #ffd58a)}50%{filter:drop-shadow(0 0 14px #ffd58a);transform:translate(-50%,-110%) scale(1.25)}100%{opacity:0;transform:translate(-50%,-140%) scale(.6)}}
.gt-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 auto;max-width:420px}
.gt-card{position:relative;aspect-ratio:3/4;border:0;padding:0;background:none;cursor:pointer;perspective:600px}
.gt-card>span{position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;-webkit-backface-visibility:hidden;transition:transform .45s;display:grid;place-items:center}
.gt-card .bk{background:var(--gc);border:2px solid rgba(255,255,255,.55);color:rgba(255,255,255,.75);font-size:26px}
.gt-card .fc{background:#f5ecd8;transform:rotateY(180deg)}.gt-card .fc img{width:80%;height:80%;object-fit:contain}
.gt-card.up .bk{transform:rotateY(180deg)}.gt-card.up .fc{transform:rotateY(360deg)}.gt-card.ok .fc{box-shadow:0 0 0 3px #f2dca8}
.gt-range{position:relative;margin:0 auto;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#22384a,#405f74 55%,#e9f0f3 56%,#dbe5ea);touch-action:none;user-select:none}
.gt-peg{position:absolute;transform:translate(-50%,0);display:flex;flex-direction:column;align-items:center}
.gt-peg .tg{width:52px;height:52px;border-radius:50%;background:#f5ecd8;border:3px solid #d6b878;display:grid;place-items:center;overflow:hidden;font-size:26px}.gt-peg .tg img{width:40px;height:40px;object-fit:contain}
.gt-peg .st{width:8px;height:34px;background:#d6b878}.gt-peg .bs{width:60px;height:22px;border-radius:8px;background:#e0b45c;box-shadow:inset 0 -5px 0 rgba(0,0,0,.15)}
.gt-peg.hit .tg{box-shadow:0 0 18px 6px rgba(255,213,138,.8)}
.gt-ring{position:absolute;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:9px solid var(--gc);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5),0 3px 6px rgba(0,0,0,.35);pointer-events:none}
.gt-ring.fly{transition:left .6s cubic-bezier(.2,.7,.3,1),top .6s cubic-bezier(.3,-.4,.5,1),transform .6s}
.gt-left{position:absolute;left:10px;bottom:10px;font-size:13px;color:#24384a;background:rgba(255,255,255,.75);border-radius:10px;padding:3px 8px}
.gt-reveal{display:block;width:min(260px,70vw);margin:6px auto;border-radius:14px;background:#f5ecd8}
@keyframes gtPop{from{transform:scale(1.6);opacity:0}to{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){.gt,.gt-card>span,.gt-ring.fly{transition:none}.gt-it.found,.gt-shake{animation:none}}`;

  let root=null,card=null,cur=null,cleanup=[],lastFocus=null;
  const $=s=>card&&card.querySelector(s);
  function close(){cleanup.forEach(f=>{try{f()}catch(e){}});cleanup=[];if(root){root.remove();root=null;card=null}document.removeEventListener('keydown',onKey);cur=null;
    try{window.dispatchEvent(new CustomEvent('anyen-gian-close'))}catch(e){}if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
  function onKey(e){if(e.key==='Escape')close()}
  function frame(v,body){const S=v.S;card.style.setProperty('--gc',S.color);if(S.game!=='hunt'&&S.game!=='rings')card.style.width='';
    card.innerHTML='<div class="gt-top"><span class="gt-no" style="background:'+S.light+'">'+S.no+'</span><div class="gt-ttl"><b>'+S.icon+' '+esc(S.title)+'</b><small>'+(v.sponsor?'Gian '+esc(v.name):'Gian '+S.no+' · Hội chợ Xứ Yên')+'</small></div><button type="button" class="gt-stop" data-x>Dừng</button></div>'+body;
    card.querySelector('[data-x]').onclick=close}
  const brand=v=>'<div class="gt-brand">'+(v.logo?'<img alt="" src="'+esc(v.logo)+'">':'')+'<div>';
  function intro(v){const S=v.S;
    frame(v,brand(v)+'<b>'+esc(v.name)+'</b>'+(v.intro?'<p>'+esc(v.intro)+'</p>':'')+'</div></div>'
      +'<p class="gt-open">'+esc(S.open)+'</p><p class="gt-how">'+esc(S.how)+'</p>'
      +(v.gift?'<p class="gt-how">🎁 Chơi xong, '+esc(v.name)+' gửi bạn một món quà nhỏ (cần đăng nhập bằng email).</p>':'')
      +'<div class="gt-rw"><button type="button" class="go" data-go>Bắt đầu</button><button type="button" data-x2>Để sau</button></div>');
    $('[data-go]').onclick=()=>GAMES[S.game](v);$('[data-x2]').onclick=close;setTimeout(()=>{const b=$('[data-go]');if(b)b.focus()},50)}
  function finish(v,line){const S=v.S;card.style.width='';
    frame(v,'<p style="text-align:center;font-size:17px;margin:4px 0">✨ '+esc(line||'Bạn đã hoàn thành!')+'</p>'
      +'<img class="gt-reveal" alt="'+esc(v.name)+'" src="'+esc(S.game==='puzzle'?v.puzzleImg:S.game==='rings'?'img/gian/vong-nen.webp':S.game==='hunt'?'img/gian/tim-'+(lastScene+1)+'.webp':v.imgs[0])+'">'
      +brand(v)+'<b>'+esc(v.name)+'</b>'+(v.intro?'<p>'+esc(v.intro)+'</p>':'')
      +(v.website?'<p><a href="'+esc(v.website)+'" target="_blank" rel="noopener" style="color:#f2dca8">Xem thêm về '+esc(v.name)+' ↗</a></p>':'')+'</div></div>'
      +'<p class="gt-gift"></p><p class="gt-home"><b>Mang Yên về đời thực:</b> '+esc(S.home)+'</p>'
      +'<div class="gt-rw"><button type="button" data-again>Chơi lại</button><button type="button" class="go" data-done>Xong</button></div>');
    $('[data-again]').onclick=()=>GAMES[S.game](v);$('[data-done]').onclick=close;
    journal(S.icon+' '+S.title+' ở gian '+v.name+', Hội Chợ Giáng Sinh Xứ Yên. '+S.home,S.title);
    if(v.gift)gift(v)}
  function gift(v){const put=h=>{const n=$('.gt-gift');if(n)n.innerHTML=h};
    if(!window.anyenGifts||!window.anyenGifts.boothComplete){put('');return}
    put('<span style="opacity:.8">Đang gửi quà…</span>');
    window.anyenGifts.boothComplete(v.slot).then(r=>{const st=r&&r.status;
      if(st==='awarded'){put('🎁 <b>'+esc(r.giver||v.name)+'</b> gửi bạn <b>'+esc(((r.emoji||'')+' '+(r.name||'')).trim())+'</b>. Bạn đã có phần quà từ nhà tài trợ trong Túi An Yên, theo dõi thông tin để nhận quà nhé.');try{window.anyenGifts.refresh&&window.anyenGifts.refresh()}catch(e){}}
      else if(st==='login')put('<a href="account.html" style="color:#f2dca8">Đăng nhập bằng email</a> để nhận quà của '+esc(v.name)+' vào Túi An Yên.');
      else if(st==='has_gift')put('<span style="opacity:.85">🎁 Mùa này bạn đã nhận quà của gian này rồi. Cảm ơn bạn đã ghé lại.</span>');
      else put('<span style="opacity:.85">Cảm ơn bạn đã dành một chút thời gian ở gian.</span>')},()=>put(''))}
  const fit=()=>Math.min(340,Math.floor(Math.min(window.innerWidth*.86,window.innerHeight*.5)));

  // ---------- 1. ghép hình 9 mảnh ----------
  function puzzle(v){const N=3,B=fit(),s=Math.floor((B-2*(N-1))/N),pc=Math.min(s,Math.floor((Math.min(window.innerWidth*.9,520)-40)/5));
    frame(v,'<p class="gt-how">'+esc(v.S.how)+'</p><div class="gt-board" style="width:'+(s*N+2*(N-1))+'px;grid-template-columns:repeat('+N+','+s+'px)"></div><div class="gt-tray"></div><p class="gt-msg"></p>');
    const board=$('.gt-board'),tray=$('.gt-tray'),msg=$('.gt-msg'),url='url("'+String(v.puzzleImg).replace(/"/g,'%22')+'")';let placed=0,sel=null;
    const cells=[];for(let i=0;i<N*N;i++){const c=document.createElement('div');c.className='gt-cell';c.style.height=s+'px';c.dataset.i=i;board.appendChild(c);cells.push(c)}
    const bgFor=(el,i,sz)=>{el.style.backgroundImage=url;el.style.backgroundSize=(sz*N)+'px '+(sz*N)+'px';el.style.backgroundPosition=(-(i%N)*sz)+'px '+(-Math.floor(i/N)*sz)+'px'};
    const place=(p,c)=>{if(+c.dataset.i!==+p.dataset.i||c.dataset.done){p.classList.add('gt-shake');setTimeout(()=>p.classList.remove('gt-shake'),360);msg.textContent='Mảnh này thuộc một ô khác, thử chỗ khác nhé.';return}
      c.dataset.done=1;bgFor(c,+c.dataset.i,s);p.remove();sel=null;placed++;msg.textContent=placed<N*N?'Đẹp lắm. Còn '+(N*N-placed)+' mảnh.':'';
      if(placed===N*N)setTimeout(()=>finish(v,'Bức tranh đã hiện ra trọn vẹn.'),500)};
    shuffle([...Array(N*N).keys()]).forEach(i=>{const p=document.createElement('div');p.className='gt-pc';p.dataset.i=i;p.style.width=p.style.height=pc+'px';bgFor(p,i,pc);p.setAttribute('role','button');p.setAttribute('aria-label','Mảnh ghép');tray.appendChild(p);
      let ghost=null,sx=0,sy=0,moved=false;
      p.addEventListener('pointerdown',e=>{e.preventDefault();sx=e.clientX;sy=e.clientY;moved=false;p.setPointerCapture&&p.setPointerCapture(e.pointerId)});
      p.addEventListener('pointermove',e=>{if(!p.hasPointerCapture||!p.hasPointerCapture(e.pointerId))return;if(!moved&&Math.hypot(e.clientX-sx,e.clientY-sy)<8)return;moved=true;
        if(!ghost){ghost=p.cloneNode();ghost.classList.add('drag');document.body.appendChild(ghost);p.style.opacity=.3}ghost.style.left=(e.clientX-pc/2)+'px';ghost.style.top=(e.clientY-pc/2)+'px'});
      p.addEventListener('pointerup',e=>{if(ghost){ghost.remove();ghost=null;p.style.opacity=1;const t=document.elementFromPoint(e.clientX,e.clientY);const c=t&&t.closest&&t.closest('.gt-cell');if(c)place(p,c);return}
        if(!moved){if(sel)sel.classList.remove('sel');sel=sel===p?null:p;if(sel){sel.classList.add('sel');msg.textContent='Giờ chạm vào ô bạn nghĩ mảnh này thuộc về.'}}});
      p.addEventListener('pointercancel',()=>{if(ghost){ghost.remove();ghost=null;p.style.opacity=1}})});
    cells.forEach(c=>c.addEventListener('click',()=>{if(sel)place(sel,c)}))}

  // ---------- 2. săn tìm: 3 cảnh, mỗi lượt chọn ngẫu nhiên một cảnh, tìm 3 vật (08/12, người dùng dặn, cảnh theo ảnh người dùng gửi) ----------
  // Toạ độ vùng chạm tính theo ảnh xem ở cỡ 1780×484 (cảnh gốc 880×232 cắt vào 5 px); quả thông và chuông được giấu thêm vào cảnh (ảnh *-an.png)
  const P=(x0,y0,x1,y1)=>[(x0/2-5)/8.8,(y0/2-5)/2.32,(x1/2-5)/8.8,(y1/2-5)/2.32];
  const SCENES=[
    {img:'img/gian/tim-1.webp',name:'Chợ Giáng sinh',find:[
      {k:'qua',t:'Hộp quà',hot:[P(635,330,825,480),P(815,400,905,480),P(1485,340,1615,445),P(1040,255,1155,345),P(970,285,1040,345)]},
      {k:'sao',t:'Ngôi sao',hot:[P(925,65,995,140)]},
      {k:'thong',t:'Quả thông',hide:[1428,430,38],hot:[P(1400,400,1460,462)]}]},
    {img:'img/gian/tim-2.webp',name:'Bên lò sưởi',find:[
      {k:'tat',t:'Tất Giáng sinh',hot:[P(480,155,595,335),P(572,155,680,335)]},
      {k:'coc',t:'Cốc ca cao',hot:[P(1040,340,1180,460)]},
      {k:'gau',t:'Gấu bông',hot:[P(1360,240,1535,445)]}]},
    {img:'img/gian/tim-3.webp',name:'Đêm tuyết',find:[
      {k:'den',t:'Đèn lồng',hot:[P(1250,215,1410,460)]},
      {k:'no',t:'Chiếc nơ',hot:[P(545,160,665,258)]},
      {k:'chuong',t:'Chiếc chuông',hide:[196,206,40],hot:[P(166,176,226,246)]}]}];
  let lastScene=-1;
  function hunt(v){let si=Math.floor(Math.random()*3);if(si===lastScene)si=(si+1+Math.floor(Math.random()*2))%3;lastScene=si;const SC=SCENES[si];
    card.style.width='min(980px,96vw)';
    const H=Math.round(Math.max(200,Math.min(290,window.innerHeight*.4))),W=Math.round(H*880/232);
    frame(v,'<p class="gt-how">Cảnh: <b>'+esc(SC.name)+'</b>. Tìm đủ 3 vật dưới đây, thấy thì chạm vào nhé.'+(W>window.innerWidth*.9?' Vuốt ngang để xem hết cảnh.':'')+'</p>'
      +'<div class="gt-want">'+SC.find.map((f,i)=>'<span data-w="'+i+'" title="'+esc(f.t)+'"><img alt="'+esc(f.t)+'" src="img/gian/tim-'+f.k+'.webp"></span>').join('')+'</div>'
      +'<div class="gt-scroll" style="overflow-x:auto;overflow-y:hidden;border-radius:14px;-webkit-overflow-scrolling:touch"><div class="gt-scene" style="position:relative;width:'+W+'px;height:'+H+'px;margin:0 auto;cursor:pointer;touch-action:pan-x">'
      +'<img alt="Cảnh '+esc(SC.name)+'" src="'+SC.img+'" draggable="false" style="width:100%;height:100%;display:block;border-radius:14px;user-select:none;-webkit-user-select:none"></div></div><p class="gt-msg"></p>');
    const sc=$('.gt-scene'),msg=$('.gt-msg');let found=0;const got=[];
    SC.find.forEach(f=>{if(!f.hide)return;const [x,y,sz]=f.hide,im=document.createElement('img');im.alt='';im.src='img/gian/tim-'+f.k+'-an.png';
      im.style.cssText='position:absolute;pointer-events:none;width:'+(sz/17.8)+'%;left:'+((x/2-5)/8.8)+'%;top:'+((y/2-5)/2.32)+'%;transform:translate(-50%,-50%) rotate('+(f.k==='thong'?-18:12)+'deg);opacity:.96;filter:saturate(.9) brightness(.95)';sc.appendChild(im)});
    const mark=(r)=>{const m=document.createElement('span');m.style.cssText='position:absolute;pointer-events:none;border:3px solid #ffd58a;border-radius:50%;box-shadow:0 0 14px 4px rgba(255,213,138,.8);left:'+r[0]+'%;top:'+r[1]+'%;width:'+(r[2]-r[0])+'%;height:'+(r[3]-r[1])+'%;'+(reduce?'':'animation:gtPop .5s')+'';sc.appendChild(m)};
    sc.addEventListener('click',e=>{const b=sc.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*100,py=(e.clientY-b.top)/b.height*100,pad=1.2;
      for(let i=0;i<SC.find.length;i++){if(got[i])continue;const r=SC.find[i].hot.find(h=>px>=h[0]-pad&&px<=h[2]+pad&&py>=h[1]-pad*2&&py<=h[3]+pad*2);
        if(r){got[i]=1;found++;mark(r);const w=$('[data-w="'+i+'"]');if(w)w.classList.add('ok');msg.textContent=found<3?'Tìm thấy '+SC.find[i].t.toLowerCase()+'! Còn '+(3-found)+' vật.':'';
          if(found===3)setTimeout(()=>finish(v,'Bạn đã tìm đủ ba vật trong cảnh '+SC.name+'.'),900);return}}
      msg.textContent='Chưa phải rồi, nhìn chậm lại một chút nhé.'})}

  // ---------- 3. lật thẻ 4 cặp ----------
  function memory(v){const faces=[v.logo||art('flake'),...v.imgs];
    frame(v,'<p class="gt-how">'+esc(v.S.how)+'</p><div class="gt-cards"></div><p class="gt-msg"></p>');
    const box=$('.gt-cards'),msg=$('.gt-msg');let open=[],lock=false,pairs=0;
    shuffle([0,1,2,3,0,1,2,3]).forEach(k=>{const b=document.createElement('button');b.type='button';b.className='gt-card';b.dataset.k=k;b.setAttribute('aria-label','Thẻ úp');
      b.innerHTML='<span class="bk">❀</span><span class="fc"><img alt="" src="'+esc(faces[k])+'"></span>';
      b.onclick=()=>{if(lock||b.classList.contains('up'))return;b.classList.add('up');b.setAttribute('aria-label','Thẻ đã lật');open.push(b);if(open.length<2)return;
        const [a,c]=open;open=[];if(a.dataset.k===c.dataset.k){a.classList.add('ok');c.classList.add('ok');pairs++;msg.textContent=pairs<4?'Một cặp! Còn '+(4-pairs)+' cặp.':'';if(pairs===4)setTimeout(()=>finish(v,'Bạn đã tìm đủ bốn cặp thẻ.'),700)}
        else{lock=true;msg.textContent='Chưa giống, nhớ chỗ của chúng nhé.';setTimeout(()=>{a.classList.remove('up');c.classList.remove('up');a.setAttribute('aria-label','Thẻ úp');c.setAttribute('aria-label','Thẻ úp');lock=false},850)}};box.appendChild(b)})}

  // ---------- 4. ném vòng (08/12, người dùng dặn, theo ảnh người dùng gửi) ----------
  // Khay có 3 vòng: hộp quà, ngôi sao, quả thông. Mỗi lượt chọn 1 vòng rồi vuốt lên (bấm Phóng hoặc chạm cột) về cột cùng biểu tượng.
  // 3 lượt là xong. Phóng nhầm cột chỉ nhắc nhẹ, không mất lượt. Không dùng hình sản phẩm.
  const RK=[{k:'qua',t:'hộp quà',c:'#d0322c',x:18.8},{k:'sao',t:'ngôi sao',c:'#3f8a3a',x:49.8},{k:'thong',t:'quả thông',c:'#e0a41c',x:80.8}];
  const RCSS=`.gr-wrap{position:relative;margin:0 auto;user-select:none;-webkit-user-select:none}
.gr-bg{position:relative;width:100%;aspect-ratio:1040/416;border-radius:14px;overflow:hidden;background:url(img/gian/vong-nen.webp) center/cover;cursor:pointer}
.gr-post{position:absolute;top:0;bottom:0;width:24%;transform:translateX(-50%)}.gr-post.lit{box-shadow:inset 0 0 0 3px rgba(255,213,138,.0);background:radial-gradient(ellipse at 50% 30%,rgba(255,230,160,.35),transparent 60%)}
.gr-tray{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 10px;margin:10px auto 0;padding:10px;border-radius:16px;background:linear-gradient(180deg,#9a6a40,#7a5030);box-shadow:inset 0 2px 0 rgba(255,255,255,.25);touch-action:none}.gr img{pointer-events:none;-webkit-user-drag:none}
.gr{position:relative;width:100%;max-width:120px;aspect-ratio:1/.62;margin:0 auto;border:0;background:none;padding:0;cursor:pointer;touch-action:none}
.gr .ri{position:absolute;inset:4% 6% 12%;border-radius:50%;-webkit-mask:radial-gradient(farthest-side,transparent 56%,#000 58%);mask:radial-gradient(farthest-side,transparent 56%,#000 58%);transform:rotateX(42deg)}
.gr .bd{position:absolute;left:50%;bottom:0;width:38%;aspect-ratio:1;transform:translateX(-50%);border-radius:50%;background:#f5ecd8;border:3px solid #e6c88e;display:grid;place-items:center;overflow:hidden}
.gr .bd img{width:78%;height:78%;object-fit:contain}
.gr.sel{filter:drop-shadow(0 0 10px #ffd58a)}.gr.sel .bd{border-color:#fff}.gr.used{visibility:hidden}
.gr.fly{position:fixed;z-index:2147483002;margin:0;transition:left .7s cubic-bezier(.2,.7,.3,1),top .7s cubic-bezier(.3,-.5,.5,1),width .7s,transform .7s;pointer-events:none}
.gr-land{position:absolute;width:14%;aspect-ratio:1/.42;transform:translate(-50%,-50%);border-radius:50%;-webkit-mask:radial-gradient(farthest-side,transparent 60%,#000 63%);mask:radial-gradient(farthest-side,transparent 60%,#000 63%);pointer-events:none}
.gr-steps{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin:10px 0 0;font-size:13px}
.gr-steps span{padding:6px 10px;border-radius:14px;background:rgba(255,255,255,.07);opacity:.6}.gr-steps span.on{opacity:1;background:rgba(230,200,142,.22);outline:1px solid #e6c88e}
.gr-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
.gr-turn{padding:6px 12px;border-radius:12px;background:#f5ecd8;color:#7a2a22;font-weight:700;font-size:15px}
.gr-go{border:0;border-radius:18px;padding:10px 18px;min-height:44px;font:inherit;font-size:15px;color:#fff;background:#b8322c;cursor:pointer}.gr-go[disabled]{opacity:.45;cursor:default}
@media(prefers-reduced-motion:reduce){.gr.fly{transition:none}}`;
  function rings(v){if(!document.getElementById('grCss')){const st=document.createElement('style');st.id='grCss';st.textContent=RCSS;document.head.appendChild(st)}
    card.style.width='min(760px,96vw)';
    const ringHTML=(r,i)=>'<button type="button" class="gr" data-i="'+i+'" data-k="'+r.k+'" aria-label="Vòng '+r.t+'"><span class="ri" style="background:repeating-conic-gradient('+r.c+' 0 18deg,#fff8ec 18deg 36deg)"></span><span class="bd"><img alt="" draggable="false" src="img/gian/tim-'+r.k+'.webp"></span></button>';
    const pool=shuffle([0,1,2]).map(n=>RK[n]);
    frame(v,'<p class="gt-how">Chọn 1 vòng, rồi vuốt lên để ném vào cột có cùng biểu tượng (hoặc bấm Phóng).</p>'
      +'<div class="gr-wrap"><div class="gr-bg">'+RK.map((r,i)=>'<span class="gr-post" data-p="'+i+'" style="left:'+r.x+'%"></span>').join('')+'</div>'
      +'<div class="gr-tray">'+pool.map(ringHTML).join('')+'</div></div>'
      +'<div class="gr-steps"><span data-s="1">① Chọn 1 vòng</span><span>›</span><span data-s="2">② Vuốt lên, ném vào cột cùng hình</span></div>'
      +'<div class="gr-bar"><span class="gr-turn">Lượt 1/3</span><p class="gt-msg" style="flex:1;margin:0"></p><button type="button" class="gr-go" disabled>Phóng ▶</button></div>');
    const bg=$('.gr-bg'),tray=$('.gr-tray'),msg=$('.gt-msg'),go=$('.gr-go'),turnEl=$('.gr-turn');let sel=[],turn=0,busy=false;const stack=[0,0,0];
    const step=n=>card.querySelectorAll('.gr-steps [data-s]').forEach(e=>e.classList.toggle('on',+e.dataset.s===n));step(1);
    const ready=()=>sel.length===1;
    const refresh=()=>{go.disabled=!ready();step(ready()?2:1);card.querySelectorAll('.gr-post').forEach(p=>p.classList.toggle('lit',ready()&&RK[+p.dataset.p].k===sel[0].dataset.k))};
    tray.addEventListener('click',e=>{const b=e.target.closest('.gr');if(!b||busy||b.classList.contains('used'))return;
      if(b.classList.contains('sel')){b.classList.remove('sel');sel=sel.filter(x=>x!==b);msg.textContent='';refresh();return}
      sel.forEach(x=>x.classList.remove('sel'));sel=[b];b.classList.add('sel');
      msg.textContent='Vòng '+RK.find(r=>r.k===b.dataset.k).t+': ném vào cột '+RK.find(r=>r.k===b.dataset.k).t+' nhé. Vuốt lên hoặc bấm Phóng.';refresh()});
    function launch(pi){if(!ready()||busy)return;const k=sel[0].dataset.k,ri=RK.findIndex(r=>r.k===k);
      if(pi!=null&&pi!==ri){msg.textContent='Vòng '+RK[ri].t+' phải vào cột '+RK[ri].t+' nhé, thử lại.';return}
      busy=true;const bb=bg.getBoundingClientRect(),pair=sel;sel=[];refresh();/* một vòng mỗi lượt */
      pair.forEach((b,n)=>{const r=b.getBoundingClientRect(),f=b.cloneNode(true);f.classList.remove('sel');f.classList.add('fly');f.style.left=r.left+'px';f.style.top=r.top+'px';f.style.width=r.width+'px';document.body.appendChild(f);b.classList.add('used');
        const tx=bb.left+bb.width*RK[ri].x/100-r.width*.3,ty=bb.top+bb.height*(.6-stack[ri]*.04-n*.04)-r.width*.2;
        setTimeout(()=>{requestAnimationFrame(()=>{f.style.left=tx+'px';f.style.top=ty+'px';f.style.width=(r.width*.6)+'px';f.style.transform='rotate('+(n?8:-6)+'deg)'})},n*160);
        setTimeout(()=>{f.remove();const l=document.createElement('span');l.className='gr-land';l.style.left=RK[ri].x+'%';l.style.top=(66-stack[ri]*3)+'%';l.style.background='repeating-conic-gradient('+RK[ri].c+' 0 18deg,#fff8ec 18deg 36deg)';bg.appendChild(l);stack[ri]++},(reduce?60:760)+n*160)});
      setTimeout(()=>{busy=false;turn++;msg.textContent='🎉 Trúng cột '+RK[ri].t+'!';turnEl.textContent='Lượt '+Math.min(turn+1,3)+'/3';
        if(turn>=3){turnEl.textContent='Xong 3/3';setTimeout(()=>finish(v,'Ba chiếc vòng đã về đúng cột.'),800)}},reduce?300:1100)}
    go.onclick=()=>launch(null);
    bg.addEventListener('click',e=>{const p=e.target.closest('.gr-post');if(p&&ready())launch(+p.dataset.p);else if(!ready())msg.textContent='Chọn một vòng ở khay trước nhé.'});
    let st=null;const wrap=$('.gr-wrap');
    wrap.addEventListener('dragstart',e=>e.preventDefault());
    wrap.addEventListener('pointerdown',e=>{if(ready())st=[e.clientX,e.clientY]});
    wrap.addEventListener('pointerup',e=>{if(!st)return;const dx=e.clientX-st[0],dy=e.clientY-st[1],s0=st;st=null;if(dy>-30)return;
      const bb=bg.getBoundingClientRect(),ty=bb.top+bb.height*.6,x=s0[0]+dx*((s0[1]-ty)/Math.max(30,-dy)),px=(x-bb.left)/bb.width*100;
      const pi=RK.reduce((b,r,i)=>Math.abs(r.x-px)<Math.abs(RK[b].x-px)?i:b,0);launch(pi)})}

  const GAMES={puzzle,hunt,memory,rings};

  async function open(slot){const S=SLOTS[slot];if(!S)return false;
    if(!document.getElementById('gtCss')){const st=document.createElement('style');st.id='gtCss';st.textContent=CSS;document.head.appendChild(st)}
    if(root)close();lastFocus=document.activeElement;
    root=document.createElement('div');root.className='gt';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Gian '+S.no+' · '+S.title);
    card=document.createElement('div');card.className='gt-c';card.style.setProperty('--gc',S.color);card.innerHTML='<p class="gt-msg">Đang mở gian…</p>';root.appendChild(card);document.body.appendChild(root);
    root.addEventListener('click',e=>{if(e.target===root)close()});document.addEventListener('keydown',onKey);requestAnimationFrame(()=>root&&root.classList.add('on'));
    const all=await info();if(!root)return true;cur=view(slot,all[slot]);intro(cur);return true}

  window.anyenGianGame={open,close,info,slots:SLOTS,art};
})();
