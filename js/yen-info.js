/* LÀNG YÊN · nút ⓘ và bảng thông tin dùng chung cho cả ba bản đồ (Rừng Yên, Vịnh Yên, Xứ Yên) và trong các nhà.
   28/11: mọi hoạt động đều bắt đầu bằng cách chạm vào đồ vật, ngôi nhà, mặt đất trên bản đồ; bảng thông tin chỉ để đọc.
   - Nút chữ i trong vòng tròn: bấm mới hiện bảng, bảng trượt từ bên phải sang; nút mũi tên ở mép trái bảng để đóng (đẩy bảng về lại bên phải).
   - Gợi ý tự tắt: chỉ lần đầu tới mỗi bản đồ, hiện một dòng ngắn rồi tự tắt, sau đó không hiện nữa (nhớ trên máy). Hướng dẫn đầy đủ ở nút chữ i. */
(function(){
  if(window.YenInfo)return;
  const PLACES={
    forest:{t:'Rừng Yên',p:'Rừng thông yên tĩnh với Hồ Sen, Chánh điện trên đồi, sáu ngôi nhà ngũ quan và Tư Gia.',g:['Chạm mặt đất để đi tới','Chạm ngôi nhà để đi tới trước cửa, chạm lần nữa vào cửa để vào','Chạm tọa cụ, thuyền hay hồ để bắt đầu']},
    bay:{t:'Vịnh Yên',p:'Du thuyền chậm rãi giữa những đảo đá. Ghé Đảo Yên để dạo bãi cát, nhặt vỏ sò, xếp đá.',g:['Chạm mặt nước thoáng để tàu đi tới','Chạm Đảo Yên hay danh thắng để ghé thăm']},
    island:{t:'Đảo Yên',p:'Hòn đảo nhỏ có Nhà Thiền, nhà nghỉ, chòi ngắm cảnh và bãi cát.',g:['Chạm bãi cát để đi tới','Chạm nhà, chòi để đi tới trước, chạm lần nữa để vào','Chạm vỏ sò hay đá để bắt đầu']},
    snow:{t:'Xứ Yên',p:'Làng tuyết mùa Giáng sinh: hồ băng, vòng đu quay, trang trại tuần lộc và husky.',g:['Chạm mặt tuyết để đi tới','Chạm ngôi nhà, gian hàng để đi tới trước, chạm lần nữa để bắt đầu','Chạm xe để lên xe','Chạm cây thông lớn để gửi lời chúc cho người thương, cây thông ước nguyện giữa hội chợ để ghi mơ ước đêm Giáng sinh, bãi tuyết để đắp người tuyết, sân băng để trượt','Ngồi bên đống lửa để viết và thả điều muốn buông, lên Nhà Ấm trên đỉnh núi uống ly ấm, vào Rạp Xiếc xem bóng thở']}
  };
  const VIEW=['Kéo để nhìn quanh','Chụm hai ngón hoặc lăn chuột để phóng to, thu nhỏ','Chạm đúp để lại gần hoặc ra xa'];
  const FIRST_MS=4000,IDLE_MS=15000,HINT_MS=6000;/* lần đầu tới một bản đồ: nhắc một dòng ngắn sau 4 giây rồi thôi; trong nhà: nhắc khi 15 giây chưa chạm gì; dòng nhắc tự tắt sau 6 giây */
  const SHORT='Chạm chỗ nào để đi chỗ đó, kéo để xoay';
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const B=document.body;
  const btn=document.createElement('button');btn.type='button';btn.id='yenInfoBtn';btn.className='yen-info-btn';btn.hidden=true;btn.setAttribute('aria-label','Thông tin');btn.setAttribute('aria-expanded','false');btn.textContent='i';
  const dr=document.createElement('aside');dr.id='yenInfo';dr.className='yen-drawer';dr.setAttribute('aria-label','Thông tin');dr.setAttribute('aria-hidden','true');
  dr.innerHTML='<button type="button" class="yd-close" aria-label="Đóng bảng thông tin">›</button><div class="yd-body"></div>';
  const pill=document.createElement('div');pill.id='yenHint';pill.className='yen-hint';pill.setAttribute('aria-live','polite');
  B.append(btn,dr,pill);
  const body=dr.querySelector('.yd-body');
  function place(){if(!B.classList.contains('immersive')&&!B.classList.contains('snow-open'))return null;const rb=document.getElementById('roomBox');if(rb&&!rb.hidden)return 'room';
    if(B.classList.contains('snow-open'))return 'snow';if(B.classList.contains('yen-bay'))return B.classList.contains('bay-island')?'island':'bay';return 'forest'}
  /* 05/12 (người dùng dặn): bảng chữ i không giới thiệu chung chung nữa, mà chỉ ra những việc làm được ngay lúc này: theo việc đang làm (đang ngồi, đang trên xe, đang cầm hoa...)
     và những nơi ở gần chỗ đang đứng. Mỗi bản đồ tự khai việc đang làm qua window.YenNow[k]() trả về {t:tên nơi/việc, g:[các việc làm được]}; chưa khai thì dùng danh sách cách chơi của bản đồ.
     Bảng đang mở thì tự cập nhật mỗi giây khi việc đang làm đổi. */
  let fillSig='';
  function fill(k){const P=PLACES[k];if(!P)return;let N=null;try{const f=window.YenNow&&window.YenNow[k];N=typeof f==='function'?f():null}catch(e){N=null}
    const g=N&&N.g&&N.g.length?N.g:P.g,t=N&&N.t?N.t:P.t,sig=k+'|'+t+'|'+g.join('|');if(sig===fillSig)return;fillSig=sig;
    body.innerHTML='<h3>'+esc(t)+'</h3><p class="yd-now">Lúc này bạn có thể</p><ul>'+g.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="yd-view">'+esc(VIEW.join(' · '))+'</p>'}
  function setOpen(o){if(o){fillSig='';fill(ctx)}dr.classList.toggle('open',!!o);dr.setAttribute('aria-hidden',o?'false':'true');btn.setAttribute('aria-expanded',o?'true':'false');if(o)hint(null)}
  btn.addEventListener('click',e=>{e.stopPropagation();setOpen(!dr.classList.contains('open'))});
  dr.querySelector('.yd-close').addEventListener('click',e=>{e.stopPropagation();setOpen(false)});
  dr.addEventListener('pointerdown',e=>e.stopPropagation());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dr.classList.contains('open'))setOpen(false)});
  /* dòng nhắc nhẹ: hiện rồi tự tắt; chạm vào đâu cũng tắt ngay */
  let hT=0;function hint(t,ms){clearTimeout(hT);if(!t){pill.classList.remove('on');return}pill.textContent=t;pill.classList.add('on');hT=setTimeout(()=>pill.classList.remove('on'),ms||HINT_MS)}
  let ctx=null,ctxT=0,lastTap=0,done=false,first=false;
  document.addEventListener('pointerdown',()=>{lastTap=performance.now();if(pill.classList.contains('on'))setTimeout(()=>hint(null),1200)},true);
  /* bản đồ đang hiện lời nhắc riêng (Vịnh Yên, Xứ Yên) thì đợi lời nhắc đó tắt rồi mới nhắc, không hiện hai dòng cùng lúc */
  function capOn(){for(const el of document.querySelectorAll('#bayCapBox,.sn-cap')){if(!el.offsetParent||!el.textContent.trim())continue;const cs=getComputedStyle(el);if(cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>.15)return true}return false}
  function seen(k){try{return !!localStorage.getItem('yen_info_seen_'+k)}catch(e){return true}}
  function markSeen(k){try{localStorage.setItem('yen_info_seen_'+k,'1')}catch(e){}}
  setInterval(()=>{const k=place(),now=performance.now();
    if(k!==ctx){ctx=k;ctxT=now;done=false;first=!!k&&!seen(k);setOpen(false);hint(null);btn.hidden=!k||k==='room'}
    if(!k||done)return;
    if(k==='room'){if(typeof YenInfo.roomIdle==='function'&&now-Math.max(ctxT,lastTap)>IDLE_MS){done=true;YenInfo.roomIdle()}return}
    if(dr.classList.contains('open')){fill(k);return}
    if(k==='snow'&&typeof window.__snowMode==='function'&&window.__snowMode()!=='walk'){ctxT=now;return}
    if(!first){done=true;return}/* 29/11 (người dùng dặn): chỉ nhắc một dòng ngắn ở lần đầu vào mỗi bản đồ, sau đó không nhắc nữa; cần thì bấm chữ i xem hướng dẫn đầy đủ */
    if(now-ctxT>FIRST_MS&&!capOn()){done=true;markSeen(k);hint(SHORT)}},1000);
  window.YenInfo={hint,open:()=>setOpen(true),close:()=>setOpen(false),place,roomIdle:null};
  /* 29/11 (người dùng dặn): mọi bảng chọn trong hoạt động: quá 6 giây chưa chọn thì tự chọn giúp, bảng ẩn đi. Một vạch vàng mờ ở đáy bảng ngắn dần trong 6 giây.
     Người chơi chạm vào ô chữ để viết thì dừng đếm (đang viết thì không chọn thay). Gọi lại với fire=null để huỷ. */
  window.yenAuto6=function(host,fire,ms){if(!host)return;clearTimeout(host.__a6);if(host.__a6bar){host.__a6bar.remove();host.__a6bar=null}if(!fire)return;
    const bar=document.createElement('i');bar.className='yen-auto6';bar.setAttribute('aria-hidden','true');bar.style.animationDuration=(ms||6000)+'ms';host.appendChild(bar);host.__a6bar=bar;
    if(!host.__a6fi){host.__a6fi=1;host.addEventListener('focusin',e=>{if(/^(INPUT|TEXTAREA)$/.test(e.target.tagName))window.yenAuto6(host,null)})}
    host.__a6=setTimeout(()=>{if(host.__a6bar===bar){bar.remove();host.__a6bar=null}if(!host.hidden&&host.isConnected)fire()},ms||6000)};
})();
