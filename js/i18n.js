/* 09/12/2026 (người dùng dặn): bản tiếng Anh cho các chữ mới ở ba vùng 3D (Vịnh Yên, Rừng Yên, Xứ Yên):
   hàng nút tròn, tiêu đề vùng, âm thanh (sóng, mưa, tuyết tơi, im lặng hoàn toàn), Tương tác, chú thích Vịnh Hạ Long.
   Cách làm: không sửa mã các cảnh 3D. Khi chọn English (menu ngôn ngữ VI/EN, lưu khoá anyen-lang, thử nhanh ?lang=en | ?lang=vi),
   tệp này dịch chữ trên trang theo bảng EN bên dưới (khớp nguyên câu; câu ghép bằng " · " hay có emoji đứng trước thì dịch từng phần)
   và theo dõi chữ mới hiện ra (MutationObserver). Chọn Tiếng Việt thì tệp không làm gì cả.
   Thêm câu mới: thêm một dòng 'chữ Việt':'English' vào EN. */
(function(){
  var KEY='anyen-lang',lang='vi';
  try{var q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='vi')localStorage.setItem(KEY,q);lang=localStorage.getItem(KEY)==='en'?'en':'vi'}catch(e){}
  window.anyenLang=lang;
  function setLang(l){try{localStorage.setItem(KEY,l)}catch(e){}if(l===lang)return;try{var u=new URL(location.href);u.searchParams.delete('lang');history.replaceState(history.state,'',u.pathname+u.search+u.hash)}catch(e){}location.reload()}
  window.anyenSetLang=setLang;

  /* nút ngôn ngữ trên cùng: hiện VN khi đang tiếng Việt, EN khi đang tiếng Anh, bấm một lần là đổi qua lại */
  function wireNav(){var b=document.getElementById('navLang');if(!b||b._i18n)return;
    var nb=b.cloneNode(false);nb._i18n=1;b.replaceWith(nb);b=nb;b.removeAttribute('aria-haspopup');b.removeAttribute('aria-expanded');
    b.textContent=lang==='en'?'EN':'VN';
    var t=lang==='en'?'Language: English. Tap for Tiếng Việt':'Ngôn ngữ: Tiếng Việt. Bấm để chuyển sang English';b.title=t;b.setAttribute('aria-label',t);b.setAttribute('data-no-tr','');
    b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setLang(lang==='en'?'vi':'en')})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wireNav);else wireNav();
  if(lang!=='en')return;
  document.documentElement.lang='en';

  var EN={
    /* tiêu đề, nút chung */
    'Rừng Yên':'Serenity Forest','Vịnh Yên':'Serenity Bay','Xứ Yên':'Serenity Wonderland','Đảo Yên':'Serenity Isle','Làng Yên':'Serenity Inner Space','LÀNG YÊN':'SERENITY INNER SPACE',
    'Trang chính':'Home','Về trang chính Làng Yên':'Back to Serenity Inner Space home','Rời vịnh, về trang chính Làng Yên':'Leave the bay, back to Serenity Inner Space home',
    'Bản đồ':'Map','Bản đồ Rừng Yên':'Serenity Forest map','Bản đồ Vịnh Yên: chọn nơi muốn đến':'Serenity Bay map: choose where to go',
    'Bầu trời, âm thanh và bản đồ':'Sky, sound and map','Tư Gia':'My Home','Về Đảo Yên':'Back to Serenity Isle','Về ngay Đảo Yên':'Go to Serenity Isle now',
    'Về ngay Đảo Yên: tàu cập cầu tàu đảo của bạn':'Go to Serenity Isle now: the boat docks at your island pier','Đi tới Tư Gia':'Walk to My Home',
    'Đi từ từ tới trước cửa Tư Gia (chạm cửa để vào nhà; muốn tới liền: chọn Tư Gia trong Bản đồ)':'Stroll to the door of My Home (tap the door to go in; to arrive at once, pick My Home on the Map)',
    'Không gian Yên 3D':'Serenity 3D space','Kéo để xoay góc nhìn · Dùng ← → hoặc các nút bên dưới':'Drag to look around · Use ← → or the buttons below',
    'Xoay trái':'Turn left','Xoay phải':'Turn right','↶ Xoay trái':'↶ Turn left','Xoay phải ↷':'Turn right ↷',
    /* bầu trời, mưa, đồ họa */
    'Chiều vàng':'Golden hour','Hoàng hôn':'Sunset','Mưa nhẹ':'Light rain','Đồ họa đẹp':'Rich graphics','Ban ngày':'Daytime','Không mưa':'No rain',
    'Giáng sinh':'Christmas','Tuyết rơi':'Snowfall','Bật tắt đèn và trang trí Giáng sinh':'Turn Christmas lights and decorations on or off','Bật tắt tuyết rơi':'Turn snowfall on or off',
    'Đồ họa đẹp: phát sáng quanh đèn, bóng đổ, tuyết lấp lánh. Tắt để về đồ họa nhẹ như cũ':'Rich graphics: glowing lights, shadows, sparkling snow. Turn off for light graphics',
    '🌇 Chiều vàng (đang bật). Chạm để về buổi sáng':'🌇 Golden hour (on). Tap to return to morning','🌇 Chiều vàng. Chạm để bật (đang là buổi sáng)':'🌇 Golden hour. Tap to turn on (it is morning now)',
    '🌦 Mưa nhẹ (đang bật), có tiếng mưa. Chạm để tạnh mưa':'🌦 Light rain (on), with rain sounds. Tap to stop the rain','🌦 Mưa nhẹ (đang bật). Chạm để tạnh mưa':'🌦 Light rain (on). Tap to stop the rain','🌦 Mưa nhẹ. Chạm để bật':'🌦 Light rain. Tap to turn on',
    '✨ Đồ họa đẹp (đang bật). Tắt nếu máy chạy chậm':'✨ Rich graphics (on). Turn off if your device runs slowly','✨ Đồ họa đẹp. Chạm để bật':'✨ Rich graphics. Tap to turn on',
    '🌅 Hoàng hôn (đang bật). Chạm để về ban ngày':'🌅 Sunset (on). Tap to return to daytime','🌅 Hoàng hôn. Chạm để bật (đang là ban ngày)':'🌅 Sunset. Tap to turn on (it is daytime now)',
    '✨ Đồ họa đẹp (đang bật): mặt nước phản chiếu đảo và du thuyền. Tắt nếu máy chạy chậm':'✨ Rich graphics (on): the water reflects the islands and the boat. Turn off if your device runs slowly',
    '✨ Đồ họa đẹp: mặt nước phản chiếu đảo và du thuyền. Chạm để bật':'✨ Rich graphics: the water reflects the islands and the boat. Tap to turn on',
    '✨ Đồ họa đẹp: bóng đảo và du thuyền in trên mặt nước':'✨ Rich graphics: islands and boat reflected on the water','✨ Đồ họa đẹp: đèn tỏa sáng, bóng đổ, tuyết lấp lánh':'✨ Rich graphics: glowing lights, shadows, sparkling snow',
    'Đồ họa nhẹ: chạy nhẹ hơn':'Light graphics: runs more smoothly','Đồ họa nhẹ: chạy êm trên máy yếu':'Light graphics: runs smoothly on older devices','Đồ họa nhẹ: như bản trước, chạy nhẹ hơn':'Light graphics: as before, runs more smoothly',
    '🌅 Buổi sáng trong rừng thông.':'🌅 Morning in the pine forest.','🌇 Nắng chiều vàng xuyên qua tán thông.':'🌇 Golden afternoon light through the pines.',
    '🌦 Mưa nhẹ. Nghe tiếng mưa, thở chậm theo từng giọt.':'🌦 Light rain. Listen to the rain and breathe slowly with each drop.','☀ Trời tạnh, đá còn ướt một lúc.':'☀ The rain has stopped; the rocks stay wet a little longer.',
    /* âm thanh */
    'Âm thanh':'Sound','Âm thanh: ':'Sound: ','Sóng biển':'Ocean waves','Sóng':'Waves','Tiếng mưa':'Rain','Mưa':'Rain','Nhạc':'Music','Im lặng':'Silence','Im lặng hoàn toàn':'Complete silence',
    'Nhạc thiền':'Meditation music','Nhạc thiền nhẹ nhàng':'Gentle meditation music','Tiếng chuông':'Bells','Thỉnh thoảng tiếng chuông':'An occasional bell','Tuyết tơi':'Soft snow wind',
    '🎶 Nhạc thiền nhẹ nhàng':'🎶 Gentle meditation music','🌧 Tiếng mưa rơi trên tán thông. Thở chậm theo từng giọt.':'🌧 Rain falling on the pines. Breathe slowly with each drop.',
    '🔔 Thỉnh thoảng một tiếng chuông, cách nhau chừng một phút':'🔔 A bell now and then, about a minute apart',
    '🔇 Im lặng hoàn toàn: tắt mọi âm thanh ở cả ba vùng':'🔇 Complete silence: all sound off in all three places','🔇 Im lặng hoàn toàn: tắt mọi âm thanh ở cả ba vùng. Chỉ còn tiếng lòng mình.':'🔇 Complete silence: all sound off in all three places. Only the voice within remains.',
    '🌬 Tuyết tơi: gió tuyết nhẹ thổi qua rừng thông':'🌬 Soft snow wind blowing gently through the pines','🔔 Jingle Bells · hộp nhạc vui':'🔔 Jingle Bells · cheerful music box','🕯 Silent Night · hộp nhạc sâu lắng':'🕯 Silent Night · gentle music box',
    'Tốc độ':'Speed','▶ Thong thả':'▶ Leisurely','⏩ Nhanh ×5':'⏩ Fast ×5','🌊 Sóng':'🌊 Waves','🌧 Mưa':'🌧 Rain','🎵 Nhạc':'🎵 Music','🔇 Im lặng':'🔇 Silence',
    /* Tương tác */
    'Tương tác':'Interact','🙏 Tương tác':'🙏 Interact','Mở tương tác':'Open interactions','Xin chào':'Hello','Bắt tay':'Shake hands','Chắp tay chào':'Bow with joined palms','Nhảy lên':'Jump','Xoay một vòng':'Spin around',
    '👋 Xin chào':'👋 Hello','🤝 Bắt tay':'🤝 Shake hands','🙏 Chắp tay chào':'🙏 Bow with joined palms','✨ Nhảy lên':'✨ Jump','🌀 Xoay một vòng':'🌀 Spin around',
    'Đứng gần một người rồi chào hay bắt tay, nhân vật sẽ quay về phía họ. Mọi người đang dạo quanh đều thấy.':'Stand near someone, then greet or shake hands: your character turns to face them. Everyone strolling nearby can see it.',
    '🙏 Mình đứng dậy, dạo bước rồi chào nhau nhé':'🙏 Stand up and take a stroll, then greet each other',
    /* hàng nút Xứ Yên, Rừng Yên */
    'Hoạt động':'Activities','✦ Hoạt động':'✦ Activities','Hội chợ':'Fair','Trang phục':'Outfit','Nhật ký':'Journal','Túi An Yên':'Serenity Bag',
    'Nghi thức':'Rituals','Mở nghi thức':'Open rituals','Ném xu':'Toss a coin','Ném đồng xu':'Toss a coin','Chụp ảnh':'Photo','Chụp ảnh check-in':'Check-in photo','Về tàu':'Back to the boat','Xếp đá':'Stack stones','✕ Đóng bảng':'✕ Close',
    /* Vịnh Yên */
    '🌿 Vịnh Yên được vẽ từ nguyên mẫu':'🌿 Serenity Bay is drawn from the real','Vịnh Hạ Long, Việt Nam':'Ha Long Bay, Vietnam','. Mời bạn thong thả ngắm.':'. Take your time and enjoy the view.','Tắt chú thích':'Close note',
    '⛵ Du thuyền Yên · Vịnh Hạ Long · Chạm mặt nước để tàu đi tới, vuốt để nhìn quanh':'⛵ Serenity Cruise · Ha Long Bay · Tap the water to sail there, swipe to look around',
    'Hành trình: Tour · Dạo vịnh · Điểm đến':'Journey: Tour · Bay cruise · Destinations','Đang neo':'Anchored','· Hành trình':'· Journey',
    'Dừng thuyền ngắm cảnh':'Stop the boat to enjoy the view','Ngắm cảnh':'View','Đi nhanh: tốc độ ×5':'Go fast: speed ×5','Đi nhanh, tốc độ nhân 5':'Go fast, speed times 5','Nhanh':'Fast',
    'Góc nhìn: mũi tàu, boong thượng, ngắm tàu từ xa, ngắm vịnh từ trên cao':'View: bow, upper deck, boat from afar, bay from above','Chọn góc nhìn':'Choose a view','Góc nhìn':'View',
    'Toàn cảnh: ẩn hết nút, chạm màn hình để hiện lại':'Full view: hide all buttons, tap the screen to show them again','Toàn cảnh, ẩn hết nút':'Full view, hide all buttons','Toàn cảnh':'Full view',
    'Đi từ từ tới Đảo Yên của bạn (muốn tới liền: chọn Đảo Yên trong Bản đồ)':'Sail slowly to your Serenity Isle (to arrive at once, pick Serenity Isle on the Map)','Đến Đảo Yên':'Go to Serenity Isle',
    'Xoay trái (giữ để xoay)':'Turn left (hold to keep turning)','Xoay phải (giữ để xoay)':'Turn right (hold to keep turning)','Tự xoay 360°':'Auto-rotate 360°','Tự xoay 360 độ':'Auto-rotate 360 degrees',
    'Nhìn về mũi tàu':'Look toward the bow','Mũi tàu':'Bow','Xoay mũi tàu sang trái (giữ để xoay)':'Turn the bow left (hold to keep turning)','Xoay mũi tàu sang phải (giữ để xoay)':'Turn the bow right (hold to keep turning)',
    'Xoay mũi tàu sang trái':'Turn the bow left','Xoay mũi tàu sang phải':'Turn the bow right','Quay tàu':'Turn boat','Đi tiếp':'Continue','Kết thúc hành trình, neo tại đây':'End the journey and anchor here','Kết thúc hành trình':'End the journey','Neo lại':'Anchor',
    '🌊 Chạm xuống mặt nước để tàu đi tới đó, vuốt để nhìn quanh':'🌊 Tap the water to sail there, swipe to look around','Chạm xuống mặt nước để chọn nơi tàu đi tới':'Tap the water to choose where the boat goes',
    '⏸ Thuyền dừng lại · vuốt hoặc giữ nút xoay để ngắm, bấm 📷 để chụp ảnh':'⏸ The boat has stopped · swipe or hold the turn buttons to look around, tap 📷 to take a photo',
    '⚓ Đang neo tàu…':'⚓ Anchoring…','⚓ Đã neo tàu tại đây':'⚓ Anchored here','Đã kết thúc lịch trình dạo vịnh':'The bay cruise has ended','Đang tải bản đồ vịnh…':'Loading the bay map…',
    '✨ Đã đến vị trí bạn chọn trên bản đồ':'✨ You have arrived at the spot you chose on the map','⛵ Đang về tàu…':'⛵ Returning to the boat…','⛵ Đã về tàu · tàu neo ở cầu tàu Đảo Yên':'⛵ Back on the boat · anchored at the Serenity Isle pier',
    '⚓ Mũi tàu đã chạm đầu cầu tàu · bấm vào đảo để lên Đảo Yên':'⚓ The boat has reached the pier · tap the island to step onto Serenity Isle',
    /* đang mở, lỗi */
    'Đang mở Rừng Yên…':'Opening Serenity Forest…','Đang mở Vịnh Yên…':'Opening Serenity Bay…','Đang mở Xứ Yên…':'Opening Serenity Wonderland…','Đang mở không gian…':'Opening the space…',
    'Hít vào':'Breathe in','Thở ra':'Breathe out','Lần đầu cần vài giây để tải, những lần sau sẽ nhanh hơn.':'The first visit takes a few seconds to load; later visits are faster.',
    'Chưa tải được Xứ Yên, kiểm tra mạng rồi bấm lại nhé':'Serenity Wonderland could not load. Please check your connection and try again','Máy đang thiếu bộ nhớ đồ hoạ':'Your device is low on graphics memory',
    'Xứ Yên chưa tải xong, bạn kiểm tra mạng rồi thử lại nhé.':'Serenity Wonderland has not finished loading. Please check your connection and try again.',
    'Xứ Yên chưa mở được vì máy đang thiếu bộ nhớ đồ hoạ. Bạn đóng bớt các thẻ đang mở Làng Yên rồi thử lại, hoặc vào bản nhẹ để thư giãn ngay.':'Serenity Wonderland could not open because your device is low on graphics memory. Close some Serenity Inner Space tabs and try again, or use the light version to relax right away.',
    '🍃 Bản nhẹ':'🍃 Light version','🔁 Thử lại':'🔁 Try again','Chưa tải được kết nối phòng cộng đồng. Vui lòng tải lại trang.':'Could not connect to the community room. Please reload the page.',
    'Nhẹ nhàng':'Light','Làng Yên Lite: bản nhẹ cho điện thoại':'Serenity Inner Space Lite: a light version for phones','Nhẹ nhàng: chuyển sang Làng Yên Lite':'Light: switch to Serenity Inner Space Lite'
  };
  /* "Âm thanh: <tên>. Chạm để đổi (A · B · C)" */
  var RX=[[/^Âm thanh: (.+)\. Chạm để đổi \((.+)\)$/,function(m){return 'Sound: '+(tr(m[1])||m[1])+'. Tap to change ('+m[2].split(' · ').map(function(x){return tr(x)||x}).join(' · ')+')'}]];
  var VN=/[À-ỹĐđ]/;
  function tr(s){if(!s||!VN.test(s))return null;
    if(EN.hasOwnProperty(s))return EN[s];
    var t=s.trim();if(t!==s){var r=tr(t);return r==null?null:s.slice(0,s.indexOf(t))+r+s.slice(s.indexOf(t)+t.length)}
    for(var i=0;i<RX.length;i++){var m=s.match(RX[i][0]);if(m)return RX[i][1](m)}
    if(s.indexOf(' · ')>0){var p=s.split(' · '),ch=false;p=p.map(function(x){var y=tr(x);if(y!=null){ch=true;return y}return x});if(ch)return p.join(' · ')}
    var e=s.match(/^([^A-Za-zÀ-ỹĐđ0-9]+)(.+)$/);if(e&&EN.hasOwnProperty(e[2]))return e[1]+EN[e[2]];
    return null}
  window.anyenT=function(s){return tr(s)||s};
  var ATTR=['title','aria-label','placeholder'];
  function skip(n){var p=n.nodeType===1?n:n.parentNode;return !p||p.closest&&p.closest('script,style,textarea,input,[contenteditable],[data-no-tr]')}
  function doText(n){var v=n.nodeValue,r=tr(v);if(r!=null&&r!==v)n.nodeValue=r}
  function doEl(el){if(skip(el))return;for(var i=0;i<ATTR.length;i++){var a=el.getAttribute(ATTR[i]);if(a){var r=tr(a);if(r!=null&&r!==a)el.setAttribute(ATTR[i],r)}}}
  function walk(root){if(root.nodeType===3){if(!skip(root))doText(root);return}if(root.nodeType!==1||skip(root))return;doEl(root);
    var w=document.createTreeWalker(root,5,null),n;while((n=w.nextNode())){if(n.nodeType===3){if(VN.test(n.nodeValue)&&!skip(n))doText(n)}else doEl(n)}}
  function start(){walk(document.body);
    new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
      if(m.type==='characterData'){if(!skip(m.target))doText(m.target)}
      else if(m.type==='attributes')doEl(m.target);
      else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j])}})
    .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
