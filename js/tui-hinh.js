/* LÀNG YÊN · Hình nhỏ cho từng món trong Túi An Yên (05/12/2026, người dùng dặn).
   window.anyenThumb(món) trả về một chuỗi SVG vuông 64×64, nhẹ (không ảnh, không WebGL), dùng cho lưới Túi An Yên và thẻ xem trước khi làm xong.
   Hình theo lựa chọn của người chơi khi dữ liệu có lưu (màu, dáng, hình), còn không thì một hình chung cho loại đó.
   Bảng màu chép từ js/snow3d.js (HC, SS_R, GW_R, PS_C), js/rooms3d.js (CORD), js/world3d.js (GOM_SHAPES): sửa bên đó nhớ sửa cả bên này. */
(function(){
  const hex=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):null;
  const C=(v,d)=>hex(v)||d;
  const at=(a,i,d)=>Array.isArray(a)&&a[i|0]!=null?a[i|0]:d;
  const svg=(bg,body)=>'<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="64" height="64" rx="12" fill="'+bg+'"/>'+body+'</svg>';
  const shade='<ellipse cx="32" cy="56" rx="18" ry="3.2" fill="#000" opacity=".22"/>';
  const BG='#14443a',BGW='#3b2f22',BGS='#1d3550';
  const HC=[['#c8323a','#f4eee4'],['#2f6a45','#f4eee4'],['#e0b44a','#c8323a'],['#e48aa0','#f7f0ea'],['#3e6fa8','#d9dee6'],['#b98a5a','#b3262a']];
  const HH=['#b8262c','#d9b26a','#b59a72'];
  const SS_R=[['#e3c272','#d6b35c'],['#f2e2a8','#e8d390'],['#e3c272','#b8322c']];
  const GW_R=['#c0262c','#d9b26a','#b59a72','#2f6a45'];
  const GW_P=['#c8323a','#24365a','#c9a57a','#a8262c','#2f6a45','#d8d2c4'];
  const PS_C=['#f0dfb4','#b3161f','#e09a14','#1f3f86','#1f6b45','#7a2f7a'];
  const FLO=['#f6f1e6','#f2b8c6','#f5d36a','#e8838f','#c9a0dc','#ffffff','#f08a5d'];
  const GOM=[[[0,0],[.16,0],[.23,.07],[.28,.19],[.26,.31],[.17,.4],[.13,.43],[.15,.46]],[[0,0],[.12,0],[.17,.05],[.19,.15],[.17,.24],[.12,.27],[.115,.3],[.13,.31]],
    [[0,0],[.1,0],[.15,.06],[.17,.15],[.13,.25],[.065,.33],[.05,.43],[.075,.49]],[[0,0],[.15,0],[.17,.04],[.17,.15],[.145,.27],[.09,.36],[.035,.41],[.012,.43],[0,.435]],
    [[0,0],[.1,0],[.12,.025],[.19,.09],[.24,.17],[.255,.2],[.262,.21]],[[0,0],[.09,0],[.125,.05],[.155,.15],[.14,.26],[.095,.33],[.08,.39],[.1,.44],[.125,.46]]];
  const hash=s=>{let h=0;for(const ch of String(s||''))h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)};
  // dáng tròn xoay (gốm, bình) từ các điểm [bán kính, cao], đáy ở y=54
  function lathe(pts,fill,scale){const k=scale||88,R=pts.map(([r,y])=>[32+r*k,54-y*k]),L=pts.slice().reverse().map(([r,y])=>[32-r*k,54-y*k]);
    return '<path d="M'+R.concat(L).map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z" fill="'+fill+'"/>'}
  function star(cx,cy,n,r1,r2,fill,stroke){let d='';for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=i%2?r2:r1;d+=(i?'L':'M')+(cx+Math.cos(a)*r).toFixed(1)+' '+(cy+Math.sin(a)*r).toFixed(1)}
    return '<path d="'+d+'Z" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="1"':'')+'/>'}
  // trái tim chuẩn cỡ 44×38 quanh tâm (0,0), co giãn theo s/13
  const heart=(cx,cy,s,fill)=>'<path transform="translate('+cx+' '+cy+') scale('+(s/13).toFixed(3)+')" d="M0 17C-22 3-20-16-9-16-4-16 0-12 0-8 0-12 4-16 9-16 20-16 22 3 0 17Z" fill="'+fill+'"/>';
  const cup=(fill,inner)=>'<path d="M14 26h36l-3 22a6 6 0 0 1-6 5H23a6 6 0 0 1-6-5z" fill="'+fill+'"/><ellipse cx="32" cy="26" rx="18" ry="5" fill="'+inner+'"/>';
  const ART={tim:heart(32,26,4.5,'#fbf3e3'),la:'<path d="M24 27c6-6 12-4 16 0-6 4-12 4-16 0z" fill="#fbf3e3"/>',sen:'<path d="M32 22c3 3 3 6 0 8-3-2-3-5 0-8zM26 25c3 1 5 3 6 5-3 1-5 0-6-5zM38 25c-3 1-5 3-6 5 3 1 5 0 6-5z" fill="#fbf3e3"/>',
    sao:star(32,26,5,5,2.2,'#fbf3e3'),nha:'<path d="M26 28v-4l6-4 6 4v4z" fill="#fbf3e3"/>',tuyet:'<path d="M32 21v10M27.7 23.5l8.6 5M27.7 28.5l8.6-5" stroke="#fbf3e3" stroke-width="1.6" stroke-linecap="round"/>'};
  const THINH={chuong:'<path d="M16 44a16 16 0 0 1 32 0z" fill="#b08a3e"/><rect x="14" y="44" width="36" height="4" rx="2" fill="#8a6a2a"/>',
    sen:'<g fill="#f2a7bf">'+[0,1,2,3,4,5,6].map(i=>'<ellipse cx="32" cy="34" rx="5" ry="13" transform="rotate('+(-60+i*20)+' 32 46)"/>').join('')+'</g><circle cx="32" cy="42" r="4" fill="#e8c24a"/>',
    nen:'<rect x="24" y="30" width="16" height="22" rx="3" fill="#f3ead6"/><path d="M32 18c4 5 4 9 0 11-4-2-4-6 0-11z" fill="#ffb347"/>',
    nhang:'<ellipse cx="32" cy="50" rx="14" ry="4" fill="#8a6a48"/><path d="M28 48V18M32 48V14M36 48V20" stroke="#a0522d" stroke-width="2"/><path d="M32 12c3-3 0-6 2-9" stroke="#ddd" stroke-width="1" fill="none" opacity=".6"/>',
    hat:'<g fill="#7a4a28">'+Array.from({length:16},(_,i)=>'<circle cx="'+(32+Math.cos(i/16*6.283)*16).toFixed(1)+'" cy="'+(34+Math.sin(i/16*6.283)*16).toFixed(1)+'" r="3"/>').join('')+'</g><circle cx="32" cy="52" r="3.5" fill="#c9a04a"/>',
    tra:'<ellipse cx="26" cy="40" rx="13" ry="11" fill="#5c4a3a"/><path d="M38 36q8 0 6 8" stroke="#5c4a3a" stroke-width="3" fill="none"/><rect x="40" y="42" width="12" height="10" rx="3" fill="#efe6d4"/>',
    da:'<ellipse cx="32" cy="42" rx="18" ry="11" fill="#9a978c"/><ellipse cx="27" cy="38" rx="6" ry="3" fill="#b5b2a7"/>',
    so:'<rect x="17" y="16" width="30" height="36" rx="3" fill="#7d5a3c"/><rect x="21" y="20" width="22" height="28" rx="1" fill="#efe2c8"/><path d="M25 27h14M25 32h14M25 37h10" stroke="#b49a72" stroke-width="1.5"/>',
    cay:'<path d="M22 40h20l-3 13H25z" fill="#b8794a"/><path d="M32 40V28" stroke="#4e7a3a" stroke-width="2.5"/><ellipse cx="26" cy="27" rx="6" ry="3.5" fill="#6fae4f" transform="rotate(-25 26 27)"/><ellipse cx="38" cy="25" rx="6" ry="3.5" fill="#6fae4f" transform="rotate(25 38 25)"/>'};
  function thumb(e){e=e||{};const d=e.data||{},k=e.made||'';let s;
    if(!k){return svg(BG,shade+(THINH[e.id]||THINH.da))}
    switch(k){
      case 'robe':{const c=C(d.color,'#c98a1c');s=svg(BGW,shade+'<path d="M12 22h40v28H12z" fill="'+c+'"/>'+[20,28,36,44].map(x=>'<path d="M'+x+' 22v28" stroke="#0003" stroke-width="1.2"/>').join('')+'<path d="M12 36h40" stroke="#0003" stroke-width="1.2"/>');break}
      case 'flower':{const fl=Array.isArray(d.flowers)?d.flowers.slice(0,9):[];const n=Math.max(3,fl.length||5);let b='<path d="M27 54l5-22 5 22z" fill="#5e8a4a"/><path d="M24 54h16l-3-10H27z" fill="#efe4cf"/>';
        for(let i=0;i<n;i++){const a=-2.6+i*(2.2/Math.max(1,n-1)),x=32+Math.cos(a)*11,y=28+Math.sin(a)*9+(i%2)*3;b+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="5" fill="'+FLO[hash(fl[i]||i)%FLO.length]+'"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="1.6" fill="#e8c24a"/>'}
        s=svg(BG,shade+b);break}
      case 'pot':{const p=at(GOM,d.shape,GOM[0]),tone=['#b8794a','#9a5a3a','#7a8a6a','#5a6f8a','#c49a5a','#8a4a4a'][(Number(d.seed)||0)%6];s=svg(BGW,shade+lathe(p,tone)+'<path d="M18 40h28" stroke="#fff3" stroke-width="1.5"/>');break}
      case 'aroma':{s=d.form==='tui'?svg(BG,shade+'<path d="M20 28h24l4 24H16z" fill="#c9b48a"/><path d="M22 28q10-8 20 0" stroke="#8a6a48" stroke-width="2" fill="none"/><path d="M24 24l16 0" stroke="#b5452e" stroke-width="2"/>')
        :svg(BG,shade+'<rect x="22" y="24" width="20" height="28" rx="5" fill="#d9efe6" opacity=".85"/><rect x="26" y="16" width="12" height="9" rx="2" fill="#6b4a32"/><rect x="24" y="36" width="16" height="14" rx="3" fill="#e8c27a" opacity=".8"/>');break}
      case 'shell':{const hue=[28,12,40,350,200,60][(Number(d.s)||0)%6];s=svg(BGS,shade+'<path d="M32 50L12 30a20 20 0 0 1 40 0z" fill="hsl('+hue+' 55% 78%)"/>'+[-14,-7,0,7,14].map(x=>'<path d="M32 50L'+(32+x)+' 14" stroke="hsl('+hue+' 40% 58%)" stroke-width="1.3"/>').join(''));break}
      case 'shelltray':{const sh=Array.isArray(d.shells)?d.shells.slice(0,5):[];let b='<path d="M10 38h44l-5 14H15z" fill="#b08a5a"/><path d="M12 42h40M14 47h36" stroke="#8a6a3a" stroke-width="1"/>';
        (sh.length?sh:[[0],[2],[4]]).forEach((q,i)=>{const hue=[28,12,40,350,200,60][(Number(q[0])||0)%6];b+='<ellipse cx="'+(18+i*7)+'" cy="'+(36-(i%2)*3)+'" rx="5" ry="4" fill="hsl('+hue+' 55% 78%)"/>'});s=svg(BGS,shade+b);break}
      case 'orchidvase':{const v=C(d.vase,'#e8e2d4'),f=C(d.col,'#f3eef7'),lp=C(d.lip,'#c86aa0'),jar=Number(d.shape)||0;
        const vp=[[[0,0],[.11,0],[.11,.24],[.12,.25]],[[0,0],[.1,0],[.13,.08],[.08,.2],[.05,.27],[.07,.3]],[[0,0],[.08,0],[.15,.08],[.13,.18],[.06,.24],[.07,.27]],[[0,0],[.07,0],[.08,.12],[.15,.27]],[[0,0],[.12,0],[.18,.06],[.19,.08]],[[0,0],[.06,0],[.06,.28],[.065,.29]]][jar%6];
        let b='<path d="M32 40C30 28 34 20 40 14" stroke="#5e8a4a" stroke-width="1.6" fill="none"/>';[[40,14],[36,20],[33,27],[44,22]].forEach(([x,y])=>{b+='<circle cx="'+x+'" cy="'+y+'" r="4.2" fill="'+f+'"/><circle cx="'+x+'" cy="'+(y+1.5)+'" r="1.6" fill="'+lp+'"/>'});
        s=svg(BG,shade+b+lathe(vp,v,80));break}
      case 'windchime':{const c=C(d.cord,'#b5452e'),n=Math.max(3,Math.min(8,Array.isArray(d.notes)?d.notes.length:5));let b='<path d="M14 14h36" stroke="#8a6a48" stroke-width="3" stroke-linecap="round"/>';
        for(let i=0;i<n;i++){const x=17+i*(30/Math.max(1,n-1)),h=14+((i*7)%4)*4;b+='<path d="M'+x.toFixed(1)+' 14v4" stroke="'+c+'" stroke-width="1"/><rect x="'+(x-2).toFixed(1)+'" y="18" width="4" height="'+h+'" rx="2" fill="#c9c2a8"/>'}
        b+='<path d="M32 14v34" stroke="'+c+'" stroke-width="1"/><path d="M28 48h8l-4 8z" fill="'+c+'"/>';s=svg(BG,b);break}
      case 'soap':{const c=C(d.col,'#efe2c8'),pt=(Array.isArray(d.petals)?d.petals:[]).map(hex).filter(Boolean);let b='<rect x="14" y="26" width="36" height="24" rx="7" fill="'+c+'"/><rect x="14" y="26" width="36" height="8" rx="4" fill="#fff" opacity=".25"/>';
        (pt.length?pt:['#c86a8a','#e8c24a']).slice(0,5).forEach((p,i)=>{b+='<ellipse cx="'+(21+i*6)+'" cy="'+(38+(i%2)*4)+'" rx="2.4" ry="1.5" fill="'+p+'" opacity=".8"/>'});s=svg(BG,shade+b);break}
      case 'shampoo':{const c=C(d.col,'#b08a3e');s=svg(BG,shade+'<rect x="20" y="22" width="24" height="31" rx="6" fill="'+c+'" opacity=".9"/><rect x="27" y="12" width="10" height="11" rx="2" fill="#3e2e20"/><rect x="24" y="32" width="16" height="12" rx="2" fill="#f3ead6"/>');break}
      case 'teabag':{const c=C(d.col,'#e8dcc0');s=svg(BG,shade+'<path d="M32 10v14" stroke="#c9b48a" stroke-width="1"/><rect x="26" y="6" width="12" height="8" rx="1" fill="#b5452e"/><path d="M20 24h24l-2 26H22z" fill="'+c+'"/><circle cx="32" cy="38" r="4" fill="#f2b8c6"/>');break}
      case 'matcha':{s=svg(BGW,shade+cup('#efe6d4','#7fa64a')+(ART[d.shape]||ART.tim));break}
      case 'rainstick':{s=svg(BG,'<rect x="12" y="28" width="40" height="9" rx="4.5" fill="#b8a06a" transform="rotate(-25 32 32)"/>'+[18,26,34,42].map(x=>'<path d="M'+x+' 26v12" stroke="#8a6a3a" stroke-width="1.3" transform="rotate(-25 32 32)"/>').join('')+'<circle cx="51" cy="21" r="4" fill="#8a6a48"/>');break}
      case 'kalimba':{const cs=(Array.isArray(d.colors)?d.colors:[]).map(hex).filter(Boolean),n=8;let b='<rect x="12" y="22" width="40" height="32" rx="5" fill="#a06a3c"/><circle cx="32" cy="44" r="4" fill="#3e2a1a"/><rect x="14" y="26" width="36" height="3" fill="#6b4a32"/>';
        for(let i=0;i<n;i++){const x=16+i*4.6,h=10+Math.abs(i-3.5)*1.6;b+='<rect x="'+x.toFixed(1)+'" y="'+(27-h+8).toFixed(1)+'" width="3" height="'+h.toFixed(1)+'" rx="1.4" fill="'+(cs[i]||['#d94b4b','#e8933a','#e8c24a','#5aa05a','#4a8ac8','#6a5ac8','#b45ac8','#e86aa0'][i])+'"/>'}
        s=svg(BGW,shade+b);break}
      case 'paperheart':{const p=at(HC,d.c,HC[0]),r=at(HH,d.h,HH[0]);s=svg(BGW,'<path d="M32 6v12" stroke="'+r+'" stroke-width="1.6"/>'+heart(32,36,15,p[0])+'<g transform="translate(32 36)" stroke="'+p[1]+'" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M-14-6L4 12M-6-14L12 4M2-16L16-2"/></g>');break}
      case 'gingerbread':{const n=Math.max(1,Math.min(3,Array.isArray(d.cookies)?d.cookies.length:1));let b='';
        for(let i=0;i<n;i++){const x=n===1?32:18+i*(28/(n-1)),sc=n===1?1:.7;b+='<g transform="translate('+x.toFixed(1)+' 36) scale('+sc+')"><circle cy="-12" r="7" fill="#b5703a"/><path d="M-11-4h22l-3 4-3-1 3 14h-6l-2-7-2 7h-6l3-14-3 1z" fill="#b5703a"/><circle cx="-2.5" cy="-13" r="1" fill="#fff"/><circle cx="2.5" cy="-13" r="1" fill="#fff"/><path d="M-3-9q3 2 6 0" stroke="#fff" fill="none"/></g>'}
        s=svg(BGW,shade+b);break}
      case 'strawstar':{const r=at(SS_R,d.r,SS_R[0]);s=svg(BGW,'<path d="M32 6v10" stroke="#b8322c" stroke-width="1.4"/>'+star(32,36,8,20,5,r[0],r[1])+'<circle cx="32" cy="36" r="3" fill="#b8322c"/>');break}
      case 'giftwrap':{const p=at(GW_P,d.p,GW_P[0]),r=at(GW_R,d.r,GW_R[0]),flat=Number(d.b)===1,round=Number(d.b)===2;
        const box=round?'<ellipse cx="32" cy="40" rx="17" ry="13" fill="'+p+'"/>':flat?'<rect x="10" y="32" width="44" height="18" rx="2" fill="'+p+'"/>':'<rect x="15" y="24" width="34" height="28" rx="2" fill="'+p+'"/>';
        s=svg(BG,shade+box+'<path d="M32 '+(flat?32:24)+'v28M'+(flat?10:15)+' '+(flat?41:38)+'h'+(flat?44:34) +'" stroke="'+r+'" stroke-width="3"/><path d="M32 '+(flat?32:24)+'c-8-8-12 0-0 0c8-8 12 0 0 0" stroke="'+r+'" stroke-width="2.4" fill="none"/>');break}
      case 'paperstar':{const t=[[7,.3],[5,.44],[8,.2]][(Number(d.t)||0)%3],cs=(Array.isArray(d.cs)&&d.cs.length?d.cs:[d.c]).map(i=>at(PS_C,i,PS_C[0]));let b='<path d="M32 4v10" stroke="#d9b26a" stroke-width="1.2"/>';
        const n=t[0],R1=21,R2=R1*(t[1]+.2);for(let i=0;i<n;i++){const a0=-Math.PI/2+i*2*Math.PI/n,a1=a0+Math.PI/n,a2=a0-Math.PI/n,P=(a,r)=>(32+Math.cos(a)*r).toFixed(1)+' '+(35+Math.sin(a)*r).toFixed(1);
          b+='<path d="M32 35L'+P(a2,R2)+'L'+P(a0,R1)+'L'+P(a1,R2)+'Z" fill="'+cs[i%cs.length]+'" stroke="#0002" stroke-width=".6"/>'}
        s=svg(BGS,b);break}
      default:s=svg(BG,shade+'<rect x="18" y="24" width="28" height="26" rx="4" fill="#c8a96a"/><path d="M32 24v26M18 34h28" stroke="#8a2a2a" stroke-width="3"/>')}
    return s}
  window.anyenThumb=thumb;
})();
