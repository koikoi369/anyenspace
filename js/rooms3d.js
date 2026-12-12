// LÀNG YÊN · không gian bên trong các nhà (nạp lười). Tách tự động từ js/world3d.js bằng tools/split_lazy.py; chạy bằng eval bên trong initialize3D.
  // ---- Phiên chung trong nhà (dùng chung cho các nhà). space-chat.js xin chỗ khi vào nhà: được chỗ là vào kênh chung của nhà (tối đa 6 người);
  // trong giờ phiên Healer (hoặc buổi hẹn Tư Gia / Đảo Yên: S.home, Chủ nhà là người dẫn) người đã khớp lịch vào kênh riêng (S.session, S.healer: mình dẫn). Ngoài kênh: trải nghiệm riêng như cũ.
  /* 05/12 (người dùng dặn): làm xong món nào cũng hiện ngay thẻ xem trước chung (index.html, window.yenMade) với năm lựa chọn: tặng, trang trí tại chỗ, bỏ Túi An Yên, làm lại, buông bỏ. Không có thẻ (trang cũ) thì cất thẳng vào túi như trước. */
  /* 12/12: bản sao món 3D cho khung xem trước xoay chậm (thẻ chung) */const madeObj=g=>{if(!g)return null;const c=g.clone(true);c.position.set(0,0,0);c.visible=true;return c};
  function yenMadeShow(o){if(window.yenMade&&window.yenMade(o))return;window.dispatchEvent(new CustomEvent('anyen-bag-add',{detail:Object.assign({own:true,src:'',noCard:true},o.bag)}));if(o.after)o.after('bag')}
  function roomShare(venue,o){o=o||{};const offs=[],on=(n,f)=>{window.addEventListener(n,f);offs.push(()=>window.removeEventListener(n,f))};
    const S={joined:false,session:false,healer:false,therapist:null,me:null,list:[],names:{},n:0};
    on('anyen-space-result',e=>{const d=e.detail||{};if(d.id!==venue)return;const was=S.session;S.joined=!!d.ok;S.home=!!(d.ok&&d.home);S.session=!!(d.ok&&(d.session||d.home));S.therapist=S.session?d.therapist||d.host||null:null;S.healer=!!(S.session&&S.therapist&&S.therapist===d.me);/* buổi hẹn Tư Gia / Đảo Yên: Chủ nhà là người dẫn */if(d.me)S.me=d.me;if(!d.ok){S.list=[];S.n=0}if(o.change)o.change(S,was)});
    on('anyen-space-people',e=>{const d=e.detail||{};if(d.id!==venue)return;const grew=(d.n||0)>S.n;S.joined=true;S.n=d.n||0;if(d.me)S.me=d.me;S.list=Array.isArray(d.list)?d.list.slice(0,8):[];S.names={};for(const p of S.list)S.names[p.id]=p.name||'Một người bạn';if(o.people)o.people(S,grew)});
    on('anyen-space-room',e=>{const m=e.detail||{};if(!S.joined||!m.from||m.from===S.me||typeof m.k!=='string')return;if(o.msg)o.msg(m,S.names[m.from]||'Một người bạn',S)});
    S.send=p=>!!(S.joined&&window.anyenSpaceChat&&window.anyenSpaceChat.send(p));
    S.meta=p=>{if(window.anyenSpaceChat&&window.anyenSpaceChat.meta)window.anyenSpaceChat.meta(p)};
    S.say=t=>!!(window.anyenSpaceChat&&window.anyenSpaceChat.say&&window.anyenSpaceChat.say(t));
    S.healerName=()=>S.names[S.therapist]||(S.home?'Chủ nhà':'Healer');S.lead=()=>S.healer;
    S.off=()=>{for(const f of offs)f()};
    setTimeout(()=>window.dispatchEvent(new CustomEvent('anyen-space-ask')),0);/* đã ở sẵn trong kênh (vào lại cùng nhà): xin phát lại kết quả và danh sách người */
    return S}
  // ---- Người cùng phòng: seats = [{x,z,a,y,ax,az}] (giống goSeat). Mỗi người một chỗ (presence c), ai giữ trước được chỗ; người khác hiện thành nhân vật
  // ngồi (đúng màu áo, kiểu áo, có tên); mình là nhân vật đi lại sẵn có. opt.auto: trong phiên vào là tự tới ngồi chỗ trống (opt.healerSeat dành cho người dẫn).
  // opt.walkers: thấy cả người đang đứng, đi lại (gửi {k:'pos',x,z,a} khi mình di chuyển, tối đa 5 lần/giây; người mới vào thì gửi lại một lần).
  function roomSeats(st,sh,seats,opt){opt=opt||{};const figs=new Map(),pos={};let mine=-1,auto=false,O={},sentAt=0,sent=null;
    const tagOf=name=>{const cv=document.createElement('canvas');cv.width=256;cv.height=56;const c=cv.getContext('2d');c.font='600 26px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';const w=Math.min(250,c.measureText(name).width+28);c.fillStyle='rgba(20,16,12,.6)';c.beginPath();if(c.roundRect)c.roundRect(128-w/2,6,w,44,22);else c.rect(128-w/2,6,w,44);c.fill();c.fillStyle='#f4e2b9';c.fillText(name,128,29,236);
      const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.scale.set(1.1,.24,1);return sp};
    function fig(p,sitting){const g=new THREE.Group(),torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.8,4,8),mat('#687b48'));g.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),mat('#e7c9a8'));g.add(head);
      const parts=outfitParts(g,torso);torso.scale.set(1,sitting?.6:1,1);torso.position.y=sitting?.42:1.05;head.position.y=sitting?1.06:1.85;dressAvatar(parts,torso,p.col||'#687b48',p.sty||'linen',sitting);
      const tag=tagOf(String(p.name||'Một người bạn'));tag.position.y=sitting?1.8:2.6;g.add(tag);g.scale.setScalar(.8);st.sc.add(g);return {g,key:(p.name||'')+'|'+(p.col||'')+'|'+(p.sty||'')+'|'+(sitting?1:0)}}
    const reserved=k=>sh.session&&opt.healerSeat!=null&&k===opt.healerSeat;
    function occ(){const o={};if(!sh.joined)return o;const L=sh.list.slice().sort((a,b)=>(a.t||0)-(b.t||0)||String(a.id).localeCompare(String(b.id)));
      for(const p of L){const k=p.c;if(!Number.isInteger(k)||k<0||k>=seats.length||o[k])continue;if(reserved(k)&&p.id!==sh.therapist)continue;o[k]=p}return o}
    const free=o=>{for(let k=0;k<seats.length;k++)if(!o[k]&&!(reserved(k)&&!sh.healer))return k;return null};
    function sit(k){const W=st.walk;if(!W||!W.goSeat||!seats[k])return;W.goSeat(Object.assign({},seats[k]))}
    function place(p,sitting){const key=(p.name||'')+'|'+(p.col||'')+'|'+(p.sty||'')+'|'+(sitting?1:0);let f=figs.get(p.id);if(f&&f.key!==key){st.sc.remove(f.g);f=null}if(!f){f=fig(p,sitting);figs.set(p.id,f);f.fresh=true}return f}
    function refresh(){const o=occ(),keep=new Set();O=o;
      for(const [k,p] of Object.entries(o)){if(p.id===sh.me)continue;keep.add(p.id);const f=place(p,true),s=seats[k];f.walk=false;f.g.position.set(s.x,s.y||0,s.z);f.g.rotation.y=s.a}
      if(opt.walkers&&sh.joined)for(const p of sh.list){if(p.id===sh.me||keep.has(p.id)||!pos[p.id])continue;keep.add(p.id);const f=place(p,false),q=pos[p.id];f.walk=true;if(f.fresh){f.g.position.set(q.x,0,q.z);f.g.rotation.y=q.a}}
      for(const [id,f] of figs){f.fresh=false;if(!keep.has(id)){st.sc.remove(f.g);figs.delete(id)}}
      for(const id of Object.keys(pos))if(!sh.list.some(p=>p.id===id))delete pos[id];
      if(mine>=0&&o[mine]&&o[mine].id!==sh.me){const k=free(o);if(k!=null){sit(k);if(opt.hint)opt.hint('Chỗ đó '+(o[mine].name||'một người bạn')+' đã ngồi trước · bạn sang chỗ bên cạnh')}}/* hai người cùng chọn một chỗ: người vào sau sang chỗ trống */
      if(opt.auto&&sh.session&&!auto&&sh.list.length&&st.walk){auto=true;if(mine<0){const k=sh.healer&&opt.healerSeat!=null?opt.healerSeat:free(o);if(k!=null)sit(k)}}
      if(opt.change)opt.change(o)}
    function sendPos(force){const W=st.walk;if(!opt.walkers||!sh.joined||!W||W.sit)return;const now=performance.now(),p={x:+W.x.toFixed(2),z:+W.z.toFixed(2),a:+W.a.toFixed(2)};
      if(!force&&(now-sentAt<200||(sent&&Math.abs(sent.x-p.x)<.04&&Math.abs(sent.z-p.z)<.04&&Math.abs(sent.a-p.a)<.15)))return;sentAt=now;sent=p;sh.send(Object.assign({k:'pos'},p))}
    st.tick.push(()=>{const W=st.walk;let k=-1;if(W&&W.sit&&W.seat)k=seats.findIndex(s=>Math.abs(s.x-W.seat.x)<.01&&Math.abs(s.z-W.seat.z)<.01);if(k!==mine){mine=k;sh.meta({c:k>=0?k:-1});if(k<0)sendPos(true);refresh()}
      sendPos(false);for(const [id,f] of figs){if(!f.walk||!pos[id])continue;const q=pos[id],g=f.g,dx=q.x-g.position.x,dz=q.z-g.position.z,d=Math.hypot(dx,dz);if(d>3){g.position.set(q.x,0,q.z)}else if(d>.005){const s=Math.min(1,.12+d*.08);g.position.x+=dx*s;g.position.z+=dz*s}let da=q.a-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*.2}});
    sh.meta({col:/^#[0-9a-f]{6}$/i.test(myColor||'')?myColor:'#687b48',sty:myStyle});
    return {refresh,occ:()=>O,mine:()=>mine,seatOf:id=>{for(const [k,p] of Object.entries(O))if(p.id===id)return +k;return id===sh.me?mine:-1},
      onMsg(m){if(m.k!=='pos'||!opt.walkers)return false;const x=+m.x,z=+m.z,a=+m.a;if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>20||Math.abs(z)>20)return true;const had=!!pos[m.from];pos[m.from]={x,z,a:Number.isFinite(a)?a:0};if(!had||!figs.has(m.from))refresh();return true},
      onPeople(grew){if(grew){sent=null;sendPos(true)}refresh()},
      tap(k){const p=O[k];if(p&&p.id!==sh.me){if(opt.hint)opt.hint('Chỗ này đã có '+(p.name||'một người bạn')+' ngồi · chạm một chỗ còn trống');return false}
        if(reserved(k)&&!sh.healer){if(opt.hint)opt.hint(opt.healerNote||'Chỗ này dành cho Healer dẫn phiên');return false}sit(k);return true},
      free:()=>free(O),reset(){auto=false},dispose(){for(const f of figs.values())st.sc.remove(f.g);figs.clear()}}}
  function roomChuongGio(st){
    /* 02/12: lòng nhà 10,6 × 10,6 m như đình tre bên ngoài: sàn tre sáng, vách trúc phía sau, hai bên mở ra mặt hồ có lan can thấp, mái tranh nhìn từ dưới lên.
       Mọi điểm hoạt động trên một trục từ cửa: thảm cói, Bàn Thanh (chuông xoay bên trái, khay làm chuông gió bên phải), giàn chuông gió, chiêng ở vách sau. */
    const S=st.sc,H=5.3,PH=3.7,bam=mat('#c7a66a'),bamD=mat('#a9844c'),node=mat('#8d6c3d'),wood=mat('#6e4b30'),dark=mat('#4a3424');
    S.background=new THREE.Color('#dfe7dc');S.fog=new THREE.Fog('#dfe7dc',14,40);
    {const hemi=new THREE.HemisphereLight('#fff6e4','#7a6a50',1.1);S.add(hemi);const sun=new THREE.DirectionalLight('#fff0d0',1.3);sun.position.set(-4,9,6);S.add(sun);const warm=new THREE.PointLight('#ffd49a',3,10,1.6);warm.position.set(0,3,0);S.add(warm)}
    // sàn tre
    rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(2*H+.4,.3,2*H+.4),mat('#9b8a6e')),0,-.16,0);
    for(let i=0;i<14;i++)rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(2*H,.04,.74),mat(i%2?'#d2b27a':'#cbab72')),0,.0,-H+.38+i*.755);
    // mặt hồ và rừng thông mờ bên ngoài
    {const w=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.MeshStandardMaterial({color:'#8fb5ad',roughness:.25,metalness:.1}));w.rotation.x=-Math.PI/2;rAdd(st,w,0,-.55,0);
      const pine=mat('#5d7d68'),pine2=mat('#6f8f78');for(let k=0;k<46;k++){const a=k/46*Math.PI*2,r=16+(k*37%9),h=4+(k*13%5);const c=new THREE.Mesh(new THREE.ConeGeometry(1.3+(k%3)*.3,h,7),k%2?pine:pine2);rAdd(st,c,Math.sin(a)*r,h/2-.5,Math.cos(a)*r)}
      for(const [x,z,s] of [[-8,-3,1],[8.5,2,1.2],[-9,4,.9],[7.5,-6,1.1]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.9*s,.9*s,.04,20),mat('#7f9e6a'));rAdd(st,l,x,-.5,z)}}
    // cột tre (đúng vị trí ngoại thất), lan can thấp hai bên và phía trước
    const posts=[];for(const x of [-H+.3,-H/3,H/3,H-.3])for(const z of [-H+.3,H-.3])if(!(z>0&&Math.abs(x)<H-1))posts.push([x,z]);/* hai cột giữa mặt trước bỏ đi để máy quay sau lưng không bị che */for(const z of [-H/3,H/3])for(const x of [-H+.3,H-.3])posts.push([x,z]);
    for(const [x,z] of posts){rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,PH,8),bam),x,PH/2,z);for(const y of [1.1,2.2,3.2])rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.135,.135,.05,8),node),x,y,z)}
    for(const s of [-1,1])for(const y of [.55,.95]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2*H-.6,6),bam);r.rotation.x=Math.PI/2;rAdd(st,r,s*(H-.3),y,0)}
    for(const s of [-1,1])for(const y of [.55,.95]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,H-1.3,6),bam);r.rotation.z=Math.PI/2;rAdd(st,r,s*(H+.8)/2,y,H-.3)}
    // vách trúc chẻ phía sau
    for(let i=0;i<44;i++){const x=-H+.5+i*((2*H-1)/43);rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,PH-.1,6),i%3?bamD:bam),x,(PH-.1)/2,-H+.32)}
    // xà và mái tranh nhìn từ dưới
    {const b=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,2*H-.4,8),bamD);b.rotation.z=Math.PI/2;rAdd(st,b,0,PH,-H+.3)}
    for(const x of [-H+.3,H-.3]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,2*H-.4,8),bamD);b.rotation.x=Math.PI/2;rAdd(st,b,x,PH,0)}
    {const roof=new THREE.Mesh(new THREE.ConeGeometry(H*1.62,3.2,4,1,true),new THREE.MeshStandardMaterial({color:'#b89664',roughness:1,side:THREE.DoubleSide}));roof.rotation.y=Math.PI/4;rAdd(st,roof,0,PH+1.55,0);
      for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4,r=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,H*2.1,6),dark);r.position.set(Math.cos(a)*H*.72,PH+1.45,Math.sin(a)*H*.72);r.lookAt(0,PH+3.2,0);r.rotateX(Math.PI/2);S.add(r)}
      const lamp=rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.32,.38,.5,16,1,true),new THREE.MeshStandardMaterial({color:'#f6e6c4',emissive:'#f4d9a0',emissiveIntensity:.6,side:THREE.DoubleSide})),0,4.2,1.0)}
    // 1. thảm cói từ cửa, khoảng thở
    {const r=rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(1.4,.02,2.6),mat('#d9c69a')),0,.03,3.95);const e=rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(1.5,.015,2.7),mat('#a88752')),0,.025,3.95)}
    // trúc chậu hai góc sau, hai bên chiêng
    for(const s of [-1,1]){rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.42,.34,.6,16),mat('#e6ddca')),s*4.2,.3,-4.2);for(let k=0;k<7;k++){const h=2+k*.25,c=rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.03,.035,h,5),mat('#7a9a52')),s*4.2+Math.sin(k*2.3)*.2,.6+h/2,-4.2+Math.cos(k*2.3)*.2);c.rotation.z=Math.sin(k)*.12;for(let j=0;j<4;j++){const lf=rAdd(st,new THREE.Mesh(new THREE.ConeGeometry(.07,.5,4),mat('#86a95b')),c.position.x+Math.sin(k+j)*.2,.9+h*.55+j*.35,c.position.z+Math.cos(k+j)*.2);lf.rotation.z=1.2*(j%2?1:-1)}}}
    /* 02/12 (chị dặn): bỏ bàn giữa nhà, đồ đạc trải rộng khắp phòng, mỗi hoạt động một góc riêng, chừa lối giữa rộng từ cửa tới chiêng:
       giữa trái chuông xoay · giữa phải làm chuông gió · trước trái Nghe đến khi tắt hẳn · trước phải Năm âm thanh (sát lan can) · sau: chiêng và 6 chỗ ngồi.
       Bên trái: ba chuông xoay trên ba đôn gỗ riêng, cách nhau 0,8 m, quay về giữa nhà. Bên phải: giá treo 7 ống đồng và bàn đứng làm chuông gió. */
    const inv=new THREE.MeshBasicMaterial({visible:false}),hit=(g,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),inv);m.position.set(x,y,z);g.add(m);return m};
    // 2. chuông xoay trên ba đôn gỗ
    const BG=new THREE.Group();BG.position.set(-3.3,0,.4);BG.rotation.y=Math.PI/2;S.add(BG);
    const bowlM=new THREE.MeshStandardMaterial({color:'#b88d45',metalness:.6,roughness:.35,side:THREE.DoubleSide}),bowls=[];let mallet;
    [[-.9,.2,196,.62],[0,.26,147,.56],[.9,.17,262,.68]].forEach(([x,r,f,h],k)=>{const ped=new THREE.Mesh(new THREE.CylinderGeometry(.25,.29,h,20),mat('#d9b27a'));ped.position.set(x,h/2,0);BG.add(ped);
      const cu=new THREE.Mesh(new THREE.CylinderGeometry(r*.95,r,.05,18),mat('#7a2f2f'));cu.position.set(x,h+.025,0);BG.add(cu);
      const b=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[r*.6,.02],[r,.14],[r*1.05,.2]].map(([a,c])=>new THREE.Vector2(a,c)),24),bowlM);b.position.set(x,h+.05,0);BG.add(b);bowls.push([b,f]);
      const tp=()=>{if(k===1&&A&&A.k==='rim'){rimTap('bowl');return}act(['bowl1','bowl0','bowl2'][k])};rTap(st,b,tp);rTap(st,ped,tp);rTap(st,hit(BG,x,h+.12,0,.6,.35,.6),tp);/* vùng chạm rộng quanh chuông */
      st.tick.push(()=>{const u=(performance.now()-(b.userData.ring||0))/1000;b.scale.setScalar(u<1.2?1+Math.sin(u*40)*.012*(1.2-u):1)})});
    {mallet=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.38,8),wood);mallet.rotation.z=Math.PI/2;mallet.position.set(0,.6,.24);BG.add(mallet)}/* dùi gỗ trên đôn giữa: chạm để tắm âm thanh */
    const tubeM=['#c98f7a','#d4b46a','#9dbf9a','#86b3b0','#8ea4c4','#a99bc4','#d3a0ab'].map(c=>new THREE.MeshStandardMaterial({color:c,metalness:.35,roughness:.4}));
    // khay làm chuông gió: giá treo 7 ống đồng dài ngắn (ngũ cung) trên bàn đứng, cuộn dây đỏ, đĩa gỗ, thẻ
    const WG=new THREE.Group();WG.position.set(3.3,0,.4);WG.rotation.y=-Math.PI/2;S.add(WG);const tubes=[];let tray,cord;
    {tray=new THREE.Mesh(new THREE.BoxGeometry(1.3,.06,.6),mat('#d9b27a'));tray.position.y=.8;WG.add(tray);for(const x of [-.58,.58]){const l=new THREE.Mesh(new THREE.BoxGeometry(.07,.77,.5),mat('#a77a48'));l.position.set(x,.385,0);WG.add(l)}
      for(const x of [-.6,.6]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.9,8),bamD);p.position.set(x,1.25,-.22);WG.add(p)}{const bar=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.26,8),bamD);bar.rotation.z=Math.PI/2;bar.position.set(0,1.68,-.22);WG.add(bar)}
      /* 05/12 (chị dặn): mỗi ống một màu dịu (đồng hồng, vàng mật, xanh lá non, xanh ngọc, xanh khói, oải hương, hồng phấn) cho dễ phân biệt; chuông làm xong giữ đúng màu ống */
      for(let k=0;k<7;k++){const len=.22+k*.04,x=-.48+k*.16,y0=1.6-len/2,t=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,len,10),tubeM[k]);t.position.set(x,y0,-.22);t.userData.y0=y0;WG.add(t);tubes.push(t);
        const s2=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,1.66-(y0+len/2),3),mat('#3a2a1e'));s2.position.set(x,(1.66+y0+len/2)/2,-.22);WG.add(s2);t.userData.str=s2}
      cord=new THREE.Mesh(new THREE.TorusGeometry(.08,.028,8,16),mat('#b5452e'));cord.rotation.x=Math.PI/2;cord.position.set(.4,.86,.12);WG.add(cord);
      {const d=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.03,20),mat('#b07a48'));d.position.set(-.35,.845,.1);WG.add(d);const tg=new THREE.Mesh(new THREE.BoxGeometry(.2,.01,.13),mat('#f3ead6'));tg.position.set(0,.835,.15);WG.add(tg);d.userData.wcBase=tg.userData.wcBase=true}}
    /* 05/12 (người dùng dặn): bỏ Nghe đến khi tắt hẳn và Năm âm thanh; hai góc trước thành hai bàn làm nhạc cụ: trái làm ống mưa, phải làm đàn kalimba gỗ. Mọi bước đều chạm vào đồ vật thật trên bàn */
    const mkTable=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;S.add(g);const top=new THREE.Mesh(new THREE.BoxGeometry(1.5,.06,.7),mat('#d9b27a'));top.position.y=.8;g.add(top);for(const a of [-.66,.66])for(const b of [-.28,.28]){const l=new THREE.Mesh(new THREE.BoxGeometry(.06,.78,.06),wood);l.position.set(a,.39,b);g.add(l)}const cl=new THREE.Mesh(new THREE.BoxGeometry(1.1,.012,.5),mat('#e9e0cc'));cl.position.y=.837;g.add(cl);return g};
    const mkSack=(g,x,z,c)=>{const s=new THREE.Group();s.position.set(x,.84,z);g.add(s);const b=new THREE.Mesh(new THREE.SphereGeometry(.1,14,10),mat(c));b.scale.set(1,.8,1);b.position.y=.08;s.add(b);const n=new THREE.Mesh(new THREE.ConeGeometry(.05,.08,10),mat(c));n.rotation.x=Math.PI;n.position.y=.19;s.add(n);const r=new THREE.Mesh(new THREE.TorusGeometry(.03,.009,6,14),mat('#b5452e'));r.rotation.x=Math.PI/2;r.position.y=.16;s.add(r);return s};
    // góc trước trái: bàn làm ống mưa (ống tre, bó que tre, bát sỏi, nút bần, túi vải)
    const RG=mkTable(-3.5,2.9,Math.PI/2),RS={pins:[],peb:[]};
    {const tb=new THREE.Group();tb.position.set(.08,1.32,-.08);tb.rotation.z=Math.PI/2;/* 05/12 (người dùng dặn): ống tre dựng đứng trên bàn, miệng ống ở trên */RG.add(tb);RS.tube=tb;const body=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.95,14,1,true),new THREE.MeshStandardMaterial({color:'#c9a45f',roughness:.7,side:THREE.DoubleSide}));body.rotation.z=Math.PI/2;tb.add(body);
      for(const x of [-.3,0,.3]){const nd=new THREE.Mesh(new THREE.CylinderGeometry(.059,.059,.018,14),node);nd.rotation.z=Math.PI/2;nd.position.x=x;tb.add(nd)}const end=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.012,14),bamD);end.rotation.z=Math.PI/2;end.position.x=-.475;tb.add(end);
      for(let k=0;k<14;k++){const a=k*1.25,pn=new THREE.Mesh(new THREE.SphereGeometry(.011,6,5),dark);pn.position.set(-.39+k*.06,Math.cos(a)*.057,Math.sin(a)*.057);pn.visible=false;tb.add(pn);RS.pins.push(pn)}
      RS.cork=new THREE.Mesh(new THREE.CylinderGeometry(.05,.058,.07,12),mat('#b98d5c'));RS.cork.position.set(.62,.875,.2);RG.add(RS.cork);RS.cork0=RS.cork.position.clone();
      const bd=new THREE.Group();bd.position.set(-.52,.84,.2);RG.add(bd);RS.bundle=bd;for(let k=0;k<9;k++){const q=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.3,4),bamD);q.rotation.z=Math.PI/2;q.rotation.y=(k-4)*.05;q.position.set(0,.012+(k%3)*.012,(k-4)*.014);bd.add(q)}
      const bw=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.08,.01],[.13,.07],[.14,.1]].map(([a,c])=>new THREE.Vector2(a,c)),20),mat('#8a6a4a'));bw.position.set(-.05,.84,.22);bw.material.side=THREE.DoubleSide;RG.add(bw);RS.bowl=bw;
      for(let k=0;k<16;k++){const a=k*2.4,r=.02+(k%4)*.022,pb=new THREE.Mesh(new THREE.SphereGeometry(.016+(k%3)*.004,7,5),mat(['#cfc7b4','#a9a08c','#8f8a7c','#e0d9c8'][k%4]));pb.position.set(-.05+Math.cos(a)*r,.9+(k%2)*.012,.22+Math.sin(a)*r);RG.add(pb);RS.peb.push(pb)}
      RS.sack=mkSack(RG,.42,.22,'#8fa7a0');RS.sack.visible=false}
    // góc trước phải: bàn làm đàn kalimba gỗ (hộp gỗ, năm phím thép, túi vải)
    const KG=mkTable(3.5,2.9,-Math.PI/2),KL={tines:[]};
    {const bx=new THREE.Mesh(new THREE.BoxGeometry(.62,.06,.56),mat('#b07a48'));bx.position.set(-.12,.87,0);KG.add(bx);KL.box=bx;const top=new THREE.Mesh(new THREE.BoxGeometry(.58,.008,.52),mat('#d2a56c'));top.position.set(-.12,.904,0);KG.add(top);const hole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.004,20),mat('#3a2416'));hole.position.set(-.12,.91,.1);KG.add(hole);
      const brg=new THREE.Mesh(new THREE.BoxGeometry(.52,.02,.03),dark);brg.position.set(-.12,.918,-.14);KG.add(brg);const steel=new THREE.MeshStandardMaterial({color:'#cfd3d6',metalness:.8,roughness:.25});
      /* 05/12 (người dùng dặn): đàn 8 phím, mỗi phím một màu dịu như các ống chuông gió; phím k là nốt thứ k của gam Đô trưởng, phím trầm dài nhất nằm giữa, cao dần ra hai bên */const KLC=['#c98f7a','#d4b46a','#b9c77a','#9dbf9a','#86b3b0','#8ea4c4','#a99bc4','#d3a0ab'];
      for(let k=0;k<8;k++){const len=.42-k*.024,t=new THREE.Mesh(new THREE.BoxGeometry(.05,.008,len),new THREE.MeshStandardMaterial({color:KLC[k],metalness:.55,roughness:.3}));t.userData={len,home:new THREE.Vector3(.33+(k%4)*.105,.845,k<4?-.14:.2),on:new THREE.Vector3(-.12+(k%2?1:-1)*(.035+Math.floor(k/2)*.07),.934,-.2+len/2),note:k,ry:k<4?.2:-.15};t.position.copy(t.userData.home);t.rotation.y=t.userData.ry;KG.add(t);KL.tines.push(t)}
      KL.sack=mkSack(KG,-.6,.12,'#b9a27c');KL.sack.visible=false}
    // 3. giàn chuông gió: khung tre mảnh, chuông gió mọi người treo lên; ô giữa còn trống để treo chuông của bạn
    const GZ=-4.55,metal=new THREE.MeshStandardMaterial({color:'#d2c49a',metalness:.6,roughness:.3}),chimes=[];
    for(const x of [-2.3,2.3]){rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.08,.09,2.9,8),wood),x,1.45,GZ);rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.5,.1,.5),wood),x,.05,GZ)}{const t=new THREE.Mesh(new THREE.BoxGeometry(5,.16,.18),wood);rAdd(st,t,0,2.9,GZ)}
    const mkChime=(x,y,z,n,col,notes)=>{const g=new THREE.Group();g.position.set(x,y,z);S.add(g);g.add(new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.04,12),mat(col||'#6b4a32')));for(let k=0;k<n;k++){const a=k*Math.PI*2/n,len=.38+k*.09,t=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,len,8),notes&&tubeM[notes[k]]||metal);t.position.set(Math.cos(a)*.1,-.08-len/2,Math.sin(a)*.1);g.add(t)}const c=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.02,10),mat(col||'#6b4a32'));c.position.y=-.62;g.add(c);const tag=new THREE.Mesh(new THREE.BoxGeometry(.09,.14,.01),mat('#f3ead6'));tag.position.y=-.8;g.add(tag);const s=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.2,3),mat('#3a2a1e'));s.position.y=.1;g.add(s);{const hb=new THREE.Mesh(new THREE.BoxGeometry(.4,1,.4),new THREE.MeshBasicMaterial({visible:false}));hb.position.y=-.4;g.add(hb)}/* vùng chạm rộng cho điện thoại */chimes.push(g);const i=chimes.length-1;rTap(st,g,()=>act('chime'+i));return g};
    [[-1.85,4,'#7a2f2f'],[-1.3,5,'#3e6e52'],[1.3,3,'#2f4f6e'],[1.85,5,'#6b4a32']].forEach(([x,n,c])=>mkChime(x,2.7,GZ,n,c));
    const myRing=rAdd(st,new THREE.Mesh(new THREE.TorusGeometry(.17,.012,6,24),new THREE.MeshBasicMaterial({color:'#b38b4a',transparent:true,opacity:.7})),H-.3,PH-.35,.4);myRing.rotation.y=Math.PI/2;/* chỗ trống chờ chuông gió của bạn: dưới xà hiên, ngay trên bàn làm chuông */
    // chuông gió nhỏ dọc hiên hai bên, nhìn ra hồ
    /* 05/12 (người dùng dặn): không treo ngay cột vì bị cột che, treo giữa hai cột */for(const s of [-1,1])for(const z of [-(H*2/3-.15),H*2/3-.15])mkChime(s*(H-.3),3.35,z,6);
    st.tick.push(t=>{for(const [i,g] of chimes.entries()){const u=(performance.now()-(g.userData.ring||0))/1000,k=u<3?(3-u)*.08:0;g.rotation.z=Math.sin(t*1.3+i)*(.04+k);g.rotation.x=Math.sin(t*.9+i*2)*(.03+k*.6)}});
    // 4. chiêng lớn giữa vách sau
    const frame=new THREE.Group();frame.position.set(0,0,GZ);S.add(frame);for(const x of [-.45,.45]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,.55,4),dark);c.position.set(x,2.55,0);frame.add(c)}
    const gong=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.05,40),new THREE.MeshStandardMaterial({color:'#a8823e',metalness:.65,roughness:.3}));gong.rotation.x=Math.PI/2;gong.position.y=1.75;frame.add(gong);const boss=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),bowlM);boss.position.set(0,1.75,.04);boss.scale.z=.5;frame.add(boss);
    {const mal=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.9,8),wood);mal.position.set(.95,.95,.15);mal.rotation.z=.2;frame.add(mal);const hd=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),mat('#e8dcc4'));hd.position.set(1.04,1.38,.15);frame.add(hd)}
    rTap(st,frame,()=>act('gong'));st.tick.push(()=>{const u=(performance.now()-(gong.userData.ring||0))/1000;gong.rotation.z=u<2?Math.sin(u*9)*.02*(2-u):0});
    // 6 chỗ ngồi tắm âm thanh: nệm vuông lanh và bồ đoàn tròn, xếp vòng cung quay mặt về chiêng (khoảng lắng nghe giữa nhà)
    const SEATS=[];{const R=2.3,lin=mat('#e9e0cc'),edge=mat('#cbbd9c'),sage=mat('#8d9c78');
      for(const d of [-14,14,-42,42,-70,70]){const a=d*Math.PI/180,x=Math.sin(a)*R,z=GZ+Math.cos(a)*R,face=Math.atan2(-x,GZ-z);
        const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=face;S.add(g);const m=new THREE.Mesh(new THREE.BoxGeometry(.86,.06,.86),edge);m.position.y=.03;g.add(m);const m2=new THREE.Mesh(new THREE.BoxGeometry(.8,.04,.8),lin);m2.position.y=.07;g.add(m2);
        const c=new THREE.Mesh(new THREE.CylinderGeometry(.27,.29,.14,20),sage);c.position.set(0,.16,.12);g.add(c);
        const k=SEATS.length,ax=x-Math.sin(face)*.6,az=z-Math.cos(face)*.6;SEATS.push({x:x+Math.sin(face)*.12,z:z+Math.cos(face)*.12,a:face,y:.14,ax,az});rTap(st,m2,()=>{if(seatsH.tap(k))rmHint('🧘 Ngồi trên nệm, mặt hướng về chiêng · bấm Đứng lên để rời chỗ')})}}
    st.blocks=[[-3.65,-.85,-2.95,1.65],[2.95,-.35,3.65,1.15],[-3.9,2.1,-3.1,3.7],[3.1,2.1,3.9,3.7],[-2.6,GZ-.3,2.6,GZ+.3],[-4.7,-4.7,-3.7,-3.7],[3.7,-4.7,4.7,-3.7]];
    /* ---------------- 02/12 hoạt động Nhà Thanh (chị duyệt): trạng thái chung act = hoạt động đang làm (một lúc một hoạt động)
       bath: Tắm âm thanh 3/5/10 phút (ba chặng, đèn dịu dần, âm trái phải đi vòng quanh) · scan: Quét cơ thể bằng chuông (7 tiếng, ~3 phút)
       hum: Thở và ngân cùng chuông (5 vòng) · fade: Nghe đến khi tắt hẳn (30 giây) · five: Năm âm thanh quanh mình · wc: Làm chuông gió của mình
       Giờ chuông chung: mỗi 15 phút (giờ tròn, :15, :30, :45) chiêng tự ngân một tiếng, ai đang trong nhà cùng dừng 3 hơi thở.
       Buổi Healer dẫn: trong giờ phiên Healer, người dẫn bấm Tắm âm thanh là cả nhóm (tối đa 6 người) cùng bắt đầu, tiếng chuông của người dẫn ai cũng nghe. */
    const NAMES={bowl0:'chuông trầm',bowl1:'chuông vừa',bowl2:'chuông thanh',gong:'chiêng',wind:'chuông gió'};for(let i=0;i<12;i++)NAMES['chime'+i]='chuông gió';const sentT={};let heardT=0;
    const NOTES=[523,587,659,784,880,1046,1175],NOTE_N=['Đô','Rê','Mi','Son','La','Đô cao','Rê cao'];
    /* tiếng chuông có trái phải (đeo tai nghe nghe rõ âm đi vòng quanh) */
    function tone(f,dur,gain,partials,pan){const ac=audio();if(!ac)return;const t0=ac.currentTime,out=ac.createStereoPanner?ac.createStereoPanner():null;if(out){out.pan.value=Math.max(-1,Math.min(1,pan||0));out.connect(ac.destination)}
      for(const [m,a] of (partials||[[1,1],[2.76,.3],[5.4,.1]])){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*m;o.detune.value=(Math.random()-.5)*6;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(gain*a,t0+.02);g.gain.exponentialRampToValueAtTime(.0003,t0+dur/Math.sqrt(m));o.connect(g).connect(out||ac.destination);o.start(t0);o.stop(t0+dur)}}
    /* tiếng gió, nước: tiếng ồn lọc thấp, lên xuống chậm */
    function hush(dur,gain,freq,pan){const ac=audio();if(!ac)return;const n=Math.floor(ac.sampleRate*dur),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);let last=0;for(let i=0;i<n;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.5}
      const src=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain(),t0=ac.currentTime;src.buffer=buf;fl.type='lowpass';fl.frequency.value=freq||500;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(gain,t0+dur*.4);g.gain.linearRampToValueAtTime(0,t0+dur);
      let o=src.connect(fl).connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan||0;o=o.connect(p)}o.connect(ac.destination);src.start(t0)}
    function chirp(pan){const ac=audio();if(!ac)return;const t0=ac.currentTime;for(let k=0;k<3;k++){const o=ac.createOscillator(),g=ac.createGain(),s=t0+k*.16;o.frequency.setValueAtTime(2600,s);o.frequency.exponentialRampToValueAtTime(3900,s+.08);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.025,s+.02);g.gain.exponentialRampToValueAtTime(.0005,s+.11);let x=o.connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;x=x.connect(p)}x.connect(ac.destination);o.start(s);o.stop(s+.13)}}
    function croak(pan){const ac=audio();if(!ac)return;const t0=ac.currentTime;for(let k=0;k<2;k++){const o=ac.createOscillator(),g=ac.createGain(),s=t0+k*.28;o.type='sawtooth';o.frequency.setValueAtTime(130,s);o.frequency.linearRampToValueAtTime(95,s+.18);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.03,s+.03);g.gain.exponentialRampToValueAtTime(.0005,s+.2);const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=700;let x=o.connect(f).connect(g);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;x=x.connect(p)}x.connect(ac.destination);o.start(s);o.stop(s+.22)}}
    function plop(pan){tone(380+Math.random()*120,.5,.05,[[1,1]],pan);setTimeout(()=>tone(700,.3,.02,[[1,1]],pan),60)}
    function act(a,from){if(!NAMES[a])return;const now=performance.now();
      if(a.startsWith('bowl')){const [b,f]=bowls[{bowl1:0,bowl0:1,bowl2:2}[a]];strike(f,7,.14);b.userData.ring=now}
      else if(a==='gong'){strike(98,9,.18,[[1,1],[1.48,.5],[2.3,.3],[3.9,.12]]);gong.userData.ring=now}
      else if(a==='wind'){for(const g of chimes)g.userData.ring=now;playChime();setTimeout(()=>{if(st.run)playChime()},900)}
      else{const g=chimes[+a.slice(5)];if(!from&&g&&A&&A.k==='wc'&&A.mesh===g){wcStore();return}if(g)g.userData.ring=now;if(g&&g.userData.notes)ringMine(g);else playChime()}
      if(from){if(now-heardT>2500){heardT=now;rmHint('🔔 '+from+' vừa thỉnh '+NAMES[a])}return}
      if(now-(sentT[a]||0)>150){sentT[a]=now;sh.send({k:'cg',a})}}
    function ringMine(g){g.userData.ring=performance.now();g.userData.notes.forEach((k,i)=>setTimeout(()=>{if(st.run)tone(NOTES[k],3.2,.045,[[1,1],[2.76,.25]],(i%2?.4:-.4))},i*230+Math.random()*80))}
    let A=null;/* hoạt động đang làm */
    const T=[];const later=(f,ms)=>{const id=setTimeout(()=>{if(st.run)f()},ms);T.push(id);return id};
    {let fin=null;st.busy=()=>!!A&&A!==fin;st.markFin=()=>{fin=A};st.stop=()=>stopAct(false)}
    function stopAct(quiet){if(!A)return;if(A.iv)clearInterval(A.iv);if(A.k==='wc'){st.camOv=false;wcCamK=null;wcShow(null);wcWriteOff()}if(A.k==='rain'){st.camOv=false;ncCamK=null;rsReset()}if(A.k==='kal'){st.camOv=false;ncCamK=null;klReset()}if(A.k==='rim'){st.camOv=false;ncCamK=null;rimReset()}for(const id of T)clearTimeout(id);T.length=0;st.tapAny=null;const was=A.k;A=null;dim(1);if(!quiet&&was)rmHint('Đã dừng · bấm ✦ Hoạt động để chọn việc khác');render()}
    // ánh sáng dịu xuống khi tắm âm thanh
    const lights=[];S.traverse(o=>{if(o.isLight)lights.push([o,o.intensity])});let dimT=1,dimV=1;const dim=v=>{dimT=v};
    st.tick.push(()=>{dimV+=(dimT-dimV)*.02;for(const [l,i0] of lights)l.intensity=i0*dimV});
    const sitDown=()=>{const W=st.walk;face={fx:0,fz:-6};if(W){W.zf=1;W.pl=0}if(W&&W.sit)return;const k=seatsH.free();if(k!=null)seatsH.tap(k)};
    /* Tắm âm thanh: chặng 1 chuông xoay trầm dẫn vào · chặng 2 chiêng, chuông pha lê ngân chồng · chặng 3 lắng dần còn gió và nước */
    function startBath(min,shared){stopAct(true);const total=min*60;A={k:'bath',min,left:total,shared:!!shared};sitDown();dim(.55);
      rmHint(shared?'🎼 '+sh.healerName()+' đang dẫn buổi tắm âm thanh · ngồi thả lỏng, nhắm mắt nếu muốn':'🎼 Tắm âm thanh '+min+' phút · ngồi thả lỏng, nhắm mắt nếu muốn · đeo tai nghe sẽ nghe rõ âm đi vòng quanh');
      tone(98,10,.16,[[1,1],[1.48,.5],[2.3,.3]],0);
      A.iv=setInterval(()=>{if(!roomOpen||!A){stopAct(true);return}const t=total-A.left,u=t/total;A.left--;
        if(u<.25){if(t%8===0)tone([98,147,131][(t/8|0)%3],9,.12,null,Math.sin(t*.3)*.7);if(t===20)rmHint('Thở chậm, để tiếng chuông đi qua người bạn như sóng nước')}
        else if(u<.75){if(t%10===0){tone(98,9,.08,[[1,1],[1.48,.5],[2.3,.3]],Math.sin(t*.2)*.8);gong.userData.ring=performance.now()}if(t%7===3)tone([523,659,784,1046][(t/7|0)%4],8,.035,[[1,1],[2,.15]],Math.cos(t*.25)*.9);if(t%6===0)tone([147,196,262][(t/6|0)%3],7,.08,null,-Math.sin(t*.2)*.8);if(Math.abs(u-.25)<.004)rmHint('Các tiếng ngân chồng lên nhau · không cần nghe hiểu, chỉ cần nghe')}
        else{if(t%12===0)hush(9,.05,450,Math.sin(t)*.6);if(t%15===5)playChime();if(t%11===0)plop(Math.sin(t)*.6);if(Math.abs(u-.75)<.004){rmHint('Âm thanh lắng dần · chỉ còn gió và nước');dim(.8)}}
        if(A.left<=0){clearInterval(A.iv);A=null;dim(1);tone(98,10,.16,[[1,1],[1.48,.5]],0);later(()=>tone(98,10,.14,[[1,1],[1.48,.5]],0),3500);rmHint('🙏 Buổi tắm âm thanh đã xong · Mang Yên về: tối nay tắt bớt âm thanh quanh mình 5 phút trước khi ngủ')}render()},1000);render()}
    /* Quét cơ thể bằng chuông: 7 tiếng từ thấp lên cao, mỗi tiếng một vùng để thả lỏng */
    const SCAN=[['bàn chân','Cảm nhận bàn chân chạm sàn, để chúng nặng xuống'],['bụng','Bụng mềm ra theo hơi thở'],['ngực','Ngực mở nhẹ, hơi thở vào ra tự nhiên'],['vai','Thả vai xuống, xa khỏi tai'],['cổ họng','Nuốt nhẹ một lần, cổ họng thư giãn'],['trán','Giãn trán, giãn khoảng giữa hai lông mày'],['đỉnh đầu','Cảm nhận cả người cùng lúc, từ chân lên đỉnh đầu']],SCAN_F=[131,147,165,196,220,262,294];
    function startScan(){stopAct(true);A={k:'scan',i:-1};sitDown();dim(.75);const step=()=>{if(!A||A.k!=='scan')return;A.i++;if(A.i>=SCAN.length){A=null;dim(1);rmHint('🙏 Xong một lượt quét cơ thể · Mang Yên về: trước khi ngủ, thả lỏng từng vùng như vừa rồi');render();return}
        const [n,t]=SCAN[A.i];tone(SCAN_F[A.i],12,.12,null,0);rmHint('🔔 '+(A.i+1)+'/7 · '+n.charAt(0).toUpperCase()+n.slice(1)+' · '+t);render();later(step,24000)};step()}
    /* Thở và ngân cùng chuông (gộp Chuông theo hơi thở): hít vào 4 giây, chạm chuông rồi thở ra ngân "hừm" theo tới hết tiếng; 5 vòng, nhịp chậm dần */
    function startHum(){stopAct(true);A={k:'hum',n:0,wait:false};sitDown();const inhale=()=>{if(!A||A.k!=='hum')return;A.wait=false;rmHint('🌬 Vòng '+(A.n+1)+'/5 · Hít vào thật chậm…');render();later(()=>{if(!A||A.k!=='hum')return;A.wait=true;rmHint('🔔 Chạm chuông (bất cứ đâu) rồi thở ra, ngân "hừm" theo đến hết tiếng');render()},4000+A.n*400)};
      st.tapAny=()=>{if(!A||A.k!=='hum'||!A.wait)return false;A.wait=false;const d=8+A.n*1.5;tone(147,d,.13,null,0);bowls[1][0].userData.ring=performance.now();A.n++;
        if(A.n>=5){later(()=>{st.tapAny=null;A=null;rmHint('🐝 Nghe như một tổ ong rất bình an · Mang Yên về: lúc hồi hộp, thở ra dài và ngân khẽ một tiếng');render()},d*800);return true}
        rmHint('〰️ Thở ra… ngân "hừm"… để tiếng chuông dẫn hơi thở');later(inhale,d*1000);return true};inhale()}
    /* 05/12 (người dùng dặn): làm ống mưa. Bốn bước đều chạm đồ vật trên bàn: bó que tre (cắm que xoắn quanh ống) → bát sỏi (ba vốc) → nút bần (đậy ống) → chạm ống để nghiêng nghe mưa → chạm túi vải để cất vào Túi An Yên */
    const NC_CAM={rain:()=>({t:[-3.5,.95,2.9],yaw:Math.PI/2,pitch:.72,dist:innerWidth<innerHeight?2.3:1.8}),rim:()=>({t:[-3.3,.8,.4],yaw:Math.PI/2,pitch:.7,dist:innerWidth<innerHeight?1.9:1.6}),kal:()=>({t:[3.5,.95,2.9],yaw:-Math.PI/2,pitch:.8,dist:innerWidth<innerHeight?1.75:1.5})/* nhân vật đứng ở đầu bàn, camera nhìn ngang từ giữa nhà nên không bị người che */};let ncCamK=null,ncArr=0;
    const ncCam=k=>{const v=NC_CAM[k]();st.target.set(...v.t);st.yaw=st.yawC=v.yaw;st.pitch=v.pitch;st.dist=v.dist;st.camOv=true};
    st.tick.push(()=>{const W=st.walk;if(!ncCamK||!W||W.dest){ncArr=0;return}const n=performance.now();if(!ncArr)ncArr=n;if(!face||n-ncArr>1200){face=null;ncCam(ncCamK);ncCamK=null;ncArr=0}});
    const ncGo=(k,x,z,fx,fz)=>{goSpot(x,z,fx,fz);ncCamK=k;if(st.walk&&!st.walk.dest&&Math.hypot(st.walk.x-x,st.walk.z-z)<=.9){face=null;ncCam(k);ncCamK=null}};
    const tick1=(f,g,p)=>tone(f,.12,g||.02,[[1,1]],p||0);
    function rainSound(sec){hush(sec,.06,2600,0);const n=Math.floor(sec*16);for(let k=0;k<n;k++)later(()=>tick1(1800+Math.random()*3600,.008+Math.random()*.014,Math.random()*1.4-.7),k/n*sec*1000*(.6+.4*Math.random()))}
    function rsReset(){for(const pn of RS.pins)pn.visible=false;for(const pb of RS.peb)pb.visible=true;RG.add(RS.cork);RS.cork.visible=true;RS.flips=0;RS.cork.position.copy(RS.cork0);RS.cork.rotation.set(0,0,0);RS.kept=false;RS.bundle.visible=true;RS.sack.visible=false;RS.tube.rotation.z=Math.PI/2;RS.tube.position.y=1.32;RS.tilt=null}
    function startRain(){stopAct(true);rsReset();ncGo('rain',-3.4,4.25,-3.5,2.9);A={k:'rain',step:0,peb:0,heard:0};rmHint('🎋 Làm ống mưa · Bước 1/4 · chạm bó que tre trên bàn để cắm que xoắn quanh ống');render()}
    function rsTap(what){if(!A&&RS.kept&&(what==='tube'||what==='cork')){if(!RS.tilt){RS.tilt={t0:performance.now(),from:RS.flips||0};later(()=>rainSound(5),700);rmHint('🌧 Ống mưa của bạn trên bàn Nhà Thanh · nghe mưa rơi…')}return}if(!A||A.k!=='rain'){startRain();return}
      if(A.step===0){if(what!=='bundle'){rmHint('🎋 Bước 1/4 · chạm bó que tre bên trái ống để cắm que');return}RS.pins.forEach((pn,i)=>later(()=>{pn.visible=true;tick1(900+i*40,.03)},i*110));later(()=>{RS.bundle.visible=false;if(A&&A.k==='rain'){A.step=1;rmHint('🪨 Bước 2/4 · chạm bát sỏi ba lần để rót sỏi vào ống');render()}},14*110+200);A.step=.5;rmHint('🎋 Que tre đang xoắn quanh ống như bậc thang cho sỏi lăn…');return}
      if(A.step===1){if(what!=='bowl'){rmHint('🪨 Bước 2/4 · chạm bát sỏi để rót sỏi vào ống');return}A.peb++;const n=A.peb*5;RS.peb.forEach((pb,i)=>{if(i<n||A.peb>=3)pb.visible=false});rainSound(1.8);/* sỏi rơi qua các que tre trong ống đứng là đã nghe tiếng mưa */
        if(A.peb>=3){A.step=2;rmHint('🪵 Bước 3/4 · chạm nút bần để đậy lên miệng ống')}else rmHint('🪨 Vốc sỏi '+A.peb+'/3 · nghe sỏi rơi như mưa · chạm bát sỏi lần nữa');render();return}
      if(A.step===2){if(what!=='cork'){rmHint('🪵 Bước 3/4 · chạm nút bần bên phải để đậy lên miệng ống');return}RS.tube.add(RS.cork);RS.cork.position.set(.5,0,0);RS.cork.rotation.set(0,0,-Math.PI/2);/* nút gắn vào ống để lật theo ống */tone(220,.3,.06,[[1,1]],0);A.step=3;rmHint('🌧 Bước 4/4 · chạm ống tre để lật ngược ống, nghe mưa rơi');render();return}
      if(A.step===3){if(what!=='tube'&&what!=='cork'){rmHint('🌧 Chạm ống tre để lật ngược nghe mưa');return}if(RS.tilt)return;
        RS.tilt={t0:performance.now(),from:RS.flips||0};later(()=>rainSound(5),700);A.heard++;rmHint('🌧 Nghe mưa rơi trong ống… thở chậm theo tiếng mưa');later(()=>{if(A&&A.k==='rain'){rmHint('🌧 Ống mưa đã xong · chọn cách giữ ở thẻ bên dưới, hoặc chạm ống để nghe mưa tiếp');rsStore()}},A.heard>1?5600:3200)}}
    st.tick.push(()=>{const T2=RS.tilt;if(!T2)return;/* 05/12 (người dùng dặn): mỗi lần chạm, ống lật ngược đầu 180 độ rồi lại đứng, sỏi rơi lại từ trên xuống */const u=Math.min(1,(performance.now()-T2.t0)/1300),e=u*u*(3-2*u);RS.tube.rotation.z=Math.PI/2+Math.PI*(T2.from+e);RS.tube.position.y=1.32+.22*Math.sin(Math.PI*e);if(u>=1){RS.tilt=null;RS.flips=T2.from+1}});
    window.__thanh={rain:w=>rsTap(w),start:()=>startRain()};/* chụp thử */
    function rsStore(){if(!A||A.k!=='rain'||A.card)return;const a=A;a.card=1;yenMadeShow({obj:madeObj(RS.tube),view:{tilt:.25},bag:{kind:'rainstick',label:'Ống tre, sỏi suối, nút bần',data:{where:'Nhà Thanh'}},place:{t:'🏡 Để trên bàn Nhà Thanh',go:()=>'🌧 Ống mưa nằm lại trên bàn Nhà Thanh, chạm ống để nghe mưa bất cứ lúc nào'},redo:()=>{if(st.run)startRain()},
      after:k=>{if(A!==a||!st.run)return;st.camOv=false;ncCamK=null;A=null;if(k==='place'){RS.kept=true;rmHint('🏡 Ống mưa nằm lại trên bàn Nhà Thanh · chạm ống để nghe mưa bất cứ lúc nào')}else{rsReset();if(k==='bag'||k==='gift')rmHint('🎒 Ống mưa đã vào Túi An Yên · Mang Yên về: lần tới trời mưa, dừng tay nghe mưa một phút');else if(k==='drop')rmHint('🍃 Đã buông bỏ ống mưa. Tiếng mưa vẫn ở lại trong lòng')}render()}})}
    /* 05/12 (người dùng dặn): làm đàn kalimba gỗ. Chạm từng phím thép nằm cạnh hộp gỗ để gắn lên đàn (mỗi phím một nốt ngũ cung) → gảy thử vài nốt → chạm túi vải để cất */
    function klReset(){KL.kept=false;for(const t of KL.tines){t.position.copy(t.userData.home);t.rotation.set(0,t.userData.ry,0);t.userData.fit=false}KL.sack.visible=false}
    function startKal(){stopAct(true);klReset();ncGo('kal',3.4,4.25,3.5,2.9);A={k:'kal',n:0,played:0};rmHint('🎹 Làm đàn kalimba · chạm từng phím thép cạnh hộp gỗ để gắn lên đàn (0/8)');render()}
    const KL_F=[523,587,659,698,784,880,988,1046],KL_N=['Đô','Rê','Mi','Fa','Son','La','Si','Đô cao'];const klNote=t=>{tone(KL_F[t.userData.note],1.8,.09,[[1,1],[3,.22],[5.8,.06]],0);t.userData.ring=performance.now()};
    function klTap(i){if(!A&&KL.kept&&typeof i==='number'){klNote(KL.tines[i]);return}if(!A||A.k!=='kal'){startKal();return}if(i==='sack')return;if(i==='box'){rmHint(A.n<8?'🎹 Chạm một phím thép nằm cạnh hộp gỗ để gắn lên đàn ('+A.n+'/8)':'🎹 Chạm từng phím để gảy');return}
      const t=KL.tines[i];if(!t.userData.fit){t.userData.fit=true;t.position.copy(t.userData.on);t.rotation.set(-.06,0,0);A.n++;klNote(t);if(A.n>=8){rmHint('🎹 Đàn kalimba đã xong · chọn cách giữ ở thẻ bên dưới, hoặc chạm từng phím để gảy');later(()=>klStore(),900)}else rmHint('🎹 Phím '+KL_N[t.userData.note]+' đã gắn · chạm phím tiếp theo ('+A.n+'/8)');render();return}
      klNote(t)}
    st.tick.push(()=>{for(const t of KL.tines){if(!t.userData.fit)continue;const u=(performance.now()-(t.userData.ring||0))/1000;t.rotation.x=-.06+(u<.8?Math.sin(u*70)*.05*(.8-u):0)}});
    function klStore(){if(!A||A.k!=='kal'||A.card)return;const a=A;a.card=1;const KO=[6,4,2,0,1,3,5,7];/* thứ tự phím từ trái sang phải như trên đàn: phím trầm dài nhất ở giữa */yenMadeShow({play:{kind:'tines',keys:KO.map(k=>({c:'#'+KL.tines[k].material.color.getHexString(),h:KL.tines[k].userData.len/.42,n:KL_N[k]})),tap:j=>klNote(KL.tines[KO[j]]),all:()=>[0,2,4,7,4,2,0].forEach((k,i)=>setTimeout(()=>klNote(KL.tines[k]),i*200))},bag:{kind:'kalimba',label:'Hộp gỗ, tám phím nhiều màu',data:{tines:8,colors:KL.tines.map(x=>'#'+x.material.color.getHexString()),where:'Nhà Thanh'}},place:{t:'🏡 Để trên bàn Nhà Thanh',go:()=>'🎹 Đàn kalimba nằm lại trên bàn Nhà Thanh, chạm phím để gảy bất cứ lúc nào'},redo:()=>{if(st.run)startKal()},
      after:k=>{if(A!==a||!st.run)return;st.camOv=false;ncCamK=null;A=null;if(k==='place'){KL.kept=true;rmHint('🏡 Đàn kalimba nằm lại trên bàn Nhà Thanh · chạm phím để gảy bất cứ lúc nào')}else{klReset();if(k==='bag'||k==='gift')rmHint('🎒 Đàn kalimba đã vào Túi An Yên · Mang Yên về: tối nay ngân nga một giai điệu ngắn trước khi ngủ');else if(k==='drop')rmHint('🍃 Đã buông bỏ cây đàn. Giai điệu vẫn ở lại trong lòng')}render()}})}
    /* 05/12 (người dùng duyệt): miết vành chuông cho nước gợn sóng. Chạm bình nước để rót vào chuông trầm ở giữa → mỗi lần chạm chuông, dùi gỗ miết một vòng quanh vành, tiếng ngân dày dần, mặt nước gợn mạnh dần; từ vòng thứ ba nước nhảy thành giọt; đủ năm vòng thì xong */
    const RIM={r:.26,y:.61};{const wm=new THREE.MeshStandardMaterial({color:'#9fd0d6',roughness:.1,metalness:.2,transparent:true,opacity:.75});RIM.water=new THREE.Mesh(new THREE.CircleGeometry(RIM.r*.93,28),wm);RIM.water.rotation.x=-Math.PI/2;RIM.water.position.set(0,RIM.y+.15,0);RIM.water.visible=false;BG.add(RIM.water);
      RIM.rings=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,28),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,RIM.y+.153,0);BG.add(m);return m});
      RIM.drops=[...Array(10)].map((_,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.012,6,5),wm);m.visible=false;m.userData={a:i/10*Math.PI*2,ph:Math.random()};BG.add(m);return m});
      const jg=new THREE.Group();jg.position.set(.45,0,.42);BG.add(jg);RIM.jug=jg;const sd=new THREE.Mesh(new THREE.CylinderGeometry(.14,.16,.42,14),mat('#d9b27a'));sd.position.y=.21;jg.add(sd);const body=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.07,0],[.09,.08],[.07,.17],[.045,.2],[.055,.24]].map(([a,c])=>new THREE.Vector2(a,c)),16),new THREE.MeshStandardMaterial({color:'#e9e4d6',roughness:.4,side:THREE.DoubleSide}));body.position.y=.42;jg.add(body);RIM.jugBody=body;
      const hd=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,6,14,Math.PI),mat('#e9e4d6'));hd.rotation.z=-Math.PI/2;hd.position.set(.09,.54,0);jg.add(hd);rTap(st,hit(jg,0,.45,0,.34,.75,.34),()=>rimTap('jug'))}
    function rimTone(f,sec,gain){const ac=audio();if(!ac)return;const t0=ac.currentTime,g=ac.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(gain,t0+sec*.7);g.gain.setValueAtTime(gain,t0+sec);g.gain.exponentialRampToValueAtTime(.0001,t0+sec+3.5);g.connect(ac.destination);for(const [m,a] of [[1,1],[2.76,.22],[1.004,.5]]){const o=ac.createOscillator(),og=ac.createGain();o.type='sine';o.frequency.value=f*m;og.gain.value=a;o.connect(og).connect(g);o.start(t0);o.stop(t0+sec+3.6)}}
    function rimReset(){RIM.water.visible=false;for(const m of RIM.rings)m.material.opacity=0;for(const d of RIM.drops)d.visible=false;RIM.lap=null;RIM.amp=0;RIM.jugBody.rotation.z=0;mallet.rotation.set(0,0,Math.PI/2);mallet.position.set(0,.6,.24)}
    function startRim(){stopAct(true);rimReset();ncGo('rim',-2.45,1.9,-3.3,.4);A={k:'rim',n:0,water:false};rmHint('💧 Miết vành chuông · chạm bình nước cạnh chuông để rót nước vào chuông trầm');render()}
    function rimTap(what){if(!A||A.k!=='rim'){startRim();return}if(RIM.lap||A.busy)return;
      if(!A.water){if(what!=='jug'){rmHint('💧 Chạm bình nước trắng cạnh chuông để rót nước trước');return}A.busy=1;RIM.jugBody.rotation.z=.9;hush(1.6,.05,1800,0);later(()=>{RIM.jugBody.rotation.z=0;RIM.water.visible=true;if(A&&A.k==='rim'){A.busy=0;A.water=true;rmHint('🥢 Chạm chuông để miết dùi gỗ một vòng quanh vành · vòng 1/5')}},1600);return}
      if(what==='jug'){rmHint('🥢 Nước đủ rồi · chạm chuông để miết dùi quanh vành');return}
      A.n++;RIM.lap={t0:performance.now(),sec:4};rimTone(147,4,.05+A.n*.02);rmHint('〰️ Vòng '+A.n+'/5 · dùi miết chậm quanh vành, thở ra dài theo tiếng ngân'+(A.n>=3?' · nhìn nước nhảy':''));render();
      later(()=>{if(!A||A.k!=='rim')return;if(A.n>=5){A=null;st.camOv=false;ncCamK=null;later(rimReset,6000);rmHint('🙏 Năm vòng đã xong, nước lặng dần · Mang Yên về: lúc rửa bát, miết ngón tay quanh vành một chiếc ly và nghe nó ngân');render()}else rmHint('🥢 Chạm chuông để miết vòng '+(A.n+1)+'/5 · nước gợn mạnh dần')},4300)}
    st.tick.push(t=>{const now=performance.now(),L=RIM.lap;let tgt=0;if(L){const u=(now-L.t0)/1000/L.sec;if(u>=1){RIM.lap=null;mallet.rotation.set(0,0,Math.PI/2);mallet.position.set(0,.6,.24)}else{const a=u*Math.PI*2-Math.PI/2,rr=RIM.r*1.08;mallet.position.set(Math.cos(a)*rr,RIM.y+.3,Math.sin(a)*rr);mallet.rotation.set(0,0,.25);tgt=Math.min(1,((A&&A.n)||1)/5+.1)}}
      RIM.amp=(RIM.amp||0)+(tgt-(RIM.amp||0))*(tgt>(RIM.amp||0)?.04:.006);const am=RIM.amp;if(!RIM.water.visible)return;RIM.rings.forEach((m,i)=>{const ph=(t*.9+i/3)%1;m.scale.setScalar(RIM.r*.9*(.15+ph*.85));m.material.opacity=am*.7*(1-ph)});
      const jump=am>.55;for(const d of RIM.drops){d.visible=jump;if(!jump)continue;const ph=(t*2.2+d.userData.ph)%1,rr=RIM.r*.78;d.position.set(Math.cos(d.userData.a)*rr,RIM.y+.155+Math.sin(ph*Math.PI)*.09*(am-.4),Math.sin(d.userData.a)*rr)}});
    /* Làm chuông gió của mình: chọn từ 3 ống trở lên (tối đa cả 7 ống) trên khay; 12/12 người dùng dặn: chọn mấy ống cũng được, ít nhất 3 → chạm cuộn dây để buộc → chọn màu dây, chữ khắc → treo lên xà tre ngay trên đầu bàn làm chuông (04/12 chị dặn: làm xong nhìn thấy liền) → chạm để cất vào Túi An Yên */
    const BEAM_Z=[.4,-.25,1.05,-.9];let beamN=0;const beamMine=[];/* chỗ treo trên xà hiên phải (x=H-.3, cao PH), giữa hai cột tre trước bàn; làm thêm chuông thì treo dịch sang bên */
    const CORD=[['Đỏ son','#b5452e'],['Xanh rêu','#3e6e52'],['Chàm','#2f4f6e'],['Nâu gỗ','#6b4a32'],['Vàng nghệ','#c99a2e']],WORDS=['An','Tĩnh','Thương','Vui','Biết ơn'];
    /* tới đứng trước góc của hoạt động, tới nơi thì xoay người và góc nhìn về phía đồ vật (fx,fz) */
    let face=null;const goSpot=(x,z,fx,fz)=>{const W=st.walk;if(!W)return;W.zf=.75;W.pl=.35;if(W.goTo&&Math.hypot(W.x-x,W.z-z)>.9)W.goTo(x,z);face={fx,fz}};
    st.tick.push(()=>{const W=st.walk;if(!face||!W||W.dest||W.sit)return;const dx=face.fx-W.x,dz=face.fz-W.z,want=Math.atan2(-dx,-dz);let d=want-W.cy0-W.yo;d=Math.atan2(Math.sin(d),Math.cos(d));W.yo+=d*.12;let da=Math.atan2(dx,dz)-W.a;da=Math.atan2(Math.sin(da),Math.cos(da));W.a+=da*.15;if(Math.abs(d)<.01&&Math.abs(da)<.01)face=null});
    /* 05/12 (chị dặn): làm chuông gió thì camera lại gần bàn, nhìn chếch từ phía trái nhân vật để giá ống và khay to rõ, dễ chạm; treo xong thì nhìn lên xà; bước đi là camera trả về như cũ */
    const WC_CAM={tube:()=>({t:[3.4,1.2,.4],yaw:-2.05,pitch:.32,dist:innerWidth<innerHeight?2.5:1.95}),hang:()=>({t:[5,2.85,.4],yaw:-2.0,pitch:.08,dist:innerWidth<innerHeight?2.9:2.4})};let wcCamK=null;
    const wcCam=k=>{const v=WC_CAM[k]();st.target.set(...v.t);st.yaw=st.yawC=v.yaw;st.pitch=v.pitch;st.dist=v.dist;st.camOv=true};
    let wcArr=0;st.tick.push(()=>{const W=st.walk;if(!wcCamK||!W||W.dest){wcArr=0;return}const n=performance.now();if(!wcArr)wcArr=n;if(!face||n-wcArr>1200){face=null;wcCam(wcCamK);wcCamK=null;wcArr=0}});/* tới nơi: xoay người xong (hoặc sau 1,2 giây) thì camera lại gần */
    function startWc(){stopAct(true);goSpot(2.3,1.2,3.3,.25);wcCamK='tube';if(st.walk&&!st.walk.dest&&Math.hypot(st.walk.x-2.3,st.walk.z-1.2)<=.9){face=null;wcCam('tube');wcCamK=null}A={k:'wc',sel:[]};for(const t of tubes)t.position.y=t.userData.y0;rmHint('🎐 Chạm các ống đồng trên khay để nghe, chọn ít nhất 3 ống bạn thích');render()}
    function wcTube(k){if(!A||A.k!=='wc'||A.mesh){tone(NOTES[k],3,.06,[[1,1],[2.76,.2]],0);rmHint('🎐 Ống '+NOTE_N[k]+' · chạm khay để làm chuông gió của bạn');return}const i=A.sel.indexOf(k);tone(NOTES[k],3,.06,[[1,1],[2.76,.2]],0);
      if(i>=0){A.sel.splice(i,1);tubes[k].position.y=tubes[k].userData.y0}else{A.sel.push(k);tubes[k].position.y=tubes[k].userData.y0+.08}
      rmHint(A.sel.length<3?'🎐 Đã chọn '+A.sel.length+' ống · chọn thêm '+(3-A.sel.length)+' ống nữa':'🎐 '+A.sel.length+' ống: '+A.sel.map(x=>NOTE_N[x]).join(', ')+' · chạm cuộn dây đỏ để buộc thành chuông');render()}
    /* 05/12 (chị dặn: chọn bằng vật thật, không hiện bảng): buộc dây thì trên khay bày 5 cuộn dây màu, chạm một cuộn để chọn; rồi bày 5 thẻ gỗ khắc sẵn chữ, chạm một thẻ để khắc lên chuông */
    const WCP={cord:new THREE.Group(),word:new THREE.Group()};for(const g of Object.values(WCP)){g.position.y=-20;WG.add(g)}
    CORD.forEach(([n,c],i)=>{const x=-.48+i*.24,sp=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.1,18),mat(c));sp.position.set(x,.88,.12);WCP.cord.add(sp);
      for(const y of [.825,.935]){const rim=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.012,18),mat('#c9a676'));rim.position.set(x,y,.12);WCP.cord.add(rim)}
      const h=hit(WCP.cord,x,.9,.12,.22,.26,.3);rTap(st,h,()=>wcCord(i));rTap(st,sp,()=>wcCord(i))});
    /* 05/12 (người dùng dặn): thêm thẻ thứ sáu để người chơi tự ghi chữ của mình, tối đa 20 ký tự */WORDS.concat(['Tự ghi']).forEach((w,i)=>{const x=-.525+i*.21,cv=document.createElement('canvas');cv.width=256;cv.height=176;const c2=cv.getContext('2d');c2.fillStyle='#e9d6ae';c2.fillRect(0,0,256,176);c2.strokeStyle='#a77a48';c2.lineWidth=8;c2.strokeRect(6,6,244,164);
      c2.fillStyle='#5a3a22';c2.textAlign='center';c2.textBaseline='middle';c2.font='600 '+(w.length>4?54:72)+'px Georgia,serif';if(i>=WORDS.length){c2.setLineDash([14,10]);c2.lineWidth=5;c2.strokeRect(22,22,212,132);c2.setLineDash([]);c2.font='italic 600 60px Georgia,serif'}c2.fillText(w,128,92);const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
      const g=new THREE.Group();g.position.set(x,.83,.12);g.rotation.x=-.35;WCP.word.add(g);const bk=new THREE.Mesh(new THREE.BoxGeometry(.19,.14,.012),mat('#b88a55'));bk.position.y=.07;g.add(bk);
      const f=new THREE.Mesh(new THREE.PlaneGeometry(.18,.13),new THREE.MeshStandardMaterial({map:tx,roughness:.9}));f.position.set(0,.07,.007);g.add(f);rTap(st,f,()=>wcWord(i));rTap(st,bk,()=>wcWord(i));rTap(st,hit(WCP.word,x,.9,.12,.2,.2,.1),()=>wcWord(i))});
    const wcShow=k=>{WCP.cord.position.y=k==='cord'?0:-20;WCP.word.position.y=k==='word'?0:-20;const base=!k;cord.visible=base;cord.position.y=base?.86:-20;cordHit.position.y=base?.9:-20;/* vật ẩn vẫn chắn tia chạm, nên dời hẳn cuộn dây gốc đi */for(const o of WG.children)if(o.userData.wcBase)o.visible=base};
    function wcTie(){if(!A||A.k!=='wc'){startWc();return}if(A.mesh||A.step)return;if(A.sel.length<3){rmHint('Chọn ít nhất 3 ống trước đã');return}A.sel.sort((a,b)=>a-b);
      A.step='cord';wcShow('cord');rmHint('🧵 Chạm một cuộn dây trên khay để chọn màu dây');render()}
    function wcCord(i){if(!A||A.k!=='wc'||A.step!=='cord')return;A.col=i;A.step='word';tone(NOTES[A.sel[0]],2,.04,[[1,1]],0);wcShow('word');rmHint('🪵 Dây '+CORD[i][0].toLowerCase()+' · chạm một thẻ gỗ để khắc chữ lên chuông, hoặc thẻ Tự ghi để viết chữ của bạn');render()}
    function wcWord(i){if(!A||A.k!=='wc'||A.step!=='word')return;if(i>=WORDS.length){wcWrite();return}wcWriteOff();A.word=WORDS[i];A.step=null;wcShow(null);hang()}
    let wcW=null;const wcWriteOff=()=>{if(wcW){wcW.remove();wcW=null}};
    function wcWrite(){if(wcW){wcW.querySelector('input').focus();return}const d=wcW=document.createElement('div');d.style.cssText='position:absolute;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:30;display:flex;gap:8px;align-items:center;padding:10px 12px;border-radius:16px;background:rgba(12,40,36,.94);border:1px solid rgba(214,182,121,.5);max-width:92vw';
      d.innerHTML='<input maxlength="20" placeholder="Chữ của bạn (tối đa 20 ký tự)" style="width:min(62vw,250px);padding:9px 12px;border-radius:12px;border:1px solid #c9a676;background:#fbf6ea;color:#3a2416;font-size:16px"><button type="button" data-ok style="padding:9px 14px;border-radius:12px;border:0;background:#c9a45f;color:#2a1c10;font-weight:700">Khắc</button><button type="button" data-no style="padding:9px 10px;border-radius:12px;border:1px solid rgba(214,182,121,.5);background:none;color:#f3e6c4">Thôi</button>';
      roomBox.appendChild(d);const inp=d.querySelector('input'),ok=()=>{const w=inp.value.replace(/[<>&"]/g,'').trim().slice(0,20);if(!w){inp.focus();return}if(!A||A.k!=='wc'||A.step!=='word'){wcWriteOff();return}wcWriteOff();A.word=w;A.step=null;wcShow(null);hang()};
      d.querySelector('[data-ok]').onclick=ok;d.querySelector('[data-no]').onclick=()=>{wcWriteOff();rmHint('🪵 Chạm một thẻ gỗ để khắc chữ lên chuông, hoặc thẻ Tự ghi để viết chữ của bạn')};inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok()};inp.onkeyup=e=>e.stopPropagation();rmHint('✎ Viết chữ của bạn (tối đa 20 ký tự) rồi bấm Khắc');setTimeout(()=>inp.focus(),50)}
    function hang(){if(!A||A.k!=='wc')return;for(const t of tubes)t.position.y=t.userData.y0;const slot=beamN++%BEAM_Z.length;if(beamMine[slot])beamMine[slot].position.y=-50;const g=mkChime(H-.3,PH-.2,BEAM_Z[slot],A.sel.length,CORD[A.col][1],A.sel);g.scale.setScalar(1.3);beamMine[slot]=g;g.userData.notes=A.sel.slice();A.mesh=g;A.idx=chimes.length-1;myRing.visible=false;ringMine(g);wcCam('hang');
      sh.send({k:'wc',n:A.sel,c:A.col});rmHint('🎐 Chuông gió "'+A.word+'" đã treo lên xà ngay trên bàn · chọn cách giữ ở thẻ bên dưới');render();later(()=>wcStore(),1400)}
    function wcStore(){if(!A||A.k!=='wc'||!A.mesh)return false;if(A.card){ringMine(A.mesh);return true}const a=A;a.card=1;const label='Chuông gió '+A.sel.length+' ống · dây '+CORD[A.col][0].toLowerCase()+' · chữ '+A.word;
      const sel=A.sel.slice(),mesh=A.mesh;yenMadeShow({play:{kind:'tubes',cord:CORD[A.col][1],keys:sel.map(k=>({c:'#'+tubeM[k].color.getHexString(),h:1-k*.1,n:NOTE_N[k]})),tap:j=>{tone(NOTES[sel[j]],3.2,.05,[[1,1],[2.76,.25]],(j-(sel.length-1)/2)*.15);mesh.userData.ring=performance.now()},all:()=>ringMine(mesh)},bag:{kind:'windchime',label,data:{notes:A.sel,cord:CORD[A.col][1],word:A.word,where:'Nhà Thanh'}},place:{t:'🏡 Treo lại trên xà Nhà Thanh',go:()=>'🎐 Chuông gió ở lại trên xà Nhà Thanh, ngân cùng gió cho mọi người ghé qua'},redo:()=>{if(st.run)startWc()},
        after:k=>{if(A!==a||!st.run)return;const g=a.mesh;st.camOv=false;wcCamK=null;A=null;if(k==='redo'||k==='drop')g.position.y=-50;else ringMine(g);if(k==='place')rmHint('🏡 Chuông gió ở lại trên xà Nhà Thanh · chạm chuông để nghe ngân');else if(k==='bag'||k==='gift')rmHint('🎒 Chuông gió đã vào Túi An Yên · Mang Yên về: mở cửa sổ, nghe gió một phút');else if(k==='drop')rmHint('🍃 Đã buông bỏ chuông gió. Gió vẫn ngân ngoài hiên');render()}});return true}
    /* bảng hỏi nhanh (dùng lại kiểu bảng chọn của Nhà Sắc, không lưu đã xem) */
    function ask(q,items){const stage=document.querySelector('#roomBox .rm-stage');if(!stage){items[0].go();return}const old=stage.querySelector('.rm-choose.rm-ask');if(old)old.remove();
      const box=document.createElement('div');box.className='rm-choose rm-ask';box.setAttribute('role','dialog');box.setAttribute('aria-label',q);
      box.innerHTML='<b>'+q+'</b><div class="rc-list">'+items.map((it,i)=>'<button type="button" data-rc="'+i+'"><span class="rc-ic">'+it.icon+'</span><span class="rc-tx"><em>'+it.t+'</em>'+(it.s?'<small>'+it.s+'</small>':'')+'</span></button>').join('')+'</div><button type="button" class="rc-skip" data-rc="-1">Để sau</button>';
      box.addEventListener('pointerdown',e=>e.stopPropagation());box.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rc]');if(!b)return;e.stopPropagation();box.remove();const i=+b.dataset.rc;if(i>=0&&items[i])items[i].go()});stage.appendChild(box);askBox=box}
    let askBox=null;
    function askBath(){if(sh.session&&!sh.healer){rmHint('🎼 Trong giờ phiên, '+sh.healerName()+' sẽ dẫn buổi tắm âm thanh · bạn ngồi xuống một nệm và chờ nhé');sitDown();return}
      ask(sh.healer?'Dẫn buổi tắm âm thanh cho cả nhóm':'Tắm âm thanh bao lâu?',[3,5,10].map(m=>({icon:'🎼',t:m+' phút',s:m===3?'Vừa đủ để thả lỏng':m===5?'Ba chặng trọn vẹn':'Nằm nghe thật sâu, hợp trước giờ ngủ',go:()=>{if(sh.healer){const at=Date.now()+1500;sh.send({k:'bath',m,at});later(()=>startBath(m,false),1500)}else startBath(m,false)}})))}
    /* Giờ chuông chung: mỗi 15 phút */
    let lastQ=-1;const nextQ=()=>{const d=new Date(),m=d.getMinutes(),q=(Math.floor(m/15)+1)*15,n=new Date(d);n.setMinutes(q,0,0);return n};
    const bellIv=setInterval(()=>{if(!roomOpen)return;const d=new Date(),q=d.getHours()*4+Math.floor(d.getMinutes()/15);if(lastQ<0){lastQ=q;return}if(q===lastQ)return;lastQ=q;
      strike(98,9,.14,[[1,1],[1.48,.5],[2.3,.3]]);gong.userData.ring=performance.now();const n=sh.joined?sh.n:1;rmHint('🕐 Giờ chuông · cùng dừng lại 3 hơi thở'+(n>=2?' · vừa có '+n+' người cùng dừng lại với bạn':''));render()},5000);
    /* chạm vào đồ vật */
    rTap(st,tray,()=>startWc());rTap(st,cord,()=>wcTie());const cordHit=hit(WG,.4,.9,.12,.34,.2,.34);rTap(st,cordHit,()=>wcTie());tubes.forEach((t,k)=>{rTap(st,t,()=>wcTube(k));rTap(st,hit(WG,t.position.x,t.position.y,-.22,.15,t.geometry.parameters.height+.1,.3),()=>wcTube(k))});/* ống mảnh: vùng chạm rộng cho điện thoại */rTap(st,mallet,()=>askBath());rTap(st,hit(BG,0,.6,.3,.6,.3,.36),()=>askBath());
    {const rh=(g,x,y,z,w,h,d,f)=>rTap(st,hit(g,x,y,z,w,h,d),f);rh(RG,.08,1.34,-.08,.22,1.0,.22,()=>rsTap('tube'));rh(RG,-.52,.9,.2,.36,.2,.24,()=>rsTap('bundle'));rh(RG,-.05,.92,.22,.32,.22,.3,()=>rsTap('bowl'));rh(RG,.62,.9,.2,.2,.2,.2,()=>rsTap('cork'));rh(RG,.42,.95,.22,.22,.3,.22,()=>rsTap('sack'));rh(RG,0,.4,0,1.5,.76,.7,()=>{if(!A||A.k!=='rain')startRain()});
      KL.tines.forEach((t,i)=>{rTap(st,t,()=>klTap(i));rTap(st,hit(t,0,.04,0,.07,.12,t.userData.len+.04),()=>klTap(i))/* phím mảnh: vùng chạm rộng đi theo phím */});rh(KG,-.12,.9,.24,.62,.06,.1,()=>klTap('box'));rh(KG,-.6,.95,.12,.24,.3,.24,()=>klTap('sack'))/* túi nằm bên trái hộp đàn, vùng chạm không che các phím đang chờ bên phải */;rh(KG,0,.4,0,1.5,.76,.7,()=>{if(!A||A.k!=='kal')startKal()})}
    const sh=roomShare('chuong_gio',{msg:(m,name,S2)=>{if(seatsH.onMsg(m))return;if(m.k==='cg')act(String(m.a),name);
        else if(m.k==='bath'&&S2.session&&m.from===S2.therapist){const mm=[3,5,10].includes(+m.m)?+m.m:5;later(()=>startBath(mm,true),Math.max(0,Math.min(3000,(+m.at||0)-Date.now())))}
        else if(m.k==='wc'&&Array.isArray(m.n)){const n=[...new Set(m.n.filter(x=>Number.isInteger(x)&&x>=0&&x<7))];if(n.length>=3){const slot=friends.find(f=>!f.used);if(slot){slot.used=true;const g=mkChime(slot.x,2.7,GZ,n.length,(CORD[+m.c]||CORD[0])[1],n);g.userData.notes=n;ringMine(g);rmHint('🎐 '+name+' vừa treo một chuông gió lên giá chiêng')}}}},
      people:(S2,grew)=>{seatsH.onPeople(grew);render()},change:()=>{seatsH.refresh();render()}});
    const friends=[{x:-2.05},{x:2.05}];/* hai móc dành cho chuông gió người cùng nhà vừa làm */
    const seatsH=roomSeats(st,sh,SEATS,{walkers:true,auto:true,hint:rmHint});
    /* bảng trong nút i */
    const ITEMS=[['bath','🎼','Tắm âm thanh','3, 5 hoặc 10 phút ngồi nghe chuông, chiêng ngân chồng lên nhau',()=>askBath()],['rain','🌧','Làm ống mưa','Cắm que tre, rót sỏi, đậy nút, nghiêng ống nghe mưa',()=>startRain()],
      ['wc','🎐','Làm chuông gió của mình','Chọn ống đồng, buộc dây, khắc chữ, cất vào Túi An Yên',()=>startWc()],['kal','🎹','Làm đàn kalimba gỗ','Gắn tám phím nhiều màu lên hộp gỗ, gảy một giai điệu nhỏ',()=>startKal()],['rim','💧','Miết vành chuông','Rót nước vào chuông, miết dùi quanh vành cho nước gợn sóng',()=>startRim()],
      ['scan','🔔','Quét cơ thể bằng chuông','7 tiếng chuông, thả lỏng từng vùng, khoảng 3 phút',()=>startScan()],['hum','〰️','Thở và ngân cùng chuông','5 vòng thở, ngân "hừm" theo tiếng chuông',()=>startHum()]];
    function render(){const n=sh.joined?sh.n:0,nq=nextQ(),hh=String(nq.getHours()).padStart(2,'0')+':'+String(nq.getMinutes()).padStart(2,'0');
      const st1=A?(A.k==='bath'?'🎼 Đang tắm âm thanh · còn '+Math.floor(A.left/60)+':'+String(A.left%60).padStart(2,'0'):A.k==='scan'?'🔔 Quét cơ thể · tiếng '+Math.max(1,A.i+1)+'/7':A.k==='hum'?'〰️ Thở và ngân · vòng '+Math.min(5,A.n+1)+'/5':A.k==='rain'?'🌧 Đang làm ống mưa':A.k==='rim'?'💧 Miết vành chuông · vòng '+A.n+'/5':A.k==='kal'?'🎹 Đang làm đàn kalimba · '+A.n+'/8 phím':A.k==='wc'?'🎐 Đang làm chuông gió · '+A.sel.length+' ống':'👂 Đang nghe chuông'):'';
      rmPanel.innerHTML='<p>Âm thanh là một cửa vào tĩnh lặng.'+(n>=2?' · 🔔 '+n+' người cùng nghe chuông trong nhà':'')+(sh.session?' · 🎼 Giờ phiên do '+sh.healerName()+' dẫn':'')+'</p>'+(st1?'<p class="rm-note">'+st1+' · <button type="button" data-tc="stop">Dừng</button></p>':'')+
        '<div class="rm-acts">'+ITEMS.map(([k,ic,t,s])=>'<button type="button" data-tc="'+k+'"><b>'+ic+' '+t+'</b><small>'+s+'</small></button>').join('')+'</div><p class="rm-note">🕐 Giờ chuông chung kế tiếp lúc '+hh+' · mỗi 15 phút chiêng tự ngân, cùng dừng 3 hơi thở</p>'}
    rmPanel.onclick=e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-tc]');if(!b)return;const k=b.dataset.tc;if(k==='stop'){stopAct(false);return}const it=ITEMS.find(x=>x[0]===k);if(it){if(typeof setRoomUi==='function')setRoomUi(false);it[4]()}};
    const chooser=roomChoose(st,'chuong_gio_2','Hôm nay, bạn muốn nghe gì trong Nhà Thanh?',ITEMS.map(([k,icon,t,s,go])=>({icon,t,s,go})),()=>rmHint('Nhà Thanh · chạm chuông, chiêng hay chuông gió để nghe · bấm ✦ Hoạt động để chọn việc khác'));
    if(!chooser)setTimeout(()=>{if(st.run&&!A)rmHint('Nhà Thanh · chạm chuông, chiêng hay chuông gió để nghe · bấm ✦ Hoạt động để chọn việc')},2600);
    render();
    st.cleanup=()=>{stopAct(true);clearInterval(bellIv);for(const id of T)clearTimeout(id);if(askBox)askBox.remove();seatsH.dispose();sh.off();if(st.cleanupChoose)st.cleanupChoose()}}
  /* 04/12: chai dầu gội bồ kết (Nhà Hương, kệ đồ Đảo Yên): thân chai màu tinh dầu, nhãn kem ghi "Dầu gội bồ kết thơm", nắp gỗ, nơ nhỏ ở cổ chai */
  function shampooBottle(c){const g=new THREE.Group(),ok=/^#[0-9a-f]{6}$/i.test(c||'')?c:'#c8df8a';
    const body=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.05,0],[.055,.012],[.055,.13],[.03,.165],[.018,.18],[.018,.2]].map(([x,y])=>new THREE.Vector2(x,y)),18),new THREE.MeshStandardMaterial({color:new THREE.Color(ok).lerp(new THREE.Color('#ffffff'),.15),roughness:.15,metalness:.05,transparent:true,opacity:.88}));g.add(body);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.04,12),new THREE.MeshStandardMaterial({color:'#8a6646',roughness:.6}));cap.position.y=.215;g.add(cap);
    const cv=document.createElement('canvas');cv.width=256;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#f6efdf';x.fillRect(0,0,256,128);x.strokeStyle='#b48d64';x.lineWidth=4;x.strokeRect(8,8,240,112);x.fillStyle='#4a3a2c';x.textAlign='center';x.font='italic 600 30px Georgia,serif';x.fillText('Dầu gội',128,52);x.font='600 26px Georgia,serif';x.fillText('bồ kết thơm',128,92);
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const lab=new THREE.Mesh(new THREE.CylinderGeometry(.0565,.0565,.065,20,1,true,-Math.PI*.42,Math.PI*.84),new THREE.MeshStandardMaterial({map:tx,roughness:.8}));lab.position.y=.07;g.add(lab);
    const rib=new THREE.MeshStandardMaterial({color:'#c0505a',roughness:.6});for(const s of [-1,1]){const l=new THREE.Mesh(new THREE.ConeGeometry(.014,.032,6),rib);l.rotation.z=s*Math.PI/2;l.position.set(s*.018,.17,.03);g.add(l)}
    const knot=new THREE.Mesh(new THREE.SphereGeometry(.008,8,6),rib);knot.position.set(0,.17,.032);g.add(knot);const band=new THREE.Mesh(new THREE.TorusGeometry(.027,.004,6,18),rib);band.rotation.x=Math.PI/2;band.position.y=.168;g.add(band);
    for(const s of [-1,1]){const t=new THREE.Mesh(new THREE.BoxGeometry(.006,.03,.003),rib);t.position.set(s*.007,.15,.033);t.rotation.z=s*.3;g.add(t)}return g}
  function roomXongHuong(st){
    const W=st.sc,amb=new THREE.PointLight('#ffcf8a',4,10,1.6);amb.position.set(0,2.4,-2.4);W.add(amb);
    /* 02/12 (đề xuất vẽ lại): lòng nhà 11,6 × 10,2 m khớp nhà 12,3 × 10,9 m; không còn bàn giữa nhà. Cửa sổ lớn ở vách sau, 6 bồ đoàn xếp cung quay ra cửa sổ;
       hai tủ mùi sát hai tường bên; bàn xông tinh dầu (phải) và bàn gói túi thơm (trái) sát tường gần cửa; Góc Trầm góc sau trái; Kệ Lưu Hương góc sau phải. */
    const HB=-5.1;
    // window onto Hồ Hương: a painted view of the pond and pines, with open shutters
    {const cv=document.createElement('canvas');cv.width=512;cv.height=384;const c=cv.getContext('2d');let gr=c.createLinearGradient(0,0,0,384);gr.addColorStop(0,'#cfe6dc');gr.addColorStop(.55,'#9cc6b4');gr.addColorStop(1,'#5f8f7c');c.fillStyle=gr;c.fillRect(0,0,512,384);
      for(let k=0;k<26;k++){const x=k*21+(k%3)*5,h=120+((k*53)%70);c.fillStyle=k%2?'#2f5a46':'#3e6e52';c.beginPath();c.moveTo(x,250);c.lineTo(x+14,250-h);c.lineTo(x+28,250);c.fill()}
      gr=c.createLinearGradient(0,250,0,384);gr.addColorStop(0,'#8fc0c0');gr.addColorStop(1,'#4f8a8a');c.fillStyle=gr;c.fillRect(0,250,512,134);c.fillStyle='rgba(255,250,220,.35)';for(let k=0;k<6;k++){c.beginPath();c.moveTo(220+k*12,0);c.lineTo(160+k*40,384);c.lineTo(175+k*40,384);c.lineTo(232+k*12,0);c.fill()}
      const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const view=new THREE.Mesh(new THREE.PlaneGeometry(3.0,2.0),new THREE.MeshBasicMaterial({map:tex}));view.position.set(0,2.0,HB+.07);W.add(view);
      const fr=mat('#5b3d2a');for(const [x,y,w,h] of [[0,3.04,3.24,.12],[0,.96,3.24,.12],[-1.56,2.0,.12,2.2],[1.56,2.0,.12,2.2],[0,2.0,.05,2.0]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.1),fr);b.position.set(x,y,HB+.1);W.add(b)}
      for(const sx of [-1,1]){const sh=new THREE.Group();sh.position.set(sx*1.62,2.0,HB+.12);sh.rotation.y=-sx*1.0;W.add(sh);const p=new THREE.Mesh(new THREE.BoxGeometry(.8,2.0,.04),mat('#7a5438'));p.position.x=sx*.4;sh.add(p);for(let k=0;k<11;k++){const sl=new THREE.Mesh(new THREE.BoxGeometry(.7,.03,.05),mat('#6a4630'));sl.position.set(sx*.4,-.85+k*.17,.02);sh.add(sl)}}}
    // tatami floor in front of the table
    {const t=new THREE.Mesh(new THREE.BoxGeometry(3.6,.02,2.6),mat('#b9a77a'));t.position.set(0,.01,-.9);W.add(t)}
    // cabinets: herbs on the left wall, amber bottles on the right wall; row 0 = hương đầu (top) … row 2 = hương nền (bottom)
    /* tủ hạ thấp, đồ to hơn 1,3–1,5 lần cho dễ chạm: tủ thảo mộc treo bó ở tầng trên, giỏ ở hai tầng dưới; tủ tinh dầu bốn kệ */
    const CZ=-1.2,slotPos=(side,a)=>{const col=a.i%6,row=a.tier,z=CZ-1.6+col*.64;return side<0?[-5.42,[1.8,1.61,.96][row],z]:[5.45,[1.7,1.05,.4][row]+.36,z]};
    const herbMeshes={},bottleMeshes={},rings={},bottleG={},dashM={};/* 05/12 (người dùng dặn): mùi được gợi ý theo tâm trạng có vòng đứt nét; người chơi chạm chọn thì thành vòng liền nét */const dashGeo=new THREE.TorusGeometry(.27,.02,5,5,Math.PI*2/10*.6);
    for(const side of [-1,1]){const cab=new THREE.Group();W.add(cab);const wood=mat('#6b4a32'),dark=mat('#4e3a2a');
      const back=new THREE.Mesh(new THREE.BoxGeometry(.06,2.6,4.0),dark);back.position.set(side*5.72,1.3,CZ);cab.add(back);
      for(const y of side<0?[.4,1.05,2.4]:[.4,1.05,1.7,2.4]){const sh=new THREE.Mesh(new THREE.BoxGeometry(.55,.05,4.0),wood);sh.position.set(side*5.45,y,CZ);cab.add(sh)}
      for(const z of [CZ-2,CZ+2]){const p=new THREE.Mesh(new THREE.BoxGeometry(.55,2.6,.06),wood);p.position.set(side*5.45,1.3,z);cab.add(p)}
      const strip=new THREE.Mesh(new THREE.BoxGeometry(.04,.02,3.9),new THREE.MeshBasicMaterial({color:'#ffd690'}));strip.position.set(side*5.2,2.38,CZ);cab.add(strip)}
    for(const a of AROMAS){
      // left: hanging bunch (top row) or a rattan basket of dried herbs (rows below)
      const [hx,hy,hz]=slotPos(-1,a),HS=1.3,hm=new THREE.MeshStandardMaterial({color:new THREE.Color(a.c).lerp(new THREE.Color('#8a7a52'),.35),roughness:.95,emissive:'#000000'}),hg=new THREE.Group();hg.position.set(hx,hy,hz);hg.scale.setScalar(HS);W.add(hg);
      if(a.tier===0){const b=new THREE.Mesh(new THREE.ConeGeometry(.12,.42,7),hm);b.rotation.x=Math.PI;b.position.y=.12;hg.add(b);const tie=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.05,8),mat('#c8a96a'));tie.position.y=.34;hg.add(tie);const str=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.24,3),mat('#c8a96a'));str.position.y=.48;hg.add(str)}
      else{const bk=new THREE.Mesh(new THREE.CylinderGeometry(.19,.15,.14,12,1,true),mat('#a8865a'));bk.position.y=-.36;hg.add(bk);const bot=new THREE.Mesh(new THREE.CircleGeometry(.15,12),mat('#8f6f48'));bot.rotation.x=-Math.PI/2;bot.position.y=-.43;hg.add(bot);
        for(let k=0;k<9;k++){const p=new THREE.Mesh(a.tier===2&&k%2?new THREE.BoxGeometry(.09,.025,.025):new THREE.SphereGeometry(.045,6,4),hm);p.position.set(Math.cos(k*2.4)*.09*(k%3?1:.3),-.31+(k%3)*.015,Math.sin(k*2.4)*.09*(k%3?1:.3));p.rotation.y=k;hg.add(p)}}
      herbMeshes[a.id]=hm;rTap(st,hg,()=>arTap(a.id));
      // right: amber dropper bottle with a label
      const [bx,by,bz]=slotPos(1,a),bg=new THREE.Group();bg.position.set(bx,by-.36,bz);bg.scale.setScalar(1.5);W.add(bg);const bm=new THREE.MeshStandardMaterial({color:'#8a4a18',roughness:.25,metalness:.1,transparent:true,opacity:.92,emissive:'#000000'});
      const body=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.07,0],[.075,.02],[.075,.16],[.05,.2],[.025,.22],[.025,.25]].map(([x,y])=>new THREE.Vector2(x,y)),14),bm);bg.add(body);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.05,10),mat('#2b2420'));cap.position.y=.275;bg.add(cap);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.028,8,6),mat('#1e1a18'));bulb.scale.y=1.4;bulb.position.y=.32;bg.add(bulb);
      const lc=document.createElement('canvas');lc.width=128;lc.height=96;const lx=lc.getContext('2d');lx.fillStyle='#f3ead2';lx.fillRect(0,0,128,96);lx.fillStyle=a.c;lx.beginPath();lx.arc(64,36,22,0,7);lx.fill();lx.fillStyle='#3a2b1f';lx.font='bold 17px sans-serif';lx.textAlign='center';lx.fillText(a.name,64,84,120);
      const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;const label=new THREE.Mesh(new THREE.PlaneGeometry(.12,.09),new THREE.MeshBasicMaterial({map:lt}));label.position.set(-.077,.09,0);label.rotation.y=-Math.PI/2;bg.add(label);
      {/* 04/12: vùng chạm rộng hơn thân lọ, dễ trúng trên màn cảm ứng */const hb=new THREE.Mesh(new THREE.BoxGeometry(.24,.42,.26),new THREE.MeshBasicMaterial({visible:false}));hb.position.y=.17;bg.add(hb)}bottleMeshes[a.id]=bm;bottleG[a.id]=bg;rTap(st,bg,()=>arTap(a.id));
      for(const [side,x,y,z] of [[-1,hx,hy-(a.tier?.25:-.15),hz],[1,bx,by,bz]]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.27,.024,6,24),new THREE.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:0}));ring.position.set(x+side*-.3,y-.15,z);ring.rotation.y=Math.PI/2;W.add(ring);(rings[a.id]=rings[a.id]||[]).push(ring);const dm=dashM[a.id]=dashM[a.id]||new THREE.MeshBasicMaterial({color:'#fff1c9',transparent:true,opacity:0}),dg=new THREE.Group();dg.position.copy(ring.position);dg.rotation.y=Math.PI/2;for(let k=0;k<10;k++){const s=new THREE.Mesh(dashGeo,dm);s.rotation.z=k*Math.PI/5;dg.add(s)}W.add(dg)}}
    // low table, diffuser (left) and clay censer (right), four cushions
    /* 04/12: hai bàn đứng sát tường gần cửa: phải là bàn xông hương (đèn xông tinh dầu và lư đất), trái là bàn làm xà phòng hoa khô */const BZ=2.2,BX=5.3;
    for(const sx of [-1,1]){const g=new THREE.Group();g.position.set(sx*BX,0,BZ);W.add(g);const top=new THREE.Mesh(new THREE.BoxGeometry(.85,.07,1.9),mat('#5a3d2a'));top.position.y=.85;g.add(top);
      const body=new THREE.Mesh(new THREE.BoxGeometry(.75,.6,1.8),mat('#6b4a32'));body.position.y=.45;g.add(body);const kick=new THREE.Mesh(new THREE.BoxGeometry(.7,.15,1.7),mat('#4e3a2a'));kick.position.y=.075;g.add(kick)}
    const diff=new THREE.Group();diff.position.set(BX-.1,.885,BZ-.45);diff.scale.setScalar(1.5);W.add(diff);diff.add(new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.2,18),mat('#e8e0d2')));diff.children[0].position.y=.1;
    const bowl=new THREE.Mesh(new THREE.SphereGeometry(.15,20,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#f4f1ea',transparent:true,opacity:.55,roughness:.3,side:THREE.DoubleSide}));bowl.rotation.x=Math.PI;bowl.position.y=.36;diff.add(bowl);
    const water=new THREE.Mesh(new THREE.CircleGeometry(.14,22),new THREE.MeshStandardMaterial({color:'#bfe0e0',roughness:.1,transparent:true,opacity:.85}));water.rotation.x=-Math.PI/2;water.position.y=.33;diff.add(water);
    const candle=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.04,10),new THREE.MeshBasicMaterial({color:'#ffcf6a'}));candle.position.y=.16;diff.add(candle);
    const pip=new THREE.Group();pip.position.set(-.1,.75,.0);diff.add(pip);{const tube=new THREE.Mesh(new THREE.CylinderGeometry(.008,.012,.16,8),new THREE.MeshStandardMaterial({color:'#f6f6f2',transparent:true,opacity:.6}));pip.add(tube);const bulbP=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),mat('#2b2420'));bulbP.scale.y=1.4;bulbP.position.y=.1;pip.add(bulbP)}pip.visible=false;
    const drop=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),new THREE.MeshStandardMaterial({color:'#f2c34a',emissive:'#a8781a',emissiveIntensity:.5}));drop.visible=false;diff.add(drop);
    const ripple=new THREE.Mesh(new THREE.RingGeometry(.02,.03,24),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,side:THREE.DoubleSide}));ripple.rotation.x=-Math.PI/2;ripple.position.y=.335;diff.add(ripple);
    const cen=new THREE.Group();cen.position.set(BX-.1,.885,BZ+.45);cen.scale.setScalar(1.4);W.add(cen);cen.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.12,.01],[.17,.08],[.16,.16],[.18,.18]].map(([x,y])=>new THREE.Vector2(x,y)),18),mat('#9a5a38')));
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.175,.012,6,24),new THREE.MeshStandardMaterial({color:'#c28a4a',metalness:.6,roughness:.35}));rim.rotation.x=Math.PI/2;rim.position.y=.18;cen.add(rim);
    const coals=new THREE.Mesh(new THREE.CircleGeometry(.15,18),new THREE.MeshBasicMaterial({color:'#7a2a12'}));coals.rotation.x=-Math.PI/2;coals.position.y=.165;cen.add(coals);
    const dish=new THREE.Mesh(new THREE.CylinderGeometry(.12,.1,.02,16),mat('#d8cba8'));dish.position.set(.35,.01,.12);cen.add(dish);const tongs=new THREE.Mesh(new THREE.BoxGeometry(.24,.01,.02),new THREE.MeshStandardMaterial({color:'#b07a3a',metalness:.6,roughness:.3}));tongs.position.set(.3,.02,-.12);tongs.rotation.y=.4;cen.add(tongs);
    const pinch=[];for(let k=0;k<3;k++){const p=new THREE.Group();p.visible=false;cen.add(p);pinch.push(p)}
    /* 27/11: 6 tọa cụ xếp quanh bàn (2 trước, 2 sau, 2 đầu bàn), chạm tọa cụ để ngồi quay vào bàn */
    const HSEATS=[];{for(const x of [-2.1,-1.27,-.42,.42,1.27,2.1]){const z=-5.9+Math.sqrt(10.6-x*x);const cu=new THREE.Mesh(new THREE.CylinderGeometry(.3,.32,.13,18),mat('#6a7a5a'));cu.position.set(x,.065,z);W.add(cu);
      /* sáu bồ đoàn xếp cung, cùng quay ra cửa sổ nhìn Hồ Hương */const face=Math.PI+Math.atan2(x,z+5.9),ax=x,az=z+.6;/* ngồi thẳng mặt vào bàn */const k=HSEATS.length;HSEATS.push({x,z,a:face,y:.1,ax,az});rTap(st,cu,()=>{st.camOv=false;if((S.step==='drip'||S.step==='burn')&&S.done>=S.plan.length&&!turns.watching()){doA('sit');return}if(seatsH.tap(k))rmHint('🧘 Ngồi nhìn ra Hồ Hương · bấm Đứng lên để rời chỗ')})}
      st.blocks=(st.blocks||[]).concat([[-5.8,BZ-1,-4.85,BZ+1],[4.85,BZ-1,5.8,BZ+1],[-5.8,CZ-2.05,-5.1,CZ+2.05],[5.1,CZ-2.05,5.8,CZ+2.05],[-1.4,HB,1.4,HB+.55],[-5,HB,-3.4,HB+.7],[3.5,HB,4.9,HB+1.1],[-5.45,3.7,-3.62,4.95]])}
    /* bệ gỗ thấp dưới cửa sổ: đèn xông chung cho người ngồi thở (04/12: lan sương khi Ngồi thở cùng hương) */const winMist=[],WIN={on:0,c:new THREE.Color('#f2efe6')};{const g=new THREE.Group();g.position.set(0,0,HB+.3);W.add(g);const b=new THREE.Mesh(new THREE.BoxGeometry(2.6,.42,.45),mat('#7a5438'));b.position.y=.21;g.add(b);
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.26,18),mat('#ece4d6'));d.position.y=.55;g.add(d);const dw=new THREE.Mesh(new THREE.SphereGeometry(.17,18,8,0,Math.PI*2,0,Math.PI/2),mat('#f4f1ea'));dw.position.y=.68;dw.scale.y=.5;g.add(dw);for(let k=0;k<12;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:'#f2efe6',transparent:true,opacity:0,depthWrite:false}));m.userData.k=k;g.add(m);winMist.push(m)}
      for(const x of [-.8,.8]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.16,12),mat('#f3e6c6'));c.position.set(x,.5,0);g.add(c);const fl=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),new THREE.MeshBasicMaterial({color:'#ffcf6a'}));fl.scale.y=1.8;fl.position.set(x,.61,0);g.add(fl)}}
    /* 04/12: Thắp một nén trầm: nén trầm chỉ hiện khi thắp, cháy ngắn dần trong 60 giây, khói theo nhịp thở */const TRAM={lit:0,t0:0};
    /* Góc Trầm (góc sau trái): kệ thấp, lư đồng ba chân, ống trầm, một bình hoa nhỏ, một bồ đoàn. Lư hương chuyển từ Nhà Thanh sang đây. */
    {const g=new THREE.Group();g.position.set(-4.2,0,HB+.35);W.add(g);const k=new THREE.Mesh(new THREE.BoxGeometry(1.5,.62,.55),mat('#5a3b24'));k.position.y=.31;g.add(k);const run=new THREE.Mesh(new THREE.BoxGeometry(1.3,.01,.42),mat('#e9dcc0'));run.position.y=.625;g.add(run);
      const br=new THREE.MeshStandardMaterial({color:'#9a7434',metalness:.75,roughness:.35});const lu=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.14,.02],[.2,.1],[.19,.18],[.21,.2]].map(([x,y])=>new THREE.Vector2(x,y)),20),br);lu.position.y=.7;g.add(lu);
      for(let i=0;i<3;i++){const a=i*Math.PI*2/3,l=new THREE.Mesh(new THREE.CylinderGeometry(.015,.02,.09,6),br);l.position.set(Math.cos(a)*.1,.665,Math.sin(a)*.1);g.add(l)}
      const ash=new THREE.Mesh(new THREE.CircleGeometry(.18,18),mat('#cfc6b4'));ash.rotation.x=-Math.PI/2;ash.position.y=.885;g.add(ash);
      {const sk=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.34,5),mat('#8a3a22'));sk.position.set(0,1.05,0);g.add(sk);const tip=new THREE.Mesh(new THREE.SphereGeometry(.011,6,4),new THREE.MeshBasicMaterial({color:'#ff7a3a'}));tip.position.set(0,1.22,0);g.add(tip);sk.visible=tip.visible=false;TRAM.sk=sk;TRAM.tip=tip}
      const tube=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.3,12),mat('#7a3f2a'));tube.position.set(.48,.78,0);g.add(tube);
      const vase=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.07,.01],[.09,.1],[.04,.22],[.05,.26]].map(([x,y])=>new THREE.Vector2(x,y)),14),mat('#e9e1d2'));vase.position.set(-.5,.63,0);g.add(vase);for(let i=0;i<5;i++){const fl=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),mat(['#f4a6c4','#f6f0dc','#f4a6c4','#dc5b74','#f6f0dc'][i]));fl.position.set(-.5+Math.cos(i*1.3)*.08,1.02+(i%2)*.06,Math.sin(i*1.3)*.06);g.add(fl)}
      const cu=new THREE.Mesh(new THREE.CylinderGeometry(.3,.32,.13,18),mat('#6a7a5a'));cu.position.set(0,.065,1.05);g.add(cu);
      const sm=[];for(let k=0;k<10;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),new THREE.MeshBasicMaterial({color:'#efeae0',transparent:true,opacity:0,depthWrite:false}));m.userData.k=k;g.add(m);sm.push(m)}
      st.tick.push(t=>{for(const m of sm){const u=(t*.12+m.userData.k/10)%1;m.position.set(Math.sin(t*.9+u*5+m.userData.k)*.05*u,1.22+u*1.1,Math.cos(t*.7+m.userData.k)*.03*u);m.scale.set(.6+u*1.5,1.6+u*2,.6+u*1.5);m.material.opacity=.22*TRAM.lit*(1-u)*(1-u)}if(TRAM.sk&&TRAM.sk.visible){const u=Math.min(1,(performance.now()-TRAM.t0)/60000),h=.34*(1-u*.7);TRAM.sk.scale.y=h/.34;TRAM.sk.position.y=.885+h/2;TRAM.tip.position.y=.885+h;TRAM.tip.material.color.setHSL(.05,1,.55+Math.sin(t*3)*.08)}})}
    /* 04/12: bàn xà phòng hoa khô (sát tường trái, gần cửa): nồi đun cách thủy với phôi xà phòng, khuôn gỗ ba ô, bốn bát hoa khô */
    /* 04/12: màu nền xà phòng; hoa ba cánh trên mặt bánh lấy màu của 1–3 tinh dầu đã chọn */const SOAP_F=[['Trắng ngà','#f4efe2'],['Hồng phấn','#f4d3da'],['Xanh bạc hà','#d3ece2'],['Tím oải hương','#e2dbf0'],['Vàng kem','#f5e9c4'],['Xanh rêu nhạt','#dfe6cf']];
    const soapFlower=(oils,s)=>{const g=new THREE.Group(),cs=oils.map(id=>AR(id)?AR(id).c:'#e07a92'),pc=[0,1,2].map(i=>cs[i%cs.length]);for(let i=0;i<3;i++){const a=i*Math.PI*2/3+Math.PI/2,p=new THREE.Mesh(new THREE.SphereGeometry(.03,10,6),new THREE.MeshStandardMaterial({color:pc[i],roughness:.4}));p.scale.set(1.5,.32,.85);p.position.set(Math.cos(a)*.035,0,-Math.sin(a)*.035);p.rotation.y=a;g.add(p)}const c=new THREE.Mesh(new THREE.SphereGeometry(.013,8,6),new THREE.MeshStandardMaterial({color:'#f3d27a',roughness:.4}));c.position.y=.006;g.add(c);g.scale.setScalar(s||1);return g};
    const SP={};{const g=new THREE.Group();g.position.set(-BX,0,BZ);W.add(g);const top=new THREE.Mesh(new THREE.BoxGeometry(.85,.07,1.9),mat('#5a3d2a'));top.position.y=.85;g.add(top);
      const body=new THREE.Mesh(new THREE.BoxGeometry(.75,.6,1.8),mat('#6b4a32'));body.position.y=.45;g.add(body);const kick=new THREE.Mesh(new THREE.BoxGeometry(.7,.15,1.7),mat('#4e3a2a'));kick.position.y=.075;g.add(kick);
      const T=new THREE.Group();T.position.y=.885;T.scale.setScalar(1.25);g.add(T);SP.g=T;
      const warm=new THREE.Mesh(new THREE.CylinderGeometry(.16,.17,.07,18),mat('#3a2e26'));warm.position.set(0,.035,-.55);T.add(warm);
      const pot=new THREE.Mesh(new THREE.CylinderGeometry(.17,.15,.2,22,1,true),new THREE.MeshStandardMaterial({color:'#c9c2b6',metalness:.7,roughness:.3,side:THREE.DoubleSide}));pot.position.set(0,.17,-.55);T.add(pot);
      const hand=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.22),mat('#3a2a1e'));hand.position.set(0,.24,-.8);T.add(hand);
      SP.liq=new THREE.Mesh(new THREE.CircleGeometry(.155,22),new THREE.MeshStandardMaterial({color:'#f4efe2',roughness:.25}));SP.liq.rotation.x=-Math.PI/2;SP.liq.position.set(0,.09,-.55);T.add(SP.liq);
      SP.cubes=[];for(let k=0;k<3;k++){const c=new THREE.Mesh(new THREE.BoxGeometry(.075,.075,.075),mat('#f6f2e8'));c.position.set(Math.cos(k*2.1)*.06,.13,-.55+Math.sin(k*2.1)*.06);c.rotation.y=k;T.add(c);SP.cubes.push(c)}
      const mould=new THREE.Mesh(new THREE.BoxGeometry(.3,.06,.62),mat('#9a6c43'));mould.position.set(0,.03,.12);T.add(mould);SP.fill=[];
      for(let k=0;k<3;k++){const hole=new THREE.Mesh(new THREE.BoxGeometry(.22,.005,.16),mat('#5a3d2a'));hole.position.set(0,.062,-.07+k*.19);T.add(hole);const fl=new THREE.Mesh(new THREE.BoxGeometry(.21,.03,.15),mat('#f4efe2'));fl.position.set(0,.07,-.07+k*.19);fl.visible=false;T.add(fl);SP.fill.push(fl)}
      SP.bowls=SOAP_F.slice(1,5).map(([n,c],i)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.075,.055,.05,14),mat('#efe6d4'));b.position.set(i%2?.11:-.11,.025,.53+(i>1?.18:0));T.add(b);for(let k=0;k<6;k++){const p=new THREE.Mesh(new THREE.SphereGeometry(.022,6,4),mat(c));p.scale.set(1.4,.4,1);p.position.set(b.position.x+Math.cos(k*1.7)*.035,.055,b.position.z+Math.sin(k*1.7)*.035);T.add(p)}return b});
      SP.bar=new THREE.Group();SP.bar.position.set(0,.09,.12);SP.bar.visible=false;T.add(SP.bar);
      SP.steam=[];for(let k=0;k<8;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));m.userData.k=k;T.add(m);SP.steam.push(m)}
      rTap(st,pot,()=>soapTap('pot'));rHit(st,-BX,1.05,BZ-.55,.55,.45,.55,()=>soapTap('pot'));rTap(st,mould,()=>soapTap('mould'));rHit(st,-BX,1.0,BZ+.12,.5,.3,.75,()=>soapTap('mould'));rHit(st,-BX,.98,BZ+.7,.5,.25,.5,()=>soapTap('bowls'))}
    /* 04/12: góc bồ kết (góc trước trái, cạnh cửa): bếp kiềng ba ông đầu rau, nồi đất, rổ bồ kết, vỏ bưởi, sả trên ghế đẩu */
    const BK={};{const g=new THREE.Group();g.position.set(-4.75,0,4.3);W.add(g);BK.g=g;
      for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.5,r=new THREE.Mesh(new THREE.BoxGeometry(.14,.26,.12),mat('#9a5a38'));r.position.set(Math.cos(a)*.24,.13,Math.sin(a)*.24);r.rotation.y=-a;g.add(r)}
      BK.coal=new THREE.Mesh(new THREE.CircleGeometry(.2,16),new THREE.MeshBasicMaterial({color:'#3a2a22'}));BK.coal.rotation.x=-Math.PI/2;BK.coal.position.y=.02;g.add(BK.coal);
      BK.fire=[];for(let k=0;k<5;k++){const fl=new THREE.Mesh(new THREE.ConeGeometry(.045,.16,6),new THREE.MeshBasicMaterial({color:k%2?'#ffb347':'#ff7a2a',transparent:true,opacity:.9}));fl.position.set(Math.cos(k*1.3)*.08,.09,Math.sin(k*1.3)*.08);fl.visible=false;g.add(fl);BK.fire.push(fl)}
      const pot=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.2,.02],[.29,.14],[.27,.28],[.2,.36],[.22,.39]].map(([x,y])=>new THREE.Vector2(x,y)),20),mat('#8a4a2c'));pot.position.y=.24;g.add(pot);BK.pot=pot;
      BK.wat=new THREE.Mesh(new THREE.CircleGeometry(.2,20),new THREE.MeshStandardMaterial({color:'#7a6a40',roughness:.2}));BK.wat.rotation.x=-Math.PI/2;BK.wat.position.y=.58;g.add(BK.wat);
      const stool=new THREE.Mesh(new THREE.BoxGeometry(.5,.32,.4),mat('#7a5438'));stool.position.set(.82,.16,-.35);g.add(stool);
      const bask=new THREE.Mesh(new THREE.CylinderGeometry(.22,.17,.1,16,1,true),mat('#b48d64'));bask.position.set(.82,.37,-.35);g.add(bask);
      BK.ing=[];const ING=[['#4a2a1a',k=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.2,.025,.05),mat('#4a2a1a'));m.rotation.y=k*.7;return m}],['#e8c94a',k=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.06,10,6,0,Math.PI*2,0,Math.PI/2.4),mat('#e8c94a'));m.rotation.x=Math.PI;return m}],['#7aa04a',k=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.012,.014,.24,5),mat('#8fb05a'));m.rotation.z=Math.PI/2;m.rotation.y=k*.5;return m}]];
      ING.forEach(([c,mk],i)=>{const grp=new THREE.Group();for(let k=0;k<3;k++){const m=mk(k);m.position.set((k-1)*.04,0,(k-1)*.02);grp.add(m)}grp.position.set(.82+(i-1)*.12,.42,-.35+(i-1)*.04);g.add(grp);BK.ing.push(grp);grp.userData.home=grp.position.clone()});
      const towel=new THREE.Mesh(new THREE.BoxGeometry(.3,.04,.22),mat('#f1e9d8'));towel.position.set(.82,.34,.0);g.add(towel);
      BK.steam=[];for(let k=0;k<12;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:'#f4f1ea',transparent:true,opacity:0,depthWrite:false}));m.userData.k=k;g.add(m);BK.steam.push(m)}
      rTap(st,pot,()=>bkTap());rTap(st,bask,()=>bkTap());rHit(st,-4.75,.45,4.3,.7,.8,.7,()=>bkTap());rHit(st,-3.93,.45,3.95,.6,.5,.5,()=>bkTap())}
    // mist / smoke above the two stations
    const fogMat=()=>new THREE.MeshBasicMaterial({color:'#f2efe6',transparent:true,opacity:0,depthWrite:false});const mist=[],smoke=[];
    for(let k=0;k<12;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),fogMat());m.userData.k=k;diff.add(m);mist.push(m);const s=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),fogMat());s.userData.k=k;cen.add(s);smoke.push(s)}
    // Kệ Lưu Hương 3×3 at the corner of the window, with a candle and the An Yên journal below
    const shelf=new THREE.Group();shelf.position.set(4.2,0,HB+.25);W.add(shelf);{const wd=mat('#5a3b24');for(const y of [.55,1.15,1.75,2.35]){const b=new THREE.Mesh(new THREE.BoxGeometry(1.2,.05,.4),wd);b.position.y=y;shelf.add(b)}for(const x of [-.6,-.2,.2,.6]){const p=new THREE.Mesh(new THREE.BoxGeometry(.04,1.85,.4),wd);p.position.set(x,1.45,0);shelf.add(p)}
      const lamp=new THREE.Mesh(new THREE.BoxGeometry(1.1,.015,.03),new THREE.MeshBasicMaterial({color:'#ffd690'}));lamp.position.set(0,2.33,.17);shelf.add(lamp);
      const plinth=new THREE.Mesh(new THREE.BoxGeometry(1.2,.3,.4),wd);plinth.position.y=.15;shelf.add(plinth);const book=new THREE.Mesh(new THREE.BoxGeometry(.3,.05,.22),mat('#7a3f2a'));book.position.set(-.25,.325,.02);shelf.add(book);const cd=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.1,10),mat('#f2e6c8'));cd.position.set(.25,.35,.02);shelf.add(cd);const fl=new THREE.Mesh(new THREE.ConeGeometry(.012,.04,6),new THREE.MeshBasicMaterial({color:'#ffcf6a'}));fl.position.set(.25,.42,.02);shelf.add(fl)}
    const shelfItems=new THREE.Group();shelf.add(shelfItems);
    const drawShelf2=()=>{while(shelfItems.children.length)shelfItems.remove(shelfItems.children[0]);aromaRows.slice(0,9).forEach((r,i)=>{const m=makeAromaGift(r,.8);m.position.set(-.4+(i%3)*.4,[1.775,1.175,.575][Math.floor(i/3)],0);shelfItems.add(m)})};
    drawShelf2();st.onAromas=drawShelf2;rTap(st,shelf,()=>{if(S.step==='gift'&&!turns.watching()){doA('keep');return}openArchive('aromas')});loadAromas();
    /* 05/12 (người dùng dặn): tới bước làm quà, một bệ nhỏ trước Kệ Lưu Hương bày lọ và túi mẫu pha đúng bài hương của mình; chạm để chọn dạng quà thay cho bảng */
    const GP={g:new THREE.Group(),sig:'',it:{}};GP.g.visible=false;shelf.add(GP.g);{const b=new THREE.Mesh(new THREE.BoxGeometry(1.0,.62,.34),mat('#6b4a32'));b.position.set(0,.31,.62);GP.g.add(b);const c=new THREE.Mesh(new THREE.BoxGeometry(1.06,.03,.4),mat('#e9dcc0'));c.position.set(0,.635,.62);GP.g.add(c);
      for(const [f,x] of [['lo',-.26],['tui',.26]]){const r=new THREE.Mesh(new THREE.TorusGeometry(.2,.016,6,26),new THREE.MeshBasicMaterial({color:'#ffd27a'}));r.rotation.x=Math.PI/2;r.position.set(x,.66,.62);GP.g.add(r);const h=new THREE.Group();h.position.set(x,.655,.62);GP.g.add(h);GP.it[f]={r,h};
        rHit(st,4.2+x,1.0,HB+.25+.64,.5,.8,.4,()=>{if(S.step!=='gift'){openArchive('aromas');return}if(turns.watching())return;if(S.fix&&S.fix!==f){rmHint(S.fix==='lo'?'🫙 Hoạt động này làm Lọ Ước · chạm Kệ Lưu Hương để cất':'👝 Hoạt động này làm Túi thơm · chạm Kệ Lưu Hương để cất');return}S.form=f;strike(784,1.2,.03);render();rmHint((f==='lo'?'🫙 Đã chọn Lọ Ước tinh dầu':'👝 Đã chọn Túi thảo mộc khô')+' · chạm Kệ Lưu Hương phía sau để cất vào Túi An Yên')})}}
    let gpWas=false;function gpSync(){const on=S.step==='gift'&&!ACT;GP.g.visible=on;if(!on){gpWas=false;return}const ids=ordered(),sig=ids.join(',');if(sig!==GP.sig){GP.sig=sig;for(const f of ['lo','tui']){const h=GP.it[f].h;while(h.children.length)h.remove(h.children[0]);h.add(f==='lo'?makeWishBottle(arRatio(ids),1.5):makeHerbPouch(ids.map(id=>[id,1]),1.5))}}
      for(const f of ['lo','tui']){const I=GP.it[f],show=!S.fix||S.fix===f;I.h.visible=show;I.r.visible=show&&S.form===f;I.h.scale.setScalar(S.form===f?1.12:1)}
      if(!gpWas){gpWas=true;if(!turns.watching()){goView('shelf');rmHint(S.fix?'🎁 Quà của bạn đang ở bệ trước Kệ Lưu Hương · chạm kệ để cất vào Túi An Yên':'🎁 Chạm lọ hoặc túi mẫu trên bệ để chọn dạng quà, rồi chạm Kệ Lưu Hương để cất')}}}
    haromyDecor(st);
    // ---- camera views (own drag handling so a view can face any wall)
    /* 04/12: mỗi hoạt động một góc: nhân vật tự đi tới đứng trước đồ vật rồi quay mặt vào (như Nhà Thanh); camera đi theo sau lưng */
    const SPOTS={left:[-3.95,CZ,-5.5,CZ],right:[3.95,CZ,5.5,CZ],drip:[BX-1.3,BZ-.45,BX,BZ-.45],burn:[BX-1.3,BZ+.45,BX,BZ+.45],shelf:[4.2,HB+1.9,4.2,HB],soap:[-BX+1.3,BZ,-BX,BZ],bk:[-3.6,3.1,-4.75,4.3],pha:[0,.6,0,-3]};
    /* tới nơi thì máy quay chuyển sang góc nhìn cận đồ vật (CAMS), lệch sang một bên để nhân vật không che; bước đi là trả về sau lưng */
    const CAMS={drip:{t:[BX-.1,1.1,BZ-.45],yaw:-1.95,pitch:.62,dist:1.9},burn:{t:[BX-.1,1.05,BZ+.45],yaw:-1.2,pitch:.62,dist:1.9},soap:{t:[-BX+.05,1.0,BZ+.1],yaw:1.2,pitch:.7,dist:2.5},bk:{t:[-4.6,.5,4.15],yaw:1.42,pitch:.6,dist:2.4},
      shelf:{t:[4.2,1.35,HB+.25],yaw:-.3,pitch:.12,dist:2.7},tram:{t:[-4.2,.95,HB+.4],yaw:1.0,pitch:.4,dist:2.7},tho:{t:[0,1.0,HB+.6],yaw:0,pitch:.22,dist:4.6},left:{t:[-5.3,1.3,CZ],yaw:1.45,pitch:.12,dist:2.9},right:{t:[5.3,1.3,CZ],yaw:-1.45,pitch:.12,dist:2.9}};
    let face=null,camK=null;const camGo=k=>{const v=CAMS[k];if(!v)return;st.target.set(...v.t);st.yaw=v.yaw;st.yawC=v.yaw;st.pitch=v.pitch;st.dist=v.dist;st.camOv=true};
    const goSpot=(x,z,fx,fz,ck)=>{const Wk=st.walk;if(!Wk)return;camK=ck||null;st.camOv=false;if(Wk.goTo&&Math.hypot(Wk.x-x,Wk.z-z)>.5)Wk.goTo(x,z);face={fx,fz}};
    const goView=k=>{const p=SPOTS[k];if(p&&!turns.watching())goSpot(...p,CAMS[k]?k:null)};
    const camSeat=k=>{camK=k;face=null;const chk=()=>{const Wk=st.walk;if(!Wk||camK!==k)return;if(Wk.sit){camGo(k);camK=null;return}later(chk,250)};later(chk,300)};
    st.tick.push(()=>{const Wk=st.walk;if(Wk&&camK&&face==null&&!Wk.dest&&!Wk.sit&&CAMS[camK]&&SPOTS[camK]){camGo(camK);camK=null}if(!face||!Wk||Wk.dest||Wk.sit)return;const dx=face.fx-Wk.x,dz=face.fz-Wk.z,want=Math.atan2(-dx,-dz);let d=want-Wk.cy0-Wk.yo;d=Math.atan2(Math.sin(d),Math.cos(d));Wk.yo+=d*.12;let da=Math.atan2(dx,dz)-Wk.a;da=Math.atan2(Math.sin(da),Math.cos(da));Wk.a+=da*.15;if(Math.abs(d)<.01&&Math.abs(da)<.01){face=null;if(camK&&SPOTS[camK]){camGo(camK);camK=null}}});
    // ---- state and flow
    let S={step:'hub',sel:[],mood:null,info:null,method:null,drops:[],done:0,form:'lo',title:'',wish:'',breath:[4,4,6]};const OWN=S;/* S: bài hương đang hiện (của mình, hoặc của người đang làm khi xem lượt của họ) */
    const sugIds=()=>{const m=S.step==='pick'&&S.mood&&AR_MOODS.find(x=>x.id===S.mood);return m?m.mix.map(x=>x[0]):[]};const tier=id=>AR(id).tier,ordered=()=>S.sel.slice().sort((a,b)=>tier(a)-tier(b));
    function arTap(id){if(turns.watching()){rmHint('👀 Đang xem '+turns.who(turns.turn())+' làm · chờ tới lượt mình nhé');return}if(S.step==='done'){doA('again')}if(ACT){rmHint('Đang '+ACT_N[ACT.k]+' · bấm Dừng ở bảng dưới nếu muốn pha hương');return}if(S.step==='hub')S.step='pick';if(S.step!=='pick'&&S.step!=='mood'){/* 04/12: bài hương đã chốt, chạm lọ vẫn có lời đáp */rmHint('🌿 Bài hương đã chốt: '+ordered().map(x=>AR(x).name).join(' · ')+' · mời bạn '+(S.step==='drip'?'chạm đèn xông':S.step==='burn'?'chạm lư đất':'làm tiếp')+'; muốn chọn lại thì bấm ✦ Hoạt động');return}if(S.step==='mood')S.step='pick';const i=S.sel.indexOf(id);if(i>=0){S.sel.splice(i,1);rmHint('↩️ Bỏ '+AR(id).name+(S.sel.length?' · còn '+ordered().map(x=>AR(x).name).join(' · '):''))}else{if(S.sel.length>=3){rmHint('Tối đa 3 mùi để bài hương thanh tao · chạm lại một lọ đang sáng để bỏ bớt');S.info=id;render();return}S.sel.push(id);rmHint('✨ Đã chọn '+AR(id).name+' ('+S.sel.length+'/3)'+(S.sel.length<3?' · chạm thêm lọ khác hoặc chọn cách xông bên dưới':' · chọn cách xông bên dưới'))}S.info=id;strike(660+AR(id).tier*-110,1.4,.03,[[1,1],[2,.25]]);render()}
    let glowT=0;st.tick.push(t=>{
      {const br0=S.breathPhase||0;WIN.on+=((ACT&&ACT.k==='tho'?1:0)-WIN.on)*.02;for(const m of winMist){const u=((t*.13+m.userData.k/12)%1);m.position.set(Math.sin(t*.5+m.userData.k)*.12*u,.7+u*1.3*(1+br0*.3),Math.cos(t*.4+m.userData.k)*.1*u);m.scale.setScalar(1+u*2.6);m.material.opacity=.2*WIN.on*(1-u)*(1-u);m.material.color.lerp(WIN.c,.05)}
        const melt=ACT&&ACT.k==='soap'&&ACT.melt>0&&!ACT.poured;for(const m of SP.steam){const u=((t*.25+m.userData.k/8)%1);m.position.set(Math.sin(t+m.userData.k)*.05*u,.2+u*.5,-.55+Math.cos(t*.8+m.userData.k)*.04*u);m.scale.setScalar(1+u*2);m.material.opacity=melt?.18*(1-u):0}
        const fire=ACT&&ACT.k==='bk'&&ACT.fire;BK.fire.forEach((f,i)=>{f.visible=!!fire;if(fire)f.scale.y=.8+Math.sin(t*11+i*2)*.3});BK.coal.material.color.setHSL(.04,.8,fire?.32+Math.sin(t*3)*.05:.12);
        const bo=ACT&&ACT.k==='bk'?Math.min(1,ACT.boil||0):BK.left||0;if(!(ACT&&ACT.k==='bk')&&BK.left>0)BK.left=Math.max(0,BK.left-.002);for(const m of BK.steam){const u=((t*.14+m.userData.k/12)%1);m.position.set(Math.sin(t*.6+m.userData.k)*.12*u,.62+u*1.6,Math.cos(t*.5+m.userData.k)*.1*u);m.scale.setScalar(1+u*3);m.material.opacity=.22*bo*(1-u)*(1-u)}
        if(SP.bar.visible)SP.bar.rotation.y+=.01}
      const pulse=.55+Math.sin(t*3)*.25,sug=sugIds();for(const a of AROMAS){const on=S.sel.includes(a.id),inf=S.info===a.id;const e=on?pulse:inf?.25:0;herbMeshes[a.id].emissive.set(on||inf?'#c8962e':'#000000');herbMeshes[a.id].emissiveIntensity=e;bottleMeshes[a.id].emissive.set(on||inf?'#c8962e':'#000000');bottleMeshes[a.id].emissiveIntensity=e;for(const r of rings[a.id])r.material.opacity=on?.85:inf&&!sug.includes(a.id)?.35:0;dashM[a.id].opacity=!on&&sug.includes(a.id)?.75+Math.sin(t*3)*.2:0}
      // mist above the diffuser and smoke over the censer, coloured by the recipe, breathing with the session
      const mixC=new THREE.Color('#f2efe6');if(S.drops.length){const c=new THREE.Color(0,0,0);for(const id of S.drops)c.add(new THREE.Color(AR(id).c));c.multiplyScalar(1/S.drops.length);mixC.lerp(c,.7)}
      const br=S.breathPhase||0,amp=S.method==='drip'?Math.min(1,S.done/3):0,amp2=S.method==='burn'?Math.min(1,S.done/2):0;
      for(const m of mist){const u=((t*.16+m.userData.k/12)%1);m.position.set(Math.sin(t*.6+m.userData.k)*.08*u,.4+u*.9*(1+br*.3),Math.cos(t*.5+m.userData.k)*.08*u);m.scale.setScalar(1+u*2.2);m.material.opacity=.16*amp*(1-u)*(1-u);m.material.color.lerp(mixC,.05)}
      for(const s of smoke){const u=((t*.2+s.userData.k/12)%1),w=Math.sin(t*1.3+u*6+s.userData.k);s.position.set(w*.05*u+u*.12,.22+u*1.2*(1+br*.3),Math.cos(t+s.userData.k)*.04*u);s.scale.set(.6+u*1.2,1.4+u*2,.6+u*1.2);s.material.opacity=.2*amp2*(1-u)*(1-u);s.material.color.lerp(mixC,.05)}
      coals.material.color.setHSL(.03,.85,(S.method==='burn'&&S.done?.42:.25)+Math.sin(t*2.5)*.04+br*.08);candle.material.color.setHSL(.11,1,.62+Math.sin(t*9)*.05+br*.1);
      if(drip){const u=(performance.now()-drip.t0)/700;if(u<1){drop.visible=true;drop.position.set(-.1,.67-u*.33,0)}else{drop.visible=false;const v=Math.min(1,(u-1)/1.2);ripple.material.opacity=.6*(1-v);ripple.scale.setScalar(1+v*5);if(v>=1)drip=null}}
    });
    let drip=null;
    const card=id=>{const a=AR(id);return '<div class="ar-card"><span class="ar-dot" style="background:'+a.c+'"></span><b>'+a.name+'</b> · '+AR_TIERS[a.tier]+'<br><i>'+a.feel+'</i><br>✦ '+a.mean+'<br>🌿 '+a.heal+'</div>'};
    const chips=ids=>ids.map(id=>'<span class="ar-chip" style="--c:'+AR(id).c+'">'+AR(id).name+'</span>').join(' ');
    function render(){if(turns.watching()){const ids=ordered();rmPanel.innerHTML=turns.bar()+'<p>👀 <b>'+esc(turns.who(turns.turn()))+'</b> đang pha hương · '+AR_SEE(S)+'</p>'+(ids.length?'<p>'+chips(ids)+'</p>':'')+(S.step==='pick'&&S.info&&AR(S.info)?card(S.info):'')+'<p class="rm-note">'+arTalk(S.step)+'</p>';return}
      let h='';const s=S.step;
      if(ACT||s==='hub'){gpSync();rmPanel.innerHTML=turns.bar()+hubHtml();turns.share(snapA());return}
      if(s==='mood'){h='<p><b>Hôm nay lòng và cơ thể bạn đang thế nào?</b> <button type="button" data-ar="hub">← Hoạt động khác</button></p><div class="rm-row" data-pick="🌿 Hôm nay lòng bạn đang thế nào?">'+AR_MOODS.map(m=>'<button data-mood="'+m.id+'">'+m.label+'</button>').join('')+'</div><p class="rm-note">Chọn một tâm trạng để được gợi ý, hoặc tự chạm vào bó thảo mộc, lọ tinh dầu trên hai tủ.</p>'}
      else if(s==='pick'){const ids=ordered(),hint=arBalanceHint(ids);h=(S.mood?'<p>Gợi ý cho <b>'+AR_MOODS.find(m=>m.id===S.mood).label+'</b>: '+chips(AR_MOODS.find(m=>m.id===S.mood).mix.map(x=>x[0]))+'</p><p class="rm-note">Mùi gợi ý có vòng đứt nét trên tủ. Chạm để chọn (vòng thành liền nét), hoặc chọn mùi khác tùy bạn.</p>':'')+'<p>'+(S.mood?'Đã chọn: ':'Chạm 1–3 mùi trên hai tủ: ')+(ids.length?chips(ids):'<i>chưa chọn</i>')+'</p>'
          +(S.info?card(S.info):'')+(hint?'<p class="rm-note">💡 '+hint+'</p>':'')
          +(ids.length?'<p class="rm-note">Tỷ lệ: '+arRatio(ids).map(([id,d])=>AR(id).name+' '+d+' giọt').join(' + ')+' (hoặc '+(ids.length===1?2:3)+' nhúm thảo mộc)</p>'+(S.fix==='lo'?'<div class="rm-row" data-pick="🫙 Đã chọn đủ mùi?"><button data-ar="drip">💧 Nhỏ tinh dầu vào đèn xông</button></div>':S.fix==='tui'?'<div class="rm-row" data-pick="👝 Đã chọn đủ thảo mộc?"><button data-ar="burn">🔥 Đặt thảo mộc lên than cho dậy mùi</button></div>':'<div class="rm-row" data-pick="🌿 Xông bài hương bằng cách nào?" data-ms="20000" data-sig="'+ids.join(',')+'"><button data-ar="drip">💧 Nhỏ tinh dầu</button><button data-ar="burn">🔥 Đốt thảo mộc khô</button></div>')+'<ul class="rm-guide"><li>💧 Đèn xông trên bàn bên phải, gần cửa</li><li>🔥 Lư đất ngay cạnh đèn xông</li></ul>':'')
          +(ids.length?'':'<div class="rm-row">'+AR_MOODS.map(m=>'<button data-mood="'+m.id+'">'+m.label+'</button>').join('')+'</div>')}
      else if(s==='drip'){const plan=S.plan,n=S.done;h='<p>💧 Nhỏ tinh dầu vào bát nước ấm · '+n+'/'+plan.length+' giọt</p><p class="rm-note">'+plan.map((id,i)=>'<span style="opacity:'+(i<n?1:.45)+'">'+AR(id).name+'</span>').join(' · ')+'</p><p class="rm-note">'+(n<plan.length?'👆 Chạm đèn xông để nhỏ giọt tiếp':'🧘 Chạm tọa cụ hoặc đèn xông để ngồi thở cùng hương')+'</p>'}
      else if(s==='burn'){const plan=S.plan,n=S.done;h='<p>🔥 Đặt thảo mộc khô lên than hồng · '+n+'/'+plan.length+' nhúm</p><p class="rm-note">'+plan.map((id,i)=>'<span style="opacity:'+(i<n?1:.45)+'">'+AR(id).name+'</span>').join(' · ')+'</p><p class="rm-note">'+(n<plan.length?'👆 Chạm lư đất để đặt nhúm tiếp':'🧘 Chạm tọa cụ hoặc lư đất để ngồi thở cùng hương')+'</p>'}
      else if(s==='sit'){const b=S.breath;h='<p>🧘 Ngồi trên tọa cụ, nhìn ra Hồ Hương. Nhịp thở theo bài hương: hít '+b[0]+' · giữ '+b[1]+' · thở '+b[2]+'.</p>'+(S.br?'<p class="rm-note">Chạm '+(S.method==='burn'?'lư đất':'đèn xông')+' để dừng</p>':/* 04/12 (người dùng dặn): thở cùng hương 1 lần thôi */'<div class="rm-row" data-pick="🌬 Chọn cách thở cùng hương"><button data-brm="b6"'+(S.brm!=='gift'?' class="sel"':'')+'>🌬 Một hơi thở (~'+(b[0]+b[1]+b[2])+' giây)</button><button data-brm="gift"'+(S.brm==='gift'?' class="sel"':'')+'>Bỏ qua · làm quà</button></div><p class="rm-note">Chọn cách thở rồi chạm '+(S.method==='burn'?'lư đất':'đèn xông')+' để bắt đầu</p>')}
      else if(s==='gift'){h='<p>🎁 Quà mang về Túi An Yên</p>'+(S.fix?'<div class="rm-row" data-pick="'+(S.fix==='lo'?'🫙 Lọ Ước của bạn':'👝 Túi thơm của bạn')+'"><button data-ar="keep">🎒 Cất vào Túi An Yên</button></div>':'<p class="rm-note">Chạm lọ hoặc túi mẫu trên bệ trước Kệ Lưu Hương để chọn dạng quà · đang chọn <b>'+(S.form==='lo'?'🫙 Lọ Ước tinh dầu':'👝 Túi thảo mộc khô')+'</b></p><div class="rm-row"><button data-ar="keep">🎒 Cất vào Túi An Yên</button></div>')
          +'<label class="kt-wish">Tên bài hương<input data-ti maxlength="40" value="'+escA(S.title)+'"></label><label class="kt-wish">Một dòng cảm nhận / điều ước (không bắt buộc)<input data-wi maxlength="80" value="'+escA(S.wish)+'" placeholder="Ví dụ: Nguyện đêm nay ngủ ngon"></label>'
          +'<p class="rm-note">🗄 Chạm Kệ Lưu Hương ở góc phải để cất vào Túi An Yên</p>'}
      else if(s==='done'){const mix=S.mix;h='<p>🙏 <b>'+escA(S.title)+'</b> đã vào Túi An Yên, lên Kệ Lưu Hương và được ghi vào Nhật ký An Yên.</p>'
          +'<p class="rm-note">Dùng tại nhà: '+(S.form==='lo'?'máy khuếch tán 100 ml nước, nhỏ '+mix.map(([id,d])=>d+' giọt '+AR(id).name.toLowerCase()).join(' + ')+'; xông 20–30 phút rồi nghỉ.':'cho '+mix.map(([id])=>AR(id).name.toLowerCase()).join(', ')+' khô vào túi vải, bóp nhẹ cho dậy mùi; hoặc đun một nồi nước lá với các vị này, xông hơi 5–10 phút.')+' Tinh dầu dùng ngoài, không uống; phụ nữ mang thai, trẻ nhỏ, người có bệnh hô hấp nên hỏi ý kiến bác sĩ.</p>'
          +'<p><button type="button" data-ar="hub">← Hoạt động khác</button></p><ul class="rm-guide"><li>🌿 Chạm một mùi trên tủ để pha bài hương khác</li><li>🗄 Chạm Kệ Lưu Hương để xem kho Lọ Ước & Túi thơm</li></ul>'}
      gpSync();rmPanel.innerHTML=turns.bar()+h;turns.share(snapA())}
    const escA=t=>String(t||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const brEl=roomBox.querySelector('#roomBreath');
    function startBreath(cycles,totalSec,onDone){const b=S.breath,ph=[['Hít vào',b[0],1.35],['Giữ hơi',b[1],1.35],['Thở ra',b[2],.75]].filter(p=>p[1]>0);let n=0;const t0=performance.now();brEl.hidden=false;S.br={t:0};render();
      const step=i=>{if(!S.br||!roomOpen){brEl.hidden=true;S.breathPhase=0;return}if(i>=ph.length){n++;if((cycles&&n>=cycles)||(totalSec&&(performance.now()-t0)/1000>=totalSec)){S.br=null;brEl.hidden=true;S.breathPhase=0;strike(196,5,.08);if(onDone){onDone();return}rmHint('🙏 Phiên thở đã xong · Cảm nhận hơi thở nhẹ nhàng hơn');S.step='gift';render();return}i=0}
        const [lab,sec,sc]=ph[i];brEl.querySelector('span').textContent=lab+(cycles?' · '+(n+1)+'/'+cycles:'');const orb=brEl.querySelector('.rm-orb');orb.style.transition='transform '+sec+'s ease-in-out';orb.style.transform='scale('+sc+')';S.breathPhase=i===2?0:1;if(i===0)strike(523,3,.03);S.br.t=setTimeout(()=>step(i+1),sec*1000)};step(0)}
    function defaultTitle(){const m=S.mood&&AR_MOODS.find(x=>x.id===S.mood);if(m&&m.mix.every(([id])=>S.sel.includes(id))&&S.sel.length===m.mix.length)return m.title;return 'Hương '+ordered().map(id=>AR(id).name).join(' · ')}
    async function keepGift(){S.title=String(S.title||defaultTitle()).trim().slice(0,40)||defaultTitle();S.wish=String(S.wish||'').trim().slice(0,80);const mix=S.method==='drip'?arRatio(ordered()):ordered().map(id=>[id,1]);S.mix=mix;
      const now=new Date(),row={id:'local-'+Date.now(),form:S.form,aromas:mix.map(x=>x[0]),drops:mix.map(x=>x[1]),title:S.title,wish:S.wish,name:guestName(),picks:0,created_at:now.toISOString()};
      strike(784,3,.05,[[1,1],[2,.3]]);const moodL=S.mood?AR_MOODS.find(m=>m.id===S.mood).label:'Tự chọn',method=S.method,
        jq=S.title+' — '+(S.form==='lo'?'Lọ Ước tinh dầu':'Túi thảo mộc khô')+' · Tâm trạng: '+moodL+' · Cách xông: '+(method==='drip'?'nhỏ tinh dầu':'đốt thảo mộc')+' · '+mix.map(([id,d])=>AR(id).name+(method==='drip'?' '+d+' giọt':'')).join(' + ')+(S.wish?' · “'+S.wish+'”':'');
      /* 05/12 (người dùng dặn): chỉ khi chọn giữ (tặng, bày lên kệ, bỏ túi) món mới lên kệ chung và vào Nhật ký; làm lại hay buông bỏ thì không lưu */
      const keep=async()=>{aromaRows.unshift(row);aromaRows=aromaRows.slice(0,9);drawShelf2();window.dispatchEvent(new CustomEvent('anyen-journal-add',{detail:{lake:'Hương · Haromy',quote:jq,at:Date.now()}}));
        if(typeof flowerDb!=='undefined'&&flowerDb){try{const {error}=await flowerDb.from('anyen_aroma_gifts').insert({form:row.form,aromas:row.aromas,drops:row.drops,title:row.title,wish:row.wish,name:row.name,method});if(!error)loadAromas()}catch(e){}}};
      S.step='done';render();const det=window.__bagDetail&&window.__bagDetail('aromas',row,true);
      if(!(det&&window.yenMade&&window.yenMade({obj:makeAromaGift(row,1),view:{tilt:.3},bag:det,place:{t:'🏡 Bày lên kệ Nhà Hương',go:()=>(row.form==='tui'?'👝 Túi thơm':'🫙 Lọ Ước')+' đã nằm trên kệ Nhà Hương cho người ghé sau'},redo:()=>{if(st.run)startPha(row.form)},
        after:k=>{if(k==='redo'||k==='drop')return;keep();if(st.run)goView('shelf')}}))){goView('shelf');window.__bagTake&&window.__bagTake('aromas',row,true);keep()}}
    rmPanel.oninput=e=>{if(e.target.matches('[data-ti]'))S.title=e.target.value;if(e.target.matches('[data-wi]'))S.wish=e.target.value};
    rmPanel.onclick=e=>{if(turns.click(e)||turns.watching())return;const hx=e.target.closest&&e.target.closest('[data-hx]');if(hx){const k=hx.dataset.hx;if(k==='stop'){st.stop();return}const it=ITEMS.find(x=>x[0]===k);if(it){if(typeof setRoomUi==='function')setRoomUi(false);it[4]()}return}const md=e.target.closest('[data-mood]');if(md){const m=AR_MOODS.find(x=>x.id===md.dataset.mood);S.mood=m.id;S.sel=[];S.breath=m.breath;S.info=null;S.step='pick';goView(S.fix==='tui'?'left':'right');strike(523,2,.04);render();rmHint('🌿 Gợi ý: '+m.mix.map(x=>AR(x[0]).name).join(' · ')+' đang có vòng đứt nét trên tủ · chạm để chọn, hoặc chọn mùi khác tùy bạn');return}
      const sc=e.target.closest('[data-sc]');if(sc){arTap(sc.dataset.sc);return}
      const fm=e.target.closest('[data-form]');if(fm){S.form=fm.dataset.form;render();return}
      const bm=e.target.closest('[data-brm]');if(bm){S.brm=bm.dataset.brm;render();return}
      doA(e.target.closest('[data-ar]')?.dataset.ar)};
    function doA(a){if(!a)return;if(turns.watching()){rmHint('👀 Đang xem '+turns.who(turns.turn())+' làm · chờ tới lượt mình nhé');return}
      if(a==='hub'){S.fix=null;S.step='hub';S.sel=[];S.mood=null;S.info=null;render();return}
      if(a==='self'){S.step='pick';S.mood=null;S.sel=[];S.breath=[4,4,6];goView('left');render()}
      else if(a==='look-left')goView('left');else if(a==='look-right')goView('right');else if(a==='look-home')goView('home');
      else if(a==='back'){S.step='mood';S.sel=[];S.mood=null;S.info=null;goView('home');render()}
      else if(a==='drip'||a==='burn'){S.method=a;S.done=0;S.drops=[];S.form=a==='drip'?'lo':'tui';S.title=defaultTitle();const r=arRatio(ordered());S.plan=a==='drip'?r.flatMap(([id,d])=>Array(d).fill(id)):ordered().slice(0,3).concat(ordered().length===1?[ordered()[0]]:[]);S.step=a;goView(a);if(a==='drip')pip.visible=true;render()}
      else if(a==='drop'){if(drip)return;const id=S.plan[S.done++];S.drops.push(id);drip={t0:performance.now()};drop.material.color.set(AR(id).c);setTimeout(()=>{strike(1568,.35,.05,[[1,1],[2.4,.4]]);strike(1046,.6,.025)},700);rmHint('💧 '+AR(id).name+' · giọt '+S.done+'/'+S.plan.length+(S.done<S.plan.length?' · chạm đèn xông để nhỏ giọt tiếp':' · đủ giọt rồi, chạm tọa cụ hoặc đèn xông để ngồi thở cùng hương'));render()}
      else if(a==='pinch'){const id=S.plan[S.done],p=pinch[S.done];S.done++;S.drops.push(id);p.clear();for(let k=0;k<6;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(.02,5,3),mat(new THREE.Color(AR(id).c).lerp(new THREE.Color('#6a5a3a'),.4)));l.scale.set(1.6,.4,1);l.position.set(Math.cos(k)*.04+(S.done-2)*.05,.175,Math.sin(k)*.04);p.add(l)}p.visible=true;if(typeof katSwish==='function')katSwish();setTimeout(()=>strike(1318,3,.04,[[1,1],[2.76,.3]]),300);rmHint('🔥 '+AR(id).name+' trên than hồng'+(S.done<S.plan.length?' · chạm lư đất để đặt nhúm tiếp':' · đủ rồi, chạm tọa cụ hoặc lư đất để ngồi thở cùng hương'));render()}
      else if(a==='sit'){pip.visible=false;S.step='sit';if(sitFree())camSeat('tho');render();rmHint('🧘 Chạm '+(S.method==='burn'?'lư đất':'đèn xông')+' để thở một hơi cùng hương, rồi làm quà mang về')}
      else if(a==='b6'||a==='b3')startBreath(1,0);
      else if(a==='stop'){if(S.br)clearTimeout(S.br.t);S.br=null;brEl.hidden=true;S.breathPhase=0;S.step='gift';render()}
      else if(a==='gift'){S.step='gift';render()}
      else if(a==='keep')keepGift();
      else if(a==='again'){S.fix=null;S.step='hub';S.sel=[];S.mood=null;S.info=null;S.method=null;S.done=0;S.drops=[];for(const p of pinch)p.visible=false;goView('home');render()}
      else if(a==='shelf')goView('shelf');else if(a==='kho')openArchive('aromas')}
    /* 28/11: các bước pha hương bắt đầu bằng chạm đồ vật trên bàn và kệ */
    function tapTool(m){const s=S.step;if(S.fix&&(s==='pick'||s==='mood')&&m!==(S.fix==='lo'?'drip':'burn')){rmHint(S.fix==='lo'?'🫙 Lọ Ước dùng tinh dầu · chạm đèn xông bên cạnh':'👝 Túi thơm dùng thảo mộc khô · chạm lư đất bên cạnh');return}
      if((s==='pick'||s==='mood')){if(!S.sel.length){rmHint('🌿 Chạm 1–3 mùi trên hai tủ trước đã');return}doA(m);return}
      if(s===m){doA(S.done<S.plan.length?(m==='drip'?'drop':'pinch'):'sit');return}
      if(s==='sit'){if(S.br){doA('stop');return}const k=S.brm||'b6';doA(k);return}
      if(s==='drip'||s==='burn')rmHint(s==='drip'?'💧 Đang nhỏ tinh dầu ở đèn xông':'🔥 Đang đặt thảo mộc ở lư đất')}
    rHit(st,BX-.1,1.25,BZ-.45,.6,.8,.6,()=>tapTool('drip'));rHit(st,BX-.1,1.15,BZ+.45,.6,.6,.6,()=>tapTool('burn'));
    st.cleanup=()=>{for(const id of T)clearTimeout(id);if(OWN.br)clearTimeout(OWN.br.t);brEl.hidden=true;st.onAromas=null;if(askBox)askBox.remove();share.off();seatsH.dispose();if(st.cleanupChoose)st.cleanupChoose()};

    /* ================= 04/12: các hoạt động riêng của Nhà Hương (một lúc một hoạt động; pha bài hương là luồng S ở trên) ================= */
    let ACT=null;const T=[],later=(fn,ms)=>{const id=setTimeout(()=>{if(st.run!==false&&roomOpen)fn()},ms);T.push(id);return id};
    {let fin=null;const mine=()=>!turns.watching();st.busy=()=>mine()&&((!!ACT&&ACT!==fin)||['drip','burn','sit','gift'].includes(S.step));st.markFin=()=>{fin=ACT};st.stop=()=>{/* 05/12 (người dùng dặn): Dừng là xong luôn, dọn cả hoạt động riêng lẫn bài hương đang pha, không kéo lại bước nào */if(ACT)stopAct(true);if(S.br){clearTimeout(S.br.t);S.br=null;brEl.hidden=true;S.breathPhase=0}if(S.step!=='hub')doA('again');rmHint('Đã dừng · bấm ✦ Hoạt động để chọn việc khác')}}
    const ACT_N={tho:'ngồi thở cùng hương',tram:'thắp trầm',soap:'làm xà phòng',bk:'nấu nước bồ kết'};
    function stopAct(quiet){for(const id of T)clearTimeout(id);T.length=0;if(OWN.br){clearTimeout(OWN.br.t);OWN.br=null;brEl.hidden=true;OWN.breathPhase=0}
      if(ACT&&ACT.k==='tram'){TRAM.lit=0;TRAM.sk.visible=TRAM.tip.visible=false}
      if(ACT&&ACT.k==='bk'){if(ACT.bottle)BK.g.remove(ACT.bottle);BK.left=ACT.boil||0;BK.ing.forEach(g=>{g.visible=true;g.position.copy(g.userData.home)})}
      if(ACT&&ACT.k==='soap'&&!ACT.done)soapReset();
      ACT=null;st.camOv=false;camK=null;if(!quiet){rmHint('Nhà Hương · chạm đồ vật hay bấm ✦ Hoạt động để chọn việc');render()}}
    const sitFree=()=>{if(seatsH.mine()>=0)return true;const occ=seatsH.occ();for(let k=0;k<HSEATS.length;k++)if(!occ[k]&&seatsH.tap(k))return true;rmHint('Sáu bồ đoàn đều có người ngồi · bạn đứng thở cùng hương cũng được');return false};
    /* Ngồi thở cùng hương: không phải chọn gì; bài hương theo AnSense (nếu đã làm) hoặc theo giờ trong ngày */
    function autoMood(){let stt=null;try{stt=((JSON.parse(localStorage.getItem('anyen-ansense-v1')||'{}')||{}).result||{}).state}catch(e){}
      const byS={khoi:'tinh',giao:'buon',an:'tai',hoa:'tai',tinh:'thien'}[stt];if(byS)return [byS,true];const h=new Date().getHours();return [h>=21||h<5?'ngu':h<11?'tinh':h<17?'tai':'met',false]}
    function startTho(k){if(S.step!=='hub'&&S.step!=='done'){rmHint('Bạn đang pha bài hương dở · làm xong hoặc bấm ■ Dừng');return}stopAct(true);S.step='hub';
      if(k!=null){if(!seatsH.tap(k))return}else sitFree();camSeat('tho');
      const [mid,fromA]=autoMood(),m=AR_MOODS.find(x=>x.id===mid);ACT={k:'tho',m:mid};S.breath=m.breath;const c=new THREE.Color(0,0,0);m.mix.forEach(([id])=>c.add(new THREE.Color(AR(id).c)));c.multiplyScalar(1/m.mix.length);WIN.c.set('#f2efe6').lerp(c,.6);
      rmHint('🌿 Đèn xông dưới cửa sổ đang lan bài "'+m.title+'" ('+m.mix.map(([id])=>AR(id).name).join(' · ')+')'+(fromA?' · hợp với trạng thái AnSense của bạn':'')+' · ngồi yên, thở theo vòng tròn');render();
      later(()=>startBreath(1,0,()=>{strike(196,5,.08);ACT=null;rmHint('🙏 Một hơi thở cùng hương đã xong · Mang Yên về: lúc thấy rối, dừng lại hít một hơi thật chậm qua mũi, như đang ngửi một làn hương');
        window.dispatchEvent(new CustomEvent('anyen-journal-add',{detail:{lake:'Hương · Haromy',quote:'Ngồi thở cùng hương · '+m.title+' · một hơi thở',at:Date.now()}}));render()}),2600)}
    /* Thắp một nén trầm (Góc Trầm): ngồi bồ đoàn trước lư đồng, chạm lư để thắp, ngắm khói một phút, chỉ thở */
    const TRAM_SEAT={x:-4.2,z:HB+1.4,a:Math.PI,y:.1,ax:-4.2,az:HB+2.05};
    function startTram(){if(S.step!=='hub'&&S.step!=='done'){rmHint('Bạn đang pha bài hương dở · làm xong hoặc bấm ■ Dừng');return}stopAct(true);S.step='hub';ACT={k:'tram',lit:false};if(st.walk&&st.walk.goSeat){st.walk.goSeat(TRAM_SEAT);camSeat('tram')}
      rmHint('🕯 Ngồi xuống trước Góc Trầm · chạm lư đồng để thắp một nén trầm');render()}
    const TRAM_L=['Nhìn đầu nén trầm đỏ lên, rồi khói bắt đầu bay.','Hít vào… thấy làn khói đi lên.','Thở ra… thấy làn khói tan.','Không cần nghĩ gì, chỉ nhìn khói và thở.','Nếu có ý nghĩ đến, để nó bay lên cùng khói.','Hít vào, biết mình đang ở đây. Thở ra, mỉm cười.'];
    function tramLight(){if(!ACT||ACT.k!=='tram'){startTram();return}if(ACT.lit){rmHint('🕯 Nén trầm đang cháy · cứ ngồi ngắm khói');return}ACT.lit=true;TRAM.lit=1;TRAM.t0=performance.now();TRAM.sk.visible=TRAM.tip.visible=true;strike(392,6,.07,[[1,1],[2.4,.3],[4.1,.12]]);render();
      TRAM_L.forEach((l,i)=>later(()=>{if(ACT&&ACT.k==='tram'){rmHint('🕯 '+l);ACT.n=i+1;render()}},i*10000));
      later(()=>{strike(262,7,.08,[[1,1],[2.7,.3]]);rmHint('🙏 Một phút trọn vẹn · Mang Yên về: mỗi sáng, trước khi mở điện thoại, thở ba hơi thật chậm');
        window.dispatchEvent(new CustomEvent('anyen-journal-add',{detail:{lake:'Hương · Haromy',quote:'Thắp một nén trầm ở Góc Trầm · một phút ngắm khói',at:Date.now()}}));later(()=>{if(ACT&&ACT.k==='tram'){ACT=null;TRAM.lit=0;TRAM.sk.visible=TRAM.tip.visible=false;render()}},8000);ACT.end=true;render()},60000)}
    /* Xà phòng hoa khô: đun phôi (3 chạm) → chọn hoa khô → đổ khuôn → chờ đông 3 hơi thở → lấy bánh → cất vào Túi An Yên */
    function soapReset(){SP.cubes.forEach(c=>{c.visible=true;c.scale.setScalar(1)});SP.liq.position.y=.09;SP.liq.material.color.set('#f4efe2');SP.fill.forEach(f=>{f.visible=false;f.scale.y=1});SP.bar.visible=false;SP.bar.clear()}
    function startSoap(){if(S.step!=='hub'&&S.step!=='done'){rmHint('Bạn đang pha bài hương dở · làm xong hoặc bấm ■ Dừng');return}stopAct(true);S.step='hub';soapReset();ACT={k:'soap',melt:0};goView('soap');rmHint('🧼 Chạm nồi đun để làm tan phôi xà phòng (3 lần)');render()}
    function soapTap(w){if(!ACT||ACT.k!=='soap'){startSoap();return}const A=ACT;
      if(A.done){soapKeep();return}
      if(A.melt<3){if(w!=='pot'){rmHint('🧼 Chạm nồi đun trước để làm tan phôi');return}const c=SP.cubes[A.melt];c.visible=false;A.melt++;SP.liq.position.y=.09+A.melt*.025;strike(880,.5,.03);rmHint(A.melt<3?'🫧 Phôi đang tan… chạm nồi lần nữa ('+A.melt+'/3)':'🫧 Phôi đã tan đều · chọn hoa khô thả vào');render();if(A.melt>=3)later(()=>askSoap(),700);return}
      if(A.fl==null||!A.oilsDone){askSoap();return}
      if(!A.poured){if(w!=='mould'){rmHint('🧼 Chạm khuôn gỗ để rót xà phòng vào');return}A.poured=true;SP.liq.position.y=.09;SP.fill.forEach((f,i)=>{f.visible=true;f.material=new THREE.MeshStandardMaterial({color:SOAP_F[A.fl][1],roughness:.35,transparent:true,opacity:.92});f.scale.y=.1;later(()=>{f.scale.y=1},300+i*400)});strike(660,.8,.03);
        rmHint('⏳ Chờ xà phòng đông lại · thở cùng nó ba hơi nhé');render();const L=['Hít vào… 1','Thở ra…','Hít vào… 2','Thở ra…','Hít vào… 3','Thở ra…'];L.forEach((l,i)=>later(()=>rmHint('⏳ '+l),1500+i*2500));
        later(()=>{A.set=true;rmHint('✨ Xà phòng đã đông · chạm khuôn để lấy bánh ra');render()},1500+L.length*2500);return}
      if(!A.set){rmHint('⏳ Xà phòng chưa đông hẳn · thở thêm một hơi');return}
      if(w!=='mould'){rmHint('✨ Chạm khuôn để lấy bánh ra');return}
      SP.fill.forEach(f=>f.visible=false);SP.bar.clear();const col=SOAP_F[A.fl];const bar=new THREE.Mesh(new THREE.BoxGeometry(.2,.06,.14),new THREE.MeshStandardMaterial({color:col[1],roughness:.35}));bar.position.y=.03;SP.bar.add(bar);
      const fl=soapFlower(A.oils,1.35);fl.position.y=.064;SP.bar.add(fl);SP.bar.visible=true;SP.bar.scale.setScalar(1.6);A.done=true;strike(784,3,.05,[[1,1],[2,.3]]);
      rmHint('🧼 Bánh xà phòng '+col[0].toLowerCase()+', hoa ba cánh '+A.oils.map(id=>AR(id).name.toLowerCase()).join(', ')+' · không bánh nào giống bánh nào · chọn cách giữ ở thẻ bên dưới');render();later(()=>soapKeep(),700)}
    const dot=c=>'<i style="display:inline-block;width:18px;height:18px;border-radius:50%;background:'+c+';border:1px solid rgba(0,0,0,.15)"></i>';
    function askSoap(){const A=ACT;if(!A||A.k!=='soap')return;
      if(A.fl==null){hAsk('Chọn màu nền xà phòng',SOAP_F.map(([n,c],i)=>({icon:dot(c),t:n,go:()=>{if(ACT!==A)return;A.fl=i;A.oils=[];SP.liq.material.color.set(c);strike(1046,.6,.03);later(()=>askSoap(),350);render()}})));return}
      if(A.oilsDone)return;const n=A.oils.length,left=AROMAS.filter(a=>!A.oils.includes(a.id));
      hAsk(n?'Thêm tinh dầu thứ '+(n+1)+'? (mỗi mùi là một màu cánh hoa)':'Chọn tinh dầu · màu tinh dầu là màu cánh hoa trên bánh',(n?[{icon:'✓',t:'Đủ rồi',s:n===1?'hoa ba cánh cùng một màu':'hoa ba cánh hai màu',go:()=>oilsDone()}]:[]).concat(left.map(a=>({icon:dot(a.c),t:a.name,s:a.feel,go:()=>{if(ACT!==A)return;A.oils.push(a.id);strike(1318,.5,.03);rmHint('💧 Vài giọt '+a.name.toLowerCase()+' vào nồi'+(A.oils.length<3?'':' · đủ ba mùi'));if(A.oils.length>=3)oilsDone();else later(()=>askSoap(),350)}}))))
      function oilsDone(){if(ACT!==A)return;A.oilsDone=true;rmHint('🌸 Màu '+SOAP_F[A.fl][0].toLowerCase()+' · tinh dầu '+A.oils.map(id=>AR(id).name.toLowerCase()).join(', ')+' · chạm khuôn gỗ để rót');render()}}
    function soapKeep(){const A=ACT;if(!A||A.k!=='soap'||!A.done||A.card)return;A.card=1;const col=SOAP_F[A.fl],names=A.oils.map(id=>AR(id).name.toLowerCase()).join(', ');
      yenMadeShow({obj:madeObj(SP.bar),view:{tilt:.75},bag:{kind:'soap',label:'Xà phòng '+col[0].toLowerCase()+' · '+names,data:{col:col[1],petals:A.oils.map(id=>AR(id).c),oils:A.oils.slice(),where:'Nhà Hương'}},place:{t:'🏡 Bày trên bàn Nhà Hương',go:()=>'🧼 Bánh xà phòng nằm lại trên bàn Nhà Hương, thơm cho người ghé sau'},redo:()=>{if(st.run)startSoap()},
        after:k=>{if(ACT!==A||!st.run)return;ACT=null;if(k!=='redo'&&k!=='drop')window.dispatchEvent(new CustomEvent('anyen-journal-add',{detail:{lake:'Hương · Haromy',quote:'Làm xà phòng '+col[0].toLowerCase()+' · tinh dầu '+names+' · ba hơi thở chờ xà phòng đông',at:Date.now()}}));
          if(k==='place')rmHint('🏡 Bánh xà phòng nằm lại trên bàn Nhà Hương · Mang Yên về: tối nay rửa mặt chậm lại, cảm nhận nước ấm và mùi thơm');else{SP.bar.visible=false;later(()=>{if(!ACT)soapReset()},400);if(k==='bag'||k==='gift')rmHint('🎒 Bánh xà phòng đã vào Túi An Yên · Mang Yên về: tối nay rửa mặt chậm lại, cảm nhận nước ấm và mùi thơm');else if(k==='drop')rmHint('🍃 Đã buông bỏ bánh xà phòng. Mùi thơm vẫn còn trên tay')}render()}})}
    /* Gội đầu bồ kết: cho bồ kết nướng, vỏ bưởi, sả vào nồi (3 chạm) → nhóm lửa → nước sôi, hương bay khắp nhà → thở 3 hơi → mẹo nấu ở nhà */
    const BK_I=[['bồ kết nướng','🌰'],['vỏ bưởi','🍋'],['sả','🌿']];
    function startBk(){if(S.step!=='hub'&&S.step!=='done'){rmHint('Bạn đang pha bài hương dở · làm xong hoặc bấm ■ Dừng');return}stopAct(true);S.step='hub';if(BK.kept){BK.g.remove(BK.kept);BK.kept=null}BK.ing.forEach(g=>{g.visible=true;g.position.copy(g.userData.home)});ACT={k:'bk',n:0,boil:0};goView('bk');rmHint('🌰 Chạm rổ hoặc nồi đất để cho '+BK_I[0][0]+' vào nồi');render()}
    function bkTap(){if(!ACT||ACT.k!=='bk'){startBk();return}const A=ACT;if(A.bottle){bkKeep();return}if(A.cooked){bkOil();return}
      if(A.n<3){const g=BK.ing[A.n],i=A.n;A.n++;const p0=g.position.clone(),p1=new THREE.Vector3((Math.random()-.5)*.1,.6,(Math.random()-.5)*.1),t0=performance.now();const fly=()=>{const u=Math.min(1,(performance.now()-t0)/600);g.position.lerpVectors(p0,p1,u);g.position.y+=Math.sin(u*Math.PI)*.25;if(u<1)requestAnimationFrame(fly);else g.visible=false};fly();
        setTimeout(()=>strike(330,1.2,.04,[[1,1],[2.2,.2]]),550);rmHint(BK_I[i][1]+' Đã cho '+BK_I[i][0]+' vào nồi'+(A.n<3?' · chạm tiếp để cho '+BK_I[A.n][0]:' · chạm nồi để nhóm lửa'));render();return}
      if(!A.fire){A.fire=true;if(typeof katSwish==='function')katSwish();rmHint('🔥 Lửa đã cháy · chờ nồi sôi lăn tăn…');render();const t0=performance.now();const boil=()=>{if(!ACT||ACT!==A)return;A.boil=Math.min(1,(performance.now()-t0)/8000);BK.wat.material.color.setHSL(.1,.35,.3+A.boil*.08);if(A.boil<1)requestAnimationFrame(boil);else bkBreath()};boil();return}
      rmHint(A.boil<1?'🔥 Nước sắp sôi rồi · chờ chút nhé':'♨️ Hít một hơi hương bồ kết')}
    function bkBreath(){const A=ACT;if(!A||A.k!=='bk')return;rmHint('♨️ Nồi bồ kết sôi, hương bay khắp nhà · hít chậm ba hơi');const L=['Hít vào… mùi bồ kết, vỏ bưởi, sả','Thở ra…','Hít vào… 2','Thở ra…','Hít vào… 3','Thở ra… thả lỏng hai vai'];L.forEach((l,i)=>later(()=>rmHint('♨️ '+l),2200+i*2600));
      later(()=>{if(ACT!==A)return;A.cooked=true;rmHint('🫗 Nước bồ kết đã nấu xong · chọn một tinh dầu cho thơm');later(()=>bkOil(),900)},2200+L.length*2600)}
    /* 04/12: nấu xong chọn một tinh dầu → đóng chai: màu chai là màu tinh dầu, nhãn "Dầu gội bồ kết thơm", nơ nhỏ ở cổ chai → chạm chai để cất vào Túi An Yên */
    function bkOil(){const A=ACT;if(!A||A.k!=='bk'||!A.cooked||A.bottle)return;const dot=c=>'<i style="display:inline-block;width:18px;height:18px;border-radius:50%;background:'+c+';border:1px solid rgba(0,0,0,.15)"></i>';
      hAsk('Chọn một tinh dầu cho dầu gội thơm',AROMAS.map(a=>({icon:dot(a.c),t:a.name,s:a.feel,go:()=>{if(ACT!==A)return;A.oil=a.id;strike(1318,.5,.03);
        const b=shampooBottle(a.c);b.position.set(.82,.36,.02);b.scale.setScalar(1.5);BK.g.add(b);A.bottle=b;rTap(st,b,()=>bkTap());
        rmHint('🎀 Chai dầu gội bồ kết thơm '+a.name.toLowerCase()+' đã đóng xong, có thắt nơ nhỏ · chọn cách giữ ở thẻ bên dưới');render();later(()=>bkKeep(),700)}})))}
    function bkKeep(){const A=ACT;if(!A||A.k!=='bk'||!A.bottle||A.card)return;A.card=1;const a=AR(A.oil),tip=' · Mang Yên về: nướng sơ 5 quả bồ kết, thêm vỏ bưởi, sả, đun 15 phút, để ấm rồi gội chậm, xoa da đầu ba vòng';
      yenMadeShow({obj:madeObj(A.bottle),view:{tilt:.25},bag:{kind:'shampoo',label:'Dầu gội bồ kết thơm · '+a.name.toLowerCase(),data:{oil:a.id,col:a.c,where:'Nhà Hương'}},place:{t:'🏡 Bày trên bàn Nhà Hương',go:()=>'🧴 Chai dầu gội nằm lại trên bàn Nhà Hương'},redo:()=>{if(st.run)startBk()},
        after:k=>{if(ACT!==A||!st.run)return;ACT=null;BK.left=1;if(k!=='redo'&&k!=='drop')window.dispatchEvent(new CustomEvent('anyen-journal-add',{detail:{lake:'Hương · Haromy',quote:'Nấu dầu gội bồ kết (bồ kết, vỏ bưởi, sả) · thêm tinh dầu '+a.name.toLowerCase()+' · ba hơi thở',at:Date.now()}}));
          if(k==='place'){BK.kept=A.bottle;rmHint('🏡 Chai dầu gội nằm lại trên bàn Nhà Hương'+tip)}else{BK.g.remove(A.bottle);BK.ing.forEach(g=>{g.visible=true;g.position.copy(g.userData.home)});if(k==='bag'||k==='gift')rmHint('🎒 Chai dầu gội đã vào Túi An Yên · thơm như nhà bà ngoại ngày Tết'+tip);else if(k==='drop')rmHint('🍃 Đã buông bỏ chai dầu gội. Hương bồ kết vẫn còn trong nhà')}render()}})}
    function startPha(f){if(ACT)stopAct(true);S.fix=f||null;S.form=f||'lo';S.step='mood';S.sel=[];S.mood=null;S.info=null;goView(f==='tui'?'left':f==='lo'?'right':'pha');rmHint(f==='tui'?'👝 Chọn một tâm trạng ở bảng dưới, hoặc tự chạm 1–3 bó thảo mộc khô trên tủ trái':f==='lo'?'🫙 Chọn một tâm trạng ở bảng dưới, hoặc tự chạm 1–3 lọ tinh dầu trên tủ phải':'🌿 Chọn một tâm trạng ở bảng dưới, hoặc tự chạm vào bó thảo mộc, lọ tinh dầu trên hai tủ');render()}
    function goShelf(){if(ACT)stopAct(true);goView('shelf');later(()=>openArchive('aromas'),1600)}
    let askBox=null;function hAsk(q,items){const stage=document.querySelector('#roomBox .rm-stage');if(!stage){items[0].go();return}const old=stage.querySelector('.rm-choose.rm-ask');if(old)old.remove();
      const box=document.createElement('div');box.className='rm-choose rm-ask';box.setAttribute('role','dialog');box.setAttribute('aria-label',q);
      box.innerHTML='<b>'+q+'</b><div class="rc-list">'+items.map((it,i)=>'<button type="button" data-rc="'+i+'"><span class="rc-ic">'+it.icon+'</span><span class="rc-tx"><em>'+it.t+'</em>'+(it.s?'<small>'+it.s+'</small>':'')+'</span></button>').join('')+'</div><button type="button" class="rc-skip" data-rc="-1">Để sau</button>';
      box.addEventListener('pointerdown',e=>e.stopPropagation());box.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rc]');if(!b)return;e.stopPropagation();box.remove();const i=+b.dataset.rc;if(i>=0&&items[i])items[i].go()});stage.appendChild(box);askBox=box}
    rHit(st,-4.2,.95,HB+.35,.7,.6,.6,()=>tramLight());
    const ITEMS=[['lo','🫙','Làm Lọ Ước thơm','Chọn 1–3 tinh dầu, nhỏ từng giọt, thở cùng hương · Lọ Ước nhiều tầng màu',()=>startPha('lo')],['tui','👝','Làm túi hương thơm','Chọn 1–3 thảo mộc khô, đặt lên than cho dậy mùi · gói thành túi thơm',()=>startPha('tui')],
      ['tram','🕯','Thắp một nén trầm','Góc Trầm · ngắm khói một phút, chỉ thở',()=>startTram()],['soap','🧼','Xà phòng hoa khô','Đun phôi, thả hoa khô, đổ khuôn · cất vào Túi An Yên',()=>startSoap()],
      ['bk','♨️','Dầu gội bồ kết thơm','Nấu bồ kết, vỏ bưởi, sả · thêm tinh dầu, đóng chai thắt nơ',()=>startBk()],['shelf','🗄','Kệ Lưu Hương','Xem Lọ Ước, Túi thơm mọi người đã làm',()=>goShelf()]];
    function hubHtml(){const A=ACT,stt=A?(A.k==='tho'?'🧘 Đang ngồi thở cùng hương':A.k==='tram'?(A.lit?(A.end?'🙏 Nén trầm đã cháy trọn một phút':'🕯 Đang ngắm khói trầm · '+(A.n||0)*10+' giây'):'🕯 Chạm lư đồng để thắp trầm'):A.k==='soap'?'🧼 Đang làm xà phòng hoa khô':'♨️ Đang nấu nước bồ kết'):'';
      return '<p>Nhà Hương · mỗi mùi thơm là một cửa nhỏ để trở về với hơi thở.</p>'+(stt?'<p class="rm-note">'+stt+' · <button type="button" data-hx="stop">Dừng</button></p>':'')+'<div class="rm-acts">'+ITEMS.map(([k,ic,t,s])=>'<button type="button" data-hx="'+k+'"><b>'+ic+' '+t+'</b><small>'+s+'</small></button>').join('')+'</div>'}
    // 27/11: phiên Healer ở Nhà Hương: Healer pha mẫu trước, rồi mời lần lượt từng người (roomTurns); cả phòng thấy mùi đang chọn sáng trên hai tủ, giọt tinh dầu,
    // thảo mộc trên than, sương khói đổi màu theo bài hương của người đang làm. Lời dẫn từng bước Healer gửi vào khung chat bằng một chạm.
    const AR_TALKS={hub:'Hít một hơi chậm. Hôm nay bạn muốn ngồi thở, thắp trầm hay làm một món thơm mang về?',mood:'Hít một hơi thật chậm và hỏi lòng mình: hôm nay mình đang cần điều gì?',pick:'Mỗi mùi có một tầng: hương đầu nhẹ bay, hương giữa là trái tim, hương nền giữ lâu. Chọn ít thôi để bài hương thanh tao.',drip:'Nhỏ từng giọt thật chậm, nghe mùi lan ra trong hơi ấm.',burn:'Đặt từng nhúm thảo mộc lên than hồng, nhìn khói lên rồi tan.',sit:'Ngồi thẳng, thả lỏng vai, thở theo nhịp của bài hương.',gift:'Đặt cho bài hương một cái tên, gửi vào đó một điều ước nhỏ.',done:'Mang một chút hương này về nhà, để nhớ cảm giác bình yên hôm nay.'};
    const arTalk=step=>AR_TALKS[step]||'';
    function AR_SEE(v){return v.step==='hub'?'đang dạo quanh Nhà Hương':v.step==='mood'?'đang lắng nghe lòng mình':v.step==='pick'?'đang chọn mùi trên hai tủ':v.step==='drip'?'nhỏ tinh dầu · '+v.done+'/'+(v.plan||[]).length+' giọt':v.step==='burn'?'đặt thảo mộc lên than · '+v.done+'/'+(v.plan||[]).length+' nhúm':v.step==='sit'?'đang ngồi thở cùng hương · bạn thở theo nhé':'đang làm quà mang về'}
    const snapA=()=>({step:S.step,sel:S.sel.slice(),mood:S.mood,info:S.info,method:S.method,done:S.done,drops:S.drops.slice(),plan:(S.plan||[]).slice(),breath:S.breath,form:S.form});
    function drawPinch(drops){pinch.forEach((p,i)=>{p.clear();const id=drops[i];if(!id||!AR(id)){p.visible=false;return}for(let k=0;k<6;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(.02,5,3),mat(new THREE.Color(AR(id).c).lerp(new THREE.Color('#6a5a3a'),.4)));l.scale.set(1.6,.4,1);l.position.set(Math.cos(k)*.04+(i-1)*.05,.175,Math.sin(k)*.04);p.add(l)}p.visible=true})}
    function watchView(v){const prev=S;const ok=id=>typeof id==='string'&&!!AR(id),arr=a=>Array.isArray(a)?a.filter(ok).slice(0,12):[];
      const n=v&&typeof v.step==='string'&&AR_TALKS[v.step]?{step:v.step,sel:arr(v.sel).slice(0,3),mood:typeof v.mood==='string'?v.mood:null,info:ok(v.info)?v.info:null,method:v.method==='drip'||v.method==='burn'?v.method:null,done:Math.max(0,Math.min(12,+v.done||0)),drops:arr(v.drops),plan:arr(v.plan),breath:Array.isArray(v.breath)?v.breath.slice(0,3).map(x=>Math.max(0,Math.min(10,+x||0))):[4,4,6],form:v.form==='tui'?'tui':'lo',title:'',wish:''}:{step:'mood',sel:[],mood:null,info:null,method:null,drops:[],done:0,plan:[],breath:[4,4,6],form:'lo',title:'',wish:''};
      if(n.mood&&!AR_MOODS.some(m=>m.id===n.mood))n.mood=null;S=n;pip.visible=n.step==='drip';drawPinch(n.method==='burn'?n.drops:[]);
      if(prev!==OWN&&n.method==='drip'&&n.done===prev.done+1&&n.drops.length){drip={t0:performance.now()};drop.material.color.set(AR(n.drops[n.drops.length-1]).c);setTimeout(()=>{strike(1568,.35,.05,[[1,1],[2.4,.4]]);strike(1046,.6,.025)},700)}
      else if(prev!==OWN&&n.method==='burn'&&n.done===prev.done+1)setTimeout(()=>strike(1318,3,.04,[[1,1],[2.76,.3]]),300);
}
    const share=roomShare('xong_huong',{change:()=>{seatsH.refresh();turns.onChange()},people:(X,grew)=>{seatsH.onPeople(grew);turns.onPeople(grew);render()},msg:m=>{if(!seatsH.onMsg(m))turns.onMsg(m)}});
    const seatsH=roomSeats(st,share,HSEATS,{walkers:true,hint:rmHint});
    const turns=roomTurns(share,{watch:watchView,own:()=>{S=OWN;pip.visible=S.step==='drip';drawPinch(S.method==='burn'?S.drops:[]);goView('home')},render:()=>render(),resend:()=>turns.share(snapA()),talk:()=>arTalk(S.step)});
    window.__huong={bpos:id=>{const v=new THREE.Vector3();bottleG[id].getWorldPosition(v);return [v.x,v.y,v.z]},bxy:id=>{const v=new THREE.Vector3();bottleG[id||AROMAS[0].id].getWorldPosition(v);v.y+=.2;v.project(st.cam);const rc=rmCanvas.getBoundingClientRect();return [rc.left+(v.x+1)/2*rc.width,rc.top+(1-v.y)/2*rc.height]},ids:()=>AROMAS.map(a=>a.id),S:()=>({step:S.step,sel:S.sel.slice(),pick:!document.querySelector('.rm-pick').hidden,hint:document.querySelector('#roomHint').className+':'+document.querySelector('#roomHint').textContent}),go:k=>{const it=ITEMS.find(x=>x[0]===k);if(it)it[4]()},soap:w=>soapTap(w),pick:i=>{if(ACT&&ACT.k==='soap'){const b=document.querySelector('.rm-ask [data-rc="'+i+'"]');if(b)b.click()}},bk:()=>bkTap(),tram:()=>tramLight(),act:()=>ACT&&{...ACT}};/* chụp thử */
    const chooser=roomChoose(st,'xong_huong_2','Hôm nay, bạn muốn làm gì trong Nhà Hương?',ITEMS.map(([k,icon,t,s,go])=>({icon,t,s,go})),()=>rmHint('Nhà Hương · chạm tủ, lư trầm, nồi bồ kết hay bàn xà phòng · bấm ✦ Hoạt động để chọn việc khác'));
    if(!chooser)setTimeout(()=>{if(st.run&&!ACT&&S.step==='hub')rmHint('Nhà Hương · Haromy · bấm ✦ Hoạt động để chọn việc')},2600);
    render()}
  // ---- Pha trà 6 bước dùng chung (Nhà Vị; sau này Tư Gia, nhà chính Đảo Yên). Ngoài phiên: mỗi người tự pha như cũ.
  // Trong phiên: người dẫn (Healer) bấm từng bước, cả phòng cùng thấy ấm, khói, chén; người dẫn gửi lời dẫn vào khung chat bằng một chạm;
  // bước cuối "Mời trà cả phòng": chén trước chỗ mỗi người đầy trà, khách bấm Nâng chén thì nhận một lời nhắn, cả phòng thấy chén nâng lên.
  // Tín hiệu trong kênh: {k:'tea',s:số bước đã xong,inv:1 khi đã mời} (chỉ nhận từ người dẫn; người dẫn gửi lại khi có người vào trễ) · {k:'cup'} khi một người nâng chén.
  const TEA_STEPS=[['🔥 Đun nước','Nước đang sôi lăn tăn…'],['🫖 Tráng ấm','Tráng ấm bằng nước nóng cho ấm đều.'],['🍃 Cho trà','Một nhúm trà vào ấm, nghe mùi lá dậy lên.'],['⏳ Hãm trà','Chờ một hơi thở dài để trà ngấm.'],['🍵 Rót trà','Rót đều tay, mỗi chén một ít, xoay vòng.'],['🙏 Mời trà nhận lời nhắn','Hai tay nâng chén, mời người đối diện và nhận một lời nhắn.']];
  const TEA_TALK=['Nghe tiếng nước reo, mình cũng lắng lại cùng nước.','Tráng ấm như gột rửa tâm mình, để chén trà hôm nay thật mới.','Một nhúm trà vừa đủ. Biết đủ cũng là một niềm vui.','Chờ trà ngấm là tập kiên nhẫn và dịu dàng với chính mình.','Rót xoay vòng để chén nào cũng đều vị, như sự quan tâm chia đều cho nhau.','Hai tay nâng chén, mời nhau bằng cả sự có mặt của mình.'];
  function roomTea(sh,seatsH,H){let step=0,inv=false,lifted=false,seen=false,quote='';
    const lead=()=>sh.session&&sh.lead(),watch=()=>sh.session&&!sh.lead()&&(seen||H.guestWait),who=()=>sh.healerName();/* H.guestWait: khách không tự pha, chờ Chủ nhà · H.soloHidden: ngoài buổi hẹn không hiện bảng trà */
    const pick=()=>TEA_WORDS[Math.floor(Math.random()*TEA_WORDS.length)];
    const seatList=()=>{const o=seatsH.occ(),l=Object.keys(o).map(Number),m=seatsH.mine();if(m>=0&&!l.includes(m))l.push(m);return l};
    const msg=()=>({k:'tea',s:step,inv:inv?1:0});
    function reset(){step=0;inv=false;lifted=false;quote='';H.reset()}
    function advance(){const i=step;if(i>=TEA_STEPS.length)return;H.anim(i);if(i===4)H.fill(sh.session?seatList():null);step++;
      if(step>=TEA_STEPS.length){quote=pick();if(lead()){inv=true;rmHint('🙏 Bạn đã mời trà cả phòng · mọi người đang nâng chén')}else rmHint('Mời bạn một chén trà · '+quote)}}
    function apply(s,iv){s=Math.max(0,Math.min(TEA_STEPS.length,+s||0));const first=!seen;seen=true;
      if(s===0){if(step)reset()}else if(s===step+1&&!first)advance();else if(s!==step){reset();step=s;H.jump(s,seatList())}
      if(iv&&!inv){inv=true;lifted=false;quote=pick();rmHint('🍵 '+who()+' mời bạn một chén trà · chạm chén trà trước mặt để nâng chén')}if(!iv&&step<TEA_STEPS.length)inv=false;render()}
    function render(){const L=TEA_STEPS.length,strip='<div class="rm-steps">'+TEA_STEPS.map((x,i)=>'<span class="'+(i<step?'done':i===step?'on':'')+'">'+x[0]+'</span>').join('')+'</div>';let h;
      if(H.soloHidden&&!sh.session){H.el.innerHTML='';return}
      if(watch()&&!seen){H.el.innerHTML='<p>🍵 '+esc(who())+' sẽ pha trà mời mọi người · cứ tự nhiên trò chuyện, đứng ngồi tùy ý</p>';return}
      if(watch()){h='<p>🍵 '+esc(who())+' đang pha trà cho cả phòng · '+(H.watchText||'ngồi yên, nhìn và thở theo từng bước')+'</p>'+strip+(step?'<p>'+TEA_STEPS[step-1][0]+' · '+TEA_STEPS[step-1][1]+'</p>':'');
        if(inv&&!lifted)h+='<p class="rm-note">🙏 Chạm chén trà trước mặt để nâng chén nhận trà</p>';if(lifted)h+='<p class="rm-quote">🍵 '+esc(quote)+'</p>'}
      else{const s=TEA_STEPS[step];h=(lead()?'<p>🍵 Bạn đang pha trà cho cả phòng · mỗi bước bạn làm, mọi người cùng thấy</p>':'')+'<p>'+(step<L?'Bước '+(step+1)+'/'+L+' · '+s[1]:'')+'</p>'+strip+'<p class="rm-note">'+(step<L?'Chạm ấm trà để '+(lead()&&step===L-1?'mời trà cả phòng':s[0].replace(/^\S+\s*/,'').toLowerCase()):'Chạm ấm trà để pha ấm mới')+'</p>';
        if(lead()&&step>0)h+='<p class="rm-quote">“'+esc(TEA_TALK[step-1])+'”</p>';
        else if(step>=L)h+='<p class="rm-quote">🍵 '+esc(quote)+'</p>'}
      H.el.innerHTML=h}
    /* 28/11: pha trà bằng cách chạm ấm trà (mỗi lần chạm là một bước), nâng chén bằng cách chạm chén trà; người dẫn chạm ấm thì lời dẫn tự gửi vào khung chat */
    function tap(k){if(k==='cup'){if(inv&&!lifted)click('lift');return}if(H.soloHidden&&!sh.session){rmHint('🍵 Ấm trà dành cho buổi hẹn · Chủ nhà pha trà mời mọi người');return}if(watch()){if(inv&&!lifted)click('lift');else rmHint('🍵 '+who()+' đang pha trà · ngồi yên, nhìn và thở theo từng bước');return}click(step<TEA_STEPS.length?'next':'again');if(lead()&&step>0&&step<=TEA_TALK.length)click('talk')}
    /* 05/12 (người dùng dặn): dòng trên cùng luôn nói bước kế tiếp cần chạm vào đâu */const nextHint=()=>{const L=TEA_STEPS.length;if(step<L)rmHint('🫖 Bước '+(step+1)+'/'+L+' · chạm ấm trà để '+(lead()&&step===L-1?'mời trà cả phòng':TEA_STEPS[step][0].replace(/^\S+\s*/,'').toLowerCase()));else if(!lead())rmHint('🍵 '+quote+' · chạm ấm trà để pha ấm mới')};
    function click(a){if(a==='next'){if(watch())return;advance();if(lead())sh.send(msg());nextHint()}
      else if(a==='again'){if(watch())return;reset();if(lead())sh.send(msg());nextHint()}
      else if(a==='talk'){if(!lead()||!step)return;if(!sh.say(TEA_TALK[step-1]))rmHint('Chờ một chút rồi gửi lời dẫn nhé')}
      else if(a==='lift'){if(!inv||lifted)return;lifted=true;H.lift(seatsH.mine());sh.send({k:'cup'});rmHint('🍵 '+quote)}
      render()}
    function onMsg(m,name){if(m.k==='tea'){if(sh.session&&!sh.healer&&m.from===sh.therapist)apply(m.s,m.inv)}
      else if(m.k==='cup'){H.lift(seatsH.seatOf(m.from));if(lead())rmHint('🙏 '+name+' đã nâng chén trà')}}
    function onPeople(grew){if(lead()&&grew&&step>0)sh.send(msg());render()/* tên người dẫn có thể tới sau kết quả vào kênh */}
    function onChange(was){if(was&&!sh.session){seen=false;if(step||inv)rmHint(H.soloHidden?'Buổi hẹn đã kết thúc':'Phiên trà đã kết thúc · bạn tiếp tục pha trà riêng');if(H.soloHidden)reset()}
      if(!was&&sh.session){seen=false;reset();rmHint(sh.healer?(H.leadHint||'🍵 Bạn dẫn phiên trà · mỗi bước bạn pha, cả phòng cùng thấy'):(H.guestHint?H.guestHint(who()):'🍵 Đã vào phiên trà cùng '+who()+' · ngồi xuống, nhìn và thở theo từng bước pha'))}render()}
    return {render,click,tap,onMsg,onPeople,onChange}}
  // ---- Lượt làm (Nhà Hương, Nhà Chạm): trong phiên, Healer làm mẫu trước rồi mời lần lượt từng người; cả phòng xem người đang làm.
  // Healer chọn lượt ở hàng "Lượt làm" ({k:'turn',id}; id rỗng = mọi người tự làm). Người đang làm gửi trạng thái sau mỗi bước ({k:'snap',s});
  // người khác thấy cảnh và bảng theo trạng thái đó, không bấm được. Ngoài phiên hoặc khi "mọi người tự làm" thì ai cũng làm của mình như cũ.
  function roomTurns(sh,o){let turn=null,view=null;
    const watching=()=>!!(sh.session&&turn&&turn!==sh.me),mine=()=>!watching(),who=id=>id===sh.me?'bạn':(sh.names[id]||'Một người bạn');
    function set(id,remote){const was=watching();turn=id||null;if(!remote&&sh.healer)sh.send({k:'turn',id:turn||''});
      if(watching()){view=null;o.watch(null)}else if(was)o.own();
      if(turn===sh.me){setTimeout(()=>{if(turn===sh.me)o.resend()},300);if(remote)rmHint('🙋 Đến lượt bạn · '+sh.healerName()+' sẽ hướng dẫn từng bước')}
      else if(remote&&!turn)rmHint('🌿 Mọi người tự làm theo nhịp của mình');else if(watching())rmHint('👀 '+who(turn)+' đang làm · cả phòng cùng xem');o.render()}
    function bar(){if(!sh.session)return '';let h='';
      if(sh.healer){const L=sh.list.filter(p=>p.id!==sh.me).sort((a,b)=>(a.t||0)-(b.t||0));
        h='<div class="rm-row"><span class="rm-note">Lượt làm:</span><button data-turn="'+esc(sh.me)+'"'+(turn===sh.me?' class="sel"':'')+'>🙋 Healer làm mẫu</button>'+L.map(p=>'<button data-turn="'+esc(p.id)+'"'+(turn===p.id?' class="sel"':'')+'>'+esc(p.name||'Khách')+'</button>').join('')+'<button data-turn=""'+(!turn?' class="sel"':'')+'>🌿 Mọi người tự làm</button></div>';
        if(o.talk())h+='<div class="rm-row"><button data-turn-talk>💬 Gửi lời dẫn bước này vào khung chat</button></div>'}
      else if(turn)h='<p class="rm-note">'+(turn===sh.me?'🙋 Đang là lượt của bạn · làm theo lời '+esc(sh.healerName()):'👀 Đang xem '+esc(who(turn))+' làm · chờ tới lượt mình nhé')+'</p>';
      return h}
    function click(e){const b=e.target.closest('[data-turn]');if(b){if(sh.healer)set(b.dataset.turn||null);return true}
      if(e.target.closest('[data-turn-talk]')){const t=o.talk();if(t&&!sh.say(t))rmHint('Chờ một chút rồi gửi lời dẫn nhé');return true}return false}
    function share(s){if(sh.session&&turn&&turn===sh.me)sh.send({k:'snap',s})}
    function onMsg(m){if(m.k==='turn'){if(!sh.healer&&sh.session&&m.from===sh.therapist)set(typeof m.id==='string'&&m.id?m.id:null,true);return true}
      if(m.k==='snap'){if(watching()&&m.from===turn&&m.s&&typeof m.s==='object'){view=m.s;o.watch(view);o.render()}return true}return false}
    function onPeople(grew){if(!grew)return;if(sh.healer&&sh.session)sh.send({k:'turn',id:turn||''});if(turn===sh.me)o.resend()}
    function onChange(){if(!sh.session&&turn)set(null,true)}
    return {watching,mine,bar,click,share,onMsg,onPeople,onChange,turn:()=>turn,view:()=>view,who}}
  const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  /* 04/12 (người dùng chốt): Nhà Vị làm mới, lòng nhà 10,6 × 10,6 m. Bàn trà sáu bồ đoàn ở giữa (pha trà sáu bước, phiên Healer như cũ);
     tủ hũ trà vách sau; bàn ngắm lá trà nở (trái); bàn matcha (phải); góc ướp trà hoa với chậu sen (trước trái); kệ túi trà (trước phải).
     Năm hoạt động: Pha trà sáu bước, Chọn trà theo lòng mình, Ướp trà hoa (ra túi trà), Ngắm lá trà nở (mỗi loại nở một kiểu), Làm matcha rót sữa thành hình. */
  const VI_TEAS=[{id:'luc',name:'Lục trà',leaf:'#6f9a3a',liq:'#cfd27a',bag:'#9cbf6a',note:'tươi mát, chát nhẹ rồi ngọt hậu'},{id:'olong',name:'Ô long',leaf:'#46542c',liq:'#d9a640',bag:'#c99a4a',note:'thơm hoa, tròn vị, ngọt lâu'},
    {id:'bach',name:'Bạch trà',leaf:'#dcdac8',liq:'#f0e4ac',bag:'#e9e1c4',note:'thanh, dịu, như hơi sương sớm'},{id:'man',name:'Trà mạn',leaf:'#3e2c1c',liq:'#a85a2a',bag:'#8f5232',note:'đậm, ấm, chát dày'},
    {id:'cuc',name:'Trà cúc',leaf:'#e8c43a',liq:'#f1da82',bag:'#efd27a',note:'dịu ngọt, mát lòng'},{id:'hoa',name:'Búp trà hoa',leaf:'#4f6a2c',liq:'#e2b75a',bag:'#d9b060',note:'búp trà khâu tay, nở ra bông hoa'}];
  const UOP_TEAS=['luc','olong','bach','man'].map(id=>VI_TEAS.find(t=>t.id===id)).filter(Boolean);
  const VI_FLOWERS=[{id:'sen',name:'Sen',c:'#f2a7bf'},{id:'nhai',name:'Nhài',c:'#fbf8f0'},{id:'ngau',name:'Ngâu',c:'#e8b830'},{id:'buoi',name:'Bưởi',c:'#f6f1e2'},{id:'cuc',name:'Cúc',c:'#f5d256'}];
  const VI_T=id=>VI_TEAS.find(t=>t.id===id),VI_F=id=>VI_FLOWERS.find(f=>f.id===id);
  /* hình hoa vẽ trên túi trà, mỗi loại một dáng */
  function viDrawFlower(c,f,x,y,r){c.save();c.translate(x,y);
    if(f==='sen'){for(const [a,l] of [[-1.05,.8],[1.05,.8],[-.5,1],[.5,1],[0,1.1]]){c.save();c.rotate(a);c.fillStyle=a===0?'#f7c6d4':'#f2a7bf';c.strokeStyle='#c76a8a';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.42,-r*l*.55,0,-r*l);c.quadraticCurveTo(-r*.42,-r*l*.55,0,0);c.fill();c.stroke();c.restore()}c.fillStyle='#e8c24a';c.fillRect(-r*.2,-r*.12,r*.4,r*.14)}
    else if(f==='nhai'){for(let i=0;i<5;i++){c.save();c.rotate(i*Math.PI*2/5);c.fillStyle='#fffdf6';c.strokeStyle='#b8b09a';c.lineWidth=2;c.beginPath();c.ellipse(0,-r*.5,r*.24,r*.5,0,0,7);c.fill();c.stroke();c.restore()}c.fillStyle='#e9d98a';c.beginPath();c.arc(0,0,r*.13,0,7);c.fill()}
    else if(f==='ngau'){c.strokeStyle='#5f7a3a';c.lineWidth=3;c.beginPath();c.moveTo(0,r);c.quadraticCurveTo(-r*.2,0,0,-r*.8);c.stroke();for(let i=0;i<16;i++){const a=i*2.4,d=r*.55*Math.sqrt((i+1)/16);c.fillStyle=i%3?'#e8b830':'#d49a1a';c.beginPath();c.arc(Math.cos(a)*d,-r*.15+Math.sin(a)*d*.8,r*.11,0,7);c.fill()}}
    else if(f==='buoi'){for(let i=0;i<5;i++){c.save();c.rotate(i*Math.PI*2/5);c.fillStyle='#fbf7ec';c.strokeStyle='#b8a888';c.lineWidth=2;c.beginPath();c.ellipse(0,-r*.48,r*.3,r*.46,0,0,7);c.fill();c.stroke();c.restore()}for(let i=0;i<10;i++){c.fillStyle='#e6c23a';c.beginPath();c.arc(Math.cos(i*.63)*r*.18,Math.sin(i*.63)*r*.18,r*.05,0,7);c.fill()}c.fillStyle='#b9d27a';c.beginPath();c.arc(0,0,r*.1,0,7);c.fill()}
    else{for(let i=0;i<22;i++){c.save();c.rotate(i*Math.PI*2/22);c.fillStyle=i%2?'#f5d256':'#eec23e';c.beginPath();c.ellipse(0,-r*.55,r*.08,r*.42,0,0,7);c.fill();c.restore()}c.fillStyle='#c98a1a';c.beginPath();c.arc(0,0,r*.2,0,7);c.fill()}
    c.restore()}
  /* túi trà ướp hoa (Nhà Vị, kệ đồ Đảo Yên): túi vải màu của trà, mặt trước vẽ hoa đã ướp, buộc dây gai */
  function viTeaBag(teaId,flowerId){const t=VI_T(teaId)||VI_TEAS[0],f=VI_F(flowerId)||VI_FLOWERS[0],g=new THREE.Group();
    const cv=document.createElement('canvas');cv.width=256;cv.height=320;const c=cv.getContext('2d');c.fillStyle=t.bag;c.fillRect(0,0,256,320);
    c.fillStyle='rgba(255,255,255,.12)';for(let y=0;y<320;y+=6)c.fillRect(0,y,256,2);c.fillStyle='rgba(250,244,228,.92)';c.beginPath();c.arc(128,140,82,0,7);c.fill();c.strokeStyle='rgba(90,60,30,.5)';c.lineWidth=3;c.stroke();
    viDrawFlower(c,f.id,128,150,62);c.fillStyle=t.id==='bach'||t.id==='cuc'?'#5a4028':'#fbf5e6';c.textAlign='center';c.font='600 26px Georgia,serif';c.fillText(t.name,128,262);c.font='italic 22px Georgia,serif';c.fillText('ướp hoa '+f.name.toLowerCase(),128,292);
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const cloth=new THREE.MeshStandardMaterial({color:t.bag,roughness:.95});
    const body=new THREE.Mesh(new THREE.BoxGeometry(.16,.2,.06),[cloth,cloth,cloth,cloth,new THREE.MeshStandardMaterial({map:tx,roughness:.95}),cloth]);body.position.y=.1;g.add(body);
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.03,.075,.06,10),cloth);neck.position.y=.23;neck.scale.z=.45;g.add(neck);const top=new THREE.Mesh(new THREE.ConeGeometry(.06,.05,10),cloth);top.rotation.x=Math.PI;top.position.y=.28;top.scale.z=.5;g.add(top);
    const tie=new THREE.Mesh(new THREE.TorusGeometry(.032,.006,6,16),new THREE.MeshStandardMaterial({color:'#b89a6a',roughness:.9}));tie.rotation.x=Math.PI/2;tie.position.y=.255;tie.scale.y=.5;g.add(tie);
    const tag=new THREE.Mesh(new THREE.BoxGeometry(.04,.05,.004),new THREE.MeshStandardMaterial({color:'#f3ead6'}));tag.position.set(.05,.2,.034);tag.rotation.z=-.3;g.add(tag);return g}
  function viAt(o,x,y,z){o.position.set(x,y,z);return o}
  function roomQuanTra(st){const W=st.sc,HB=-5.3,later=(f,ms)=>{const id=setTimeout(()=>{if(st.run)f()},ms);T.push(id);return id},T=[];
    st.target.set(0,.6,0);st.dist=3.6;
    {const amb=new THREE.PointLight('#ffd49a',3,11,1.6);amb.position.set(0,2.8,-1);W.add(amb)}
    // ---- bàn trà giữa nhà (giữ nguyên cách pha trà sáu bước và phiên Healer)
    rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(1.8,.36,1.1),mat('#3e2c20')),0,.18,0);
    {const rug=new THREE.Mesh(new THREE.PlaneGeometry(4.4,3.6),mat('#cdb88e'));rug.rotation.x=-Math.PI/2;rug.position.set(0,.008,0);W.add(rug);const edge=new THREE.Mesh(new THREE.RingGeometry(.1,.1,4),mat('#a98a5e'));W.add(edge)}
    const SEATS=[[-.45,1.0],[.45,1.0],[-.45,-1.0],[.45,-1.0],[-1.35,0],[1.35,0]].map(([x,z])=>{const end=Math.abs(z)<.5;return {x,z,a:end?(x>0?-Math.PI/2:Math.PI/2):z>0?Math.PI:0,y:.12,ax:end?x+Math.sign(x)*.5:x,az:end?z:z+Math.sign(z)*.5,cx:end?Math.sign(x)*.7:x,cz:end?0:Math.sign(z)*.38}});
    SEATS.forEach((s,k)=>{const c=rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.3,.32,.14,14),mat('#6e4a33')),s.x,.07,s.z);rTap(st,c,()=>{if(seatsH.tap(k))rmHint('🫖 Ngồi bên bàn trà · chạm ấm trà để pha từng bước · bấm Đứng lên để rời chỗ')})});
    const stove=rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.22,10),mat('#5a3a28')),-1.95,.11,-.95);const kettle=rAdd(st,new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),mat('#2f2a26')),-1.95,.36,-.95);kettle.scale.y=.8;
    const coal=rAdd(st,new THREE.Mesh(new THREE.CircleGeometry(.12,12),new THREE.MeshBasicMaterial({color:'#7a2a12'})),-1.95,.225,-.95);coal.rotation.x=-Math.PI/2;
    const pot=new THREE.Group();pot.position.set(-.35,.36,0);st.sc.add(pot);const body=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),mat('#6a3e2a'));body.scale.y=.8;body.position.y=.1;pot.add(body);const sp=new THREE.Mesh(new THREE.CylinderGeometry(.015,.028,.14,6),mat('#6a3e2a'));sp.position.set(.14,.13,0);sp.rotation.z=-1;pot.add(sp);const lid=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),mat('#6a3e2a'));lid.position.y=.2;pot.add(lid);
    const cupG=new THREE.LatheGeometry([[0,0],[.05,0],[.065,.07]].map(([a,b])=>new THREE.Vector2(a,b)),14),teaG=new THREE.CylinderGeometry(.055,.045,.01,14),cupM=mat('#ece4d0'),teaM=new THREE.MeshStandardMaterial({color:'#a87a2a',roughness:.2});
    const mkCup=(x,z)=>{const g=new THREE.Group();g.position.set(x,.36,z);st.sc.add(g);g.add(new THREE.Mesh(cupG,cupM));const t=new THREE.Mesh(teaG,teaM);t.position.y=.01;t.visible=false;g.add(t);return {g,t,lift:0}};
    const cups=[[.3,-.2],[.3,.2],[.6,0]].map(([x,z])=>mkCup(x,z));
    const seatCups=SEATS.map(s=>{const c=mkCup(s.cx,s.cz);c.g.visible=false;return c});
    const jar=rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,.2,12),mat('#3f5f52')),-.6,.46,-.35);
    const steam=[];const sm=new THREE.MeshBasicMaterial({color:'#efe9dc',transparent:true,opacity:.2,depthWrite:false});for(let k=0;k<8;k++){const p=rAdd(st,new THREE.Mesh(new THREE.SphereGeometry(.04,6,4),sm.clone()),0,0,0);p.userData.k=k;steam.push(p)}
    let boiling=false,pour=0,shown=0;const active=()=>sh.session?seatCups.filter(c=>c.g.visible):cups;
    st.tick.push(t=>{const ac=active(),src=shown>=4?(ac[0]||cups[0]).g:boiling?kettle:pot;for(const p of steam){const u=((t*.4+p.userData.k/8)%1);p.visible=boiling||shown>=3;p.position.set(src.position.x+Math.sin(t+p.userData.k)*.03*u,src.position.y+.15+u*.5,src.position.z);p.scale.setScalar(1+u*2);p.material.opacity=.2*(1-u)}
      if(pour>0){pour=Math.max(0,pour-.01);pot.rotation.z=-Math.sin(Math.min(1,pour*2)*Math.PI/2)*.7}coal.material.color.setHSL(.03,.85,(boiling?.4:.22)+Math.sin(t*2.5)*.04);
      const now=performance.now();for(const c of seatCups){const u=c.lift?(now-c.lift)/2200:1;c.g.position.y=.36+(u<1?Math.sin(u*Math.PI)*.22:0)}});
    const seatCupsOn=list=>{seatCups.forEach((c,k)=>{c.g.visible=list.includes(k)})};
    const H={el:null,
      anim(i){shown=i+1;if(i===0){boiling=true;strike(523,2,.03,[[1,1]]);setTimeout(()=>{boiling=false},2600)}else if(i===1||i===3){pour=1}else if(i===2){jar.rotation.z=.6;setTimeout(()=>jar.rotation.z=0,700)}else if(i===4){pour=1}},
      fill(list){const cs=list?(seatCupsOn(list),list.map(k=>seatCups[k])):cups;for(const c of cups)c.g.visible=!list;cs.forEach((c,i)=>setTimeout(()=>{if(!st.run)return;c.t.visible=true;strike(880,1.2,.02,[[1,1]])},300+i*350))},
      jump(s,list){shown=s;if(s>=5){if(sh.session){seatCupsOn(list);for(const c of cups)c.g.visible=false;for(const k of list)seatCups[k].t.visible=true}else for(const c of cups)c.t.visible=true}},
      reset(){shown=0;boiling=false;for(const c of cups){c.t.visible=false;c.g.visible=!sh.session}for(const c of seatCups){c.t.visible=false;c.lift=0;c.g.visible=false}},
      lift(k){const c=seatCups[k];if(c&&c.g.visible){c.lift=performance.now();strike(660,1.4,.015,[[1,1],[2,.2]])}}};
    let seatsH=null,tea=null;const sh=roomShare('quan_tra',{change:(S,was)=>{if(seatsH)seatsH.refresh();if(tea)tea.onChange(was)},people:(S,grew)=>{if(seatsH)seatsH.refresh();if(tea)tea.onPeople(grew)},msg:(m,name)=>{if(tea)tea.onMsg(m,name)}});
    seatsH=roomSeats(st,sh,SEATS,{auto:true,healerSeat:4,healerNote:'Bồ đoàn cạnh ấm trà dành cho Healer pha trà',hint:rmHint});
    // ---- tủ hũ trà (vách sau): sáu hũ có nhãn, bảng Ngũ Thiên Trà phía trên
    const jarMesh={};{const g=new THREE.Group();g.position.set(0,0,HB+.32);W.add(g);const wd=mat('#5a3b24'),dk=mat('#3e2a1c');
      const back=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.3,.05),dk);back.position.set(0,1.15,-.25);g.add(back);for(const y of [.06,.75,1.4,2.05])g.add(viAt(new THREE.Mesh(new THREE.BoxGeometry(3.6,.06,.52),wd),0,y,0));
      for(const x of [-1.8,-.6,.6,1.8]){const p=new THREE.Mesh(new THREE.BoxGeometry(.06,2.3,.52),wd);p.position.set(x,1.15,0);g.add(p)}
      const strip=new THREE.Mesh(new THREE.BoxGeometry(3.4,.015,.03),new THREE.MeshBasicMaterial({color:'#ffd690'}));strip.position.set(0,2.0,.22);g.add(strip);
      VI_TEAS.forEach((t,i)=>{const x=-1.5+i*.6,j=new THREE.Group();j.position.set(x,.78,.02);g.add(j);const jm=new THREE.MeshStandardMaterial({color:['#3f5f52','#8a4a2c','#e9e1d2','#5a3a28','#c9a24a','#6a5a8a'][i],roughness:.35,emissive:'#000000'});
        const b=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.12,.01],[.16,.12],[.15,.26],[.08,.32],[.08,.36]].map(([a,c])=>new THREE.Vector2(a,c)),16),jm);j.add(b);const l=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.04,14),mat('#4e3422'));l.position.y=.38;j.add(l);
        const cv=document.createElement('canvas');cv.width=128;cv.height=64;const c=cv.getContext('2d');c.fillStyle='#f3ead2';c.fillRect(0,0,128,64);c.fillStyle=t.leaf;c.fillRect(0,0,128,10);c.fillStyle='#3a2b1f';c.font='bold 19px Georgia,serif';c.textAlign='center';c.fillText(t.name,64,44);
        const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const lab=new THREE.Mesh(new THREE.PlaneGeometry(.22,.11),new THREE.MeshBasicMaterial({map:tx}));lab.position.set(0,.16,.158);j.add(lab);jarMesh[t.id]=jm});
      /* tầng trên: chén, ấm tích; tầng dưới: giỏ mây */for(let i=0;i<6;i++){const c=new THREE.Mesh(cupG,mat(i%2?'#ece4d0':'#cfe0d6'));c.position.set(-1.5+i*.6,1.43,0);g.add(c)}for(const x of [-1.2,0,1.2]){const p=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),mat(x?'#6a3e2a':'#8a5a3a'));p.scale.y=.8;p.position.set(x,1.55,.02);g.add(p);const b=new THREE.Mesh(new THREE.CylinderGeometry(.24,.2,.22,14,1,true),mat('#b48d64'));b.position.set(x,.2,0);g.add(b)}
      const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle='#4a3020';c.fillRect(0,0,512,128);c.strokeStyle='#c8a26a';c.lineWidth=6;c.strokeRect(10,10,492,108);c.fillStyle='#f1dfb4';c.font='600 54px Georgia,serif';c.textAlign='center';c.fillText('Ngũ Thiên Trà',256,84);
      const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const plq=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:tx}));plq.position.set(0,2.85,-.2);g.add(plq);
      rHit(st,0,1.0,HB+.4,3.6,1.6,.6,()=>{if(!ACT)askMood()})}
    // ---- bàn ngắm lá trà nở (vách trái): ấm thủy tinh, ấm đun nhỏ, khay gỗ
    const LX=-4.78,LZ=-1.4,NO={};{const g=new THREE.Group();g.position.set(LX,0,LZ);W.add(g);const top=new THREE.Mesh(new THREE.BoxGeometry(.85,.07,1.7),mat('#5a3d2a'));top.position.y=.8;g.add(top);const bd=new THREE.Mesh(new THREE.BoxGeometry(.75,.55,1.6),mat('#6b4a32'));bd.position.y=.45;g.add(bd);const kick=new THREE.Mesh(new THREE.BoxGeometry(.7,.15,1.5),mat('#4e3a2a'));kick.position.y=.075;g.add(kick);
      const tray=new THREE.Mesh(new THREE.BoxGeometry(.6,.03,.6),mat('#8a6040'));tray.position.set(.05,.85,.1);g.add(tray);
      const G=new THREE.Group();G.position.set(.08,.865,.1);g.add(G);NO.G=G;
      const glass=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.2,0],[.22,.03],[.23,.2],[.21,.33],[.18,.36]].map(([a,b])=>new THREE.Vector2(a,b)),28),new THREE.MeshStandardMaterial({color:'#eaf4f2',transparent:true,opacity:.22,roughness:.05,side:THREE.DoubleSide,depthWrite:false}));G.add(glass);NO.glass=glass;
      const hd=new THREE.Mesh(new THREE.TorusGeometry(.09,.012,6,16,Math.PI),new THREE.MeshStandardMaterial({color:'#eaf4f2',transparent:true,opacity:.35}));hd.rotation.z=-Math.PI/2;hd.position.set(.24,.18,0);G.add(hd);
      NO.wat=new THREE.Mesh(new THREE.CylinderGeometry(.205,.2,1,24),new THREE.MeshStandardMaterial({color:'#eef6f4',transparent:true,opacity:.35,roughness:.05,depthWrite:false}));NO.wat.position.y=.005;NO.wat.scale.y=.001;G.add(NO.wat);
      NO.leaves=new THREE.Group();G.add(NO.leaves);
      const kt=new THREE.Group();kt.position.set(.05,.85,-.5);kt.rotation.y=-Math.PI/2;/* 05/12 (người dùng dặn): vòi ấm quay về phía ấm thủy tinh */g.add(kt);NO.kt=kt;NO.ktHome=kt.position.clone();const kb=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),new THREE.MeshStandardMaterial({color:'#c9c2b6',metalness:.7,roughness:.3}));kb.scale.y=.85;kb.position.y=.12;kt.add(kb);const ks=new THREE.Mesh(new THREE.CylinderGeometry(.012,.024,.16,6),kb.material);ks.position.set(.13,.18,0);ks.rotation.z=-1;kt.add(ks);NO.ks=ks;NO.gp=g;const kh=new THREE.Mesh(new THREE.TorusGeometry(.08,.012,6,14,Math.PI),mat('#3a2a1e'));kh.position.y=.24;kt.add(kh);
      NO.stream=new THREE.Mesh(new THREE.CylinderGeometry(.007,.005,1,6),new THREE.MeshStandardMaterial({color:'#e6f2f2',transparent:true,opacity:.55,roughness:.05}));NO.stream.visible=false;g.add(NO.stream);
      /* 05/12 (người dùng dặn): kệ trà treo trên vách sau bàn, chạm hũ để chọn trà, không hiện bảng chọn */NO.jars={};{const sh=new THREE.Mesh(new THREE.BoxGeometry(.26,.04,1.55),mat('#6b4a30'));sh.position.set(-.3,1.22,0);g.add(sh);for(const sz of [-.7,.7]){const br=new THREE.Mesh(new THREE.BoxGeometry(.2,.14,.03),mat('#5a3d2a'));br.position.set(-.33,1.14,sz);g.add(br)}
        VI_TEAS.forEach((t,i)=>{const z=-.62+i*.248,jg=new THREE.Group();jg.position.set(-.3,1.24,z);g.add(jg);const gl=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.15,14),new THREE.MeshStandardMaterial({color:'#eaf4f2',transparent:true,opacity:.3,roughness:.05,depthWrite:false}));gl.position.y=.075;jg.add(gl);
          const fill=new THREE.Mesh(new THREE.CylinderGeometry(.058,.058,.1,12),mat(t.leaf));fill.position.y=.052;jg.add(fill);const lid=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.025,14),mat('#8a6040'));lid.position.y=.16;jg.add(lid);
          const ring=new THREE.Mesh(new THREE.TorusGeometry(.1,.012,6,20),new THREE.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:0}));ring.rotation.x=Math.PI/2;ring.position.y=.01;jg.add(ring);
          const hb=new THREE.Mesh(new THREE.BoxGeometry(.2,.26,.22),new THREE.MeshBasicMaterial({visible:false}));hb.position.y=.09;jg.add(hb);NO.jars[t.id]={g:jg,ring};rTap(st,jg,()=>noPick(t.id))})}
      const dish=new THREE.Mesh(new THREE.CylinderGeometry(.09,.07,.02,16),mat('#efe6d4'));dish.position.set(.1,.86,.62);g.add(dish);NO.dish=new THREE.Group();NO.dish.position.set(.1,.875,.62);g.add(NO.dish);
      rHit(st,LX+.08,1.05,LZ+.1,.6,.5,.6,()=>noTap());rHit(st,LX+.05,1.0,LZ-.5,.45,.45,.45,()=>noTap())}
    // ---- bàn matcha (vách phải): bát, chổi tre, thìa tre, hộp bột, ca sữa
    const RX=4.78,RZ=-1.4,MC={};{const g=new THREE.Group();g.position.set(RX,0,RZ);W.add(g);const top=new THREE.Mesh(new THREE.BoxGeometry(.85,.07,1.7),mat('#5a3d2a'));top.position.y=.8;g.add(top);const bd=new THREE.Mesh(new THREE.BoxGeometry(.75,.55,1.6),mat('#6b4a32'));bd.position.y=.45;g.add(bd);const kick=new THREE.Mesh(new THREE.BoxGeometry(.7,.15,1.5),mat('#4e3a2a'));kick.position.y=.075;g.add(kick);
      const mat2=new THREE.Mesh(new THREE.BoxGeometry(.6,.01,.75),mat('#c9b48a'));mat2.position.set(-.05,.84,.05);g.add(mat2);
      const B=new THREE.Group();B.position.set(-.08,.845,.05);B.scale.setScalar(1.4);g.add(B);MC.B=B;
      B.add(new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.07,0],[.07,.012],[.12,.04],[.135,.1],[.13,.11]].map(([a,b])=>new THREE.Vector2(a,b)),24),new THREE.MeshStandardMaterial({color:'#4a4038',roughness:.6,side:THREE.DoubleSide})));
      const cv=document.createElement('canvas');cv.width=256;cv.height=256;MC.cv=cv;MC.tx=new THREE.CanvasTexture(cv);MC.tx.colorSpace=THREE.SRGBColorSpace;
      MC.surf=new THREE.Mesh(new THREE.CircleGeometry(.118,32),new THREE.MeshStandardMaterial({map:MC.tx,roughness:.7}));MC.surf.rotation.x=-Math.PI/2;MC.surf.rotation.z=-Math.PI/2;MC.surf.position.y=.09;MC.surf.visible=false;B.add(MC.surf);
      MC.mound=new THREE.Mesh(new THREE.SphereGeometry(.05,14,8),mat('#86b04a'));MC.mound.scale.y=.45;MC.mound.position.y=.03;MC.mound.visible=false;B.add(MC.mound);
      const wh=new THREE.Group();wh.position.set(.02,.86,-.45);g.add(wh);MC.wh=wh;MC.whHome=wh.position.clone();{const h=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.09,10),mat('#d6c49a'));h.position.y=.12;wh.add(h);for(let k=0;k<16;k++){const a=k/16*Math.PI*2,t=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.08,3),mat('#e6d6ac'));t.position.set(Math.cos(a)*.03,.04,Math.sin(a)*.03);t.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);wh.add(t)}}
      const tin=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.11,14),mat('#2f5a3a'));tin.position.set(-.2,.9,-.42);g.add(tin);const scoop=new THREE.Mesh(new THREE.BoxGeometry(.02,.006,.18),mat('#c8a46a'));scoop.position.set(-.2,.845,-.25);g.add(scoop);
      const sift=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.04,16,1,true),new THREE.MeshStandardMaterial({color:'#b8b8b0',metalness:.6,roughness:.4,side:THREE.DoubleSide}));sift.position.set(-.08,.97,.05);sift.visible=false;g.add(sift);MC.sift=sift;
      const pit=new THREE.Group();pit.position.set(.0,.84,.55);g.add(pit);MC.pit=pit;MC.pitHome=pit.position.clone();{const b=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.05,0],[.055,.1],[.045,.13]].map(([a,c])=>new THREE.Vector2(a,c)),16),new THREE.MeshStandardMaterial({color:'#d8d8d4',metalness:.75,roughness:.25,side:THREE.DoubleSide}));pit.add(b);const sp2=new THREE.Mesh(new THREE.ConeGeometry(.02,.04,8),b.material);sp2.rotation.z=Math.PI/2;sp2.position.set(-.06,.12,0);pit.add(sp2);const milk=new THREE.Mesh(new THREE.CircleGeometry(.045,14),mat('#fbf8f0'));milk.rotation.x=-Math.PI/2;milk.position.y=.11;pit.add(milk)}
      MC.drip=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.12,6),mat('#fbf8f0'));MC.drip.visible=false;g.add(MC.drip);
      /* 05/12 (người dùng dặn): không thấy thẻ hình, vẽ luôn hình tim, lá, sen trong ba bát matcha mẫu phía trên bát chính; chạm một bát để chọn hình rót sữa */MC.cards={};/* 05/12 (người dùng dặn): thêm ngôi sao, ngôi nhà, hoa tuyết: 6 bát mẫu xếp một hàng dọc mép bàn phía sau bát chính */[['tim'],['la'],['sen'],['sao'],['nha'],['tuyet']].forEach(([id],i)=>{const cv=document.createElement('canvas');cv.width=cv.height=256;mcDraw(cv,{n:5,whisk:5,milk:1,shape:id});
        const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const cg=new THREE.Group();cg.position.set(.3,.84,-.5+i*.19);cg.scale.setScalar(.9);g.add(cg);const bw=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.07,0],[.07,.012],[.12,.04],[.135,.1],[.13,.11]].map(([a,b])=>new THREE.Vector2(a,b)),20),new THREE.MeshStandardMaterial({color:'#4a4038',roughness:.6,side:THREE.DoubleSide}));bw.scale.setScalar(.66);cg.add(bw);
        const disc=new THREE.Mesh(new THREE.CircleGeometry(.082,24),new THREE.MeshBasicMaterial({map:tx}));disc.rotation.x=-Math.PI/2;disc.rotation.z=-Math.PI/2;disc.position.y=.062;cg.add(disc);
        const ring=new THREE.Mesh(new THREE.TorusGeometry(.1,.01,6,22),new THREE.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:0}));ring.rotation.x=Math.PI/2;ring.position.y=.075;cg.add(ring);
        const hb=new THREE.Mesh(new THREE.BoxGeometry(.22,.2,.2),new THREE.MeshBasicMaterial({visible:false}));hb.position.y=.1;cg.add(hb);MC.cards[id]={g:cg,ring};rTap(st,cg,()=>mcShape(id))});
      /* vùng chạm bát chính hạ thấp, thu hẹp để không chắn ba bát mẫu phía sau */rHit(st,RX-.1,.93,RZ+.05,.5,.2,.6,()=>mcTap());rHit(st,RX-.12,.93,RZ+.55,.28,.2,.3,()=>mcTap());rHit(st,RX-.12,.93,RZ-.45,.28,.2,.3,()=>mcTap())/* thấp và lùi về phía người chơi để không chắn hai bát mẫu ở đầu hàng */}
    // ---- góc ướp trà hoa (trước trái): chậu sen lớn, nong tre trên chân gỗ, giỏ hoa
    const UX=-3.75,UZ=3.55,UP={};{const bsn=new THREE.Group();bsn.position.set(-4.45,0,1.55);W.add(bsn);bsn.add(new THREE.Mesh(new THREE.CylinderGeometry(.72,.6,.5,24),mat('#8a5a3a')));bsn.children[0].position.y=.25;const rim=new THREE.Mesh(new THREE.TorusGeometry(.72,.04,8,28),mat('#6b4028'));rim.rotation.x=Math.PI/2;rim.position.y=.5;bsn.add(rim);
      const wtr=new THREE.Mesh(new THREE.CircleGeometry(.69,28),new THREE.MeshStandardMaterial({color:'#4f7a6a',roughness:.1}));wtr.rotation.x=-Math.PI/2;wtr.position.y=.505;bsn.add(wtr);
      for(let k=0;k<4;k++){const lf=new THREE.Mesh(new THREE.CircleGeometry(.2,16,.3,Math.PI*1.85),mat('#4f8a3a'));lf.rotation.x=-Math.PI/2;lf.rotation.z=k*1.7;lf.position.set(Math.cos(k*1.6)*.36,.51+k*.002,Math.sin(k*1.6)*.36);bsn.add(lf)}
      for(const [x,z,h] of [[.15,-.1,.75],[-.25,.2,.6]]){const s=new THREE.Mesh(new THREE.CylinderGeometry(.01,.012,h,5),mat('#5f7a3a'));s.position.set(x,.47+h/2,z);bsn.add(s);const fl=new THREE.Group();fl.position.set(x,.47+h,z);bsn.add(fl);for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),mat(i%2?'#f2a7bf':'#f7c6d4'));p.scale.set(.6,1.2,.35);const a=i/8*Math.PI*2;p.position.set(Math.cos(a)*.045,.04,Math.sin(a)*.045);p.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);fl.add(p)}fl.add(viAt(new THREE.Mesh(new THREE.CylinderGeometry(.025,.02,.03,10),mat('#e8c24a')),0,.05,0))}
      const g=new THREE.Group();g.position.set(UX,0,UZ);W.add(g);UP.g=g;for(let i=0;i<4;i++){const a=i*Math.PI/2+.78,l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.55,6),mat('#5a3d2a'));l.position.set(Math.cos(a)*.42,.275,Math.sin(a)*.42);g.add(l)}
      const nong=new THREE.Mesh(new THREE.CylinderGeometry(.62,.6,.06,28),mat('#c8a46a'));nong.position.y=.58;g.add(nong);const nr=new THREE.Mesh(new THREE.TorusGeometry(.62,.025,6,28),mat('#a8824a'));nr.rotation.x=Math.PI/2;nr.position.y=.61;g.add(nr);
      UP.layers=new THREE.Group();UP.layers.position.y=.615;g.add(UP.layers);UP.lid=new THREE.Mesh(new THREE.SphereGeometry(.6,24,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:'#b8945a',roughness:.95,side:THREE.DoubleSide}));UP.lid.scale.y=.3;UP.lid.position.y=.62;UP.lid.visible=false;g.add(UP.lid);
      const bench=new THREE.Mesh(new THREE.BoxGeometry(1.3,.32,.4),mat('#7a5438'));/* 05/12 (người dùng dặn): kệ hai bậc sát vách trái, bậc trên 5 giỏ hoa, bậc dưới 4 khay trà; chạm thẳng để chọn, không hiện bảng chọn */
      /* 05/12 (người dùng dặn): nâng kệ lên cao hơn mặt nong (bậc khay trà .34 → .8 m, bậc giỏ hoa .64 → 1.12 m) để khay trà không bị nong che, chạm chọn được; vùng chạm của nong hạ thấp sát mặt nong để không chắn tia chạm tới kệ phía sau */
      const lo=new THREE.Mesh(new THREE.BoxGeometry(.34,.8,1.62),mat('#7a5438'));lo.position.set(-1.07,.4,0);g.add(lo);const hi=new THREE.Mesh(new THREE.BoxGeometry(.3,1.12,1.62),mat('#6b4a30'));hi.position.set(-1.39,.56,0);g.add(hi);
      UP.pk={tea:{},fl:{}};const selRing=(x,y,z)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.15,.016,6,22),new THREE.MeshBasicMaterial({color:'#ffd27a',transparent:true,opacity:0}));r.rotation.x=Math.PI/2;r.position.set(x,y,z);g.add(r);return r};
      UOP_TEAS.forEach((t,i)=>{const z=-.57+i*.38,x=-1.07,tg=new THREE.Group();tg.position.set(x,.805,z);g.add(tg);tg.add(new THREE.Mesh(new THREE.BoxGeometry(.24,.035,.28),mat('#c8a46a')));
        for(let k=0;k<14;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(.045,.012,.018),mat(t.leaf));m.position.set(Math.cos(k*2.4)*.08*((k%3)+1)/3,.025,Math.sin(k*2.4)*.1*((k%3)+1)/3);m.rotation.y=k;tg.add(m)}
        const hb=new THREE.Mesh(new THREE.BoxGeometry(.34,.24,.38),new THREE.MeshBasicMaterial({visible:false}));hb.position.y=.08;tg.add(hb);UP.pk.tea[t.id]={g:tg,r:selRing(x,.83,z)};rTap(st,tg,()=>uopPick('tea',t.id))});
      VI_FLOWERS.forEach((f,i)=>{const z=-.6+i*.3,x=-1.39,fg=new THREE.Group();fg.position.set(x,1.16,z);g.add(fg);fg.add(viAt(new THREE.Mesh(new THREE.CylinderGeometry(.11,.08,.08,12,1,true),mat('#b48d64')),0,0,0));
        for(let k=0;k<5;k++){const p=new THREE.Mesh(new THREE.SphereGeometry(.03,6,5),mat(f.c));p.position.set(Math.cos(k*1.3)*.05,.03,Math.sin(k*1.3)*.05);fg.add(p)}
        const hb=new THREE.Mesh(new THREE.BoxGeometry(.26,.2,.28),new THREE.MeshBasicMaterial({visible:false}));fg.add(hb);UP.pk.fl[f.id]={g:fg,r:selRing(x,1.13,z)};rTap(st,fg,()=>uopPick('fl',f.id))});
      UP.bag=null;rHit(st,UX,.64,UZ,1.3,.2,1.3,()=>uopTap());rHit(st,-4.45,.6,1.55,1.4,.8,1.4,()=>{if(!ACT)startUop()})}
    // ---- kệ túi trà (trước phải): túi trà mình đã ướp
    const SX=4.6,SZ=3.4,shelfG=new THREE.Group();{const g=new THREE.Group();g.position.set(SX,0,SZ);g.rotation.y=-Math.PI/2;W.add(g);const wd=mat('#5a3b24');for(const y of [.05,.6,1.15,1.7])g.add(viAt(new THREE.Mesh(new THREE.BoxGeometry(1.5,.05,.4),wd),0,y,0));for(const x of [-.75,.75])g.add(viAt(new THREE.Mesh(new THREE.BoxGeometry(.05,1.75,.4),wd),x,.875,0));g.add(viAt(new THREE.Mesh(new THREE.BoxGeometry(1.5,1.75,.03),mat('#3e2a1c')),0,.875,-.19));g.add(shelfG);
      const pl=new THREE.Mesh(new THREE.CylinderGeometry(.2,.16,.34,12),mat('#f4f1ea'));pl.position.set(0,.22,0);pl.visible=false;rHit(st,SX,.9,SZ,.5,1.8,1.6,()=>goShelf())}
    const BAGK='yenViTeaBags';const myBags=()=>{try{const a=JSON.parse(localStorage.getItem(BAGK)||'[]');return Array.isArray(a)?a.filter(b=>b&&VI_T(b.tea)&&VI_F(b.flower)).slice(0,9):[]}catch(e){return []}};
    const drawShelf=()=>{while(shelfG.children.length){const o=shelfG.children[0];shelfG.remove(o)}myBags().forEach((b,i)=>{const m=viTeaBag(b.tea,b.flower);m.scale.setScalar(1.3);m.position.set(-.45+(i%3)*.45,[1.2,.65,.1][Math.floor(i/3)],.02);shelfG.add(m)})};drawShelf();
    // ---- cây xanh, đèn lồng
    for(const [x,z] of [[-4.6,HB+.6],[4.6,HB+.6]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.24,.18,.4,14),mat('#e9e1d2'));p.position.set(x,.2,z);W.add(p);for(let k=0;k<7;k++){const l=new THREE.Mesh(new THREE.IcosahedronGeometry(.2,0),mat(k%2?'#5f8a3a':'#4f7a2e'));l.scale.y=.7;l.position.set(x+Math.cos(k)*.16,.6+(k%3)*.2,z+Math.sin(k)*.16);W.add(l)}}
    for(const [x,z,y] of [[-1.4,0,3.3],[1.4,0,3.3],[-3.6,-1.4,3.0],[3.6,-1.4,3.0]]){const l=new THREE.Mesh(new THREE.SphereGeometry(.22,14,10),new THREE.MeshStandardMaterial({color:'#f6e6c4',emissive:'#ffcc80',emissiveIntensity:.9}));l.scale.y=1.2;l.position.set(x,y,z);W.add(l);const cd=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,1,4),mat('#3a2a1e'));cd.position.set(x,y+.75,z);W.add(cd)}
    st.blocks=[[-.9,-.55,.9,.55],[-2.15,-1.15,-1.75,-.75],[-1.9,HB,1.9,HB+.65],[-5.3,LZ-.9,-4.3,LZ+.9],[4.3,RZ-.9,5.3,RZ+.9],[-5.25,.75,-3.65,2.35],[UX-.7,UZ-.7,UX+.7,UZ+.7],[-5.3,2.7,-4.65,4.4],[SX-.25,SZ-.8,5.3,SZ+.8],[-5,HB,-4.2,HB+1],[4.2,HB,5,HB+1]];
    // ---- đi tới từng góc, máy quay cận đồ vật
    const SPOTS={no:[LX+1.25,LZ+.1,LX,LZ+.1],mc:[RX-1.25,RZ+.05,RX,RZ+.05],uop:[UX+.5,UZ-1.1,UX,UZ],tu:[0,HB+1.7,0,HB],shelf:[SX-1.2,SZ,SX,SZ]};
    const CAMS={no:{t:[LX+.08,1.02,LZ+.1],yaw:.7,pitch:.42,dist:1.5},mc:{t:[RX-.08,.98,RZ+.05],yaw:-1.2,pitch:.85,dist:1.35},uop:{t:[UX-.55,.55,UZ],yaw:1.1,pitch:.62,dist:2.9},tu:{t:[0,1.3,HB+.3],yaw:0,pitch:.12,dist:3.4},shelf:{t:[SX,.9,SZ],yaw:-1.5,pitch:.15,dist:2.4}};
    let face=null,camK=null;const camGo=k=>{const v=CAMS[k];if(!v)return;st.target.set(...v.t);st.yaw=v.yaw;st.yawC=v.yaw;st.pitch=v.pitch;st.dist=v.dist;st.camOv=true};
    const goView=k=>{const p=SPOTS[k],Wk=st.walk;if(!p)return;if(!Wk){camGo(k);return}const [x,z,fx,fz]=p;camK=k;st.camOv=false;if(Wk.sit&&seatsH.stand)seatsH.stand();if(Wk.goTo&&Math.hypot(Wk.x-x,Wk.z-z)>.5)Wk.goTo(x,z);face={fx,fz}};
    st.tick.push(()=>{const Wk=st.walk;if(Wk&&camK&&face==null&&!Wk.dest&&!Wk.sit&&CAMS[camK]){camGo(camK);camK=null}if(!face||!Wk||Wk.dest||Wk.sit)return;const dx=face.fx-Wk.x,dz=face.fz-Wk.z,want=Math.atan2(-dx,-dz);let d=want-Wk.cy0-Wk.yo;d=Math.atan2(Math.sin(d),Math.cos(d));Wk.yo+=d*.12;let da=Math.atan2(dx,dz)-Wk.a;da=Math.atan2(Math.sin(da),Math.cos(da));Wk.a+=da*.15;if(Math.abs(d)<.01&&Math.abs(da)<.01){face=null;if(camK){camGo(camK);camK=null}}});
    // ---- hoạt động
    let ACT=null,askBox=null,pickTea=null;
    function hAsk(q,items,note){const stage=document.querySelector('#roomBox .rm-stage');if(!stage){items[0].go();return}const old=stage.querySelector('.rm-choose.rm-ask');if(old)old.remove();
      const box=document.createElement('div');box.className='rm-choose rm-ask';box.setAttribute('role','dialog');box.setAttribute('aria-label',q);
      box.innerHTML='<b>'+esc(q)+'</b>'+(note?'<p class="rc-note">'+esc(note)+'</p>':'')+'<div class="rc-list">'+items.map((it,i)=>'<button type="button" data-rc="'+i+'"><span class="rc-ic"'+(it.c?' style="color:'+it.c+'"':'')+'>'+it.icon+'</span><span class="rc-tx"><em>'+esc(it.t)+'</em>'+(it.s?'<small>'+esc(it.s)+'</small>':'')+'</span></button>').join('')+'</div><button type="button" class="rc-skip" data-rc="-1">Để sau</button>';
      box.addEventListener('pointerdown',e=>e.stopPropagation());box.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rc]');if(!b)return;e.stopPropagation();box.remove();const i=+b.dataset.rc;if(i>=0&&items[i])items[i].go()});stage.appendChild(box);askBox=box}
    {let fin=null;st.busy=()=>!!ACT&&ACT!==fin&&!(ACT.k==='mc'&&ACT.n>=5);st.markFin=()=>{fin=ACT};st.stop=()=>{stopAct(false);rmHint('Đã dừng · bấm ✦ Hoạt động để chọn việc khác')}}
    function stopAct(quiet){for(const id of T)clearTimeout(id);T.length=0;if(askBox&&askBox.isConnected)askBox.remove();const was=ACT;ACT=null;
      if(was&&was.k==='no'){NO.wat.scale.y=.001;NO.leaves.clear();NO.dish.clear();NO.kt.rotation.z=0;NO.kt.position.copy(NO.ktHome);NO.stream.visible=false;noJars(null)}
      if(was&&was.k==='mc'){MC.surf.visible=false;MC.mound.visible=false;MC.sift.visible=false;MC.drip.visible=false;MC.wh.position.copy(MC.whHome);MC.pit.position.copy(MC.pitHome);MC.pit.rotation.z=0;for(const k in MC.cards)MC.cards[k].ring.material.opacity=0}
      if(was&&was.k==='uop'){UP.layers.clear();UP.lid.visible=false;if(UP.bag){UP.g.remove(UP.bag);UP.bag=null}UOPSEL.tea=UOPSEL.fl=null;uopSync()}
      if(!quiet&&was)rmHint('Đã dừng · bấm ✦ Hoạt động để chọn việc khác');render()}
    const leafMat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7});
    // B. Chọn trà theo lòng mình
    const MOODS=[{id:'met',icon:'😮‍💨',t:'Mệt, cần tỉnh lại',tea:'luc',why:'Lục trà tươi mát, chút chát nhẹ đánh thức mà không làm bồn chồn.'},{id:'lo',icon:'🌙',t:'Lo âu, khó ngủ',tea:'cuc',why:'Trà cúc dịu ngọt, không có chất kích thích, hợp lúc cần lắng xuống.'},
      {id:'lanh',icon:'🧣',t:'Lạnh lòng, cần ấm áp',tea:'man',why:'Trà mạn đậm và ấm, cầm chén thấy ấm cả hai tay.'},{id:'buon',icon:'🌧',t:'Buồn, cần chút ngọt dịu',tea:'olong',why:'Ô long thơm hoa, ngọt hậu lâu, như một lời an ủi chậm.'},{id:'em',icon:'🍃',t:'Bình thường, muốn nhẹ nhàng',tea:'bach',why:'Bạch trà thanh và dịu, uống chậm để thấy ngày thường cũng đẹp.'}];
    function askMood(){stopAct(true);goView('tu');hAsk('Hôm nay lòng bạn đang thế nào?',MOODS.map(m=>({icon:m.icon,t:m.t,s:'Gợi ý: '+VI_T(m.tea).name,go:()=>chooseTea(m)})))}
    function chooseTea(m){const t=VI_T(m.tea);pickTea={tea:t.id,why:m.why,mood:m.t};teaM.color.set(t.liq);jar.material=new THREE.MeshStandardMaterial({color:jarMesh[t.id].color.clone(),roughness:.35});
      for(const k in jarMesh){jarMesh[k].emissive.set(k===t.id?'#c8962e':'#000000');jarMesh[k].emissiveIntensity=k===t.id?.45:0}later(()=>{for(const k in jarMesh)jarMesh[k].emissive.set('#000000')},4000);
      strike(784,1.4,.025,[[1,1],[2,.25]]);rmHint('🍵 '+t.name+' cho lúc '+m.t.toLowerCase()+' · tới bàn trà pha nhé');render();later(()=>goTea(),1800)}
    function goTea(){stopAct(true);const Wk=st.walk;if(Wk&&Wk.sit){rmHint('🫖 Chạm ấm trà trên bàn để pha từng bước, bắt đầu bằng đun nước');return}const k=seatsH.free?seatsH.free():null;if(k!=null&&seatsH.tap(k))rmHint('🫖 Ngồi bên bàn trà · chạm ấm trà để pha từng bước, bắt đầu bằng đun nước');else rmHint('Bàn trà đã kín chỗ · chờ một chút nhé')}
    // D. Ngắm lá trà nở
    function noJars(id){for(const k in NO.jars){const on=k===id;NO.jars[k].ring.material.opacity=on?.9:0;NO.jars[k].g.position.y=1.24+(on?.04:0)}}
    function startNo(){stopAct(true);goView('no');noJars(null);rmHint('🫙 Chạm một hũ trà trên kệ sau bàn để chọn trà')}
    function noPick(id){if(ACT&&ACT.k==='no'&&(ACT.step==='pour'||ACT.step==='open')){rmHint('🌱 Trà đang nở · chờ một chút rồi chọn hũ khác');return}stopAct(true);const t=VI_T(id);ACT={k:'no',tea:id,step:'ready'};noJars(id);buildLeaves(id);goView('no');strike(988,.8,.015,[[1,1],[2.4,.2]]);rmHint('🫙 '+t.name+' · '+NO_TXT[id][0].toLowerCase()+' · chạm ấm đun để rót nước');render()}
    const NO_TXT={luc:['Búp xoăn duỗi thành lá xanh','Từng búp xoăn nhỏ đang duỗi ra thành chiếc lá xanh non…','Lá xanh lơ lửng giữa ấm, nước ngả vàng chanh.'],olong:['Viên tròn bung ra hai lá','Những viên trà tròn từ từ bung ra…','Mỗi viên nở thành một cành hai lá, nước vàng óng.'],bach:['Búp bạc dựng đứng lơ lửng','Búp bạc nổi trên mặt nước rồi dựng đứng lên…','Búp trà đứng thẳng lơ lửng như những cây kim bạc, nước trong veo.'],
      man:['Lá vụn xoáy rồi chìm','Lá trà vụn xoáy tròn theo dòng nước…','Lá lặng lẽ chìm xuống đáy, nước đỏ nâu ấm áp.'],cuc:['Bông vàng nở trên mặt nước','Những bông cúc khô nổi lên, cánh hé dần…','Ba bông cúc vàng nở xòe trên mặt nước.'],hoa:['Búp tròn nở ra bông hoa','Búp trà khâu tay nằm dưới đáy, lá ngoài tách dần…','Từ giữa búp, một bông hoa đỏ vươn lên, quanh là chùm nhài trắng.']};
    function buildLeaves(id){NO.leaves.clear();NO.dish.clear();const t=VI_T(id),L=[];NO.L=L;NO.liq=new THREE.Color(t.liq);NO.wat.material.color.set('#eef6f4');NO.wat.material.opacity=.3;
      const add=(m,o)=>{NO.leaves.add(m);L.push(Object.assign({m},o));return m};
      if(id==='luc'){for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.03,10,6),leafMat(t.leaf));add(m,{x:Math.cos(i*2.4)*.1*((i%3)/2+.3),z:Math.sin(i*2.4)*.1*((i%3)/2+.3),h:.06+(i%4)*.045,r:i})}}
      else if(id==='olong'){for(let i=0;i<4;i++){const g=new THREE.Group();for(const s of [-1,1]){const lf=new THREE.Mesh(new THREE.SphereGeometry(.035,10,6),leafMat(t.leaf));lf.position.x=s*.03;lf.rotation.z=s*.5;g.add(lf)}const st2=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.05,4),leafMat('#5a5030'));st2.position.y=-.02;g.add(st2);add(g,{x:Math.cos(i*1.6)*.1,z:Math.sin(i*1.6)*.1,r:i})}}
      else if(id==='bach'){for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.009,.004,.1,6),leafMat(t.leaf));add(m,{x:Math.cos(i*1.05)*.11,z:Math.sin(i*1.05)*.11,r:i})}}
      else if(id==='man'){for(let i=0;i<34;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.018,.006,.012),leafMat(i%3?t.leaf:'#5a3a22'));add(m,{a:i*.7,rr:.04+((i*37)%13)/13*.14,h0:.22+((i*19)%7)/7*.1,r:i})}}
      else if(id==='cuc'){for(let i=0;i<3;i++){const g=new THREE.Group();const ctr=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.01,10),leafMat('#c98a1a'));g.add(ctr);const ps=[];for(let k=0;k<14;k++){const p=new THREE.Mesh(new THREE.BoxGeometry(.012,.003,.04),leafMat(k%2?'#f5d256':'#eec23e'));const pv=new THREE.Group();pv.rotation.y=k/14*Math.PI*2;p.position.z=.02;pv.add(p);g.add(pv);ps.push(pv)}add(g,{x:Math.cos(i*2.1)*.09,z:Math.sin(i*2.1)*.09,ps,r:i})}}
      else{const ball=new THREE.Group();const outer=[];for(let k=0;k<8;k++){const pv=new THREE.Group();pv.rotation.y=k/8*Math.PI*2;const lf=new THREE.Mesh(new THREE.SphereGeometry(.05,10,6),leafMat(t.leaf));lf.scale.set(.5,1,.2);lf.position.set(0,.04,.02);pv.add(lf);ball.add(pv);outer.push(pv)}
        const stem=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,1,5),leafMat('#5f7a3a'));stem.position.y=0;ball.add(stem);const fl=new THREE.Group();ball.add(fl);for(let k=0;k<10;k++){const p=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),leafMat(k%2?'#d23a5a':'#e8506e'));const a=k*2.4;p.position.set(Math.cos(a)*.015*(k%3),.01+(k%4)*.008,Math.sin(a)*.015*(k%3));fl.add(p)}
        const jas=[];for(let k=0;k<5;k++){const j=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),leafMat('#fbf8f0'));ball.add(j);jas.push(j)}add(ball,{outer,stem,fl,jas,r:0})}
      // khay nhỏ bày lá khô cạnh ấm
      for(let k=0;k<6;k++){const m=new THREE.Mesh(id==='bach'?new THREE.CylinderGeometry(.007,.003,.06,5):new THREE.SphereGeometry(.014,6,5),leafMat(t.leaf));m.position.set(Math.cos(k*1.1)*.04,.008,Math.sin(k*1.1)*.04);if(id==='bach')m.rotation.z=Math.PI/2;NO.dish.add(m)}
      noPose(0,0)}
    function noPose(u,t){const L=NO.L||[],id=ACT&&ACT.tea||'luc',e=x=>x<0?0:x>1?1:x*x*(3-2*x);
      for(const l of L){const m=l.m,r=l.r||0,v=e(u*1.15-r*.05);
        if(id==='luc'){m.scale.set(.6+v*.5,.5-v*.4,.6+v*1.3);m.position.set(l.x,.015+v*l.h+Math.sin(t*.8+r)*.006*v,l.z);m.rotation.set(v*.5,r+t*.1*v,v*Math.sin(r)*.6)}
        else if(id==='olong'){m.scale.setScalar(.45+v*.9);m.children[0].scale.set(1-v*.3+(1-v)*.0,.6+v*.1,1.6*v+.6);m.children[1].scale.set(1-v*.3,.6+v*.1,1.6*v+.6);m.children[0].rotation.z=-.5-v*.4;m.children[1].rotation.z=.5+v*.4;m.position.set(l.x,.03+v*.04+Math.sin(t*.6+r)*.004*v,l.z);m.rotation.y=r}
        else if(id==='bach'){const s=e((u-.1)*1.6),f=e((u-.45)*1.8);m.rotation.set(0,0,(1-s)*Math.PI/2);m.position.set(l.x,.3-(.05+f*.12)+Math.sin(t*.9+r)*.008,l.z);m.scale.setScalar(1+v*.25)}
        else if(id==='man'){const a=l.a+t*(.32-u*.22)/* 05/12: xoay từ từ */,sink=e(u*1.2-(r%5)*.03);m.position.set(Math.cos(a)*l.rr*(1-sink*.3),l.h0*(1-sink)+.008,Math.sin(a)*l.rr*(1-sink*.3));m.rotation.set(t+r,a,r)}
        else if(id==='cuc'){m.position.set(l.x,.3+Math.sin(t*.7+r)*.004,l.z);m.rotation.y=t*.05+r;for(const pv of l.ps)pv.children[0].rotation.x=-(1-v)*1.2,pv.children[0].position.z=.012+v*.016;m.scale.setScalar(.7+v*.5)}
        else{const o=e(u*1.6),s=e((u-.35)*1.7),j=e((u-.6)*2);m.position.set(0,.04,0);for(const pv of l.outer){pv.children[0].rotation.x=o*1.1;pv.children[0].position.y=.04-o*.01}l.stem.scale.y=.02+s*.2;l.stem.position.y=.01+s*.1;l.fl.position.y=.03+s*.19;l.fl.scale.setScalar(.6+s*.6);l.jas.forEach((q,k)=>{const a=k/5*Math.PI*2;q.position.set(Math.cos(a)*.035*j,.03+s*.1+k%2*.02,Math.sin(a)*.035*j);q.visible=j>.02})}}}
    function noTap(){if(!ACT||ACT.k!=='no'){startNo();return}if(ACT.step!=='ready')return;ACT.step='pour';ACT.t0=performance.now();rmHint('💧 Nước nóng rót vào ấm thủy tinh…');strike(1046,1.6,.02,[[1,1],[2.4,.3]]);render();
      later(()=>{ACT.step='open';ACT.t1=performance.now();NO.stream.visible=false;NO.kt.position.copy(NO.ktHome);rmHint('🌱 '+NO_TXT[ACT.tea][1]);render()},3300);later(()=>{if(ACT&&ACT.k==='no'){ACT.step='done';rmHint('🍵 '+NO_TXT[ACT.tea][2]+' Hít hương trà, nhấp một ngụm nhé');strike(660,2.4,.02,[[1,1],[2,.3]]);render()}},3300+22000)}
    st.tick.push(t=>{if(!ACT||ACT.k!=='no'){return}const now=performance.now();
      if(ACT.step==='pour'){/* 05/12: nhấc ấm lên, nghiêng vòi rót vào ấm thủy tinh rồi đặt lại */const u=ACT.fu!=null?ACT.fu:Math.min(1,(now-ACT.t0)/3200),e=x=>x<0?0:x>1?1:x*x*(3-2*x),up=e(u/.25)*(1-e((u-.85)/.15)),tl=e((u-.22)/.12)*(1-e((u-.75)/.12)),w=e((u-.3)/.5);
        NO.kt.position.set(NO.ktHome.x,NO.ktHome.y+up*.26,NO.ktHome.z+up*.2);NO.kt.rotation.z=-tl*.75;NO.wat.scale.y=.001+w*.29;NO.wat.position.y=NO.wat.scale.y/2;
        const sp=tl>.6;NO.stream.visible=sp;if(sp){NO.kt.updateMatrixWorld(true);const tip=NO.gp.worldToLocal(NO.ks.localToWorld(new THREE.Vector3(0,.085,0))),bot=.865+NO.wat.scale.y;NO.stream.scale.y=Math.max(.01,tip.y-bot);NO.stream.position.set(tip.x,(tip.y+bot)/2,tip.z)}noPose(0,t)}
      else if(ACT.step==='open'||ACT.step==='done'){const u=ACT.step==='done'?1:Math.min(1,(now-ACT.t1)/22000);NO.kt.rotation.z=0;NO.stream.visible=false;NO.wat.scale.y=.29;NO.wat.position.y=.145;NO.wat.material.color.copy(new THREE.Color('#eef6f4').lerp(NO.liq,Math.min(1,u*1.3)));NO.wat.material.opacity=.2+u*.16;noPose(u,t)}});
    // E. Matcha
    const SHAPES=[{id:'tim',icon:'🤍',t:'Trái tim'},{id:'la',icon:'🌿',t:'Chiếc lá'},{id:'sen',icon:'🪷',t:'Bông sen'},{id:'sao',icon:'⭐',t:'Ngôi sao'},{id:'nha',icon:'🏠',t:'Ngôi nhà'},{id:'tuyet',icon:'❄️',t:'Hoa tuyết'}];
    function mcDraw(tc,fa){const a=fa||ACT||{},c=(tc||MC.cv).getContext('2d'),n=a.n||0,w=Math.min(1,(a.whisk||0)/5);c.fillStyle=new THREE.Color('#4f6a24').lerp(new THREE.Color('#8fb04a'),w).getStyle();c.fillRect(0,0,256,256);
      if(w>0){for(let i=0;i<260*w;i++){const x=(i*73)%256,y=(i*151)%256,r=1+(i%3);c.fillStyle='rgba(225,240,190,'+(.15+.25*w)+')';c.beginPath();c.arc(x,y,r,0,7);c.fill()}}
      if(n>=4&&a.shape){const p=Math.min(1,a.milk||0);c.save();c.translate(128,128);c.fillStyle='#fbf6ea';c.strokeStyle='#fbf6ea';
        if(a.shape==='tim'){const s=Math.min(1,p*1.15),hp=()=>{c.beginPath();c.moveTo(0,-38*s);c.bezierCurveTo(-20*s,-92*s,-92*s,-70*s,-80*s,-18*s);c.bezierCurveTo(-70*s,26*s,-22*s,52*s,0,84*s);c.bezierCurveTo(22*s,52*s,70*s,26*s,80*s,-18*s);c.bezierCurveTo(92*s,-70*s,20*s,-92*s,0,-38*s);c.closePath()};hp();c.fill();if(p>.85){c.strokeStyle='rgba(120,150,70,.35)';c.lineWidth=2;c.beginPath();c.moveTo(0,-40);c.lineTo(0,80);c.stroke()}}
        else if(a.shape==='la'){const k=Math.floor(p*8);for(let i=0;i<k;i++){const y=70-i*19,wd=78-i*8;c.beginPath();c.ellipse(0,y,wd,14,0,Math.PI,0,true);c.lineWidth=11;c.stroke()}if(p>.9){c.lineWidth=5;c.beginPath();c.moveTo(0,-90);c.lineTo(0,95);c.stroke()}}
        else if(a.shape==='sao'){const s=Math.min(1,p*1.15);c.beginPath();for(let i=0;i<10;i++){const r=(i%2?40:96)*s,an=-Math.PI/2+i*Math.PI/5;c[i?'lineTo':'moveTo'](Math.cos(an)*r,Math.sin(an)*r+6)}c.closePath();c.fill();if(p>.85){c.strokeStyle='rgba(120,150,70,.35)';c.lineWidth=2;for(let i=0;i<5;i++){const an=-Math.PI/2+i*Math.PI*2/5;c.beginPath();c.moveTo(0,6);c.lineTo(Math.cos(an)*80,Math.sin(an)*80+6);c.stroke()}}}
        else if(a.shape==='nha'){const s=Math.min(1,p*1.15);c.beginPath();c.moveTo(0,-92*s);c.lineTo(92*s,-10*s);c.lineTo(64*s,-10*s);c.lineTo(64*s,84*s);c.lineTo(-64*s,84*s);c.lineTo(-64*s,-10*s);c.lineTo(-92*s,-10*s);c.closePath();c.fill();if(p>.85){c.fillStyle='#86a845';c.fillRect(-16,34,32,50);c.fillRect(-46,6,22,22);c.fillRect(24,6,22,22)}}
        else if(a.shape==='tuyet'){const k=Math.floor(p*6.5);c.lineCap='round';for(let i=0;i<Math.min(6,k);i++){c.save();c.rotate(i*Math.PI/3);c.lineWidth=12;c.beginPath();c.moveTo(0,0);c.lineTo(0,-94);c.stroke();c.lineWidth=9;for(const y of [-46,-72]){c.beginPath();c.moveTo(-22,y-18);c.lineTo(0,y);c.lineTo(22,y-18);c.stroke()}c.restore()}if(p>.9){c.beginPath();c.arc(0,0,13,0,7);c.fill()}}
        else{c.scale(1.4,1.4);c.translate(0,-8);const k=Math.min(3,Math.floor(p*4));for(let L=0;L<k;L++){const s=1-L*.24;for(const [ang,len] of [[-.95,.85],[.95,.85],[-.45,1],[.45,1],[0,1.08]]){c.save();c.translate(0,62-L*8);c.rotate(ang);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(40*s,-55*len*s,0,-95*len*s);c.quadraticCurveTo(-40*s,-55*len*s,0,0);c.fillStyle=L%2?'#f6efe0':'#fbf6ea';c.fill();c.strokeStyle='rgba(110,140,60,.55)';c.lineWidth=2;c.stroke();c.restore()}}if(p>.9){c.fillStyle='#fbf6ea';c.beginPath();c.ellipse(0,74,34,9,0,0,7);c.fill()}}
        c.restore()}
      MC.tx.needsUpdate=true}
    const MC_STEP=['🥄 Chạm bát để rây bột trà','💧 Chạm bát để rót nước ấm','🎋 Chạm bát để đánh trà hình chữ M','🪷 Chạm một trong sáu bát mẫu phía trên (tim, lá, sen, sao, nhà, hoa tuyết) để chọn hình rót sữa','🥛 Chạm ca sữa để rót sữa','🍵 Uống chậm, hoặc chạm bát để cất ly matcha vào Túi An Yên đem tặng','🎒 Ly matcha đã vào Túi An Yên · chạm bát để làm bát khác'];
    function startMc(){stopAct(true);goView('mc');ACT={k:'mc',n:0,whisk:0,milk:0,shape:null};MC.surf.visible=false;MC.mound.visible=false;mcDraw();rmHint(MC_STEP[0]);render()}
    function mcTap(){if(!ACT||ACT.k!=='mc'){startMc();return}const a=ACT;if(a.busy)return;
      if(a.n===0){a.busy=1;MC.sift.visible=true;MC.mound.visible=true;MC.mound.scale.set(.2,.1,.2);strike(1318,.5,.012);later(()=>{MC.sift.visible=false;a.busy=0;a.n=1;rmHint(MC_STEP[1]);render()},1600)}
      else if(a.n===1){a.busy=1;strike(1046,1.2,.02,[[1,1],[2.4,.3]]);later(()=>{MC.mound.visible=false;MC.surf.visible=true;MC.surf.position.y=.07;mcDraw();a.busy=0;a.n=2;rmHint(MC_STEP[2]+' · 0/5');render()},1200)}
      else if(a.n===2){a.busy=1;a.wt=performance.now();strike(1568,.25,.012);later(()=>{a.busy=0;a.whisk++;mcDraw();if(a.whisk>=5){a.n=3;MC.wh.position.copy(MC.whHome);rmHint('Bọt trà đã mịn · '+MC_STEP[3]);render()}else{rmHint(MC_STEP[2]+' · '+a.whisk+'/5');render()}},900)}
      else if(a.n===3)rmHint(MC_STEP[3]);
      else if(a.n===5){mcKeep()}
      else if(a.n===6){startMc()}
      else if(a.n===4){a.busy=1;a.mt=performance.now();strike(880,2.2,.015,[[1,1],[2,.2]]);later(()=>{a.busy=0;a.milk=1;mcDraw();a.n=5;MC.pit.position.copy(MC.pitHome);MC.pit.rotation.z=0;MC.drip.visible=false;rmHint('🍵 Bát matcha '+SHAPES.find(s=>s.id===a.shape).t.toLowerCase()+' đã xong · chọn cách giữ ở thẻ bên dưới');strike(660,2.4,.02,[[1,1],[2,.3]]);render();later(()=>mcKeep(),700)},3400)}}
    /* 05/12 (người dùng dặn): rót sữa xong là hiện ngay thẻ xem trước với năm lựa chọn */
    function mcKeep(){const a=ACT;if(!a||a.k!=='mc'||a.n!==5||a.card)return;a.card=1;const sh=SHAPES.find(s=>s.id===a.shape)||SHAPES[0];
      yenMadeShow({obj:madeObj(MC.B),view:{tilt:.95},bag:{kind:'matcha',label:'Matcha rót sữa hình '+sh.t.toLowerCase(),data:{shape:sh.id,where:'Nhà Vị'}},place:{t:'🏡 Để trên bàn trà Nhà Vị',go:()=>'🍵 Bát matcha nằm lại trên bàn trà Nhà Vị, mời người ghé sau'},redo:()=>{if(st.run)startMc()},
        after:k=>{if(ACT!==a||!st.run)return;a.n=6;if(k==='place')rmHint('🏡 Bát matcha nằm lại trên bàn trà Nhà Vị · chạm bát để làm bát khác');else{MC.surf.visible=false;if(k==='bag'||k==='gift'){strike(784,3,.05,[[1,1],[2,.3]]);rmHint(MC_STEP[6])}else if(k==='drop')rmHint('🍃 Đã buông bỏ bát matcha. Vị trà vẫn còn nơi đầu lưỡi · chạm bát để làm bát khác')}render()}})}
    function mcShape(id){const a=ACT;if(!a||a.k!=='mc'||a.n!==3){rmHint(a&&a.k==='mc'&&a.n<3?'🎋 Đánh bọt trà xong rồi hãy chọn hình rót sữa':'🍵 Bát mẫu hình rót sữa · làm matcha rồi chọn ở bước rót sữa');return}a.shape=id;a.n=4;for(const k in MC.cards)MC.cards[k].ring.material.opacity=k===id?.9:0;strike(1318,.8,.015,[[1,1],[2.4,.2]]);rmHint(MC_STEP[4]);render()}
    st.tick.push(t=>{if(!ACT||ACT.k!=='mc')return;const a=ACT,now=performance.now(),bx=MC.B.position.x,bz=MC.B.position.z;
      if(a.n===2&&a.busy){const u=(now-a.wt)/900;MC.wh.position.set(bx+Math.sin(u*Math.PI*6)*.06,.93,bz+(u-.5)*.1);MC.wh.rotation.z=Math.sin(u*Math.PI*6)*.3}
      if(a.n===4&&a.busy){const u=Math.min(1,(now-a.mt)/3200);MC.pit.position.set(bx+.13,1.05,bz+.02);MC.pit.rotation.z=.9;MC.drip.visible=u<.95;MC.drip.position.set(bx+.06,.99,bz+.02);a.milk=u;mcDraw()}});
    // C. Ướp trà hoa
    const UOP=['🍃 Chạm nong để rải lớp trà thứ nhất','🌸 Chạm nong để rải một lớp hoa','🍃 Chạm nong để rải lớp trà thứ hai','🌸 Chạm nong để rải lớp hoa cuối','🧺 Chạm nong để đậy lại, ủ hương','','🪺 Chạm nong để sàng bỏ xác hoa','🎁 Chạm túi trà để cất vào Túi An Yên'];
    /* 05/12 (người dùng dặn): chọn trà, hoa bằng cách chạm khay trên kệ hai bậc, không hiện bảng chọn */
    const UOPSEL={tea:null,fl:null};
    function uopSync(){for(const k of ['tea','fl'])for(const id in UP.pk[k]){const on=UOPSEL[k]===id,o=UP.pk[k][id];o.r.material.opacity=on?.9:0;o.g.position.y=(k==='tea'?.805:1.16)+(on?.04:0)}}
    function uopNext(){if(!UOPSEL.tea)return '🍃 Chạm một khay trà ở bậc dưới của kệ sát vách';if(!UOPSEL.fl)return '🌸 Chạm một giỏ hoa ở bậc trên của kệ';return ''}
    function uopPick(k,id){if(ACT&&ACT.k==='uop'&&ACT.n>0&&ACT.n<8){rmHint('🪷 Mẻ trà đang ướp dở · '+(UOP[ACT.n]||'chờ trà ngấm hương'));return}if(ACT&&ACT.k!=='uop')stopAct(true);
      UOPSEL[k]=id;uopSync();const t=UOPSEL.tea&&VI_T(UOPSEL.tea),f=UOPSEL.fl&&VI_F(UOPSEL.fl);strike(k==='tea'?988:1318,.8,.015,[[1,1],[2.4,.2]]);
      if(t&&f){ACT={k:'uop',tea:t.id,flower:f.id,n:0};UP.layers.clear();if(UP.bag){UP.g.remove(UP.bag);UP.bag=null}UP.lid.visible=false;goView('uop');rmHint('✨ '+t.name+' ướp hoa '+f.name.toLowerCase()+' · '+UOP[0]);render();return}
      rmHint(k==='tea'?'🍃 Đã chọn '+t.name+' · '+t.note+' · '+uopNext():'🌸 Đã chọn hoa '+f.name.toLowerCase()+' · '+uopNext())}
    function startUop(){stopAct(true);goView('uop');UOPSEL.tea=UOPSEL.fl=null;uopSync();rmHint(uopNext())}
    function uopLayer(kind,lv){const t=VI_T(ACT.tea),f=VI_F(ACT.flower),g=new THREE.Group();g.position.y=lv*.022;UP.layers.add(g);
      if(kind==='tea'){const d=new THREE.Mesh(new THREE.CylinderGeometry(.5-lv*.04,.52-lv*.04,.02,24),leafMat(new THREE.Color(t.leaf).lerp(new THREE.Color('#3a2a1a'),.25)));g.add(d);for(let i=0;i<40;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.03,.008,.012),leafMat(t.leaf));const a=i*2.4,r=.45*Math.sqrt((i+1)/40);m.position.set(Math.cos(a)*r,.012,Math.sin(a)*r);m.rotation.y=a;g.add(m)}}
      else{for(let i=0;i<46;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(f.id==='ngau'?.012:.022,6,4),leafMat(f.c));m.scale.y=.45;const a=i*2.4+lv,r=.46*Math.sqrt((i+1)/46);m.position.set(Math.cos(a)*r,.015,Math.sin(a)*r);g.add(m)}g.userData.fl=1}
      g.scale.setScalar(.2);g.userData.t0=performance.now();return g}
    function uopTap(){if(!ACT||ACT.k!=='uop'){if(UOPSEL.tea||UOPSEL.fl){goView('uop');rmHint(uopNext());return}startUop();return}const a=ACT;if(a.busy)return;
      if(a.n<4){uopLayer(a.n%2?'fl':'tea',a.n);strike(a.n%2?1318:988,.8,.015,[[1,1],[2.4,.2]]);a.n++;rmHint(UOP[a.n]);render()}
      else if(a.n===4){a.n=5;a.busy=1;UP.lid.visible=true;a.t0=performance.now();rmHint('⏳ Trà đang ngấm hương '+VI_F(a.flower).name.toLowerCase()+' · thở chậm cùng nong trà');render();
        later(()=>{a.busy=0;a.n=6;UP.lid.visible=false;rmHint(UOP[6]);render()},9000)}
      else if(a.n===6){a.busy=1;a.st=performance.now();strike(740,1.2,.015);later(()=>{for(const g of UP.layers.children.slice())if(g.userData.fl)UP.layers.remove(g);a.busy=0;a.n=7;
        const b=viTeaBag(a.tea,a.flower);b.scale.setScalar(2.6);b.position.set(.2,.64,.1);b.rotation.y=.6;UP.g.add(b);UP.bag=b;rTap(st,b,()=>uopTap());rmHint('🎁 Túi trà ướp hoa đã xong · chọn cách giữ ở thẻ bên dưới');strike(784,1.6,.02,[[1,1],[2,.25]]);render();later(()=>keepBag(),700)},1800)}
      else if(a.n===7){keepBag()}}
    function keepBag(){const a=ACT;if(!a||a.k!=='uop'||a.n!==7||a.card)return;a.card=1;const t=VI_T(a.tea),f=VI_F(a.flower),nm=t.name.toLowerCase()+' ướp hoa '+f.name.toLowerCase();
      yenMadeShow({obj:madeObj(UP.bag),view:{tilt:.3},bag:{kind:'teabag',label:t.name+' ướp hoa '+f.name.toLowerCase(),data:{tea:t.id,flower:f.id,col:t.bag,where:'Nhà Vị'}},place:{t:'🏡 Đặt lên kệ Nhà Vị',go:()=>'🎁 Túi trà nằm trên kệ góc phải Nhà Vị, lần sau vào vẫn còn'},redo:()=>{if(st.run){stopAct(true);startUop()}},
        after:k=>{if(ACT!==a||!st.run)return;a.n=8;if(UP.bag){UP.g.remove(UP.bag);UP.bag=null}UP.layers.clear();
          if(k==='place'){try{const L=JSON.parse(localStorage.getItem(BAGK)||'[]');L.unshift({tea:t.id,flower:f.id,at:Date.now()});localStorage.setItem(BAGK,JSON.stringify(L.slice(0,9)))}catch(e){}drawShelf();rmHint('🏡 Túi '+nm+' đã nằm trên kệ góc phải')}
          else if(k==='bag'||k==='gift'){strike(988,1.8,.02,[[1,1],[2,.3]]);rmHint('🎒 Túi '+nm+' đã vào Túi An Yên')}else if(k==='drop')rmHint('🍃 Đã buông bỏ túi trà. Hương hoa vẫn còn trên tay');render()}})}
    st.tick.push(t=>{if(!ACT||ACT.k!=='uop')return;const now=performance.now();for(const g of UP.layers.children){const u=Math.min(1,(now-(g.userData.t0||0))/700);g.scale.setScalar(.2+.8*(1-(1-u)*(1-u)))}
      if(ACT.n===5){UP.lid.position.y=.62+Math.sin(t*1.2)*.004}if(ACT.busy&&ACT.n===6){const u=(now-ACT.st)/1800;UP.layers.position.x=Math.sin(u*40)*.02*(1-u)}else UP.layers.position.x=0});
    function goShelf(){stopAct(true);goView('shelf');const n=myBags().length;rmHint(n?'🗄 Kệ túi trà · '+n+' túi bạn đã ướp':'🗄 Kệ túi trà còn trống · ướp một túi ở góc chậu sen nhé')}
    // ---- bảng
    const ITEMS=[['pha','🫖','Pha trà sáu bước','Ngồi bên bàn trà: đun nước, tráng ấm, cho trà, hãm, rót, mời · có Healer thì cùng pha',()=>goTea()],['long','💭','Chọn trà theo lòng mình','Hôm nay lòng bạn thế nào? Nhà gợi một loại trà hợp rồi cùng pha',()=>askMood()],
      ['uop','🪷','Ướp trà hoa','Chọn trà và hoa, rải từng lớp, ủ hương · ra túi trà mang về',()=>startUop()],['no','🌱','Ngắm lá trà nở','Rót nước vào ấm thủy tinh, nhìn lá trà từ từ duỗi ra',()=>startNo()],
      ['mc','🍵','Làm matcha','Rây bột, đánh bọt bằng chổi tre, rót sữa thành hình',()=>startMc()]];
    function actHtml(){const a=ACT;if(!a)return '';let s='';
      if(a.k==='no'){const t=VI_T(a.tea);s='🌱 Ngắm '+t.name.toLowerCase()+' nở · '+(a.step==='ready'?'chạm ấm đun để rót nước':a.step==='pour'?'đang rót nước':a.step==='open'?NO_TXT[a.tea][1]:NO_TXT[a.tea][2])+(a.step==='done'?' <button type="button" data-hx="no">Ngắm loại khác</button>':'')}
      else if(a.k==='mc'){s='🍵 Làm matcha · '+(a.n===2?MC_STEP[2]+' · '+a.whisk+'/5':MC_STEP[Math.min(6,a.n)])+(a.n>=5?' <button type="button" data-hx="mc">Làm bát khác</button>':'')}
      else if(a.k==='uop'){const t=VI_T(a.tea),f=VI_F(a.flower);s='🪷 '+t.name+' ướp hoa '+f.name.toLowerCase()+' · '+(a.n===5?'đang ủ hương':a.n===8?'đã xong <button type="button" data-hx="uop">Ướp túi khác</button>':a.n===7?'túi trà đã xong':UOP[a.n])}
      return '<p class="rm-note">'+s+' · <button type="button" data-hx="stop">Dừng</button></p>'}
    function render(){const pt=pickTea&&VI_T(pickTea.tea);
      rmPanel.innerHTML='<p>Nhà Vị · Ngũ Thiên Trà · mỗi ngụm trà là một lần trở về.</p>'+actHtml()+(pt&&!ACT?'<p class="rm-note">💭 Cho lúc '+esc(pickTea.mood.toLowerCase())+': <b>'+pt.name+'</b> · '+esc(pickTea.why)+'</p>':'')
        +'<div class="rm-acts">'+ITEMS.map(([k,ic,t,s])=>'<button type="button" data-hx="'+k+'"><b>'+ic+' '+t+'</b><small>'+s+'</small></button>').join('')+'</div><div id="teaBox"></div>';
      H.el=rmPanel.querySelector('#teaBox');if(tea)tea.render()}
    rmPanel.innerHTML='<div id="teaBox"></div>';H.el=rmPanel.querySelector('#teaBox');tea=roomTea(sh,seatsH,H);
    rHit(st,-.35,.5,0,.42,.42,.42,()=>tea.tap('pot'));rHit(st,-1.95,.4,-.95,.5,.55,.5,()=>tea.tap('pot'));{const CUPS=cups.concat(seatCups);for(const c of CUPS){const q=c.g.position;rHit(st,q.x,q.y+.08,q.z,.24,.24,.24,()=>tea.tap('cup'))}}
    rmPanel.onclick=e=>{const q=e.target.closest('[data-qt]');if(q){tea.click(q.dataset.qt);return}const b=e.target.closest('[data-hx]');if(!b)return;const k=b.dataset.hx;if(k==='stop'){stopAct();return}if(k==='keep'){keepBag();return}const it=ITEMS.find(x=>x[0]===k);if(it)it[4]()};
    window.__vi={nop:id=>noPick(id),fz:u=>{if(ACT)ACT.fu=u},upk:(k,id)=>uopPick(k,id),sel:()=>({...UOPSEL}),go:k=>{const it=ITEMS.find(x=>x[0]===k);if(it)it[4]()},no:()=>noTap(),mc:()=>mcTap(),shape:id=>mcShape(id),uop:()=>uopTap(),pick:i=>{const b=document.querySelector('.rm-ask [data-rc="'+i+'"]');if(b)b.click()},act:()=>ACT&&{...ACT},skip:ms=>{if(ACT&&ACT.k==='no'&&ACT.t1)ACT.t1-=ms}};
    const chooser=roomChoose(st,'quan_tra_2','Hôm nay, bạn muốn làm gì trong Nhà Vị?',ITEMS.map(([k,icon,t,s,go])=>({icon,t,s,go})),()=>rmHint('Nhà Vị · chạm bàn trà, tủ hũ trà, ấm thủy tinh, bát matcha hay nong trà · bấm ✦ Hoạt động để chọn việc khác'));
    if(!chooser)setTimeout(()=>{if(st.run&&!ACT)rmHint('Nhà Vị · Ngũ Thiên Trà · bấm ✦ Hoạt động để chọn việc')},2600);
    render();
    st.cleanup=()=>{for(const id of T)clearTimeout(id);if(askBox)askBox.remove();sh.off();seatsH.dispose();if(st.cleanupChoose)st.cleanupChoose()}}
  // 3.41: Tư Gia bên trong theo ảnh phối cảnh: sàn gỗ, thảm, bàn trà tròn thấp có ấm 6 chén, 6 bồ đoàn ngồi được (khớp 6 người: chủ nhà + 5 bạn), kệ ô gỗ có đèn,
  // tranh hoa sen, bonsai chậu trắng, đèn lồng giấy treo và đèn đứng, vách shoji, bàn góc có bình hoa trắng và chén trà bốc hơi.
  function roomTuGia(st,venue){let sty='gian_di';try{const v=localStorage.getItem('yen_home_style');if(HOME_STYLES[v])sty=v}catch(e){}
    const sc=st.sc,texs=[],HW=4,HD=3.6,H=3.2;
    const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}));
    const add=(geo,m,x,y,z,ry)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;sc.add(o);return o};
    const B=(w,h,d,m,x,y,z,ry)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry),C=(rt,rb,h,m,x,y,z,n=16)=>add(new THREE.CylinderGeometry(rt,rb,h,n),m,x,y,z);
    const tex=(w,h,draw,rep)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');draw(c,w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}texs.push(t);return t};
    sc.background=new THREE.Color('#2a2018');sc.fog=null;st.hemi.color.set('#ffe8c8');st.hemi.groundColor.set('#5a3a22');st.hemi.intensity=1.15;st.key.color.set('#ffd49a');st.key.intensity=.85;st.key.position.set(3,7,5);
    const floorT=tex(256,256,(c,w,h)=>{c.fillStyle='#b48a5e';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle='rgba(60,35,15,.4)';c.fillRect(0,i*32,w,2);c.fillRect((i*97)%w,i*32,2,32);for(let k=0;k<3;k++){c.fillStyle='rgba(255,235,200,'+(.04+Math.random()*.05)+')';c.fillRect(Math.random()*w,i*32+4+Math.random()*24,40+Math.random()*80,2)}}},[3,3]);
    const floorM=M('#fff',{map:floorT,roughness:.6}),wallM=M('#efe2c6',{roughness:.95}),wood=M('#7a5236'),woodD=M('#4e3422'),paper=M('#f5ecd8',{roughness:.95,emissive:'#ffdca6',emissiveIntensity:.25}),cushM=M('#c9b38a',{roughness:.95}),accM=M('#6e4a33');
    B(HW*2,.1,HD*2,floorM,0,-.05,0);B(HW*2,.1,HD*2,wood,0,H+.05,0);for(let x=-HW+.6;x<HW;x+=1.2)B(.12,.16,HD*2,woodD,x,H-.08,0);
    // vách sau trát kem + khung gỗ, vách hai bên là cửa lùa shoji, mặt trước có cửa gỗ hai cánh mở ra hiên
    B(HW*2,H,.1,wallM,0,H/2,-HD);for(const x of [-HW+.05,-1.2,1.2,HW-.05])B(.14,H,.14,wood,x,H/2,-HD+.08);B(HW*2,.14,.14,wood,0,2.35,-HD+.08);
    const shoji=(len,place)=>{const g=new THREE.Group();const p=new THREE.Mesh(new THREE.BoxGeometry(len,H,.05),paper);p.position.y=H/2;g.add(p);for(let x=-len/2;x<=len/2+.01;x+=.6){const b=new THREE.Mesh(new THREE.BoxGeometry(.05,H,.08),woodD);b.position.set(x,H/2,.02);g.add(b)}for(let y=.4;y<H;y+=.5){const b=new THREE.Mesh(new THREE.BoxGeometry(len,.04,.07),woodD);b.position.set(0,y,.02);g.add(b)}place(g);sc.add(g)};
    shoji(HD*2,g=>{g.position.set(-HW,0,0);g.rotation.y=Math.PI/2});shoji(HD*2,g=>{g.position.set(HW,0,0);g.rotation.y=-Math.PI/2});
    /* mặt trước để mở (nhìn từ cửa vào), chỉ còn ngưỡng cửa gỗ */B(HW*2,.06,.14,woodD,0,.03,HD-.05);for(const s of [-1,1])B(.14,H,.14,wood,s*(HW-.05),H/2,HD-.08);
    // thảm, bàn trà tròn thấp, ấm và 6 chén, 6 bồ đoàn xếp đều quanh bàn (hai bồ đoàn phía trước để lối nhìn từ cửa vào)
    const TX=0,TZ=.35;add(new THREE.CircleGeometry(2.2,40),M('#d8c3a0',{roughness:1}),TX,.006,TZ).rotation.x=-Math.PI/2;add(new THREE.RingGeometry(1.95,2.05,40),M('#a98a5e',{roughness:1}),TX,.008,TZ).rotation.x=-Math.PI/2;
    C(.78,.78,.07,accM,TX,.36,TZ,28);C(.62,.66,.04,woodD,TX,.31,TZ,24);for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;B(.08,.3,.08,woodD,TX+Math.cos(a)*.5,.15,TZ+Math.sin(a)*.5)}
    /* 27/11: ấm là một nhóm để nghiêng khi rót; 6 chén, chén thứ k ở trước bồ đoàn thứ k (buổi hẹn: Chủ nhà pha trà, rót vào chén trước mặt từng người) */
    const pot=new THREE.Group();pot.position.set(TX,.4,TZ);sc.add(pot);{const potM=M('#6a4a34'),b=new THREE.Mesh(new THREE.SphereGeometry(.12,14,10),potM);b.scale.y=.8;b.position.y=.08;pot.add(b);const l=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.04,8),potM);l.position.y=.17;pot.add(l);const s=new THREE.Mesh(new THREE.CylinderGeometry(.015,.025,.14,6),potM);s.position.set(.13,.1,0);s.rotation.z=-1;pot.add(s)}
    const cupM=M('#efe8d8'),teaM=new THREE.MeshStandardMaterial({color:'#a87a2a',roughness:.2}),cups=[];for(let k=0;k<6;k++){const a=k/6*Math.PI*2+Math.PI/6,g=new THREE.Group();g.position.set(TX+Math.sin(a)*.45,.39,TZ+Math.cos(a)*.45);sc.add(g);const c=new THREE.Mesh(new THREE.CylinderGeometry(.045,.035,.06,10),cupM);c.position.y=.03;g.add(c);const te=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.008,10),teaM);te.position.y=.058;te.visible=false;g.add(te);cups.push({g,t:te,lift:0})}
    const seatHit=new THREE.BoxGeometry(.6,.6,.6),seatM=new THREE.MeshBasicMaterial({visible:false}),SEATS=[];
    for(let k=0;k<6;k++){const a=k/6*Math.PI*2+Math.PI/6,x=TX+Math.sin(a)*1.3,z=TZ+Math.cos(a)*1.3;const c=C(.32,.34,.16,cushM,x,.08,z,18);C(.25,.25,.01,M('#b59c72'),x,.165,z,18);
      const h=add(seatHit,seatM,x,.3,z);SEATS.push({x,z,a:Math.atan2(TX-x,TZ-z),y:.2,ax:x+Math.sin(a)*.7,az:z+Math.cos(a)*.7});
      rTap(st,h,()=>{if(seatsH.tap(k))rmHint('🫖 Ngồi bên bàn trà · chạm ấm trà để pha từng bước · bấm Đứng lên để rời chỗ')})}
    // kệ ô gỗ có đèn (Kệ Lưu Hương 3 × 3) bên trái vách sau
    {const sx=-2.55,sz=-HD+.3,w=1.7,h=1.8;B(w,.06,.4,woodD,sx,.05,sz);for(let i=0;i<4;i++){B(w,.05,.4,accM,sx,.1+i*.58,sz);B(.05,1.79,.4,accM,sx-w/2+i*w/3,1,sz)}B(w,1.8,.03,woodD,sx,1,sz-.19);
      for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=sx-w/3+c*w/3,y=.13+r*.58;add(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({color:'#ffd99a',transparent:true,opacity:.35}),x,y+.27,sz-.17);
        const k=(r*3+c)%4;if(k===0)C(.07,.09,.22,M('#e9e2d2'),x,y+.11,sz);else if(k===1){const b=add(new THREE.SphereGeometry(.1,10,8),M('#8fa68a'),x,y+.08,sz);b.scale.y=.7}else if(k===2)B(.28,.06,.2,M('#b59c72'),x,y+.03,sz);else C(.05,.05,.16,M('#c98a5a'),x,y+.08,sz,8)}
      const gl=new THREE.PointLight('#ffcf8a',.6,3,1.8);gl.position.set(sx,1.2,sz+.5);sc.add(gl)}
    // tranh hoa sen treo giữa vách sau
    {const t=tex(256,384,(c,w,h)=>{c.fillStyle='#f3ead6';c.fillRect(0,0,w,h);c.strokeStyle='#5f7a4a';c.lineWidth=3;c.beginPath();c.moveTo(128,330);c.quadraticCurveTo(120,250,128,190);c.stroke();c.fillStyle='rgba(95,140,80,.75)';c.beginPath();c.ellipse(86,300,52,16,-.25,0,Math.PI*2);c.fill();
      const pet=(a,l,wd,col)=>{c.save();c.translate(128,190);c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(wd,-l*.55,0,-l);c.quadraticCurveTo(-wd,-l*.55,0,0);c.fill();c.restore()};for(const [a,l] of [[-1,55],[1,55],[-.5,70],[.5,70]])pet(a,l,22,'#f1b6c6');pet(0,80,24,'#f7cdd8');c.fillStyle='#8a6a48';c.fillRect(0,0,w,10);c.fillRect(0,h-10,w,10)});
      add(new THREE.PlaneGeometry(.9,1.35),M('#fff',{map:t,roughness:1}),0,1.75,-HD+.07);B(1,.04,.04,woodD,0,2.45,-HD+.08);B(1,.04,.04,woodD,0,1.05,-HD+.08)}
    // bonsai chậu trắng trên kệ thấp, bàn góc có bình hoa trắng và chén trà bốc hơi
    {B(1.1,.4,.5,woodD,1.0,.2,-HD+.35);C(.2,.16,.18,M('#f4f1ea'),1.0,.49,-HD+.35,14);const tr=C(.03,.05,.4,M('#5a3d26'),1.0,.75,-HD+.35,6);tr.rotation.z=.3;for(const [dx,dy,r] of [[-.12,.98,.2],[.1,.92,.16],[0,1.08,.14]]){const f=add(new THREE.IcosahedronGeometry(r,1),M('#4f7a3e'),1.0+dx,dy,-HD+.35);f.scale.y=.55}}
    const CX=HW-.6,CZ=-HD+.6;B(.9,.06,.9,accM,CX,.62,CZ);for(const a of [-1,1])for(const b of [-1,1])B(.06,.6,.06,woodD,CX+a*.38,.3,CZ+b*.38);
    {const v=add(new THREE.LatheGeometry([[0,0],[.08,.01],[.11,.12],[.06,.24],[.07,.27]].map(([a,b])=>new THREE.Vector2(a,b)),14),M('#f6f3ec'),CX-.15,.65,CZ-.1);for(let k=0;k<7;k++){const s=add(new THREE.CylinderGeometry(.005,.005,.3,4),M('#4f7a3a'),CX-.15+Math.cos(k)*.04,1.02,CZ-.1+Math.sin(k)*.04);s.rotation.z=Math.cos(k)*.25;add(new THREE.SphereGeometry(.04,6,5),M('#fbf8f0'),CX-.15+Math.cos(k)*.1,1.17+(k%3)*.03,CZ-.1+Math.sin(k)*.1)}}
    C(.05,.04,.06,M('#efe8d8'),CX+.2,.68,CZ+.15,10);const steam=[];const smM=new THREE.MeshBasicMaterial({color:'#f3eee4',transparent:true,opacity:.2,depthWrite:false});for(let k=0;k<6;k++){const p=add(new THREE.SphereGeometry(.03,6,4),smM.clone(),CX+.2,.75,CZ+.15);p.userData.k=k;steam.push(p)}
    st.tick.push(t=>{for(const p of steam){const u=(t*.35+p.userData.k/6)%1;p.position.set(CX+.2+Math.sin(t*2+p.userData.k)*.02,.74+u*.45,CZ+.15);p.scale.setScalar(1+u*2.2);p.material.opacity=.22*(1-u)}});
    // đèn lồng giấy treo trên bàn trà, đèn đứng ở góc trước trái
    {const l=add(new THREE.SphereGeometry(.26,16,12),M('#f6e6c4',{emissive:'#ffcc80',emissiveIntensity:.95}),TX,H-.62,TZ+.5);l.scale.y=1.2;B(.02,.3,.02,woodD,TX,H-.18,TZ+.5);const pl=new THREE.PointLight('#ffd49a',1.2,7,1.5);pl.position.set(TX,H-1.1,TZ);sc.add(pl)}
    {const lx=-HW+.5,lz=HD-1.1;B(.34,.06,.34,woodD,lx,.03,lz);for(const a of [-1,1])for(const b of [-1,1])B(.03,1.1,.03,woodD,lx+a*.14,.58,lz+b*.14);B(.26,.6,.26,M('#f6e6c4',{emissive:'#ffcc80',emissiveIntensity:.9}),lx,.9,lz);B(.36,.04,.36,woodD,lx,1.22,lz)}
    st.blocks=[[TX-.85,TZ-.85,TX+.85,TZ+.85],[-3.45,-HD,-1.65,-HD+.55],[.4,-HD,1.6,-HD+.65],[CX-.5,-HD,HW,CZ+.5],[-HW,HD-1.35,-HW+.75,HD-.85]];
    function apply(k){sty=k;try{localStorage.setItem('yen_home_style',k)}catch(e){}const S=HOME_STYLES[k];wallM.color.set(k==='gian_di'?'#efe2c6':S.wall);floorM.color.set(new THREE.Color(S.floor).lerp(new THREE.Color('#ffffff'),.55));accM.color.set(S.acc);cushM.color.set(k==='sang_chanh'?'#c8a96a':k==='hanh_phuc'?'#f3c3cf':'#c9b38a');render()}
    function render(){rmPanel.innerHTML='<div id="teaBox"></div><p>🏡 <b>Tư Gia Rừng Yên</b> · chạm bồ đoàn để ngồi bên bàn trà; trong buổi hẹn, Chủ nhà chạm ấm trà để pha trà mời mọi người.</p><p class="rm-note">Phong cách nhà:</p><div class="rm-row">'+Object.entries(HOME_STYLES).map(([k,v])=>'<button type="button" data-hs="'+k+'"'+(k===sty?' class="sel"':'')+'>'+v.label+'</button>').join('')+'</div>'+
      '<p class="rm-note">Bàn trà 6 bồ đoàn · Kệ Lưu Hương 9 ô · Góc Gieo Hạt ở cạnh nhà.</p>';TH.el=rmPanel.querySelector('#teaBox');if(tea)tea.render()}
    // 27/11: buổi hẹn Tư Gia (Chủ nhà + tối đa 5 bạn): thấy nhau đi lại, đứng ngồi tự do, trò chuyện qua khung chat; Chủ nhà pha trà và mời trà như Healer ở Nhà Vị.
    let boiling=false,pour=0;const steamP=[];{const m=new THREE.MeshBasicMaterial({color:'#efe9dc',transparent:true,opacity:.2,depthWrite:false});for(let k=0;k<6;k++){const s=add(new THREE.SphereGeometry(.035,6,4),m.clone(),TX,.6,TZ);s.userData.k=k;s.visible=false;steamP.push(s)}}
    st.tick.push(t=>{for(const s of steamP){const u=(t*.4+s.userData.k/6)%1;s.visible=boiling;s.position.set(TX+Math.sin(t+s.userData.k)*.03*u,.6+u*.45,TZ);s.scale.setScalar(1+u*2);s.material.opacity=.2*(1-u)}
      if(pour>0){pour=Math.max(0,pour-.01);pot.rotation.z=-Math.sin(Math.min(1,pour*2)*Math.PI/2)*.6}const now=performance.now();for(const c of cups){const u=c.lift?(now-c.lift)/2200:1;c.g.position.y=.39+(u<1?Math.sin(u*Math.PI)*.22:0)}});
    const TH={el:null,guestWait:true,soloHidden:true,watchText:'mọi người cùng xem',leadHint:'🏡 Bạn là Chủ nhà · pha trà, mời trà, mỗi bước mọi người cùng thấy',guestHint:w=>'🏡 Đã tới Tư Gia của '+w+' · tự nhiên đi lại, ngồi bên bàn trà và trò chuyện',
      anim(i){if(i===0){boiling=true;strike(523,2,.03,[[1,1]]);setTimeout(()=>{boiling=false},2600)}else if(i===1||i===3||i===4)pour=1;else strike(700,1,.015,[[1,1]])},
      fill(list){(list||[0,1,2,3,4,5]).forEach((k,i)=>setTimeout(()=>{if(!st.run||!cups[k])return;cups[k].t.visible=true;strike(880,1.2,.02,[[1,1]])},300+i*350))},
      jump(s,list){if(s>=5)for(const k of list)if(cups[k])cups[k].t.visible=true},
      reset(){boiling=false;for(const c of cups){c.t.visible=false;c.lift=0}},
      lift(k){const c=cups[k];if(c&&c.t.visible){c.lift=performance.now();strike(660,1.4,.015,[[1,1],[2,.2]])}}};
    let tea=null;const sh=roomShare(venue||'tu_gia_me',{change:(S,was)=>{seatsH.refresh();tea.onChange(was)},people:(S,grew)=>{seatsH.onPeople(grew);tea.onPeople(grew)},msg:(m,name)=>{if(!seatsH.onMsg(m))tea.onMsg(m,name)}});
    const seatsH=roomSeats(st,sh,SEATS,{walkers:true,hint:rmHint});tea=roomTea(sh,seatsH,TH);
    /* 28/11: chạm ấm trà để pha từng bước, chạm chén để nâng chén */rHit(st,TX,.5,TZ,.4,.4,.4,()=>tea.tap('pot'));{const CUPS=cups;for(const c of CUPS){const q=c.g.position;rHit(st,q.x,q.y+.08,q.z,.24,.24,.24,()=>tea.tap('cup'))}}
    rmPanel.onclick=e=>{const q=e.target.closest('[data-qt]');if(q){tea.click(q.dataset.qt);return}const b=e.target.closest('[data-hs]');if(!b)return;if(b.dataset.hs==='sit'){const k=seatsH.free();if(k!=null&&seatsH.tap(k))rmHint('🫖 Ngồi bên bàn trà · chạm ấm trà để pha từng bước · bấm Đứng lên để rời chỗ');else rmHint('Bàn trà đã kín chỗ');return}apply(b.dataset.hs)};apply(sty);
    rmHint('🏡 Tư Gia · chạm sàn để đi, chạm bồ đoàn để ngồi bên bàn trà · 🚪 Ra cửa để ra hiên');
    st.acts={items:[{icon:'🍵',t:'Ngồi bên bàn trà',s:'Một bồ đoàn quanh bàn trà tròn',go:()=>{const k=seatsH.free();if(k!=null&&seatsH.tap(k))rmHint('🫖 Ngồi bên bàn trà · chạm ấm trà để pha từng bước · bấm Đứng lên để rời chỗ');else if(k==null)rmHint('Bàn trà đã kín chỗ')}},{icon:'🫖',t:'Pha trà, mời trà',s:'Trong buổi hẹn, Chủ nhà chạm ấm để pha, khách chạm chén để nâng chén',go:()=>tea.tap('pot')}]};
    st.cleanup=()=>{for(const t of texs)t.dispose();sh.off();seatsH.dispose()}}
  function roomTinhThat(st){rmHint('🪡 Chạm một chậu thuốc nhuộm ngay dưới tấm vải để chọn màu, rồi chạm khung may để khâu từng mảnh · đổi chậu giữa chừng để mỗi ô một màu');st.target.set(0,1.2,0);st.dist=3.6;st.pitch=.08;
    /* 12/12 (người dùng dặn): khâu đủ mảnh thì hiện nút "✓ May xong" phía dưới; bấm thì hiện các bước tiếp theo của nghi thức dâng y (gấp y, nhiễu Phật ba vòng, đặt y dưới chân tượng và lạy ba lạy, ngồi niệm, đội y về kho) cùng nút Gấp y, đội lên đầu.
       Tấm y là để dâng Phật: không vào Túi An Yên, không có bảng Tặng / Bỏ túi / Buông bỏ. */
    const ktDone=document.createElement('button');ktDone.type='button';ktDone.className='kt-done';ktDone.textContent='✓ May xong';ktDone.hidden=true;
    const ktNext=document.createElement('div');ktNext.className='kt-next';ktNext.hidden=true;ktNext.setAttribute('role','dialog');ktNext.setAttribute('aria-label','Các bước tiếp theo của nghi thức dâng y');
    {const stg=roomBox.querySelector('.rm-stage');stg.append(ktDone,ktNext);for(const el of [ktDone,ktNext])el.addEventListener('pointerdown',e=>e.stopPropagation())}
    const ktEsc=t=>String(t||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function ktNextFill(){ktNext.innerHTML='<b class="kn-t">🙏 Tấm y đã may xong</b><p class="kn-note">Các bước tiếp theo của nghi thức dâng y:</p>'
      +'<ol class="og-steps"><li class="on"><b>1</b> Gấp y, đặt lên khay và đội lên đầu</li><li><b>2</b> Đội y lên đồi, nhiễu Phật ba vòng</li><li><b>3</b> Đặt y dưới chân tượng, lạy ba lạy</li><li><b>4</b> Ngồi niệm năm phút, hồi hướng</li><li><b>5</b> Đội y về kho trong Nhà May Y</li></ol>'
      +'<p class="kn-note">Lời hồi hướng (không bắt buộc):</p><div class="kn-wish">'+KAT_WISHES.map(w=>'<button type="button" data-knw="'+ktEsc(w)+'"'+(kat.wish===w?' class="sel"':'')+'>'+ktEsc(w)+'</button>').join('')+'</div>'
      +'<div class="kn-row"><button type="button" data-kn="back">🪡 Xem lại tấm y</button><button type="button" class="kn-gold" data-kn="fold">🙏 Gấp y, đội lên đầu</button></div>'}
    ktDone.onclick=()=>{ktNextFill();ktNext.hidden=false;ktDone.hidden=true;if(typeof setRoomUi==='function')setRoomUi(false)};
    ktNext.onclick=e=>{const w=e.target.closest('[data-knw]'),k=e.target.closest('[data-kn]')?.dataset.kn;if(w){kat.wish=kat.wish===w.dataset.knw?'':w.dataset.knw;ktNextFill();render();return}
      if(k==='back'){ktNext.hidden=true;render();rmHint('🪡 Chạm mảnh đã khâu để đổi màu · xong thì bấm ✓ May xong');return}if(k==='fold')foldY()};
    {const oc=st.cleanup;st.cleanup=()=>{ktDone.remove();ktNext.remove();if(oc)oc()}}
    const fr=new THREE.Group();fr.position.set(0,0,-.6);st.sc.add(fr);const wood=mat('#5b3d2a');for(const x of [-1.5,1.5]){const l=new THREE.Mesh(new THREE.BoxGeometry(.1,2.3,.1),wood);l.position.set(x,1.15,0);fr.add(l)}for(const y of [.45,2.05]){const b=new THREE.Mesh(new THREE.BoxGeometry(3.1,.09,.09),wood);b.position.set(0,y,0);fr.add(b)}
    // Kho y: the robes hang open on the back wall above the sewing frame (five over four), each showing its patchwork as it was sewn
    const shelf=new THREE.Group();shelf.position.set(0,0,-3.38);st.sc.add(shelf);for(const y of [3.05,2.25]){const rod=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,7.4,8),mat('#4e3a2a'));rod.rotation.z=Math.PI/2;rod.position.set(0,y,.06);shelf.add(rod)}
    const drawKho=()=>{while(shelf.children.length>3){const o=shelf.children[3];shelf.remove(o);o.traverse(q=>{if(q.geometry)q.geometry.dispose();if(q.material)q.material.dispose()})}katRows.filter(r=>katAge(r)>KAT_CHANT_SEC||katInKho(r)).slice(0,9).forEach((r,i)=>{const top=i<5,c=robeCloth(r,1.3,.62);c.position.set(top?-2.9+i*1.45:-2.175+(i-5)*1.45,top?3.05-.37:2.25-.37,.08);shelf.add(c)})};drawKho();
    // dye tub: the strip of cloth dips into the dye of the chosen colour
    /* 05/12 (người dùng dặn): kệ thấp bên trái bày bốn chậu thuốc nhuộm (nghệ, lõi mít, củ nâu, đất son); chạm một chậu để chọn màu thay cho bảng. Dải vải thử nhúng vào đúng chậu đang chọn. */
    /* 05/12 (người dùng dặn lần hai): bốn chậu màu nhuộm đặt ngay dưới tấm vải trên khung may, xếp một hàng ngang trước chân khung *//* hai chậu mỗi bên, chừa khoảng giữa để người ngồi may không che chậu */const BZ=-.22,bX=i=>[-1.12,-.66,.66,1.12][i],tub=new THREE.Group();tub.position.set(bX(0),0,BZ);st.sc.add(tub);const dye=new THREE.Mesh(new THREE.CircleGeometry(.01,6),new THREE.MeshBasicMaterial({visible:false}));tub.add(dye);
    const basinRing=[];{for(const cx of [-.89,.89]){const bench=new THREE.Mesh(new THREE.BoxGeometry(.98,.14,.52),mat('#5b3d2a'));bench.position.set(cx,.07,BZ);st.sc.add(bench);const top=new THREE.Mesh(new THREE.BoxGeometry(1.04,.03,.58),mat('#7a5232'));top.position.set(cx,.155,BZ);st.sc.add(top)}
      KAT_COLORS.forEach(([n,c],i)=>{const x=bX(i),b=new THREE.Mesh(new THREE.CylinderGeometry(.21,.17,.2,18,1,true),new THREE.MeshStandardMaterial({color:'#6b4a32',roughness:.9,side:THREE.DoubleSide}));b.position.set(x,.27,BZ);st.sc.add(b);const bt=new THREE.Mesh(new THREE.CircleGeometry(.17,16),mat('#4e3422'));bt.rotation.x=-Math.PI/2;bt.position.set(x,.175,BZ);st.sc.add(bt);
        const lq=new THREE.Mesh(new THREE.CircleGeometry(.195,20),new THREE.MeshStandardMaterial({color:c,roughness:.3}));lq.rotation.x=-Math.PI/2;lq.position.set(x,.33,BZ);st.sc.add(lq);
        const r=new THREE.Mesh(new THREE.TorusGeometry(.235,.02,8,26),new THREE.MeshBasicMaterial({color:'#ffd27a'}));r.rotation.x=Math.PI/2;r.position.set(x,.375,BZ);st.sc.add(r);basinRing.push(r);
        rHit(st,x,.3,BZ,.42,.4,.56,()=>pickDye(i))})}
    const basinSync=()=>{const k=curIdx();basinRing.forEach((r,i)=>r.visible=i===k);tub.position.x=bX(k)};
    function pickDye(i){if(kv.on){kvSet(false);return}const [n,c]=KAT_COLORS[i];kat.color=c;tintUnsewn();dipTo(c);basinSync();render();rmHint('🟧 Màu '+n.toLowerCase()+' từ '+KAT_DYES[i]+' · '+(sewn>=pieces.length?'chạm mảnh đã khâu để đổi màu':'chạm khung may, mảnh khâu tiếp theo mang màu này · đổi chậu giữa chừng để mỗi ô một màu'))}
    const strip=new THREE.Mesh(new THREE.PlaneGeometry(.22,.55),new THREE.MeshStandardMaterial({color:'#efe4cf',roughness:.95,side:THREE.DoubleSide}));strip.position.set(0,1.05,0);strip.visible=false;tub.add(strip);
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.5,6),wood);bar.rotation.z=Math.PI/2;bar.position.y=1.34;bar.visible=false;tub.add(bar);
    /* 3.41: bày biện Nhà May Y theo ảnh: kệ gỗ xếp vải vàng, kem, nâu và giỏ mây, ma-nơ-canh mặc y, tranh hoa sen, cây chậu, thảm cói, đèn lồng giấy treo,
       bồ đoàn trước khung may, khay nhỏ có gối cắm kim, cuộn chỉ, kéo và chồng vải gấp với hoa sen */
    {const sc=st.sc,A=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);sc.add(o);return o},wd=mat('#7a5232'),wdD=mat('#4e3422');
      const rug=A(new THREE.PlaneGeometry(4.2,2.6),mat('#d9c39a'),0,.006,.1);rug.rotation.x=-Math.PI/2;A(new THREE.CylinderGeometry(.32,.34,.16,18),mat('#ece2cc'),0,.08,.75);
      const SX=-3.7;A(new THREE.BoxGeometry(.45,2.1,1.9),wdD,SX-.05,1.05,-1.4);const cloth=['#d99a2b','#efe3c8','#8a5a2a','#e8b84a','#f3ecd9','#a8673e'];
      for(let r=0;r<4;r++){A(new THREE.BoxGeometry(.5,.04,1.9),wd,SX+.05,.3+r*.5,-1.4);for(let k=0;k<3;k++){const z=-2.05+k*.62;if(r===0){A(new THREE.BoxGeometry(.38,.26,.5),mat('#c8a46a'),SX+.08,.45,z)}else for(let j=0;j<3;j++)A(new THREE.BoxGeometry(.36,.07,.48),mat(cloth[(r*3+k+j)%6]),SX+.08,.36+r*.5+j*.075,z)}}
      const MX=2.9,MZ=-1.6;A(new THREE.CylinderGeometry(.18,.22,.06,12),wdD,MX,.03,MZ);A(new THREE.CylinderGeometry(.025,.025,.6,6),wdD,MX,.33,MZ);A(new THREE.ConeGeometry(.42,1.25,12,1,true),mat('#d99a2b'),MX,1.1,MZ);A(new THREE.SphereGeometry(.2,10,8),mat('#e8b84a'),MX,1.72,MZ).scale.set(1.3,.7,.9);A(new THREE.SphereGeometry(.07,8,6),mat('#efe3c8'),MX,1.92,MZ);
      {const cv=document.createElement('canvas');cv.width=128;cv.height=256;const c=cv.getContext('2d');c.fillStyle='#f3ead6';c.fillRect(0,0,128,256);c.strokeStyle='#b08a4e';c.lineWidth=3;c.save();c.translate(64,150);for(const [a,l] of [[-1,30],[1,30],[-.5,40],[.5,40],[0,46]]){c.save();c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(13,-l*.55,0,-l);c.quadraticCurveTo(-13,-l*.55,0,0);c.stroke();c.restore()}c.restore();
        const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const p=A(new THREE.PlaneGeometry(.7,1.4),new THREE.MeshStandardMaterial({map:t,roughness:1}),3.93,1.8,.4);p.rotation.y=-Math.PI/2;A(new THREE.BoxGeometry(.04,.04,.8),wdD,3.92,2.52,.4)}
      A(new THREE.CylinderGeometry(.2,.16,.34,12),mat('#f4f1ea'),3.4,.17,-2.9);for(let k=0;k<6;k++){const l=A(new THREE.IcosahedronGeometry(.17,0),mat(k%2?'#5f8a3a':'#4f7a2e'),3.4+Math.cos(k)*.14,.55+(k%3)*.13,-2.9+Math.sin(k)*.14);l.scale.y=.7}
      const TX=2.7,TZ=1.3;A(new THREE.BoxGeometry(1,.06,.6),wd,TX,.55,TZ);for(const a of [-1,1])for(const b of [-1,1])A(new THREE.BoxGeometry(.06,.53,.06),wdD,TX+a*.42,.27,TZ+b*.24);
      const pin=A(new THREE.SphereGeometry(.09,10,8),mat('#e8dcc2'),TX-.3,.62,TZ);pin.scale.y=.6;for(let k=0;k<5;k++)A(new THREE.CylinderGeometry(.004,.004,.12,4),mat('#c9a46a'),TX-.3+Math.cos(k*1.3)*.04,.68,TZ+Math.sin(k*1.3)*.04);
      ['#6b4a32','#e8b84a','#f3ecd9'].forEach((c,k)=>A(new THREE.CylinderGeometry(.035,.035,.1,10),mat(c),TX-.05+k*.1,.63,TZ-.1));A(new THREE.BoxGeometry(.18,.01,.06),mat('#9a9a9a'),TX+.05,.585,TZ+.15);
      ['#8a5a2a','#d99a2b','#efe3c8'].forEach((c,k)=>A(new THREE.BoxGeometry(.4,.06,.3),mat(c),TX+.3,.61+k*.06,TZ+.05));for(let k=0;k<6;k++){const p=A(new THREE.SphereGeometry(.035,6,5),mat('#f2b8c8'),TX+.3+Math.cos(k)*.04,.81,TZ+.05+Math.sin(k)*.04);p.scale.y=1.5}
      const lan=A(new THREE.SphereGeometry(.3,14,10),mat('#f6e6c4'),0,2.75,.2);lan.material.emissive=new THREE.Color('#ffcc80');lan.material.emissiveIntensity=.9;lan.scale.y=1.15;/* 05/12: người dùng hỏi quả cầu kem lơ lửng là gì: đó là đèn lồng giấy. Thêm dây treo, hai vành gỗ và tua để nhìn ra cái đèn */A(new THREE.CylinderGeometry(.008,.008,1.2,5),wdD,0,3.68,.2);A(new THREE.CylinderGeometry(.11,.13,.06,14),wdD,0,3.08,.2);A(new THREE.CylinderGeometry(.13,.11,.06,14),wdD,0,2.42,.2);A(new THREE.CylinderGeometry(.012,.03,.22,6),mat('#b3261e'),0,2.28,.2);const pl=new THREE.PointLight('#ffd49a',1,7,1.6);pl.position.set(0,2.4,.4);sc.add(pl);
      st.blocks=(st.blocks||[]).concat([[-1.6,-.75,1.6,-.45],[-1.45,-.5,-.35,.1],[.35,-.5,1.45,.1],[SX-.3,-2.4,SX+.4,-.4],[MX-.35,MZ-.35,MX+.35,MZ+.35],[3.1,-3.2,3.8,-2.6],[TX-.55,TZ-.35,TX+.55,TZ+.35]])}
    const kv={on:false,t0:0,from:null};/* camera: sewing frame, or up to the robe store on the back wall */
    st.tick.push(()=>{if(!kv.from)return;const u=Math.min(1,(performance.now()-kv.t0)/900),q=u*u*(3-2*u),to=kv.on?[2.3,-3.3,4.3,.02]:[1.2,0,3.6,.08];st.target.y=kv.from[0]+(to[0]-kv.from[0])*q;st.target.z=kv.from[1]+(to[1]-kv.from[1])*q;st.dist=kv.from[2]+(to[2]-kv.from[2])*q;st.pitch=kv.from[3]+(to[3]-kv.from[3])*q;if(u>=1)kv.from=null});
    const kvSet=on=>{kv.on=on;kv.t0=performance.now();kv.from=[st.target.y,st.target.z,st.dist,st.pitch];render()};
    let dip=null;const dipTo=c=>{dye.material.color.set(c);dip={t0:performance.now(),from:strip.material.color.clone(),to:new THREE.Color(c)};strike(240,1.2,.03,[[1,1]])};
    const cloth=new THREE.Group();cloth.position.set(0,1.25,-.55);st.sc.add(cloth);let pieces=[],sewn=0;const stitches=[];
    function layout(){const oldP=new Set(pieces);st.picks=st.picks.filter(x=>!oldP.has(x.obj));cloth.clear();pieces=[];sewn=0;stitches.length=0;const cols=kat.dieu,W=2.7,H=1.45,gap=.045,cw=(W-gap*(cols+1))/cols,c=new THREE.Color(kat.color),dark=new THREE.Color('#4a2e1e');
      const back=new THREE.Mesh(new THREE.PlaneGeometry(W+.08,H+.08),new THREE.MeshStandardMaterial({color:dark,roughness:.95,side:THREE.DoubleSide}));back.position.z=-.005;cloth.add(back);
      for(let i=0;i<cols;i++){/* each strip: two long pieces and one short, alternating up/down like rice-field plots */const longH=(H-gap*4)*.4,shortH=(H-gap*4)*.2,seq=i%2?[shortH,longH,longH]:[longH,longH,shortH];let y=H/2-gap;
        for(const h of seq){const m=new THREE.Mesh(new THREE.PlaneGeometry(cw,h),new THREE.MeshStandardMaterial({color:c,roughness:.9,transparent:true,opacity:.12,side:THREE.DoubleSide}));m.position.set(-W/2+gap+cw/2+i*(cw+gap),y-h/2,0);m.userData.wh=[cw,h];cloth.add(m);pieces.push(m);rTap(st,m,()=>{if(kv.on){kvSet(false);return}if(m.userData.ci!=null){m.userData.ci=curIdx();m.material.color.set(kat.color);strike(620,.4,.02,[[1,1]]);render()}else sewNext()});y-=h+gap}}
      render()}
    const curIdx=()=>Math.max(0,KAT_COLORS.findIndex(x=>x[1]===kat.color));
    function tintUnsewn(){for(const m of pieces)if(m.userData.ci==null)m.material.color.set(kat.color)}
    // a running stitch drawn round the edge of the piece just sewn
    function stitch(m){const [w,h]=m.userData.wh,iw=w/2-.03,ih=h/2-.03,pts=[];const per=2*(iw+ih)*2,n=Math.max(16,Math.round(per/.035));for(let k=0;k<=n;k++){let t=k/n*per,x,y;const e=2*iw,f=2*ih;if(t<e){x=-iw+t;y=ih}else if((t-=e)<f){x=iw;y=ih-t}else if((t-=f)<e){x=iw-t;y=-ih}else{t-=e;x=-iw;y=-ih+t}pts.push(new THREE.Vector3(x,y,.004))}
      const g=new THREE.BufferGeometry().setFromPoints(pts),line=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#f3e2b0'}));line.position.copy(m.position);g.setDrawRange(0,0);cloth.add(line);stitches.push({g,n:pts.length,t0:performance.now()})}
    st.tick.push(()=>{const now=performance.now();for(const s of stitches){const u=Math.min(1,(now-s.t0)/700);s.g.setDrawRange(0,Math.floor(u*s.n/2)*2)}
      if(dip){const u=Math.min(1,(now-dip.t0)/1400);strip.visible=u<1;strip.position.y=.95-Math.sin(u*Math.PI)*.42;if(u>.5)strip.material.color.copy(dip.from).lerp(dip.to,Math.min(1,(u-.5)*2.5));if(u>=1)dip=null}});
    function sewNext(){if(kv.on){kv.on=false;kv.t0=performance.now();kv.from=[st.target.y,st.target.z,st.dist,st.pitch]}if(sewn>=pieces.length)return;const m=pieces[sewn++];m.userData.ci=curIdx();m.material.color.set(kat.color);m.material.opacity=1;m.material.transparent=false;stitch(m);katSwish();
      if(sewn%3===0){strike(1320,2.5,.025,[[1,1],[2.4,.3]]);rmHint('🪡 '+KAT_SEW_WORDS[(sewn/3-1)%KAT_SEW_WORDS.length]+' · '+sewn+'/'+pieces.length)}else rmHint('🪡 Đã khâu '+sewn+'/'+pieces.length+' mảnh · chạm khung may để khâu tiếp, chạm chậu khác để đổi màu');render();if(sewn>=pieces.length){rmHint('🙏 Tấm y đã may xong · bấm ✓ May xong');strike(196,4,.08)}}
    const esc=t=>String(t||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function render(){const done=sewn>=pieces.length;if(!done)ktNext.hidden=true;ktDone.hidden=!done||!ktNext.hidden;rmPanel.innerHTML='<p>Y được may từ nhiều mảnh ghép như ruộng lúa xứ Magadha, mỗi đường viền là một bờ ruộng. Mỗi mũi khâu là một hơi thở có mặt.</p>'
      +'<p class="rm-note">Nhuộm vải: chạm một chậu thuốc nhuộm trên kệ thấp trước khung may, bên trái (đang chọn <b>'+KAT_COLORS[curIdx()][0]+' · '+KAT_DYES[curIdx()]+'</b>). Mỗi mảnh khâu nhận màu đang chọn: đổi chậu giữa chừng để mỗi ô một màu; chạm mảnh đã khâu để đổi màu.</p>'
      +'<div class="rm-row"'+(sewn?'':' data-pick="🪡 Chọn số điều của tấm y"')+'>'+KAT_DIEU.map(d=>'<button data-kd="'+d+'"'+(kat.dieu===d?' class="sel"':'')+'>'+d+' điều</button>').join('')+'<span class="rm-note">Đã khâu '+sewn+'/'+pieces.length+' mảnh</span></div>'
      +'<p class="rm-note">'+KAT_DIEU_INFO[kat.dieu]+'</p>'
      +(done?'<label class="kt-wish">Lời hồi hướng (không bắt buộc, sẽ hiện trong sổ kho y)<input data-kw maxlength="80" value="'+esc(kat.wish)+'" placeholder="Ví dụ: Hồi hướng bình an cho mẹ"></label><div class="rm-row">'+KAT_WISHES.map(w=>'<button data-kwt="'+esc(w)+'">'+w+'</button>').join('')+'</div>':'')
      +'<ul class="rm-guide">'+(done?'<li>🙏 Bấm ✓ May xong (hoặc chạm khay trên bàn nhỏ) để gấp y, đặt lên khay và đội lên đầu</li>':'<li>🪡 Chạm khung may để khâu mảnh tiếp</li>')
      +(kv.on?'<li>🪡 Chạm khung may để quay về · chạm kho y lần nữa để mở sổ kho y</li>':'<li>🧺 Chạm kho y trên tường sau để ngắm 9 tấm y gần nhất</li>')+'</ul>'}
    rmPanel.oninput=e=>{if(e.target.matches('[data-kw]'))kat.wish=e.target.value.slice(0,80)};
    rmPanel.onclick=e=>{const c=e.target.closest('[data-kc]'),d=e.target.closest('[data-kd]'),s2=e.target.closest('[data-ks]'),wt=e.target.closest('[data-kwt]');if(c){kat.color=c.dataset.kc;tintUnsewn();dipTo(kat.color);render();return}if(d){kat.dieu=+d.dataset.kd;layout();return}
      if(wt){kat.wish=wt.dataset.kwt;render();return}
      if(s2?.dataset.ks==='kho'){openArchive('robes');return}if(s2?.dataset.ks==='view'){kv.on=!kv.on;kv.t0=performance.now();kv.from=[st.target.y,st.target.z,st.dist,st.pitch];render();return}if(s2?.dataset.ks==='sew')sewNext();else if(s2?.dataset.ks==='fold')doFold()};
    function doFold(){kat.wish=String(kat.wish||'').trim().slice(0,80);kat.pieces=pieces.map(m=>m.userData.ci).join('');const cnt=[0,0,0,0];for(const ch of kat.pieces)cnt[+ch]++;kat.color=KAT_COLORS[cnt.indexOf(Math.max(...cnt))][1];kat.phase='carry';closeRoom();setCarry(true);refreshKatPill();say('🟧 Bạn đang đội y trên đầu · Bấm "Rước y" để nhiễu Phật ba vòng')}
    layout();strip.material.color.set(kat.color);basinSync();st.onKho=drawKho;rTap(st,shelf,()=>{if(kv.on)openArchive('robes');else kvSet(true)});
    /* 28/11: gấp y bằng chạm khay trên bàn nhỏ, khâu bằng chạm khung may */
    st.busy=()=>sewn>0&&sewn<pieces.length;st.stop=()=>{layout();rmHint('Đã dừng · chạm khung may khi muốn may lại')};
    const foldY=()=>{if(sewn<pieces.length){rmHint('🪡 Khâu đủ '+pieces.length+' mảnh rồi mới gấp y · còn '+(pieces.length-sewn)+' mảnh');return}doFold()};
    rHit(st,2.7,.75,1.3,1.05,.45,.65,foldY);rTap(st,fr,()=>{if(kv.on){kvSet(false);return}sewNext()});
    st.acts={items:[{icon:'🪡',t:'May y',s:'Chạm chậu màu dưới tấm vải để nhuộm, chọn số điều, khâu từng mảnh trên khung',go:()=>{if(kv.on)kvSet(false);sewNext()}},{icon:'🙏',t:'Gấp y, rước y lên đồi',s:'Khâu đủ mảnh thì chạm khay trên bàn nhỏ để gấp y, đội lên đầu và dâng trước tượng Phật',go:foldY},{icon:'🗄',t:'Xem kho y',s:'Những tấm y mọi người đã dâng',go:()=>openArchive('robes')}]}}
  function roomXuongGom(st){st.target.set(0,.85,0);st.dist=3.5;st.pitch=.16;
    if(gom.phase==='fire'||gom.phase==='spray'){rmHint('🔥 Gốm của bạn đang nung ngoài bãi bên hông nhà');rmPanel.innerHTML='<p>Gốm của bạn đang nằm trong lửa ở bãi nung bên hông nhà. Ra bãi nung để chờ lửa tàn và phun nước tạo màu.</p>';return}
    if(gom.phase==='carry'){setGomCarry(false);refreshGomPill();gom.phase='room';gom.step='xong'}
    if(gom.phase!=='room'){Object.assign(gom,{phase:'room',step:'nhao',kneads:0,shape:0,pattern:0,rounds:0,polish:0,seed:Math.floor(Math.random()*9999)})}
    rmHint('Nhà Chạm · gốm Chăm Bàu Trúc nặn tay, không bàn xoay · Kéo khung hình để nhìn quanh');const CSEATS=[];let V=gom;/* V: gốm đang hiện trên đôn (của mình, hoặc của người đang làm khi xem lượt của họ) */
    rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.32,.38,.55,12),mat('#6b4a32')),0,.275,0);const sand=rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.02,18),mat('#d8cba8')),0,.56,0);sand.visible=false;
    const lump=rAdd(st,new THREE.Mesh(new THREE.DodecahedronGeometry(.2,1),mat('#7f604c')),0,.72,0);lump.scale.set(1,.75,1);
    const potMat=gomMaterial(gom.shape,-1,gom.seed,'wet',false);const pot=rAdd(st,new THREE.Mesh(gomGeo(gom.shape,.01),potMat),0,.57,0);pot.visible=false;
    const guestColor=(()=>{try{return JSON.parse(localStorage.getItem('yenGuestProfile17')||'{}').color||'#687b48'}catch(e){return '#687b48'}})();
    const potter=new THREE.Group();/* the guest, bent over the clay */{const body=new THREE.Mesh(new THREE.ConeGeometry(.24,.95,10),mat(guestColor));body.position.y=.48;potter.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),mat('#d9b48f'));head.position.set(0,1.02,0);potter.add(head);
      for(const s of [-1,1]){const arm=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.42,6),mat(guestColor));arm.position.set(s*.13,.72,-.16);arm.rotation.x=.9;potter.add(arm)}}
    st.sc.add(potter);let ang=1.9;const placePotter=()=>{potter.position.set(Math.sin(ang)*.95,0,Math.cos(ang)*.95);potter.rotation.set(0,ang,0);potter.rotateX(-.32)};placePotter();
    const LT=!!window.anyenLite;potter.visible=false;roomBox.classList.add('cham-lite');/* không vẽ người thợ sẵn: chính người chơi chạm vào đất để nặn như ở các nhà khác (lite và full) */
    /* 04/12 (người dùng: vẽ lại cho đẹp, giữ một hoạt động): xưởng gốm Bàu Trúc lòng 10,6 × 9 m. Vách sau: kệ gốm của mọi người, diềm hoa văn Chăm, hai tấm thổ cẩm;
       giữa nhà: đôn nặn trên chiếu cói tròn, khay dụng cụ khắc bên cạnh; trái: đôn thứ hai có gốm đang nặn, kệ đứng bày dáng gốm mẫu sát vách, chum nước; phải: giàn phơi gốm mộc dưới ô cửa nắng;
       hai đèn gốm Bàu Trúc thắp sáng, đèn mây treo. (04/12 chiều: dọn bớt bàn dụng cụ, rổ đất, củi rơm cho nhà gọn.) */
    const HB=-4.5;const shelf=new THREE.Group();shelf.position.set(0,0,HB+.35);st.sc.add(shelf);for(let k=0;k<6;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(4,.06,.45),mat('#5a3b24'));b.position.y=.12+k*.44;shelf.add(b)}
    const drawShelf=()=>{while(shelf.children.length>6)gomDispose(shelf.children[6],shelf);gomRows.filter(r=>gomAge(r)>=GOM_FIRE_SEC).slice(0,9).forEach((r,i)=>{const m=gomMesh(r,.72);m.position.set(-1.65+(i%6)*.66,.15+Math.floor(i/6)*.44,0);shelf.add(m)})};drawShelf();st.onPots=drawShelf;rTap(st,shelf,()=>openArchive('pots'));let gomSel=()=>{};
    {const sc=st.sc,A=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);sc.add(o);return o},Lt=(pts,seg=14)=>new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg);
      const texs=[],tex=(w,h,draw,rep)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}texs.push(t);return t};
      const wood=mat('#7a5232'),woodD=mat('#4e3422'),cush=mat('#e9dcc0'),straw=mat('#d8b46a');
      // khung kệ gốm: hai cột, tấm hậu, mái che nhỏ
      A(new THREE.BoxGeometry(4.2,2.6,.05),mat('#4a3020'),0,1.3,HB+.12);for(const x of [-2.08,2.08])A(new THREE.BoxGeometry(.12,2.7,.5),woodD,x,1.35,HB+.35);A(new THREE.BoxGeometry(4.4,.1,.6),woodD,0,2.72,HB+.35);
      // diềm hoa văn Chăm chạy ngang vách sau: răng cưa, sóng nước, móc câu, đỏ gạch và đen trên nền đất
      {const t=tex(1024,96,(c,w,h)=>{c.fillStyle='#b8644c';c.fillRect(0,0,w,h);c.fillStyle='#2a1a12';c.fillRect(0,0,w,8);c.fillRect(0,h-8,w,8);c.strokeStyle='#2a1a12';c.lineWidth=5;
        for(let x=0;x<w;x+=64){c.beginPath();c.moveTo(x,20);c.lineTo(x+16,44);c.lineTo(x+32,20);c.lineTo(x+48,44);c.lineTo(x+64,20);c.stroke();c.beginPath();c.arc(x+32,66,13,Math.PI,0);c.stroke();c.beginPath();c.moveTo(x+19,66);c.quadraticCurveTo(x+19,82,x+32,80);c.stroke()}
        c.fillStyle='#f0d9a8';for(let x=32;x<w;x+=64){c.beginPath();c.arc(x,32,4,0,7);c.fill()}});
        A(new THREE.PlaneGeometry(10.4,.55),new THREE.MeshStandardMaterial({map:t,roughness:.95}),0,3.35,HB+.06)}
      /* tầng trên của kệ: gốm Bàu Trúc bày sẵn (hai tầng dưới dành cho gốm mọi người nung) */for(let r=3;r<6;r++)for(let k=0;k<6;k++){const shp=(k+r)%4,sd=r*13+k*7,m=A(gomGeo(shp,1,16),gomMaterial(shp,(k+r)%3,sd,'fired',true),-1.65+k*.66,.15+r*.44,HB+.35);m.scale.setScalar(shp===2?.62:.72)}
      // hai tấm thổ cẩm Chăm treo hai bên kệ
      const brocade=tex(128,512,(c,w,h)=>{c.fillStyle='#7a1e22';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=64){c.fillStyle='#1e1414';c.fillRect(0,y,w,10);c.fillStyle='#e8b84a';c.fillRect(0,y+12,w,4);for(let x=0;x<w;x+=32){c.fillStyle=(x/32+y/64)%2?'#e8b84a':'#2f6a5a';c.beginPath();c.moveTo(x+16,y+22);c.lineTo(x+30,y+40);c.lineTo(x+16,y+58);c.lineTo(x+2,y+40);c.closePath();c.fill();c.fillStyle='#f3ead6';c.beginPath();c.arc(x+16,y+40,3,0,7);c.fill()}}
        c.fillStyle='#e8b84a';for(let x=0;x<w;x+=8)c.fillRect(x,h-14,3,14)});
      for(const x of [-3.3,3.3]){A(new THREE.PlaneGeometry(.95,2.6),new THREE.MeshStandardMaterial({map:brocade,roughness:.95,side:THREE.DoubleSide}),x,1.75,HB+.08);A(new THREE.CylinderGeometry(.025,.025,1.15,6),woodD,x,3.07,HB+.12).rotation.z=Math.PI/2}
      // chiếu cói tròn dưới đôn nặn
      {const t=tex(512,512,(c,w,h)=>{c.fillStyle='#d9bf8a';c.fillRect(0,0,w,h);for(let r=12;r<256;r+=10){c.strokeStyle=r%20?'rgba(150,110,60,.35)':'rgba(255,240,200,.35)';c.lineWidth=4;c.beginPath();c.arc(256,256,r,0,7);c.stroke()}
        c.strokeStyle='#8a3a2a';c.lineWidth=10;c.beginPath();c.arc(256,256,228,0,7);c.stroke();c.strokeStyle='#2a1a12';c.lineWidth=4;c.beginPath();c.arc(256,256,212,0,7);c.stroke();for(let k=0;k<36;k++){const a=k/36*Math.PI*2;c.fillStyle=k%2?'#8a3a2a':'#2a1a12';c.beginPath();c.moveTo(256+Math.cos(a)*240,256+Math.sin(a)*240);c.lineTo(256+Math.cos(a+.06)*226,256+Math.sin(a+.06)*226);c.lineTo(256+Math.cos(a-.06)*226,256+Math.sin(a-.06)*226);c.fill()}});
        const m=A(new THREE.CircleGeometry(2.3,48),new THREE.MeshStandardMaterial({map:t,roughness:1}),0,.007,.2);m.rotation.x=-Math.PI/2}
      // đôn thứ hai bên trái, có gốm đang nặn dở, ba bồ đoàn
      const W2=[-2.75,.55];A(new THREE.CylinderGeometry(.34,.4,.55,12),mat('#6b4a32'),W2[0],.275,W2[1]);A(new THREE.CylinderGeometry(.36,.36,.03,16),mat('#d8cba8'),W2[0],.565,W2[1]);A(gomGeo(0,.7),gomMaterial(0,-1,77,'wet',false),W2[0],.58,W2[1]);
      const seatHit=new THREE.BoxGeometry(.6,.6,.6),seatM=new THREE.MeshBasicMaterial({visible:false});st.gomSeats=[];
      const seat=(cx,cz,a,r)=>{const x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;A(new THREE.CylinderGeometry(.27,.29,.13,16),cush,x,.065,z);A(new THREE.TorusGeometry(.27,.02,6,20),mat('#8a3a2a'),x,.13,z).rotation.x=Math.PI/2;const h=A(seatHit,seatM,x,.3,z);const face=Math.atan2(cx-x,cz-z),ax=x+Math.sin(a)*.65,az=z+Math.cos(a)*.65;st.gomSeats.push([x,z]);const k=CSEATS.length;CSEATS.push({x,z,a:face,y:.14,ax,az});
        rTap(st,h,()=>{if(seatsH.tap(k))rmHint('🏺 Ngồi bồ đoàn bên đôn nặn · bấm Đứng lên hoặc đi để rời chỗ')})};
      for(const a of [0,-Math.PI/2,Math.PI])seat(W2[0],W2[1],a,1.05);for(const a of [Math.PI*.35,0,-Math.PI*.35])seat(0,0,a,1.55);
      // 04/12: kệ đứng sát vách trái bày bốn dáng gốm mẫu, chạm một dáng để chọn (thay bảng chọn); chum nước góc trước trái
      const LX=-5.02,LZ=-1.6;A(new THREE.BoxGeometry(.06,2.85,2.7),woodD,-5.25,1.425,LZ);for(const dz of [-1.35,1.35])A(new THREE.BoxGeometry(.5,2.9,.08),woodD,LX,1.45,LZ+dz);for(const y of [1.1,1.95])A(new THREE.BoxGeometry(.5,.05,2.7),wood,LX,y,LZ);A(new THREE.BoxGeometry(.56,.08,2.8),woodD,LX,2.92,LZ);
      /* 05/12 (người dùng dặn): kệ hai tầng bày 6 dáng mẫu, mỗi tầng 3 dáng; đèn treo dời ra trước để không che kệ */
      {const gold=new THREE.MeshBasicMaterial({color:'#f2c94c'}),minis=[],rings=[];GOM_SHAPES.forEach((g,i)=>{const z=LZ-.86+(i%3)*.86,by=i<3?1.95:1.1;const m=A(gomGeo(i,1,20),gomMaterial(i,-1,31+i*7,'fired',true),LX,by+.03,z);m.scale.setScalar(1.3);minis.push(m);const r=A(new THREE.TorusGeometry(.3,.024,8,28),gold,LX,by+.04,z);r.rotation.x=Math.PI/2;rings.push(r);
          const lb=tex(256,64,(c,w,h)=>{c.fillStyle='#f3ead6';c.fillRect(0,0,w,h);c.strokeStyle='#8a3a2a';c.lineWidth=6;c.strokeRect(3,3,w-6,h-6);c.fillStyle='#3a2a1c';c.font='600 30px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(g.name,w/2,h/2+2)});const pq=A(new THREE.PlaneGeometry(.5,.125),new THREE.MeshBasicMaterial({map:lb}),LX+.26,by-.09,z);pq.rotation.y=Math.PI/2;
          rHit(st,LX+.05,by+.3,z,.6,.78,.8,()=>pickShape(i))});
        // khay dụng cụ khắc hoa văn trên đôn thấp cạnh đôn nặn: que tre, răng lược, vỏ sò
        /* 12/12 (người dùng dặn): dời khay sang phải, ra ngoài thảm tròn (thảm tâm 0,.2 bán kính 2,3), để ngồi bồ đoàn bên phải đôn vẫn thấy khay, không bị nhân vật che */const TX=2.95,TZ=-.6;A(new THREE.CylinderGeometry(.2,.26,.5,10),woodD,TX,.25,TZ);A(new THREE.BoxGeometry(1.02,.04,.5),wood,TX,.52,TZ);for(const dz of [-.24,.24])A(new THREE.BoxGeometry(1.02,.05,.03),woodD,TX,.555,TZ+dz);for(const dx of [-.5,.5])A(new THREE.BoxGeometry(.03,.05,.5),woodD,TX+dx,.555,TZ);
        const tools=[],pads=[];GOM_TOOLS.forEach((t,i)=>{const x=TX-.32+i*.32,g=new THREE.Group();g.position.set(x,.56,TZ);sc.add(g);const P=(geo,m,px,py,pz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);g.add(o);return o};
          if(i===0){for(const d of [-.035,.035])P(new THREE.CylinderGeometry(.012,.006,.4,5),mat('#c8a46a'),d,.012,0).rotation.x=Math.PI/2}
          else if(i===1){P(new THREE.BoxGeometry(.2,.02,.1),mat('#8a6238'),0,.012,-.08);for(let k=0;k<6;k++)P(new THREE.BoxGeometry(.016,.016,.2),mat('#8a6238'),-.085+k*.034,.012,.07)}
          else{const s=P(new THREE.SphereGeometry(.1,14,8,0,Math.PI*2,0,Math.PI/2),mat('#f1e6d2'),0,0,0);s.scale.set(1,.4,1.25);for(let k=0;k<5;k++){const r=P(new THREE.BoxGeometry(.006,.006,.13),mat('#c9b596'),0,.03,0);r.rotation.y=(k-2)*.38;r.position.set(Math.sin((k-2)*.38)*.05,.03,.02)}}
          tools.push(g);const pd=A(new THREE.BoxGeometry(.29,.012,.44),gold,x,.546,TZ);pads.push(pd);rHit(st,x,.72,TZ,.32,.4,.56,()=>pickTool(i))});
        gomSel=()=>{const v=V,pre=['nhao','cat','dang'].includes(v.step);minis.forEach((m,i)=>{const on=v.shape===i;rings[i].visible=on;m.scale.setScalar(on?1.45:1.3)});tools.forEach((g,i)=>{const on=v.pattern===i&&v.step==='hoavan';pads[i].visible=on;g.position.y=on?.6:.56})}}

      {const ch=A(Lt([[0,0],[.26,.02],[.42,.3],[.36,.62],[.24,.72],[.27,.77]],18),gomMaterial(0,1,51,'fired',true),-4.55,0,3.3);ch.scale.setScalar(1.05);const w=A(new THREE.CircleGeometry(.24,18),new THREE.MeshStandardMaterial({color:'#4f6a6a',roughness:.1}),-4.55,.78,3.3);w.rotation.x=-Math.PI/2;
        const gao=A(new THREE.SphereGeometry(.08,10,6,0,Math.PI*2,0,Math.PI/2),mat('#6b4a32'),-4.42,.84,3.24);gao.rotation.x=Math.PI;const cn=A(new THREE.CylinderGeometry(.012,.012,.5,5),mat('#6b4a32'),-4.3,.98,3.2);cn.rotation.z=.9}


      // giàn phơi gốm mộc dưới ô cửa nắng (vách phải)
      {const RX=4.85,RZ=-1.2;const win=tex(256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff4d6');g.addColorStop(1,'#f1d9a0');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#5a3b24';c.fillRect(w/2-4,0,8,h);c.fillRect(0,h/2-4,w,8)});
        const wp=A(new THREE.PlaneGeometry(1.5,1.3),new THREE.MeshBasicMaterial({map:win}),5.27,2.05,RZ);wp.rotation.y=-Math.PI/2;for(const [dy,dz,w,h] of [[.69,0,.12,1.7],[-.69,0,.12,1.7],[0,.79,1.5,.12],[0,-.79,1.5,.12]]){const f=A(new THREE.BoxGeometry(.1,dy?.12:1.5,dy?1.7:.12),woodD,5.24,2.05+dy,RZ+dz)}
        const sun=new THREE.PointLight('#ffe2a8',1.4,5,1.6);sun.position.set(4.3,1.6,RZ);sc.add(sun);
        for(const y of [.35,.9]){for(let k=0;k<9;k++)A(new THREE.BoxGeometry(.6,.025,.05),straw,RX-.05,y,RZ-1+k*.25);for(const dz of [-1.05,1.05])A(new THREE.BoxGeometry(.6,.04,.05),woodD,RX-.05,y-.02,RZ+dz)}
        for(const dz of [-1.05,1.05])for(const dx of [-.28,.28])A(new THREE.BoxGeometry(.05,1.0,.05),woodD,RX-.05+dx,.5,RZ+dz);
        [[1,.37,-.6,5],[3,.37,.1,9],[0,.37,.7,13],[2,.92,-.5,17],[1,.92,.45,21]].forEach(([shp,y,dz,seed])=>{const m=A(gomGeo(shp,1),gomMaterial(shp,seed%3,seed,'dry',false),RX-.05,y,RZ+dz);m.scale.setScalar(.95)})}









      // hai đèn gốm Bàu Trúc trên đôn gỗ, ánh lửa qua lỗ hoa văn
      for(const [x,z,sd] of [[-1.6,-3.2,41],[1.6,-3.2,43]]){A(new THREE.CylinderGeometry(.2,.24,.5,10),woodD,x,.25,z);const lm=A(gomGeo(3,1),gomMaterial(3,1,sd,'fired',true),x,.5,z);lm.scale.setScalar(1.6);const pl=new THREE.PointLight('#ffb35a',.9,3.2,1.8);pl.position.set(x,.85,z);sc.add(pl)}
      // đèn mây treo
      for(const [x,z] of [[-2.6,2.9],[1.4,-3.1],[2.6,2.9]]){const l=A(new THREE.SphereGeometry(.26,12,8,0,Math.PI*2,0,Math.PI*.75),new THREE.MeshStandardMaterial({color:'#c89a5a',emissive:'#ffb86a',emissiveIntensity:.55,roughness:.9,side:THREE.DoubleSide}),x,3.1,z);l.rotation.x=Math.PI;A(new THREE.SphereGeometry(.1,8,6),new THREE.MeshBasicMaterial({color:'#ffe0a0'}),x,2.98,z);A(new THREE.CylinderGeometry(.006,.006,.9,4),woodD,x,3.75,z)}
      const pl=new THREE.PointLight('#ffd49a',1.2,9,1.6);pl.position.set(0,2.6,0);sc.add(pl);
      st.blocks=[[-.45,-.45,.45,.45],[W2[0]-.45,W2[1]-.45,W2[0]+.45,W2[1]+.45],[-5.3,LZ-1.4,-4.72,LZ+1.4],[2.4,-.9,3.5,-.3],[-5.1,2.8,-4.0,3.8],[4.2,-2.3,5.3,-.1],[-2.2,HB,2.2,HB+.65],[-1.85,-3.45,-1.35,-2.95],[1.35,-3.45,1.85,-2.95]];
      const oldClean=()=>{for(const t of texs)t.dispose()};st.__chamTex=oldClean}
    let anim=null,dryT=null;
    /* 12/12 (người dùng dặn: hiện bảng để chọn vân cho bình): ở bước khắc hoa văn hiện một hàng nhỏ trên cao, ngay dưới dòng nhắc, mỗi ô có hình xem trước vân trên đúng màu đất của bình.
       Chọn xong chạm gốm để khắc như cũ. Khay dụng cụ cạnh đôn vẫn chạm được. Dùng kiểu .rm-pick chung (thêm .gom-van), không che nhân vật và bình. */
    const vanBar=document.createElement('div');vanBar.className='rm-pick gom-van';vanBar.hidden=true;vanBar.setAttribute('role','group');vanBar.setAttribute('aria-label','Chọn vân khắc lên gốm');roomBox.querySelector('.rm-stage').appendChild(vanBar);
    vanBar.addEventListener('pointerdown',e=>e.stopPropagation());let vanSig='',vanTop='';
    const vanSync=()=>{if(!vanBar.isConnected)return;const on=gom.step==='hoavan'&&!anim&&!turns.watching()&&!roomBox.hidden&&roomBox.classList.contains('rm-ui-off');if(!on){vanBar.hidden=true;return}
      const sig=gom.shape+'|'+gom.seed;if(sig!==vanSig){vanSig=sig;vanBar.replaceChildren();const lb=document.createElement('span');lb.className='gv-t';lb.textContent='✍️ Vân';vanBar.appendChild(lb);
        GOM_TOOLS.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.title=t[0]+' · '+t[1];const src=gomCanvas(gom.shape,i,gom.seed,'wet'),cv=document.createElement('canvas');cv.width=96;cv.height=40;cv.getContext('2d').drawImage(src,0,30,144,60,0,0,96,40);
          const nm=document.createElement('span');nm.textContent=t[1].charAt(0).toUpperCase()+t[1].slice(1);b.append(cv,nm);b.addEventListener('click',e=>{e.stopPropagation();pickTool(i)});vanBar.appendChild(b)})}
      vanBar.querySelectorAll('button').forEach((b,i)=>{const on=gom.pattern===i;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',String(on))});
      const h=roomBox.querySelector('#roomHint'),top=(h&&h.classList.contains('on')&&h.textContent?h.offsetTop+h.offsetHeight+6:10)+'px';if(top!==vanTop){vanTop=top;vanBar.style.top=top}vanBar.hidden=false};
    {let k=0;st.tick.push(()=>{if(++k%12===0)vanSync()})}
    const setPot=(frac,shp)=>{pot.geometry.dispose();pot.geometry=gomGeo(shp==null?V.shape:shp,frac);pot.visible=frac>0;lump.visible=frac<1;const k=Math.max(.15,1-frac);lump.scale.set(k,.75*k,k);lump.position.y=.57+.15*k};
    const retex=(stage,g)=>{g=g||V;potMat.map.dispose();const t=new THREE.CanvasTexture(gomCanvas(g.shape,['nhao','cat','dang','nan','chuot','hoavan'].includes(g.step)?-1:g.pattern,g.seed,stage));t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;potMat.map=t;potMat.roughness=g.polish>=2?.55:g.polish?.75:.95;potMat.needsUpdate=true};
    // resume a half-made pot if the guest stepped out
    if(['nan','chuot','hoavan','phoi','xong'].includes(gom.step)){sand.visible=true;setPot(gom.rounds/GOM_ROUNDS);retex(gom.step==='xong'?'dry':'wet')}else if(gom.step==='dang'||gom.step==='cat'){sand.visible=gom.step==='dang'}
    st.tick.push(t=>{if(anim){const u=Math.min(1,(performance.now()-anim.t0)/anim.dur);if(anim.kind==='round'){if(st.walk){const W=st.walk,b=anim.a0+u*Math.PI*2;W.dest=null;W.x=Math.sin(b)*.95;W.z=Math.cos(b)*.95;W.a=b+Math.PI}/* full: chính hình khách đi lùi quanh đôn */else st.yaw=anim.y0-u*Math.PI*2;ang=anim.a0+u*Math.PI*2;placePotter();potter.position.y=Math.abs(Math.sin(u*Math.PI*8))*.03;setPot((gom.rounds-1+u)/GOM_ROUNDS);const h=u<.5?'Hít vào…':'Thở ra…';if(anim.h!==h){anim.h=h;rmHint('🚶 Đi lùi quanh đôn · vòng '+gom.rounds+'/'+GOM_ROUNDS+' · '+h)}}
        else if(anim.kind==='knead'){const s=1-Math.sin(u*Math.PI)*.25;lump.scale.set(1+(1-s)*.6,.75*s,1+(1-s)*.6)}
        else if(anim.kind==='vround')setPot((anim.from+(anim.to-anim.from)*u)/GOM_ROUNDS);/* xem người khác đi lùi một vòng: thân gốm cao dần */
        if(u>=1){const k=anim.kind;anim=null;if(k==='round'&&gom.rounds>=GOM_ROUNDS){gom.step='chuot';setPot(1)}render()}}});
    st.cleanup=()=>{clearInterval(dryT);vanBar.remove();st.onPots=null;if(st.__chamTex)st.__chamTex();roomBox.classList.remove('cham-lite');share.off();seatsH.dispose()};
    /* 28/11: không còn nút hành động, chỉ hướng dẫn chạm vào đồ vật */
    const GOBJ={knead:'khối đất',sand:'đôn gỗ',start:'khối đất',round:'khối đất',polish0:'thân gốm',polish1:'thân gốm',carve:'thân gốm',dry:'thân gốm',carry:'thân gốm'};
    const btn=(k,label)=>anim?'':'<p class="rm-note">👆 Chạm '+GOBJ[k]+' · '+label+'</p>';
    function render(){gomSel();if(turns.watching()){const v=V;rmPanel.innerHTML=turns.bar()+'<p>👀 <b>'+esc(turns.who(turns.turn()))+'</b> đang nặn gốm'+(v.step==='nan'?' · vòng '+v.rounds+'/'+GOM_ROUNDS:'')+'</p><p>'+talkOf(v.step)+'</p>';return}
      const s=gom.step;let h='';
      if(s==='nhao')h='<p>Đất sét ven sông được đập nhỏ, trộn cát rồi nhào kỹ. Mỗi lần nhào là một hơi thở.</p><div class="rm-row">'+btn('knead','👐 Nhào đất · '+gom.kneads+'/5',1)+'</div>';
      else if(s==='cat')h='<p>Rắc một lớp cát trắng mỏng lên mặt đôn để đất không dính, rồi đặt khối đất lên.</p><div class="rm-row">'+btn('sand','🤲 Rắc cát, đặt đất lên đôn',1)+'</div>';
      else if(s==='dang')h='<p>Chọn dáng gốm. Ở Bàu Trúc không dùng khuôn: mỗi món là một độc bản.</p><p class="rm-note">🏺 Chạm một dáng gốm mẫu trên kệ sát vách trái · đang chọn <b>'+GOM_SHAPES[gom.shape].name+'</b></p><div class="rm-row">'+btn('start','🚶 Bắt đầu nặn',1)+'</div>';
      else if(s==='nan')h='<p>Không có bàn xoay: người thợ cúi xuống, đôi tay vuốt đất, chân đi lùi quanh đôn. Mỗi vòng thân gốm cao thêm một chút. Bước theo hơi thở.</p><div class="rm-row">'+btn('round','🚶 Đi lùi một vòng · '+gom.rounds+'/'+GOM_ROUNDS,1)+'</div>';
      else if(s==='chuot')h='<p>Chuốt láng thân gốm: vuốt bằng miếng vải ướt, rồi làm bóng bằng cật tre.</p><div class="rm-row">'+(gom.polish?btn('polish1','🎋 Làm bóng bằng cật tre'):btn('polish0','💧 Vuốt vải ướt'))+'</div>';
      else if(s==='hoavan')h='<p>Khắc hoa văn bằng những dụng cụ mộc mạc.</p><p class="rm-note">✍️ Chọn vân ở hàng nhỏ phía trên (hoặc chạm dụng cụ trên khay cạnh đôn) · đang chọn <b>'+GOM_TOOLS[gom.pattern][1]+' · '+GOM_TOOLS[gom.pattern][0]+'</b></p><div class="rm-row">'+btn('carve','✍️ Khắc hoa văn',1)+'</div>';
      else if(s==='phoi')h='<p>Phơi gốm dưới nắng cho khô. <span class="rm-note">Thực tế ở Bàu Trúc gốm phơi nắng khoảng 4–6 giờ; trong Rừng Yên rút lại '+GOM_DRY_SEC+' giây.</span></p><div class="rm-row">'+(dryT?'<span class="rm-note">☀️ Đang phơi nắng · còn '+gom.dryLeft+' giây</span>':btn('dry','☀️ Phơi nắng',1))+'</div>';
      else if(s==='xong')h='<p>Gốm mộc đã khô. Đội gốm lên đầu như các bà, các mẹ ở làng gốm, mang ra bãi nung bên hông nhà.</p><div class="rm-row">'+btn('carry','🏺 Đội gốm ra bãi nung',1)+'</div>';
      if(s==='xong'&&window.anyenLite)h='<p>Gốm mộc đã khô. Ở bản nhẹ, gốm được nung ngay, có áo gốm hỏa biến và vào kho gốm luôn.</p><div class="rm-row">'+btn('carry','🔥 Nung gốm',1)+'</div>';
      if(!anim){const LH={nhao:'👐 Chạm khối đất để nhào · '+gom.kneads+'/5',cat:'🤲 Chạm đôn để rắc cát, đặt đất lên',dang:'🏺 Chạm một dáng gốm trên kệ sát vách trái (đang chọn '+GOM_SHAPES[gom.shape].name+'), rồi chạm khối đất để nặn',nan:'🚶 Chạm đất, đi lùi một vòng quanh đôn · '+gom.rounds+'/'+GOM_ROUNDS,chuot:gom.polish?'🎋 Chạm gốm để làm bóng bằng cật tre':'💧 Chạm gốm để vuốt vải ướt',hoavan:'✍️ Chọn vân ở hàng dưới đây (đang chọn '+GOM_TOOLS[gom.pattern][1]+'), rồi chạm gốm để khắc',phoi:dryT?'☀️ Đang phơi nắng · còn '+gom.dryLeft+' giây':'☀️ Chạm gốm để đem phơi nắng',xong:LT?'🔥 Chạm gốm để nung':'🏺 Chạm gốm để đội ra bãi nung'};if(LH[s])rmHint(LH[s])}
      vanSync();rmPanel.innerHTML=turns.bar()+h+'<p class="rm-note">📜 Kệ gốm bày 36 chiếc gần nhất · chạm kệ để xem kho gốm đầy đủ.</p>';turns.share(snap())}
    // 27/11: phiên Healer ở Nhà Chạm: Healer nặn mẫu trước, rồi mời lần lượt từng người (roomTurns); cả phòng thấy khối gốm của người đang làm lớn dần trên đôn
    // và thấy họ đi lùi quanh đôn (roomSeats walkers). Lời dẫn từng bước Healer gửi vào khung chat bằng một chạm.
    const GOM_TALK={nhao:'Đất sét ven sông được đập nhỏ, trộn cát rồi nhào kỹ. Mỗi lần nhào là một hơi thở.',cat:'Rắc một lớp cát trắng mỏng lên mặt đôn để đất không dính, rồi đặt khối đất lên.',dang:'Ở Bàu Trúc không dùng khuôn: mỗi món là một độc bản. Chọn dáng gốm hợp với lòng mình.',nan:'Không có bàn xoay: người thợ cúi xuống, đôi tay vuốt đất, chân đi lùi quanh đôn. Mỗi vòng thân gốm cao thêm một chút. Bước theo hơi thở.',chuot:'Chuốt láng thân gốm: vuốt bằng miếng vải ướt, rồi làm bóng bằng cật tre.',hoavan:'Khắc hoa văn bằng những dụng cụ mộc mạc: que tre, răng lược, vỏ sò.',phoi:'Phơi gốm dưới nắng cho khô. Chờ đợi cũng là một phần của việc làm gốm.',xong:'Gốm mộc đã khô, sẵn sàng vào lửa. Hỏa biến sẽ để lại những sắc màu không lặp lại.'};
    const talkOf=step=>GOM_TALK[step]||'';
    const snap=()=>({step:gom.step,kneads:gom.kneads,shape:gom.shape,pattern:gom.pattern,rounds:gom.rounds,polish:gom.polish,seed:gom.seed});
    function paint(s){gomSel();sand.visible=!['nhao','cat'].includes(s.step);if(['nan','chuot','hoavan','phoi','xong'].includes(s.step)){setPot(s.rounds/GOM_ROUNDS,s.shape);retex(s.step==='xong'?'dry':'wet',s)}else{setPot(0,s.shape);lump.scale.set(1,.75,1);lump.position.y=.72}}
    function watchView(v){const prev=V;anim=null;const s=v&&typeof v.step==='string'&&GOM_TALK[v.step]?{step:v.step,kneads:+v.kneads||0,shape:Math.max(0,Math.min(GOM_SHAPES.length-1,+v.shape||0)),pattern:Math.max(0,Math.min(GOM_TOOLS.length-1,+v.pattern||0)),rounds:Math.max(0,Math.min(GOM_ROUNDS,+v.rounds||0)),polish:+v.polish||0,seed:+v.seed||1}:{step:'nhao',kneads:0,shape:0,pattern:0,rounds:0,polish:0,seed:1};
      V=s;paint(s);const same=prev!==gom&&prev.shape===s.shape;if(same&&s.step==='nan'&&s.rounds===prev.rounds+1){setPot(prev.rounds/GOM_ROUNDS);anim={kind:'vround',t0:performance.now(),dur:4800,from:prev.rounds,to:s.rounds}}
      else if(same&&s.step==='nhao'&&s.kneads>prev.kneads){anim={kind:'knead',t0:performance.now(),dur:600};strike(82,.6,.1,[[1,1],[1.6,.3]])}}
    const share=roomShare('xuong_gom',{change:()=>{seatsH.refresh();turns.onChange()},people:(S,grew)=>{seatsH.onPeople(grew);turns.onPeople(grew);render()},msg:m=>{if(!seatsH.onMsg(m))turns.onMsg(m)}});
    const seatsH=roomSeats(st,share,CSEATS,{walkers:true,hint:rmHint});
    const turns=roomTurns(share,{watch:watchView,own:()=>{anim=null;V=gom;paint(gom)},render:()=>render(),resend:()=>turns.share(snap()),talk:()=>talkOf((turns.watching()?V:gom).step)});
    render();
    rmPanel.onclick=e=>{if(turns.click(e)||turns.watching())return;
      const a=e.target.closest('[data-gm]')?.dataset.gm;if(a==='kho'){openArchive('pots');return}act(a)};
    {const hit=rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,1.3,12),new THREE.MeshBasicMaterial({visible:false})),0,.65,0);
      rTap(st,hit,()=>{const s=gom.step;act({nhao:'knead',cat:'sand',dang:'start',nan:'round',chuot:gom.polish?'polish1':'polish0',hoavan:'carve',phoi:dryT?null:'dry',xong:'carry'}[s])});
      st.acts={items:[{icon:'🏺',t:'Nặn gốm Chăm',s:'Nặn tay, đi lùi quanh đôn, chuốt, khắc hoa văn rồi phơi',go:rGo(st,hit)},{icon:'🔥',t:'Nung gốm ngoài bãi',s:'Gốm phơi khô thì mang ra bãi nung bên hông nhà'},{icon:'🗄',t:'Xem kệ gốm',s:'Gốm Bàu Trúc và gốm mọi người đã nung',go:()=>openArchive('pots')}]}}
    /* tới bước chọn dáng: nhân vật bước tới trước kệ dáng gốm và góc nhìn quay về kệ (điện thoại màn hẹp không thấy vách trái); chọn xong bước về bên đôn */
    let lookT=null;const lookTo=(x,z,gx,gz)=>{const W=st.walk;if(!W||W.sit)return;if(W.goTo)W.goTo(gx,gz);lookT={x,z,t0:performance.now()}};
    st.tick.push(()=>{if(!lookT||!st.walk)return;const W=st.walk;let d=Math.atan2(W.x-lookT.x,W.z-lookT.z)-(W.cy0+W.yo);d=Math.atan2(Math.sin(d),Math.cos(d));W.yo+=d*.07;if(performance.now()-lookT.t0>1500&&!W.dest)lookT=null});
    st.busy=()=>!turns.watching()&&gom.phase==='room'&&(gom.kneads>0||gom.step!=='nhao')&&gom.step!=='xong';
    st.stop=()=>{if(dryT){clearInterval(dryT);dryT=null}anim=null;lookT=null;Object.assign(gom,{step:'nhao',kneads:0,shape:0,pattern:0,rounds:0,polish:0,seed:Math.floor(Math.random()*9999)});V=gom;paint(gom);render();rmHint('Đã dừng · chạm khối đất khi muốn nặn lại')};
    function pickShape(i){if(turns.watching()){rmHint('👀 Đang xem '+turns.who(turns.turn())+' làm · chờ tới lượt mình nhé');return}if(anim)return;if(!['nhao','cat','dang'].includes(gom.step)){rmHint('🏺 Gốm đang nặn theo dáng '+GOM_SHAPES[gom.shape].name+' · nặn xong món này rồi chọn dáng khác nhé');return}
      gom.shape=i;strike(660,.5,.02,[[1,1]]);render();if(gom.step==='dang')lookTo(0,0,-1.45,-.45);if(gom.step!=='dang')rmHint('🏺 Đã chọn dáng '+GOM_SHAPES[i].name+' · '+(gom.step==='nhao'?'chạm khối đất để nhào tiếp':'chạm đôn để rắc cát'))}
    function pickTool(i){if(turns.watching()){rmHint('👀 Đang xem '+turns.who(turns.turn())+' làm · chờ tới lượt mình nhé');return}if(anim)return;if(gom.step!=='hoavan'){rmHint(['nhao','cat','dang','nan','chuot'].includes(gom.step)?'✍️ '+GOM_TOOLS[i][0]+' khắc hoa văn '+GOM_TOOLS[i][1]+' · chuốt láng gốm xong rồi mới khắc nhé':'✍️ Hoa văn đã khắc xong rồi');return}
      gom.pattern=i;strike(900,.4,.02,[[1,1]]);render()}
    function act(a){if(!a)return;if(turns.watching()){rmHint('👀 Đang xem '+turns.who(turns.turn())+' làm · chờ tới lượt mình nhé');return}if(anim)return;
      if(a==='knead'){gom.kneads++;strike(82,.6,.1,[[1,1],[1.6,.3]]);anim={kind:'knead',t0:performance.now(),dur:600};if(gom.kneads>=5)gom.step='cat';render()}
      else if(a==='sand'){sand.visible=true;strike(2400,.4,.012,[[1,1]]);gom.step='dang';render();lookTo(-5,-1.6,-2.6,-1.65)}
      else if(a==='start'){lookT=null;gom.step='nan';gom.rounds=0;pot.geometry.dispose();pot.geometry=gomGeo(gom.shape,.01);render()}
      else if(a==='round'){gom.rounds++;anim={kind:'round',t0:performance.now(),dur:4800,a0:ang,y0:st.yaw};render()}
      else if(a==='polish0'){gom.polish=Math.max(1,gom.polish);retex('wet');strike(520,.8,.02,[[1,1]]);render()}
      else if(a==='polish1'){if(!gom.polish)return;gom.polish=2;retex('wet');strike(700,.8,.02,[[1,1]]);gom.step='hoavan';render()}
      else if(a==='carve'){gom.step='phoi';retex('wet');strike(900,.5,.02,[[1,1],[2.2,.3]]);render()}
      else if(a==='dry'){gom.dryLeft=GOM_DRY_SEC;dryT=setInterval(()=>{gom.dryLeft--;if(gom.dryLeft<=0){clearInterval(dryT);dryT=null;gom.step='xong';retex('dry');rmHint('☀️ Gốm mộc đã khô');if(window.anyenFairReturn==='pottery'&&window.anyenGifts&&window.anyenGifts.boothComplete)window.anyenGifts.boothComplete('pottery').then(r=>{const g=r&&r.status;if(g==='awarded')rmHint('🎁 '+r.giver+' gửi bạn '+((r.emoji||'')+' '+r.name).trim()+'. Bạn đã có phần quà từ nhà tài trợ trong Túi An Yên, theo dõi thông tin để nhận quà nhé');else if(g==='login')rmHint('☀️ Gốm mộc đã khô · đăng nhập bằng email để nhận quà cảm ơn từ Halan Cham')},()=>{})/* 29/11: đi từ gian Halan Cham ở hội chợ sang, nặn xong gốm là làm trọn hoạt động của gian */}render()},1000);render()}
      else if(a==='carry'&&window.anyenLite&&window.__gomLiteFire){const R=window.__gomLiteFire();pot.visible=false;sand.visible=false;lump.visible=true;lump.scale.set(1,.75,1);rmHint('🏺 Gốm nung xong · đã vào kho gốm');
        rmPanel.innerHTML='<p><b>🏺 '+R.name+' · áo gốm '+R.fired+'</b></p><div class="rm-gom-done"></div><p>Hỏa biến đã để lại trên gốm của bạn những sắc màu không lặp lại. Gốm đã vào kho gốm và Túi An Yên.</p><p class="rm-note">👐 Chạm khối đất để nặn gốm mới · 📜 chạm kệ để xem kho gốm</p>';
        if(R.img){R.img.style.cssText='display:block;max-width:180px;margin:4px auto';rmPanel.querySelector('.rm-gom-done').appendChild(R.img)}drawShelf();if(window.anyenFairReturn){const f=window.anyenFairReturn;rmHint('🏺 Gốm đã vào kho · đang về lại hội chợ…');setTimeout(()=>{if(roomOpen&&window.anyenFairReturn===f)roomBox.querySelector('[data-rm="back"]').click()},2600)}/* 29/11: bản nhẹ, khách từ gian Halan Cham: gốm vào kho xong tự về hội chợ */}
      else if(a==='again'){render()}
      else if(a==='carry'){const fr=window.anyenFairReturn||null;closeRoom();gom.fair=fr;gom.phase='carry';setGomCarry(true);refreshGomPill();say('🏺 Đội gốm ra bãi nung · Chạm nút bên dưới để đi');}}}
  // ---------------------------------------------------------------- Nhà Niệm · House of Mindfulness (Đ1)
  // Bản vẽ nội thất 11 × 11 × 6,2 m: gỗ trầm #4A3C2E, cột #261C14, đá bazan #4C4A43, chiếu cói #9E8969.
  // Cửa vòm Trăng (R 1,8 m) nhìn ra Hồ Niệm, giếng trời Oculus (R 1,8 m) rọi cột nắng xuống Đèn Thở ở tâm phòng.
  // Đèn Thở là PointLight duy nhất; toàn bộ lưới nội thất dưới 1.750 tam giác (window.__niem.tris() để kiểm).
  // 00 Gột bụi rồi chọn luồng: Solo (không vào kênh nào) hoặc Phiên 1+5 (kênh phiên riêng của lịch Healer, qua space-chat.js).
  // 01 Thở cùng Đèn Thở · 02 Khoảng Lặng 18 phút · 03 Lần chuỗi 108 hạt · 04 Bát Buông Bỏ (chữ chỉ ở trên máy, tan ngay, không lưu, không gửi) & Kệ 9 thẻ.
  // Không tạo kho vật phẩm: mốc lần chuỗi chỉ ghi nhẹ vào Nhật ký An Yên trên máy.
  function roomNhaNiem(st){
    const R=5.5,H=6.2,C={wood:'#4A3C2E',col:'#261C14',basalt:'#4C4A43',mat:'#9E8969',floor:'#3a2d21',brass:'#a6824b',pine:'#2f5a48',lampW:'#FFFDF5',lampG:'#D9A338'};
    const sc=st.sc,texs=[],offs=[];
    const on=(t,n,f,o)=>{t.addEventListener(n,f,o);offs.push(()=>t.removeEventListener(n,f,o))};
    const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9,side:THREE.DoubleSide},o||{}));
    const add=(geo,m,x,y,z,rx,ry)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(ry)o.rotation.y=ry;sc.add(o);return o};
    const tex=(w,h,draw,rep)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');draw(c,w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}texs.push(t);t.cv=cv;t.c=c;return t};
    const glow=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
    sc.background=new THREE.Color('#17120d');roomBox.classList.add('niem');
    // ---- ánh sáng: bán cầu dịu + nắng giếng trời (định hướng) + 1 PointLight Đèn Thở
    const LIGHT={hemi:.7,key:.9,lamp:4.2};st.hemi.color.set('#f3e2c2');st.hemi.groundColor.set('#2a2016');st.key.color.set('#ffe7bd');st.key.position.set(1.2,9,2.5);
    // ---- vỏ phòng: sàn ván, tường ván gỗ trầm, vách lam phía sau lưng (Đông-Bắc), trần có giếng trời
    const boards=(seam,rx,ry)=>tex(128,128,(c,w,h)=>{c.fillStyle=C.wood;c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle='rgba(20,12,6,'+(.04+Math.random()*.05)+')';c.fillRect(Math.random()*w,0,1+Math.random()*2,h)}c.fillStyle=seam;c.fillRect(0,0,3,h);c.fillRect(w/2,0,3,h)},[rx,ry]);
    const floorT=tex(128,128,(c,w,h)=>{c.fillStyle=C.floor;c.fillRect(0,0,w,h);for(let i=0;i<4;i++){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(0,i*32,w,2);c.fillStyle='rgba(255,230,190,.035)';c.fillRect(0,i*32+2,w,14)}},[6,6]);
    add(new THREE.PlaneGeometry(2*R,2*R),M('#fff',{map:floorT}),0,0,0,-Math.PI/2);
    add(new THREE.PlaneGeometry(2*R,H),M('#fff',{map:boards('#231910',11,1)}),-R,H/2,0,0,Math.PI/2);
    add(new THREE.PlaneGeometry(2*R,H),M('#fff',{map:boards('#231910',11,1)}),R,H/2,0,0,-Math.PI/2);
    const lamT=tex(64,64,(c,w,h)=>{c.fillStyle='#1c140d';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#3a2d20');g.addColorStop(.5,'#5a4632');g.addColorStop(1,'#3a2d20');c.fillStyle=g;c.fillRect(8,0,w-16,h)},[26,1]);
    add(new THREE.PlaneGeometry(2*R,H),M('#fff',{map:lamT}),0,H/2,R,0,Math.PI);
    // mặt tường Tây-Nam có lỗ tròn cửa vòm Trăng
    const MY=2.2,MR=1.8;{const s=new THREE.Shape();s.moveTo(-R,0);s.lineTo(R,0);s.lineTo(R,H);s.lineTo(-R,H);s.lineTo(-R,0);const hole=new THREE.Path();hole.absarc(0,MY,MR,0,Math.PI*2,true);s.holes.push(hole);
      const t=boards('#231910',1,1);t.repeat.set(1,1);add(new THREE.ShapeGeometry(s,8),M('#fff',{map:t}),0,0,-R)}
    add(new THREE.RingGeometry(MR,MR+.18,32),M(C.col),0,MY,-R+.02);
    // khung nhìn ra Hồ Niệm: mặt nước phẳng gương, rừng thông, sen trắng
    const viewT=tex(512,512,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h*.52);g.addColorStop(0,'#cfdcd6');g.addColorStop(1,'#f1e6cb');c.fillStyle=g;c.fillRect(0,0,w,h);
      c.fillStyle='#8fa596';c.beginPath();c.moveTo(0,250);for(let x=0;x<=w;x+=32)c.lineTo(x,226+Math.sin(x*.02)*14);c.lineTo(w,262);c.lineTo(0,262);c.fill();
      for(const [x,s,col] of [[70,1.25,'#29483a'],[130,.85,'#35574a'],[190,1,'#2c4b3e'],[330,1.15,'#29483a'],[392,.8,'#36584a'],[452,1.3,'#253f34']]){c.fillStyle=col;for(let k=0;k<3;k++){c.beginPath();c.moveTo(x,262-170*s+k*48*s);c.lineTo(x-34*s-k*10*s,262-90*s+k*40*s);c.lineTo(x+34*s+k*10*s,262-90*s+k*40*s);c.fill()}}
      g=c.createLinearGradient(0,262,0,h);g.addColorStop(0,'#7fa5a2');g.addColorStop(1,'#3c6466');c.fillStyle=g;c.fillRect(0,262,w,h-262);c.fillStyle='rgba(255,255,255,.18)';for(let k=0;k<9;k++)c.fillRect(60+k*41%380,290+k*22,90-k*5,2);
      for(const [x,y,r] of [[170,372,30],[330,410,38],[240,452,24],[400,350,20]]){c.fillStyle='#4f7d5c';c.beginPath();c.ellipse(x,y,r,r*.35,0,.3,Math.PI*2-.1);c.fill()}
      for(const [x,y] of [[178,360],[338,396]]){c.fillStyle='#fbfaf3';for(let k=-2;k<=2;k++){c.beginPath();c.ellipse(x+k*7,y-6,6,14,k*.35,0,Math.PI*2);c.fill()}c.fillStyle='#d8a73a';c.beginPath();c.arc(x,y-4,4,0,Math.PI*2);c.fill()}});
    add(new THREE.PlaneGeometry(9,9),new THREE.MeshBasicMaterial({map:viewT}),0,MY,-R-2.7);/* 04/12: lùi xa để có mặt hồ thật cho đèn hoa đăng trôi */
    add(new THREE.BoxGeometry(3.8,.4,.5),M(C.basalt),0,.2,-R+.25);/* bậu cửa đá bazan */
    // trần gỗ tối mở giếng trời tròn, đĩa trời sáng phía trên, xà và cột góc
    {const s=new THREE.Shape();s.moveTo(-R,-R);s.lineTo(R,-R);s.lineTo(R,R);s.lineTo(-R,R);s.lineTo(-R,-R);const hole=new THREE.Path();hole.absarc(0,0,MR,0,Math.PI*2,true);s.holes.push(hole);add(new THREE.ShapeGeometry(s,8),M(C.col),0,H,0,Math.PI/2)}
    add(new THREE.CircleGeometry(MR,16),new THREE.MeshBasicMaterial({color:'#fbf1d4'}),0,H+.35,0,Math.PI/2);
    for(const [w,d,x,z] of [[2*R,.35,0,-R+.18],[2*R,.35,0,R-.18],[.35,2*R,-R+.18,0],[.35,2*R,R-.18,0]])add(new THREE.BoxGeometry(w,.4,d),M(C.col),x,H-.2,z);
    for(const [x,z] of [[-R+.2,-R+.2],[R-.2,-R+.2],[-R+.2,R-.2],[R-.2,R-.2],[-2.6,-R+.2],[2.6,-R+.2]])add(new THREE.BoxGeometry(.4,H,.4),M(C.col),x,H/2,z);
    // ---- tâm phòng: chiếu cói, vũng nắng, cột nắng giếng trời, Đèn Thở trên bệ đá
    const matT=tex(64,64,(c,w,h)=>{c.fillStyle=C.mat;c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,45,25,.25)';for(let y=0;y<h;y+=4){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}c.fillStyle='rgba(255,240,200,.08)';for(let x=0;x<w;x+=8)c.fillRect(x,0,3,h)},[7,7]);
    add(new THREE.CircleGeometry(3.3,24),M('#fff',{map:matT}),0,.012,0,-Math.PI/2);
    const pool=add(new THREE.CircleGeometry(2.1,16),glow('#ffe2a0',.12),0,.022,0,-Math.PI/2);
    const beamCol=add(new THREE.CylinderGeometry(MR*.95,2.1,H,16,1,true),glow('#ffe6a8',.07),0,H/2,0);
    add(new THREE.CylinderGeometry(.32,.42,.55,8),M(C.basalt),0,.275,0);
    const lamp=add(new THREE.SphereGeometry(.2,10,7),new THREE.MeshStandardMaterial({color:'#ffffff',emissive:C.lampW,emissiveIntensity:.85,roughness:.4}),0,.86,0);
    const haloT=tex(64,64,(c,w)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,200,.9)');g.addColorStop(.35,'rgba(217,163,56,.35)');g.addColorStop(1,'rgba(217,163,56,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));halo.position.copy(lamp.position);halo.scale.setScalar(1.7);sc.add(halo);
    const light=new THREE.PointLight(C.lampG,LIGHT.lamp,12,1.5);light.position.set(0,1.05,0);sc.add(light);
    // ---- vòng tọa cụ 1 + 5: Healer (vàng đồng trầm) quay lưng ra cửa vòm Trăng, 5 khách (xanh thông trầm)
    const seats=[];for(let k=0;k<6;k++){const a=Math.PI+k*Math.PI/3,x=Math.sin(a)*2.4,z=Math.cos(a)*2.4,healer=k===0;
      const m=M(healer?C.brass:C.pine,{emissive:healer?'#7a5a24':'#1f4a3a',emissiveIntensity:0,roughness:.85});const s=add(new THREE.CylinderGeometry(.36,.4,.14,8),m,x,.08,z);s.userData={k,healer};seats.push(s)}
    const seatA=k=>Math.PI+k*Math.PI/3;
    st.blocks=(st.blocks||[]).concat([[-.45,-.45,.45,.45]]);/* 27/11: Đèn Thở giữa vòng: đi vòng, không xuyên qua */
    // nhân vật ngồi tọa thiền (kiết già) trên tọa cụ: thân áo + vạt chân là 1 Lathe, đầu là khối 20 mặt; mỗi người 68 tam giác
    const ROBE=['#b8873f','#5b7f6b','#8a6a8e','#4f6f86','#9a6b4f','#6f7d52'],SKIN=new THREE.Color('#e2b98f');
    const bodyG=new THREE.LatheGeometry([[.34,0],[.36,.08],[.2,.17],[.22,.42],[.07,.5]].map(([a,b])=>new THREE.Vector2(a,b)),6);
    const bodies=new THREE.InstancedMesh(bodyG,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.85,side:THREE.DoubleSide,emissive:'#2a1d10',emissiveIntensity:.35}),6),heads=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11,0),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.7,flatShading:true}),6);
    bodies.count=heads.count=0;sc.add(bodies,heads);
    // bệ Chuông Đồng ngay dưới bậu cửa, cạnh tọa cụ Healer
    add(new THREE.BoxGeometry(.5,.18,.5),M(C.basalt),.85,.09,-3.05);
    const bell=add(new THREE.LatheGeometry([[0,0],[.13,.01],[.21,.08],[.23,.19],[.215,.21]].map(([a,b])=>new THREE.Vector2(a,b)),8),M('#b88d45',{metalness:.65,roughness:.32}),.85,.18,-3.05);
    const wave=add(new THREE.RingGeometry(.95,1,24),glow('#ffd88a',0),0,.03,0,-Math.PI/2);
    // ---- Tường trái · Trạm 3: bảng lần chuỗi 108 hạt (1 InstancedMesh), số đếm giữa vòng, vòng sáng đồng
    const BY=2.35,BR=1.02,bx=-R+.08;
    add(new THREE.BoxGeometry(.06,2.9,2.9),M(C.col),-R+.03,BY,0);const board=add(new THREE.PlaneGeometry(2.66,2.66),M('#e9dcc0',{roughness:1}),bx,BY,0,0,Math.PI/2);
    const beadT=tex(64,64,(c,w)=>{const g=c.createRadialGradient(24,22,2,32,32,30);g.addColorStop(0,'#fff3dc');g.addColorStop(.45,'#d9b48a');g.addColorStop(1,'#6b4a2c');c.fillStyle=g;c.beginPath();c.arc(32,32,29,0,Math.PI*2);c.fill()});
    const beads=new THREE.InstancedMesh(new THREE.PlaneGeometry(.09,.09),new THREE.MeshBasicMaterial({map:beadT,alphaTest:.5,side:THREE.DoubleSide}),108);sc.add(beads);
    const dummy=new THREE.Object3D(),cDone=new THREE.Color('#f1c98a'),cTodo=new THREE.Color('#7a5638');
    const countT=tex(256,256,()=>{});const counter=add(new THREE.PlaneGeometry(1.1,1.1),new THREE.MeshBasicMaterial({map:countT,transparent:true}),bx+.01,BY,0,0,Math.PI/2);
    const beadRing=add(new THREE.RingGeometry(BR+.09,BR+.15,28),glow('#f2c46a',.12),bx+.02,BY,0,0,Math.PI/2);
    // ---- Tường phải · Trạm 4: kệ 9 thẻ, Bát Nước Buông Bỏ bằng đá bazan
    add(new THREE.BoxGeometry(.06,1.75,2.7),M(C.col),R-.03,3.0,0);
    const cardT=tex(128,72,(c,w,h)=>{c.fillStyle='#f4ead6';c.fillRect(0,0,w,h);c.fillStyle='rgba(120,90,50,.35)';c.fillRect(22,26,84,4);c.fillRect(32,42,64,4);c.strokeStyle='#c8a96a';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8)});
    const cards=new THREE.InstancedMesh(new THREE.PlaneGeometry(.66,.38),new THREE.MeshBasicMaterial({map:cardT,side:THREE.DoubleSide}),9);sc.add(cards);
    const cardPos=k=>[R-.09,3.45-Math.floor(k/3)*.5,(k%3-1)*.82];
    const drawCards=pick=>{for(let k=0;k<9;k++){const [x,y,z]=cardPos(k);dummy.position.set(x-(k===pick?.08:0),y,z);dummy.rotation.set(0,-Math.PI/2,0);dummy.scale.setScalar(k===pick?1.12:1);dummy.updateMatrix();cards.setMatrixAt(k,dummy.matrix);cards.setColorAt(k,new THREE.Color(k===pick?'#fff8e2':pick==null?'#b8ab92':'#6e6555'))}cards.instanceMatrix.needsUpdate=true;cards.instanceColor.needsUpdate=true};
    add(new THREE.BoxGeometry(1.1,.72,.9),M(C.col),R-.8,.36,0);
    const bowl=add(new THREE.LatheGeometry([[0,0],[.3,.02],[.46,.14],[.52,.3],[.5,.32]].map(([a,b])=>new THREE.Vector2(a,b)),10),M(C.basalt,{roughness:.75}),R-.8,.72,0);
    const waterT=tex(256,256,()=>{});const water=add(new THREE.CircleGeometry(.47,20),new THREE.MeshBasicMaterial({map:waterT}),R-.8,.72+.27,0);water.rotation.set(-Math.PI/2,0,-Math.PI/2);
    const ripple=add(new THREE.RingGeometry(.9,1,24),glow('#d8f0ee',0),R-.8,.72+.28,0,-Math.PI/2);
    // ---- 04/12 (người dùng chốt): ba hoạt động mới · Thiền hành quanh Đèn Thở · Vẽ vòng tròn Enso · Thả đèn hoa đăng trên Hồ Niệm (không thêm PointLight, không lưu lên máy chủ)
    // vòng 18 viên đá lát (r 3,75 m) để thiền hành, dấu hoa sen hiện dưới chân rồi mờ dần
    const WR=3.75,WN=18,stoneA=i=>Math.PI+i/WN*Math.PI*2;
    const stones=new THREE.InstancedMesh(new THREE.CircleGeometry(.26,7),M('#6a665c',{roughness:.95}),WN);for(let i=0;i<WN;i++){const a=stoneA(i);dummy.position.set(Math.sin(a)*WR,.016,Math.cos(a)*WR);dummy.rotation.set(-Math.PI/2,0,i*.7);dummy.scale.set(1,.82+(i%3)*.08,1);dummy.updateMatrix();stones.setMatrixAt(i,dummy.matrix)}sc.add(stones);
    const lotusT=tex(64,64,(c,w)=>{c.translate(32,34);for(const [a,l,col] of [[-1.15,20,'#f3c9d6'],[1.15,20,'#f3c9d6'],[-.55,25,'#f7dbe3'],[.55,25,'#f7dbe3'],[0,28,'#fbeef2']]){c.save();c.rotate(a);c.fillStyle=col;c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(10,-l*.5,0,-l);c.quadraticCurveTo(-10,-l*.5,0,4);c.fill();c.restore()}c.fillStyle='#e8c24a';c.beginPath();c.arc(0,0,4,0,7);c.fill()});
    const feet=[];for(let i=0;i<WN;i++){const f=add(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:lotusT,transparent:true,opacity:0,depthWrite:false}),0,.03,0,-Math.PI/2);f.visible=false;f.userData.t0=-1e9;feet.push(f)}
    // bàn viết thấp sát tường trái (gần cửa vào): giấy dó, nghiên mực, cọ; vòng Enso gần nhất treo trên vách phía trên
    const EX=-R+.55,EZ=3.3;add(new THREE.BoxGeometry(.7,.32,1.2),M(C.wood),EX,.16,EZ);add(new THREE.BoxGeometry(.06,.05,.12),M('#1d1712'),EX+.05,.345,EZ-.48);
    const brush=add(new THREE.CylinderGeometry(.012,.006,.26,5),M('#7a5a34'),EX+.22,.34,EZ-.42);brush.rotation.x=Math.PI/2;
    add(new THREE.CylinderGeometry(.38,.42,.12,8),M(C.pine),EX+.85,.06,EZ);
    const paperT=tex(512,512,()=>{}),scrollT=tex(256,384,()=>{});
    const paper=add(new THREE.PlaneGeometry(.56,.56),M('#fff',{map:paperT,roughness:1,side:THREE.FrontSide}),EX,.325,EZ+.12,-Math.PI/2);paper.rotation.z=Math.PI/2;
    add(new THREE.BoxGeometry(.04,1.5,1.0),M(C.col),-R+.03,2.25,EZ);const scroll=add(new THREE.PlaneGeometry(.86,1.3),new THREE.MeshBasicMaterial({map:scrollT}),-R+.07,2.25,EZ,0,Math.PI/2);
    const paperBase=(c,w,h)=>{c.fillStyle='#f3ead6';c.fillRect(0,0,w,h);for(let i=0;i<220;i++){c.fillStyle='rgba(150,120,80,'+(Math.random()*.06)+')';c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1)}};
    const clearPaper=()=>{paperBase(paperT.c,512,512);paperT.needsUpdate=true};
    const drawScroll=img=>{const c=scrollT.c;paperBase(c,256,384);c.fillStyle='#4a3a2a';c.fillRect(0,0,256,10);c.fillRect(0,374,256,10);if(img)c.drawImage(img,8,50,240,240);else{c.fillStyle='rgba(60,45,30,.35)';c.textAlign='center';c.font='italic 18px Georgia,serif';c.fillText('Enso của bạn',128,180);c.fillText('sẽ treo ở đây',128,206)}
      c.fillStyle='#b8352a';c.fillRect(196,318,30,30);c.fillStyle='#f3ead6';c.font='bold 16px Georgia,serif';c.textAlign='center';c.fillText('念',211,339);scrollT.needsUpdate=true};
    clearPaper();drawScroll(null);{const u=LS('yen_niem_enso');if(u&&/^data:image\/png;base64,/.test(u)){const im=new Image();im.onload=()=>{if(st.run)drawScroll(im)};im.src=u}}
    // Hồ Niệm ngoài cửa vòm Trăng: mặt nước thật để đèn hoa đăng trôi ra
    const lakeW=add(new THREE.PlaneGeometry(9,2.6),new THREE.MeshStandardMaterial({color:'#7fa5a2',emissive:'#3c6466',emissiveIntensity:.35,roughness:.2}),0,.16,-R-1.35,-Math.PI/2);
    const flameT=tex(32,32,(c,w)=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,240,190,1)');g.addColorStop(.4,'rgba(255,170,70,.6)');g.addColorStop(1,'rgba(255,150,50,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
    const lanterns=[];const lanternMesh=col=>{const g=new THREE.Group(),pm=M(col,{emissive:'#ffb070',emissiveIntensity:.25,roughness:.8});const base=new THREE.Mesh(new THREE.CylinderGeometry(.13,.14,.04,6),M('#7a9a5a'));g.add(base);
      for(let i=0;i<6;i++){const a=i/6*Math.PI*2,p=new THREE.Mesh(new THREE.ConeGeometry(.055,.16,4),pm);p.position.set(Math.cos(a)*.07,.08,Math.sin(a)*.07);p.rotation.set(Math.sin(a)*.45,0,-Math.cos(a)*.45);g.add(p)}
      const cd=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.06,5),M('#f6efe0'));cd.position.y=.05;g.add(cd);const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:flameT,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));fl.position.y=.12;fl.scale.setScalar(.22);g.add(fl);g.userData.fl=fl;return g};
    const NGUYEN=['Bình an cho gia đình','Sức khỏe cho người thương','Mình dịu dàng với mình hơn','Biết ơn những gì đang có','Hồi hướng cho muôn loài'];
    function releaseLantern(wish){if(lanterns.length>=5){const o=lanterns.shift();sc.remove(o.g)}const g=lanternMesh(['#f7d6df','#fbf3ea','#f3c9a8'][lanterns.length%3]);g.position.set(0,.42,-R+.25);g.scale.setScalar(1.6);sc.add(g);
      lanterns.push({g,t0:performance.now(),dx:(Math.random()-.5)*1.6,ph:Math.random()*6});S.denWish=wish;softBell();splash();goView('den');
      if(!S.denJ){S.denJ=1;journal('Thả một đèn hoa đăng trên Hồ Niệm')}rmHint('🪷 Đèn hoa đăng đang trôi ra Hồ Niệm · lời nguyện chỉ ở trong lòng bạn');render()}
    // Enso: giữ nút (hoặc giữ tay trên giấy) khi thở ra, thả tay là dừng nét; tròn hay hở đều là một vòng Enso
    let ensoRnd=Math.random;const E={on:false,done:false,a:0,last:0,a0:0,seed:0};
    function ensoStart(){if(E.done){clearPaper();E.done=false}if(E.on)return;E.on=true;E.t0=performance.now();E.a0=-Math.PI*.65+(Math.random()-.5)*.4;E.a=0;E.last=0;E.seed=Math.random()*9;E.r=150+Math.random()*20;clearPaper();if(S.tab!=='enso'){S.tab='enso';render()}}
    function ensoStroke(a1){const c=paperT.c,cx=256,cy=256;for(let a=E.last;a<a1;a+=.006){const p=a/(Math.PI*2),ang=E.a0+a,rr=E.r+Math.sin(a*2.3+E.seed)*7+Math.sin(a*5.1+E.seed*2)*3,w=30*(1-p*.55)+Math.sin(a*7+E.seed)*3,x=cx+Math.cos(ang)*rr,y=cy+Math.sin(ang)*rr,nx=Math.cos(ang),ny=Math.sin(ang);
        for(let k=0;k<14;k++){const off=(k/13-.5)*w;if(p>.55&&ensoRnd()<(p-.55)*1.6*(.4+Math.abs(off)/w))continue;c.fillStyle='rgba(24,18,14,'+(.5+ensoRnd()*.3)+')';c.beginPath();c.arc(x+nx*off,y+ny*off,1.6+ensoRnd()*1.4,0,7);c.fill()}}E.last=a1;paperT.needsUpdate=true}
    function ensoEnd(){if(!E.on)return;E.on=false;const full=E.a/(Math.PI*2);if(full<.2){clearPaper();rmHint('🖌 Nét còn ngắn · giữ lâu hơn một hơi thở ra nhé');render();return}
      E.done=true;const out=document.createElement('canvas');out.width=out.height=256;out.getContext('2d').drawImage(paperT.image,0,0,256,256);drawScroll(out);try{LS('yen_niem_enso',out.toDataURL('image/png'))}catch(e){}
      strike(523,2.4,.03,[[1,1],[2,.25]]);if(!S.ensoJ){S.ensoJ=1;journal('Vẽ một vòng Enso bằng một hơi thở ra')}S.ensoMsg=full>.97?'Vòng tròn khép lại, trọn một hơi thở.':full>.75?'Vòng tròn hở một chút, chỗ hở là khoảng để hơi thở đi qua.':'Một nét cong ngắn, cũng là một vòng Enso của phút này.';render()}
    on(rmPanel,'pointerdown',e=>{if(e.target.closest&&e.target.closest('[data-nm="enso-hold"]')){e.preventDefault();ensoStart()}});/* 04/12 (người dùng góp ý): giữ ngón thẳng trên tờ giấy dó cũng vẽ được, không cần tìm nút */on(rmCanvas,'pointerdown',e=>{if(S.tab!=='enso'||!S.entered)return;const rc=rmCanvas.getBoundingClientRect(),p=new THREE.Vector2((e.clientX-rc.left)/rc.width*2-1,-(e.clientY-rc.top)/rc.height*2+1),ray=new THREE.Raycaster();ray.setFromCamera(p,st.cam);if(ray.intersectObject(paper,true).length)ensoStart()});on(window,'pointerup',()=>ensoEnd());on(window,'pointercancel',()=>ensoEnd());
    // Thiền hành: mỗi hơi thở một bước sang viên đá kế tiếp
    function startWalk(){stopAct(true,true);const W=st.walk;let i0=0;if(W){let best=1e9;for(let i=0;i<WN;i++){const a=stoneA(i),d=Math.hypot(W.x-Math.sin(a)*WR,W.z-Math.cos(a)*WR);if(d<best){best=d;i0=i}}if(W.sit&&W.stand)W.stand()}
      const a={kind:'walk',i:i0,n:0,ph:0,t0:Date.now()};S.act=a;S.tab='walk';brEl.hidden=false;brTxt.textContent='Đi tới viên đá đầu tiên';goView('walk');softBell();
      const go=i=>{const W2=st.walk,an=stoneA(i);if(W2&&W2.goTo)W2.goTo(Math.sin(an)*WR,Math.cos(an)*WR)};go(i0);
      a.iv=setInterval(()=>{if(S.act!==a)return;a.ph^=1;if(a.ph===1){brTxt.textContent='Hít vào · đứng yên';return}a.i=(a.i+1)%WN;a.n++;go(a.i);brTxt.textContent='Thở ra · bước · '+a.n+'/'+WN;strike(392,1.6,.015,[[1,1],[2,.2]]);
        setTimeout(()=>{if(S.act!==a)return;const f=feet[a.n%WN],an=stoneA(a.i);f.position.set(Math.sin(an)*WR,.03,Math.cos(an)*WR);f.rotation.z=-an;f.visible=true;f.userData.t0=performance.now()},1100);
        if(a.n>=WN){clearInterval(a.iv);setTimeout(()=>{if(S.act!==a)return;S.act=null;brEl.hidden=true;bellSound();journal('Thiền hành một vòng quanh Đèn Thở');S.tab='walkDone';render()},1800)}else if(S.tab==='walk'&&a.n%3===0)render()},2600);render()}
    rTap(st,stones,()=>{if(preWash())return;if(S.act&&S.act.kind==='walk'){stopAct(false);return}S.tab='walk';goView('walk');render()});
    {const et=()=>{if(preWash())return;if(S.tab!=='enso'){S.tab='enso';goView('enso');render();rmHint('🖌 Thở ra và giữ ngón trên tờ giấy để vẽ, hết hơi thì thả tay')}};rTap(st,paper,et);rTap(st,scroll,et)}
    rTap(st,lakeW,()=>{if(preWash())return;S.tab='den';goView('den');render()});
    st.tick.push(()=>{const now=performance.now();if(E.on){E.a=Math.min(Math.PI*2*1.02,(now-E.t0)/1000*Math.PI*2/3.6);ensoStroke(E.a)}
      for(const f of feet){if(!f.visible)continue;const u=(now-f.userData.t0)/1000;if(u>12){f.visible=false;continue}f.material.opacity=u<.5?u*2*.95:.95*(1-(u-.5)/11.5);f.scale.setScalar(.6+Math.min(1,u*1.5)*.5)}
      for(let i=lanterns.length-1;i>=0;i--){const L=lanterns[i],u=(now-L.t0)/1000,g=L.g;if(u<2.2){const k=u/2.2,e=k*k*(3-2*k);g.position.set(0,.42+(.18-.42)*e+Math.sin(k*Math.PI)*.12,-R+.25+(-R-.35-(-R+.25))*e)}
        else{const v=u-2.2;g.position.set(L.dx*(1-Math.exp(-v/12))+Math.sin(v*.35+L.ph)*.08,.18+Math.sin(v*1.3+L.ph)*.012,-R-.35-v*.04);g.rotation.y=v*.05+L.ph;const far=Math.max(0,(v-40)/12);g.scale.setScalar(Math.max(.01,1.6*(1-far)));if(far>=1){sc.remove(g);lanterns.splice(i,1);continue}}
        const fl=g.userData.fl;fl.scale.setScalar(.2+Math.sin(now/90+L.ph*9)*.025+Math.sin(now/37)*.01)}});
    // ---- 04/12 (người dùng góp ý): bồn đá Gột bụi đặt ngay cạnh cửa vào, vừa vào là thấy; rửa tay là tùy ý, không chặn các hoạt động khác
    const BX=-1.1,BZ=2.6;add(new THREE.BoxGeometry(.8,.5,.55),M(C.basalt,{roughness:.8}),BX,.25,BZ);const bW=add(new THREE.PlaneGeometry(.66,.41),new THREE.MeshStandardMaterial({color:'#6f9ea2',roughness:.1,emissive:'#29474b',emissiveIntensity:.4}),BX,.505,BZ,-Math.PI/2);
    add(new THREE.BoxGeometry(.08,.9,.08),M(C.wood),BX+.5,.45,BZ+.1);const pipe=add(new THREE.CylinderGeometry(.03,.03,.5,6),M('#8a9a52'),BX+.3,.86,BZ+.1);pipe.rotation.z=1.35;
    const stream=add(new THREE.CylinderGeometry(.008,.008,.34,4),new THREE.MeshBasicMaterial({color:'#dff3f2',transparent:true,opacity:.7}),BX+.07,.68,BZ+.1);
    const ladle=add(new THREE.CylinderGeometry(.05,.04,.06,6),M('#a8865a'),BX-.22,.54,BZ);const lh=add(new THREE.CylinderGeometry(.008,.008,.3,4),M('#a8865a'),BX-.12,.56,BZ-.12);lh.rotation.x=1.3;
    const washRing=add(new THREE.RingGeometry(.62,.7,20),glow('#ffe2a0',.3),BX,.02,BZ,-Math.PI/2);
    rHit(st,BX,.5,BZ,1.0,.9,.8,()=>{splash();setTimeout(bamboo,700);S.washed=true;washRing.visible=false;bW.userData.t0=performance.now();rmHint('🙏 Bụi đường đã lắng · mời bạn chạm Đèn Thở hay đi quanh vòng đá');journalOnce()});
    let washedJ=false;const journalOnce=()=>{if(washedJ)return;washedJ=true};
    st.tick.push(t=>{stream.scale.y=1+Math.sin(t*20)*.05;washRing.material.opacity=.15+.2*(.5+.5*Math.sin(t*2.4));const u=(performance.now()-(bW.userData.t0||-1e9))/1000;bW.material.emissiveIntensity=.4+(u<2?(1-u/2)*.8:0)});
    st.blocks=(st.blocks||[]).concat([[BX-.45,BZ-.32,BX+.6,BZ+.35]]);
    // ---- âm thanh
    const ac=audio();
    const knock=()=>{strike(1150,.09,.07,[[1,1],[1.6,.4]]);strike(380,.14,.05,[[1,1]])};
    const bellSound=()=>{strike(196,10,.15,[[1,1],[2.76,.4],[5.4,.14],[1.5,.18]]);bell.userData.ring=performance.now();wave.userData.t0=performance.now()};
    const softBell=()=>strike(392,7,.07,[[1,1],[2.76,.3],[5.4,.1]]);
    let noiseBuf=null;const noise=()=>{if(noiseBuf||!ac)return noiseBuf;const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}return noiseBuf=b};
    const splash=()=>{if(!ac)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;s.buffer=noise();f.type='bandpass';f.frequency.value=1400;f.Q.value=.8;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.15);g.gain.exponentialRampToValueAtTime(.001,t+1.6);s.connect(f).connect(g).connect(ac.destination);s.start(t);s.stop(t+1.7);[0,.35,.8].forEach(d=>setTimeout(()=>strike(1900+Math.random()*700,.25,.012,[[1,1]]),300+d*1000))};
    const bamboo=()=>[[523,0],[659,180],[587,420],[784,700]].forEach(([f,d])=>setTimeout(()=>strike(f,.9,.035,[[1,1],[2.7,.25],[4.1,.08]]),d));
    let amb=null;
    function ambientOn(){if(amb||!ac)return;const g=ac.createGain(),t=ac.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+5);g.connect(ac.destination);
      const mk=(type,freq,q,vol)=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();s.buffer=noise();s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;v.gain.value=vol;s.connect(f).connect(v).connect(g);s.start();return {s,v}};
      const wind=mk('lowpass',420,.4,.22),wat=mk('bandpass',900,.7,.05);const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.07;lg.gain.value=.1;lfo.connect(lg).connect(wind.v.gain);lfo.start();
      const drip=setInterval(()=>{if(Math.random()<.5)strike(1700+Math.random()*900,.3,.006,[[1,1]])},2600);amb={g,srcs:[wind.s,wat.s,lfo],drip}}
    function ambientOff(){if(!amb)return;const a=amb;amb=null;clearInterval(a.drip);try{const t=ac.currentTime;a.g.gain.cancelScheduledValues(t);a.g.gain.setValueAtTime(a.g.gain.value,t);a.g.gain.linearRampToValueAtTime(0,t+1.2)}catch(e){}setTimeout(()=>{for(const s of a.srcs)try{s.stop()}catch(e){}a.g.disconnect()},1400)}
    // ---- góc nhìn từng trạm (trượt mềm)
    const VIEWS={overview:[0,1.4,.6,0,.2,4.3],gate:[0,2.1,-3.2,0,.06,3.6],beads:[-R+.1,BY,0,Math.PI/2,.02,2.9],cards:[R-.1,2.95,0,-Math.PI/2,.04,2.7],bowl:[R-.8,1.0,0,-Math.PI/2,.62,2.1],walk:[0,.3,-.4,0,.8,6.0],enso:[-R+.55,.5,3.3,Math.PI/2,.68,1.7],den:[0,.5,-R-.9,0,.3,4.0]};
    let tw=null;function goView(k){if(k==='seat'||k==='seatH'){const a=seatA(S.mySeat==null?3:S.mySeat);VIEWS.seat=[0,.45,0,a,.62,4.4];/* sau lưng mình, cao vừa đủ thấy cả vòng tọa cụ */k='seat'}const v=VIEWS[k];tw={a:[st.target.x,st.target.y,st.target.z,st.yaw,st.pitch,st.dist],b:v,t0:performance.now()};st.yawC=v[3];/* 04/12: cận cảnh bàn Enso và mặt hồ hoa đăng: giữ máy quay ở góc này tới khi bước đi */if(k==='enso'||k==='den')st.camOv=true;else if(k==='walk')st.camOv=false}
    st.minD=1.8;st.maxD=4.5;st.target.set(0,1.6,-1.2);st.yaw=0;st.pitch=.1;st.dist=4.4;goView('gate');
    // ---- trạng thái
    const S={entered:false,mode:'solo',pending:false,healer:false,healerHere:false,people:0,mySeat:3,occ:{},therapist:null,me:null,list:[],act:null,tab:'home',beads:0,mark:{},card:null,rel:null,dim:0,quiet:false};
    const BREATH={'446':[4,4,6],'478':[4,7,8]};
    const STATE_LINES={khoi:['Khởi','Hôm nay cần một cú đẩy nhẹ để bắt đầu.'],giao:['Giao','Hôm nay cần sự ấm áp và kết nối.'],an:['An','Hôm nay cần buông căng thẳng và ngủ yên.'],hoa:['Hoa','Hôm nay đang ổn, hãy sáng tạo và lan toả.'],tinh:['Tịnh','Hôm nay cần lắng xuống và hạ nhiệt.']};
    const ansense=()=>{try{const r=JSON.parse(localStorage.getItem('anyen-ansense-v1')||'{}').result;return r&&STATE_LINES[r.state]?r.state:null}catch(e){return null}};
    const CARDS=[['Thở ra dài hơn hít vào. Thế là đủ cho phút này.',['an','tinh']],['Buông một điều nhỏ. Bàn tay nhẹ thì lòng cũng nhẹ.',['tinh']],['Uống một ngụm nước thật chậm, cảm nhận nó đi qua.',['tinh','an']],
      ['Đặt một ý định nhỏ cho hôm nay, rồi bước bước đầu tiên.',['khoi']],['Đứng dậy, vươn vai, để ánh sáng chạm vào mặt.',['khoi']],['Gửi một lời cảm ơn cho một người, dù chỉ một dòng.',['giao']],
      ['Đặt tay lên ngực và nói thầm: mình đang ở đây với mình.',['giao','an']],['Nhìn một vật quen như thể lần đầu bạn thấy nó.',['hoa']],['Điều đang có mặt bây giờ là đủ để bắt đầu.',['hoa','khoi']]];
    const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
    const today=()=>new Date().toLocaleDateString('sv');
    const journal=(quote)=>{window.dispatchEvent(new CustomEvent('anyen-journal-add',{detail:{lake:'Niệm',title:'🕯️ Nhà Niệm',quote,at:Date.now()}}))};
    const inSession=()=>S.mode==='session';
    const send=p=>{if(inSession()&&S.healer&&window.anyenSpaceChat)window.anyenSpaceChat.send(p)};
    // ---- 108 hạt
    function drawBeads(){const cur=S.beads%108;for(let k=0;k<108;k++){const a=k/108*Math.PI*2;dummy.position.set(bx+.015,BY+Math.cos(a)*BR,-Math.sin(a)*BR);dummy.rotation.set(0,Math.PI/2,0);dummy.scale.setScalar(k===cur?1.45:1);dummy.updateMatrix();beads.setMatrixAt(k,dummy.matrix);beads.setColorAt(k,k<cur||(S.beads&&cur===0&&S.full)?cDone:cTodo)}beads.instanceMatrix.needsUpdate=true;beads.instanceColor.needsUpdate=true;
      const c=countT.c;c.clearRect(0,0,256,256);c.fillStyle='rgba(250,244,230,.92)';c.beginPath();c.arc(128,128,96,0,Math.PI*2);c.fill();c.strokeStyle='#a6824b';c.lineWidth=4;c.stroke();c.fillStyle='#3a2a1c';c.textAlign='center';c.font='600 72px Cambria,Noto Serif,Georgia, serif';c.fillText(String(S.full&&cur===0?108:cur),128,138);c.font='600 22px system-ui, sans-serif';c.fillStyle='#8c6a34';c.fillText('HẠT LÀNH',128,178);countT.needsUpdate=true}
    function bead(){S.beads++;S.full=false;knock();const n=S.beads%108||108;if(n===108)S.full=true;
      if(n===18||n===54||n===108){beadRing.userData.t0=performance.now();setTimeout(()=>strike(n===108?262:330,4,.05,[[1,1],[2,.3],[3,.12]]),120);
        const key=Math.floor((S.beads-1)/108)+':'+n;if(!S.mark[key]){S.mark[key]=1;journal('Lần chuỗi '+n+' hạt theo hơi thở'+(n===108?' · tròn một vòng':''));rmHint('📿 '+n+' hạt · đã ghi nhẹ vào Nhật ký An Yên')}}
      drawBeads();if(S.tab==='beads')render()}
    // ---- Bát Buông Bỏ: chữ chỉ nằm trong biến tạm, vẽ lên mặt nước rồi tan; không lưu, không gửi đi đâu
    const textCv=document.createElement('canvas');textCv.width=textCv.height=256;
    function paintWater(p){const c=waterT.c;let g=c.createRadialGradient(128,128,10,128,128,130);g.addColorStop(0,'#6f9ea2');g.addColorStop(1,'#29474b');c.fillStyle=g;c.fillRect(0,0,256,256);
      if(S.rel){const k=Math.max(0,p);for(let y=0;y<256;y+=3){const dx=Math.sin(y*.09+k*16)*k*k*30,dy=Math.sin(k*9+y*.05)*k*6;c.globalAlpha=Math.max(0,Math.min(1,(p<0?1+p/0.4:1)-k*1.05));c.drawImage(textCv,0,y,256,3,dx,y+dy,256,3)}c.globalAlpha=1}
      c.strokeStyle='rgba(230,248,246,.25)';c.lineWidth=2;for(let i=0;i<3;i++){const r=((performance.now()/40+i*40)%130);c.beginPath();c.arc(128,128,r,0,Math.PI*2);c.stroke()}waterT.needsUpdate=true}
    function release(text){text=String(text||'').trim().slice(0,80);if(!text||S.rel)return;const c=textCv.getContext('2d');c.clearRect(0,0,256,256);c.fillStyle='#fbf6e8';c.textAlign='center';c.font='italic 21px Cambria,Noto Serif,Georgia, serif';
      const words=text.split(/\s+/),lines=[];let ln='';for(const w of words){const t=ln?ln+' '+w:w;if(c.measureText(t).width>186&&ln){lines.push(ln);ln=w}else ln=t}if(ln)lines.push(ln);lines.slice(0,5).forEach((l,i,a)=>c.fillText(l,128,128-(a.length-1)*13+i*26+7));
      text=null;S.rel={t0:performance.now()};splash();goView('bowl');ripple.userData.t0=performance.now()+1400}
    // ---- Kệ 9 thẻ: mỗi ngày một thẻ, ưu tiên khớp trạng thái AnSense
    function drawCard(){const d=today();let saved=null;try{saved=JSON.parse(LS('yen_niem_the')||'null')}catch(e){}
      if(saved&&saved.d===d&&CARDS[saved.i]){S.card=saved.i;S.cardAgain=true}else{const stt=ansense(),pool=CARDS.map((c,i)=>i).filter(i=>!stt||CARDS[i][1].includes(stt));S.card=pool[Math.floor(Math.random()*pool.length)];S.cardAgain=false;LS('yen_niem_the',JSON.stringify({d,i:S.card}))}
      drawCards(S.card);strike(880,1.2,.025,[[1,1],[2,.2]]);goView('cards')}
    // ---- Thở cùng Đèn Thở · Khoảng Lặng 18 phút
    const brEl=roomBox.querySelector('#roomBreath'),brTxt=brEl.querySelector('span');
    st.busy=()=>!!S.act;st.stop=()=>stopAct();
    function stopAct(remote,silent){const a=S.act;if(!a)return;S.act=null;if(a.iv)clearInterval(a.iv);brEl.hidden=true;brTxt.textContent='';setQuiet(false);ambientOff();if(!remote&&a.shared)send({k:'stop'});if(!silent&&a.kind==='breath')rmHint('🕯️ Đã thở '+Math.max(1,Math.round((Date.now()-a.t0)/60000))+' phút cùng Đèn Thở');render()}
    function startBreath(p,m,el,remote){stopAct(true,true);S.act={kind:'breath',p:BREATH[p]?p:'446',m:[3,6,10].includes(+m)?+m:3,t0:Date.now()-(el||0)*1000,ph:-1,shared:inSession()&&S.healer&&!remote};
      if(S.act.shared)send({k:'breath',p:S.act.p,m:S.act.m,el:0});brEl.hidden=false;goView(S.healer&&inSession()?'seatH':'seat');softBell();S.tab='breath';render()}
    function startSilence(el,remote){stopAct(true,true);S.act={kind:'silence',m:18,t0:Date.now()-(el||0)*1000,bells:{},shared:inSession()&&S.healer&&!remote};if(S.act.shared)send({k:'silence',el:0});
      ambientOn();goView(S.healer&&inSession()?'seatH':'seat');S.tab='silence';render();setQuiet(true)}
    function tickAct(){const a=S.act;if(!a)return 0;if(a.kind==='walk')return .5+.5*Math.sin(Date.now()/1000*Math.PI*2/5.2);const el=(Date.now()-a.t0)/1000;
      if(a.kind==='silence'){for(const [m,k] of [[0,'a'],[9,'b'],[18,'c']])if(el>=m*60&&!a.bells[k]){a.bells[k]=1;bellSound()}
        if(el>=18*60){S.act=null;ambientOff();setQuiet(false);S.tab='silenceDone';render()}return .5+.5*Math.sin(el*2*Math.PI/10)}
      const pat=BREATH[a.p],cyc=pat[0]+pat[1]+pat[2];if(el>=a.m*60){S.act=null;brEl.hidden=true;bellSound();S.tab='breathDone';render();return 0}
      const u=el%cyc;let ph,left,b;if(u<pat[0]){ph=0;left=pat[0]-u;b=u/pat[0]}else if(u<pat[0]+pat[1]){ph=1;left=pat[0]+pat[1]-u;b=1}else{ph=2;left=cyc-u;b=1-(u-pat[0]-pat[1])/pat[2]}
      b=b*b*(3-2*b);if(ph!==a.ph){a.ph=ph;strike([330,392,262][ph],2.2,.02,[[1,1],[2,.2]])}brTxt.textContent=['Hít vào','Giữ hơi','Thở ra'][ph]+' · '+Math.ceil(left);return b}
    // ---- giao diện tự ẩn trong Khoảng Lặng (chạm màn hình để hiện lại 3 giây)
    let peekT=0;function setQuiet(v){S.quiet=v;roomBox.classList.toggle('niem-quiet',v);document.body.classList.toggle('niem-quiet',v);if(v)peek()}
    function peek(){roomBox.classList.add('peek');clearTimeout(peekT);peekT=setTimeout(()=>roomBox.classList.remove('peek'),3000)}
    on(roomBox,'pointerdown',()=>{if(S.quiet)peek()});
    // ---- Phiên 1+5: dùng kênh phiên riêng của Lịch trị liệu (space-chat.js xin chỗ anyen_space_enter → anyen:sp:nha_niem__s<phiên>)
    let pendT=0;
    function chooseSolo(note){S.mode='solo';S.pending=false;S.healer=false;S.healerHere=false;S.people=0;S.list=[];S.therapist=null;if(S.mySeat==null||S.mySeat===0)S.mySeat=3;clearTimeout(pendT);window.dispatchEvent(new CustomEvent('anyen-space',{detail:{space:'solo:nha_niem'}}));if(note)rmHint(note);litSeats();render()}
    function chooseSession(){S.pending=true;render();window.dispatchEvent(new CustomEvent('anyen-space',{detail:{space:'room:nha_niem'}}));clearTimeout(pendT);pendT=setTimeout(()=>{if(S.pending)chooseSolo('Chưa kết nối được phiên 1+5 · bạn đang ở chế độ Solo')},12000)}
    on(window,'anyen-space-result',e=>{const d=e.detail||{};if(d.id!=='nha_niem'||!S.entered)return;
      if(d.ok&&d.session){const was=inSession();S.mode='session';S.pending=false;clearTimeout(pendT);S.healer=!!d.healer;S.therapist=d.therapist||null;if(d.me)S.me=d.me;if(!was){S.list=[];S.colSent=false;S.mySeat=S.healer?0:null}if(!was){rmHint(S.healer?'🌿 Bạn dẫn phiên 1+5 · chuông và nhịp thở của bạn vang tới cả phòng':'🌿 Đã vào phiên 1+5 cùng Healer');goView(S.healer?'seatH':'seat')}litSeats();render();return}
      if(!S.pending&&!inSession())return;const was=inSession();
      const why=d.ok?(was?'Phiên 1+5 đã kết thúc · bạn tiếp tục Solo':'Bạn chưa có phiên 1+5 nào đang diễn ra ở Nhà Niệm · đặt lịch Healer ở trang Lịch trị liệu'):d.reason==='guest'||d.reason==='auth'?'Đăng nhập thành viên và đặt lịch Healer để vào phiên 1+5':d.reason==='session'?'Đang có phiên riêng ở đây · bạn trải nghiệm Solo, không phiên nào thấy bạn':d.reason==='full'?'Phiên đã đủ người · bạn trải nghiệm Solo':'Chưa vào được phiên · bạn đang ở chế độ Solo';
      if(was&&S.act&&!S.act.shared)stopAct(true,true);chooseSolo(why);S.sessNote=why;render()});
    on(window,'anyen-space-people',e=>{const d=e.detail||{};if(d.id!=='nha_niem'||!inSession())return;const grew=(d.n||0)>S.people;S.people=d.n||0;S.healerHere=!!d.healer;if(d.me)S.me=d.me;if(Array.isArray(d.list))S.list=d.list.slice(0,8);litSeats();if(S.tab!=='bowl')render();
      if(grew&&S.healer&&S.act&&S.act.shared){const el=(Date.now()-S.act.t0)/1000;send(S.act.kind==='breath'?{k:'breath',p:S.act.p,m:S.act.m,el}:{k:'silence',el})}});
    on(window,'anyen-space-room',e=>{const m=e.detail||{};if(!inSession()||!m.fromHealer)return;const el=Math.max(0,Math.min(1200,+m.el||0));
      if(m.k==='bell')bellSound();else if(m.k==='breath')startBreath(String(m.p),+m.m,el,true);else if(m.k==='silence')startSilence(el,true);else if(m.k==='stop')stopAct(true)});
    // Healer luôn ở tọa cụ 0. Khách giữ chỗ bằng cờ c; hai người cùng chọn một chỗ thì ai vào trước giữ chỗ, người sau tự sang chỗ trống kế tiếp.
    function claim(k){S.mySeat=k;if(inSession()&&window.anyenSpaceChat&&window.anyenSpaceChat.meta)window.anyenSpaceChat.meta({c:k,col:myRobe()})}
    function seatPeople(){const occ={};if(!S.entered){S.occ=occ;drawPeople();return}
      if(!inSession()){occ[S.mySeat==null?3:S.mySeat]={id:'me',name:'Bạn',me:true}}
      else{const list=S.list.slice().sort((x,y)=>(x.t||0)-(y.t||0)||String(x.id).localeCompare(String(y.id)));
        for(const p of list){const healer=S.therapist&&p.id===S.therapist,k=healer?0:p.c;if(k==null||(k===0&&!healer)||occ[k])continue;occ[k]={id:p.id,name:p.name||'Một người bạn',healer,me:p.id===S.me,col:p.col||null}}
        if(S.healer){if(!occ[0]||!occ[0].me){occ[0]={id:S.me,name:'Bạn',healer:true,me:true}}if(S.mySeat!==0||!S.colSent){S.colSent=true;claim(0)}}
        else{const mine=Object.entries(occ).find(([k,o])=>o.me);if(mine)S.mySeat=+mine[0];else if(S.list.length){/* chờ danh sách có mặt rồi mới chọn chỗ */const free=[1,2,3,4,5].filter(k=>!occ[k]),k=free.includes(S.mySeat)?S.mySeat:free[0];if(k!=null){claim(k);occ[k]={id:S.me,name:'Bạn',me:true}}}}}
      S.occ=occ;drawPeople()}
    function drawPeople(){let n=0;for(let k=0;k<6;k++){const o=S.occ[k];seats[k].material.emissiveIntensity=o?(o.me?.9:.45):0;if(!o||(o.me&&st.walk))continue;/* mình đã có nhân vật đi lại, không vẽ thêm hình ngồi */const a=seatA(k);
        dummy.position.set(Math.sin(a)*2.4,.15,Math.cos(a)*2.4);dummy.rotation.set(0,a+Math.PI,0);dummy.scale.set(1.2,1,.95);dummy.updateMatrix();bodies.setMatrixAt(n,dummy.matrix);bodies.setColorAt(n,new THREE.Color(o.me?myRobe():o.col||(o.healer||k===0?ROBE[0]:ROBE[k])));/* màu áo mỗi người tự chọn, gửi qua presence */
        dummy.position.y=.15+.6;dummy.scale.set(1,1.12,1);dummy.updateMatrix();heads.setMatrixAt(n,dummy.matrix);heads.setColorAt(n,SKIN);n++}
      bodies.count=heads.count=n;bodies.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true;if(n){bodies.instanceColor.needsUpdate=heads.instanceColor.needsUpdate=true}}
    const myRobe=()=>{try{const c=JSON.parse(localStorage.getItem('yenGuestProfile17')||'{}').color;return /^#[0-9a-f]{6}$/i.test(c)?c:ROBE[3]}catch(e){return ROBE[3]}};
    function litSeats(){seatPeople()}
    /* 27/11: chạm tọa cụ thì nhân vật của mình đi tới ngồi đúng chỗ đó, mặt hướng vào Đèn Thở */
    function sitAt(k){const W=st.walk;if(!W||!W.goSeat)return;const a=seatA(k);W.goSeat({x:Math.sin(a)*2.4,z:Math.cos(a)*2.4,a:a+Math.PI,y:.13,ax:Math.sin(a)*2.95,az:Math.cos(a)*2.95})}
    function tapSeat(k){const o=S.occ[k];
      if(!S.entered){if(k===0&&!S.healer){rmHint('Tọa cụ vàng đồng dành cho Healer dẫn phiên');return}if(!inSession())S.mySeat=k;sitAt(k);return}
      if(o&&o.me){sitAt(k);goView('seat');return}
      if(k===0&&!S.healer){rmHint('Tọa cụ vàng đồng dành cho Healer dẫn phiên');return}
      if(S.healer&&inSession()){rmHint('Healer ngồi ở tọa cụ vàng đồng, quay lưng ra cửa vòm Trăng');return}
      if(o){rmHint('Chỗ này đã có '+o.name+' ngồi · chạm một tọa cụ còn trống');return}
      claim(k);seatPeople();sitAt(k);goView('seat');rmHint('🧘 Đã ngồi vào tọa cụ K'+k);if(S.tab!=='bowl')render()}
    // ---- chạm vào vật trong phòng
    const relNow=()=>{const inp=rmPanel.querySelector('form[data-nm="rel"] input');if(inp&&inp.value.trim()){const v=inp.value;inp.value='';inp.blur();release(v);return true}return false};
    const preWash=()=>{if(S.entered)return false;if(!S.washed){S.washed=true;splash();setTimeout(bamboo,700);render()}else rmHint('Chọn Solo hoặc Phiên 1+5 trong bảng để bước vào');return true};
    const actOn=k=>S.act&&S.act.kind===k&&!(S.act.shared&&!S.healer);
    const soloIn=()=>{if(!S.entered){/* chạm thẳng đèn hay đồng hồ cát: vào Solo luôn, không cần chọn trong bảng */S.washed=true;chooseSolo();ritualDone()}};const lampTap=()=>{soloIn();if(actOn('breath')||actOn('silence')){stopAct(false);return}/* 05/12 (người dùng dặn): chạm Đèn Thở là thở luôn, nhịp 4–4–6, 3 phút; muốn đổi thời lượng thì chạm đồng hồ cát cạnh đèn trước */startBreath(S.bp||'446',S.bm||3,0,false);rmHint('🕯️ Thở theo nhịp sáng của Đèn Thở · '+(S.bm||3)+' phút · chạm đèn lần nữa để dừng')};rTap(st,lamp,lampTap);rHit(st,0,.6,0,.9,1.25,.9,lampTap);/* vùng chạm rộng quanh đèn và bệ đá */
    {/* đồng hồ cát trên đôn đá cạnh Đèn Thở: chạm để đổi 3 → 6 → 10 phút */const HX=.95,HZ=.5,g=new THREE.Group();g.position.set(HX,0,HZ);g.scale.setScalar(1.7);st.sc.add(g);const stone=new THREE.Mesh(new THREE.CylinderGeometry(.17,.21,.36,8),M(C.basalt));stone.position.y=.18;g.add(stone);
      const wd=M('#6b4a32'),gl=new THREE.MeshStandardMaterial({color:'#e8f0ec',transparent:true,opacity:.35,roughness:.1,side:THREE.DoubleSide}),sandM=M('#e8c36a');
      for(const y of [.375,.685]){const d=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.025,14),wd);d.position.y=y;g.add(d)}for(let k=0;k<3;k++){const a=k*Math.PI*2/3,pp=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.3,5),wd);pp.position.set(Math.cos(a)*.07,.53,Math.sin(a)*.07);g.add(pp)}
      const c1=new THREE.Mesh(new THREE.ConeGeometry(.065,.14,14,1,true),gl);c1.position.y=.46;c1.rotation.x=Math.PI;g.add(c1);const c2=new THREE.Mesh(new THREE.ConeGeometry(.065,.14,14,1,true),gl);c2.position.y=.6;g.add(c2);
      const sand=new THREE.Mesh(new THREE.ConeGeometry(.055,.1,12),sandM);sand.position.y=.44;g.add(sand);
      const cv=document.createElement('canvas');cv.width=160;cv.height=64;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const tag=new THREE.Mesh(new THREE.PlaneGeometry(.26,.104),new THREE.MeshBasicMaterial({map:tx,transparent:true}));tag.position.set(0,.8,0);g.add(tag);
      const draw=()=>{const m=S.bm||3,c=cv.getContext('2d');c.clearRect(0,0,160,64);c.fillStyle='rgba(20,30,26,.72)';c.beginPath();c.roundRect(2,2,156,60,18);c.fill();c.fillStyle='#ffe6a8';c.font='600 34px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(m+' phút',80,34);tx.needsUpdate=true;sand.scale.set(1,m===3?.5:m===6?.8:1.15,1);sand.position.y=.39+.05*sand.scale.y};draw();
      st.tick.push(()=>{tag.lookAt(st.cam?st.cam.position:new THREE.Vector3(0,2,6))});
      rHit(st,HX,.8,HZ,.7,1.6,.7,()=>{soloIn();if(S.act){rmHint('⏳ Đang '+(S.act.kind==='breath'?'thở cùng Đèn Thở':'trong hoạt động')+' · bấm ■ Dừng rồi mới đổi thời lượng');return}S.bm=S.bm===3||!S.bm?6:S.bm===6?10:3;draw();strike(880,.6,.02,[[1,1]]);rmHint('⏳ Thở '+S.bm+' phút · chạm Đèn Thở để bắt đầu');render()});
      st.blocks=(st.blocks||[]).concat([[HX-.4,HZ-.4,HX+.4,HZ+.4]])}
    rHit(st,0,MY,-R+.15,MR*2,MR*2,.2,()=>{if(preWash())return;if(actOn('silence')){stopAct(false);return}if(S.tab==='silence'&&!S.act){startSilence(0,false);return}S.tab='silence';goView(S.healer&&inSession()?'seatH':'seat');render()});
    rHit(st,0,.25,-R+.3,3.8,.5,.6,()=>{if(preWash())return;S.tab='den';goView('den');render()});/* 04/12: bậu đá là chỗ thả đèn hoa đăng *//* ngồi tại tọa cụ của mình */
    rTap(st,board,()=>{if(!S.entered)return;if(S.tab!=='beads'){S.tab='beads';goView('beads');render()}else bead()});rTap(st,counter,()=>{if(S.entered){if(S.tab!=='beads'){S.tab='beads';goView('beads');render()}else bead()}});
    rTap(st,cards,()=>{if(preWash())return;S.tab='cards';goView('cards');drawCard();render()});
    {const bt=()=>{if(preWash())return;if(S.tab==='bowl'&&relNow())return;S.tab='bowl';goView('bowl');render()};rTap(st,bowl,bt);rTap(st,water,bt)}
    rTap(st,bell,()=>{if(!S.entered)return;bellSound();if(inSession()&&S.healer)send({k:'bell'})});
    /* 05/12 (người dùng dặn): Nhà Niệm gộp còn 3 hoạt động. Mỗi mục dẫn tới vật chính của nhóm; các vật còn lại vẫn ở trong phòng, chạm vào là làm (bồn đá gột bụi đường cạnh cửa cũng vậy). */
    st.acts={items:[{icon:'🕯️',t:'Thở và ngồi lặng',s:'Chạm Đèn Thở để thở theo nhịp sáng · chạm cửa vòm Trăng để ngồi Khoảng Lặng 18 phút',go:rGo(st,lamp)},
      {icon:'🚶',t:'Thiền hành và lần chuỗi',s:'Đi chậm quanh vòng đá · hoặc chạm bảng hạt ở tường trái để lần chuỗi 108 hạt',go:rGo(st,stones)},
      {icon:'💧',t:'Buông bỏ và gửi gắm',s:'Chạm Bát Buông Bỏ để viết điều muốn buông · quanh phòng còn kệ thẻ, giấy dó vẽ vòng Enso, cửa thả đèn hoa đăng',go:rGo(st,bowl)}]};
    seats.forEach(s=>rTap(st,s,()=>tapSeat(s.userData.k)));
    const spaceKey=e=>{if(e.code!=='Space'||!S.entered||S.tab!=='beads')return false;const t=e.target;return !(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))};
    on(document,'keydown',e=>{if(!spaceKey(e))return;e.preventDefault();if(!e.repeat)bead()});on(document,'keyup',e=>{if(spaceKey(e))e.preventDefault()});/* nút đang được chọn không nhận thêm một lần bấm */
    // ---- bảng điều khiển
    const ritualDone=()=>{S.entered=true;seatPeople();goView('overview');const fromSched=window.__anyenSchedHouse==='nha_niem';window.__anyenSchedHouse=null;S.suggest=fromSched;render()};
    function modeBadge(){if(S.pending)return '<p class="nm-mode">⏳ Đang vào phiên 1+5…</p>';
      if(inSession())return '<p class="nm-mode">🌿 Phiên 1+5'+(S.healer?' · bạn là Healer dẫn phiên':' · cùng Healer')+' · '+Math.max(1,S.people)+'/6 người · phiên khác không thấy phiên này <button type="button" data-nm="solo">Chuyển Solo</button></p>';
      return '<p class="nm-mode">🧘 Solo · yên tĩnh, không ai thấy bạn <button type="button" data-nm="session">Vào Phiên 1+5</button></p>'}
    function render(){let h='';const t=S.tab,a=S.act;
      if(!S.entered){h='<p><b>00 · Nghi thức Gột bụi</b> · Trước khi bước vào, chạm bậu đá bazan dưới cửa vòm Trăng để rửa tay và nghe một tiếng chuông gió tre.</p>'+
        (S.washed?'<p class="rm-quote">Bụi đường đã lắng. Mời bạn chọn cách bước vào.</p><div class="rm-row" data-pick="🪷 Chọn cách bước vào"><button type="button" class="'+(window.__anyenSchedHouse==='nha_niem'?'':'rm-gold')+'" data-nm="go-solo">🧘 Đi Solo · hoàn toàn yên tĩnh</button><button type="button" class="'+(window.__anyenSchedHouse==='nha_niem'?'rm-gold':'')+'" data-nm="go-session">🌿 Vào Phiên 1+5 cùng Healer</button></div>'+(window.ANYEN_APP_3MAP?'':'<p class="rm-note">Phiên 1+5 là phiên bạn đã đặt ở Lịch trị liệu. Mỗi phiên có kênh riêng; các phiên chạy song song không thấy nhau.</p>')
        :'<p class="rm-note">💧 Chạm bậu đá bazan dưới cửa vòm Trăng để rửa tay</p>');rmPanel.innerHTML=h;return}
      h=modeBadge()+(S.sessNote&&!inSession()?'<p class="rm-note">'+esc(S.sessNote)+(/Lịch trị liệu|đặt lịch/.test(S.sessNote)&&!window.ANYEN_APP_3MAP?' · <a href="lich.html" style="color:#f2dca8">Mở Lịch trị liệu</a>':'')+'</p>':'');
      /* 28/11: không còn thanh chọn mục và nút bắt đầu; mọi chặng mở bằng chạm đồ vật trong phòng */
      if(inSession()&&S.healer)h+='<p class="rm-note">🔔 Chạm chuông đồng để thỉnh chuông cho cả phòng cùng nghe</p>';
      {const names=Object.entries(S.occ).filter(([k,o])=>!o.me).map(([k,o])=>(+k===0?'Healer ':'K'+k+' ')+esc(o.name));h+='<p class="rm-note">🧘 Bạn ngồi ở '+(S.mySeat===0?'tọa cụ Healer':'K'+(S.mySeat==null?'…':S.mySeat))+(names.length?' · cùng ngồi: '+names.join(' · '):'')+' · chạm một tọa cụ trống để đổi chỗ</p>'}
      if(t==='home')h+='<ul class="rm-guide"><li>💧 Rửa tay ở bồn đá cạnh cửa để Gột bụi (tùy ý)</li><li>🕯️ Chạm Đèn Thở ở tâm phòng để thở</li><li>🌙 Chạm cửa vòm Trăng để ngồi Khoảng Lặng</li><li>📿 Chạm bảng 108 hạt ở tường trái</li><li>💧 Chạm Bát Buông Bỏ, 🃏 Kệ thẻ ở tường phải</li><li>🚶 Chạm vòng đá quanh Đèn Thở để thiền hành</li><li>🖌 Chạm giấy dó ở bàn viết (góc trái, gần cửa) để vẽ vòng Enso</li><li>🪷 Chạm bậu đá hay mặt hồ ngoài cửa vòm Trăng để thả đèn hoa đăng</li></ul>';
      else if(t==='breath'){if(a&&a.kind==='breath')h+='<p>Quả cầu sáng và cột nắng giếng trời co giãn theo nhịp '+a.p.split('').join('–')+' · '+a.m+' phút. Không chấm điểm, chỉ cần có mặt.</p><p class="rm-note">Chạm Đèn Thở để dừng</p>';
        else{const sel=S.bp||'446',sm=S.bm||3,follow=inSession()&&!S.healer;h+='<p><b>01 · Thở Chánh Niệm cùng Đèn Thở</b>'+(follow?' · Healer sẽ bắt đầu cho cả phòng; bạn cũng có thể thở riêng.':'')+'</p><div class="rm-row">Nhịp: '+[['446','4–4–6'],['478','4–7–8']].map(([k,l])=>'<button type="button" data-bp="'+k+'"'+(k===sel?' class="sel"':'')+'>'+l+'</button>').join('')+'</div><div class="rm-row">Thời gian: '+[3,6,10].map(m=>'<button type="button" data-bm="'+m+'"'+(m===sm?' class="sel"':'')+'>'+m+' phút</button>').join('')+'</div><p class="rm-note">👆 Chạm đồng hồ cát cạnh đèn để đổi thời lượng, rồi chạm Đèn Thở để '+(inSession()&&S.healer?'bắt đầu cho cả phòng':'bắt đầu')+'</p>'}}
      else if(t==='breathDone')h+='<p class="rm-quote">Bạn vừa thở cùng Đèn Thở. Mang nhịp thở này theo bạn ra khỏi Nhà Niệm.</p><p class="rm-note">Chạm Đèn Thở nếu muốn thở thêm</p>';
      else if(t==='silence'){if(a&&a.kind==='silence'){const el=Math.floor((Date.now()-a.t0)/1000);h+='<p>🌙 Khoảng Lặng · phút '+Math.min(18,Math.floor(el/60))+'/18 · chuông ngân ở phút 0 · 9 · 18. Chữ tự ẩn, chạm màn hình để hiện lại.</p><p class="rm-note">Chạm Đèn Thở hoặc cửa vòm Trăng để kết thúc sớm</p>'}
        else{const stt=ansense();h+='<p><b>02 · Khoảng Lặng 18 phút</b> · Ánh sáng dịu xuống tông ấm, chỉ còn gió rừng thông và nước Hồ Niệm. Ba tiếng chuông ở phút 0 · 9 · 18.</p>'+(stt?'<p class="rm-note">Theo bài test AnSense, trạng thái hôm nay của bạn là <b>'+STATE_LINES[stt][0]+'</b>: '+STATE_LINES[stt][1]+'</p>':'<p class="rm-note">Làm bài test AnSense 3 phút trước để Khoảng Lặng và Kệ thẻ gợi ý theo trạng thái hôm nay của bạn. <a href="ansense.html" style="color:#f2dca8">Mở AnSense</a></p>')+'<p class="rm-note">👆 Chạm cửa vòm Trăng lần nữa để '+(inSession()&&S.healer?'bắt đầu cho cả phòng':'bắt đầu 18 phút')+'</p>'}}
      else if(t==='silenceDone')h+='<p class="rm-quote">Mười tám phút lặng đã trọn. Bạn có thể nối tiếp sáu chặng Khoảng Lặng của AnSense, hoặc ghi lại một dòng.</p><div class="rm-row"><button type="button" data-nm="jsilence">📔 Ghi vào Nhật ký An Yên</button><a href="ansense.html#silence" style="color:#f2dca8">Khoảng Lặng sáu chặng (AnSense) →</a></div>';
      else if(t==='beads'){const n=S.beads%108||(S.full?108:0);h+='<p><b>03 · Lần chuỗi 108 hạt</b> · Chạm bảng hạt (hoặc phím Space) theo mỗi nhịp thở. Mốc 18 · 54 · 108 vòng sáng đồng bừng lên và ghi nhẹ vào Nhật ký An Yên. Không chuỗi ngày, không áp lực.</p><p class="rm-note">📿 '+n+'/108</p>'}
      else if(t==='bowl')h+='<p><b>04 · Bát Nước Buông Bỏ</b> · Gõ một nỗi lo rồi thả vào bát. Chữ tan thành gợn sóng và biến mất hẳn: chỉ ở trên máy bạn trong vài giây, không lưu, không gửi đi đâu.</p><form class="rm-row" data-nm="rel"><input type="text" maxlength="80" autocomplete="off" placeholder="Một nỗi lo (tối đa 80 ký tự)" aria-label="Nỗi lo muốn buông" style="flex:1;min-width:0;border:1px solid #a18a5e;border-radius:10px;background:#0b2d28;color:#f6e3b4;padding:8px 10px;font-size:16px"></form><p class="rm-note">Gõ xong, chạm vào bát nước để thả (hoặc bấm Enter)</p>';
      else if(t==='cards'){if(S.card==null)h+='<p><b>Kệ 9 thẻ chánh niệm</b> · Rút một lời nhắc an tĩnh cho hôm nay'+(ansense()?' (gợi ý theo trạng thái AnSense của bạn)':'')+'.</p><p class="rm-note">🃏 Chạm kệ thẻ để rút thẻ hôm nay</p>';
        else h+='<p class="rm-quote">“'+esc(CARDS[S.card][0])+'”</p><p class="rm-note">'+(S.cardAgain?'Đây là thẻ bạn đã rút hôm nay. Mai kệ sẽ có lời nhắc mới.':'Thẻ của hôm nay. Mai kệ sẽ có lời nhắc mới.')+'</p>'}
      else if(t==='walk'){if(a&&a.kind==='walk')h+='<p><b>05 · Thiền hành</b> · Hít vào đứng yên, thở ra bước sang viên đá kế tiếp. Dấu sen nở dưới chân rồi tan.</p><p class="rm-note">Bước '+a.n+'/18 · <button type="button" data-nm="stop">Dừng</button></p>';
        else h+='<p><b>05 · Thiền hành</b> · Một vòng 18 viên đá quanh Đèn Thở, mỗi hơi thở một bước, chừng một phút. Đi chậm, cảm nhận bàn chân chạm đất.</p><div class="rm-row" data-pick="🚶 Thiền hành"><button type="button" data-nm="walk">🚶 Bắt đầu đi</button></div>'}
      else if(t==='walkDone')h+='<p class="rm-quote">Một vòng chân đi chậm. Mỗi bước là một lần trở về.</p><div class="rm-row"><button type="button" data-nm="walk">🚶 Đi thêm một vòng</button></div>';
      else if(t==='enso')h+='<p><b>06 · Vẽ vòng tròn Enso</b> · Hít vào thật sâu. Khi thở ra, giữ ngón trên tờ giấy (hoặc nút bên dưới) để cọ đi một vòng trên giấy dó, hết hơi thì thả tay. Tròn hay méo đều đẹp.</p><div class="rm-row"><button type="button" data-nm="enso-hold" style="touch-action:none;user-select:none;-webkit-user-select:none">🖌 Giữ để vẽ · thả khi hết hơi</button></div>'+(E.done?'<p class="rm-quote">'+esc(S.ensoMsg||'')+'</p><p class="rm-note">Vòng Enso đã treo lên vách. Giữ trên giấy lần nữa để vẽ vòng mới.</p>':'');
      else if(t==='den')h+='<p><b>07 · Thả đèn hoa đăng</b> · Chọn một lời nguyện, đèn sen nhỏ sẽ trôi ra Hồ Niệm qua cửa vòm Trăng.</p><div class="rm-row" data-pick="🪷 Chọn lời nguyện">'+NGUYEN.map((w,i)=>'<button type="button" data-den="'+i+'">'+w+'</button>').join('')+'</div><form class="rm-row" data-nm="den"><input type="text" maxlength="60" autocomplete="off" placeholder="Hoặc lời nguyện riêng (chỉ ở trên máy bạn)" aria-label="Lời nguyện riêng" style="flex:1;min-width:0;border:1px solid #a18a5e;border-radius:10px;background:#0b2d28;color:#f6e3b4;padding:8px 10px;font-size:16px"></form>'+(S.denWish?'<p class="rm-quote">🪷 '+esc(S.denWish)+'</p>':'');
      rmPanel.innerHTML=h;{const fd=rmPanel.querySelector('form[data-nm="den"]');if(fd){const inp=fd.querySelector('input');fd.onsubmit=e=>{e.preventDefault();const v=inp.value.trim().slice(0,60);inp.value='';inp.blur();if(v)releaseLantern(v)}}}const f=rmPanel.querySelector('form[data-nm="rel"]');if(f){const inp=f.querySelector('input');f.onsubmit=e=>{e.preventDefault();const v=inp.value;inp.value='';inp.blur();release(v)}}}
    on(rmPanel,'click',e=>{const b=e.target.closest('button');if(!b)return;const tab=b.dataset.tab,a=b.dataset.nm;
      if(tab){S.tab=tab;if(tab==='beads')goView('beads');else if(tab==='bowl')goView('bowl');else if(tab==='cards'){goView('cards');if(S.card==null){try{const s=JSON.parse(LS('yen_niem_the')||'null');if(s&&s.d===today()&&CARDS[s.i]){S.card=s.i;S.cardAgain=true;drawCards(s.i)}}catch(e){}}}else if(tab==='breath'||tab==='silence')goView(S.healer&&inSession()?'seatH':'seat');render();return}
      if(b.dataset.den!=null){releaseLantern(NGUYEN[+b.dataset.den]||NGUYEN[0]);return}if(a==='walk'){startWalk();return}if(a==='enso-hold')return;
      if(b.dataset.bp){S.bp=b.dataset.bp;render();return}if(b.dataset.bm){S.bm=+b.dataset.bm;render();return}
      if(a==='wash'){S.washed=true;splash();setTimeout(bamboo,700);render()}
      else if(a==='go-solo'){chooseSolo();ritualDone()}else if(a==='go-session'){ritualDone();chooseSession()}
      else if(a==='solo'){if(S.act&&!S.act.shared)stopAct(true,true);S.sessNote='';chooseSolo('🧘 Đã chuyển sang Solo')}else if(a==='session'){S.sessNote='';chooseSession()}
      else if(a==='bell'){bellSound();send({k:'bell'})}
      else if(a==='breathe')startBreath(S.bp||'446',S.bm||3,0,false);else if(a==='silence')startSilence(0,false);else if(a==='stop')stopAct(false);
      else if(a==='jsilence'){journal('Ngồi Khoảng Lặng 18 phút trong Nhà Niệm');rmHint('📔 Đã ghi vào Nhật ký An Yên');b.disabled=true}
      else if(a==='bead')bead();else if(a==='card'){drawCard();render()}});
    // ---- vòng vẽ: Đèn Thở thở theo nhịp, cột nắng co giãn, chuông ngân, gợn nước, vòng sáng đồng
    drawBeads();drawCards(null);paintWater(1);litSeats();
    const cWarm=new THREE.Color('#c98a3a'),cLamp=new THREE.Color(C.lampG),bgA=new THREE.Color('#17120d'),bgB=new THREE.Color('#0a0806');
    let fade=0;st.tick.push(t=>{const now=performance.now();{const asp=st.cam.aspect,f=asp<1?Math.min(74,50/Math.sqrt(asp)):50;if(Math.abs(st.cam.fov-f)>.5){st.cam.fov=f;st.cam.updateProjectionMatrix()}}/* điện thoại dọc: mở góc nhìn */
      if(tw){const u=Math.min(1,(now-tw.t0)/1200),k=u*u*(3-2*u),A=tw.a,B=tw.b;st.target.set(A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k);st.yaw=A[3]+(B[3]-A[3])*k;st.pitch=A[4]+(B[4]-A[4])*k;st.dist=A[5]+(B[5]-A[5])*k;if(u>=1)tw=null}
      fade=Math.min(1,fade+.012);const want=S.act&&S.act.kind==='silence'?1:0;S.dim+=(want-S.dim)*.006;
      let b=tickAct();if(!S.act)b=.5+.5*Math.sin(t*2*Math.PI/14);const amp=S.act?1:.45;
      lamp.scale.setScalar(1+.38*b*amp);bodies.scale.y=1+.025*b*amp;halo.scale.setScalar(1.1+.9*b*amp);
      st.hemi.intensity=LIGHT.hemi*fade*(1-.7*S.dim);st.key.intensity=LIGHT.key*fade*(1-.8*S.dim);light.intensity=LIGHT.lamp*fade*(.75+.5*b*amp)*(1-.45*S.dim);light.color.copy(cLamp).lerp(cWarm,S.dim);sc.background.copy(bgA).lerp(bgB,S.dim);
      beamCol.material.opacity=(.04+.07*b*amp)*(1-.6*S.dim);pool.material.opacity=(.03+.07*b*amp)*(1-.5*S.dim);
      const ub=(now-(bell.userData.ring||0))/1000;bell.rotation.z=ub<2.5?Math.sin(ub*30)*.03*(2.5-ub):0;
      const uw=(now-(wave.userData.t0||-1e9))/1000;if(uw<4){wave.scale.setScalar(.4+uw*1.4);wave.material.opacity=.5*(1-uw/4)}else wave.material.opacity=0;
      const ur=(now-(beadRing.userData.t0||-1e9))/1000;beadRing.material.opacity=ur<3?.12+.8*Math.max(0,1-ur/3)*(ur<.3?ur/.3:1):.12;
      if(S.rel){const u=(now-S.rel.t0)/1000,p=u<1.6?(u-1.6)/1.6*.4:Math.min(1,(u-1.6)/3.6);paintWater(p);if(u>5.4){S.rel=null;textCv.getContext('2d').clearRect(0,0,256,256);paintWater(1);rmHint('💧 Đã tan vào nước · không còn lại gì')}}
      else if(((t*10)|0)%3===0)paintWater(1);
      const up=(now-(ripple.userData.t0||-1e9))/1000;if(up>0&&up<4){ripple.scale.setScalar(.08+up*.11);ripple.material.opacity=.6*(1-up/4)}else ripple.material.opacity=0;
      if(S.act&&S.tab==='silence'&&((t*2)|0)!==S.lastSec){S.lastSec=(t*2)|0;if(((t)|0)%15===0)render()}});
    /* 04/12: vào là ở trong nhà ngay (Solo); lịch Healer thì vào Phiên 1+5. Gột bụi ở bồn đá cạnh cửa là tùy ý */
    S.washed=false;{const sched=window.__anyenSchedHouse==='nha_niem';setTimeout(()=>{if(!st.run)return;/* chờ nhân vật đi lại sẵn sàng rồi mới xếp chỗ, để không vẽ thêm hình ngồi của mình */if(sched){ritualDone();chooseSession()}else{chooseSolo();ritualDone()}},0)}
    rmHint('Nhà Niệm · rửa tay ở bồn đá cạnh cửa nếu muốn · chạm Đèn Thở để thở, vòng đá để thiền hành');
    st.cleanup=()=>{roomBox.classList.remove('niem');clearTimeout(pendT);clearTimeout(peekT);ambientOff();setQuiet(false);roomBox.classList.remove('peek');brEl.hidden=true;S.rel=null;textCv.getContext('2d').clearRect(0,0,256,256);
      for(const f of offs)f();for(const t of texs)t.dispose();sc.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});delete window.__niem};
    // kiểm tra: số tam giác nội thất, số PointLight, trạng thái; tua nhanh hoạt động
    window.__niem={tris:()=>{let n=0;sc.traverse(o=>{if(!o.isMesh&&!o.isSprite)return;const g=o.geometry;if(!g)return;const c=(g.index?g.index.count:g.attributes.position.count)/3;n+=c*(o.isInstancedMesh?o.count:1)});return n},
      points:()=>{let n=0;sc.traverse(o=>{if(o.isPointLight)n++});return n},state:()=>({mySeat:S.mySeat,entered:S.entered,mode:S.mode,healer:S.healer,people:S.people,act:S.act&&S.act.kind,tab:S.tab,beads:S.beads,card:S.card,rel:!!S.rel,quiet:S.quiet}),
      skip:sec=>{if(S.act)S.act.t0-=sec*1000},walk:()=>{S.entered=true;startWalk()},paperXY:()=>{const v=new THREE.Vector3();paper.getWorldPosition(v);v.project(st.cam);const rc=rmCanvas.getBoundingClientRect();return [rc.left+(v.x+1)/2*rc.width,rc.top+(1-v.y)/2*rc.height]},ensoDone:()=>E.done,feet:()=>feet.filter(f=>f.visible).map(f=>[+f.position.x.toFixed(2),+f.position.z.toFixed(2),+f.material.opacity.toFixed(2)]),enso:ms=>{S.entered=true;S.tab='enso';goView('enso');ensoStart();setTimeout(ensoEnd,ms||3000)},den:i=>{S.entered=true;releaseLantern(NGUYEN[i||0])},view:k=>goView(k),seats:()=>Object.fromEntries(Object.entries(S.occ).map(([k,o])=>[k,(o.me?'*':'')+o.name])),tap:k=>tapSeat(k),
      people:(list,me)=>window.dispatchEvent(new CustomEvent('anyen-space-people',{detail:{id:'nha_niem',n:list.length,me,healer:list.some(p=>p.id===S.therapist),list}})),enter:mode=>{S.washed=true;if(mode==='session'){ritualDone();chooseSession()}else{chooseSolo();ritualDone()}}};
  }
  // ---------------------------------------------------------------- Nhà Văn Hóa · 36 người · Ca Múa Nhạc & 5 hoạt động tập thể
  // Khối 16 × 11 × 6,8 m gỗ trầm. Đồng bộ qua kênh cộng đồng anyen:sp:nha_van_hoa (space-chat.js, tối đa 36 người); không cần SQL mới, không tạo kho mới.
  // Người dẫn: Healer/Admin có mặt sớm nhất; vắng Healer/Admin thì người vào phòng sớm nhất dẫn tạm. Chỉ nhận lệnh sân khấu, câu đố, thả đèn từ người dẫn.
  function roomNhaVanHoa(st){
    const W=16,D=11,HW=W/2,HD=D/2,EAVE=4.6,RIDGE=6.8,STAGE_Y=.6;
    const C={wood:'#6b4a2e',floor:'#a37a4c',col:'#4a311f',stage:'#5b3a24',screen:'#101712',gold:'#d9a338',lamp:'#ffd59a',cream:'#efe2c4',moss:'#55653f'};
    const sc=st.sc,texs=[],offs=[];
    const on=(t,n,f,o)=>{t.addEventListener(n,f,o);offs.push(()=>t.removeEventListener(n,f,o))};
    const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9},o||{}));
    const add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(ry)o.rotation.y=ry;if(rz)o.rotation.z=rz;sc.add(o);return o};
    const tex=(w,h,draw,rep)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');draw(c,w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}texs.push(t);t.cv=cv;t.c=c;return t};
    const glow=(c,o,map)=>new THREE.MeshBasicMaterial({color:c,map:map||null,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
    const clean=(t,n)=>String(t||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
    const myColor=()=>{try{const c=JSON.parse(localStorage.getItem('yenGuestProfile17')||'{}').color;return /^#[0-9a-f]{6}$/i.test(c||'')?c:'#d9b67d'}catch(e){return '#d9b67d'}};
    const myName=()=>{try{return clean(JSON.parse(localStorage.getItem('yenGuestProfile17')||'{}').name,24)||'Khách Làng Yên'}catch(e){return 'Khách Làng Yên'}};
    const journal=q=>window.dispatchEvent(new CustomEvent('anyen-journal-add',{detail:{lake:'Văn Hóa',title:'🏛️ Nhà Văn Hóa',quote:q,at:Date.now()}}));
    sc.background=new THREE.Color('#1d1a12');roomBox.classList.add('vanhoa');
    st.hemi.color.set('#fff3dc');st.hemi.groundColor.set('#5a4630');st.hemi.intensity=1.55;st.key.color.set('#ffe6bd');st.key.intensity=1.1;st.key.position.set(-3,9,6);
    const dummy0=new THREE.Object3D();
    // ---- vỏ phòng (thiết kế 2026-11): tường kem trát vữa có chân tường gỗ, cột và xà gỗ nâu trầm, trần mái xanh rêu với rui gỗ, sàn gỗ mật ong; khe sáng cổ diêm dọc nóc
    const plaster=(rx,ry,wain)=>tex(256,256,(c,w,h)=>{c.fillStyle=C.cream;c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.fillStyle='rgba(150,120,80,'+(Math.random()*.05)+')';c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*6,2+Math.random()*6)}
      if(wain){const y=h*(1-wain);c.fillStyle=C.wood;c.fillRect(0,y,w,h-y);for(let x=0;x<w;x+=32){c.fillStyle='rgba(30,18,8,.35)';c.fillRect(x,y,2,h-y)}c.fillStyle=C.gold;c.fillRect(0,y-5,w,3);c.fillStyle='#3a2616';c.fillRect(0,y-2,w,4)}},[rx,ry]);
    const floorT=tex(256,256,(c,w,h)=>{c.fillStyle=C.floor;c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle='rgba(60,35,15,.35)';c.fillRect(0,i*32,w,2);c.fillStyle='rgba(255,235,200,'+(.03+Math.random()*.04)+')';c.fillRect(0,i*32+3,w,12);const o=Math.random()*w;c.fillStyle='rgba(60,35,15,.25)';c.fillRect(o,i*32,2,32)}},[5,4]);
    add(new THREE.PlaneGeometry(W,D),M('#fff',{map:floorT,roughness:.75}),0,0,0,-Math.PI/2);
    add(new THREE.PlaneGeometry(W,EAVE),M('#fff',{map:plaster(4,1,.24)}),0,EAVE/2,-HD);/* tường Nam sau sân khấu */
    {const t=tex(1024,256,(c,w,h)=>{c.drawImage(plaster(1,1,.24).cv,0,0,w,h);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fbe6b4');g.addColorStop(1,'#d8a860');c.fillStyle='#4a311f';c.fillRect(w/2-100,h-176,200,176);c.fillStyle=g;c.fillRect(w/2-90,h-168,180,168);c.fillStyle='#4a311f';c.fillRect(w/2-3,h-168,6,168);
      for(const sx of [-1,1]){const x=w/2+sx*300;c.fillStyle='#4a311f';c.fillRect(x-74,h-178,148,96);c.fillStyle='#f6dca0';c.fillRect(x-66,h-170,132,80);c.strokeStyle='#4a311f';c.lineWidth=4;for(let k=1;k<4;k++){c.beginPath();c.moveTo(x-66+k*33,h-170);c.lineTo(x-66+k*33,h-90);c.stroke()}c.beginPath();c.moveTo(x-66,h-130);c.lineTo(x+66,h-130);c.stroke()}});
      add(new THREE.PlaneGeometry(W,EAVE),M('#fff',{map:t,emissive:'#3a2a10',emissiveIntensity:.25}),0,EAVE/2,HD,0,Math.PI)}/* tường Bắc: cửa gỗ, hai ô cửa song gỗ sáng ấm */
    for(const sx of [-1,1]){const s=new THREE.Shape();s.moveTo(-HD,0);s.lineTo(HD,0);s.lineTo(HD,EAVE);s.lineTo(0,RIDGE);s.lineTo(-HD,EAVE);s.lineTo(-HD,0);const t=plaster(1,1,.24);t.repeat.set(1/11*3,1/6.8*1.5);
      add(new THREE.ShapeGeometry(s),M('#fff',{map:t}),sx*HW,0,0,0,-sx*Math.PI/2)}
    const roofT=tex(256,128,(c,w,h)=>{c.fillStyle=C.moss;c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle='rgba(30,40,20,.35)';c.fillRect(i*32,0,3,h)}c.fillStyle='#4a311f';for(let i=0;i<4;i++)c.fillRect(i*64+26,0,12,h)},[6,1]);
    const SL=Math.hypot(HD,RIDGE-EAVE);for(const sz of [-1,1]){const th=Math.atan2(-sz*HD,RIDGE-EAVE);add(new THREE.PlaneGeometry(W,SL),M('#fff',{map:roofT,side:THREE.DoubleSide}),0,(EAVE+RIDGE)/2,sz*HD/2,th)}
    const slit=add(new THREE.PlaneGeometry(W-.4,.32),glow('#ffcf86',.55),0,RIDGE-.22,0,Math.PI/2);/* khe sáng cổ diêm dọc nóc */
    for(const x of [-5.4,0,5.4]){add(new THREE.BoxGeometry(.28,.3,D),M(C.col),x,EAVE,0);add(new THREE.BoxGeometry(.2,RIDGE-EAVE,.2),M(C.col),x,(EAVE+RIDGE)/2,0)}/* xà ngang và trụ đỡ nóc */
    add(new THREE.BoxGeometry(W,.24,.24),M(C.col),0,RIDGE-.12,0);for(const z of [-HD+.15,HD-.15])add(new THREE.BoxGeometry(W,.22,.22),M(C.col),0,EAVE-.05,z);
    for(const x of [-HW+.2,HW-.2])for(const z of [-HD+.2,0,HD-.2])add(new THREE.BoxGeometry(.34,EAVE,.34),M(C.col),x,EAVE/2,z);/* 6 cột gỗ */
    // đèn lồng giấy treo dưới xà: 1 InstancedMesh phát sáng + dây treo, không thêm PointLight
    {const LP=[[-5.4,-1.6],[5.4,-1.6],[-5.4,1.6],[5.4,1.6],[-2.7,4.2],[2.7,4.2]];/* tránh trục nhìn lên sân khấu */const lg=new THREE.InstancedMesh(new THREE.SphereGeometry(.24,12,8),new THREE.MeshBasicMaterial({color:'#ffd8a0',toneMapped:false}),LP.length);
      LP.forEach(([x,z],i)=>{dummy0.position.set(x,EAVE-.6,z);dummy0.scale.set(1,1.25,1);dummy0.updateMatrix();lg.setMatrixAt(i,dummy0.matrix);add(new THREE.CylinderGeometry(.008,.008,.45,3),M('#2a1a0e'),x,EAVE-.25,z)});sc.add(lg);
      const hT=tex(64,64,(c,w)=>{const g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(255,210,140,.9)');g.addColorStop(.4,'rgba(255,190,110,.25)');g.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
      for(const [x,z] of LP){const h=new THREE.Sprite(new THREE.SpriteMaterial({map:hT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));h.scale.set(1.3,1.3,1);h.position.set(x,EAVE-.6,z);sc.add(h)}}
    // ---- sân khấu gỗ trầm 6,4 × 2,8 m, màn chiếu 16:9, 1 PointLight ấm
    const SZ=-HD+1.5;add(new THREE.BoxGeometry(6.4,STAGE_Y,2.8),M(C.stage,{roughness:.6}),0,STAGE_Y/2,SZ);add(new THREE.BoxGeometry(6.44,.06,.06),M(C.gold,{metalness:.4,roughness:.4}),0,STAGE_Y-.03,SZ+1.41);add(new THREE.BoxGeometry(2.4,.2,.5),M(C.stage),0,.1,SZ+1.65);
    // phông sân khấu: tấm xanh rêu viền vàng, vòm hoa sen vẽ tay; hai rèm lụa vàng nghệ buông hai bên; hai chậu sen ở mép sân khấu
    {const t=tex(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3e4c2e');g.addColorStop(1,'#56663e');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#d9b45c';c.lineWidth=10;c.strokeRect(10,10,w-20,h-20);c.lineWidth=3;c.strokeRect(26,26,w-52,h-52);
      c.save();c.translate(w/2,h+40);for(let k=0;k<15;k++){const a=-Math.PI/2+(k-7)*.2;c.save();c.rotate(a+Math.PI/2);c.fillStyle=k%2?'rgba(242,190,200,.55)':'rgba(250,215,220,.65)';c.beginPath();c.moveTo(0,-390);c.quadraticCurveTo(46,-470,0,-520);c.quadraticCurveTo(-46,-470,0,-390);c.fill();c.restore()}c.restore();
      c.fillStyle='rgba(217,180,92,.85)';for(const sx of [-1,1])for(let k=0;k<4;k++){const x=w/2+sx*(410-k*14),y=80+k*110;c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill()}});
      add(new THREE.PlaneGeometry(7.6,3.8),M('#fff',{map:t,roughness:.95}),0,STAGE_Y+1.9+.4,-HD+.03)}
    {const ct=tex(128,256,(c,w,h)=>{for(let x=0;x<w;x++){const v=.75+.25*Math.sin(x/w*Math.PI*8);c.fillStyle='rgb('+Math.round(214*v)+','+Math.round(150*v)+','+Math.round(52*v)+')';c.fillRect(x,0,1,h)}c.fillStyle='#8a5a1c';c.fillRect(0,h-14,w,14);c.fillStyle='#f2d58a';c.fillRect(0,h-18,w,3)});
      for(const sx of [-1,1]){const cu=add(new THREE.PlaneGeometry(1.1,4.2,6,1),M('#fff',{map:ct,side:THREE.DoubleSide,roughness:.7}),sx*3.55,STAGE_Y+2.1,SZ-.6,0,-sx*.35);const pa=cu.geometry.attributes.position;for(let i=0;i<pa.count;i++)pa.setZ(i,Math.sin(pa.getX(i)*9)*.06);cu.geometry.computeVertexNormals()}
      add(new THREE.BoxGeometry(7.6,.5,.08),M('#fff',{map:ct}),0,STAGE_Y+4.0,SZ-.75)}/* diềm rèm */
    {const petalG=new THREE.SphereGeometry(.16,8,6,0,Math.PI*2,0,Math.PI/2);for(const sx of [-1,1]){const x=sx*2.85,z=SZ+1.1;add(new THREE.CylinderGeometry(.24,.18,.36,12),M('#7b4a2c',{roughness:.5}),x,STAGE_Y+.18,z);add(new THREE.CircleGeometry(.23,12),M('#2f4a2a'),x,STAGE_Y+.36,z,-Math.PI/2);
      for(let k=0;k<3;k++){const a=k*2.1,px=x+Math.sin(a)*.1,pz=z+Math.cos(a)*.1;add(new THREE.CylinderGeometry(.012,.012,.5+k*.1,3),M('#5a7a3a'),px,STAGE_Y+.6+k*.05,pz);const fl=add(new THREE.ConeGeometry(.09,.2,6,1,true),M('#f2b8c6',{emissive:'#6a2a3a',emissiveIntensity:.3,side:THREE.DoubleSide}),px,STAGE_Y+.9+k*.1,pz);fl.rotation.x=Math.PI}
      const leaf=add(new THREE.CircleGeometry(.22,10),M('#4f7a3a',{side:THREE.DoubleSide}),x+sx*.18,STAGE_Y+.62,z,-Math.PI/2.4)}}
    const SCW=4.8,SCH=2.7,SCY=3.0;add(new THREE.BoxGeometry(SCW+.3,SCH+.3,.08),M('#4a311f'),0,SCY,-HD+.07);add(new THREE.BoxGeometry(SCW+.12,SCH+.12,.09),M(C.gold,{metalness:.4,roughness:.45}),0,SCY,-HD+.075);
    const scrT=tex(1024,576,()=>{});const scrMat=new THREE.MeshBasicMaterial({map:scrT,toneMapped:false});const screen=add(new THREE.PlaneGeometry(SCW,SCH),scrMat,0,SCY,-HD+.135);
    const stageLight=new THREE.PointLight(C.lamp,5,10,1.4);stageLight.position.set(0,3.2,SZ+1.6);sc.add(stageLight);
    // ---- 6 cụm bàn × 6 ghế = 36 chỗ (2 InstancedMesh), nhãn nhạc cụ, sóng ánh sáng trên sàn
    const CL=[['C1','Đàn Tranh','tranh','#d9a338'],['C2','Chuông Xoay','chuong','#e6c27a'],['C3','Sáo Trúc','sao','#9fd3a8'],['C4','Đàn Tranh','tranh','#d9a338'],['C5','Mõ & Chuông','mo','#e0a070'],['C6',"Đàn T'rưng",'trung','#b9d77a']];
    const CPOS=[[-4.6,.3],[0,.3],[4.6,.3],[-4.6,3.3],[0,3.3],[4.6,3.3]];
    const dummy=new THREE.Object3D();
    const tables=new THREE.InstancedMesh(new THREE.CylinderGeometry(.62,.56,.42,20,1),M('#7a3a22',{roughness:.45}),6);sc.add(tables);/* bàn tròn thấp sơn son */
    const tRim=new THREE.InstancedMesh(new THREE.TorusGeometry(.62,.025,4,24),M(C.gold,{metalness:.4,roughness:.4}),6);sc.add(tRim);
    const rugT=tex(256,256,(c,w)=>{c.translate(w/2,w/2);for(const [r,a] of [[124,.55],[112,.0],[104,.35],[60,.0],[54,.25]]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=a?'rgba(255,255,255,'+a+')':'rgba(0,0,0,0)';if(a)c.fill();else{c.globalCompositeOperation='destination-out';c.fill();c.globalCompositeOperation='source-over'}}for(let k=0;k<8;k++){c.rotate(Math.PI/4);c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(0,-82,9,20,0,0,Math.PI*2);c.fill()}});
    CPOS.forEach(([x,z],k)=>{dummy.position.set(x,.21,z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);dummy.updateMatrix();tables.setMatrixAt(k,dummy.matrix);tables.setColorAt(k,new THREE.Color('#ffffff'));dummy.position.y=.42;dummy.rotation.x=Math.PI/2;dummy.updateMatrix();tRim.setMatrixAt(k,dummy.matrix);
      add(new THREE.CircleGeometry(1.7,32),new THREE.MeshBasicMaterial({map:rugT,color:new THREE.Color(CL[k][3]).multiplyScalar(.55),transparent:true,depthWrite:false}),x,.012,z,-Math.PI/2)});/* thảm tròn hoa văn sen theo màu cụm */
    const SEAT_OFF=new THREE.Color('#8a6a48'),SEAT_ON=new THREE.Color('#c98a3a'),SEAT_ME=new THREE.Color('#f2d58a');
    const seats=new THREE.InstancedMesh(new THREE.CylinderGeometry(.27,.29,.2,14,1),M('#ffffff',{roughness:.95}),36);sc.add(seats);/* bồ đoàn tròn */
    // nhân vật ngồi tọa thiền trên bục có người: thân + gối xếp bằng gộp 1 lưới (màu áo theo từng người) + đầu (màu da); 2 InstancedMesh, mỗi người 22 tam giác
    const mergeGeo=gs=>{const pos=[],nor=[];for(const [g,m] of gs){const n=g.toNonIndexed();n.applyMatrix4(m);pos.push(...n.attributes.position.array);nor.push(...n.attributes.normal.array)}const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));return out};
    const mx=(x,y,z,sx,sy,sz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(sx,sy,sz));
    const sitBody=new THREE.InstancedMesh(mergeGeo([[new THREE.OctahedronGeometry(.3,0),mx(0,.08,.04,1.15,.26,.85)],[new THREE.ConeGeometry(.2,.58,6,1,true),mx(0,.36,-.02,1,1,.8)]]),M('#ffffff',{roughness:.85}),36);
    const sitHead=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.13,0),M('#e2bf98'),36);sitBody.count=sitHead.count=0;sitBody.frustumCulled=sitHead.frustumCulled=false;sc.add(sitBody,sitHead);
    const seatPos=i=>{const k=i%6,s=Math.floor(i/6),a=s/6*Math.PI*2+Math.PI/6;return [CPOS[k][0]+Math.sin(a)*1.08,CPOS[k][1]+Math.cos(a)*1.08,a]};
    for(let i=0;i<36;i++){const [x,z,a]=seatPos(i);dummy.position.set(x,.1,z);dummy.rotation.set(0,a,0);dummy.updateMatrix();seats.setMatrixAt(i,dummy.matrix);seats.setColorAt(i,SEAT_OFF)}
    const labels=CL.map(([id,nm,,col],k)=>{const t=tex(256,64,(c,w,h)=>{c.fillStyle='rgba(20,14,8,.78)';c.beginPath();c.roundRect?c.roundRect(2,2,w-4,h-4,18):c.rect(2,2,w-4,h-4);c.fill();c.strokeStyle=col;c.lineWidth=3;c.stroke();c.fillStyle='#f6e7c8';c.font='600 26px system-ui, sans-serif';c.textAlign='center';c.fillText(id+' · '+nm,w/2,42)});
      const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(1.1,.275,1);s.position.set(CPOS[k][0],1.05,CPOS[k][1]);sc.add(s);return s});
    const ringT=tex(128,128,(c,w)=>{const g=c.createRadialGradient(64,64,40,64,64,62);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
    const WAVES=12,waves=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:ringT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),WAVES);waves.frustumCulled=false;sc.add(waves);
    const waveS=[...Array(WAVES)].map(()=>({t0:-1e9,x:0,z:0,c:new THREE.Color()}));let waveI=0;const BLACK=new THREE.Color(0,0,0);
    for(let i=0;i<WAVES;i++){dummy.position.set(0,-1,0);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.setScalar(.01);dummy.updateMatrix();waves.setMatrixAt(i,dummy.matrix);waves.setColorAt(i,BLACK)}
    function wave(k,col){const w=waveS[waveI++%WAVES];w.t0=performance.now();w.x=CPOS[k][0];w.z=CPOS[k][1];w.c.set(col||CL[k][3])}
    // ---- 3 NPC biểu diễn low-poly (Múa Sen · Múa Quạt Lụa · Hòa tấu) và đạo cụ
    const skin=M('#e2bf98'),hair=M('#1b130d');
    // vũ công áo dài (thiết kế 2026-11): thân áo ôm eo, quần lụa kem ống rộng, hai tà áo bay theo nhịp, tóc dài hoặc búi; nón lá cho Múa Quạt
    const lathe=(pts,m)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),12),m);
    const pantsM=M('#f4ecdc',{roughness:.7}),nonM=M('#e8d39a',{roughness:.8,side:THREE.DoubleSide});
    const NPC=[0,1,2].map(i=>{const g=new THREE.Group(),robe=M('#e8b4b8',{roughness:.55,side:THREE.DoubleSide}),arms=[],body=new THREE.Group();body.position.y=.62;g.add(body);
      body.add(lathe([[0,-.62],[.2,-.62],[.15,-.25],[.13,0]],pantsM));
      body.add(lathe([[.135,-.04],[.15,.06],[.115,.2],[.15,.34],[.14,.46],[.07,.56],[.045,.64]],robe));
      const flaps=[-1,1].map(sz=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(.26,.6,1,3),robe);f.geometry.translate(0,-.3,0);f.position.set(0,0,sz*.11);f.rotation.x=-sz*.2;body.add(f);return f});
      const head=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),skin);head.position.y=1.42;head.scale.y=1.12;g.add(head);
      const bun=new THREE.Mesh(new THREE.SphereGeometry(.075,8,6),hair);bun.position.set(0,.06,-.1);head.add(bun);const hl=new THREE.Mesh(new THREE.BoxGeometry(.2,.42,.05),hair);hl.position.set(0,-.18,-.1);head.add(hl);
      const non=new THREE.Mesh(new THREE.ConeGeometry(.3,.16,16,1,true),nonM);non.position.y=.15;head.add(non);
      for(const sx of [-1,1]){const p=new THREE.Group();p.position.set(sx*.15,1.16,0);const a=new THREE.Mesh(new THREE.CylinderGeometry(.03,.04,.5,6),robe);a.position.y=-.25;p.add(a);const hd=new THREE.Mesh(new THREE.SphereGeometry(.04,6,5),skin);hd.position.y=-.52;p.add(hd);p.rotation.z=sx*.25;g.add(p);arms.push(p)}
      const lotus=new THREE.Group();{const pm=M('#f4a7b9',{emissive:'#7a2a42',emissiveIntensity:.35,side:THREE.DoubleSide});for(let k=0;k<6;k++){const pt=new THREE.Mesh(new THREE.SphereGeometry(.09,6,4,0,Math.PI*2,0,Math.PI/2),pm);pt.scale.set(.55,1.6,.3);pt.rotation.set(.5,k*Math.PI/3,0,'YXZ');lotus.add(pt)}const core=new THREE.Mesh(new THREE.CylinderGeometry(.04,.03,.04,8),M('#f2d06a',{emissive:'#6a5010',emissiveIntensity:.4}));core.position.y=.04;lotus.add(core)}lotus.position.set(0,-.6,0);arms[1].add(lotus);
      const lotus2=lotus.clone();arms[0].add(lotus2);
      const fanT=tex(128,64,(c,w,h)=>{c.fillStyle='#c0392b';c.beginPath();c.moveTo(w/2,h);c.arc(w/2,h,h,Math.PI,0);c.fill();c.strokeStyle='#f2d06a';c.lineWidth=2;for(let k=0;k<=8;k++){const a=Math.PI+k*Math.PI/8;c.beginPath();c.moveTo(w/2,h);c.lineTo(w/2+Math.cos(a)*h,h+Math.sin(a)*h);c.stroke()}c.beginPath();c.arc(w/2,h,h-3,Math.PI,0);c.stroke()});
      const fan=new THREE.Mesh(new THREE.CircleGeometry(.34,10,0,Math.PI),M('#fff',{map:fanT,side:THREE.DoubleSide,emissive:'#3a1008',emissiveIntensity:.3}));fan.position.set(0,-.58,0);arms[1].add(fan);const fan2=fan.clone();arms[0].add(fan2);
      const inst=new THREE.Mesh(i===0?new THREE.BoxGeometry(1.05,.07,.3):i===1?new THREE.BoxGeometry(.5,.035,.035):new THREE.BoxGeometry(.9,.1,.16),M(i===1?'#c9b07a':'#6b4a2c'));g.add(inst);
      g.position.set((i-1)*1.9,STAGE_Y,SZ-.2);sc.add(g);return {g,body,robe,arms,lotus,lotus2,fan,fan2,inst,head,non,flaps,i}});
    // ---- 36 Đèn Hoa An Yên: 1 InstancedMesh (bát diện kéo dài như đèn giấy), bay từ cụm bàn lên lơ lửng dưới vòm mái
    const lotusLamp=(()=>{const gs=[];for(let ring=0;ring<2;ring++)for(let k=0;k<8;k++){const pg=new THREE.SphereGeometry(.1,5,3,0,Math.PI*2,0,Math.PI/2);const m=new THREE.Matrix4().makeRotationY(k*Math.PI/4+ring*.39).multiply(new THREE.Matrix4().makeTranslation(0,0,ring?.05:.09)).multiply(new THREE.Matrix4().makeRotationX(ring?.35:.75)).multiply(new THREE.Matrix4().makeScale(.55,ring?1.7:1.4,.32));gs.push([pg,m])}
      gs.push([new THREE.CylinderGeometry(.15,.1,.05,10),new THREE.Matrix4().makeTranslation(0,-.02,0)]);return mergeGeo(gs)})();/* đèn hoa sen 2 tầng cánh */
    const lanterns=new THREE.InstancedMesh(lotusLamp,new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false}),36);lanterns.frustumCulled=false;sc.add(lanterns);
    const LCOL=new THREE.Color('#ffb0bf'),LCOL2=new THREE.Color('#ffe2b8');
    const lgPos=new Float32Array(36*3).fill(-9),lgGeo=new THREE.BufferGeometry();lgGeo.setAttribute('position',new THREE.BufferAttribute(lgPos,3));const lgT=tex(64,64,(c,w)=>{const g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(255,220,170,1)');g.addColorStop(.35,'rgba(255,190,150,.35)');g.addColorStop(1,'rgba(255,190,150,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
    const lgGlow=new THREE.Points(lgGeo,new THREE.PointsMaterial({size:.9,map:lgT,color:'#ffd2a8',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));lgGlow.frustumCulled=false;sc.add(lgGlow);/* quầng sáng quanh mỗi đèn */
    for(let i=0;i<36;i++){dummy.position.set(0,-2,0);dummy.rotation.set(0,0,0);dummy.scale.setScalar(.001);dummy.updateMatrix();lanterns.setMatrixAt(i,dummy.matrix);lanterns.setColorAt(i,LCOL)}
    const roofY=z=>EAVE+(HD-Math.abs(z))/HD*(RIDGE-EAVE);
    const slotPos=i=>{const col=i%6,row=Math.floor(i/6),x=-6.25+col*2.5+(row%2)*.6,z=-3.6+row*1.45;return [x,roofY(z)-.85-((col+row)%3)*.18,z]};
    // ---- Tường Tây: triển lãm 9 ô (đọc từ 4 kho 69/9 sẵn có) · Tường Đông: 18 lời chúc và Quầy trà
    const galT=tex(512,512,()=>{});const gallery=add(new THREE.PlaneGeometry(3.4,3.4),new THREE.MeshBasicMaterial({map:galT}),-HW+.06,2.55,2.65,0,Math.PI/2);add(new THREE.BoxGeometry(.05,3.6,3.6),M(C.col),-HW+.03,2.55,2.65);
    const wallT=tex(768,384,()=>{});const wishWall=add(new THREE.PlaneGeometry(4.4,2.2),new THREE.MeshBasicMaterial({map:wallT}),HW-.06,2.9,2.65,0,-Math.PI/2);add(new THREE.BoxGeometry(.05,2.4,4.6),M(C.col),HW-.03,2.9,2.65);
    const counter=add(new THREE.BoxGeometry(.7,.95,3.0),M('#5a452f'),HW-.55,.475,2.65);
    const pot=add(new THREE.LatheGeometry([[0,0],[.12,.01],[.16,.1],[.13,.2],[.05,.24]].map(([a,b])=>new THREE.Vector2(a,b)),8),M('#7a3e2a',{roughness:.6}),HW-.55,.95,1.75);
    const steam=add(new THREE.PlaneGeometry(.25,.6),glow('#fff4e0',0),HW-.55,1.45,1.75,0,-Math.PI/2);
    // ---- cổ vũ dịu nhẹ: Points (cánh sen · lụa vàng · vỗ tay êm) bay quanh sân khấu
    const PN=120,pGeo=new THREE.BufferGeometry(),pPos=new Float32Array(PN*3),pCol=new Float32Array(PN*3);pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
    const dotT=tex(64,64,(c,w)=>{const g=c.createRadialGradient(32,32,0,32,32,30);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,w)});
    const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.2,map:dotT,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));pts.frustumCulled=false;sc.add(pts);
    const parts=[...Array(PN)].map(()=>({life:0,x:0,y:-5,z:0,a:0,r:0,vy:0,va:0}));let partI=0;for(let i=0;i<PN;i++)pPos[i*3+1]=-5;
    const CHEER=[['🌸','Cánh sen','#f4a7b9'],['🎗️','Lụa vàng','#f2c75c'],['👏','Vỗ tay êm','#fff4dc']];
    function cheerBurst(e,k){const col=new THREE.Color(CHEER[e][2]),from=k==null?[0,2,SZ+2]:[CPOS[k][0],1.2,CPOS[k][1]];for(let n=0;n<14;n++){const p=parts[partI++%PN];p.life=1;p.x=from[0]+(Math.random()-.5)*.6;p.y=from[1];p.z=from[2];p.a=Math.random()*Math.PI*2;p.r=2.2+Math.random()*1.6;p.vy=.5+Math.random()*.5;p.va=(Math.random()<.5?-1:1)*(.4+Math.random()*.4);p.tx=0;p.tz=SZ+.4;p.k=0;p.c=col}
      if(e===2){strike(1600+Math.random()*300,.08,.03,[[1,1]]);setTimeout(()=>strike(1500,.08,.025,[[1,1]]),110)}else strike(e?988:784,1.2,.02,[[1,1],[2,.2]])}
    // ---- âm thanh: ngũ cung C–D–E–G–A, 6 chất âm mộc
    const ac=audio();const NOTE=[261.63,293.66,329.63,392,440];
    function voice(kind,p,g){if(!ac)return;const f=NOTE[(p-1)%5]*(p>5?2:1);g=g==null?1:g;
      if(kind==='tranh'){strike(f,1.8,.09*g,[[1,1],[2,.35],[3,.12],[4,.05]])}
      else if(kind==='chuong'){strike(f*2,3.2,.06*g,[[1,1],[2.76,.3],[5.4,.1]])}
      else if(kind==='mo'){strike(f*1.5,.14,.11*g,[[1,1],[1.6,.4]]);if(p>=4)strike(f*2,1.6,.03*g,[[1,1],[2.76,.25]])}
      else if(kind==='trung'){strike(f*2,.55,.09*g,[[1,1],[3.9,.25],[9.1,.06]])}
      else if(kind==='sao'||kind==='bau'){const t=ac.currentTime,o=ac.createOscillator(),v=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain(),dur=kind==='sao'?1.3:1.9;o.type=kind==='sao'?'sine':'triangle';
        if(kind==='bau'){o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f,t+.16)}else o.frequency.value=f*2;lfo.frequency.value=5.2;lg.gain.value=kind==='sao'?f*.012:f*.006;lfo.connect(lg).connect(o.frequency);
        v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime((kind==='sao'?.07:.09)*g,t+(kind==='sao'?.09:.02));v.gain.exponentialRampToValueAtTime(.0004,t+dur);o.connect(v).connect(ac.destination);o.start(t);lfo.start(t);o.stop(t+dur+.05);lfo.stop(t+dur+.05)}}
    // ---- nội dung: chương trình, câu đố văn hóa, ghép câu, đàm đạo, hái lộc
    const PROGRAMS={sen:{name:'Múa Sen',dur:150,step:.6,robe:'#f0c4c8',seed:11},quat:{name:'Múa Quạt Lụa',dur:150,step:.45,robe:'#e9c46a',seed:23},hoatau:{name:'Hòa tấu Đàn Tranh · Sáo Trúc · Đàn Bầu',dur:180,step:.5,robe:'#7a5a3c',seed:37}};
    const QUIZ=[
      ['do','Đàn bầu (độc huyền cầm) có mấy dây?',['1 dây','2 dây','3 dây','16 dây'],0,'Đàn bầu chỉ có một dây; người chơi tạo cao độ bằng cần đàn và bồi âm.'],
      ['do','Đàn tranh phổ biến ngày nay thường có bao nhiêu dây?',['7 dây','12 dây','16 dây','36 dây'],2,'Đàn tranh còn gọi là đàn thập lục: 16 dây.'],
      ['do',"Đàn T'rưng là nhạc cụ tre nứa của vùng nào?",['Tây Bắc','Tây Nguyên','Nam Bộ','Đồng bằng sông Hồng'],1,"Đàn T'rưng gắn với đồng bào các dân tộc Tây Nguyên."],
      ['do','Quan họ là dân ca của vùng nào?',['Huế','Nghệ Tĩnh','Kinh Bắc (Bắc Ninh, Bắc Giang)','Nam Bộ'],2,'Dân ca Quan họ Bắc Ninh được UNESCO ghi danh năm 2009.'],
      ['do','Nhã nhạc cung đình Huế được UNESCO vinh danh năm nào?',['1993','2003','2013','2023'],1,'Năm 2003, Nhã nhạc được công nhận là kiệt tác di sản phi vật thể.'],
      ['do','Thang âm ngũ cung có mấy âm?',['3','5','7','12'],1,'Năm âm: vì thế ai bấm phím nào cũng hòa âm êm tai.'],
      ['do','Múa rối nước sinh ra từ vùng nào?',['Đồng bằng sông Hồng','Tây Nguyên','Duyên hải miền Trung','Đồng bằng sông Cửu Long'],0,'Múa rối nước gắn với làng quê đồng bằng Bắc Bộ.'],
      ['do','Tết Trung thu rơi vào ngày nào âm lịch?',['Rằm tháng Giêng','Mùng 5 tháng 5','Rằm tháng 7','Rằm tháng 8'],3,'Rằm tháng Tám, đêm trăng tròn sáng nhất năm.'],
      ['doi','Ghép câu: «Thịt mỡ, dưa hành, câu đối đỏ»',['Cây nêu, tràng pháo, bánh chưng xanh','Hoa đào, mứt bí, áo dài hồng','Trăng rằm, đèn kéo, bánh nướng thơm','Ruộng lúa, cánh cò, khói lam chiều'],0,'Câu đối Tết quen thuộc của người Việt.'],
      ['doi','Ghép câu ca dao: «Gió đưa cành trúc la đà»',['Mây trôi lững thững qua nhà người thương','Tiếng chuông Trấn Vũ, canh gà Thọ Xương','Đêm khuya thanh vắng một mình ngân nga','Đường lên xứ Lạng bao xa'],1,'Ca dao về Hà Nội: Trấn Vũ, Thọ Xương.'],
      ['doi','Ghép câu ca dao: «Công cha như núi Thái Sơn»',['Nghĩa mẹ như nước trong nguồn chảy ra','Lòng con như biển bao la','Thờ cha kính mẹ mới là đạo con','Ơn thầy như ánh trăng rằm'],0,'Câu tiếp theo: «Một lòng thờ mẹ kính cha…»'],
      ['talk','Đàm đạo tối nay: mình cùng kể về điều gì?',['Ký ức Tết quê','Một câu hát mẹ ru','Món ăn chữa lành','Một nơi thấy bình yên'],-1,''],
      ['talk','Tiết mục nào bạn muốn xem tiếp?',['Múa Sen','Múa Quạt Lụa','Hòa tấu Đàn Tranh & Sáo','Một bài hát cùng hát'],-1,'']];
    const LOC=['Bình an như nước, mềm mà bền.','Năm nay lòng nhẹ, bước chân vững.','Có người thương, có việc vui, có giấc ngủ ngon.','Sức khỏe dồi dào, tâm ý thong dong.','Gieo một hạt lành, gặt mùa an.','Lời hiền đi trước, phúc lành theo sau.','Thở chậm một nhịp, việc khó hóa dễ.','Nhà ấm, bếp đỏ, bạn hiền.','Mỗi ngày một niềm biết ơn nhỏ.','Học điều mới, giữ điều tốt.','Sen trong đầm: gần bùn mà vẫn thơm.','Đi chậm mà xa, sống hiền mà sáng.'];
    // ---- trạng thái chung (chỉ trong bộ nhớ của trang: lời chúc, đèn, phiếu chọn không lưu Supabase)
    const S={joined:false,me:'me',role:'guest',list:[],assign:{},leader:'me',myC:0,pickC:null,tab:'stage',show:null,quiz:null,tally:[0,0,0,0],votes:new Map(),myVote:null,lantern:new Map(),wall:new Map(),lgo:null,loc:null,n:0,note:'',muted:false,video:null};
    const TOUCH=window.matchMedia&&matchMedia('(pointer:coarse)').matches,KEYS=TOUCH?'chạm bàn của mình để gõ':'bấm phím 1–5 để hòa tấu';
    const isLeader=()=>!S.joined||S.leader===S.me;
    const canHost=()=>isLeader();
    const nameOf=id=>{if(id===S.me)return myName();const p=S.list.find(x=>x.id===id);return clean(p&&p.name,24)||'Một người bạn'};
    const send=p=>{if(S.joined&&window.anyenSpaceChat)return window.anyenSpaceChat.send(p);return false};
    // Xếp chỗ giống nhau trên mọi máy: theo giờ vào; ai đã chọn đúng một bục còn trống thì ngồi bục đó, ai chọn cụm thì vào bục trống đầu tiên của cụm, còn lại tự vào bục trống theo vòng 6 cụm.
    function computeSeats(){/* 01/12: chỗ của mình lấy theo lựa chọn vừa bấm trên máy này (presence báo về chậm hơn, trước đây chạm bục khi đang trong phòng 36 người thì nhân vật không đi tới ngồi) */const mineP=S.pickS!=null||S.pickC!=null?{c:S.pickC,s:S.pickS}:{};let list=S.joined?S.list.map(p=>p.id===S.me?Object.assign({},p,mineP):p):[{id:S.me,t:0,c:S.pickC,s:S.pickS}];if(S.joined&&!list.some(p=>p.id===S.me))list=list.concat([Object.assign({id:S.me,t:Date.now()},mineP)]);const taken=new Set(),assign={};let rr=0;
      const order=[...list].sort((a,b)=>(a.t||0)-(b.t||0)||String(a.id).localeCompare(String(b.id)));
      for(const p of order)if(Number.isInteger(p.s)&&p.s>=0&&p.s<36&&!taken.has(p.s)){assign[p.id]=p.s;taken.add(p.s)}
      const freeIn=k=>{for(let j=0;j<6;j++){const i=k+j*6;if(!taken.has(i))return i}return -1};
      for(const p of order){if(assign[p.id]!=null)continue;let i=Number.isInteger(p.c)&&p.c>=0&&p.c<6?freeIn(p.c):-1;if(i<0){for(let j=0;j<6&&i<0;j++)i=freeIn((rr+j)%6);if(i>=0)rr=(i%6+1)%6}if(i<0)break;assign[p.id]=i;taken.add(i)}
      S.assign=assign;const mine=assign[S.me];S.myC=mine==null?(S.pickC||0):mine%6;
      const hosts=S.list.filter(p=>p.host).sort((a,b)=>(a.t||0)-(b.t||0));S.leader=S.joined?((hosts[0]||[...S.list].sort((a,b)=>(a.t||0)-(b.t||0)||String(a.id).localeCompare(String(b.id)))[0]||{id:S.me}).id):S.me;
      for(let i=0;i<36;i++)seats.setColorAt(i,SEAT_OFF);for(const [id,i] of Object.entries(assign))seats.setColorAt(i,id===S.me?SEAT_ME:SEAT_ON);seats.instanceColor.needsUpdate=true;
      let n=0;S.sitIds=[];for(const [id,i] of Object.entries(assign)){if(id===S.me&&st.walk)continue;S.sitIds.push(id);const [x,z]=seatPos(i),p=id===S.me?{col:myColor()}:list.find(q=>q.id===id)||{},yaw=Math.atan2(-x*.15,SZ-z);/* quay mặt về sân khấu */
        dummy.position.set(x,.2,z);dummy.rotation.set(0,yaw,0);dummy.scale.setScalar(1);dummy.updateMatrix();sitBody.setMatrixAt(n,dummy.matrix);sitBody.setColorAt(n,new THREE.Color(/^#[0-9a-f]{6}$/i.test(p.col||'')?p.col:'#c9b48c'));
        dummy.position.set(x,.2+.78,z);dummy.scale.set(1,1.2,1);dummy.updateMatrix();sitHead.setMatrixAt(n,dummy.matrix);n++}
      sitBody.count=sitHead.count=n;sitBody.instanceMatrix.needsUpdate=sitHead.instanceMatrix.needsUpdate=true;if(sitBody.instanceColor)sitBody.instanceColor.needsUpdate=true;sitBody.boundingSphere=null;
      CPOS.forEach((_,k)=>tables.setColorAt(k,new THREE.Color(k===S.myC?'#f6dca0':'#ffffff')));tables.instanceColor.needsUpdate=true}
    function walkToMySeat(){const i=S.assign[S.me];if(i==null||!st.walk||!st.walk.goSeat)return;const [x,z,a]=seatPos(i);st.camOv=false;st.walk.goSeat({x,z,a:Math.atan2(-x*.15,SZ-z),y:.2,ax:x+Math.sin(a)*.5,az:z+Math.cos(a)*.5})}
    const clusterOf=id=>{const i=S.assign[id];return i==null?null:i%6};
    // ---- màn chiếu 16:9
    function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
    function wrap(c,text,x,y,maxW,lh,maxL){const words=String(text).split(' ');let ln='',n=0;for(const w of words){const t=ln?ln+' '+w:w;if(c.measureText(t).width>maxW&&ln){c.fillText(ln,x,y+n*lh);n++;ln=w;if(n>=maxL)return}else ln=t}if(ln&&n<maxL)c.fillText(ln,x,y+n*lh)}
    let scrDirty=true,scrLast=0;
    function drawScreen(){const c=scrT.c,w=1024,h=576;const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b2a22');g.addColorStop(1,'#0e1512');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#c8a96a';c.lineWidth=3;c.strokeRect(14,14,w-28,h-28);c.textAlign='center';
      const now=Date.now();
      if(S.lgo&&S.lgo>now-1500){const s=Math.max(0,Math.ceil((S.lgo-now)/1000));c.fillStyle='#f6dca0';c.font='600 40px system-ui, sans-serif';c.fillText('🏮 CÙNG THẢ 36 ĐÈN HOA AN YÊN',w/2,150);c.font='700 200px Cambria,Noto Serif,Georgia, serif';c.fillText(s?String(s):'✦',w/2,390);c.font='26px system-ui, sans-serif';c.fillStyle='#e8d7b0';c.fillText('Viết một lời chúc bình an ở bảng dưới, đèn sẽ tự bay khi đếm xong',w/2,470);}
      else if(S.quiz){const q=QUIZ[S.quiz.i];if(!q)return;c.fillStyle='#e8cf95';c.font='600 26px system-ui, sans-serif';c.fillText(q[0]==='talk'?'💬 ĐÀM ĐẠO · BÌNH CHỌN':q[0]==='doi'?'📜 GHÉP CÂU ĐỐI · CA DAO':'❓ ĐỐ VUI VĂN HÓA VIỆT',w/2,64);c.fillStyle='#fbf1dc';c.font='600 36px Cambria,Noto Serif,Georgia, serif';wrap(c,q[1],w/2,118,880,44,2);
        const tot=S.tally.reduce((a,b)=>a+b,0);q[2].forEach((o,k)=>{const y=210+k*80,pct=tot?S.tally[k]/tot:0,right=S.quiz.r&&q[3]===k;c.fillStyle='rgba(255,255,255,.06)';roundRect(c,80,y,864,62,14);c.fill();c.fillStyle=right?'rgba(140,200,140,.55)':'rgba(217,163,56,.42)';if(pct>0){roundRect(c,80,y,Math.max(28,864*pct),62,14);c.fill()}
          c.strokeStyle=S.myVote===k?'#f6dca0':'rgba(200,169,106,.5)';c.lineWidth=S.myVote===k?3:1.5;roundRect(c,80,y,864,62,14);c.stroke();c.textAlign='left';c.fillStyle='#fbf1dc';c.font='28px system-ui, sans-serif';c.fillText('ABCD'[k]+'. '+o+(right?'  ✓':''),104,y+41);c.textAlign='right';c.fillText(Math.round(pct*100)+'%',920,y+41);c.textAlign='center'});
        c.fillStyle='#cdb98e';c.font='22px system-ui, sans-serif';c.fillText(S.quiz.r&&q[4]?q[4]:tot+' phiếu · tỷ lệ chọn hiện trực tiếp · không chấm điểm',w/2,548)}
      else if(S.loc&&now-S.loc.at<20000){c.fillStyle='#f2c46a';c.font='600 40px system-ui, sans-serif';c.fillText('🧧 HÁI LỘC ĐẦU XUÂN',w/2,150);c.fillStyle='#fbf1dc';c.font='italic 44px Cambria,Noto Serif,Georgia, serif';wrap(c,'“'+LOC[S.loc.i]+'”',w/2,280,820,58,3);c.font='24px system-ui, sans-serif';c.fillStyle='#cdb98e';c.fillText('Lộc của riêng bạn · mỗi người một lá',w/2,480)}
      else if(S.show&&S.show.p!=='video'){const P=PROGRAMS[S.show.p],el=Math.max(0,(now-S.show.at)/1000);c.fillStyle='#e8cf95';c.font='600 28px system-ui, sans-serif';c.fillText('ĐÊM CA MÚA NHẠC AN YÊN · ĐANG DIỄN',w/2,80);c.fillStyle='#fbf1dc';c.font='600 56px Cambria,Noto Serif,Georgia, serif';wrap(c,P.name,w/2,200,900,64,2);
        c.fillStyle='rgba(255,255,255,.12)';c.fillRect(160,400,704,10);c.fillStyle='#d9a338';c.fillRect(160,400,704*Math.min(1,el/P.dur),10);c.font='26px system-ui, sans-serif';c.fillStyle='#cdb98e';const mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');c.fillText(mm(Math.min(el,P.dur))+' / '+mm(P.dur)+' · đồng bộ '+(S.joined?S.n:1)+' khán giả',w/2,460);c.fillText('Bấm 🌸 🎗️ 👏 để cổ vũ dịu nhẹ',w/2,505)}
      else{c.fillStyle='#e8cf95';c.font='600 30px system-ui, sans-serif';c.fillText('NHÀ VĂN HÓA LÀNG YÊN',w/2,100);c.fillStyle='#fbf1dc';c.font='600 52px Cambria,Noto Serif,Georgia, serif';c.fillText('Đêm Ca Múa Nhạc An Yên',w/2,190);c.font='28px system-ui, sans-serif';c.fillStyle='#e8d7b0';
        ['🎭 Múa Sen · Múa Quạt Lụa · Hòa tấu Đàn Tranh, Sáo Trúc, Đàn Bầu','🎶 Hòa tấu 36 nhịp gõ ngũ cung · '+(TOUCH?'chạm bàn nhạc cụ':'phím 1–5'),'🏮 Thả 36 đèn hoa lên vòm mái','❓ Đố vui văn hóa · ghép câu đối · hái lộc','🍵 Tiệc trà · triển lãm 9 ô · 18 lời chúc'].forEach((t,k)=>c.fillText(t,w/2,270+k*48));
        c.fillStyle='#cdb98e';c.font='24px system-ui, sans-serif';c.fillText((S.joined?S.n+'/36 người trong phòng':'Trải nghiệm riêng')+(isLeader()?' · bạn đang dẫn chương trình':''),w/2,535)}
      scrT.needsUpdate=true;scrDirty=false}
    // ---- tường lời chúc 18 thẻ và triển lãm 9 ô
    function drawWall(){const c=wallT.c,w=768,h=384;c.fillStyle='#46552f';c.fillRect(0,0,w,h);c.fillStyle='#e8cf95';c.font='600 20px system-ui, sans-serif';c.textAlign='center';c.fillText('BỨC TƯỜNG 18 LỜI CHÚC LÀNH',w/2,26);
      const items=[...S.wall.values()].sort((a,b)=>b.at-a.at).slice(0,18);for(let k=0;k<18;k++){const x=12+(k%6)*125,y=40+Math.floor(k/6)*114,it=items[k];c.save();c.translate(x+58,y+52);c.rotate(((k*37)%7-3)*.012);c.fillStyle=it?['#f4ead6','#f6e2c4','#efe6d0'][k%3]:'rgba(244,234,214,.22)';c.fillRect(-56,-48,112,98);c.fillStyle='#b8873a';c.beginPath();c.arc(0,-42,4,0,Math.PI*2);c.fill();
        if(it){c.fillStyle='#3a2a1c';c.font='italic 13px Cambria,Noto Serif,Georgia, serif';c.textAlign='center';wrap(c,it.w,0,-20,100,15,4);c.font='600 11px system-ui, sans-serif';c.fillStyle='#8c6a34';c.fillText('— '+clean(it.name,14),0,40)}c.restore()}wallT.needsUpdate=true}
    const GAL={rows:[],state:'loading'};
    function drawGallery(){const c=galT.c,w=512;c.fillStyle='#46552f';c.fillRect(0,0,w,w);c.fillStyle='#e8cf95';c.font='600 18px system-ui, sans-serif';c.textAlign='center';c.fillText('TRIỂN LÃM 9 Ô · 4 KHO LÀNG',w/2,24);
      for(let k=0;k<9;k++){const x=16+(k%3)*162,y=36+Math.floor(k/3)*158,it=GAL.rows[k];c.fillStyle='#1c140d';c.fillRect(x,y,150,146);c.strokeStyle='#a6824b';c.lineWidth=3;c.strokeRect(x+3,y+3,144,140);
        if(!it){c.fillStyle='rgba(232,207,149,.35)';c.font='13px system-ui, sans-serif';c.fillText(GAL.state==='loading'?'Đang mở kho…':'Ô trống',x+75,y+78);continue}
        c.fillStyle=it.bg;c.fillRect(x+12,y+12,126,92);c.font='44px system-ui, sans-serif';c.fillStyle='#fff';c.fillText(it.icon,x+75,y+74);c.font='600 12px system-ui, sans-serif';c.fillStyle='#f6e7c8';c.fillText(clean(it.title,20),x+75,y+122);c.font='11px system-ui, sans-serif';c.fillStyle='#cdb98e';c.fillText(clean(it.by,18),x+75,y+137)}galT.needsUpdate=true}
    async function loadGallery(){drawGallery();const db=typeof flowerDb!=='undefined'?flowerDb:null;const out={flowers:[],robes:[],pots:[],aromas:[]};
      if(db&&typeof ARCH!=='undefined'){await Promise.all(Object.keys(out).map(async kind=>{const A=ARCH[kind];if(!A)return;for(const cols of A.cols){try{const {data,error}=await db.from(A.table).select(cols).order('seq',{ascending:false}).limit(STORE_FETCH);if(!error&&data){out[kind]=pickNine(data);return}}catch(e){return}}}))}
      const card={flowers:r=>({icon:(r.flowers||[]).slice(0,3).map(f=>(FLOWER_KINDS[f]||{}).icon||'🌸').join('')||'💐',bg:'#3d4a32',title:'Bó hoa dâng Phật',kind:'flowers'}),
        robes:r=>({icon:'🟧',bg:String(r.color||'#c98a1c').replace(/[^#0-9a-fA-F]/g,'').slice(0,7)||'#c98a1c',title:(Number(r.dieu)||5)+' điều y',kind:'robes'}),
        pots:r=>({icon:'🏺',bg:(typeof GOM_FIRED!=='undefined'&&GOM_FIRED[(Number(r.seed)||0)%GOM_FIRED.length]||[0,'#a0502e'])[1],title:(typeof GOM_SHAPES!=='undefined'&&(GOM_SHAPES[r.shape]||GOM_SHAPES[0]).name)||'Gốm Bàu Trúc',kind:'pots'}),
        aromas:r=>({icon:r.form==='tui'?'👝':'🫙',bg:'#4a3a52',title:clean(r.title,20)||(r.form==='tui'?'Túi thơm':'Lọ Ước'),kind:'aromas'})};
      const take=[['pots',3],['flowers',2],['robes',2],['aromas',2]],rows=[];for(const [k,n] of take)for(const r of out[k].slice(0,n))rows.push(Object.assign(card[k](r),{by:clean(r.name,18)||'Khách Làng Yên',row:r}));
      for(const [k] of take)for(const r of out[k].slice(take.find(x=>x[0]===k)[1]))if(rows.length<9)rows.push(Object.assign(card[k](r),{by:clean(r.name,18)||'Khách Làng Yên',row:r}));
      GAL.rows=rows.slice(0,9);GAL.state='ready';drawGallery();if(S.tab==='tea'&&S.sub==='gallery')render()}
    // ---- đèn hoa
    const L=[];/* {id,w,name,k,t0,slot} */
    function placeLantern(id,w,name){w=clean(w,60);if(!w)return;let it=S.lantern.get(id);if(it){it.w=w;it.name=name;return it}
      const used=new Set([...S.lantern.values()].map(x=>x.slot));let slot=0;while(used.has(slot)&&slot<36)slot++;if(slot>=36){const old=[...S.lantern.values()].sort((a,b)=>a.t0-b.t0)[0];if(!old)return;S.lantern.delete(old.id);slot=old.slot}
      const k=clusterOf(id);it={id,w,name,k:k==null?Math.floor(Math.random()*6):k,t0:performance.now(),slot};S.lantern.set(id,it);strike(523,2.5,.035,[[1,1],[2,.25],[3,.08]]);return it}
    function releaseMine(w){w=clean(w,60);if(!w){rmHint('Viết một lời chúc bình an ngắn trước khi thả đèn nhé');return}S.myWish=w;placeLantern(S.me,w,myName());send({k:'l',w});rmHint('🏮 Đèn hoa của bạn đang bay lên vòm mái · chạm một đèn để đọc lời chúc');goView('roof');render()}
    // ---- góc nhìn (trượt mềm)
    const VIEWS={overview:[0,1.1,-.8,0,.34,8.6],stage:[0,1.8,-3.3,0,.16,4.4],roof:[0,4.4,-.6,0,-.22,6.4],gallery:[-HW+.1,2.5,2.65,Math.PI/2,.04,3.6],wall:[HW-.1,2.8,2.65,-Math.PI/2,.04,3.6],tea:[HW-.6,1.2,2.2,-Math.PI/2+.3,.25,3]};
    /* có nhân vật đi lại: góc máy dựng sẵn bắt đầu từ đúng chỗ camera đang đứng, giữ tới khi người chơi bước đi (world3d st.camOv) */
    let tw=null;function goView(k){let v=VIEWS[k];if(k==='mine'){const [x,z]=CPOS[S.myC];v=[x,.8,z-.4,0,.5,4.6]}if(!v)return;
      if(st.walk&&!st.camOv){const f=new THREE.Vector3();st.cam.getWorldDirection(f);st.dist=5;st.pitch=Math.asin(Math.max(-1,Math.min(1,-f.y)));st.yaw=Math.atan2(-f.x,-f.z);st.target.copy(st.cam.position).addScaledVector(f,5);st.target.y-=.4}
      v=v.slice();{const asp=st.cam.aspect||1.6;if(asp<1)v[5]=Math.min(st.maxD,v[5]/Math.sqrt(asp))}/* điện thoại dọc: lùi xa hơn cho vừa khung */v[3]=st.yaw+Math.atan2(Math.sin(v[3]-st.yaw),Math.cos(v[3]-st.yaw));st.camOv=true;tw={a:[st.target.x,st.target.y,st.target.z,st.yaw,st.pitch,st.dist],b:v,t0:performance.now()};st.yawC=v[3]}
    st.minD=2.4;st.maxD=9.2;st.target.set(0,1.5,1.5);st.yaw=0;st.pitch=.12;st.dist=6;goView('overview');if(st.walk)st.camOv=false;
    /* bàn, bục ngồi và quầy trà là vật cản: nhân vật đi vòng, không xuyên qua */
    st.blocks=CPOS.map(([x,z])=>[x-1.2,z-1.2,x+1.2,z+1.2]).concat([[HW-.95,1.1,HW,4.2]]);
    // ---- chương trình biểu diễn (đồng bộ mốc giây sync_ts: mỗi máy tính thời điểm bắt đầu theo đồng hồ của người dẫn trừ độ lệch)
    let vidEl=null,vidTex=null;
    function stopVideo(){if(vidEl){try{vidEl.pause()}catch(e){}vidEl.removeAttribute('src');try{vidEl.load()}catch(e){}vidEl=null}if(vidTex){vidTex.dispose();vidTex=null}scrMat.map=scrT;scrMat.needsUpdate=true}
    function startVideo(url,at){stopVideo();const v=document.createElement('video');v.crossOrigin='anonymous';v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=url;vidEl=v;
      const sync=()=>{if(vidEl!==v||!S.show)return;const el=(Date.now()-S.show.at)/1000;if(isFinite(v.duration)&&el>v.duration+1){return}if(Math.abs(v.currentTime-el)>1.5)try{v.currentTime=Math.max(0,el)}catch(e){}};
      v.addEventListener('loadedmetadata',sync);v.addEventListener('error',()=>{if(vidEl===v){rmHint('Không mở được video này trên máy bạn (cần đường dẫn https tới tệp mp4/webm cho phép CORS)');stopVideo()}});
      vidTex=new THREE.VideoTexture(v);vidTex.colorSpace=THREE.SRGBColorSpace;scrMat.map=vidTex;scrMat.needsUpdate=true;v.muted=S.muted;v.play().catch(()=>{v.muted=true;S.muted=true;v.play().catch(()=>{});rmHint('Video đang chạy không tiếng · bấm 🔊 Bật tiếng ở bảng Sân khấu');render()});S.vsync=sync}
    function startShow(p,at,url,remote){if(p!=='video'&&!PROGRAMS[p])return;S.ask=false;stopShow(true);S.show={p,at,url:p==='video'?url:null,step:-1};
      if(p==='video')startVideo(url,at);else{const P=PROGRAMS[p];NPC.forEach(n=>{n.robe.color.set(p==='hoatau'?['#7a5a3c','#5a6a4c','#6a4a5c'][n.i]:P.robe)})}
      layoutNPC();if(!remote){send({k:'show',p,at,u:p==='video'?url:undefined})}scrDirty=true;goView('stage');render()}
    function stopShow(silent,remote){if(!S.show)return;S.show=null;stopVideo();layoutNPC();if(!silent&&!remote)send({k:'stop'});scrDirty=true;render()}
    function layoutNPC(){const p=S.show&&S.show.p;NPC.forEach(n=>{n.g.visible=p!=='video';n.lotus.visible=n.lotus2.visible=p==='sen';n.fan.visible=n.fan2.visible=p==='quat';n.non.visible=p==='quat';n.flaps.forEach(f=>f.visible=p!=='hoatau');n.inst.visible=p==='hoatau';n.body.scale.set(1,p==='hoatau'?.62:1,1);n.body.position.y=p==='hoatau'?.39:.62;n.head.position.y=p==='hoatau'?1.0:1.42;
      n.arms.forEach(a=>a.position.y=p==='hoatau'?.8:1.18);n.inst.position.set(0,p==='hoatau'?(n.i===1?.95:.12):0,p==='hoatau'?(n.i===1?.18:.42):0);n.inst.rotation.set(0,n.i===1?0:0,0);n.g.position.set((n.i-1)*1.9,STAGE_Y,SZ-.2);n.g.rotation.set(0,0,0)})}
    const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    function melodyAt(p,step){const r=rng(PROGRAMS[p].seed*1000+Math.floor(step/8))();const phrase=[0,1,2,4,3,2,1,0].map((d,i)=>(d+Math.floor(r*5)+(i===7?0:0))%5+1);return phrase[step%8]}
    function tickShow(t){const sh=S.show;if(!sh){NPC.forEach(n=>{n.arms[0].rotation.z=-.25;n.arms[1].rotation.z=.25;n.g.rotation.y=0});return}/* 29/11 tối (người dùng dặn): vũ công đứng yên khi chưa có tiết mục */
      const el=(Date.now()-sh.at)/1000;if(sh.p==='video'){if(((t*2)|0)%10===0&&S.vsync)S.vsync();return}
      const P=PROGRAMS[sh.p];if(el>=P.dur){if(isLeader())stopShow(false);else stopShow(true,true);rmHint('🎭 '+P.name+' đã khép lại · cảm ơn bạn đã cùng xem');return}if(el<0)return;
      const step=Math.floor(el/P.step);if(step!==sh.step){const first=sh.step<0;sh.step=step;if(!first||el-step*P.step<.2){const m=melodyAt(sh.p,step);
        if(sh.p==='sen'){voice('tranh',m,.8);if(step%4===0)voice('sao',melodyAt(sh.p,step+2),.9)}else if(sh.p==='quat'){voice('tranh',m,.8);if(step%2===0)voice('mo',3,.6)}else{voice('tranh',m,.8);if(step%4===0)voice('sao',melodyAt(sh.p,step+3),.8);if(step%2===1)voice('bau',melodyAt(sh.p,step+5),.8);NPC.forEach(n=>n.hit=performance.now())}}}
      NPC.forEach(n=>{const i=n.i,ph=el*(sh.p==='quat'?1.6:1)+i*2.1;n.flaps.forEach((f,j)=>{f.rotation.x=(j?-1:1)*(.18+.22*Math.abs(Math.sin(ph*1.3+j)))});if(sh.p==='sen'){n.g.position.x=(i-1)*1.9+Math.sin(el*.35+i*2.1)*.7;n.g.position.z=SZ-.2+Math.cos(el*.35+i*2.1)*.5;n.g.rotation.y=Math.sin(ph*.6)*.7;n.arms[0].rotation.z=-1.3-Math.sin(ph*1.1)*.5;n.arms[1].rotation.z=1.5+Math.sin(ph*1.1+1)*.6}
        else if(sh.p==='quat'){n.g.position.x=(i-1)*1.9+Math.sin(el*.5+i)*.5;n.g.rotation.y=Math.sin(ph*.8)*.9;n.arms[0].rotation.z=-.9-Math.sin(ph*2)*.4;n.arms[1].rotation.z=1.1+Math.sin(ph*2.4)*.8;n.fan.rotation.z=Math.sin(ph*3)*.6}
        else{const u=Math.max(0,1-(performance.now()-(n.hit||0))/300);n.arms[0].rotation.z=-.7-u*.25;n.arms[1].rotation.z=.7+u*.3;n.g.rotation.y=0}})}
    // ---- câu đố / bình chọn
    let qsT=0;function pushTally(){if(!isLeader()||!S.quiz)return;clearTimeout(qsT);qsT=setTimeout(()=>{if(S.quiz)send({k:'qs',i:S.quiz.i,c:S.tally,r:S.quiz.r?1:0,at:S.quiz.at})},350)}
    function recount(){const c=[0,0,0,0];for(const v of S.votes.values())if(v>=0&&v<4)c[v]++;S.tally=c;scrDirty=true}
    function openQuiz(i,at,remote){if(!QUIZ[i])return;S.quiz={i,r:false,at};S.votes=new Map();S.myVote=null;S.tally=[0,0,0,0];S.lgo=null;if(!remote)send({k:'q',i,at});scrDirty=true;S.tab='quiz';goView('stage');render()}
    function vote(c){if(!S.quiz||c<0||c>3)return;S.myVote=c;strike(660,.6,.03,[[1,1],[2,.2]]);if(isLeader()){S.votes.set(S.me,c);recount();pushTally()}else{send({k:'v',i:S.quiz.i,c});S.tally=S.tally.slice();scrDirty=true}render()}
    function reveal(remote){if(!S.quiz)return;S.quiz.r=true;if(!remote){send({k:'qa',i:S.quiz.i});pushTally()}const q=QUIZ[S.quiz.i];if(q&&q[3]>=0)strike(784,2,.04,[[1,1],[2,.3],[3,.1]]);scrDirty=true;render()}
    function closeQuiz(remote){if(!S.quiz)return;S.quiz=null;if(!remote)send({k:'qx'});scrDirty=true;render()}
    function haiLoc(remote){const i=Math.floor(Math.random()*LOC.length);S.loc={i,at:Date.now()};scrDirty=true;strike(880,1.4,.04,[[1,1],[2,.3]]);if(!remote&&isLeader()&&S.joined)send({k:'loc'});rmHint('🧧 Lộc của bạn: '+LOC[i]);journal('Hái lộc ở Nhà Văn Hóa: '+LOC[i]);render()}
    // ---- hòa tấu: gói nốt nhỏ, gửi theo lô 200 ms (tối đa 5 gói/giây/người)
    let batch=[],batchT0=0,batchTimer=0,recent=[];
    function playNote(p,remote,k){k=k==null?S.myC:k;const kind=CL[k][2];const now=performance.now();recent=recent.filter(x=>now-x<600);if(!remote||recent.length<10){voice(kind,p,remote?.55:1);recent.push(now)}wave(k);
      if(!remote){if(!batch.length)batchT0=now;batch.push([p,Math.min(999,Math.round(now-batchT0))]);if(batch.length>=8)flushNotes();else if(!batchTimer)batchTimer=setTimeout(flushNotes,200)}}
    function flushNotes(){clearTimeout(batchTimer);batchTimer=0;if(batch.length)send({k:'n',n:batch});batch=[]}
    // ---- tín hiệu phòng (mọi gói đều đã qua space-chat: kênh riêng nha_van_hoa, có from và t)
    let cheerLast=0,teaLast=0;
    on(window,'anyen-space-room',e=>{const m=e.detail||{};if(!S.joined||!m.from||m.from===S.me)return;const from=String(m.from),lead=from===S.leader,skew=Number.isFinite(+m.t)?Date.now()-(+m.t):0,local=x=>Number.isFinite(+x)?+x+skew:Date.now();
      switch(m.k){
        case 'n':{const k=clusterOf(from);if(k==null||!Array.isArray(m.n))return;m.n.slice(0,8).forEach(x=>{const p=Array.isArray(x)?x[0]|0:0,dt=Array.isArray(x)?Math.max(0,Math.min(999,x[1]|0)):0;if(p>=1&&p<=5)setTimeout(()=>playNote(p,true,k),dt)});return}
        case 'ch':{const e2=m.e|0;if(e2>=0&&e2<3)cheerBurst(e2,clusterOf(from));return}
        case 'l':{placeLantern(from,m.w,nameOf(from));if(S.tab==='lantern')render();return}
        case 'w':{const w=clean(m.w,60);if(w){S.wall.set(from,{w,name:nameOf(from),at:Date.now()});drawWall();if(S.tab==='tea')render()}return}
        case 'tea':{rmHint('🍵 '+nameOf(from)+' vừa rót trà ở Quầy Đông');return}
        case 'v':{if(isLeader()&&S.quiz&&(m.i|0)===S.quiz.i){const c=m.c|0;if(c>=0&&c<4){S.votes.set(from,c);recount();pushTally();if(S.tab==='quiz')render()}}return}
      }
      if(!lead)return;/* từ đây: chỉ người dẫn */
      if(m.k==='show'){const p=String(m.p||''),u=typeof m.u==='string'&&/^https:\/\/[^\s"'<>]{4,400}$/.test(m.u)?m.u:null;if(p==='video'&&!u)return;if(S.show&&S.show.p===p&&Math.abs(S.show.at-local(m.at))<1500)return;startShow(p,local(m.at),u,true);rmHint('🎭 Người dẫn mở tiết mục · cả phòng cùng xem')}
      else if(m.k==='stop')stopShow(true,true);
      else if(m.k==='q'){const i=m.i|0;if(!S.quiz||S.quiz.i!==i)openQuiz(i,local(m.at),true)}
      else if(m.k==='qs'){const i=m.i|0;if(!QUIZ[i])return;if(!S.quiz||S.quiz.i!==i)openQuiz(i,local(m.at),true);if(Array.isArray(m.c))S.tally=[0,1,2,3].map(k=>Math.max(0,Math.min(99,m.c[k]|0)));if(m.r)S.quiz.r=true;scrDirty=true;if(S.tab==='quiz')render()}
      else if(m.k==='qa')reveal(true);else if(m.k==='qx')closeQuiz(true);
      else if(m.k==='lgo'){const at=local(m.at);if(at>Date.now()-2000&&at<Date.now()+30000){S.lgo=at;scrDirty=true;S.tab='lantern';goView('roof');render()}}
      else if(m.k==='loc')haiLoc(true);
      else if(m.k==='vr'){if(S.quiz&&(m.i|0)===S.quiz.i&&S.myVote!=null)setTimeout(()=>send({k:'v',i:S.quiz.i,c:S.myVote}),200+Math.random()*1500)}});
    function resendMine(){const j=600+Math.random()*3500;setTimeout(()=>{if(!S.joined)return;if(S.myWish)send({k:'l',w:S.myWish});if(S.myWall)setTimeout(()=>send({k:'w',w:S.myWall}),400)},j)}
    function resendLeader(){if(!isLeader()||!S.joined)return;setTimeout(()=>{if(!isLeader())return;if(S.show)send({k:'show',p:S.show.p,at:S.show.at,u:S.show.url||undefined});if(S.quiz)send({k:'qs',i:S.quiz.i,c:S.tally,r:S.quiz.r?1:0,at:S.quiz.at})},300)}
    on(window,'anyen-space-result',e=>{const d=e.detail||{};if(d.id!=='nha_van_hoa')return;if(d.ok){S.joined=true;S.me=d.me||S.me;S.note='';resendMine()}else{S.joined=false;S.list=[];S.n=0;
      S.note=d.reason==='guest'||d.reason==='auth'?'Bạn đang trải nghiệm riêng · đăng nhập thành viên để cùng 36 người xem, chơi nhạc và thả đèn':d.reason==='full'?'Nhà Văn Hóa đã đủ 36 người · bạn đang trải nghiệm riêng':'Chưa kết nối được phòng 36 người · bạn đang trải nghiệm riêng'}computeSeats();scrDirty=true;render()});
    on(window,'anyen-space-people',e=>{const d=e.detail||{};if(d.id!=='nha_van_hoa')return;const grew=(d.n||0)>S.n;S.n=d.n||0;if(d.me)S.me=d.me;S.joined=true;
      S.list=Array.isArray(d.list)?d.list.map(p=>({id:String(p.id),name:clean(p.name,24),t:+p.t||0,host:!!p.host,c:Number.isInteger(p.c)?p.c:null,s:Number.isInteger(p.s)?p.s:null,col:/^#[0-9a-f]{6}$/i.test(p.col||'')?p.col:null})):[];const wasLead=S.leader,wasSeat=S.assign&&S.assign[S.me];computeSeats();if(wasSeat!=null&&S.assign[S.me]!=null&&S.assign[S.me]!==wasSeat&&st.walk&&st.walk.seat)walkToMySeat();
      if(grew){resendLeader();resendMine()}if(wasLead!==S.leader&&S.leader===S.me){rmHint('🎙️ Bạn đang dẫn chương trình cho cả phòng');if(S.quiz){S.votes=new Map();if(S.myVote!=null)S.votes.set(S.me,S.myVote);recount();send({k:'vr',i:S.quiz.i});pushTally()}}scrDirty=true;render()});
    // vai trò: Healer/Admin được ưu tiên dẫn (tự báo trong presence; chỉ ảnh hưởng ai điều khiển màn chiếu, không mở quyền dữ liệu nào)
    if(window.anyenSpaceChat&&window.anyenSpaceChat.meta)window.anyenSpaceChat.meta({col:myColor()});
    (async()=>{try{if(typeof window.anyenAuthClient!=='function')return;const c=await window.anyenAuthClient();if(!c)return;const {data}=await c.rpc('anyen_my_role');S.role=String(data||'guest');if(/therapist|admin/.test(S.role)&&window.anyenSpaceChat&&window.anyenSpaceChat.meta)window.anyenSpaceChat.meta({host:true})}catch(e){}})();
    function pickSeat(i){if(!(i>=0&&i<36))return;const who=Object.entries(S.assign).find(([id,j])=>j===i);if(who&&who[0]!==S.me){rmHint('Bục này đã có '+nameOf(who[0])+' ngồi · chạm một bục trống (màu tối) để ngồi');return}
      S.pickS=i;S.pickC=i%6;if(S.joined&&window.anyenSpaceChat&&window.anyenSpaceChat.meta)window.anyenSpaceChat.meta({s:i,c:i%6});computeSeats();walkToMySeat();wave(i%6);voice(CL[i%6][2],1);rmHint('🧘 Bạn đã ngồi vào bục '+(Math.floor(i/6)+1)+' cụm '+CL[i%6][0]+' · '+CL[i%6][1]);render()}
    function pickCluster(k){if(k<0||k>5)return;S.pickC=k;S.pickS=null;if(S.joined&&window.anyenSpaceChat&&window.anyenSpaceChat.meta)window.anyenSpaceChat.meta({c:k,s:-1});computeSeats();walkToMySeat();wave(k);voice(CL[k][2],1);rmHint('🎶 Bạn ngồi cụm '+CL[k][0]+' · '+CL[k][1]+' · '+KEYS);render()}
    // ---- chạm trong phòng: dùng vị trí ngón tay cuối cùng để biết chạm vào bàn nào, đèn nào, ô nào
    let lastP=null;on(rmCanvas,'pointerdown',e=>{lastP={x:e.clientX,y:e.clientY}});
    const ray=new THREE.Raycaster();function hitOf(obj){if(!lastP)return null;const rc=rmCanvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((lastP.x-rc.left)/rc.width*2-1,-(lastP.y-rc.top)/rc.height*2+1),st.cam);return ray.intersectObject(obj,false)[0]||null}
    rTap(st,tables,()=>{const h=hitOf(tables);if(h&&h.instanceId!=null){if(S.tab==='jam'&&h.instanceId===S.myC){playNote(1+Math.floor(Math.random()*5));return}S.tab='jam';pickCluster(h.instanceId);if(!st.walk)goView('mine')}});
    /* đèn hoa nhỏ trên mỗi bàn: mở khu thả đèn, chạm lần nữa (đã gõ lời chúc) để thả */
    {const lm=new THREE.MeshBasicMaterial({color:'#ffd59a',toneMapped:false});CPOS.forEach(([x,z])=>{const o=new THREE.Mesh(lotusLamp,lm);o.position.set(x,.56,z);o.scale.setScalar(1.2);sc.add(o);
      rTap(st,o,()=>{if(S.tab==='lantern'){const inp=rmPanel.querySelector('form[data-vh="lantern"] input');if(inp&&inp.value.trim()){inp.form.requestSubmit();return}rmHint('🏮 Gõ một lời chúc ngắn trong bảng rồi chạm đèn để thả')}S.tab='lantern';render()})})}
    {const gb=add(new THREE.BoxGeometry(.22,.18,.22),M('#b0402e'),HW-.55,1.04,3.6);add(new THREE.BoxGeometry(.24,.03,.05),M('#d9a338'),HW-.55,1.135,3.6);
      rTap(st,gb,()=>{S.tab='tea';S.sub='tea';render();document.body.classList.add('zen-sheet-bag');rmHint('🎁 Chọn một vật phẩm trong Túi An Yên rồi chọn người nhận đang cùng phòng')})}
    rTap(st,seats,()=>{const h=hitOf(seats);if(h&&h.instanceId!=null)pickSeat(h.instanceId)});
    rTap(st,sitBody,()=>{const h=hitOf(sitBody);if(!h||h.instanceId==null)return;const id=(S.sitIds||[])[h.instanceId],e=id!=null&&[id,S.assign[id]];if(e)rmHint(e[0]===S.me?'🧘 Đây là chỗ của bạn · chạm một bục trống để đổi chỗ':'🧘 '+nameOf(e[0])+' đang ngồi ở cụm '+CL[e[1]%6][0])});
    rTap(st,lanterns,()=>{const h=hitOf(lanterns);if(!h||h.instanceId==null)return;const it=[...S.lantern.values()].find(x=>x.slot===h.instanceId);if(it){S.readL=it.id;rmHint('🏮 '+clean(it.name,24)+': “'+it.w+'”');S.tab='lantern';render()}});
    rTap(st,screen,()=>{if(S.tab==='quiz'&&!S.quiz&&!canHost()){haiLoc(false);return}S.tab=S.quiz?'quiz':S.tab==='stage'&&S.scrStage?'quiz':'stage';S.scrStage=S.tab==='stage';/* 01/12: mới vào nhà bảng đã ở thẻ sân khấu nên lần chạm đầu nhảy sang đố vui; nay lần chạm đầu luôn là sân khấu */S.ask=S.tab==='stage'&&!S.show;goView('stage');render();if(S.tab==='stage')stageHint()});
    rTap(st,gallery,()=>{S.tab='tea';S.sub='gallery';goView('gallery');const h=hitOf(gallery);if(h&&h.uv){const px=h.uv.x*512,py=(1-h.uv.y)*512,col=Math.max(0,Math.min(2,Math.floor((px-16)/162))),row=Math.max(0,Math.min(2,Math.floor((py-36)/158)));S.galSel=row*3+col}if(GAL.state!=='ready')loadGallery();render()});
    rTap(st,wishWall,()=>{if(S.sub==='wall'&&S.tab==='tea'){const inp=rmPanel.querySelector('form[data-vh="wall"] input');if(inp&&inp.value.trim()){inp.form.requestSubmit();return}}S.tab='tea';S.sub='wall';goView('wall');render()});
    rTap(st,counter,()=>{S.tab='tea';S.sub='tea';goView('tea');render()});rTap(st,pot,()=>pourTea());
    st.acts={items:[{icon:'🎭',t:'Xem sân khấu',s:'Tiết mục người dẫn mở, cả phòng cùng xem',go:()=>{S.tab='stage';S.scrStage=true;S.ask=!S.show;goView('stage');render();stageHint()}},{icon:'❓',t:'Đố vui, hái lộc',s:'Cùng nhau trả lời câu đố trên màn chiếu',go:()=>{S.tab='quiz';S.scrStage=false;goView('stage');render()}},{icon:'🎶',t:'Gõ nhạc cụ cùng nhau',s:'Chạm một bàn nhạc cụ để ngồi, chạm bàn của mình để gõ nhịp'},{icon:'🏮',t:'Thả đèn hoa',s:'Viết một lời chúc ngắn rồi thả đèn lên vòm mái',go:()=>{S.tab='lantern';render();rmHint('🏮 Gõ một lời chúc ngắn trong bảng rồi chạm đèn hoa trên bàn để thả')}},{icon:'🍵',t:'Rót trà ở Quầy Đông',s:'Một chén trà ấm',go:rGo(st,counter)},{icon:'📜',t:'Treo lời chúc',s:'Lên Tường Đông',go:rGo(st,wishWall)},{icon:'🖼',t:'Xem Tường Tây',s:'Ảnh và tranh của mọi người',go:()=>{S.tab='tea';S.sub='gallery';goView('gallery');if(GAL.state!=='ready')loadGallery();render()}},{icon:'🎁',t:'Tặng quà',s:'Một món trong Túi An Yên cho người cùng phòng',go:()=>{S.tab='tea';S.sub='tea';render();document.body.classList.add('zen-sheet-bag');rmHint('🎁 Chọn một vật phẩm trong Túi An Yên rồi chọn người nhận đang cùng phòng')}}]};
    /* 01/12 (người dùng dặn): đang có tiết mục thì thanh cổ vũ luôn nằm dưới màn hình, chạm là gửi cổ vũ, không phải mở nút i; bảng chọn khác hiện thì thanh nhường chỗ */
    const cheerBar=document.createElement('div');cheerBar.className='rm-pick vh-cheer';cheerBar.hidden=true;cheerBar.setAttribute('role','group');cheerBar.setAttribute('aria-label','Cổ vũ');
    cheerBar.innerHTML='<div class="rp-row">'+CHEER.map(([i,l],k)=>'<button type="button" data-e="'+k+'">'+i+' '+l+'</button>').join('')+'</div>';
    cheerBar.addEventListener('pointerdown',e=>e.stopPropagation());
    cheerBar.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;const now=performance.now();if(now-cheerBusy<700)return;cheerBusy=now;const k=+b.dataset.e;cheerBurst(k,S.myC);send({k:'ch',e:k})});
    {const stg=roomBox.querySelector('.rm-stage');if(stg)stg.appendChild(cheerBar);offs.push(()=>cheerBar.remove())}
    st.tick.push(()=>{const pk=roomBox.querySelector('.rm-pick:not(.vh-cheer)'),on=!!S.show&&roomBox.classList.contains('rm-ui-off')&&(!pk||pk.hidden);if(cheerBar.hidden===on)cheerBar.hidden=!on});
    const stageHint=()=>{if(!S.show&&!canHost())rmHint('🎭 Người dẫn chương trình sẽ mở tiết mục · cả phòng xem cùng lúc')};
    NPC.forEach(n=>rTap(st,n.g,()=>{S.tab='stage';S.scrStage=true;S.ask=!S.show;goView('stage');render();stageHint()}));
    function pourTea(){if(performance.now()-teaLast<2500)return;teaLast=performance.now();steam.userData.t0=teaLast;strike(1900,.4,.01,[[1,1]]);setTimeout(()=>strike(620,1.2,.02,[[1,1],[2.4,.2]]),400);rmHint('🍵 Bạn rót một chén trà ấm ở Quầy Đông');send({k:'tea'})}
    const typing=e=>{const t=e.target;return t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable)};
    on(document,'keydown',e=>{if(!roomOpen||typing(e)||e.repeat)return;const p=+e.key;if(p>=1&&p<=5){e.preventDefault();playNote(p);if(S.tab!=='jam'){S.tab='jam';render()}}});
    // ---- bảng điều khiển
    function modeBadge(){const lead=isLeader();return '<p class="vh-mode">'+(S.joined?'👥 '+S.n+'/36 người':'🧘 Trải nghiệm riêng')+' · bạn ở <b>'+CL[S.myC][0]+' '+CL[S.myC][1]+'</b>'+(S.joined?(lead?' · 🎙️ bạn đang dẫn chương trình':' · người dẫn: '+esc(nameOf(S.leader))):'')+'</p>'+(S.note?'<p class="rm-note">'+esc(S.note)+'</p>':'')}
    function render(){{const ae=document.activeElement;if(ae&&ae.tagName==='INPUT'&&rmPanel.contains(ae)){S.pend=true;return}}const t=S.tab,lead=canHost();let h=modeBadge();
      /* 28/11: bỏ thanh chọn mục; mỗi khu mở bằng chạm đồ vật. Nút còn lại chỉ là lựa chọn (bình chọn, cổ vũ) và công cụ của người dẫn */
      h+='<ul class="rm-guide"><li>🎭 Chạm màn chiếu: sân khấu, chạm lần nữa: đố vui</li><li>🎶 Chạm bàn nhạc cụ để ngồi, chạm bàn của mình để gõ một nhịp</li><li>🏮 Chạm đèn hoa trên bàn để thả lời chúc</li><li>🍵 Chạm ấm trà, Tường Đông, Tường Tây, hộp quà trên quầy</li></ul>';
      if(t==='stage'){const sh=S.show;h+=sh?'<p>🎭 Đang diễn: <b>'+esc(sh.p==='video'?'Video / Livestream 16:9':PROGRAMS[sh.p].name)+'</b> · cả phòng xem cùng một mốc giây.</p>':'<p><b>01 · Ca Múa Nhạc Dân tộc</b> · '+(lead?'Bạn chọn tiết mục cho cả phòng.':'Người dẫn sẽ mở tiết mục; mọi người xem cùng lúc.')+'</p>';
        if(lead){/* 01/12: data-pick để chạm sân khấu là hiện ngay bảng chọn tiết mục phía dưới (không phải mở nút i); 6 giây chưa chọn thì mở Múa Sen; chỉ hỏi sau khi chạm sân khấu (S.ask), tiết mục bắt đầu hay khép lại không tự hỏi lại */h+='<div class="rm-row"'+(S.ask&&!sh?' data-pick="Chọn tiết mục"':'')+'>'+Object.entries(PROGRAMS).map(([k,P])=>'<button type="button" data-vh="show" data-p="'+k+'"'+(sh&&sh.p===k?' class="sel"':!sh&&k==='sen'?' class="rm-gold"':'')+'>'+(k==='sen'?'🪷 ':k==='quat'?'🪭 ':'🎼 ')+esc(P.name)+'</button>').join('')+(sh?'<button type="button" data-vh="stop">⏹ Dừng</button>':'')+'</div>'+
          '<form class="rm-row" data-vh="video"><input type="url" inputmode="url" maxlength="400" placeholder="Đường dẫn video https (mp4/webm) cho màn chiếu" aria-label="Đường dẫn video" class="vh-in"><button type="submit">📺 Chiếu</button></form>'}
        if(sh&&sh.p==='video')h+='<div class="rm-row"><button type="button" data-vh="unmute">'+(S.muted?'🔊 Bật tiếng':'🔈 Tắt tiếng')+'</button></div>';
        h+='<div class="rm-row">Cổ vũ: '+CHEER.map(([i,l],k)=>'<button type="button" data-vh="cheer" data-e="'+k+'">'+i+' '+l+'</button>').join('')+'</div>'}
      else if(t==='jam')h+='<p><b>02 · Hòa tấu 36 nhịp gõ ngũ cung</b> · Nốt nào cũng hòa âm êm tai, không lệch tông. Chạm một bàn khác để đổi cụm nhạc cụ, hoặc chạm một bục trống để ngồi đúng chỗ đó.</p><p class="rm-note">🎶 Bạn ở cụm <b>'+CL[S.myC][0]+' · '+esc(CL[S.myC][1])+'</b> · chạm bàn của mình để gõ'+(TOUCH?'':' (hoặc phím 1–5)')+'</p>';
      else if(t==='lantern'){const mine=S.lantern.get(S.me),cnt=S.lantern.size;h+='<p><b>03 · Thả đèn hoa An Yên</b> · '+cnt+'/36 đèn đang lơ lửng dưới vòm mái. Chạm một đèn để đọc lời chúc.</p>'+
        (S.readL&&S.lantern.get(S.readL)?'<p class="rm-quote">🏮 '+esc(S.lantern.get(S.readL).name)+': “'+esc(S.lantern.get(S.readL).w)+'”</p>':'')+
        '<form class="rm-row" data-vh="lantern"><input type="text" maxlength="60" autocomplete="off" placeholder="Lời chúc bình an ngắn (tối đa 60 ký tự)" aria-label="Lời chúc" class="vh-in" value="'+esc(S.draftWish||'')+'"></form><p class="rm-note">🏮 Gõ xong, chạm đèn hoa trên bàn để '+(mine?'đổi lời chúc':'thả đèn')+' (hoặc bấm Enter)</p>'+
        (lead&&S.joined?'<div class="rm-row"><button type="button" data-vh="lgo">✨ Cả phòng cùng thả sau 10 giây</button></div>':'')+'<p class="rm-note">Lời chúc chỉ gửi cho người đang ở trong phòng, không lưu lại.</p>'}
      else if(t==='quiz'){const q=S.quiz&&QUIZ[S.quiz.i];h+='<p><b>04 · Đố vui văn hóa · Ghép câu đối · Bình chọn</b> · Tỷ lệ chọn hiện trực tiếp trên màn chiếu, không chấm điểm.</p>';
        if(q)h+='<p>'+esc(q[1])+'</p><div class="rm-row vh-opts" data-pick="'+esc(q[1])+'">'+q[2].map((o,k)=>'<button type="button" data-vh="vote" data-c="'+k+'"'+(S.myVote===k?' class="sel"':'')+'>'+'ABCD'[k]+'. '+esc(o)+'</button>').join('')+'</div>'+(S.quiz.r&&q[4]?'<p class="rm-note">'+esc(q[4])+'</p>':'');
        else h+='<p class="rm-note">'+(lead?'Chọn một câu để mở cho cả phòng.':'Chờ người dẫn mở câu hỏi trên màn chiếu.')+'</p>';
        if(lead){h+='<div class="rm-row">'+(q?(q[3]>=0&&!S.quiz.r?'<button type="button" data-vh="reveal">✓ Hiện đáp án</button>':'')+'<button type="button" data-vh="next">⏭ Câu tiếp</button><button type="button" data-vh="qclose">✕ Đóng câu</button>':'<button type="button" class="rm-gold" data-vh="next">❓ Mở câu đố</button><button type="button" data-vh="doi">📜 Ghép câu đối</button><button type="button" data-vh="talk">💬 Chủ đề đàm đạo</button>')+'<button type="button" data-vh="loc">🧧 Hái lộc cùng nhau</button></div>'}
        else if(!q)h+='<p class="rm-note">🧧 Chạm màn chiếu để hái lộc cho mình</p>'}
      else if(t==='tea'){const sub=S.sub||'tea';h+='<p><b>05 · Tiệc trà · Triển lãm 9 ô · 18 lời chúc · Quà Túi An Yên</b></p>';
        if(sub==='tea')h+='<p>Quầy Đông tự phục vụ: chạm ấm trà để rót một chén cho mình, mọi người trong phòng thấy bạn đang dùng trà. 🎁 Chạm hộp quà trên quầy để tặng một vật phẩm trong Túi An Yên.</p>';
        else if(sub==='wall')h+='<p>Treo một lời chúc lên Tường Đông (18 thẻ mới nhất của phòng).</p><form class="rm-row" data-vh="wall"><input type="text" maxlength="60" autocomplete="off" placeholder="Lời chúc (tối đa 60 ký tự)" aria-label="Lời chúc treo tường" class="vh-in"></form><p class="rm-note">📜 Gõ xong, chạm Tường Đông để treo thẻ (hoặc bấm Enter)</p>';
        else{const it=GAL.rows[S.galSel|0];h+='<p>Tường Tây bày 9 tác phẩm từ 4 kho sẵn có (Gốm · Hoa · May Y · Lọ Ước), theo quy tắc kho 69/9. Chỉ xem, không tạo kho mới.</p>'+(GAL.state!=='ready'?'<p class="rm-note">Đang mở kho…</p>':!GAL.rows.length?'<p class="rm-note">Các kho đang trống hoặc chưa kết nối được.</p>':'<p class="rm-note">🖼️ Chạm một ô trên Tường Tây để xem</p>'+(it?'<p class="rm-quote">'+it.icon+' '+esc(it.title)+' · '+esc(it.by)+(typeof ARCH!=='undefined'&&ARCH[it.kind]?'</p><div class="vh-arch">'+ARCH[it.kind].row(it.row)+'</div>':'</p>'):''))}}
      rmPanel.innerHTML=h;
      rmPanel.querySelectorAll('form[data-vh]').forEach(f=>{const inp=f.querySelector('input');if(f.dataset.vh==='lantern')inp.oninput=()=>{S.draftWish=inp.value};f.onsubmit=e=>{e.preventDefault();const v=inp.value;inp.blur();
        if(f.dataset.vh==='lantern'){S.draftWish='';releaseMine(v)}else if(f.dataset.vh==='wall'){const w=clean(v,60);if(!w)return;S.myWall=w;S.wall.set(S.me,{w,name:myName(),at:Date.now()});drawWall();send({k:'w',w});rmHint('📜 Đã treo lời chúc lên Tường Đông');goView('wall');render()}
        else if(f.dataset.vh==='video'){const u=String(v||'').trim();if(!/^https:\/\/[^\s"'<>]{4,400}$/.test(u)){rmHint('Cần đường dẫn https tới tệp video');return}startShow('video',Date.now(),u,false)}}})}
    on(rmPanel,'focusout',()=>{if(S.pend){S.pend=false;setTimeout(render,0)}});
    let cheerBusy=0;
    on(rmPanel,'click',e=>{const b=e.target.closest('button');if(!b||b.type==='submit')return;if(b.dataset.tab){S.tab=b.dataset.tab;goView(S.tab==='jam'?'mine':S.tab==='lantern'?'roof':S.tab==='tea'?(S.sub==='wall'?'wall':S.sub==='gallery'?'gallery':'tea'):'stage');render();return}
      if(b.dataset.sub){S.sub=b.dataset.sub;goView(S.sub==='wall'?'wall':S.sub==='gallery'?'gallery':'tea');if(S.sub==='gallery'&&GAL.state!=='ready')loadGallery();render();return}
      const a=b.dataset.vh;
      if(a==='note')playNote(+b.dataset.p);
      else if(a==='cluster')pickCluster(+b.dataset.c);
      else if(a==='cheer'){const now=performance.now();if(now-cheerBusy<700)return;cheerBusy=now;const k=+b.dataset.e;cheerBurst(k,S.myC);send({k:'ch',e:k})}
      else if(a==='show'&&canHost())startShow(b.dataset.p,Date.now(),null,false);
      else if(a==='stop'&&canHost())stopShow(false);
      else if(a==='unmute'){S.muted=!S.muted;if(vidEl){vidEl.muted=S.muted;if(!S.muted)vidEl.play().catch(()=>{})}render()}
      else if(a==='lgo'&&canHost()){const at=Date.now()+10000;S.lgo=at;send({k:'lgo',at});scrDirty=true;goView('roof');render()}
      else if(a==='vote')vote(+b.dataset.c);
      else if(a==='reveal'&&canHost())reveal(false);
      else if(a==='qclose'&&canHost())closeQuiz(false);
      else if((a==='next'||a==='doi'||a==='talk')&&canHost()){const kind=a==='next'?(S.quiz?QUIZ[S.quiz.i][0]:'do'):a;const cur=S.quiz?S.quiz.i:-1;let i=-1;for(let j=1;j<=QUIZ.length;j++){const q=(cur+j)%QUIZ.length;if(QUIZ[q][0]===kind){i=q;break}}if(i>=0)openQuiz(i,Date.now(),false)}
      else if(a==='loc')haiLoc(false);
      else if(a==='tea')pourTea();
      else if(a==='gal'){S.galSel=+b.dataset.c;render()}
      else if(a==='gift'){document.body.classList.add('zen-sheet-bag');rmHint('🎁 Chọn một vật phẩm trong Túi An Yên rồi chọn người nhận đang cùng phòng')}});
    // ---- vòng vẽ
    computeSeats();drawWall();drawGallery();drawScreen();layoutNPC();loadGallery();
    const tmpC=new THREE.Color();let lgoFired=false;
    st.tick.push(t=>{const now=performance.now();{const asp=st.cam.aspect,f=asp<1?Math.min(78,52/Math.sqrt(asp)):52;if(Math.abs(st.cam.fov-f)>.5){st.cam.fov=f;st.cam.updateProjectionMatrix()}}/* điện thoại dọc: mở góc nhìn */
      if(tw){const u=Math.min(1,(now-tw.t0)/1200),k=u*u*(3-2*u),A=tw.a,B=tw.b;st.target.set(A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k);st.yaw=A[3]+(B[3]-A[3])*k;st.pitch=A[4]+(B[4]-A[4])*k;st.dist=A[5]+(B[5]-A[5])*k;if(u>=1)tw=null}
      tickShow(t);slit.material.opacity=.42+.12*Math.sin(t*.4);stageLight.intensity=S.show?6+Math.sin(t*2.2)*.6:4;
      // sóng ánh sáng
      for(let i=0;i<WAVES;i++){const w=waveS[i],u=(now-w.t0)/1600;if(u>=0&&u<1){dummy.position.set(w.x,.03,w.z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.setScalar(1.4+u*4.2);dummy.updateMatrix();waves.setMatrixAt(i,dummy.matrix);waves.setColorAt(i,tmpC.copy(w.c).multiplyScalar(.32*(1-u)))}else if(u>=1&&u<1.2){waves.setColorAt(i,BLACK)}}
      waves.instanceMatrix.needsUpdate=true;waves.instanceColor.needsUpdate=true;
      // đèn hoa
      for(const it of S.lantern.values()){const [sx,sy,sz]=slotPos(it.slot),[cx,cz]=CPOS[it.k],u=Math.min(1,(now-it.t0)/6000),k=u*u*(3-2*u),i=it.slot;dummy.position.set(cx+(sx-cx)*k+Math.sin(t*.25+i)*.12*k,1+(sy-1)*k+Math.sin(t*.6+i*1.7)*.1*k,cz+(sz-cz)*k+Math.cos(t*.22+i)*.1*k);dummy.rotation.set(Math.sin(t*.7+i)*.08,t*.2+i,Math.cos(t*.6+i)*.08);dummy.scale.setScalar(1.25);dummy.updateMatrix();lanterns.setMatrixAt(i,dummy.matrix);lgPos[i*3]=dummy.position.x;lgPos[i*3+1]=dummy.position.y+.06;lgPos[i*3+2]=dummy.position.z;lgGeo.attributes.position.needsUpdate=true;lanterns.setColorAt(i,tmpC.copy(LCOL).lerp(LCOL2,.5+.5*Math.sin(t*1.3+i)))}
      lanterns.instanceMatrix.needsUpdate=true;lanterns.instanceColor.needsUpdate=true;lanterns.boundingSphere=null;lanterns.boundingBox=null;
      if(S.lgo){const left=S.lgo-Date.now();if(left<=0&&!lgoFired){lgoFired=true;if(S.myWish||clean(S.draftWish,60))releaseMine(S.myWish||S.draftWish);else rmHint('🏮 Cả phòng vừa thả đèn · viết lời chúc để thả đèn của bạn');setTimeout(()=>{S.lgo=null;lgoFired=false;scrDirty=true},1600)}if(((now/250)|0)!==S.lgoTick){S.lgoTick=(now/250)|0;scrDirty=true}}
      // cổ vũ
      let alive=false;for(let i=0;i<PN;i++){const p=parts[i];if(p.life<=0)continue;alive=true;p.life-=.0045;p.k=Math.min(1,p.k+.02);p.a+=p.va*.016;p.y+=p.vy*.016;const cx=p.x+(p.tx-p.x)*p.k*.02,cz=p.z+(p.tz-p.z)*p.k*.02;p.x=cx;p.z=cz;
        pPos[i*3]=p.x+Math.sin(p.a)*p.r*p.k*.6;pPos[i*3+1]=p.life>0?p.y:-5;pPos[i*3+2]=p.z+Math.cos(p.a)*p.r*p.k*.35;pCol[i*3]=p.c.r*p.life;pCol[i*3+1]=p.c.g*p.life;pCol[i*3+2]=p.c.b*p.life}
      if(alive||pts.userData.alive){pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true}pts.userData.alive=alive;
      const us=(now-(steam.userData.t0||-1e9))/1000;steam.material.opacity=us<4?.25*Math.sin(Math.min(1,us/4)*Math.PI):0;steam.position.y=1.3+us*.06;
      if(scrDirty||(now-scrLast>1000&&(S.show||S.lgo))){scrLast=now;drawScreen()}});
    rmHint('Nhà Văn Hóa · 36 người · chạm sân khấu, bàn nhạc cụ, đèn hoa, Tường Tây hay Quầy Đông');render();
    window.dispatchEvent(new CustomEvent('anyen-space-ask'));/* xin space-chat phát lại danh sách người nếu đã ở trong kênh */
    st.cleanup=()=>{roomBox.classList.remove('vanhoa');flushNotes();clearTimeout(qsT);stopVideo();document.body.classList.remove('zen-sheet-bag');for(const f of offs)f();for(const t of texs)t.dispose();
      sc.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});delete window.__vanhoa};
    // kiểm tra: số tam giác đang vẽ, số PointLight, trạng thái; giả lập người khác
    window.__vanhoa={tris:()=>{let n=0;sc.traverse(o=>{if(!o.visible||(!o.isMesh&&!o.isSprite))return;let p=o.parent,vis=true;while(p){if(!p.visible)vis=false;p=p.parent}if(!vis)return;const g=o.geometry;if(!g)return;const c=(g.index?g.index.count:g.attributes.position.count)/3;n+=c*(o.isInstancedMesh?o.count:1)});return n},
      points:()=>{let n=0;sc.traverse(o=>{if(o.isPointLight)n++});return n},state:()=>({joined:S.joined,me:S.me,leader:S.leader,myC:S.myC,n:S.n,show:S.show&&S.show.p,quiz:S.quiz&&S.quiz.i,tally:S.tally.slice(),lanterns:S.lantern.size,wall:S.wall.size,gallery:GAL.rows.length,tab:S.tab}),
      fake:(id,msg)=>window.dispatchEvent(new CustomEvent('anyen-space-room',{detail:Object.assign({from:id,t:Date.now()},msg)})),
      people:list=>window.dispatchEvent(new CustomEvent('anyen-space-people',{detail:{id:'nha_van_hoa',n:list.length,me:S.me,list}})),
      lanternAll:()=>{for(let i=0;i<36;i++)placeLantern('t'+i,'Lời chúc bình an số '+(i+1),'Khách '+(i+1))},skip:s=>{if(S.show)S.show.at-=s*1000}};
  }
  /* 01/12 (chị dặn): vừa vào nhà, hiện một bảng nhỏ để chọn hoạt động. Mỗi nhà chỉ hiện một lần trên mỗi máy (localStorage yenRoomChoose),
     sau đó chỉ còn lời nhắc ở trên; muốn xem lại cách chơi thì bấm chữ i cạnh tên nhà. Dùng chung được cho các nhà khác: roomChoose(st,id,câu hỏi,[{icon,t,s,go}]). */
  /* 05/12: rGo(st,vật) chạy đúng việc như khi chạm vào vật đó (dùng cho danh sách ✦ Hoạt động) */
  const rGo=(st,o)=>()=>{const p=st.picks.find(x=>x.obj===o);if(p)p.fn()};
  function roomChoose(st,id,q,items,after){st.acts={items};/* 05/12: nút ✦ Hoạt động góc trên bên phải mở lại danh sách này bất cứ lúc nào */const K='yenRoomChoose';let seen={};try{seen=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){}
    roomChoose.mem=roomChoose.mem||{};if(seen[id]||roomChoose.mem[id])return null;
    const stage=document.querySelector('#roomBox .rm-stage');if(!stage)return null;
    const box=document.createElement('div');box.className='rm-choose';box.setAttribute('role','dialog');box.setAttribute('aria-label',q);
    const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    box.innerHTML='<b>'+esc(q)+'</b><div class="rc-list">'+items.map((it,i)=>'<button type="button" data-rc="'+i+'"><span class="rc-ic">'+it.icon+'</span><span class="rc-tx"><em>'+esc(it.t)+'</em>'+(it.s?'<small>'+esc(it.s)+'</small>':'')+'</span></button>').join('')+'</div><button type="button" class="rc-skip" data-rc="-1">Để mình tự đi dạo</button><p class="rc-note">Muốn chọn lại thì bấm ✦ Hoạt động ở góc trên bên phải</p>';
    const close=()=>{if(!box.isConnected)return;box.remove();roomChoose.mem[id]=1;seen[id]=1;try{localStorage.setItem(K,JSON.stringify(seen))}catch(e){}};
    box.addEventListener('pointerdown',e=>e.stopPropagation());
    box.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rc]');if(!b)return;e.stopPropagation();const i=+b.dataset.rc;close();if(i>=0&&items[i])items[i].go();else if(after)after()});
    stage.appendChild(box);st.cleanupChoose=()=>box.remove();return {close,open:()=>box.isConnected}}
  /* 01/12: sáu dáng bình cắm lan (Nhà Sắc), dựng bằng LatheGeometry; kệ đồ Đảo Yên dùng lại để bày Bình lan trong Túi An Yên */
  const LAN_VASE_N=['Bình trụ','Bình cổ cao','Bình bầu','Bình miệng loe','Bát cắm thấp','Ống tre'],LAN_VASE_H=[.22,.3,.25,.26,.075,.27],lanVaseC=[];
  function lanVaseGeo(i){i=Math.max(0,Math.min(5,i|0));if(lanVaseC[i])return lanVaseC[i];
    const P=[[[0,0],[.06,0],[.06,.22]],[[0,0],[.05,0],[.065,.06],[.05,.14],[.022,.2],[.02,.28],[.03,.3]],[[0,0],[.045,0],[.085,.07],[.08,.14],[.04,.2],[.035,.23],[.045,.25]],
      [[0,0],[.045,0],[.035,.08],[.04,.16],[.085,.26]],[[0,0],[.1,0],[.11,.07],[.105,.075]],[[0,0],[.045,0],[.045,.09],[.051,.095],[.045,.1],[.045,.2],[.051,.205],[.045,.21],[.045,.27]]][i];
    return lanVaseC[i]=new THREE.LatheGeometry(P.map(([r,y])=>new THREE.Vector2(r,y)),22)}
  // Nhà Sắc · hoa lan (House of Sight): nhà kính trưng 6 dòng lan; chạm chậu để xem, Thiền ngắm hoa 2 phút.
  // Cổng Viverse là lối riêng bên hông nhà, không mở từ trong nhà.
  function roomNhaSac(st){st.target.set(0,1,-.8);st.dist=5.2;st.pitch=.16;st.minD=1.1;st.maxD=7.5;
    rmHint('Nhà Sắc · chạm một chậu lan để ngắm gần · Kéo để nhìn quanh');
    /* 01/12 (vẽ lại): lòng nhà kính 10,6 × 10,6 m khớp nhà 11 × 11 m bên ngoài. Bố cục theo một trục giữa, từ cửa nhìn vào là thấy đủ:
       khoảng thở trước cửa → bàn Sắc (bảng màu bên trái, sáu bình bên phải) → đài lan tròn giữa nhà (năm chậu, Vanda treo trên) → kệ ba tầng sát kính sau.
       Hai bên tường: kệ gỗ hai bậc và giỏ lan treo. Sàn đá vôi sáng, khung sắt mảnh xanh rêu, ngoài kính là vườn xanh mờ. */
    const RW=5.3,iron=mat('#2c3b33',.5),ironL=mat('#3a4a40',.45),glass=new THREE.MeshStandardMaterial({color:'#e3f2ea',roughness:.1,metalness:.1,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
    const sky=new THREE.DirectionalLight('#f4fff4',1.1);sky.position.set(-1,6,1);st.sc.add(sky);st.sc.background=new THREE.Color('#203328');
    const cvTex=(w,h,draw)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t};
    // sàn đá vôi sáng, ô lớn 1,06 m, mạch mảnh
    {const t=cvTex(512,512,(c,w,h)=>{c.fillStyle='#dcd2be';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle='rgba(150,132,105,'+(Math.random()*.08)+')';c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*2)}
        c.strokeStyle='rgba(120,104,82,.35)';c.lineWidth=2;c.strokeRect(1,1,w-2,h-2)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(10,10);
      const f=rAdd(st,new THREE.Mesh(new THREE.PlaneGeometry(2*RW,2*RW),new THREE.MeshStandardMaterial({map:t,roughness:.55})),0,.004,0);f.rotation.x=-Math.PI/2}
    // ngoài kính: vườn xanh mờ (vẽ lên vách, không thêm đèn)
    {const t=cvTex(1024,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#eef4ec');g.addColorStop(.45,'#dbe8d6');g.addColorStop(1,'#a9c2a0');c.fillStyle=g;c.fillRect(0,0,w,h);
        for(let i=0;i<70;i++){const x=Math.random()*w,y=h*(.5+Math.random()*.5),r=18+Math.random()*46;c.fillStyle=['rgba(95,135,90,.28)','rgba(120,160,105,.25)','rgba(70,110,80,.22)','rgba(160,185,140,.3)'][i%4];c.beginPath();c.arc(x,y,r,0,7);c.fill()}
        for(let i=0;i<9;i++){const x=40+i*118+Math.random()*30;c.fillStyle='rgba(80,105,80,.18)';c.beginPath();c.moveTo(x-34,h);c.quadraticCurveTo(x,h*.05,x+34,h);c.fill()}});
      const M=new THREE.MeshBasicMaterial({map:t});for(const [x,z,ry] of [[0,-RW+.08,0],[-RW+.08,0,Math.PI/2],[RW-.08,0,-Math.PI/2]]){const p=rAdd(st,new THREE.Mesh(new THREE.PlaneGeometry(2*RW,4.3),M),x,2.15,z);p.rotation.y=ry}}
    /* vách trước cũng là kính: vườn mờ và song sắt hai bên cửa */
    {const t=cvTex(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#eef4ec');g.addColorStop(1,'#a9c2a0');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<34;i++){c.fillStyle=['rgba(95,135,90,.28)','rgba(120,160,105,.25)','rgba(160,185,140,.3)'][i%3];c.beginPath();c.arc(Math.random()*w,h*(.5+Math.random()*.5),16+Math.random()*40,0,7);c.fill()}}),M=new THREE.MeshBasicMaterial({map:t});
      for(const sx of [-1,1]){const p=rAdd(st,new THREE.Mesh(new THREE.PlaneGeometry(RW-.8,4.3),M),sx*(.8+(RW-.8)/2),2.15,RW-.08);p.rotation.y=Math.PI;for(let i=1;i<=4;i++)rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.05,4.4,.05),iron),sx*(.8+i*1.06),2.2,RW-.12)}
      for(const y of [.6,2.6,3.9])for(const sx of [-1,1])rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(RW-.8,.05,.05),iron),sx*(.8+(RW-.8)/2),y,RW-.12)}
    // khung kính: song sắt mảnh trên vách sau và hai bên, thanh ngang, mái kính hai dốc thấp có xà
    for(let i=-5;i<=5;i++)rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.05,4.4,.05),iron),i*1.06,2.2,-RW+.12);
    for(const sx of [-1,1])for(let i=-5;i<=5;i++)rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.05,4.4,.05),iron),sx*(RW-.12),2.2,i*1.06);
    for(const y of [.6,2.6,3.9]){rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(2*RW,.05,.05),iron),0,y,-RW+.12);for(const sx of [-1,1])rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.05,.05,2*RW),iron),sx*(RW-.12),y,0)}
    rAdd(st,new THREE.Mesh(new THREE.PlaneGeometry(2*RW,2*RW),glass),0,4.38,0).rotation.x=Math.PI/2;
    /* trời sáng phía trên mái kính (nền cảnh tối nên thêm một tấm trời dịu, đổi sắc theo Một màu hôm nay) */const skyM=new THREE.MeshBasicMaterial({color:'#e6efe4'});rAdd(st,new THREE.Mesh(new THREE.PlaneGeometry(2*RW+2,2*RW+2),skyM),0,4.9,0).rotation.x=Math.PI/2;
    for(let i=-5;i<=5;i++)rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.05,.07,2*RW),iron),i*1.06,4.32,0);
    for(const z of [-2.65,0,2.65])rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(2*RW,.09,.09),ironL),0,4.28,z);
    const deck=mat('#7a5a3e'),oak=mat('#b89468'),soil=mat('#3b2c20'),stone=mat('#efe9dc'),pebble=mat('#d9d3c6');
    // kệ ba tầng sát kính sau với các chậu lan nhỏ trang trí
    for(const [k,y,z] of [[0,.45,-4.62],[1,.9,-4.82],[2,1.35,-5.0]]){rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(7.6,.05,.3),deck),0,y,z);for(const x of [-3.75,0,3.75])rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.04,y,.04),iron),x,y/2,z)}
    st.blocks=[[-3.85,-5.3,3.85,-4.45]];
    const KINDS=[
      {id:'ho_diep',name:'Lan Hồ Điệp',sci:'Phalaenopsis',col:'#f6f0f4',lip:'#d0507a',n:5,size:.065,arch:1.6,note:'Cánh tròn, xếp như đàn bướm đậu trên một cành cong.',look:'Nhìn đường cong của cành hoa, từ gốc ra đến nụ cuối.'},
      {id:'dia_lan',name:'Địa lan',sci:'Cymbidium',col:'#d9cf7a',lip:'#a0402e',n:8,size:.06,arch:.25,note:'Lan đất, lá dài như lá kiếm, ngồng hoa thẳng mọc từ gốc; được trồng nhiều ở Đà Lạt.',look:'Nhìn màu chuyển từ cánh sang môi hoa, nhìn chấm đỏ nhỏ ở giữa.'},
      {id:'hoang_thao',name:'Lan Hoàng thảo',sci:'Dendrobium',col:'#c78bc9',lip:'#7a2c78',n:6,size:.05,arch:.6,cane:true,note:'Thân có đốt như đốt trúc, hoa mọc dọc theo đốt.',look:'Nhìn từng đốt thân, đếm chậm các đốt như đếm hơi thở.'},
      {id:'lan_hai',name:'Lan Hài',sci:'Paphiopedilum',col:'#c7b27a',lip:'#7c4a2a',n:1,size:.085,arch:.15,slipper:true,note:'Môi hoa phồng thành túi như chiếc hài; Việt Nam có nhiều loài lan hài quý.',look:'Nhìn chiếc túi của môi hoa, nhìn ánh sáng trượt trên bề mặt bóng.'},
      {id:'vu_nu',name:'Lan Vũ nữ',sci:'Oncidium',col:'#f0c93a',lip:'#e6b21e',n:14,size:.035,arch:.9,spray:true,note:'Chùm hoa vàng nhỏ, mỗi bông như một vũ công xoè váy.',look:'Nhìn cả chùm như một đám mây vàng, rồi chọn một bông nhỏ nhất.'},
      {id:'vanda',name:'Lan Vanda',sci:'Vanda',col:'#7f6ac0',lip:'#5a3f9a',n:6,size:.075,arch:.2,hang:true,note:'Treo trong giỏ, rễ khí sinh buông dài hút hơi ẩm từ không khí.',look:'Nhìn những sợi rễ buông xuống, nhìn khoảng trống giữa chúng.'}];
    /* 01/12 (chị dặn): thêm nhiều dòng lan để nhà kính đa dạng hơn, bày trên đài lan và các kệ */
    const KX=[
      {id:'cattleya',name:'Lan Cát lan',sci:'Cattleya',col:'#c86fb8',lip:'#7a1f6a',n:3,size:.1,arch:.3,note:'Hoa to, cánh viền gợn sóng, được gọi là nữ hoàng của các loài lan.',look:'Nhìn mép cánh gợn sóng, nhìn màu đậm dần vào lòng môi hoa.'},
      {id:'miltonia',name:'Lan Bướm Miltonia',sci:'Miltonia',col:'#f2d6e4',lip:'#c0306a',n:4,size:.08,arch:.5,note:'Mặt hoa phẳng như cánh bướm, giữa có vệt màu như một gương mặt nhỏ.',look:'Nhìn vệt màu giữa mặt hoa, như nhìn một gương mặt đang mỉm cười.'},
      {id:'ngoc_diem',name:'Lan Ngọc điểm',sci:'Rhynchostylis',col:'#f4eef2',lip:'#c8508a',n:18,size:.03,arch:1.5,spray:true,note:'Chùm hoa dài rủ xuống như đuôi cáo, nở dịp Tết, hương thơm nhẹ.',look:'Nhìn cả chùm hoa rủ, rồi theo những chấm hồng nhỏ từ trên xuống.'},
      {id:'kim_diep',name:'Lan Kim điệp',sci:'Dendrobium chrysotoxum',col:'#f3b72e',lip:'#e0861a',n:9,size:.05,arch:.9,cane:true,note:'Thân giả mập như cây trúc nhỏ, chùm hoa vàng óng như những cánh bướm vàng.',look:'Nhìn màu vàng đậm dần từ cánh vào môi hoa, như nắng chiều.'}];
    const petalG=new THREE.SphereGeometry(1,10,6),stemM=mat('#5f7a3a'),leafM=new THREE.MeshStandardMaterial({color:'#4f7a3a',roughness:.55,side:THREE.DoubleSide});
    /* 01/12: mỗi bông lan gộp thành một khối (cánh + môi, hai vật liệu) cho nhẹ máy: chậu nào cũng hai ba cành */
    function mergeG(parts){let nv=0,ni=0;for(const [g] of parts){nv+=g.attributes.position.count;ni+=g.index.count}const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),idx=new Uint32Array(ni),v=new THREE.Vector3(),nm=new THREE.Matrix3(),r=new THREE.BufferGeometry();let ov=0,oi=0;
      for(const [g,m,grp] of parts){nm.getNormalMatrix(m);const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);pos[(ov+i)*3]=v.x;pos[(ov+i)*3+1]=v.y;pos[(ov+i)*3+2]=v.z;v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor[(ov+i)*3]=v.x;nor[(ov+i)*3+1]=v.y;nor[(ov+i)*3+2]=v.z}
        for(let i=0;i<g.index.count;i++)idx[oi+i]=g.index.getX(i)+ov;r.addGroup(oi,g.index.count,grp);ov+=P.count;oi+=g.index.count}
      r.setAttribute('position',new THREE.BufferAttribute(pos,3));r.setAttribute('normal',new THREE.BufferAttribute(nor,3));r.setIndex(new THREE.BufferAttribute(idx,1));return r}
    const M4=(x,y,z,rz,sx,sy,sz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,rz)),new THREE.Vector3(sx,sy,sz));
    function flower(k){if(!k._fg){const parts=[];for(let i=0;i<5;i++){const a=i/5*Math.PI*2+Math.PI/2,w=i===1||i===4?1.15:.8;parts.push([petalG,M4(Math.cos(a)*.85,Math.sin(a)*.85,0,a-Math.PI/2,w*.55,1,.12),0])}
        parts.push([petalG,k.slipper?M4(0,-.55,.35,0,.7,.8,.75):M4(0,-.35,.15,0,.45,.55,.3),1]);k._fg=mergeG(parts);
        k._fm=[new THREE.MeshStandardMaterial({color:k.col,roughness:.45,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:k.lip,roughness:.4})]}
      const g=new THREE.Group();g.add(new THREE.Mesh(k._fg,k._fm));g.scale.setScalar(k.size);return g}
    function orchid(k,nsp){const g=new THREE.Group(),pot=new THREE.Mesh(new THREE.CylinderGeometry(.16,.12,.24,14),k.hang?mat('#7a5a38'):mat(k.id==='ho_diep'?'#ece6da':'#a4583a'));pot.position.y=.12;g.add(pot);
      const s=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.02,14),soil);s.position.y=.245;/* 04/12: mặt đất nhô hẳn trên miệng chậu, không trùng nắp chậu nên không chớp */g.add(s);
      const nl=k.cane?0:k.id==='dia_lan'?7:4;for(let i=0;i<nl;i++){const a=i/nl*Math.PI*2+.3,l=new THREE.Mesh(petalG,leafM);if(k.id==='dia_lan'){l.scale.set(.03,.42,.01);l.position.set(Math.sin(a)*.08,.6,Math.cos(a)*.08);l.rotation.set(Math.cos(a)*.35,0,-Math.sin(a)*.35)}else{l.scale.set(.07,.012,.2);l.position.set(Math.sin(a)*.14,.27,Math.cos(a)*.14);l.rotation.y=a;l.rotation.x=-.25}g.add(l)}
      if(k.cane)for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.018,.022,.75,6),stemM);c.position.set((i-1)*.06,.6,(i%2)*.04);c.rotation.z=(i-1)*.12;g.add(c);for(let j=0;j<5;j++){const r=new THREE.Mesh(new THREE.TorusGeometry(.021,.004,4,8),mat('#8a9a5a'));r.rotation.x=Math.PI/2;r.position.set(c.position.x+Math.sin(c.rotation.z)*-(j*.14-.3),.3+j*.14,c.position.z);g.add(r)}}
      if(k.hang)for(let i=0;i<9;i++){const r=new THREE.Mesh(new THREE.CylinderGeometry(.006,.004,.5+Math.random()*.4,4),mat('#b9b9a0'));r.position.set((Math.random()-.5)*.24,-.25,(Math.random()-.5)*.24);g.add(r)}
      // ngồng hoa: một đường cong, hoa xếp dần về ngọn
      const base=new THREE.Vector3(0,.25,0),top=new THREE.Vector3(.25*k.arch+.05,.95+(k.hang?-.1:0),.12*k.arch),mid=new THREE.Vector3(.05,.8,0);
      if(k.id==='dia_lan'){top.set(.12,1.05,.05);mid.set(.04,.7,.02)}else if(k.hang){top.set(.38,-.05,.12);mid.set(.3,.5,.05)}
      /* 01/12 (chị dặn): mỗi chậu hai ba cành, các cành xoay quanh gốc và thấp dần */
      const fl=[];for(const [ang,hs] of [[0,1],[2.4,.86],[-2.2,.74]].slice(0,nsp||1)){const ca=Math.cos(ang),sa=Math.sin(ang),R=v=>new THREE.Vector3(v.x*ca+v.z*sa,.25+(v.y-.25)*hs,-v.x*sa+v.z*ca);
        const curve=new THREE.QuadraticBezierCurve3(R(base),R(mid),R(top));g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.008,5),stemM));const n=ang?Math.max(1,Math.round(k.n*.7)):k.n;
        for(let i=0;i<n;i++){const u=n===1?1:.45+.55*i/(n-1),f=flower(k),p=curve.getPoint(u);
          if(k.spray){p.x+=Math.sin(i*2.4+ang)*.12;p.y+=Math.cos(i*1.7)*.06;p.z+=Math.cos(i*2.4+ang)*.1}
          f.position.copy(p);f.position.x+=sa*.03;f.position.z+=ca*.03;if(i===n-1&&n>3)f.scale.multiplyScalar(.6);f.rotation.y=Math.sin(i)*.4+ang;g.add(f);fl.push(f)}}
      /* 01/12: gom cây (trừ chậu và đất) vào một nhóm để lan nhỏ lớn dần khi được tưới */
      const pl=new THREE.Group();g.children.slice(2).forEach(c=>pl.add(c));g.add(pl);g.userData.plant=pl;
      g.userData.flowers=fl;g.userData.kind=k;return g}
    // đài lan tròn giữa nhà: hai bậc đá sáng trên nền sỏi trắng; ba chậu ở bậc dưới quay ra cửa, hai chậu cao ở bậc trên phía sau, Vanda treo trên cao
    const DC=-.9,DR=1.35;/* 01/12 (chị dặn): đài lan dời vào gần giữa nhà, lối quanh đài rộng để đi lại dễ */
    {const peb=rAdd(st,new THREE.Mesh(new THREE.CircleGeometry(DR+.22,48),pebble),0,.008,DC);peb.rotation.x=-Math.PI/2;
      rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(DR,DR+.03,.3,48),stone),0,.15,DC);rAdd(st,new THREE.Mesh(new THREE.TorusGeometry(DR,.018,6,64),mat('#b49a6a',.4)),0,.3,DC).rotation.x=Math.PI/2;
      rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.78,.8,.28,40),stone),0,.44,DC-.12);rAdd(st,new THREE.Mesh(new THREE.CylinderGeometry(.66,.66,.012,40),mat('#6f8a55')),0,.585,DC-.12);/* mặt rêu */
      st.blocks.push([-DR,DC-.62,DR,DC+.62],[-1.0,DC-1.0,1.0,DC+1.0],[-.62,DC-DR,.62,DC+DR])}
    const spots=[[-.97,.32,DC+.56],[-.38,.32,DC+1.05],[.38,.32,DC+1.05],[.97,.32,DC+.56],[-.38,.6,DC-.4],[.38,.6,DC-.4]],pots=[];
    // vòm sắt mảnh treo giỏ Vanda giữa đài
    {const a=new THREE.Mesh(new THREE.TorusGeometry(.95,.022,6,32,Math.PI),iron);a.position.set(0,1.45,DC-.12);st.sc.add(a);
      for(const sx of [-1,1])rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.04,.87,.04),iron),sx*.95,1.015,DC-.12)}
    const nspOf=k=>k.hang||k.spray?2:3,potAt=(k,x,y,z,ry)=>{const o=orchid(k,nspOf(k));o.position.set(x,y,z);o.rotation.y=ry;st.sc.add(o);const i=pots.length;pots.push(o);rTap(st,o,()=>tapPot(i));return o};
    /* thứ tự chậu: 0–5 trên đài (bậc dưới từ trái sang: Hồ Điệp, Lan Hài, Cát lan, Vũ nữ; bậc trên: Địa lan, Hoàng thảo), 6 là Vanda treo giữa đài, từ 7 là kệ hai bên */
    const KB=id=>KINDS.find(k=>k.id===id)||KX.find(k=>k.id===id);
    ['ho_diep','lan_hai','cattleya','vu_nu','dia_lan','hoang_thao'].forEach((id,i)=>{const [x,y,z]=spots[i];potAt(KB(id),x,y,z,Math.atan2(x,z-DC)*.5)});
    {const o=potAt(KINDS[5],0,1.82,DC-.12,0);const ch=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.6,4),iron);ch.position.y=.5;o.add(ch)}
    const N_DAIS=6;
    /* hai tường bên: mỗi bên một kệ gỗ hai bậc sát kính (ba chậu so le) và một giỏ lan treo trên tay sắt */
    const tint2=(k,col,lip,name)=>Object.assign({},k,{col,lip,name,_fg:null,_fm:null});
    const HD_TIM=tint2(KINDS[0],'#d48ac0','#8a2a70','Lan Hồ Điệp tím'),VANDA_HONG=tint2(KINDS[5],'#e39ab8','#b04a78','Lan Vanda hồng'),
      DIA_HONG=tint2(KINDS[1],'#e8a6b4','#a0344e','Địa lan hồng'),CAT_TRANG=tint2(KB('cattleya'),'#f4efe6','#e0a830','Lan Cát lan trắng'),MILT_DO=tint2(KB('miltonia'),'#c8455e','#f2d0a0','Lan Bướm đỏ'),HAI_XANH=tint2(KINDS[3],'#b9c47a','#6a5a2a','Lan Hài xanh');
    const POTC=['#a4583a','#ece6da','#5e6b5a','#c9b48a'];
    for(const sx of [-1,1]){const xl=sx*4.62,xu=sx*4.96;
      for(const [x,y,w] of [[xl,.4,.36],[xu,.8,.36]]){rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(w,.05,2.8),deck),x,y,-2.3);for(const z of [-3.6,-1.0])rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.04,y,.04),iron),x+sx*.12,y/2,z)}
      st.blocks.push([sx>0?4.42:-5.3,-3.75,sx>0?5.3:-4.42,-.85]);
      /* mỗi bên bốn chậu (hai bậc dưới, hai bậc trên), mỗi chậu một dòng lan khác */
      const ks=sx<0?[KB('miltonia'),HD_TIM,KB('ngoc_diem'),DIA_HONG]:[KB('kim_diep'),CAT_TRANG,MILT_DO,HAI_XANH];
      [[xl,.425,-3.2],[xu,.825,-2.75],[xl,.425,-1.55],[xu,.825,-1.15]].forEach(([x,y,z],j)=>{const o=potAt(ks[j],x,y,z,-sx*Math.PI/2+.25*sx);o.children[0].material=mat(POTC[(j+(sx>0?2:0))%4])});
      {const o=potAt(sx<0?VANDA_HONG:KINDS[5],sx*4.85,2.1,-3.45,-sx*Math.PI/2);const ch=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,1.7,4),iron);ch.position.y=.95;o.add(ch);rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.45,.04,.04),iron),sx*5.0,2.96,-3.45)}}
    const PK=i=>pots[i]&&pots[i].userData.kind;
    /* 01/12 (chị dặn): tường trái, khoảng trống phía trước: thêm một kệ lan hai bậc với sáu dòng lan mới và một giỏ Lan Quế treo */
    const KN=[
      {id:'thuy_tien',name:'Lan Thủy tiên vàng',sci:'Dendrobium thyrsiflorum',col:'#f7efd8',lip:'#f0b21a',n:16,size:.035,arch:1.3,spray:true,cane:true,note:'Chùm hoa rủ dài như chuỗi ngọc, cánh trắng ngà, lòng vàng óng; nở rộ vào xuân.',look:'Nhìn chùm hoa rủ xuống, nhìn màu vàng ấm giữa nền trắng.'},
      {id:'mokara',name:'Lan Mokara cam',sci:'Mokara',col:'#f08a3a',lip:'#c8452a',n:7,size:.06,arch:.45,note:'Cánh dày, màu cam tươi như nắng chiều, nở rất lâu.',look:'Nhìn màu cam ấm, để hơi ấm ấy lan vào lồng ngực.'},
      {id:'hac_dinh',name:'Lan Hạc đính',sci:'Phaius tankervilleae',col:'#c99a6a',lip:'#f2e6dc',n:8,size:.065,arch:.15,note:'Ngồng hoa cao thẳng, mỗi bông như một chú hạc nhỏ đậu trên cành.',look:'Nhìn ngồng hoa thẳng đứng, ngồi thẳng lưng như ngồng hoa.'},
      {id:'tram_tim',name:'Lan Trầm tím',sci:'Dendrobium parishii',col:'#b55aa8',lip:'#5a1a5a',n:7,size:.055,arch:.7,cane:true,note:'Thân buông như sợi trầm, hoa tím nở dọc thân, hương thơm nhẹ.',look:'Nhìn màu tím đậm dần vào hai đốm mắt giữa môi hoa.'},
      {id:'long_tu',name:'Lan Long tu',sci:'Dendrobium primulinum',col:'#f3d9e6',lip:'#efd36a',n:6,size:.058,arch:.8,cane:true,note:'Cánh hồng phớt, môi vàng nhạt viền tua mịn; Việt Nam có nhiều ở rừng núi phía Bắc.',look:'Nhìn viền tua mịn của môi hoa, nhìn chậm như nhìn một sợi tơ.'},
      {id:'ho_diep_vang',name:'Lan Hồ Điệp vàng',sci:'Phalaenopsis',col:'#f3d86a',lip:'#c0402a',n:6,size:.065,arch:1.5,note:'Cánh vàng chanh, môi đỏ son, cành cong như dải lụa.',look:'Nhìn đường cong của cành hoa, từ gốc ra đến nụ cuối.'}];
    const LAN_QUE={id:'lan_que',name:'Lan Quế hồng',sci:'Aerides',col:'#f2c2d4',lip:'#d0508a',n:16,size:.03,arch:.2,hang:true,spray:true,note:'Chùm hoa hồng thơm mùi quế, rủ từ giỏ treo.',look:'Nhìn chùm hoa rủ, thở chậm như đang ngửi một làn hương.'};
    const NEWL=[];
    {const xl=-4.62,xu=-4.96,Z0=.35,Z1=3.3,zc=(Z0+Z1)/2;
      for(const [x,y,w] of [[xl,.4,.36],[xu,.8,.36]]){rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(w,.05,Z1-Z0),deck),x,y,zc);for(const z of [Z0+.1,Z1-.1])rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.04,y,.04),iron),x-.12,y/2,z)}
      st.blocks.push([-5.3,Z0-.1,-4.42,Z1+.1]);
      [[xl,.425,.8],[xu,.825,1.25],[xl,.425,1.8],[xu,.825,2.3],[xl,.425,2.85],[xu,.825,3.0]].forEach(([x,y,z],j)=>{const o=potAt(KN[j],x,y,z,Math.PI/2-.25);o.children[0].material=mat(POTC[(j+1)%4]);NEWL.push(pots.length-1)});
      {const o=potAt(LAN_QUE,-4.85,2.1,1.8,Math.PI/2);const ch=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,1.7,4),iron);ch.position.y=.95;o.add(ch);rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.45,.04,.04),iron),-5.0,2.96,1.8)}}
    // chậu nhỏ trang trí trên kệ sau (bản sao thu nhỏ)
    const DECO=[KINDS[0],KINDS[1],KINDS[2],KINDS[3],KINDS[4],...KX,HD_TIM,DIA_HONG,CAT_TRANG,MILT_DO,HAI_XANH,KN[0],KN[1],KN[3],KN[5]];/* 19 dáng lan xen nhau trên kệ sau */
    /* 11/12 (người dùng báo trên iPhone: chạm chậu trên kệ ba tầng không hái được): 21 chậu kệ sau trước đây chỉ để trang trí, không nhận chạm (chạm vào thì nhân vật đi tới kệ).
       Nay mỗi chậu là một chậu thật: ngắm gần, thiền ngắm hoa, chọn cành khi cắm bình; thêm một khối chạm vô hình bọc quanh chậu cho dễ chạm trên điện thoại. Không vào danh sách lan nhỏ cần tưới. */
    const N_MAIN=pots.length,hitM=new THREE.MeshBasicMaterial({visible:false}),hitG=new THREE.BoxGeometry(.7,.8,.7);
    for(let t=0;t<3;t++)for(let j=0;j<7;j++){const k=DECO[(j*2+t*5)%DECO.length],o=orchid(k,k.spray?1:2);o.scale.setScalar(.55);o.position.set(-3.3+j*1.1+(t%2)*.3,[.475,.925,1.375][t],[-4.62,-4.82,-5.0][t]);o.rotation.y=j;st.sc.add(o);
      const hb=new THREE.Mesh(hitG,hitM);hb.position.y=.4;o.add(hb);const i=pots.length;pots.push(o);rTap(st,o,()=>tapPot(i))}
    // hai chậu cây lá lớn ở hai góc trước; trước cửa là tấm thảm cói vuông: khoảng thở đầu tiên khi bước vào
    {const t=cvTex(256,256,(c,w,h)=>{c.fillStyle='#cdb88f';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=4){c.fillStyle=y%8?'rgba(120,95,60,.18)':'rgba(255,245,220,.18)';c.fillRect(0,y,w,2)}c.strokeStyle='#8f7650';c.lineWidth=8;c.strokeRect(8,8,w-16,h-16)});
      /* 01/12 (chị dặn): khoảng thở trước cửa thu lại thành một tấm thảm cói vuông */const r=rAdd(st,new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshStandardMaterial({map:t,roughness:.95})),0,.008,3.55);r.rotation.x=-Math.PI/2}
    for(const [x,z,s] of [[-4.5,4.4,1.25],[4.5,4.4,1.25]]){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);st.sc.add(g);
      const p=new THREE.Mesh(new THREE.CylinderGeometry(.3,.24,.55,20),mat('#e8e2d4'));p.position.y=.275;g.add(p);const so=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.02,20),soil);so.position.y=.558;/* 04/12: trước đây mặt đất trùng nắp chậu (cùng cao .55) nên chớp vệt nâu trắng */g.add(so);
      for(let i=0;i<9;i++){const a=i*2.4,h=.9+(i%3)*.28,st2=new THREE.Mesh(new THREE.CylinderGeometry(.008,.01,h,4),stemM);st2.position.set(Math.cos(a)*.08,.55+h/2,Math.sin(a)*.08);st2.rotation.set(Math.sin(a)*.18,0,-Math.cos(a)*.18);g.add(st2);
        const lf=new THREE.Mesh(petalG,leafM);lf.scale.set(.2,.03,.32);lf.position.set(Math.cos(a)*(.08+h*.18),.55+h,Math.sin(a)*(.08+h*.18));lf.rotation.set(-.35,-a+Math.PI/2,0);g.add(lf)}
      st.blocks.push([x-.35*s,z-.35*s,x+.35*s,z+.35*s])}
    const want={tx:0,ty:1,tz:-.8,dist:5.2,pitch:.16};let cur=-1,sess=null;
    st.tick.push(t=>{const a=.08;st.target.x+=(want.tx-st.target.x)*a;st.target.y+=(want.ty-st.target.y)*a;st.target.z+=(want.tz-st.target.z)*a;if(want.dist!=null){st.dist+=(want.dist-st.dist)*a;if(Math.abs(want.dist-st.dist)<.01)want.dist=null}
      for(const [i,o] of pots.entries()){const sway=Math.sin(t*.8+i)*.012;for(const [j,f] of o.userData.flowers.entries())f.rotation.z=sway*(1+j*.2)}
      if(sess)sky.intensity=1.1+Math.sin(t*2*Math.PI/10)*.35});
    function focus(i){cur=i;const k=PK(i);potView(i);
      rmHint(k.name+' · '+k.sci+' · chạm lần nữa để thiền ngắm hoa');render()}
    function overview(){cur=-1;want.tx=0;want.ty=1;want.tz=-.8;want.dist=5.2;st.yawC=0;render()}
    // 27/11: hai bài nhìn chậm, nhẹ cho cả bản lite (không thêm đèn, chỉ một vòng sáng nhỏ):
    // · Tìm năm sắc: chạm năm màu khác nhau mình thấy trong nhà kính, mỗi lần một tiếng chuông nhỏ và tên màu hiện lên.
    // · Một màu hôm nay: chọn một màu hợp với lòng mình, nhà kính nhuộm dịu màu đó, ngồi ngắm một phút, rồi mang màu ấy ra đời thực;
    //   tự nguyện ghi vào phần Kết quả AnSense của Nhật ký (localStorage yenSacLog, không cần cơ sở dữ liệu).
    const SAC_BELLS=[262,294,330,392,440],hsl={},tmpC=new THREE.Color(),darkC=new THREE.Color('#0d1612');
    function sacName(c){c.getHSL(hsl,THREE.SRGBColorSpace);const H=hsl.h*360,S=hsl.s,L=hsl.l;
      if(L>.8&&S<.6)return 'Trắng ngà';if(L<.13)return 'Nâu than';if(S<.13)return L>.5?'Xám bạc':'Xám đá';
      if(H<14||H>=345)return L<.34?'Đỏ trầm':'Đỏ son';if(H<42)return L<.4?'Nâu gỗ':'Cam đất';if(H<68)return L<.36?'Nâu vàng':'Vàng nắng';
      if(H<165)return L<.3?'Xanh rêu':'Xanh lá';if(H<200)return 'Xanh ngọc';if(H<255)return 'Xanh lam';if(H<292)return 'Tím lan';return L<.38?'Tím hồng':'Hồng phấn'}
    const MAU=[['Xanh lá non','#9cc79a','tươi mới, như lá vừa mở','một chiếc lá, một khoảng cỏ'],['Xanh lam','#8fb3cf','lắng dịu, như mặt nước yên','một góc trời, một ly nước'],
      ['Vàng nắng','#e6cf8f','ấm áp, như nắng sớm','một vệt nắng, một quả chín'],['Hồng phấn','#e3b1bf','dịu dàng với chính mình','một cánh hoa, một chiếc áo'],
      ['Tím lan','#b9a3cf','lặng yên, muốn chậm lại','một bông hoa nhỏ ven đường, ánh chiều'],['Trắng sữa','#ece4d6','nhẹ tênh, muốn buông bớt','một đám mây, một tách trà']];
    const dot=(hex,dash)=>'<span style="display:inline-block;width:14px;height:14px;border-radius:50%;vertical-align:-2px;margin-right:5px;'+(dash?'border:1px dashed #f5e6c988':'border:1px solid #f5e6c966;background:'+hex)+'"></span>';
    // vòng sáng nhỏ nở ra chỗ vừa chạm
    const ping=new THREE.Mesh(new THREE.RingGeometry(.05,.075,24),new THREE.MeshBasicMaterial({color:'#fff6dc',transparent:true,opacity:0,depthTest:false}));ping.renderOrder=9;ping.raycast=()=>{};ping.visible=false;st.sc.add(ping);
    let lamp=null;st.sc.traverse(o=>{if(o.isPointLight&&!lamp)lamp=o});
    const T0={sm:skyM.color.clone(),bg:st.sc.background.clone(),hemi:st.hemi.color.clone(),key:st.key.color.clone(),sky:sky.color.clone(),lamp:lamp&&lamp.color.clone()},tint={c:new THREE.Color(),k:0,want:0,t:0};
    st.tick.push(()=>{if(ping.visible){const u=(performance.now()-ping.userData.t0)/1000;if(u>1.2)ping.visible=false;else{ping.scale.setScalar(1+u*3);ping.material.opacity=.85*(1-u/1.2);ping.lookAt(st.cam.position)}}
      const nw=performance.now(),dt=Math.min(.1,(nw-(tint.t||nw))/1000);tint.t=nw;
      if(tint.k!==tint.want){tint.k+=Math.sign(tint.want-tint.k)*Math.min(Math.abs(tint.want-tint.k),dt/3);const k=tint.k;/* chuyển màu trong khoảng 3 giây, chỉ đổi sắc ánh sáng, không tăng độ sáng */
        st.sc.background.copy(T0.bg).lerp(tmpC.copy(tint.c).lerp(darkC,.55),.6*k);st.hemi.color.copy(T0.hemi).lerp(tint.c,.7*k);st.key.color.copy(T0.key).lerp(tint.c,.55*k);sky.color.copy(T0.sky).lerp(tint.c,.6*k);if(lamp)lamp.color.copy(T0.lamp).lerp(tint.c,.6*k);skyM.color.copy(T0.sm).lerp(tint.c,.5*k)}});
    let act=null;
    {let fin=null;st.busy=()=>!!act&&act!==fin&&act.phase!=='done';st.markFin=()=>{fin=act};/* 06/12 (người dùng dặn): đang cắm bình lan vẫn đi lại được để tới gần kệ, đài chọn hoa */st.walkOK=()=>!!act&&(act.k==='tuoi'||act.k==='cam'&&act.phase!=='done');st.stop=()=>{stopAct();rmHint('Đã dừng · bấm ✦ Hoạt động để chọn việc khác')}}
    function stopAct(){if(act&&act.id)clearInterval(act.id);if(act&&act.mesh&&act.phase!=='done')st.sc.remove(act.mesh);if(act&&act.jar!=null)jarCol(act.jar,act.jar);act=null;st.tapAny=null;tint.want=0}
    function hitColor(ray){for(const h of ray.intersectObjects(st.sc.children,true)){let o=h.object,vis=o.isMesh;for(let p=o;p&&vis;p=p.parent)if(!p.visible)vis=false;if(!vis)continue;
        let m=o.material;if(Array.isArray(m))m=m[h.face?h.face.materialIndex:0];if(!m||!m.color||m.visible===false||(m.transparent&&m.opacity<.3))continue;return {h,c:m.color}}return null}
    function tapSac(ray){if(!act||act.k!=='nam'||act.done)return false;{const hp=ray.intersectObjects(st.picks.map(x=>x.obj),true)[0];if(hp){let o=hp.object;while(o&&!st.picks.some(x=>x.obj===o))o=o.parent;const pk=st.picks.find(x=>x.obj===o);if(pk&&pk.fn===tapPalette){tapPalette();return true}}}const r=hitColor(ray);if(!r){rmHint('Chạm vào một chậu lan, chiếc lá hay sàn gỗ nhé');return true}
      ping.position.copy(r.h.point);ping.userData.t0=performance.now();ping.visible=true;const n=sacName(r.c);
      if(act.found.some(f=>f.n===n)){rmHint('Màu '+n+' bạn đã thấy rồi · thử nhìn sang chỗ khác');return true}
      act.found.push({n,hex:'#'+r.c.getHexString(THREE.SRGBColorSpace)});strike(SAC_BELLS[act.found.length-1],4,.07,[[1,1],[2.76,.2]]);
      if(act.found.length<5)rmHint('✨ '+n+' · còn '+(5-act.found.length)+' màu nữa');
      else{act.done=true;st.tapAny=null;rmHint('🙏 Bạn vừa nhìn thấy năm sắc · thở ra một hơi thật chậm');setTimeout(()=>{if(st.run&&act&&act.k==='nam')strike(196,7,.08,[[1,1],[2.76,.3]])},1400)}
      render();return true}
    function sacLog(m){try{const L=JSON.parse(localStorage.getItem('yenSacLog')||'[]'),E=Array.isArray(L)?L:[],t=Date.now(),d=new Date(t);
      E.unshift({kind:'sac',title:'🌸 Nhà Sắc · Một màu hôm nay',start:t,end:t,when:d.toLocaleDateString('vi-VN')+' '+d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'}),dur:'',
        line:'Màu '+m[0]+' · '+m[2]+' · Mang về đời thực: tìm màu ấy ở '+m[3],hex:m[1],qa:[]});
      localStorage.setItem('yenSacLog',JSON.stringify(E.slice(0,60)));window.dispatchEvent(new Event('anyen-ansense-refresh'));return true}catch(e){return false}}
    /* 28/11: mọi hoạt động bắt đầu bằng chạm đồ vật, bảng bên phải chỉ còn hướng dẫn */
    const note=t=>'<p class="rm-note">'+t+'</p>';
    function render(){const k=PK(cur);
      if(act&&act.k==='tuoi'){const n=leftSmall();rmPanel.innerHTML='<p>🚿 <b>Chăm lan</b> · '+(n?'Hôm nay còn '+n+' chậu lan nhỏ. Chạm sàn để đi tới gần, chạm chậu còn nhỏ để tưới chậm rồi nhìn lan vươn lên.':'Lan đã lớn đều.')+'</p>'+note('Chạm bình tưới trên đài lan để dừng');return}
      if(act&&act.k==='cam'){const kk=PK(act.kind),ph=act.phase;
        rmPanel.innerHTML='<p>💐 <b>Cắm bình lan</b> · '+(ph==='pick'?'Chạm một chậu lan đang nở để chọn một cành hoa. Chạm sàn để đi lại gần kệ, kéo để nhìn quanh.':ph==='vase'?'Chạm một trong sáu chiếc bình trên bàn Sắc để cắm cành '+kk.name+'.':ph==='store'?'Cành '+kk.name+' trong '+LAN_VASE_N[act.jar].toLowerCase()+' màu '+MAU[act.col][0]+'. Chạm đĩa màu trước bình để đổi màu, rồi chạm bình lần nữa để cất vào Túi An Yên; chạm bình khác để đổi dáng.':'Bình lan đã vào Túi An Yên. Mang Yên về đời thực: hôm nay tưới một chậu cây thật, hoặc cắm một cành hoa nhỏ nơi bàn làm việc.')+'</p>'+
          '';return}
      if(act&&act.k==='nam'){rmPanel.innerHTML='<p>🎨 <b>Tìm năm sắc</b> · '+(act.done?'Năm sắc của bạn lúc này. Lát nữa ra ngoài, thử tìm lại vài màu trong số này quanh mình.':'Nhìn chậm quanh nhà kính, chạm vào năm màu khác nhau mà bạn thấy: cánh hoa, chậu đất, chiếc lá, sàn gỗ…')+'</p>'+
        '<div class="rm-row">'+[0,1,2,3,4].map(i=>{const f=act.found[i];return '<span style="font-size:13px;padding:3px 8px;border-radius:999px;border:1px solid #c8a96a44">'+(f?dot(f.hex)+f.n:dot('',1)+'<span style="opacity:.5">…</span>')+'</span>'}).join('')+'</div>'+
        note(act.done?'Chạm bảng màu trên bàn Sắc để tìm lại':'Chạm bảng màu trên bàn Sắc để dừng');return}
      if(act&&act.k==='mau'){const m=MAU[act.m];
        if(act.phase==='sit'){rmPanel.innerHTML='<p>'+dot(m[1])+'<b>'+m[0]+'</b> · '+m[2]+'. Ngồi yên, để màu ấy lan nhẹ khắp nhà kính · còn <span data-ns-left>'+act.left+'</span>s</p>'+note('Chạm lại bình màu này để dừng');return}
        rmPanel.innerHTML='<p>'+dot(m[1])+'Hôm nay, thử tìm màu <b>'+m[0]+'</b> ngoài đời: '+m[3]+'. Gặp được thì dừng lại một hơi thở.</p>'+
          note(act.saved?'✓ Đã ghi vào Nhật ký · Kết quả AnSense':'📓 Muốn ghi lại thì chạm cuốn sổ nhỏ bên phải bàn Sắc · ghi hay không tuỳ bạn');return}
      rmPanel.innerHTML='<p>'+(sess?'🧘 '+(PK(sess.i).look)+' · còn '+sess.left+'s':k?'<b>'+k.name+'</b> <i>'+k.sci+'</i> · '+k.note:'Sắc là cửa của mắt. Chọn một chậu lan, nhìn thật chậm, không cần gọi tên điều mình thấy.')+'</p>'+
        (sess?note('Chạm chậu lan để dừng'):'<ul class="rm-guide">'+
          (k?'<li>🧘 Chạm chậu lan này lần nữa để thiền ngắm hoa 2 phút</li>':'<li>🌸 Chạm một chậu lan để ngắm gần, chạm lần nữa để thiền ngắm hoa 2 phút</li>')+
          (leftSmall()?'<li>🚿 Chạm bình tưới trên đài lan, tìm '+leftSmall()+' chậu lan còn nhỏ để tưới</li>':'')+('<li>✂️ Chạm chiếc kéo trên bàn Sắc (sát tường phải) để chọn một cành, cắm một bình lan mang về</li>')+'<li>🎨 Chạm bảng màu trên bàn Sắc để Tìm năm sắc</li><li>🌈 Chọn một bình màu trên bàn Sắc để ngồi cùng Một màu hôm nay</li></ul>')+
        '<p class="rm-quote">🌀 Muốn sang cảnh Viverse “ORCHID hoa lan”, hãy ra Cổng Viverse bên hông nhà.</p>'}
    const LOOKS=['Thở vào, mắt mở nhẹ. Thở ra, để ánh nhìn mềm lại.','Nhìn màu sắc như lần đầu được thấy.','Nếu ý nghĩ trôi đi, nhẹ nhàng đưa mắt về bông hoa.','Nhìn cả khoảng trống quanh bông hoa.','Một bông hoa nở không vội. Hơi thở cũng không cần vội.','Mỉm cười với bông hoa, rồi khép mắt một hơi thở.'];
    const MAU_LOOKS={40:'Màu này đang ở đâu trong lòng bạn? Không cần trả lời, chỉ cần cảm.',20:'Thở ra thật dài · vai mềm xuống'};
    function stopSess(){if(sess){clearInterval(sess.id);sess=null;sky.intensity=1.1}}
    function startSess(i){focus(i);sess={i,left:120,id:0};strike(262,6,.08,[[1,1],[2.76,.3]]);rmHint(LOOKS[0]);render();
      sess.id=setInterval(()=>{if(!roomOpen||!st.run){clearInterval(sess.id);sess=null;return}sess.left--;if(sess.left%20===0&&sess.left>0)rmHint(LOOKS[(120-sess.left)/20%LOOKS.length]);
        if(sess.left<=0){clearInterval(sess.id);sess=null;sky.intensity=1.1;strike(196,8,.1,[[1,1],[2.76,.3]]);rmHint('🙏 Buổi thiền ngắm hoa đã xong · Mang ánh nhìn dịu dàng này ra ngoài kia')}
        const p=rmPanel.querySelector('p');if(p&&sess)p.textContent='🧘 '+PK(sess.i).look+' · còn '+sess.left+'s';else render()},1000)}
    function tapPot(i){if(pour)return;
      if(act&&act.k==='cam'&&act.phase!=='done'){if(isSmall(i)){shake(i);rmHint('🌱 '+PK(i).name+' còn nhỏ, chưa có hoa · chọn một chậu đang nở nhé');return}pickBranch(i);return}
      if(isSmall(i)){water(i);return}
      if(act&&act.k==='tuoi'){shake(i);rmHint('😄 '+PK(i).name+' lớn rồi, lan bảo no nước rồi · tìm chậu nào còn nhỏ nhé');return}
      if(sess){stopSess();rmHint('Đã dừng thiền ngắm hoa');overview();return}
      if(act){stopAct()}if(cur!==i){focus(i);return}startSess(i)}
    function tapPalette(){stopSess();if(act&&act.k==='nam'&&!act.done){stopAct();rmHint('Mắt đã nghỉ một chút · chạm một chậu lan để ngắm gần');render();return}
      stopAct();overview();act={k:'nam',found:[]};st.tapAny=tapSac;rmHint('Nhìn quanh nhà kính · chạm vào một màu bạn thấy');render()}
    function tapJar(i){if(act&&act.k==='cam'&&(act.phase==='vase'||act.phase==='store')){putVase(i);return}stopSess();if(act&&act.k==='mau'&&act.m===i&&act.phase==='sit'){stopAct();rmHint('Nhà Sắc · chạm một chậu lan để ngắm gần');render();return}
      stopAct();overview();const m=MAU[i];act={k:'mau',phase:'sit',m:i,left:60};tint.c.set(m[1]);tint.want=1;strike(262,6,.07,[[1,1],[2.76,.3]]);rmHint('Để màu '+m[0]+' lan nhẹ khắp nhà kính · thở chậm, chỉ cần ngắm');render();
      act.id=setInterval(()=>{if(!roomOpen||!st.run||!act||act.k!=='mau'){if(act&&act.id)clearInterval(act.id);return}act.left--;if(MAU_LOOKS[act.left])rmHint(MAU_LOOKS[act.left]);
        if(act.left<=0){clearInterval(act.id);act.id=0;act.phase='done';strike(196,8,.08,[[1,1],[2.76,.3]]);rmHint('🙏 Một phút cùng màu '+MAU[act.m][0]+' đã xong');render();return}
        const s=rmPanel.querySelector('[data-ns-left]');if(s)s.textContent=act.left},1000)}
    function tapBook(){if(act&&act.k==='mau'&&act.phase==='done'&&!act.saved){act.saved=sacLog(MAU[act.m]);rmHint(act.saved?'📓 Đã ghi màu '+MAU[act.m][0]+' vào nhật ký':'Chưa ghi được, trình duyệt đang chặn lưu trữ');render();return}
      rmHint('📓 Sổ màu · ngồi cùng một bình màu xong, chạm sổ để ghi lại')}
    /* 01/12 (chị dặn): bàn Sắc dời sát tường kính bên phải, phía trước kệ lan: đầu gần cửa là bảng màu gỗ (Tìm năm sắc),
       giữa là sáu bình sáu dáng sáu màu (Một màu hôm nay, cắm bình lan), cuối bàn là cuốn sổ màu và chiếc kéo cắt cành (Cắm bình lan). */
    const TBX=4.45,TBZ=1.85,TBL=2.8;
    rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.72,.06,TBL),oak),TBX,.77,TBZ);for(const sz of [-1,1])rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.58,.74,.07),mat('#8c6a46')),TBX,.37,TBZ+sz*(TBL/2-.22));
    rAdd(st,new THREE.Mesh(new THREE.BoxGeometry(.05,.04,TBL-.5),mat('#8c6a46')),TBX,.2,TBZ);
    st.blocks.push([TBX-.42,TBZ-TBL/2-.05,5.3,TBZ+TBL/2+.05]);
    {const pal=new THREE.Group(),sh=new THREE.Shape();sh.absellipse(0,0,.3,.21,0,Math.PI*2);const hole=new THREE.Path();hole.absarc(-.17,.06,.04,0,Math.PI*2,true);sh.holes.push(hole);
      const pg=new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false});pg.rotateX(-Math.PI/2);pal.add(new THREE.Mesh(pg,mat('#c9a77c')));
      ['#d0507a','#f0c93a','#4f7a3a','#7f6ac0','#f6f0f4'].forEach((c,i)=>{const d=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.02,14),mat(c));d.position.set(-.02+Math.cos(i*1.1-.6)*.17,.025,-Math.sin(i*1.1-.6)*.11);pal.add(d)});
      const PZ=TBZ+TBL/2-.3;pal.position.set(TBX,.8,PZ);pal.rotation.y=Math.PI/2+.2;st.sc.add(pal);rTap(st,pal,tapPalette);rHit(st,TBX,.95,PZ,.55,.35,.6,tapPalette)}
    /* sáu bình sáu dáng, mỗi bình một màu (vẫn là bình màu của Một màu hôm nay); khi cắm lan thì chọn được màu bình trong sáu màu */
    /* 05/12 (chị dặn): sáu bình xếp một hàng ngang dọc bàn, cách đều 25 cm, không che nhau; trước mỗi bình là một đĩa men màu để chạm đổi màu bình khi cắm lan */
    const JZ=TBZ-.025,JARS=MAU.map((m,i)=>[TBX+.08,TBZ-.65+i*.25]),jarM=[],jarMs=[],discs=[];
    MAU.forEach((m,i)=>{const mt=new THREE.MeshStandardMaterial({color:m[1],roughness:i===5?.6:.25,metalness:.05,emissive:m[1],emissiveIntensity:.15,side:THREE.DoubleSide});jarM.push(mt);
      const j=new THREE.Mesh(lanVaseGeo(i),mt);const [x,z]=JARS[i];j.position.set(x,.8,z);j.scale.setScalar(1.05);st.sc.add(j);jarMs.push(j);rTap(st,j,()=>tapJar(i));rHit(st,x,.95,z,.28,.36,.24,()=>tapJar(i));
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.06,.052,.018,20),new THREE.MeshStandardMaterial({color:m[1],roughness:.3}));d.position.set(TBX-.24,.81,z);d.visible=false;st.sc.add(d);discs.push(d);rTap(st,d,()=>setCol(i));rHit(st,TBX-.24,.86,z,.16,.12,.22,()=>setCol(i))});
    {const BZ=TBZ-TBL/2+.35,bk=new THREE.Mesh(new THREE.BoxGeometry(.28,.04,.22),mat('#8a3b2e'));bk.position.set(TBX+.2,.82,BZ+.12);bk.rotation.y=-.2;st.sc.add(bk);rTap(st,bk,tapBook);rHit(st,TBX+.2,.9,BZ+.12,.3,.2,.26,tapBook);
      /* kéo cắt cành bằng đồng: chạm để bắt đầu Cắm bình lan */const sc=new THREE.Group(),br=new THREE.MeshStandardMaterial({color:'#b48a52',roughness:.35,metalness:.6});
      for(const sg of [-1,1]){const bl=new THREE.Mesh(new THREE.BoxGeometry(.02,.012,.16),br);bl.position.set(sg*.012,0,-.06);bl.rotation.y=sg*.12;sc.add(bl);const ring=new THREE.Mesh(new THREE.TorusGeometry(.035,.008,6,14),br);ring.rotation.x=Math.PI/2;ring.position.set(sg*.04,0,.06);sc.add(ring)}
      /* 01/12 (chị dặn): kéo to, đặt trên khay vải lanh cho dễ thấy, vùng chạm rộng */
      const tray=new THREE.Mesh(new THREE.BoxGeometry(.3,.012,.5),mat('#e9dfc9'));tray.position.set(TBX-.13,.806,BZ+.02);st.sc.add(tray);
      sc.position.set(TBX-.13,.83,BZ+.04);sc.rotation.y=.12;sc.scale.setScalar(2.3);st.sc.add(sc);rTap(st,sc,tapShears);rTap(st,tray,tapShears);rHit(st,TBX-.13,.9,BZ+.02,.42,.26,.6,tapShears)}
    /* 01/12 (chị chọn): Chăm lan · cắm bình. Mỗi ngày sáu chậu lan còn nhỏ (ba trên đài, ba trên kệ bên); chạm chậu nhỏ để tưới, bình tưới bay tới rót nước, lan vươn lên và nở hoa.
       Cắm bình là hoạt động riêng (chạm kéo trên bàn Sắc): chọn một cành, cắm vào một trong sáu bình, chạm bình lần nữa để cất Bình lan vào Túi An Yên (một bình mỗi ngày).
       Trạng thái trong ngày lưu ở localStorage yenLanTuoi, không cần cơ sở dữ liệu; Bình lan vào túi qua sự kiện anyen-bag-add (kind orchidvase). */
    const LAN_KEY='yenLanTuoi',lanDay=()=>new Date().toLocaleDateString('sv');
    let G=null;try{G=JSON.parse(localStorage.getItem(LAN_KEY)||'null')}catch(e){}
    /* 01/12 (chị dặn): mỗi ngày 9 chậu lan còn nhỏ cần tưới: 3 chậu trên đài lan giữa nhà (từ cửa nhìn vào là thấy), 3 chậu trên kệ mới ở tường trái, 3 chậu trên hai kệ bên phía sau */
    const mix=a=>a.sort(()=>Math.random()-.5);
    if(!G||G.d!==lanDay()||G.v!==3||!Array.isArray(G.small)||!Array.isArray(G.wet)){const all=pots.map((o,i)=>i).filter(i=>!PK(i).hang),ix=[...mix(all.filter(i=>i<N_DAIS)).slice(0,3),...mix(NEWL.slice()).slice(0,3),...mix(all.filter(i=>i>=N_DAIS&&i<N_MAIN&&!NEWL.includes(i))).slice(0,3)].sort((a,b)=>a-b);G={v:3,d:lanDay(),small:ix,wet:[],vase:false}}
    const saveG=()=>{try{localStorage.setItem(LAN_KEY,JSON.stringify(G))}catch(e){}};saveG();
    const isSmall=i=>G.small.includes(i)&&!G.wet.includes(i),leftSmall=()=>G.small.filter(i=>!G.wet.includes(i)).length;
    function setSize(i,s){const o=pots[i],pl=o.userData.plant,fl=o.userData.flowers,q=(s-.4)/.6;pl.scale.setScalar(s);pl.position.y=.24*(1-s);
      fl.forEach((f,j)=>{if(f.userData.s0==null)f.userData.s0=f.scale.x;const u=Math.max(0,Math.min(1,q*fl.length-j));f.visible=u>0;f.scale.setScalar(f.userData.s0*Math.max(.001,u))})}
    G.small.forEach(i=>{if(isSmall(i))setSize(i,.4)});
    // camera: nhân vật đang đi thì tạm giữ một góc máy (world3d st.camOv), bước đi là trả về sau lưng nhân vật
    const view={yaw:null,pitch:null};
    function camTo(tx,ty,tz,d,yaw,pitch){/* 06/12: đang đi mà chạm chọn hoa, chậu, bình thì dừng bước để máy quay tới góc đó (đi lại khi cắm hoa, tưới lan) */if(st.walk&&st.walk.dest){st.walk.dest=null;st.walk.route=null;st.walk.prog=null}const asp=st.cam.aspect||1.6;if(asp<1)d=d/Math.sqrt(asp);{const cy=Math.cos(yaw)*Math.cos(pitch),sy=Math.sin(yaw)*Math.cos(pitch);/* máy quay luôn ở trong vách kính (lòng nhà ±5,3 m) */if(cy>.05)d=Math.min(d,(4.9-tz)/cy);if(cy<-.05)d=Math.min(d,(-4.9-tz)/cy);if(sy>.05)d=Math.min(d,(4.9-tx)/sy);if(sy<-.05)d=Math.min(d,(-4.9-tx)/sy);d=Math.max(.8,d)}
      if(st.walk&&!st.camOv){const f=new THREE.Vector3();st.cam.getWorldDirection(f);st.dist=d+1;st.pitch=Math.asin(Math.max(-1,Math.min(1,-f.y)));st.yaw=Math.atan2(-f.x,-f.z);st.target.copy(st.cam.position).addScaledVector(f,st.dist);st.target.y-=.4;st.camOv=true}
      want.tx=tx;want.ty=ty;want.tz=tz;want.dist=d;view.yaw=st.yaw+Math.atan2(Math.sin(yaw-st.yaw),Math.cos(yaw-st.yaw));view.pitch=pitch;st.yawC=view.yaw}
    const potView=i=>{const p=new THREE.Vector3();pots[i].getWorldPosition(p);camTo(p.x,p.y+.45,p.z,1.9,Math.abs(p.x)>3.5?-Math.sign(p.x)*1.05:Math.atan2(p.x,4)*.5,.3)},homeView=()=>camTo(0,.9,-1.2,4.6,0,.32);
    // bình tưới đồng thau đặt ở mép phải đài lan
    const brass=new THREE.MeshStandardMaterial({color:'#b48a52',roughness:.4,metalness:.5}),can=new THREE.Group();
    {const P=(geo,x,y,z,rz)=>{const m=new THREE.Mesh(geo,brass);m.position.set(x,y,z);if(rz)m.rotation.z=rz;can.add(m);return m};
      P(new THREE.CylinderGeometry(.07,.08,.15,16),0,.075,0);P(new THREE.CylinderGeometry(.072,.072,.012,16),0,.15,0);P(new THREE.CylinderGeometry(.008,.015,.2,8),.11,.11,0,-1);P(new THREE.CylinderGeometry(.024,.01,.025,10),.19,.165,0,-1);
      P(new THREE.TorusGeometry(.055,.009,6,16,Math.PI),-.03,.15,0)}
    const CAN_RY=-1.9,CAN_P=new THREE.Vector3(1.18,.3,DC-.45);/* bình tưới ở mép phải đài lan */can.position.copy(CAN_P);can.rotation.y=CAN_RY;can.scale.setScalar(1.25);st.sc.add(can);
    function tapCan(){if(pour)return;stopSess();
      if(act&&act.k==='tuoi'){stopAct();homeView();rmHint('Đã dừng chăm lan · chạm bình tưới khi muốn chăm tiếp');render();return}
      const n=leftSmall();stopAct();
      if(!n){rmHint('🚿 Hôm nay '+G.small.length+' chậu lan đã được tưới đủ · mai ghé lại nhé. Ngoài đời, thử tưới một chậu cây thật');render();return}
      homeView();act={k:'tuoi'};rmHint('🚿 Tìm chậu lan nào còn nhỏ rồi chạm vào để tưới · còn '+n+' chậu');render()}
    /* 01/12 (chị dặn): Cắm bình lan là hoạt động riêng, không cần tưới xong trước; chạm kéo cắt cành trên bàn Sắc (một bình mỗi ngày) */
    function tapShears(){if(pour)return;stopSess();
      if(act&&act.k==='cam'&&act.phase!=='done'){stopAct();rmHint('Đã dừng cắm bình · chạm kéo khi muốn cắm tiếp');render();return}
      /* 06/12 (người dùng dặn): bỏ giới hạn một bình mỗi ngày, cắm bao nhiêu bình cũng được */
      stopAct();homeView();act={k:'cam',phase:'pick'};strike(659,2,.04);rmHint('✂️ Chạm một chậu lan đang nở để chọn một cành · chạm sàn để đi lại gần kệ');render()}
    rTap(st,can,tapCan);rHit(st,CAN_P.x,.45,CAN_P.z,.36,.3,.3,tapCan);
    // giọt nước và hoạt ảnh tưới
    const drops=[],dropM=new THREE.MeshBasicMaterial({color:'#cfeaf5',transparent:true,opacity:.85});
    for(let k=0;k<12;k++){const d=new THREE.Mesh(new THREE.SphereGeometry(.012,6,4),dropM);d.scale.y=1.6;d.visible=false;d.raycast=()=>{};st.sc.add(d);drops.push(d)}
    let pour=null;const shakes={},vA=new THREE.Vector3(),rose0=new THREE.Vector3(.19,.165,0),ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
    st.tick.push(()=>{const nw=performance.now();
      if(view.yaw!=null){st.yaw+=(view.yaw-st.yaw)*.08;st.pitch+=(view.pitch-st.pitch)*.08;if(Math.abs(view.yaw-st.yaw)<.002&&Math.abs(view.pitch-st.pitch)<.002)view.yaw=null}
      for(const i in shakes){const u=(nw-shakes[i])/1000,pl=pots[i].userData.plant;if(u>1.2){pl.rotation.z=0;delete shakes[i]}else pl.rotation.z=Math.sin(u*28)*.1*(1-u/1.2)}
      if(!pour)return;const u=(nw-pour.t0)/1000,m=ease(u/.9)-ease((u-2.9)/.8);can.position.lerpVectors(CAN_P,pour.b,m);can.rotation.y=CAN_RY*(1-m);
      can.rotation.z=-.7*(ease((u-.9)/.35)-ease((u-2.5)/.35));const on=u>1.15&&u<2.7;can.updateMatrixWorld();vA.copy(rose0);can.localToWorld(vA);
      drops.forEach((d,k)=>{const f=(u*1.8+k/drops.length)%1;d.visible=on;if(on)d.position.set(vA.x+(pour.p.x-vA.x)*f+Math.sin(k*3)*.025,vA.y+(pour.soil-vA.y)*f*f,vA.z+(pour.p.z-vA.z)*f+Math.cos(k*3)*.025)});
      if(u>1.4)setSize(pour.i,.4+.6*ease((u-1.4)/3.6));
      if(u>5.1){const i=pour.i;pour=null;can.position.copy(CAN_P);can.rotation.set(0,CAN_RY,0);drops.forEach(d=>d.visible=false);wetDone(i)}});
    function water(i){if(pour)return;stopSess();if(!act||act.k!=='tuoi'){stopAct();act={k:'tuoi'}}cur=-1;potView(i);
      const p=new THREE.Vector3();pots[i].getWorldPosition(p);pour={i,t0:performance.now(),b:new THREE.Vector3(p.x-.3,p.y+.7,p.z+.02),p,soil:p.y+.26};
      for(let k=0;k<6;k++)setTimeout(()=>{if(st.run)strike(1568+(k%3)*120,.35,.035,[[1,1],[2.4,.4]])},1200+k*230);
      rmHint('💧 Tưới chậm cho '+PK(i).name+' · thở vào cùng lan vươn lên');render()}
    function shake(i){shakes[i]=performance.now();strike(880,.8,.03)}
    function wetDone(i){if(!G.wet.includes(i))G.wet.push(i);saveG();if(st.run)strike(392,4,.06,[[1,1],[2.76,.2]]);const n=leftSmall();
      if(n){rmHint('🌱 '+PK(i).name+' đã nở hoa · còn '+n+' chậu lan nhỏ, tìm thử xem');if(act&&act.k==='tuoi')setTimeout(()=>{if(act&&act.k==='tuoi'&&!pour)homeView()},1800)}
      else{if(act&&act.k==='tuoi')act=null;rmHint('🌸 Bạn đã tưới đủ '+G.small.length+' chậu, lan nở đều cả nhà kính · thở ra một hơi thật chậm'+' · muốn cắm bình thì chạm chiếc kéo trên bàn Sắc')}render()}
    // cắm bình: một cành của dòng lan đã chọn, đặt vào một trong sáu bình màu bên phải bàn Sắc
    /* 02/12 (chị dặn): cắm cả cành lan như ở chậu, hai ba cành nhiều bông, không cắm một bông */
    function branch(k){const g=new THREE.Group(),ar=Math.min(1.2,k.arch||.5),base=new THREE.Vector3(0,0,0),mid=new THREE.Vector3(.02,.3,0),top=new THREE.Vector3(.12*ar+.04,.5,.05*ar);
      for(const [ang,hs] of [[0,1],[2.3,.84],[-2.1,.7]]){const ca=Math.cos(ang),sa=Math.sin(ang),R=v=>new THREE.Vector3(v.x*ca+v.z*sa,v.y*hs,-v.x*sa+v.z*ca);
        const curve=new THREE.QuadraticBezierCurve3(R(base),R(mid),R(top));g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.006,5),stemM));
        const n=Math.min(7,ang?Math.max(1,Math.round(k.n*.7)):k.n);
        for(let i=0;i<n;i++){const u=n===1?1:.42+.58*i/(n-1),f=flower(k),p=curve.getPoint(u);
          if(k.spray){p.x+=Math.sin(i*2.4+ang)*.06;p.y+=Math.cos(i*1.7)*.03;p.z+=Math.cos(i*2.4+ang)*.05}
          f.position.copy(p);f.position.x+=sa*.02;f.position.z+=ca*.02;f.scale.multiplyScalar(i===n-1&&n>3?.48:.72);f.rotation.y=Math.sin(i)*.4+ang;g.add(f)}
        if(n===1){const bd=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),mat(k.col));bd.scale.set(1,1.5,1);bd.position.copy(curve.getPoint(.62));bd.position.x+=sa*.012;bd.position.z+=ca*.012;g.add(bd)}}
      for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4,lf=new THREE.Mesh(petalG,leafM);lf.scale.set(.02,.085,.006);lf.position.set(Math.sin(a)*.035,.07,Math.cos(a)*.035);lf.rotation.order='YXZ';lf.rotation.y=a;lf.rotation.x=.75;g.add(lf)}return g}
    function pickBranch(i){const prev=act;if(prev&&prev.mesh)st.sc.remove(prev.mesh);act={k:'cam',phase:'vase',kind:i};stopSess();cur=-1;camTo(TBX,.95,JZ,1.7,-Math.PI/2,.42);
      strike(659,2.5,.05,[[1,1],[2.76,.2]]);rmHint('✂️ Đã chọn một cành '+PK(i).name+' · chạm một chiếc bình trên bàn để cắm');render()}
    function putVase(i){if(act.phase==='store'&&act.jar===i){storeVase();return}if(act.mesh)st.sc.remove(act.mesh);
      if(act.jar!=null)jarCol(act.jar,act.jar);const b=branch(PK(act.kind));b.position.set(JARS[i][0],.805+LAN_VASE_H[i]*.55,JARS[i][1]);b.rotation.y=-.6;st.sc.add(b);act.mesh=b;act.jar=i;if(act.col==null)act.col=i;jarCol(i,act.col);act.phase='store';
      camTo(TBX,.95,JZ,1.7,-Math.PI/2,.42);strike(523,3,.05,[[1,1],[2.76,.2]]);rmHint('💐 '+PK(act.kind).name+' trong '+LAN_VASE_N[i].toLowerCase()+' · chạm đĩa màu trước bình để đổi màu, rồi chạm bình lần nữa là xong');render()}
    /* 01/12 (chị dặn): cắm xong thì xem lại: máy quay lại gần bình, bình lan xoay chậm cho ngắm trọn các phía */
    function vaseView(i){camTo(JARS[i][0],.86+LAN_VASE_H[i]*.9,JARS[i][1],.95,-Math.PI/2,.22)}
    st.tick.push(t=>{const on=act&&act.k==='cam'&&act.jar!=null&&(act.phase==='store'||act.phase==='done'),dv=!!(act&&act.k==='cam'&&act.phase==='store');discs.forEach((d,i)=>{d.visible=dv;d.position.y=.81+(dv&&i===act.col?.012:0)});jarMs.forEach((j,i)=>{const sp=on&&i===act.jar;j.rotation.y=sp?t*.45:0});if(on&&act.mesh)act.mesh.rotation.y=-.6+t*.45});
    /* 02/12 (chị dặn): xem lại riêng bình lan, xoay chậm như xem bó hoa dâng Phật; kéo ngang để tự xoay */
    let pvw=null;function stopVasePreview(){if(!pvw)return;pvw.run=false;try{pvw.r.dispose();pvw.r.forceContextLoss()}catch(e){}pvw=null}
    function vaseObj(k,m,sh){const g=new THREE.Group(),h=LAN_VASE_H[sh];g.add(new THREE.Mesh(lanVaseGeo(sh),new THREE.MeshStandardMaterial({color:m[1],roughness:sh===5?.6:.25,metalness:.05,emissive:m[1],emissiveIntensity:.15,side:THREE.DoubleSide})));const b=branch(k);b.position.y=h*.55;g.add(b);return g}
    function vasePreview(cv,k,m,sh){stopVasePreview();let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){cv.remove();return}
      r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(300,300,false);r.outputColorSpace=THREE.SRGBColorSpace;
      const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight('#fff4dc','#2d4a3a',2.4));const dl=new THREE.DirectionalLight('#ffe6c0',1.6);dl.position.set(1,2,1.5);sc.add(dl);
      const h=LAN_VASE_H[sh],hold=new THREE.Group();sc.add(hold);
      const vm=new THREE.MeshStandardMaterial({color:m[1],roughness:sh===5?.6:.25,metalness:.05,emissive:m[1],emissiveIntensity:.15,side:THREE.DoubleSide});hold.add(new THREE.Mesh(lanVaseGeo(sh),vm));
      const b=branch(k);b.position.y=h*.55;hold.add(b);
      const tall=h*.55+.55,cam=new THREE.PerspectiveCamera(30,1,.01,10);cam.position.set(0,tall*.6,tall*1.95+.14);cam.lookAt(0,tall*.52,0);
      pvw={r,run:true,yaw:-.6,spin:true};const me=pvw;let d=null;cv.style.touchAction='none';cv.style.cursor='grab';
      cv.addEventListener('pointerdown',e=>{d={x:e.clientX,y:me.yaw};me.spin=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}cv.style.cursor='grabbing'});
      cv.addEventListener('pointermove',e=>{if(d)me.yaw=d.y+(e.clientX-d.x)*.012});const up=()=>{if(d){d=null;cv.style.cursor='grab';setTimeout(()=>{if(!d)me.spin=true},2500)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
      let last=performance.now();const loop=()=>{if(!me.run||!st.run){if(pvw===me)stopVasePreview();return}const now=performance.now();if(me.spin)me.yaw+=(now-last)/1000*.6;last=now;hold.rotation.y=me.yaw;r.render(sc,cam);requestAnimationFrame(loop)};loop()}
    function reviewCard(k,m){const stage=document.querySelector('#roomBox .rm-stage');if(!stage)return;const old=stage.querySelector('.rm-review');if(old)old.remove();const sh=act.jar;
      const box=document.createElement('div');box.className='rm-choose rm-review';box.setAttribute('role','dialog');box.setAttribute('aria-label','Bình lan của bạn');
      box.innerHTML='<b>💐 Bình lan của bạn</b><canvas class="rv-cv" width="300" height="300" aria-label="Bình lan xoay chậm"></canvas><p class="rv-hint">Kéo ngang để xoay, ngắm trọn các phía</p><p class="rv-line"><span class="rv-dot" style="background:'+m[1]+'"></span>'+k.name+' trong '+LAN_VASE_N[sh].toLowerCase()+' màu '+m[0].toLowerCase()+'</p><p class="rv-sub">Đã cất vào 🎒 Túi An Yên. Bạn có thể tặng bình lan này cho một người bạn.</p><p class="rv-quote">Mang Yên về: hôm nay cắm một cành hoa nhỏ nơi bàn làm việc, hoặc tưới một chậu cây thật.</p><div class="rv-btns"><button type="button" data-rv="done" class="rm-gold">Xong</button></div>';
      box.addEventListener('pointerdown',e=>e.stopPropagation());box.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rv]');if(!b)return;e.stopPropagation();box.remove();stopVasePreview();homeView();rmHint('🙏 Cảm ơn bạn đã dành chút thời gian cho một cành lan')});
      stage.appendChild(box);vasePreview(box.querySelector('.rv-cv'),k,m,sh);const prev=st.cleanupChoose;st.cleanupChoose=()=>{box.remove();stopVasePreview();if(prev)prev()}}
    function jarCol(j,c){const h=MAU[c][1];jarM[j].color.set(h);jarM[j].emissive.set(h)}
    function setCol(c){if(!act||act.k!=='cam'||act.jar==null||act.phase!=='store')return;act.col=c;jarCol(act.jar,c);strike(587,2,.04);rmHint('🎨 '+LAN_VASE_N[act.jar]+' màu '+MAU[c][0]+' · chạm bình lần nữa là xong');render()}
    window.__lan={pick:i=>pickBranch(i),put:i=>putVase(i),act:()=>act&&{k:act.k,phase:act.phase,jar:act.jar}};/* chụp thử */
    function storeVase(){const a=act;if(!a||a.card)return;a.card=1;const k=PK(a.kind),m=MAU[a.col!=null?a.col:a.jar],pick=a.kind;
      a.phase='done';strike(196,7,.08,[[1,1],[2.76,.3]]);vaseView(a.jar);rmHint('💐 Bình lan đã cắm xong · chọn cách giữ ở thẻ bên dưới');render();
      /* 05/12 (người dùng dặn): cắm xong hiện ngay thẻ xem trước chung với năm lựa chọn; bình vẫn xoay chậm trên bàn cho ngắm */
      yenMadeShow({obj:vaseObj(k,m,a.jar),view:{tilt:.2},bag:{kind:'orchidvase',label:k.name+' · '+LAN_VASE_N[a.jar].toLowerCase()+' '+m[0].toLowerCase(),data:{lan:k.id,col:k.col,lip:k.lip,vase:m[1],shape:a.jar,where:'Nhà Sắc'}},place:{t:'🏡 Để trên bàn Nhà Sắc',go:()=>'💐 Bình lan ở lại trên bàn Nhà Sắc cho người ghé sau cùng ngắm'},redo:()=>{if(st.run&&(!act||act===a))pickBranch(pick)},
        after:c=>{if(act!==a||!st.run)return;if(c!=='redo'&&c!=='drop'){G.vase=true;saveG()}if(c==='place'){rmHint('🏡 Bình lan ở lại trên bàn Nhà Sắc · Mang Yên về: hôm nay cắm một cành hoa nhỏ nơi bàn làm việc');return}
          if(a.mesh){st.sc.remove(a.mesh);a.mesh=null}jarCol(a.jar,a.jar);if(c==='redo')return;act=null;homeView();rmHint(c==='drop'?'🍃 Đã buông bỏ bình lan. Cành hoa đã cho bạn một lúc ngắm nhìn':'🎒 Bình lan đã vào Túi An Yên · Mang Yên về: hôm nay cắm một cành hoa nhỏ nơi bàn làm việc, hoặc tưới một chậu cây thật');render()}})}
    /* lời mời tưới hiện sau lời chào của nhà (lời nhắc trong 1,5 giây đầu chỉ vào bảng hướng dẫn) */
    const smallHint=()=>{const n=leftSmall();if(st.run&&n&&!act&&!sess)rmHint('🌱 Hôm nay có '+n+' chậu lan còn nhỏ trong nhà kính · tìm và chạm vào chậu nhỏ để tưới');else if(st.run&&!act&&!sess)rmHint('Nhà Sắc · chạm một chậu lan để ngắm gần · bấm ✦ Hoạt động để chọn việc khác')};
    /* bảng chọn hoạt động lần đầu vào nhà */
    const bigPot=()=>{const L=[0,1,2,3,4,5].filter(i=>!isSmall(i));return L.length?L[Math.floor(Math.random()*L.length)]:0};
    const chooser=roomChoose(st,'nha_hoa_lan_2','Hôm nay, bạn muốn làm gì trong Nhà Sắc?',[
      {icon:'🧘',t:'Thiền ngắm hoa',s:'2 phút nhìn thật chậm một chậu lan',go:()=>startSess(bigPot())},
      {icon:'🚿',t:'Tưới lan',s:leftSmall()?'Tưới '+leftSmall()+' chậu lan còn nhỏ, nhìn lan vươn lên nở hoa':'Hôm nay lan đã được tưới đủ',go:()=>tapCan()},
      {icon:'💐',t:'Cắm bình lan',s:'Chọn một cành lan, cắm vào bình, cất vào Túi An Yên',go:()=>tapShears()},
      {icon:'🎨',t:'Tìm năm sắc',s:'Chạm năm màu bạn thấy quanh nhà kính',go:()=>tapPalette()},
      {icon:'🌈',t:'Một màu hôm nay',s:'Chọn một màu hợp lòng mình, ngồi cùng màu ấy 1 phút',go:()=>{camTo(TBX,.95,JZ,1.6,-Math.PI/2,.4);rmHint('🌈 Chạm một bình màu trên bàn Sắc để chọn màu hôm nay')}}],
      ()=>smallHint());
    if(!chooser)setTimeout(smallHint,2600);
    render();rmPanel.onclick=e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-vc]');if(b)setCol(+b.dataset.vc)};
    st.cleanup=()=>{if(sess)clearInterval(sess.id);if(act&&act.id)clearInterval(act.id);st.tapAny=null;if(st.cleanupChoose)st.cleanupChoose()}}
  // ---------------------------------------------------------------- Nhà chính Đảo Yên (theo phối cảnh: nhà gỗ mái dốc, trần đan mây, sofa chữ L, bàn ăn 6 ghế, kệ san hô)
  function roomDaoYen(st){
    const sc=st.sc,texs=[],HW=6,HD=4,EAVE=3.3,RIDGE=5.4;
    const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}));
    const tex=(w,h,draw,rep)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');draw(c,w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}texs.push(t);return t};
    const add=(geo,m,x,y,z,ry,rx)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;if(rx)o.rotation.x=rx;sc.add(o);return o};
    const B=(w,h,d,m,x,y,z,ry)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry);
    sc.background=new THREE.Color('#a9c08e');sc.fog=new THREE.Fog('#b9c99a',14,30);
    st.hemi.color.set('#fff0d8');st.hemi.groundColor.set('#6a4a30');st.hemi.intensity=1.35;st.key.color.set('#ffd49a');st.key.intensity=1.5;st.key.position.set(5,8,6);
    // ---- vật liệu
    const plank=(base,line,rep)=>tex(256,256,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle=line;c.fillRect(0,i*32,w,2);for(let k=0;k<3;k++){c.fillStyle='rgba(255,230,190,'+(.03+Math.random()*.04)+')';c.fillRect(Math.random()*w,i*32+4+Math.random()*24,40+Math.random()*80,2)}c.fillStyle=line;c.fillRect(((i*97)%w),i*32,2,32)}},rep);
    const floorM=M('#fff',{map:plank('#a8754a','rgba(60,30,12,.45)',[3,2]),roughness:.6});
    const deckM=M('#fff',{map:plank('#9a6a42','rgba(50,25,10,.5)',[2,1])});
    const wood=M('#8a5a34'),woodD=M('#5e3c22'),woodL=M('#b98250');
    const rattanT=tex(128,128,(c,w,h)=>{c.fillStyle='#c9a46a';c.fillRect(0,0,w,h);for(let i=0;i<16;i++){c.fillStyle=i%2?'rgba(120,80,40,.35)':'rgba(255,235,190,.25)';c.fillRect(i*8,0,4,h);c.fillRect(0,i*8+2,w,3)}},[6,3]);
    const rattan=M('#fff',{map:rattanT,emissive:'#7a4a1a',emissiveIntensity:.35});
    const plaster=M('#efe6d6'),stoneT=tex(128,128,(c,w,h)=>{c.fillStyle='#e9e2d4';c.fillRect(0,0,w,h);for(let i=0;i<260;i++){c.fillStyle='rgba(150,135,110,'+Math.random()*.18+')';c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*3,1+Math.random()*2)}}),stone=M('#fff',{map:stoneT,roughness:.5});
    const cream=M('#ece3d2',{roughness:.95}),pillowA=M('#d9ccb2',{roughness:.95}),pillowB=M('#b8ab88',{roughness:.95}),black=M('#2a2622',{roughness:.5}),white=M('#f7f3ea'),leaf=M('#5f8a3a'),leafD=M('#3f6a2a');
    const glass=new THREE.MeshStandardMaterial({color:'#dfeee8',transparent:true,opacity:.12,roughness:.1,metalness:.2,depthWrite:false});
    const glow=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false});
    // ---- sàn trong nhà, hiên gỗ bao quanh, bậc đá
    add(new THREE.PlaneGeometry(HW*2,HD*2),floorM,0,0,0,0,-Math.PI/2);
    {const d=add(new THREE.PlaneGeometry(HW*2+4.4,HD*2+5),deckM,0,-.02,.5,0,-Math.PI/2);d.receiveShadow=false}
    B(3.2,.16,.7,stone,0,-.1,6.8);add(new THREE.PlaneGeometry(40,40),M('#6f8f4a'),0,-.25,0,0,-Math.PI/2);
    // lan can hành lang hai bên và phía sau
    for(const sx of [-1,1]){B(.08,.08,HD*2+4,woodD,sx*(HW+2.1),.9,.5);B(.08,.08,HD*2+4,woodD,sx*(HW+2.1),.5,.5);for(let k=0;k<=8;k++)B(.1,1,.1,woodD,sx*(HW+2.1),.5,-HD-1.5+k*(HD*2+4)/8)}
    // cây xanh nhiệt đới ngoài hiên
    {const g=new THREE.IcosahedronGeometry(1,0);for(let i=0;i<22;i++){const sx=i%2?1:-1,z=-6+(i>>1)*1.25,s=.9+Math.random()*1.1;const m=add(g,Math.random()<.5?leaf:leafD,sx*(HW+3.4+Math.random()*1.8),s*.8,z);m.scale.set(s,s*1.3,s)}
      for(let i=0;i<9;i++){const s=1+Math.random()*.9;const m=add(g,leafD,-7+i*1.75,s,-HD-3.2-Math.random());m.scale.set(s,s*1.4,s)}}
    // ---- khung gỗ, cột, mái dốc trần đan mây có đèn hắt
    for(const x of [-HW,0,HW])for(const z of [-HD,HD])if(x||z<0)B(.28,EAVE,.28,wood,x,EAVE/2,z);/* mặt trước để trống giữa: cửa kính trượt mở rộng */for(const x of [-HW,HW])B(.28,EAVE,.28,wood,x,EAVE/2,0);
    for(const z of [-HD,HD])B(HW*2+.5,.26,.3,wood,0,EAVE,z);for(const x of [-HW,HW])B(.3,.26,HD*2+.4,wood,x,EAVE,0);
    {const SL=Math.hypot(HW+1.6,RIDGE-EAVE+.5),th=Math.atan2(RIDGE-EAVE+.5,HW+1.6),Lz=HD*2+3.6;for(const sx of [-1,1]){const r=B(SL,.04,Lz,rattan,sx*(HW+1.6)/2,(EAVE-.5+RIDGE)/2,.5);r.rotation.z=-sx*th;
        for(let k=0;k<=6;k++){const b=B(SL,.16,.14,woodD,sx*(HW+1.6)/2,(EAVE-.5+RIDGE)/2-.1,-HD-1.3+k*(Lz-.2)/6);b.rotation.z=-sx*th}}
      B(.24,.3,Lz,woodD,0,RIDGE-.05,.5);/* xà nóc */for(const sx of [-1,1])B(.12,.05,HD*2+3.4,glow('#ffc070',.55),sx*(HW-.2),EAVE+.18,0);/* đèn hắt dọc mái */}
    {const s=new THREE.Shape();s.moveTo(-HW,0);s.lineTo(HW,0);s.lineTo(0,RIDGE-EAVE);s.lineTo(-HW,0);add(new THREE.ShapeGeometry(s),M('#fff',{map:plank('#a06a3c','rgba(60,30,12,.4)',[.3,1])}),0,EAVE,-HD+.02)}
    // ---- tường sau: tường trát trắng, giữa là mảng đá, kệ gỗ hai bên trưng san hô và vỏ sò, vách nan gỗ
    B(HW*2,EAVE,.14,plaster,0,EAVE/2,-HD-.05);B(3,2.3,.06,stone,0,1.45,-HD+.06);B(3.1,.06,.12,glow('#ffd590',.6),0,2.62,-HD+.1);
    const coralG=new THREE.IcosahedronGeometry(.09,0),shellG=new THREE.SphereGeometry(.08,8,6,0,Math.PI*2,0,Math.PI/2);
    for(const sx of [-1,1]){const cx=sx*2.65;B(1.7,2.62,.04,woodL,cx,1.31,-HD+.06);for(const ex of [-.83,.83])B(.06,2.62,.42,woodL,cx+ex,1.31,-HD+.25);B(1.7,.06,.42,woodL,cx,2.62,-HD+.25);for(let r=0;r<6;r++){const y=.08+r*.42;B(1.62,.04,.4,woodL,cx,y,-HD+.25);B(1.6,.025,.03,glow('#ffd28a',.45),cx,y+.39,-HD+.08)}
      for(let k=0;k<7;k++){B(.05,2.6,.08,woodD,cx+sx*(.95+k*.07),1.3,-HD+.3);B(.03,2.6,.08,woodD,sx*(1.53+k*.04),1.3,-HD+.3)}}
    // ---- hai kệ bày đồ trong Túi An Yên: mỗi kệ 18 ô (6 tầng × 3), kệ trái ô 1–18, kệ phải ô 19–36; ô trống để trống
    {const L=(window.anyenBagList?window.anyenBagList():[]).slice(0,36),fit=(g,W,H)=>{const b=new THREE.Box3().setFromObject(g),sz=b.getSize(new THREE.Vector3()),k=Math.min(W/Math.max(sz.x,sz.z,.01),H/Math.max(sz.y,.01));g.scale.multiplyScalar(k);const b2=new THREE.Box3().setFromObject(g);g.position.y-=b2.min.y;const c=b2.getCenter(new THREE.Vector3());g.position.x-=c.x;g.position.z-=c.z;const o=new THREE.Group();o.add(g);return o};
      const mk=e=>{const g=new THREE.Group(),P=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);g.add(o);return o},d=e.data||{};
        if(e.made==='shell'&&window.__shellMesh){const m=window.__shellMesh(d.s|0,d.t|0);m.rotation.y=Math.PI;/* mặt trước vỏ hướng ra phòng */g.add(m)}
        else if(e.made==='shelltray'&&window.__binMesh){const b=window.__binMesh(Math.max(0,Math.min(2,d.tray|0)));g.add(b);const sh=Array.isArray(d.shells)?d.shells.slice(0,6):[];sh.forEach(([s2,t2],k)=>{if(!window.__shellMesh)return;const m=window.__shellMesh(s2|0,t2|0);m.scale.multiplyScalar(.9);const a=k/Math.max(1,sh.length)*Math.PI*2;m.position.set(Math.cos(a)*.12,.12,Math.sin(a)*.12);b.add(m)})}
        else if(e.made==='robe'&&typeof robeTray==='function'){g.add(robeTray(/^#[0-9a-f]{6}$/i.test(d.color||'')?d.color:'#c98a1c'))}
        else if(e.made==='flower'){P(new THREE.ConeGeometry(.1,.3,8),M('#efe4cf'),0,.15,0).rotation.x=Math.PI;for(let k=0;k<7;k++)P(new THREE.IcosahedronGeometry(.07,0),M(['#f6f1e6','#f2b8c6','#f5d36a'][k%3]),Math.cos(k)*.08,.33+(k%2)*.04,Math.sin(k)*.08)}
        else if(e.made==='pot'){const pts=[];for(let k=0;k<=8;k++){const t=k/8;pts.push(new THREE.Vector2(.06+.1*Math.sin(t*Math.PI*.95)+(t>.85?.02:0),t*.3))}P(new THREE.LatheGeometry(pts,14),M('#b8794a'),0,0,0)}
        else if(e.made==='orchidvase'){const ok=c=>/^#[0-9a-f]{6}$/i.test(c||''),sh=Math.max(0,Math.min(5,d.shape|0)),h=LAN_VASE_H[sh];P(lanVaseGeo(sh),M(ok(d.vase)?d.vase:'#b9a3cf',{side:THREE.DoubleSide}),0,0,0);/* 02/12: cả cành, ba cành nhiều bông */for(let j=0;j<3;j++){const a=j*2.2,hs=1-j*.15,cx=Math.sin(a)*.03,cz=Math.cos(a)*.03;P(new THREE.CylinderGeometry(.006,.006,.34*hs,5),M('#5f7a3a'),cx,h*.55+.17*hs,cz);for(let k=0;k<4-j;k++)P(new THREE.SphereGeometry(.03,8,6),M(ok(d.col)?d.col:'#f6f0f4'),cx+Math.sin(k*1.3+a)*.035,h*.55+(.16+k*.045)*hs,cz+Math.cos(k*1.3+a)*.03)}}
        else if(e.made==='windchime'){/* chuông gió tự làm ở Nhà Thanh */const ok=c=>/^#[0-9a-f]{6}$/i.test(c||''),n=Math.max(3,Math.min(7,Array.isArray(d.notes)?d.notes.length:4)),wd=M(ok(d.cord)?d.cord:'#6b4a32');P(new THREE.CylinderGeometry(.08,.08,.025,12),wd,0,.42,0);const TC=['#c98f7a','#d4b46a','#9dbf9a','#86b3b0','#8ea4c4','#a99bc4','#d3a0ab'];for(let k=0;k<n;k++){const a=k*Math.PI*2/n,l=.14+k*.035,c=Array.isArray(d.notes)&&TC[d.notes[k]];P(new THREE.CylinderGeometry(.011,.011,l,6),M(c||'#d2c49a',{metalness:c?.35:.6,roughness:c?.4:.3}),Math.cos(a)*.055,.4-l/2,Math.sin(a)*.055)}P(new THREE.BoxGeometry(.05,.08,.008),M('#f3ead6'),0,.12,0)}
        else if(e.made==='shampoo'){g.add(shampooBottle(d.col))}
        else if(e.made==='teabag'){/* 04/12: túi trà ướp hoa làm ở Nhà Vị */g.add(viTeaBag(d.tea,d.flower))}
        else if(e.made==='soap'){/* 04/12: bánh xà phòng làm ở Nhà Hương, hoa ba cánh màu tinh dầu */const ok=c=>/^#[0-9a-f]{6}$/i.test(c||'');P(new THREE.BoxGeometry(.2,.06,.14),M(ok(d.col)?d.col:'#f4efe2'),0,.03,0);const pc=(Array.isArray(d.petals)?d.petals.filter(ok).slice(0,3):[]);if(!pc.length)pc.push('#e07a92');for(let i=0;i<3;i++){const a=i*Math.PI*2/3+Math.PI/2,p=P(new THREE.SphereGeometry(.03,10,6),M(pc[i%pc.length]),Math.cos(a)*.035,.064,-Math.sin(a)*.035);p.scale.set(1.5,.32,.85);p.rotation.y=a}P(new THREE.SphereGeometry(.013,8,6),M('#f3d27a'),0,.07,0)}
        else if(e.made==='aroma'){P(new THREE.CylinderGeometry(.09,.09,.2,12),M('#d9efe6',{transparent:true,opacity:.75}),0,.1,0);P(new THREE.CylinderGeometry(.06,.06,.05,10),woodD,0,.22,0)}
        else{const id=e.id;
          if(id==='chuong')P(new THREE.SphereGeometry(.14,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),M('#b08a3e',{metalness:.6,roughness:.35,side:THREE.DoubleSide}),0,.14,0);
          else if(id==='sen'){for(let k=0;k<8;k++){const p=P(new THREE.ConeGeometry(.05,.16,5),M('#f2a7bf'),Math.cos(k*.8)*.06,.08,Math.sin(k*.8)*.06);p.rotation.set(Math.sin(k*.8)*.5,0,-Math.cos(k*.8)*.5)}P(new THREE.CylinderGeometry(.04,.05,.04,10),M('#e8c24a'),0,.1,0)}
          else if(id==='nen'){P(new THREE.CylinderGeometry(.06,.06,.18,12),M('#f3ead6'),0,.09,0);P(new THREE.SphereGeometry(.03,8,6),M('#ffcf70',{emissive:'#ffa030',emissiveIntensity:1.2}),0,.21,0)}
          else if(id==='nhang'){P(new THREE.CylinderGeometry(.08,.07,.06,12),M('#8a6a48'),0,.03,0);for(let k=-1;k<=1;k++)P(new THREE.CylinderGeometry(.006,.006,.3,5),M('#a0522d'),k*.025,.2,0)}
          else if(id==='hat'){const t=P(new THREE.TorusGeometry(.1,.022,6,18),M('#7a4a28'),0,.03,0);t.rotation.x=Math.PI/2}
          else if(id==='tra'){P(new THREE.SphereGeometry(.09,12,10),M('#5c4a3a'),-.05,.08,0);P(new THREE.CylinderGeometry(.04,.035,.06,10),M('#efe6d4'),.1,.03,0)}
          else if(id==='so'){P(new THREE.BoxGeometry(.2,.05,.26),M('#7d5a3c'),0,.025,0)}
          else if(id==='cay'){P(new THREE.CylinderGeometry(.07,.06,.1,10),M('#b8794a'),0,.05,0);P(new THREE.IcosahedronGeometry(.07,0),leaf,0,.16,0)}
          else{const r=P(new THREE.SphereGeometry(.1,10,8),M('#9a978c'),0,.06,0);r.scale.y=.6}}
        return g};
      L.forEach((e,i)=>{let o;try{o=fit(mk(e),.36,.3)}catch(er){return}const sx=i<18?-1:1,k=i%18,r=Math.floor(k/3),c=k%3;o.position.set(sx*2.65-.5+c*.5,.1+(5-r)*.42,-HD+.27);sc.add(o);rTap(st,o,()=>rmHint('🎒 '+(e.name||'Vật phẩm Túi An Yên')+' · ô '+(i+1)+'/36'))})}
    B(2.2,.12,.5,stone,0,.82,-HD+.4);B(.2,.8,.4,stone,-.9,.4,-HD+.4);B(.2,.8,.4,stone,.9,.4,-HD+.4);
    {/* vỏ sò điệp lớn */const g=new THREE.Group();for(let k=0;k<9;k++){const a=-1.2+k*.3,f=add(new THREE.ConeGeometry(.09,.62,6),M(k%2?'#f6ecdd':'#ead8c0'),0,0,0);sc.remove(f);f.position.set(Math.sin(a)*.3,Math.cos(a)*.3,0);f.rotation.z=-a;g.add(f)}g.position.set(0,.95,-HD+.45);g.scale.set(1.15,1,1);sc.add(g)}
    for(const sx of [-1,1]){const p=add(new THREE.IcosahedronGeometry(.14,0),leaf,sx*.75,1.0,-HD+.42);p.scale.y=.8}
    // ---- hai bên hông: vách kính khung đen, rèm trắng
    for(const sx of [-1,1]){add(new THREE.PlaneGeometry(HD*2,EAVE),glass,sx*HW,EAVE/2,0,sx*Math.PI/2);for(let k=0;k<=4;k++)B(.06,EAVE,.06,black,sx*HW,EAVE/2,-HD+k*HD/2);
      for(const z of [-HD+.6,HD-.7]){const c=B(.08,EAVE-.3,1.1,M('#f6f1e6',{transparent:true,opacity:.88}),sx*(HW-.15),EAVE/2-.1,z);c.scale.x=1}}
    // ---- mặt trước: cửa kính trượt khung đen, hiên gỗ có 2 chậu cây tròn và 2 đèn trụ
    add(new THREE.PlaneGeometry(HW*2,EAVE),glass,0,EAVE/2,HD);for(const x of [-HW,-4,-2,2,4,HW])B(.06,EAVE-.1,.06,black,x,EAVE/2,HD);B(HW*2,.06,.06,black,0,EAVE-.1,HD);B(HW*2,.05,.08,black,0,.03,HD);
    for(const sx of [-1,1]){const x=sx*2.1;add(new THREE.CylinderGeometry(.38,.3,.75,10),M('#ece6da'),x,.37,HD+1.2);const b=add(new THREE.IcosahedronGeometry(.55,1),leaf,x,1.15,HD+1.2);b.scale.y=.9;
      const lx=sx*4.6;B(.06,1.1,.06,black,lx,.55,HD+1.9);B(.3,.36,.3,black,lx,1.25,HD+1.9);B(.24,.3,.24,glow('#ffe4a8',.9),lx,1.25,HD+1.9)}
    // ---- phòng khách: thảm cói lớn, sofa chữ L màu kem nhiều gối, bàn đá trắng có bình hoa trắng, đôn mây
    const rugT=tex(128,128,(c,w,h)=>{c.fillStyle='#c9ab7c';c.fillRect(0,0,w,h);for(let i=0;i<64;i++){c.fillStyle=i%2?'rgba(110,80,40,.2)':'rgba(255,240,200,.15)';c.fillRect(i*2,0,1,h);c.fillRect(0,i*2,w,1)}},[4,3]);
    add(new THREE.PlaneGeometry(4.8,3.9),M('#fff',{map:rugT,roughness:1}),-1.3,.012,.5,0,-Math.PI/2);
    const SF={x0:-3.6,x1:.3,zb:-1.25,z1:2.5};/* sofa: lưng dọc theo z=zb (x0..x1), cánh trái dọc x=x0 (zb..z1) */
    B(SF.x1-SF.x0,.12,.95,woodL,(SF.x0+SF.x1)/2,.08,SF.zb);B(SF.x1-SF.x0,.2,.9,cream,(SF.x0+SF.x1)/2,.24,SF.zb+.02);B(SF.x1-SF.x0,.55,.22,cream,(SF.x0+SF.x1)/2,.62,SF.zb-.36);
    B(.95,.12,SF.z1-SF.zb-.5,woodL,SF.x0,.08,(SF.zb+SF.z1)/2+.25);B(.9,.2,SF.z1-SF.zb-.5,cream,SF.x0+.02,.24,(SF.zb+SF.z1)/2+.25);B(.22,.55,SF.z1-SF.zb+.4,cream,SF.x0-.36,.62,(SF.zb+SF.z1)/2-.2);
    B(.25,.42,.9,cream,SF.x1+.12,.42,SF.zb);B(.9,.42,.25,cream,SF.x0,.42,SF.z1+.12);
    /* 3.40: đệm và gối mềm: khối bo tròn, mép mỏng giữa phồng; đệm ngồi nằm phẳng trên khung, gối tựa nghiêng ngả vào lưng ghế */
    const softGeo=(w,h,d,puff)=>{const g=new THREE.SphereGeometry(1,18,12),P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.42);x=f(x);y=f(y);z=f(z);const e=1-puff*(x*x+y*y)*.5;P.setXYZ(i,x*w/2,y*h/2,z*d/2*e)}g.computeVertexNormals();return g};
    {const cush=softGeo(.78,.8,.16,.6);for(const x of [-3.0,-2.2,-1.4,-.6]){const c=add(cush,cream,x,.42,SF.zb+.1);c.rotation.x=-Math.PI/2}
      for(const z of [-.2,.6,1.4,2.1]){const c=add(cush,cream,SF.x0+.07,.42,z);c.rotation.x=-Math.PI/2;c.rotation.z=Math.PI/2}
      const pg=softGeo(.48,.44,.2,.9);const P=[[-3.1,0],[-2.45,1],[-1.75,0],[-1.0,1],[-.3,0]];for(const [x,k] of P){const p=add(pg,k?pillowB:pillowA,x,.7,SF.zb-.17);p.rotation.set(-.42,0,(k?.05:-.04))}
      for(const [z,k] of [[-.55,1],[.25,0],[1.05,1],[1.8,0]]){const p=add(pg,k?pillowB:pillowA,SF.x0-.17,.7,z);p.rotation.order='YXZ';p.rotation.set(-.42,Math.PI/2,(k?.05:-.04))}}
    B(1.3,.4,1,stone,-1.4,.2,.75);{const v=add(new THREE.CylinderGeometry(.08,.1,.22,10),glass,-1.4,.51,.75);v.material=M('#dfece4',{transparent:true,opacity:.6});for(let k=0;k<9;k++){const f=add(new THREE.IcosahedronGeometry(.075,0),white,-1.4+Math.cos(k*.7)*.12*(k%3?1:.3),.7+(k%3)*.05,.75+Math.sin(k*.7)*.12*(k%3?1:.3))}
      B(.18,.03,.18,woodD,-1.75,.415,1.0);B(.2,.05,.14,woodD,-1.05,.42,.95);add(new THREE.CylinderGeometry(.04,.04,.06,8),M('#fff2d2',{emissive:'#ffcf80',emissiveIntensity:.6}),-1.05,.47,.95)}
    {const p=add(new THREE.SphereGeometry(.34,14,10),M('#fff',{map:rattanT}),.2,.24,2.05);p.scale.y=.7}
    // ba đèn mây tròn treo
    const pend=[[-1.9,2.55,-.55],[-1.2,2.35,-.05],[-.6,2.6,-.7]];for(const [x,y,z] of pend){B(.01,EAVE+1.2-y,.01,black,x,(y+EAVE+1.2)/2,z);const s=add(new THREE.SphereGeometry(.3,12,10),M('#fff',{map:rattanT,emissive:'#ffb860',emissiveIntensity:.9,transparent:true,opacity:.93}),x,y,z);s.scale.y=1.05;add(new THREE.SphereGeometry(.1,8,6),glow('#fff0c0',.9),x,y-.02,z)}
    {const L=new THREE.PointLight('#ffc77a',7,11,1.5);L.position.set(-1.2,2.2,-.3);sc.add(L);const L2=new THREE.PointLight('#ffd39a',4,9,1.6);L2.position.set(3.3,2.4,.2);sc.add(L2)}
    // ---- bàn ăn gỗ dài 6 ghế đệm, bình hoa thiên điểu
    const DT={x:3.3,z:.25};B(1.05,.08,2.7,wood,DT.x,.76,DT.z);for(const sx of [-1,1])for(const sz of [-1,1])B(.08,.72,.08,woodD,DT.x+sx*.42,.36,DT.z+sz*1.2);B(.36,.005,2.4,M('#efe7d6'),DT.x,.805,DT.z);
    const chairs=[];for(const sx of [-1,1])for(const dz of [-.85,0,.85]){const x=DT.x+sx*.88,z=DT.z+dz;B(.5,.42,.46,woodL,x,.21,z);B(.48,.08,.44,cream,x,.46,z);chairs.push([x,z,sx])}
    {add(new THREE.CylinderGeometry(.07,.09,.3,10),M('#dfece4',{transparent:true,opacity:.6}),DT.x,.95,DT.z);const bird=M('#f08a2a',{emissive:'#a04010',emissiveIntensity:.25});for(let k=0;k<5;k++){const a=k*1.25;const st2=B(.02,.45+k%2*.15,.02,leafD,DT.x+Math.cos(a)*.05,1.2+k%2*.07,DT.z+Math.sin(a)*.05);st2.rotation.z=Math.cos(a)*.25;st2.rotation.x=Math.sin(a)*.25;const f=add(new THREE.ConeGeometry(.04,.22,4),bird,DT.x+Math.cos(a)*.17,1.45+k%2*.12,DT.z+Math.sin(a)*.17);f.rotation.z=Math.PI/2.4*Math.sign(Math.cos(a)||1)}
      B(.22,.04,.22,woodD,DT.x,.82,DT.z-.85);B(.22,.04,.22,woodD,DT.x,.82,DT.z+.85);add(new THREE.SphereGeometry(.05,8,6),white,DT.x,.87,DT.z+.85)}
    // góc phòng: bàn console nhỏ có chậu cây (trái), chậu monstera (phải)
    B(.45,.8,1.1,stone,-HW+.45,.4,-2.6);add(new THREE.IcosahedronGeometry(.2,0),leaf,-HW+.45,1.0,-2.6);
    add(new THREE.CylinderGeometry(.28,.22,.45,10),white,HW-.6,.22,-HD+.65);for(let k=0;k<7;k++){const a=k*.9,l=add(new THREE.CircleGeometry(.32,7),leafD,HW-.6+Math.cos(a)*.3,.75+k*.08,-HD+.65+Math.sin(a)*.3);l.rotation.set(-1+Math.random()*.6,a,0);l.material.side=THREE.DoubleSide}
    // ---- đi lại tránh đồ vật, chỗ ngồi trên sofa và ghế ăn
    st.blocks=[[SF.x0-.6,SF.zb-.6,SF.x1+.3,SF.zb+.5],[SF.x0-.6,SF.zb-.6,SF.x0+.5,SF.z1+.3],[-2.1,.25,-.75,1.25],[-.15,1.7,.55,2.4],[DT.x-1.2,DT.z-1.6,DT.x+1.2,DT.z+1.6],[-HW,-2.6-.6,-HW+.75,-2.6+.6],[HW-1,-HD,HW,-HD+1.1],[-1.2,-HD,1.2,-HD+.75],[-HW,-HD,-1.8,-HD+.65],[1.8,-HD,HW,-HD+.65]];
    const seatHit=new THREE.BoxGeometry(.6,.6,.6),seatM=new THREE.MeshBasicMaterial({visible:false});
    const SEATS=[];const seat=(x,z,a,y,ax,az,lab)=>{const k=SEATS.length;SEATS.push({x,z,a,y,ax,az});const h=add(seatHit,seatM,x,y,z);rTap(st,h,()=>{if(seatsH.tap(k))rmHint('🛋 '+lab)})};/* 27/11: chỗ 0–7 sofa, 8–13 ghế bàn ăn */
    for(const x of [-3.0,-2.2,-1.4,-.6])seat(x,SF.zb+.12,0,.5,x,SF.zb+1.05,'Ngồi nghỉ trên sofa · bấm Đứng lên hoặc đi để rời ghế');
    for(const z of [-.2,.6,1.4,2.1])seat(SF.x0+.12,z,Math.PI/2,.5,SF.x0+1.05,z,'Ngồi nghỉ trên sofa · bấm Đứng lên hoặc đi để rời ghế');
    for(const [x,z,sx] of chairs)seat(x,z,-sx*Math.PI/2,.46,x+sx*.75,z,'Ngồi bên bàn ăn gỗ · ngắm bình hoa thiên điểu');
    rmHint('🏡 Nhà chính Đảo Yên · chạm sàn để đi, chạm sofa hoặc ghế để ngồi · 🚪 Ra cửa để ra hiên');
    // 27/11: buổi hẹn Đảo Yên (Chủ nhà + tối đa 5 bạn, kênh tu_dao_me): thấy nhau đi lại, đứng ngồi tự do, trò chuyện qua khung chat;
    // Chủ nhà pha trà trên bàn ăn và mời trà như Healer ở Nhà Vị (chén trước mỗi ghế bàn ăn; người ngồi sofa nâng chén thì nhận lời nhắn, không có chén).
    const potM=M('#6a4a34'),pot=new THREE.Group();pot.position.set(DT.x,.8,DT.z-.45);sc.add(pot);{const b=new THREE.Mesh(new THREE.SphereGeometry(.11,14,10),potM);b.scale.y=.8;b.position.y=.08;pot.add(b);const l=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.04,8),potM);l.position.y=.16;pot.add(l);const sp=new THREE.Mesh(new THREE.CylinderGeometry(.014,.024,.13,6),potM);sp.position.set(.12,.1,0);sp.rotation.z=-1;pot.add(sp)}
    const cupM=M('#f6f3ec'),teaM=new THREE.MeshStandardMaterial({color:'#a87a2a',roughness:.2}),cups=chairs.map(([x,z,sx])=>{const g=new THREE.Group();g.position.set(DT.x+sx*.3,.8,z);sc.add(g);const c=new THREE.Mesh(new THREE.CylinderGeometry(.045,.035,.06,10),cupM);c.position.y=.03;g.add(c);const te=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.008,10),teaM);te.position.y=.058;te.visible=false;g.add(te);return {g,t:te,lift:0}});
    const cupOf=k=>cups[k-8];let boiling=false,pour=0;const steamP=[];{const m=new THREE.MeshBasicMaterial({color:'#efe9dc',transparent:true,opacity:.2,depthWrite:false});for(let k=0;k<6;k++){const s2=add(new THREE.SphereGeometry(.035,6,4),m.clone(),DT.x,1,DT.z-.45);s2.userData.k=k;s2.visible=false;steamP.push(s2)}}
    st.tick.push(t=>{for(const s2 of steamP){const u=(t*.4+s2.userData.k/6)%1;s2.visible=boiling;s2.position.set(DT.x+Math.sin(t+s2.userData.k)*.03*u,1+u*.45,DT.z-.45);s2.scale.setScalar(1+u*2);s2.material.opacity=.2*(1-u)}
      if(pour>0){pour=Math.max(0,pour-.01);pot.rotation.z=-Math.sin(Math.min(1,pour*2)*Math.PI/2)*.6}const now=performance.now();for(const c of cups){const u=c.lift?(now-c.lift)/2200:1;c.g.position.y=.8+(u<1?Math.sin(u*Math.PI)*.22:0)}});
    const TH={el:null,guestWait:true,soloHidden:true,watchText:'mọi người cùng xem',leadHint:'🏝 Bạn là Chủ nhà · pha trà, mời trà, mỗi bước mọi người cùng thấy',guestHint:w=>'🏝 Đã tới nhà của '+w+' trên Đảo Yên · tự nhiên đi lại, ngồi nghỉ và trò chuyện',
      anim(i){if(i===0){boiling=true;strike(523,2,.03,[[1,1]]);setTimeout(()=>{boiling=false},2600)}else if(i===1||i===3||i===4)pour=1;else strike(700,1,.015,[[1,1]])},
      fill(list){(list||[]).map(cupOf).filter(Boolean).forEach((c,i)=>setTimeout(()=>{if(!st.run)return;c.t.visible=true;strike(880,1.2,.02,[[1,1]])},300+i*350))},
      jump(s2,list){if(s2>=5)for(const k of list){const c=cupOf(k);if(c)c.t.visible=true}},
      reset(){boiling=false;for(const c of cups){c.t.visible=false;c.lift=0}},
      lift(k){const c=cupOf(k);if(c&&c.t.visible){c.lift=performance.now();strike(660,1.4,.015,[[1,1],[2,.2]])}}};
    let tea=null;const sh=roomShare('tu_dao_me',{change:(S,was)=>{seatsH.refresh();tea.onChange(was)},people:(S,grew)=>{seatsH.onPeople(grew);tea.onPeople(grew)},msg:(m,name)=>{if(!seatsH.onMsg(m))tea.onMsg(m,name)}});
    const seatsH=roomSeats(st,sh,SEATS,{walkers:true,hint:rmHint});rmPanel.innerHTML='<div id="teaBox"></div>';TH.el=rmPanel.querySelector('#teaBox');tea=roomTea(sh,seatsH,TH);tea.render();
    /* 28/11: chạm ấm trà để pha từng bước, chạm chén để nâng chén */{const q=pot.position;rHit(st,q.x,q.y+.1,q.z,.4,.4,.4,()=>tea.tap('pot'))}{const CUPS=cups;for(const c of CUPS){const q=c.g.position;rHit(st,q.x,q.y+.08,q.z,.24,.24,.24,()=>tea.tap('cup'))}}
    rmPanel.onclick=e=>{const q=e.target.closest('[data-qt]');if(q)tea.click(q.dataset.qt)};
    {const sitIn=(a,b,t)=>()=>{const O=seatsH.occ();for(let k=a;k<b;k++)if(!O[k]&&seatsH.tap(k)){rmHint(t);return}rmHint('Chỗ ngồi đã kín')};st.acts={items:[{icon:'🛋',t:'Ngồi nghỉ trên sofa',s:'Nhìn ra hiên và biển',go:sitIn(0,8,'🛋 Ngồi nghỉ trên sofa · bấm Đứng lên hoặc đi để rời ghế')},{icon:'🪑',t:'Ngồi bên bàn ăn gỗ',s:'Ngắm bình hoa thiên điểu',go:sitIn(8,SEATS.length,'🪑 Ngồi bên bàn ăn gỗ · ngắm bình hoa thiên điểu')},{icon:'🫖',t:'Pha trà, mời trà',s:'Trong buổi hẹn, Chủ nhà chạm ấm trên bàn ăn để pha, khách chạm chén để nâng chén',go:()=>tea.tap('pot')},{icon:'🎒',t:'Ngắm kệ đồ',s:'Những món trong Túi An Yên của bạn bày trên kệ'}]}}
    st.cleanup=()=>{for(const t of texs)t.dispose();sh.off();seatsH.dispose()}}
  // Nhà Thiền trên Đảo Yên (bên trong): sàn gỗ, vách giấy dó khung gỗ, bàn thờ Phật ngồi thiền, 6 bồ đoàn, chuông lớn; Thỉnh chuông và Nghi thức chỉ có ở đây.
  function roomDaoThien(st){
    const sc=st.sc,texs=[],HW=4,HD=3.6,H=3.4,lights=[];
    const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}));
    const add=(geo,m,x,y,z,ry)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;sc.add(o);return o};
    const B=(w,h,d,m,x,y,z,ry)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry);
    const C=(rt,rb,h,m,x,y,z,n=16)=>add(new THREE.CylinderGeometry(rt,rb,h,n),m,x,y,z);
    const tex=(w,h,draw,rep)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');draw(c,w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}texs.push(t);return t};
    sc.background=new THREE.Color('#2a2018');sc.fog=null;
    st.hemi.color.set('#ffe8c8');st.hemi.groundColor.set('#5a3a22');st.hemi.intensity=1.1;st.key.color.set('#ffd49a');st.key.intensity=.9;st.key.position.set(3,7,5);
    const floorT=tex(256,256,(c,w,h)=>{c.fillStyle='#9a6a42';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle='rgba(50,25,10,.45)';c.fillRect(0,i*32,w,2);c.fillRect((i*97)%w,i*32,2,32);for(let k=0;k<3;k++){c.fillStyle='rgba(255,230,190,'+(.03+Math.random()*.04)+')';c.fillRect(Math.random()*w,i*32+4+Math.random()*24,40+Math.random()*80,2)}}},[3,3]);
    const wood=M('#7a5034'),woodD=M('#4a3020'),gold=M('#d8b25a',{metalness:.55,roughness:.35,emissive:'#5a3a08',emissiveIntensity:.25}),paper=M('#f3ead6',{roughness:.95,emissive:'#ffdca6',emissiveIntensity:.22}),red=M('#7a2f2a',{roughness:.95}),mat2=M('#b9a77a',{roughness:.95});
    // sàn, trần, vách
    B(HW*2,.1,HD*2,M('#fff',{map:floorT,roughness:.6}),0,-.05,0);B(HW*2,.1,HD*2,wood,0,H+.05,0);
    for(let x=-HW+.6;x<HW;x+=1.2)B(.12,.16,HD*2,woodD,x,H-.08,0);
    const shoji=(len,place)=>{const g=new THREE.Group();const p=new THREE.Mesh(new THREE.BoxGeometry(len,H,.05),paper);p.position.y=H/2;g.add(p);for(let x=-len/2;x<=len/2+.01;x+=.6){const b=new THREE.Mesh(new THREE.BoxGeometry(.05,H,.08),woodD);b.position.set(x,H/2,.02);g.add(b)}for(let y=.4;y<H;y+=.5){const b=new THREE.Mesh(new THREE.BoxGeometry(len,.04,.07),woodD);b.position.set(0,y,.02);g.add(b)}place(g);sc.add(g);return g};
    shoji(HD*2,g=>{g.position.set(-HW,0,0);g.rotation.y=Math.PI/2});shoji(HD*2,g=>{g.position.set(HW,0,0);g.rotation.y=-Math.PI/2});
    for(const s of [-1,1])shoji(HW-.9,g=>{g.position.set(s*(HW+.9)/2,0,HD);g.rotation.y=Math.PI});/* mặt tiền hai bên cửa lùa */
    for(const s of [-1,1]){const d=B(.88,H-.3,.05,paper,s*1.35,(H-.3)/2,HD-.06);for(const k of [-.33,0,.33])B(.04,H-.3,.07,woodD,s*1.35+k*.88,(H-.3)/2,HD-.04)}/* cửa lùa mở sang hai bên */
    B(1.8,.14,.12,woodD,0,H-.25,HD-.05);
    B(HW*2,H,.1,M('#5e3c26'),0,H/2,-HD);/* vách gỗ sau bàn thờ */
    for(const x of [-HW,HW])for(const z of [-HD,HD])C(.1,.12,H,wood,x*.98,H/2,z*.98,8);
    // 27/11 vẽ lại theo ảnh mẫu: bàn thờ gỗ thấp mặt gỗ sáng, bệ gỗ, đài sen gỗ sáng, tượng Phật trắng ngà dáng tối giản bo tròn
    // (không vẽ nét mặt, búi tóc nhỏ trên đỉnh, y vắt chéo vai trái, ngồi kiết già, hai tay xếp trong lòng); ô tròn sáng dịu phía sau có dáng núi mờ.
    const AZ=-HD+.75,woodS=M('#c8955c',{roughness:.6});B(2.6,.46,1.0,woodD,0,.23,AZ);B(2.8,.06,1.15,woodS,0,.49,AZ);B(1.3,.3,.7,woodS,0,.67,AZ-.12);
    const P=(geo,m,x,y,z,par)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);(par||sc).add(o);return o};
    const bd=new THREE.Group();bd.position.set(0,.82,AZ-.12);sc.add(bd);
    {const ivory=M('#f6dca6',{roughness:.45,emissive:'#e8a850',emissiveIntensity:.22}),robe=M('#f1d49a',{roughness:.5,emissive:'#e0a048',emissiveIntensity:.18}),fold=M('#e2bf80',{roughness:.55,emissive:'#d89840',emissiveIntensity:.15})/* 27/11: vàng kem ấm như ảnh mẫu */,lotusM=M('#e9c68e',{roughness:.5,emissive:'#6a4818',emissiveIntensity:.15});
      // đài sen: đế tròn + hai vòng cánh sen
      P(new THREE.CylinderGeometry(.42,.46,.1,24),lotusM,0,.05,0,bd);
      for(const [n,r,y,s,o] of [[12,.42,.17,.18,0],[12,.32,.24,.16,.5]])for(let i=0;i<n;i++){const a=(i+o)/n*Math.PI*2,pt=P(new THREE.SphereGeometry(s,10,8),lotusM,Math.cos(a)*r,y,Math.sin(a)*r,bd);pt.rotation.order='YXZ';pt.rotation.y=Math.PI/2-a;pt.rotation.x=-.45;pt.scale.set(.62,1,.3)}/* cánh sen nhọn, ngả ra ngoài */
      const sg=new THREE.Group();sg.position.y=.3;sg.scale.setScalar(1.25);bd.add(sg);
      // chân xếp kiết già: khối bầu dục rộng, hai bàn chân ngửa
      P(new THREE.SphereGeometry(.5,24,14),robe,0,.12,.04,sg).scale.set(.95,.3,.62);
      for(const s of [-1,1])P(new THREE.SphereGeometry(.07,10,8),ivory,s*.2,.22,.24,sg).scale.set(1.2,.5,.8);
      // thân áo: tiện tròn thon dần lên vai
      const body=P(new THREE.LatheGeometry([[0,0],[.3,0],[.33,.12],[.3,.32],[.27,.46],[.22,.56],[.1,.62],[0,.63]].map(([x,y])=>new THREE.Vector2(x,y)),24),robe,0,.16,-.02,sg);body.scale.z=.72;
      // y vắt chéo: dải áo từ vai trái xuống hông phải, mép áo quanh cổ
      const limb=(a,b2,r,m)=>{const A=new THREE.Vector3(...a),Bv=new THREE.Vector3(...b2),d=Bv.clone().sub(A),o=P(new THREE.CapsuleGeometry(r,d.length(),4,10),m,0,0,0,sg);o.position.copy(A).add(Bv).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
      limb([.17,.66,.15],[-.2,.32,.22],.016,fold);/* nếp y vắt chéo từ vai trái xuống hông phải */
      P(new THREE.TorusGeometry(.12,.025,8,20),robe,0,.76,0,sg).rotation.x=Math.PI/2;
      // hai tay xếp trong lòng
      P(new THREE.SphereGeometry(.16,14,10),ivory,0,.26,.2,sg).scale.set(1.15,.42,.7);
      for(const s of [-1,1]){limb([s*.25,.62,0],[s*.31,.36,.08],.075,robe);limb([s*.31,.36,.08],[s*.1,.27,.2],.065,robe)}/* tay buông theo thân, xếp trong lòng */
      // đầu tròn không nét mặt, búi tóc nhỏ
      P(new THREE.CylinderGeometry(.07,.08,.08,12),ivory,0,.82,0,sg);P(new THREE.SphereGeometry(.17,20,14),ivory,0,1.0,0,sg).scale.set(.95,1.1,.95);
      P(new THREE.SphereGeometry(.07,12,10),ivory,0,1.2,-.01,sg);P(new THREE.SphereGeometry(.035,8,6),ivory,0,1.27,-.01,sg)}
    {/* ô tròn sáng dịu sau tượng: viền gỗ, nền sáng ấm, hai lớp núi mờ */const mw=new THREE.Group();mw.position.set(0,1.95,-HD+.07);sc.add(mw);
      P(new THREE.TorusGeometry(1.18,.08,10,48),M('#8a5a34',{roughness:.6}),0,0,0,mw);
      P(new THREE.CircleGeometry(1.32,48),new THREE.MeshBasicMaterial({color:'#a8693a',transparent:true,opacity:.35,depthWrite:false}),0,0,-.005,mw);
      P(new THREE.CircleGeometry(1.15,48),M('#f3d6a2',{emissive:'#ffcf8a',emissiveIntensity:.5,roughness:.9}),0,0,.01,mw);
      for(const [x,s2,c,y0] of [[-.5,.7,'#d9bd94',-.25],[.55,.55,'#cfb289',-.3],[0,.42,'#c4a67c',-.45]]){const m=P(new THREE.ConeGeometry(s2,s2*.75,3),M(c,{emissive:'#ffcf8a',emissiveIntensity:.25,roughness:.95}),x,y0,.02+(.45-s2)*.02,mw);m.scale.z=.03;m.scale.y=.65}}
    const glow=new THREE.PointLight('#ffcf8a',1.1,5,1.6);glow.position.set(0,2.0,AZ+.9);sc.add(glow);
    // bốn cây nến trắng (hai cây mỗi bên, dâng đèn thì thắp; chỉ hai cây ngoài có ánh sáng để nhẹ máy), bát hương, hai bình hoa
    const flames=[];for(const s of [-1,1])for(const [x,hh,lit] of [[.82,.26,false],[1.08,.36,true]]){C(.06,.06,hh,M('#f7f3ea'),s*x,.52+hh/2,AZ+.28,12);const f=P(new THREE.SphereGeometry(.04,8,6),M('#ffd27a',{emissive:'#ffb040',emissiveIntensity:2}),s*x,.56+hh,AZ+.28);f.scale.y=1.6;f.visible=false;let l={intensity:0};if(lit){l=new THREE.PointLight('#ffb050',0,3.5,1.8);l.position.set(s*x,.62+hh,AZ+.35);sc.add(l)}flames.push([f,l])}
    C(.17,.13,.16,M('#6b5a48',{metalness:.3}),0,.6,AZ+.42,14);
    const sticks=new THREE.Group();sticks.position.set(0,.66,AZ+.42);sticks.visible=false;sc.add(sticks);for(const k of [-1,0,1]){const s=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.42,4),M('#8a3a2a'));s.position.set(k*.04,.21,0);s.rotation.z=k*.08;sticks.add(s);const tip=new THREE.Mesh(new THREE.SphereGeometry(.014,6,4),M('#ff7030',{emissive:'#ff5010',emissiveIntensity:2}));tip.position.set(k*.04+k*.017,.42,0);sticks.add(tip)}
    const smoke=[];for(let i=0;i<14;i++){const p=P(new THREE.SphereGeometry(.05,6,4),new THREE.MeshBasicMaterial({color:'#e8e2d8',transparent:true,opacity:0,depthWrite:false}),0,1,AZ+.42);p.userData.o=i/14;smoke.push(p)}
    const vases=[];for(const s of [-1,1]){C(.08,.1,.28,M('#e8e0cc'),s*1.2,.66,AZ-.32,12);const fl=new THREE.Group();fl.position.set(s*1.2,.8,AZ-.32);fl.visible=false;sc.add(fl);for(let k=0;k<7;k++){const a=k/7*6.28,st2=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.3,4),M('#4f7a3a'));st2.position.set(Math.cos(a)*.05,.12,Math.sin(a)*.05);st2.rotation.set(Math.sin(a)*.25,0,Math.cos(a)*.25);fl.add(st2);const b=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),M(k%2?'#f3d7e0':'#fff6ea'));b.position.set(Math.cos(a)*.1,.28,Math.sin(a)*.1);fl.add(b)}vases.push(fl)}
    // sen dâng trước bàn thờ
    const lotus=new THREE.Group();lotus.position.set(0,.02,AZ+.95);lotus.visible=false;sc.add(lotus);P(new THREE.CylinderGeometry(.3,.26,.06,20),M('#6b4a32'),0,.03,0,lotus);for(let k=0;k<3;k++){const lg=new THREE.Group();lg.position.set((k-1)*.18,.08,0);lotus.add(lg);for(let i=0;i<8;i++){const pt=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),M(i%2?'#f2b8c8':'#f7d0dc'));const a=i/8*6.28;pt.position.set(Math.cos(a)*.05,.05,Math.sin(a)*.05);pt.scale.set(.6,1.3,.6);pt.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);lg.add(pt)}}
    // chuông lớn trên đôn đỏ bên trái bàn thờ
    const bowlM=new THREE.MeshStandardMaterial({color:'#b88d45',metalness:.65,roughness:.3});B(.7,.4,.7,woodD,-2.1,.2,AZ+.4);C(.36,.38,.12,red,-2.1,.46,AZ+.4,18);
    const bell=add(new THREE.LatheGeometry([[0,0],[.18,.02],[.3,.15],[.33,.3]].map(([a,c])=>new THREE.Vector2(a,c)),28),bowlM,-2.1,.52,AZ+.4);bell.material.side=THREE.DoubleSide;
    C(.025,.03,.36,woodD,-1.75,.56,AZ+.6,6).rotation.z=1.2;
    const ring=()=>{strike(147,8,.16,[[1,1],[2.76,.35],[5.4,.12]]);bell.userData.ring=performance.now()};rTap(st,bell,()=>{ring();rmHint('🥣 Tiếng chuông ngân · thở vào, thở ra theo tiếng chuông')});
    st.tick.push(()=>{const u=(performance.now()-(bell.userData.ring||0))/1000;bell.scale.setScalar(u<1.5?1+Math.sin(u*40)*.014*(1.5-u):1)});
    // bồ đoàn trên chiếu: 2 hàng × 3, quay về bàn thờ
    const seatHit=new THREE.BoxGeometry(.6,.6,.6),seatM=new THREE.MeshBasicMaterial({visible:false}),cush=[];
    for(const z of [-.4,1.0])for(const x of [-1.4,0,1.4]){B(.8,.03,.8,mat2,x,.015,z);C(.3,.33,.2,red,x,.13,z,18);const h=add(seatHit,seatM,x,.3,z);cush.push([x,z]);rTap(st,h,()=>{const W=st.walk;if(!W||!W.goSeat)return;W.goSeat({x,z,a:Math.PI,y:.24,ax:x,az:z+.8});rmHint('🧘 Ngồi thiền trên bồ đoàn · bấm Đứng lên hoặc đi để rời chỗ')})}
    // đèn lồng giấy treo, cây xanh góc
    for(const x of [-1.8,1.8]){const l=P(new THREE.SphereGeometry(.26,14,10),M('#f6e6c4',{emissive:'#ffcc80',emissiveIntensity:.9}),x,H-.75,.6);l.scale.y=1.25;B(.02,.5,.02,woodD,x,H-.25,.6);const pl=new THREE.PointLight('#ffd49a',.9,6,1.6);pl.position.set(x,H-.9,.6);sc.add(pl)}
    {/* 27/11: chậu bonsai trên đôn gỗ bên phải bàn thờ, đối xứng với chuông */const bx=2.1,bz=AZ+.4,tr=M('#5b3b26');B(.7,.4,.7,woodD,bx,.2,bz);C(.24,.18,.14,M('#5d7a52',{roughness:.5}),bx,.47,bz,16);
      const t1=C(.035,.05,.34,tr,bx-.03,.68,bz,7);t1.rotation.z=.35;const t2=C(.03,.035,.26,tr,bx+.04,.92,bz,7);t2.rotation.z=-.5;
      for(const [dx,dy,dz,r] of [[-.16,.88,0,.15],[.14,1.08,.02,.17],[-.02,1.2,-.04,.13],[.24,.92,.05,.11]]){const f=P(new THREE.SphereGeometry(r,10,7),M('#4f7a3a'),bx+dx,dy,bz+dz);f.scale.y=.55}}
    for(const [x,z] of [[-HW+.45,-HD+.45]]){C(.22,.18,.36,M('#3d5a48'),x,.18,z,12);for(let k=0;k<5;k++){const lf=P(new THREE.ConeGeometry(.12,.9,5),M(k%2?'#4f7a3a':'#3f6a2a'),x+Math.cos(k*1.3)*.08,.75,z+Math.sin(k*1.3)*.08);lf.rotation.set(Math.sin(k*1.3)*.3,0,Math.cos(k*1.3)*.3)}}
    // 25/11 theo ảnh mẫu Nhà Thiền: góc trà (bàn trà thấp, bonsai, bộ ấm, hai bồ đoàn), kệ gốm vách trái, hai đèn giấy đứng ở góc cửa
    const TX=3.0,TZ=.8,inkM=M('#3e2a1e',{roughness:.6});
    B(.75,.07,1.15,inkM,TX,.34,TZ);for(const a of [-1,1])for(const b of [-1,1])B(.07,.31,.07,inkM,TX+a*.3,.155,TZ+b*.5);
    B(.3,.12,.22,M('#3d4a52',{roughness:.6}),TX,.43,TZ-.3);C(.025,.035,.3,M('#5b3b26'),TX,.6,TZ-.3,6);
    for(const [dx,dy,dz,r] of [[0,.8,0,.17],[-.12,.7,.12,.12],[.1,.72,-.1,.11]]){const f=P(new THREE.SphereGeometry(r,10,7),M('#3f6a2a'),TX+dx,dy,TZ-.3+dz);f.scale.y=.6}
    {const tea=M('#e7e0d2',{roughness:.4});P(new THREE.SphereGeometry(.09,12,8),tea,TX,.46,TZ+.15).scale.y=.8;for(const z of [.38,.5])C(.04,.035,.06,tea,TX+.18,.41,TZ+z,10)}
    for(const z of [TZ-.95,TZ+.95])C(.3,.33,.18,M('#d8c49a'),TX,.09,z,18);
    {const KX=-HW+.25;for(const y of [.03,.6,1.17,1.74])B(.4,.05,1.3,woodD,KX,y,.1);for(const z of [-.55,.75])B(.4,1.8,.05,woodD,KX,.9,z);
      const cer=['#7d8f86','#c9b28c','#4f5d63','#a9744e','#e7dfcf','#6e7c5d'];let k=0;for(const y of [.06,.63,1.2])for(const z of [-.3,.1,.5]){const r=.08+.03*(k%3);const v=P(new THREE.SphereGeometry(r,12,8),M(cer[k%6],{roughness:.45}),KX,y+r*.9,z);v.scale.y=1.1+.3*(k%2);k++}}
    for(const x of [-HW+.45,HW-.45]){B(.06,.7,.06,woodD,x,.35,HD-.45);B(.38,.62,.38,M('#f6e6c4',{emissive:'#ffcc80',emissiveIntensity:.9}),x,.95,HD-.45);for(const y of [.64,1.26])B(.42,.04,.42,woodD,x,y,HD-.45)}
    st.blocks=[[-1.45,-HD,1.45,AZ+.65],[-2.5,AZ,-1.7,AZ+.8],[1.7,AZ,2.5,AZ+.8],[-HW,-HD,-HW+.7,-HD+.7],[HW-.7,-HD,HW,-HD+.7],[TX-.45,TZ-1.3,TX+.45,TZ+1.3],[-HW,-.65,-HW+.5,.85],[-HW,HD-.7,-HW+.7,HD],[HW-.7,HD-.7,HW,HD]];
    // nghi thức
    let incT=0;st.tick.push(t=>{if(!sticks.visible)return;for(const p of smoke){const u=((t*.18+p.userData.o)%1);p.position.set(Math.sin(u*9+p.userData.o*6)*.06*u*3,1.08+u*1.6,AZ+.42+Math.cos(u*7)*.04);p.material.opacity=.32*(1-u)*Math.min(1,u*6);p.scale.setScalar(1+u*3)}for(const [f,l] of flames)if(f.visible){l.intensity=1.1+Math.sin(t*13+f.position.x)*.15}});
    const RIT={incense:['🪔 Dâng hương','Nén hương đã thắp · khói hương nhẹ bay, tâm lắng xuống',()=>{sticks.visible=true}],flower:['🪷 Dâng hoa sen','Hoa sen đã dâng trước bàn thờ',()=>{lotus.visible=true}],candle:['🕯 Dâng đèn','Hai ngọn đèn đã thắp sáng',()=>{for(const [f,l] of flames){f.visible=true;l.intensity=1.1}}],vase:['💐 Dâng hoa','Hai bình hoa đã cắm hoa tươi',()=>{for(const v of vases)v.visible=true}]};
    let ritOpen=false;
    /* 28/11: nghi thức bắt đầu bằng chạm đồ vật trên bàn thờ: lư hương, hai cây đèn, hai bình hoa, chỗ dâng sen trước bàn thờ */
    const rit=k=>{const r=RIT[k];if(r){r[2]();rmHint('🙏 '+r[1]);playChime&&playChime()}};
    rHit(st,0,.78,AZ+.42,.35,.35,.3,()=>rit('incense'));for(const sx of [-1,1]){rHit(st,sx*.95,.75,AZ+.28,.45,.5,.25,()=>rit('candle'));rHit(st,sx*1.2,.85,AZ-.32,.3,.5,.3,()=>rit('vase'))}rHit(st,0,.25,AZ+.95,.7,.5,.5,()=>rit('flower'));
    function render(){rmPanel.innerHTML='<p>🧘 <b>Nhà Thiền Đảo Yên</b> · ngồi trên bồ đoàn, thỉnh một tiếng chuông, dâng hương hoa trước bàn thờ.</p><ul class="rm-guide"><li>Chạm bồ đoàn để ngồi thiền</li><li>Chạm chuông lớn bên trái bàn thờ để thỉnh chuông</li><li>Chạm lư hương, cây đèn, bình hoa trên bàn thờ để dâng hương, đèn, hoa; chạm trước bàn thờ để dâng hoa sen</li></ul>'}
    {const sitC=()=>{const W=st.walk,c=cush[1];if(!W||!W.goSeat||!c)return;W.goSeat({x:c[0],z:c[1],a:Math.PI,y:.24,ax:c[0],az:c[1]+.8});rmHint('🧘 Ngồi thiền trên bồ đoàn · bấm Đứng lên hoặc đi để rời chỗ')};st.acts={items:[{icon:'🧘',t:'Ngồi thiền',s:'Trên bồ đoàn trước bàn thờ',go:sitC},{icon:'🥣',t:'Thỉnh chuông',s:'Thở vào, thở ra theo tiếng chuông ngân',go:rGo(st,bell)},{icon:'🪔',t:'Dâng hương',s:'Lư hương trên bàn thờ',go:()=>rit('incense')},{icon:'🕯',t:'Dâng đèn',s:'Hai cây đèn hai bên',go:()=>rit('candle')},{icon:'💐',t:'Dâng hoa',s:'Hai bình hoa trên bàn thờ',go:()=>rit('vase')},{icon:'🪷',t:'Dâng hoa sen',s:'Trước bàn thờ',go:()=>rit('flower')}]}}
    render();rmPanel.onclick=null;
    rmHint('🧘 Nhà Thiền · chạm sàn để đi, chạm bồ đoàn để ngồi, chạm chuông để thỉnh · 🚪 Ra cửa để ra ngoài');
    st.cleanup=()=>{for(const t of texs)t.dispose()}}
  __roomsExport({roomNhaSac,roomChuongGio,roomXongHuong,roomQuanTra,roomTuGia,roomTinhThat,roomXuongGom,roomNhaNiem,roomNhaVanHoa,roomDaoYen,roomDaoThien});
