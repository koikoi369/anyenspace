// LÀNG YÊN · Âm thanh chung cho ba vùng 3D (Rừng Yên, Vịnh Yên, Xứ Yên) và âm thanh Rừng Yên.
// 08/12 (người dùng dặn): thêm tiếng mưa, tiếng tuyết tơi (gió tuyết nhẹ) và chế độ im lặng hoàn toàn.
//  · window.anyenQuiet: 🔇 Im lặng hoàn toàn. Bật ở vùng nào thì cả ba vùng 3D đều im (nhạc, mưa, sóng, gió, chuông tự phát),
//    bằng cách tạm dừng mọi AudioContext của trang khi đang ở trong 3D. Ra trang chính thì các nút âm thanh ở đó vẫn phát như thường.
//    Lưu ở localStorage 'anyen-im-lang'. Chọn một âm thanh khác ở bất kỳ vùng nào là hết im lặng.
//  · window.anyenAmbient: tiếng mưa và tiếng tuyết tơi tạo ngay trên máy bằng Web Audio (không file, không bản quyền, nhẹ cho điện thoại).
//  · Âm thanh Rừng Yên: 🎶 Nhạc thiền (mặc định) → 🌧 Tiếng mưa → 🔔 Thỉnh thoảng tiếng chuông → 🔇 Im lặng hoàn toàn.
//    Nút nằm ở hàng nút tròn trên đầu (world3d.js dựng nút, gọi anyenForestSound.cycle()); chạm là đổi ngay, không mở bảng.
// Lựa chọn Rừng Yên lưu ở localStorage 'anyen-forest-sound'. Chỉ phát khi đang ở Rừng Yên 3D; tạm dừng khi vào nhà/phòng, Vịnh Yên,
// Nhà Sắc, bản đồ, lễ tụng Kathina hoặc khi ẩn ứng dụng; tự phát lại khi trở về rừng.
(()=>{
  // ---------- 🔇 Im lặng hoàn toàn (dùng chung ba vùng) ----------
  const QKEY='anyen-im-lang';let quiet=false;try{quiet=localStorage.getItem(QKEY)==='1'}catch(e){}
  const ALL=new Set(),HUSH=new Set();
  const in3D=()=>{const c=document.body&&document.body.classList;return !!c&&(c.contains('immersive')||c.contains('snow-open')||c.contains('room-open'))};
  const hushNow=()=>quiet&&in3D();
  try{const Base=window.AudioContext||window.webkitAudioContext;
    if(Base){class QuietAC extends Base{constructor(o){super(o);ALL.add(this);if(hushNow()){HUSH.add(this);super.suspend().catch(()=>{})}}
        resume(){if(hushNow()){HUSH.add(this);return Promise.resolve()}return super.resume()}
        close(){ALL.delete(this);HUSH.delete(this);return super.close()}}
      if(window.AudioContext)window.AudioContext=QuietAC;if(window.webkitAudioContext)window.webkitAudioContext=QuietAC}}catch(e){}
  function applyQuiet(){const h=hushNow();for(const c of ALL){if(c.state==='closed'){ALL.delete(c);continue}
      if(h){if(c.state==='running'){HUSH.add(c);c.suspend().catch(()=>{})}}else if(HUSH.has(c)){HUSH.delete(c);Object.getPrototypeOf(Object.getPrototypeOf(c)).resume.call(c).catch(()=>{})}}}
  window.anyenQuiet={get on(){return quiet},set(v){quiet=!!v;try{localStorage.setItem(QKEY,quiet?'1':'0')}catch(e){}applyQuiet();window.dispatchEvent(new CustomEvent('anyen-quiet',{detail:{on:quiet}}))}};
  const watchBody=()=>new MutationObserver(applyQuiet).observe(document.body,{attributes:true,attributeFilter:['class']});
  if(document.body)watchBody();else document.addEventListener('DOMContentLoaded',watchBody,{once:true});

  // ---------- 🌧 Tiếng mưa · 🌬 Tuyết tơi (tiếng nền dùng chung) ----------
  // Mưa: tiếng rào rào mềm (nhiễu hồng lọc dải) + lớp trầm rất nhẹ + vài giọt lách tách thưa. Tuyết tơi: gió tuyết nhẹ thổi từng đợt
  // (nhiễu nâu lọc dải, lên xuống chậm) + lớp xào xạc trong trẻo rất khẽ như hạt tuyết chạm nhau. Âm lượng dịu, tắt dần khi dừng.
  const AMB={ac:null,out:null,live:{}};
  function ambCtx(){try{if(!AMB.ac){AMB.ac=new(window.AudioContext||window.webkitAudioContext)();AMB.out=AMB.ac.createGain();AMB.out.gain.value=1;AMB.out.connect(AMB.ac.destination)}
      if(AMB.ac.state==='suspended')AMB.ac.resume().catch(()=>{})}catch(e){AMB.ac=null}return AMB.ac}
  function noiseBuf(a,sec,kind){const len=Math.floor(a.sampleRate*sec),b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);let b0=0,b1=0,b2=0,l=0;
    for(let i=0;i<len;i++){const w=Math.random()*2-1;if(kind==='brown'){l=(l+.02*w)/1.02;d[i]=l*3.2}else{b0=.99765*b0+w*.099;b1=.963*b1+w*.2965;b2=.57*b2+w*1.0526;d[i]=(b0+b1+b2+w*.1848)*.11}}
    // nối vòng êm: làm mờ 50 ms hai đầu để không nghe tiếng tách khi lặp
    const f=Math.floor(a.sampleRate*.05);for(let i=0;i<f;i++){const k=i/f;d[i]*=k;d[len-1-i]*=k}return b}
  function loopSrc(a,buf,dest){const s=a.createBufferSource();s.buffer=buf;s.loop=true;s.connect(dest);s.start(a.currentTime+Math.random()*.2);return s}
  function filt(a,type,f,q){const x=a.createBiquadFilter();x.type=type;x.frequency.value=f;if(q!=null)x.Q.value=q;return x}
  function lfo(a,hz,depth,param){const o=a.createOscillator(),g=a.createGain();o.frequency.value=hz;g.gain.value=depth;o.connect(g);g.connect(param);o.start();return o}
  function buildRain(a,bus){const nodes=[],timers=[];const pink=noiseBuf(a,3,'pink');
    const hiss=a.createGain();hiss.gain.value=.55;const hp=filt(a,'highpass',380),lp=filt(a,'lowpass',4200,.4);hp.connect(lp);lp.connect(hiss);hiss.connect(bus);nodes.push(loopSrc(a,pink,hp));
    const low=a.createGain();low.gain.value=.35;const lp2=filt(a,'lowpass',260);lp2.connect(low);low.connect(bus);nodes.push(loopSrc(a,noiseBuf(a,2.6,'brown'),lp2));
    nodes.push(lfo(a,.06,.12,hiss.gain));
    // giọt lách tách: một đoạn nhiễu rất ngắn dùng lại, qua lọc dải ở cao độ ngẫu nhiên
    const dl=Math.floor(a.sampleRate*.03),db=a.createBuffer(1,dl,a.sampleRate),dd=db.getChannelData(0);for(let i=0;i<dl;i++)dd[i]=(Math.random()*2-1)*Math.exp(-i/(a.sampleRate*.004));
    const drop=()=>{const t=a.currentTime+.02,s=a.createBufferSource(),bp=filt(a,'bandpass',1800+Math.random()*3200,4+Math.random()*6),g=a.createGain();s.buffer=db;g.gain.value=.05+Math.random()*.09;s.connect(bp);bp.connect(g);g.connect(bus);s.start(t);
      timers.push(setTimeout(drop,70+Math.random()*260));if(timers.length>40)timers.splice(0,20)};
    timers.push(setTimeout(drop,300));return {nodes,timers}}
  function buildSnow(a,bus){const nodes=[],timers=[];
    const wind=a.createGain();wind.gain.value=.5;const bp=filt(a,'bandpass',420,.8);bp.connect(wind);wind.connect(bus);nodes.push(loopSrc(a,noiseBuf(a,4,'brown'),bp));
    nodes.push(lfo(a,.07,.32,wind.gain),lfo(a,.031,140,bp.frequency));// đợt gió lên xuống chậm, cao độ gió đổi nhẹ
    const air=a.createGain();air.gain.value=.05;const hp=filt(a,'highpass',3800),lp=filt(a,'lowpass',9000);hp.connect(lp);lp.connect(air);air.connect(bus);nodes.push(loopSrc(a,noiseBuf(a,3,'pink'),hp));
    nodes.push(lfo(a,.11,.035,air.gain));return {nodes,timers}}
  const AMB_LV={rain:.5,snow:.42};
  window.anyenAmbient={
    play(kind,level=1){const a=ambCtx();if(!a||!AMB_LV[kind])return false;const L=AMB.live[kind],peak=AMB_LV[kind]*level,t=a.currentTime;
      if(L){L.bus.gain.cancelScheduledValues(t);L.bus.gain.setValueAtTime(L.bus.gain.value,t);L.bus.gain.linearRampToValueAtTime(peak,t+1.5);clearTimeout(L.kill);L.kill=0;return true}
      const bus=a.createGain();bus.gain.setValueAtTime(0,t);bus.gain.linearRampToValueAtTime(peak,t+2.5);bus.connect(AMB.out);
      AMB.live[kind]=Object.assign({bus},kind==='rain'?buildRain(a,bus):buildSnow(a,bus));return true},
    stop(kind,quick){const L=AMB.live[kind];if(!L||!AMB.ac)return;delete AMB.live[kind];const a=AMB.ac,t=a.currentTime;L.timers.forEach(clearTimeout);L.timers.length=0;
      L.bus.gain.cancelScheduledValues(t);L.bus.gain.setValueAtTime(L.bus.gain.value,t);L.bus.gain.linearRampToValueAtTime(0,t+(quick?.3:1.2));
      setTimeout(()=>{L.nodes.forEach(n=>{try{n.stop();n.disconnect()}catch(e){}});try{L.bus.disconnect()}catch(e){}
        if(!Object.keys(AMB.live).length&&a.state==='running')a.suspend().catch(()=>{})},quick?600:1700)},
    stopAll(quick){Object.keys(AMB.live).forEach(k=>this.stop(k,quick))},
    get playing(){return Object.keys(AMB.live)}};
  document.addEventListener('visibilitychange',()=>{if(!AMB.ac)return;if(document.hidden)AMB.ac.suspend().catch(()=>{});else if(Object.keys(AMB.live).length)AMB.ac.resume().catch(()=>{})});

  // ---------- Âm thanh Rừng Yên ----------
  const KEY='anyen-forest-sound';
  const MODES={
    music:{icon:'🎶',label:'Nhạc thiền nhẹ nhàng',say:'🎶 Nhạc thiền nhẹ nhàng'},
    rain:{icon:'🌧',label:'Tiếng mưa',say:'🌧 Tiếng mưa rơi trên tán thông. Thở chậm theo từng giọt.'},
    bell:{icon:'🔔',label:'Thỉnh thoảng tiếng chuông',say:'🔔 Thỉnh thoảng một tiếng chuông, cách nhau chừng một phút'},
    silent:{icon:'🔇',label:'Im lặng hoàn toàn',say:'🔇 Im lặng hoàn toàn: tắt mọi âm thanh ở cả ba vùng. Chỉ còn tiếng lòng mình.'}
  };
  const ORDER=['music','rain','bell','silent'];
  let mode='music';try{const s=localStorage.getItem(KEY);if(MODES[s])mode=s}catch(e){}
  const eff=()=>quiet?'silent':mode;
  function paint(){window.dispatchEvent(new CustomEvent('anyen-sound-ui'))}
  // ---------- Web Audio ----------
  let ac=null,master=null,verbIn=null,live=null;
  function unlock(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.85;master.connect(ac.destination);
        // Vang nhẹ: hai đường delay có phản hồi, lọc bớt âm cao cho mềm.
        verbIn=ac.createGain();verbIn.gain.value=.5;[[.37,.42],[.53,.36]].forEach(([t,fb])=>{const d=ac.createDelay(2),g=ac.createGain(),lp=ac.createBiquadFilter();d.delayTime.value=t;g.gain.value=fb;lp.type='lowpass';lp.frequency.value=1600;verbIn.connect(d);d.connect(lp);lp.connect(g);g.connect(d);lp.connect(master)})}
      if(ac.state==='suspended')ac.resume()}catch(e){ac=null}return ac}

  function tone(bus,freq,t0,{attack=.6,decay=4.5,gain=.05,type='sine'}={}){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;o.detune.value=(Math.random()-.5)*5;
    g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(gain,t0+attack);g.gain.exponentialRampToValueAtTime(.0001,t0+attack+decay);
    o.connect(g);g.connect(bus);o.start(t0);o.stop(t0+attack+decay+.05);return o}

  function bowl(bus,t0,base){// chuông xoay: các bồi âm không điều hòa, ngân dài, có tiếng dùi gõ mềm
    [[1,.11,9],[2.01,.05,7.5],[2.96,.03,6],[4.1,.016,4.5],[5.77,.008,3.2]].forEach(([m,a,d],i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(base*m,t0);
      o.frequency.exponentialRampToValueAtTime(base*m*(1+(i%2?.0012:-.0012)),t0+3);g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(a,t0+.012+i*.003);g.gain.exponentialRampToValueAtTime(.0001,t0+d);
      o.connect(g);g.connect(bus);o.start(t0);o.stop(t0+d+.05)});
    const len=Math.floor(ac.sampleRate*.06),buf=ac.createBuffer(1,len,ac.sampleRate),dt=buf.getChannelData(0);for(let i=0;i<len;i++)dt[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.01));
    const s=ac.createBufferSource(),lp=ac.createBiquadFilter(),h=ac.createGain();s.buffer=buf;lp.type='lowpass';lp.frequency.value=900;h.gain.value=.03;s.connect(lp);lp.connect(h);h.connect(bus);s.start(t0)}

  function newBus(peak){const st={timers:[],nodes:[],bus:ac.createGain()};const t=ac.currentTime;st.bus.gain.setValueAtTime(0,t);st.bus.gain.linearRampToValueAtTime(peak,t+2.5);st.bus.connect(master);st.bus.connect(verbIn);return st}
  function startMusic(){const st=newBus(1),bus=st.bus;
    // Nhạc thiền thư thái, KHÔNG có tiếng chuông (chuông là lựa chọn riêng): nền pad ấm chuyển hợp âm rất chậm
    // (Rê maj7 → Si thứ 7 → Sol maj7 → La sus), giai điệu ngũ cung thưa, nốt mềm như đàn hạc, lọc thấp cho dịu tai.
    const pad=ac.createGain(),lp=ac.createBiquadFilter(),lfo=ac.createOscillator(),lfoG=ac.createGain();pad.gain.value=.045;lp.type='lowpass';lp.frequency.value=700;lp.Q.value=.3;
    lfo.frequency.value=.05;lfoG.gain.value=.015;lfo.connect(lfoG);lfoG.connect(pad.gain);pad.connect(lp);lp.connect(bus);lfo.start();st.nodes.push(lfo);
    const CH=[[73.42,146.83,220,277.18,369.99],[61.74,123.47,185,220,293.66],[49,98,146.83,246.94,293.66],[55,110,164.81,220,293.66]];
    const voices=CH[0].map((f,k)=>{const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain();o.type=k<2?'sine':'triangle';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*1.003;g.gain.value=[.9,.55,.32,.2,.14][k];o.connect(g);o2.connect(g);g.connect(pad);o.start();o2.start();st.nodes.push(o,o2);return [o,o2]});
    let ci=0;const chord=()=>{if(live!==st)return;ci=(ci+1)%CH.length;const t=ac.currentTime;voices.forEach(([o,o2],k)=>{const f=CH[ci][k];o.frequency.cancelScheduledValues(t);o2.frequency.cancelScheduledValues(t);o.frequency.setValueAtTime(o.frequency.value,t);o2.frequency.setValueAtTime(o2.frequency.value,t);o.frequency.linearRampToValueAtTime(f,t+4);o2.frequency.linearRampToValueAtTime(f*1.003,t+4)});st.timers.push(setTimeout(chord,16000))};
    st.timers.push(setTimeout(chord,16000));
    const harp=(f,t,g)=>{tone(bus,f,t,{attack:.03,decay:3.6,gain:g,type:'triangle'});tone(bus,f*2,t,{attack:.02,decay:1.6,gain:g*.25})};
    const scale=[293.66,329.63,369.99,440,493.88,587.33,659.25,739.99];let last=3;
    const step=()=>{if(live!==st)return;const t=ac.currentTime+.05;let i=Math.max(0,Math.min(scale.length-1,last+Math.round((Math.random()-.5)*3)));last=i;
      harp(scale[i],t,.03);if(Math.random()<.35)harp(scale[Math.max(0,i-2)],t+.7,.02);if(Math.random()<.2)harp(scale[Math.min(scale.length-1,i+1)],t+1.4,.018);
      st.timers.push(setTimeout(step,3000+Math.random()*3500))};
    st.timers.push(setTimeout(step,2000));return st}

  function startBell(){const st=newBus(1.05);const bases=[196,174.61,220];let n=0;
    const ring=()=>{if(live!==st)return;bowl(st.bus,ac.currentTime+.05,bases[n++%bases.length]);st.timers.push(setTimeout(ring,45000+Math.random()*45000))};
    st.timers.push(setTimeout(ring,400));return st}

  function startRain(){const st={timers:[],nodes:[],bus:ac.createGain(),amb:'rain'};window.anyenAmbient.play('rain',1);return st}
  function stopLive(){if(!live)return;const st=live;live=null;st.timers.forEach(clearTimeout);if(st.amb){window.anyenAmbient.stop(st.amb);return}
    if(ac){const t=ac.currentTime,g=st.bus.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.8)}
    setTimeout(()=>{st.nodes.forEach(o=>{try{o.stop();o.disconnect()}catch(e){}});try{st.bus.disconnect()}catch(e){}},2500)}

  function inForest(){const c=document.body.classList;return c.contains('immersive')&&!c.contains('yen-bay')&&!c.contains('room-open')&&!c.contains('orchid-open')&&!c.contains('kat-chant')&&!document.hidden}
  let liveMode=null,restT=0;
  function restLater(){clearTimeout(restT);restT=setTimeout(()=>{if(ac&&!liveMode&&ac.state==='running')ac.suspend().catch(()=>{})},3000)}// nghỉ hẳn khi im lặng, đỡ tốn pin
  function sync(){const want=inForest()&&eff()!=='silent'?mode:null;if(want===liveMode&&(!want||live))return;
    stopLive();liveMode=null;if(!want){restLater();return}if(!unlock())return;
    if(window.LangYenAudio)window.LangYenAudio.claim('forest');// tắt mưa nhẹ / nhạc nhịp thở / YouTube của trang chủ nếu đang phát
    live=want==='music'?startMusic():want==='rain'?startRain():startBell();liveMode=want}

  function setMode(m){if(!MODES[m])return;mode=m;try{localStorage.setItem(KEY,m)}catch(e){}window.anyenQuiet.set(m==='silent');if(m!=='silent')unlock();sync();paint();
    const zh=document.getElementById('zenHint');if(zh)zh.textContent=MODES[m].say;return MODES[m]}
  function cycle(){const i=ORDER.indexOf(eff());return setMode(ORDER[(i+1)%ORDER.length])}

  // Trình duyệt điện thoại chỉ cho phát âm thanh sau một lần chạm: thử lại ở mỗi lần chạm nếu đang chờ phát.
  document.addEventListener('pointerdown',()=>{if(eff()!=='silent'&&inForest()&&(!ac||ac.state!=='running')){unlock();sync()}},true);
  window.addEventListener('anyen-3d-enter',()=>{if(eff()!=='silent')unlock();sync()});
  window.addEventListener('anyen-3d-exit',sync);window.addEventListener('anyen-quiet',()=>{sync();paint()});
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend().catch(()=>{});else if(liveMode)ac.resume().catch(()=>{})}sync()});
  window.addEventListener('pagehide',()=>{stopLive();liveMode=null;window.anyenAmbient.stopAll(true)});
  window.anyenForestSound={get mode(){return eff()},get info(){return MODES[eff()]},get playing(){return liveMode},get state(){return ac?ac.state:'none'},set:setMode,cycle};
  paint();
})();
