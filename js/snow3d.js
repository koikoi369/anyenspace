// LÀNG YÊN · Xứ Yên · Arctic Wonderland (vùng tuyết Bắc Âu kiểu Lapland, mùa Giáng sinh). Mô-đun riêng, tải lười khi bấm "Khám phá Xứ Yên".
// Tự chứa: một lớp toàn màn hình với canvas, cảnh, camera và nhân vật riêng; không đụng tới Rừng Yên hay Vịnh Yên.
// Bố cục theo bản đồ minh hoạ "Xứ Yên" (27/11): cổng gỗ Xứ Yên phía trước, Làng Lapland ở giữa quanh cây thông lớn, sáu khu đánh số,
// cộng thêm Chùa Tuyết Yên trên núi ở góc trên bên trái (tây bắc). 1 đơn vị = 1 m, -z là phía bắc.
//   Cổng (0,96) → Làng Lapland, cây thông lớn (0,30) → đường lên núi, bậc đá tới chùa (-72,-112)
//   1 Rừng Kính: lều kính vòm dọc bờ bắc Hồ Băng, nằm nhìn cực quang · 6 Hồ Băng & Xe Trượt phía đông (78,40)
//   3 Rừng Thông & Husky phía tây (-100,-15) · 4 Khu Vui Chơi Giáng Sinh phía tây nam (-32,64) · 5 Trang Trại Tuần Lộc phía đông bắc (56,-40)
// Tư liệu: apukkaresort.fi (lều kính Aurora/Kammi nhìn trời 360°, husky, xe trượt qua hồ băng), wherethesoulswander.com,
// trangantravel.com.vn (săn cực quang Lapland), laits.utexas.edu (lều kota, lavvu của người Sámi).

const ZONES=[
  {id:'don',n:'',name:'Cổng Xứ Yên',icon:'⛩',x:14,z:110,ml:[62,6],cam:[0,-1],note:'Hít một hơi lạnh trong lành, thở ra thật chậm.'},
  {id:'rungkinh',n:'1',name:'Rừng Kính',icon:'✨',x:110,z:0,ml:[0,-46],cam:[1,0],note:'Lều kính ven hồ giữa rừng thông, nằm ngắm sao và cực quang.'},
  {id:'lang',n:'2',name:'Làng Lapland',icon:'🏡',x:22,z:76,ml:[-70,0],cam:[-.4,-1],note:'Nhà gỗ, chợ đêm, ẩm thực ấm quanh cây thông lớn.'},
  {id:'rung',n:'5',name:'Rừng Thông & Husky',icon:'🐕',x:12,z:-4,cam:[0,-1],note:'Xe chó kéo dạo giữa rừng tuyết.'},
  {id:'vuichoi',n:'3',name:'Khu Vui Chơi Giáng Sinh',icon:'🎠',x:-58,z:58,ml:[-40,24],cam:[0,-1]/* 03/12 tối: tới khu vui chơi thì đứng phía nam bếp lửa, nhìn lên thấy cả khu (cũ: -30,36, nhìn về nam) */,note:'Vòng quay, ngựa gỗ, hoạt động Noel.'},
  {id:'truotbang',n:'4',name:'Hồ Trượt Băng',icon:'⛸️',x:-18.1,z:75.5,cam:[0.26,0.97]/* 05/12 chiều: đứng trước cổng gỗ mép bắc sân băng, nhìn vào sân (cũ: -20,80) */,note:'Sân băng nhỏ trước làng, trượt chậm cùng gia đình.'},
  {id:'tuanloc',n:'6',name:'Trang Trại Tuần Lộc',icon:'🦌',x:92,z:118,cam:[1,0],note:'Gặp tuần lộc, cho ăn, tìm hiểu văn hoá Sámi.'},
  {id:'hobang',n:'7',name:'Hồ Băng Lớn',icon:'❄️',x:30,z:14,ml:[60,24],cam:[1,-.1],note:'Xe trượt lướt chậm trên mặt hồ soi bóng cực quang.'},
  {id:'dinh',n:'9',name:'Đỉnh Tuyết Yên',icon:'⛷️',x:100,z:-36,cam:[0,-1],note:'Khu trượt tuyết trên núi, ngắm toàn cảnh Xứ Yên.'},
  {id:'chua',n:'8',name:'Chùa Tuyết Yên',icon:'🪷',x:-46,z:-76,cam:[-.6,-1],note:'Chùa tròn ba tầng mái tuyết, Phật ngồi vàng trong chánh điện, Phật đứng trắng ngoài trời.'}];
const LAKE={x:108,z:46,rx:54,rz:24,rot:-.42},RINK={x:-14,z:91,rx:9.5,rz:9.5}/* 05/12 (người dùng vẽ): sân băng cùng rào, cổng, hàng chờ dời xuống khoảng tuyết trống phía đông nam, chỗ bếp lửa lối vào cũ, cổng gỗ quay ra lối từ Cổng Xứ Yên (cũ: -24,62) *//* 03/12 (người dùng dặn): sân băng cùng hội chợ nhích 6 m về phía nam (cũ: -24,56) *//* 02/12 (người dùng dặn): trục chính đông sang tây: cây thông lớn, sân băng, cây thông ước nguyện (cũ: -17,90) *//* 28/11: lùi sân trượt băng xa cổng đỏ cho quảng trường rộng (cũ: -12,83); sau đó thu nhỏ lại (bán kính 13 → 11 → 9,5 m) */,ICE_Y=-.12,HILL={x:-72,z:-112,r:40,h:16},STAIR={x:-48,z:-80};
const RSH=a=>1;/* sân băng tròn đều như sân thật */
const LSH=a=>1+.2*Math.sin(2*a+.7)+.15*Math.sin(3*a+2.1)+.09*Math.sin(5*a+1.3)+.07*Math.sin(4*a+.4);/* bờ hồ uốn lượn tự nhiên */
const LC=Math.cos(LAKE.rot),LS=Math.sin(LAKE.rot),LW=(u,v)=>[LAKE.x+u*LC-v*LS,LAKE.z+u*LS+v*LC];
const lakeShore=(a,off,k)=>{const R=LSH(a)*(k||1),[bx,bz]=LW(Math.cos(a)*R*LAKE.rx,Math.sin(a)*R*LAKE.rz),dx=bx-LAKE.x,dz=bz-LAKE.z,l=Math.hypot(dx,dz);return [bx+dx/l*off,bz+dz/l*off]};
const ISLE=(()=>{const [x,z]=LW(-20,-2);return {x,z,r:7}})();
// 29/11 (người dùng dặn): bệ tròn đá trên đảo, bậc đá bao thành vòng tròn quanh bệ để lên từ mọi phía, ngồi trên bậc ngắm cảnh hồ.
const IPL=(()=>{const fa=Math.atan2(-.3,-.95);return {x:ISLE.x+Math.cos(fa)*1.2,z:ISLE.z+Math.sin(fa)*1.2,fa,R:[3.4,4.05,4.7],T:[.75,.49,.25]/* bán kính ngoài và mặt trên (so với mặt đảo) của bệ, bậc 1, bậc 2 */}})();
const IGLOOS=[[-1.1,4],[-.62,17],[.28,2]].map(([a,o])=>lakeShore(a,o));/* Lều Rừng Thông · Lều Đồi Tuyết · Lều Bờ Hồ */
const toLake=([x,z],d)=>{const dx=LAKE.x-x,dz=LAKE.z-z,l=Math.hypot(dx,dz);return [x+dx/l*d,z+dz/l*d]};
{const z=ZONES.find(q=>q.id==='rungkinh'),[x0,z0]=IGLOOS[1],[x1,z1]=toLake(IGLOOS[1],12);z.x=x1;z.z=z1;z.cam=[x0-x1,z0-z1]}
const PIER=(()=>{const a=lakeShore(2.95,0),b=toLake(a,9);return [a,b]})();/* cầu gỗ bờ tây, xuất phát xe trượt */
// Tuyến xe trượt băng: vòng khép kín cách bờ 6 m, chạy theo một chiều. 3 bến đậu sát bờ tây, chỗ cầu tàu cũ (đã bỏ cầu tàu).
const SLOOP=Array.from({length:240},(_,i)=>{const a=Math.PI-i/240*Math.PI*2,da=Math.atan2(Math.sin(a-.5),Math.cos(a-.5));return [...lakeShore(a,-6-6.5*Math.exp(-Math.pow(da/.13,2))),a]});/* 28/11: đoạn bờ đông trước Nhà Mái Cỏ lượn ra xa bờ thêm, xe không chạy xuyên nhà và hiên */
const SDOCK=[2.84,2.95,3.06].map(a=>({a,p:lakeShore(a,-2.2),m:lakeShore(a,-6)}));
const SKI={x:114.7,z:-141.7,r:92,h:50},WARM={x:114.7,z:-143.7,ry:0}/* 29/11: Nhà Ấm tròn trên đỉnh núi, cửa quay xuống dốc trượt */,WARM_BENCH={x:114.7,z:-143.7+12,a:-1.2}/* 29/11: ghế đá nhỏ trước cửa Nhà Ấm (cách tâm nhà 12 m, chừa lối từ ga cáp treo sang cổng trượt), mặt ghế nhìn chếch xuống thung lũng phía cáp treo để camera sau lưng nằm ngoài mái nhà */,SKIRUN=[[123.7,-130.7],[128.3,-119.7],[124,-107.8],[112.7,-97.8],[109.3,-86.9],[116,-75.9],[118.7,-63.9],[109.3,-52],[96,-44]]/* 29/11: một đường trượt chữ S từ đỉnh cạnh Nhà Ấm xuống chân núi, bên phải cáp treo */,SKIRUNS=[SKIRUN],LIFT=[[78,-60],[104.7,-133.7]];
/* 29/11 (người dùng dặn): vẽ lại tuyến xe husky: một vòng khép kín trên nền đất bằng của rừng thông phía tây trại, không leo sườn núi, không lại gần đồi chùa hay núi trượt tuyết, không qua nhà cáp treo.
   Các đoạn thẳng dài nối nhau bằng khúc quẹo cong (đường cong bậc hai, lùi HKR m trước góc), không có góc nhọn hay quay đầu. Ra cửa rào bắc của bãi, về cửa rào nam.
   30/11 (người dùng dặn): xe husky đậu trên sân lát đá ngay trước Chuồng Chó (chỗ cũ có cổng gỗ mái tuyết và hàng cọc dây thừng, nay bỏ), xuất phát và về đúng chỗ này, không đi qua bãi tròn rào gỗ nữa. */
const HKP=[6.4,-6.5],HKR=16,HL=(()=>{const C=[HKP,[8.6,-52.9],[-45,-60],[-100,-52],[-100,10],[12,9]],L=[C[0]];
  for(let i=1;i<=C.length;i++){const a=C[i-1],c=C[i%C.length],b=C[(i+1)%C.length];if(i===C.length){L.push(c);break}const la=Math.hypot(c[0]-a[0],c[1]-a[1]),lb=Math.hypot(b[0]-c[0],b[1]-c[1]),d=Math.min(HKR,la*.45,lb*.45),
    p=[c[0]+(a[0]-c[0])/la*d,c[1]+(a[1]-c[1])/la*d],q=[c[0]+(b[0]-c[0])/lb*d,c[1]+(b[1]-c[1])/lb*d],n=Math.max(4,Math.ceil(d*1.6/3));for(let k=0;k<=n;k++){const t=k/n,u=1-t;L.push([u*u*p[0]+2*u*t*c[0]+t*t*q[0],u*u*p[1]+2*u*t*c[1]+t*t*q[1]])}}
  return L})();
const HTRAILS=[[[14,96],[33,88],[45,74],[46,58],[44,40],[40,18],[27,-4],[10.5,0]],/* lối từ phía đông làng nhập vào tuyến husky ngay trước chỗ xe đậu ở Chuồng Chó */[[26,-4],[70,8],[110,4],[140,-2],[176,-2]],[[40.8,54],[24.8,53]],HL];/* vết xe in trên nền tuyết, cây thông không mọc trên đường */
const HUSKY={x:10,z:-50,rx:1,rz:1};
const along=(pts,closed,u)=>{const P=closed?[...pts,pts[0]]:pts;let tot=0;const L=[];for(let i=0;i+1<P.length;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);L.push(l);tot+=l}
  let d=((u%1)+1)%1*tot;if(!closed&&u>=1)d=tot;for(let i=0;i<L.length;i++){if(d<=L[i]||i===L.length-1){const t=Math.min(1,d/L[i]),a=P[i],b=P[i+1];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1])]}d-=L[i]}};
const FARM={x:122,z:116,r:14}/* 28/11: dời trang trại tuần lộc xuống phía nam, xa bờ hồ cho thoáng (cũ: 142,88) */,TREE={x:10,z:56},FUN={x:-58,z:46},RH={x:-80,z:40}/* 04/12 (người dùng dặn): cả cụm khu vui chơi kéo xuống gần hội chợ, mở về phía hội chợ; khoảng cách giữa các hạng mục giữ như bản 03/12 tối (cũ: FUN -62,36, RH -84,30, CAR -42,30, WHEEL -62,18, FIRE2 -62,36, STG -84,52, SMB -44,48) *//* 03/12 tối (người dùng dặn): cả khu vui chơi dời về phía tây nam, bố trí rộng: bếp lửa ở giữa, đu quay phía bắc (rời khỏi đường xe husky), rạp xiếc phía tây, ngựa gỗ phía đông, sân khấu phía tây nam, khu đắp người tuyết phía đông nam; mỗi hạng mục cách bếp lửa 12 đến 27 m (cũ: FUN -32,16, RH -44,12, WHEEL -25,7, CAR -18,19, FIRE2 -31,22, STG -54,25 ry 1.7, SMB -36,46) *//* 02/12 tối (người dùng duyệt bản đồ số 8): khu vui chơi lên dãy phía bắc trục chính, sân khấu giữa rạp xiếc và gian hàng (cũ: FUN -38,105, RH -58,94) *//* 02/12: cả khu vui chơi dời xuống phía nam trục chính, giữ nguyên bố cục bên trong (cũ: FUN -44,43, RH -58,32) *//* 29/11 (người dùng dặn, theo ảnh mẫu): rạp xiếc vào giữa khu vui chơi, sân khấu bên trái, vòng quay phía sau bên phải, ngựa gỗ phía trước bên phải, đống lửa ở giữa phía trước *//* 28/11 tối: lùi Nhà Ấm tròn ra xa để hội chợ 9 gian rộng hơn (cũ: -64,55) */,CAR={x:-36,z:40},WHEEL={x:-58,z:28},FIRE2={x:-56,z:48},STG={x:-82,z:60,ry:Math.atan2(26,-12)}/* sân khấu gỗ rèm đỏ bên trái rạp xiếc */;
const HOME=(()=>{const [x,z]=lakeShore(.9,15)/* 29/11 (người dùng dặn): lùi nhà xa Hồ Băng Lớn (cũ: .65, 9 m), hiên và trước cửa đứng trên nền tuyết; dịch nhẹ về nam dọc bờ để tránh chân núi đá phía đông nam */;const ry=Math.atan2(-46-x,-76-z),c=Math.cos(ry),sn=Math.sin(ry),dw=(lx,lz)=>[x+lx*c+lz*sn,z-lx*sn+lz*c];return {x,z,ry,d:dw(3.6,1.2),o:dw(19,1.2)}})();
const homeClear=(x,z)=>{if(Math.hypot(x-HOME.x,z-HOME.z)<15)return true;const [ax,az]=HOME.d,[bx,bz]=HOME.o,dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-dx*t,z-az-dz*t)<6};/* chừa sân trước cửa nhà và tầm camera khi ra cửa *//* Nhà Mái Cỏ Riêng (Tư Gia): bờ đông Hồ Băng Lớn, hiên nhà nhìn qua hồ về đồi chùa tượng Phật (người dùng chọn 28/11) */
const KOTA={x:-52.5,z:-74,R:4.1},SNOWMAN={x:-52,z:82}/* 03/12 tối (người dùng dặn): cả vòng gian hàng và cây thông ước nguyện dời thêm 20 m về phía nam, chừa chỗ cho khu vui chơi rộng ra; cổng chào nhìn sang bếp lửa lối vào (cũ: -52,62) *//* 03/12 (người dùng dặn): cả vòng gian hàng và cây thông ước nguyện nhích 6 m về phía nam (cũ: -52,56) *//* 02/12: lên trục chính, phía tây sân băng (cũ: -54,86) *//* tâm hội chợ, nay là chỗ Cây thông ước nguyện */,WT={h:9.6,R:3.2,base:.62,sr(u){return Math.max(.14,this.R*(1-u/(this.h-.5))+.06)}}/* Cây thông ước nguyện: cao, bán kính gốc, bán kính tán ở độ cao u tính từ chân tán *//* 29/11 (người dùng chốt): hội chợ về lại chỗ cũ bên trái (phía tây) sân trượt băng */,FA=0/* cổng chào mở về phía đông, nhìn sang sân trượt băng */,FD=[Math.cos(FA),Math.sin(FA)],SMB={x:-31,z:64}/* 05/12 chiều (người dùng vẽ): khu đắp người tuyết dời vào chỗ bếp lửa (cũ: -42,60) *//* 03/12 (người dùng dặn, theo ảnh): khu đắp người tuyết dời sang khoảng tuyết trống phía bắc cổng hội chợ, giữa vòng gian hàng, sân băng và rạp xiếc (cũ: -38,70, sát gian Ann Candle) *//* 02/12 tối (người dùng dặn): trung điểm cây thông ước nguyện và bếp lửa lối vào *//* 02/12: theo khu vui chơi xuống phía nam (cũ: -32,40) *//* 29/11 (người dùng dặn, theo ảnh mẫu): bãi đắp người tuyết về khu vui chơi, giữa vòng quay và ngựa gỗ *//* bãi đắp người tuyết dưới chân cây thông trung tâm, phía đông nam */,ARCH=(()=>{const ry=Math.atan2(-22-TREE.x,61-TREE.z)/* hướng về bếp lửa FIREC (-22,61), khai báo phía dưới */,r=24.4;/* 05/12 chiều (người dùng vẽ): cổng đỏ đứng ngang lối mòn dây đèn từ bếp lửa vào vòng đường cây thông lớn (cũ: ry -.54, cạnh sân băng) */return {x:TREE.x+Math.sin(ry)*r,z:TREE.z+Math.cos(ry)*r,ry}})()/* 05/12 (người dùng vẽ): cổng đỏ Xứ Yên cùng người tuyết nhỏ, hai cây thông nhỏ dời sang phải, ra mép nam vòng đường trước cây thông lớn (cũ: -10,70) *//* 03/12 (người dùng dặn): cổng đỏ Xứ Yên dời ra sát mép ngoài vòng đường quanh cây thông lớn, phía tây nam, lối vào quảng trường; mặt cổng quay ra ngoài, lối đi xuyên cổng hướng thẳng vào cây thông (cũ: -24,72, ry 0, phía nam sân băng) */,RGA=Math.atan2(61-RINK.z,-22-RINK.x)/* 05/12 chiều (người dùng vẽ): cổng gỗ sân băng ra mép bắc, quay về bếp lửa (-22,61) và lối mòn dây đèn (cũ: hướng Cổng Xứ Yên 14,98) *//* cổng gỗ sân trượt băng giữ ở mép nam sân (trước đây quay theo cổng đỏ) */,archW=(lx,lz)=>[ARCH.x+Math.cos(ARCH.ry)*lx+Math.sin(ARCH.ry)*lz,ARCH.z-Math.sin(ARCH.ry)*lx+Math.cos(ARCH.ry)*lz];/* cổng đỏ Giáng sinh */
// Làng Lapland xếp lại theo tấm 10: nhà quây vòng cung phía bắc và đông cây thông lớn, quay mặt về cây thông và hồ trượt băng;
// vòng trong bán kính 22 m, vòng ngoài 38 m đặt đúng khe giữa hai nhà vòng trong để có đường đi thẳng từ quảng trường ra.
// 28/11 (người dùng dặn): nhà chính đổi chỗ với nhà chữ A (nhà chính sang -29°, nhà chữ A về chính bắc); cửa hàng lưu niệm lùi xa về sau (29 → 47 m) cho quảng trường thoáng. Cửa hàng lưu niệm kéo lại gần cây thông một chút (47 → 38 m, -62°), vẫn cách vòng ngựa gỗ. Sau cùng (người dùng chốt): nhà chính kéo lại gần cây thông trung tâm (-25°, 36 m), nhà chữ A dời sang phải (15°, 40 m) để không bị che.
// 28/11 khuya (người dùng dặn): bỏ cửa hàng lưu niệm gần cây thông, sau vòng ngựa gỗ; lối đi, đèn, trang trí, va chạm của nó đi theo VH nên cũng mất.
// 29/11 (người dùng dặn): xếp đều các nhà quanh cây thông trung tâm. Mặt tiền mọi nhà cùng cách cây thông VFRONT m (vòng mặt tiền),
// tâm nhà lùi ra thêm nửa chiều sâu (nhà chính sâu nên tâm xa hơn, nhưng cửa vẫn nằm đúng vòng); các nhà cách đều nhau VSTEP độ, cửa quay thẳng vào cây thông.
// Vòng cung nửa phía bắc, từ tây bắc (cạnh khu vui chơi) sang đông bắc: phía nam là cổng đỏ và sân băng; phía đông đường ven Hồ Băng Lớn
// chạy sát quảng trường (gần nhất 28 m ở hướng 94°, rồi chạy thẳng ra theo hướng 105°) nên nhà cuối dừng ở 67°, mở tầm nhìn từ quảng trường ra hồ.
// Nhà chính có tháp đứng thứ hai, gần chỗ cũ (-25°). Lối đi, dải đèn, trang trí, va chạm, ống khói, xe trao Yên đều tính theo VH.
// [rộng, sâu, cao, màu, loại], thứ tự từ tây sang đông
// 29/11 chiều (người dùng dặn): nhà chữ A rời quảng trường, dời ra bãi tuyết giữa bếp lửa và Hồ Băng Lớn, thu nhỏ còn khoảng 70% (AFR).
// Bốn nhà còn lại dãn đều trên cùng vòng cung (nhà chính lùi sang tây -40°, nhà cuối vẫn dừng 67°), mỗi nhà cách nhau gần 36° thay vì 31°.
const VFRONT=23,VSTEP=35.7,VA0=-40;
/* 02/12 (người dùng dặn): đổi chỗ Nhà Ông Già Noel và Xưởng Quà Tặng; VSLOT là vị trí trên vòng cung (0 = phía tây) */
const VSLOT={workshop:0,main:1,bakery:2,fire:3};
/* 02/12 (người dùng dặn): Xưởng Quà Tặng lùi ra xa và dạt sang tây để không che Nhà Ông Già Noel: [độ lệch góc, lùi thêm m] */
const VOFF={workshop:[-9,5]};
const VH=[[9,19.8,4.4,'#c99d70','main'],[8,7.5,3.4,'#b8906a','workshop'],[8.5,8,3.6,'#c99d70','bakery'],[7.5,7.5,3.4,'#b8906a','fire']].map(([w,d,h,col,k])=>{const a=(VA0+VSLOT[k]*VSTEP+(VOFF[k]||[0])[0])*Math.PI/180,r=VFRONT+d/2+((VOFF[k]||[0,0])[1]),x=TREE.x+Math.sin(a)*r,z=TREE.z-Math.cos(a)*r,ry=Math.atan2(TREE.x-x,TREE.z-z);return {a,r,x,z,ry,w,d,h,col,k}});
const AFR=(()=>{const x=34,z=70.5;return {x,z,ry:Math.atan2(TREE.x-x,TREE.z-z),w:5,d:5.6,h:2.4,col:'#a8805c',k:'aframe'}})(),VHA=[...VH,AFR];/* nhà chữ A bên Hồ Băng Lớn, cách mép đường husky và đường ven hồ hơn 10 m. 30/11 (người dùng dặn): cửa và hiên quay thẳng về cây thông trung tâm như các nhà quanh quảng trường */
// 30/11 (người dùng dặn): bỏ cột biển chỉ đường ở đầu lối đi phía nam quảng trường, đống lửa quảng trường dời về đúng chỗ cột biển (lệch sang tây vài mét, nằm trong góc giữa vòng đường quanh cây thông và lối đi phía nam, ghế ván không lấn mặt đường)
const FIREC={x:-22,z:61}/* 05/12 chiều (người dùng vẽ): bếp lửa nhường chỗ cho khu đắp người tuyết, dời sang phải trên lối mòn dây đèn về cây thông lớn (cũ: -31,64) *//* 05/12 (người dùng vẽ): bếp lửa buông bỏ dời lên mép tây chỗ sân băng cũ, gần cổng chào hội chợ (cũ: -24,84) *//* 02/12 tối: bếp lửa lối vào, phía nam cổng đỏ (cũ: cây thông lớn +3, +24.8) */;
const SMF=(()=>{const dx=FIRE2.x-SMB.x,dz=FIRE2.z-SMB.z,l=Math.hypot(dx,dz);return {dx:dx/l,dz:dz/l}})()/* 03/12 tối: đứng phía bếp lửa giữa khu vui chơi nhìn vào khu đắp, phía sau là hội chợ *//* 03/12: khu đắp người tuyết quay về phía nam (lối từ cổng hội chợ): đứng phía nam nhìn lên, rạp xiếc phía sau, phải màn hình là phía đông */,LP=(r,f)=>[SMB.x+SMF.dz*r-SMF.dx*f,SMB.z-SMF.dx*r-SMF.dz*f];/* khu đắp người tuyết: hệ trục theo hướng camera nhìn về Nhà Ông Già Noel. r: sang phải màn hình, f: ra xa camera */
const CHIMNEYS=[];/* miệng ống khói 5 nhà trên tuyến xe trao Yên */
const VRING=19,VPATH=[Array.from({length:49},(_,i)=>[TREE.x+Math.cos(i/48*Math.PI*2)*VRING,TREE.z+Math.sin(i/48*Math.PI*2)*VRING]),
  ...VH.map(v=>{const dx=Math.sin(v.ry)*(v.d/2+.6),dz=Math.cos(v.ry)*(v.d/2+.6);return [[v.x+dx,v.z+dz],[TREE.x+Math.sin(v.a)*VRING,TREE.z-Math.cos(v.a)*VRING]]})];
const FG2=(()=>{const a=Math.atan2(FIRE2.z-SNOWMAN.z,FIRE2.x-SNOWMAN.x),r=20.5;return {a,x:SNOWMAN.x+Math.cos(a)*r,z:SNOWMAN.z+Math.sin(a)*r}})()/* 04/12: lối đá phía bắc của hội chợ, hướng về bếp lửa giữa khu vui chơi (cổng ở đây đã bỏ 05/12) */,FGA=FG2.a/2,FGD=[Math.cos(FGA),Math.sin(FGA)]/* 05/12 (người dùng dặn, theo ảnh): chỉ còn một cổng chào hội chợ, ở giữa cung phía trước vòng lối đá (giữa lối bếp lửa lối vào và lối bắc), quay ra người tuyết lớn và khu vui chơi */;
const PLAYP=(()=>{const R=6.5,sp=(tx,tz)=>{const dx=tx-FIRE2.x,dz=tz-FIRE2.z,l=Math.hypot(dx,dz);return [[FIRE2.x+dx/l*R,FIRE2.z+dz/l*R],[tx,tz]]},cd=Math.atan2(FIRE2.x-RH.x,FIRE2.z-RH.z),c=Math.cos(STG.ry),sn=Math.sin(STG.ry);
  return [Array.from({length:37},(_,i)=>[FIRE2.x+Math.cos(i/36*Math.PI*2)*R,FIRE2.z+Math.sin(i/36*Math.PI*2)*R]),sp(RH.x+Math.sin(cd)*10.6,RH.z+Math.cos(cd)*10.6),sp(STG.x+sn*12.2,STG.z+c*12.2),sp(WHEEL.x,WHEEL.z+6.4),sp(CAR.x-5,CAR.z+6),sp(SMB.x+SMF.dx*5,SMB.z+SMF.dz*5),sp(FG2.x,FG2.z)/* 04/12: lối từ cổng bắc hội chợ lên bếp lửa khu vui chơi */]/* 02/12: lối lên trục chính (giữa sân băng và cổng hội chợ) và lối chéo qua cổng đỏ vào quảng trường cây thông */})();/* 29/11 (theo ảnh mẫu): lối lát đá khu vui chơi, vòng quanh bếp lửa giữa khu, toả ra rạp xiếc, sân khấu, vòng quay, bãi đắp người tuyết, ngựa gỗ, xuống hội chợ và sang quảng trường cây thông */
const PATHS=[[[14,98],[17,80],[12.5,71]],[[14,98],[2,84],[-8,78],[RINK.x+Math.cos(RGA)*(RINK.rx+3.5),RINK.z+Math.sin(RGA)*(RINK.rx+3.5)],[FIREC.x+.6,FIREC.z+3]]/* 05/12 chiều: lối từ Cổng Xứ Yên vòng lên cổng gỗ sân băng (mép bắc) rồi tới bếp lửa */,[[-34.2,82],[FIREC.x-.5,FIREC.z+3.4]]/* 05/12: lối từ phía đông hội chợ lên bếp lửa */,(()=>{const dx=Math.sin(ARCH.ry),dz=Math.cos(ARCH.ry),r1=Math.hypot(FIREC.x-TREE.x,FIREC.z-TREE.z)-3;return [[TREE.x+dx*VRING,TREE.z+dz*VRING],[TREE.x+dx*r1,TREE.z+dz*r1]]})()/* 05/12 chiều: lối mòn từ bếp lửa xuyên cổng đỏ vào vòng đường cây thông lớn */,...PLAYP,...VPATH,[[46,86],[78,96],[104,122]],[[104,122],[104,106],[114,98],[132,98],[140,108]],[[104,122],[110,132],[128,134],[140,126]],[[12,-4],[10.5,-12],[5,-24],[-4,-34]]/* 30/11: lối đi bộ lượn sang đông, chừa chỗ xe husky đậu trước Chuồng Chó */,[[30,-20],[38,-26]],Array.from({length:73},(_,i)=>lakeShore(i/72*Math.PI*2,4.5))],HUSKY_TRAIL=[];
const STATIONS=[
  {id:'aurora',x:48,z:-49.6,label:'✨ Vào lều kính'},
  {id:'husky',x:9.6,z:-7,label:'🐕 Lên xe husky dạo rừng'},
  {id:'sled',x:0,z:0,label:'🛷 Lái xe trượt trên hồ băng'},
  {id:'sit',x:0,z:-94.2,label:'🪷 Vào Chánh điện ngồi thiền'},
  {id:'bell',x:9,z:-94,label:'🪷 Chiêm bái tượng Phật'},
  {id:'fire',x:FIREC.x,z:FIREC.z+2.6,label:'🔥 Ngồi sưởi bên bếp lửa'},
  {id:'deer',x:102.3,z:114.1,label:'🦌 Lấy rêu cho tuần lộc ăn',tapOnly:1},
  {id:'carousel',x:0,z:0,label:'🎠 Ngồi vòng ngựa gỗ'},
  {id:'wheel',x:0,z:0,label:'🎡 Lên vòng quay ngắm làng'},
  {id:'snowman',x:0,z:0,label:'⛄ Đắp người tuyết'},
  {id:'tree',x:10,z:66.5,label:'🎄 Gửi lời chúc lên cây thông'},{id:'wtree',x:0,z:0,label:'🌟 Treo thẻ ước nguyện'},
  {id:'stage',x:0,z:0,label:'🎵 Ngồi ghế xem biểu diễn'},
  {id:'skate',x:-3,z:71.6,label:'⛸ Xỏ giày trượt băng'},
  {id:'kota',x:0,z:0,label:'🔥 Vào chòi lửa'},
  {id:'home',x:0,z:0,label:'🏡 Vào Nhà Mái Cỏ Riêng'},
  {id:'isle',x:0,z:-999,label:'✨ Ngồi ngắm cực quang'},{id:'bridge',x:0,z:-999,label:'🌉 Lên cầu'},{id:'isteps',x:0,z:-999,tapOnly:true,label:'🪨 Ngồi bậc đá ngắm cảnh'},
  {id:'circus',x:-53.8,z:54,label:'🎪 Vào Rạp Xiếc',tapOnly:1},
  {id:'cocoa',x:104,z:-109.6,label:'☕ Ngồi uống ly ấm',tapOnly:1},
  {id:'stars',x:24,z:93,label:'🌌 Nằm trên tuyết ngắm sao'},
  {id:'gondola',x:0,z:0,label:'⛷ Vào khu trượt tuyết · lên cáp treo'},{id:'gondola_dn',x:0,z:0,label:'🚡 Đi cáp treo xuống núi'},{id:'ski',x:0,z:0,label:'⛷ Trượt tuyết xuống núi'}];
{const [[ax,az],[bx,bz]]=LIFT,l=Math.hypot(bx-ax,bz-az),fx=(bx-ax)/l,fz=(bz-az)/l,q=STATIONS.find(o=>o.id==='gondola'),r=STATIONS.find(o=>o.id==='gondola_dn');q.x=ax-fx*8.6;q.z=az-fz*8.6;r.x=bx+3.2;r.z=bz-2.6;const sk=STATIONS.find(o=>o.id==='ski'),[s0,s1]=SKIRUN,sl=Math.hypot(s1[0]-s0[0],s1[1]-s0[1]);sk.x=s0[0]-(s1[0]-s0[0])/sl*2.6;sk.z=s0[1]-(s1[1]-s0[1])/sl*2.6}/* ga dưới: trước bậc cửa nhà ga · ga trên: giữa bệ ga và Nhà Ấm */
{const q=STATIONS.find(o=>o.id==='kota');KOTA.ry=Math.atan2(STAIR.x-KOTA.x,STAIR.z-KOTA.z);KOTA.door=[KOTA.x+Math.sin(KOTA.ry)*(KOTA.R+1.4),KOTA.z+Math.cos(KOTA.ry)*(KOTA.R+1.4)];q.x=KOTA.door[0];q.z=KOTA.door[1]}
{const q=STATIONS.find(o=>o.id==='home'),c=Math.cos(HOME.ry),sn=Math.sin(HOME.ry),lx=3.6+1.5,lz=1.2;q.x=HOME.x+lx*c+lz*sn;q.z=HOME.z-lx*sn+lz*c}/* trước bậc cửa mặt bên */
{const q=STATIONS.find(o=>o.id==='circus'),a=Math.atan2(FIRE2.x-RH.x,FIRE2.z-RH.z);q.x=RH.x+Math.sin(a)*10.4;q.z=RH.z+Math.cos(a)*10.4;q.a=a}
{const q=STATIONS.find(o=>o.id==='cocoa');q.x=WARM_BENCH.x+Math.sin(WARM_BENCH.a)*.95;q.z=WARM_BENCH.z+Math.cos(WARM_BENCH.a)*.95;q.a=WARM_BENCH.a}/* 29/11: đứng ngay trước ghế đá Nhà Ấm (chỗ ngồi là chính giữa ghế), nhìn xuống Xứ Yên */
{const q=STATIONS.find(o=>o.id==='wheel');q.x=WHEEL.x;q.z=WHEEL.z+6.4}
{const q=STATIONS.find(o=>o.id==='wtree');q.x=SNOWMAN.x+FD[0]*5.9;q.z=SNOWMAN.z+FD[1]*5.9}/* trước Cây thông ước nguyện giữa hội chợ, phía cổng chào */
{const q=STATIONS.find(o=>o.id==='snowman'),[x,z]=LP(0,-3.4);q.x=x;q.z=z}/* đứng trước khu đắp, nhìn vào đống tuyết và kệ */
{const q=STATIONS.find(o=>o.id==='carousel');q.x=CAR.x;q.z=CAR.z+7.6}
{const q=STATIONS.find(o=>o.id==='stage'),c=Math.cos(STG.ry),sn=Math.sin(STG.ry);q.x=STG.x+sn*12.2;q.z=STG.z+c*12.2}/* sau hàng ghế cuối trước sân khấu */
{const q=STATIONS.find(o=>o.id==='skate'),GA=RGA;q.x=RINK.x+Math.cos(GA)*(RINK.rx+2.2);q.z=RINK.z+Math.sin(GA)*(RINK.rz+2.2)}
{const q=STATIONS.find(o=>o.id==='aurora'),[x,z]=toLake(IGLOOS[1],7.4);q.x=x;q.z=z}
{const q=STATIONS.find(o=>o.id==='sled'),d=lakeShore(2.95,1.6);q.x=d[0];q.z=d[1];const zn=ZONES.find(o=>o.id==='hobang');zn.x=PIER[0][0]-4;zn.z=PIER[0][1];zn.cam=[PIER[1][0]-PIER[0][0],PIER[1][1]-PIER[0][1]]}
/* 02/12: cửa các nhà quanh quảng trường có gian trong: trạm đứng trước bậc cửa (Nhà Gỗ Lò Sưởi cửa giữa, Tiệm Bánh cửa lệch phải) */
for(const [k,label,dx,lz0] of [['fire','🔥 Vào Nhà Gỗ Lò Sưởi',0],['bakery','🍪 Vào Tiệm Bánh',2.21],['workshop','🎁 Vào Xưởng Quà Tặng',0],['main','🎅 Vào Nhà Ông Già Noel',0],['aframe','🌾 Vào Nhà chữ A',0,6.2]]){const v=VHA.find(q=>q.k===k),c=Math.cos(v.ry),sn=Math.sin(v.ry),lz=lz0||v.d/2+1.75;STATIONS.push({id:'h_'+k,x:v.x+dx*c+lz*sn,z:v.z-dx*sn+lz*c,label})}

export function openSnow(THREE,opts){opts=opts||{};
  if(window.__snowOpen)return window.__snowOpen;
  CHIMNEYS.length=0;/* 29/11: mở lại Xứ Yên thì dựng lại làng: xoá danh sách ống khói cũ (trước đây cộng dồn, xe đếm tới nhà thứ 12) */
  const coarse=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches),LOW=coarse||!!opts.low;
  // ---------- khung trang ----------
  const box=document.createElement('section');box.id='snowBox';box.setAttribute('role','dialog');box.setAttribute('aria-label','Xứ Yên');
  box.innerHTML='<canvas id="snowCanvas"></canvas><div class="sn-top"><strong>Xứ Yên</strong><span class="sn-sp"></span><button type="button" data-sn="xmas" aria-pressed="false" title="Bật tắt đèn và trang trí Giáng sinh">🎄<span class="sn-lb"> Giáng sinh</span></button><button type="button" data-sn="snow" aria-pressed="false" title="Bật tắt tuyết rơi">❄<span class="sn-lb"> Tuyết rơi</span></button><button type="button" data-sn="hq" aria-pressed="false" title="Đồ họa đẹp: phát sáng quanh đèn, bóng đổ, tuyết lấp lánh. Tắt để về đồ họa nhẹ như cũ">✨<span class="sn-lb"> Đồ họa đẹp</span></button><button type="button" data-sn="am" title="Âm thanh">🌬<span class="sn-lb"> Âm thanh</span></button><button type="button" data-sn="map">🗺<span class="sn-lb"> Bản đồ</span></button><button type="button" data-sn="acts" class="sn-actb" aria-expanded="false" hidden>✦ Hoạt động</button><button type="button" data-sn="home">🏠<span class="sn-lb"> Trang chính</span></button></div>'
    +'<div class="sn-cap" aria-live="polite"></div><div class="sn-breath" hidden><div class="sn-orb"></div><span></span></div>'
    +'<div class="sn-lace" hidden aria-live="polite"><svg viewBox="0 0 120 96" aria-hidden="true"><path class="bt" d="M30 10h30l4 34c14 3 30 9 34 20v8H24z"/><path class="ln" d="M40 20l14 6M38 30l18 6M38 40l20 6M40 20l14-2M38 30l18-4M38 40l20-4"/><path class="bl" d="M20 80h84M30 72v8M92 72v8"/></svg><span>⛸ Xỏ giày trượt, buộc dây thật chậm. Hít vào… thở ra…</span></div>'
    +'<div class="sn-bottom"><button type="button" class="sn-act" hidden></button><button type="button" class="sn-view" hidden></button><button type="button" class="sn-far" hidden>🔭 Ngắm xe từ xa</button><button type="button" class="sn-bback" hidden>↶ Chọn lại</button><button type="button" class="sn-bok" hidden>✓ Xong</button><button type="button" class="sn-song" hidden>🎼 Đổi bài</button><button type="button" class="sn-mute" hidden>🔊 Tắt nhạc</button><button type="button" class="sn-stop" hidden>↩ Đứng dậy</button><button type="button" class="sn-trip" hidden>🏔 Rời khu trượt tuyết</button></div>'
    +'<div class="sn-map" hidden><div class="sn-card"><div class="sn-mh"><b>Bản đồ Xứ Yên</b><button type="button" data-sn="mapx">✕ Đóng</button></div><canvas class="sn-mc" width="720" height="720"></canvas><div class="sn-list"></div></div></div>';
  const css=document.createElement('style');css.id='snowCss';css.textContent=`#snowBox{position:fixed;inset:0;z-index:150;background:#0b1424;color:#f3ead8;font:15px/1.4 system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
#snowCanvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#snowBox .sn-top{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:linear-gradient(#0b1424cc,#0b142400)}
#snowBox .sn-top strong{font:400 19px Cambria,Noto Serif,Georgia,serif;letter-spacing:.03em;color:#f5deb1;text-shadow:0 1px 3px #0b1424,0 0 10px #0b1424aa;white-space:nowrap}#snowBox .sn-sp{flex:1}
#snowBox button{border:1px solid #d6b87888;border-radius:999px;background:#0e1f33cc;color:#f5e8cc;padding:8px 13px;font-size:14px;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
#snowBox .sn-cap{position:absolute;left:50%;top:calc(56px + env(safe-area-inset-top));transform:translateX(-50%);max-width:min(560px,92vw);text-align:center;padding:8px 14px;border-radius:14px;background:#0b1424d9;text-shadow:0 1px 2px #0008;line-height:1.4;opacity:0;transition:opacity .8s;pointer-events:none;font-size:14px}
#snowBox .sn-cap.on{opacity:1}
#snowBox .sn-lace{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:10px;max-width:min(340px,86vw);padding:16px 18px;border-radius:18px;background:#0b1424e0;text-align:center;line-height:1.45;pointer-events:none;animation:snLaceIn .5s ease-out}
#snowBox .sn-lace svg{width:112px;height:90px}
#snowBox .sn-lace .bt{fill:#f4efe6;stroke:#c9bfae;stroke-width:2;stroke-linejoin:round}
#snowBox .sn-lace .ln{fill:none;stroke:#b8322c;stroke-width:2.4;stroke-linecap:round;stroke-dasharray:120;stroke-dashoffset:120;animation:snLace 2s ease-in-out .3s forwards}
#snowBox .sn-lace .bl{fill:none;stroke:#cfd8e2;stroke-width:3;stroke-linecap:round}
@keyframes snLace{to{stroke-dashoffset:0}}@keyframes snLaceIn{from{opacity:0;transform:translate(-50%,-44%)}}
#snowBox .sn-wish{position:absolute;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(420px,92vw);padding:14px;border-radius:16px;background:#0b1424e6;border:1px solid #c8a96a55;color:#f3ead8;z-index:6;font-size:14px}#snowBox .sn-wish.tv{bottom:calc(12px + env(safe-area-inset-bottom));padding:12px}@media (max-width:520px){#snowBox .sn-wish.tv .wr{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#snowBox .sn-wish.tv .wr button{flex:none}}#snowBox .sn-wish b{display:block;margin-bottom:8px}#snowBox .sn-wish .bp{margin:0 0 10px;line-height:1.45;opacity:.9}#snowBox .sn-wish .wr{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}#snowBox .sn-wish .wr button{padding:7px 10px;border-radius:12px;border:1px solid #ffffff33;background:#ffffff14;color:inherit;font-size:14px}#snowBox .sn-wish .wr button.on{background:#c8a96a;color:#13202c;border-color:#c8a96a}#snowBox .sn-wish input{width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid #ffffff33;background:#ffffff10;color:inherit;font-size:14px;margin-bottom:8px}#snowBox .sn-wish .rw{display:flex;gap:8px;justify-content:flex-end}#snowBox .sn-wish .rw button{padding:8px 14px;border-radius:12px;border:1px solid #ffffff33;background:none;color:inherit}#snowBox .sn-wish .rw .go{background:#c8a96a;color:#13202c;border-color:#c8a96a;font-weight:600}#snowBox .sn-ba{position:absolute;top:calc(64px + env(safe-area-inset-top));bottom:auto;max-height:42vh;overflow-y:auto}#snowBox .sn-ba .rw,#snowBox .sn-ba [data-bc]{display:none}#snowBox .sn-ba .ba-tap{margin:8px 0 0;font-size:13px;color:#f2dca8}
#snowBox .sn-wish .wq{margin:10px 0 2px;font-size:13px;color:#f2dca8}#snowBox .sn-ba.sn-stage{top:auto;bottom:calc(84px + env(safe-area-inset-bottom))}@media (max-width:700px){#snowBox .sn-ba{top:calc(108px + env(safe-area-inset-top));max-height:38vh;padding:10px 12px}}#snowBox .sn-ba .ba-x{position:absolute;top:8px;right:10px;background:none;border:0;color:inherit;opacity:.7;font-size:16px;padding:4px}#snowBox .sn-ba .ba-dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid #fff6}#snowBox .sn-ba .ba-orb{width:64px;height:64px;margin:10px auto;border-radius:50%;background:radial-gradient(circle,#f3d58f,#c8a96a55);transition:transform 4s ease-in-out;transform:scale(.6)}#snowBox .sn-ba .ba-orb.in{animation:baIn 4s ease-in-out forwards}#snowBox .sn-ba .ba-orb.out{transform:scale(1);animation:baOut 4.5s ease-in-out forwards}@keyframes baIn{from{transform:scale(.6)}to{transform:scale(1)}}@keyframes baOut{from{transform:scale(1)}to{transform:scale(.6)}}#snowBox .sn-ba .ba-candle{position:relative;width:70px;height:46px;margin:22px auto 10px;border-radius:0 0 30px 30px;background:var(--c)}#snowBox .sn-ba .ba-candle span{position:absolute;left:50%;top:-20px;width:12px;height:20px;margin-left:-6px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(circle at 50% 70%,#fff6d0,#ffb347 60%,transparent 70%);opacity:0;transition:opacity .8s}#snowBox .sn-ba .ba-candle.on span{opacity:1;animation:baFl 1.6s ease-in-out infinite}@keyframes baFl{50%{transform:scaleY(1.15) translateY(-1px)}}#snowBox .sn-ba .ba-bowl{width:84px;height:38px;margin:12px auto 6px;border-radius:0 0 42px 42px;background:#f1e8d6;box-shadow:inset 0 10px 0 #6a3352}#snowBox .sn-ba .ba-logo{display:flex;align-items:center;justify-content:center;gap:6px;height:46px;margin:2px auto 8px;padding:6px 14px;border-radius:12px;background:#f3ead8;width:max-content;max-width:86%}#snowBox .sn-ba .ba-logo img{height:100%;width:auto;display:block}#snowBox .sn-ba .ba-logo.dk{background:#2f5a40}#snowBox .sn-ba .ba-logo.rd{height:88px;padding:0;background:none}#snowBox .sn-ba .ba-logo.rd img{border-radius:50%}#snowBox .sn-ba .ba-logo span{font:600 19px Cambria,Noto Serif,Georgia,serif;letter-spacing:2px;color:#6a4428}#snowBox .sn-ba .ba-act{font-size:13.5px;opacity:.92;border-top:1px solid #c8a96a44;padding-top:8px}#snowBox .sn-ba .ba-act em{display:block;font-style:normal;font-weight:600;color:#f3d58f;margin-bottom:2px}#snowBox .sn-ba .ba-more{font-size:12.5px;color:#e6c88e}#snowBox .sn-ba .ba-ocard{position:relative;width:176px;margin:10px auto 8px;padding:0 12px 12px;border-radius:6px;background:var(--c);color:var(--f);text-align:center;box-shadow:0 6px 18px #0006;overflow:hidden;display:flex;flex-direction:column;animation:baOc .7s ease-out both}#snowBox .sn-ba .ba-ocard i{display:block;height:34px;margin:0 -12px 10px;background:radial-gradient(circle at 20% 40%,#fff9 0,#fff0 40%),radial-gradient(circle at 70% 60%,#7f9cb5aa 0,#7f9cb500 45%),linear-gradient(115deg,#c4d4e0,#eef3f6 40%,#d2ac5a 46%,#9fb8cc 52%,#dfe8ee)}#snowBox .sn-ba .ba-ocard.lo{padding-top:12px}#snowBox .sn-ba .ba-ocard.lo i{order:9;margin:10px -12px -12px}#snowBox .sn-ba .ba-ocard b{display:block;font:500 15px Cambria,Noto Serif,Georgia,serif;letter-spacing:.5px;text-transform:uppercase}#snowBox .sn-ba .ba-ocard small{display:block;font-size:9.5px;letter-spacing:1px;text-transform:uppercase;opacity:.8;margin:2px 0 6px}#snowBox .sn-ba .ba-ocard span{display:block;font-size:12.5px;line-height:1.45}#snowBox .sn-ba .ba-ocard em{display:inline-block;margin-top:8px;padding:2px 8px;border:1px solid currentColor;font-size:8.5px;letter-spacing:1px;text-transform:uppercase;font-style:normal;opacity:.75;align-self:center}@keyframes baOc{from{transform:rotateY(90deg)}to{transform:none}}@media (max-width:700px){#snowBox .sn-ba .ba-ocard{width:156px;margin:6px auto}#snowBox .sn-ba .ba-ocard i{height:22px}#snowBox .sn-ba .ba-ocard span{font-size:11.5px}}#snowBox .sn-ba .ba-n{font:600 34px Cambria,Noto Serif,Georgia,serif;text-align:center;color:#f3d58f;margin:4px 0 8px}#snowBox .sn-ba .wr button.on{background:#c8a96a;color:#13202c}
#snowBox .sn-bottom{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding:0 12px;pointer-events:none}
#snowBox .sn-bottom button{pointer-events:auto;padding:11px 18px;font-size:15px}#snowBox .sn-act,#snowBox .sn-bok{background:#c8a96a;color:#13202c;font-weight:600;border-color:#c8a96a}
#snowBox [hidden]{display:none!important}
#snowBox .sn-breath{position:absolute;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}
#snowBox .sn-orb{width:54px;height:54px;border-radius:50%;background:radial-gradient(circle,#bff5dc 0,#6fd2b4 45%,#6fd2b400 72%);animation:snBreath 10s ease-in-out infinite}
@keyframes snBreath{0%,100%{transform:scale(.6);opacity:.55}40%{transform:scale(1.25);opacity:1}55%{transform:scale(1.25);opacity:1}}
#snowBox .sn-map{position:absolute;inset:0;background:#050a14aa;display:flex;align-items:center;justify-content:center;padding:12px}
#snowBox .sn-card{width:min(560px,96vw);max-height:94vh;overflow:auto;background:#0e1b2c;border:1px solid #d6b87866;border-radius:18px;padding:12px}
#snowBox .sn-mh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}#snowBox .sn-mc{width:100%;height:auto;border-radius:12px;display:block;touch-action:manipulation}
#snowBox .sn-list{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:10px}#snowBox .sn-list button{border-radius:12px;text-align:left;font-size:13px;padding:8px 10px}
body.snow-open .shell,body.snow-open .scene{visibility:hidden}
#snowBox .sn-top button.on{background:rgba(197,163,111,.34)!important;border-color:#c5a36f!important;color:#fff3d6!important}
#snowBox .sn-rail{position:absolute;right:calc(10px + env(safe-area-inset-right));top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:10px;z-index:3}
#snowBox .sn-rail button{width:58px;padding:7px 2px 6px;border-radius:16px;display:flex;flex-direction:column;align-items:center;gap:2px;line-height:1}#snowBox .sn-rail span{font-size:22px}#snowBox .sn-rail small{font-size:10px;opacity:.9;white-space:nowrap}
#snowBox.sn-building .sn-rail,#snowBox.sn-building .sn-sheet{display:none}#snowBox .sn-rail button.on{background:rgba(197,163,111,.38);border-color:#c5a36f}
#snowBox .sn-sheet{position:absolute;right:calc(78px + env(safe-area-inset-right));top:50%;transform:translateY(-50%);width:min(360px,calc(100vw - 100px));max-height:min(78vh,620px);overflow:auto;background:#0b1424ee;border:1px solid #d6b87866;border-radius:18px;padding:12px 14px;z-index:3;box-shadow:0 18px 50px #0008;touch-action:pan-y;user-select:text;-webkit-user-select:text}
#snowBox .sn-sh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}#snowBox .sn-sh b{color:#f1e2bf;font-size:16px}#snowBox .sn-sh button{padding:5px 10px}
#snowBox .sn-gr{font-size:13px;color:#d6b878;margin:10px 0 6px;font-weight:600}#snowBox .sn-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}#snowBox .sn-grid.one{grid-template-columns:1fr}
#snowBox .sn-grid button{border-radius:12px;text-align:left;font-size:13px;padding:8px 10px;display:flex;flex-direction:column;gap:2px}#snowBox .sn-grid button span{font-size:20px}#snowBox .sn-grid button em{font-size:10px;font-style:normal;color:#9fb3c8}#snowBox .sn-grid button.on{background:rgba(197,163,111,.34);border-color:#c5a36f}
#snowBox .sn-pvw{position:sticky;top:-12px;z-index:1;background:#0b1424;margin:0 -14px;padding:2px 14px 4px}#snowBox .sn-pv{display:block;width:100%;height:auto;max-height:150px;object-fit:contain;border-radius:12px;border:1px solid #d6b87844;background:#15243b}#snowBox .sn-grid.wear button{display:block}#snowBox .sn-grid.wear button span{font-size:16px;margin-right:5px}#snowBox .sn-grid.wear button em{display:block;margin-top:2px}#snowBox .sn-pvc{display:flex;justify-content:space-around;font-size:11px;color:#9fb3c8;margin-top:3px}
#snowBox .sn-sw{display:grid;grid-template-columns:repeat(8,minmax(0,36px));gap:6px}#snowBox .sn-sw button{width:100%;height:auto;aspect-ratio:1;padding:0;border-radius:50%;border:2px solid #ffffff44}#snowBox .sn-sw button.on{border:3px solid #f2c75c;box-shadow:0 0 0 2px #0b1424}
#snowBox .sn-note{font-size:12px;opacity:.75;margin:10px 0 2px}#snowBox .sn-ta{width:100%;min-height:76px;box-sizing:border-box;border-radius:12px;border:1px solid #d6b87866;background:#0e1f33;color:#f5e8cc;padding:8px;font:14px/1.4 system-ui,sans-serif;resize:vertical}
#snowBox .sn-row{display:flex;justify-content:flex-end;margin:6px 0 4px}#snowBox .sn-gold{background:#c8a96a;color:#13202c;border-color:#c8a96a;font-weight:600}
#snowBox .sn-sheet article{border-top:1px solid #d6b87833;padding:8px 2px}#snowBox .sn-sheet article b{display:block;font-size:13px;color:#f1e2bf}#snowBox .sn-sheet article small{font-size:11px;opacity:.7}#snowBox .sn-sheet article p{margin:4px 0 0;font-size:14px}
#snowBox .sn-gift{position:absolute;left:50%;transform:translateX(-50%);top:calc(104px + env(safe-area-inset-top));display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:min(560px,94vw);background:#0b1424dd;border:1px solid #d6b87866;border-radius:16px;padding:10px;z-index:3}#snowBox .sn-gift[hidden]{display:none}#snowBox .sn-gq{width:100%;text-align:center;font-size:13px;color:#f1e2bf}#snowBox .sn-gift button{font-size:14px;padding:8px 12px}#snowBox .sn-skip{opacity:.75}
@media(max-width:520px){#snowBox .sn-rail{top:auto;bottom:calc(84px + env(safe-area-inset-bottom));transform:none}#snowBox .sn-rail button{width:52px}#snowBox .sn-sheet{left:10px;right:72px;width:auto;top:auto;bottom:calc(84px + env(safe-area-inset-bottom));transform:none;max-height:62vh}#snowBox .sn-pv{max-height:118px}#snowBox .sn-grid.wear button{padding:6px 8px}}
#snowBox .sn-rmp{position:absolute;left:12px;top:calc(108px + env(safe-area-inset-top));display:flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:#0b1424d9;border:1px solid #d6b87866;z-index:4;font-size:14px;color:#f1e2bf}
#snowBox .sn-rmp .ri{width:32px;height:32px;padding:0;border-radius:50%;font:italic 600 17px/1 Cambria,Georgia,serif;color:#f3e2b8;display:inline-flex;align-items:center;justify-content:center}#snowBox .sn-rmp b{font-weight:600}
body.sn-in #yenInfoBtn{display:none!important}
@media(max-width:700px){body.sn-busy #snowBox .sn-rail{display:none}}
#snowBox .sn-choose{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:8;width:min(92vw,420px);max-height:86vh;overflow-y:auto;padding:18px 16px 14px;border-radius:20px;background:#0b1d30f2;border:1px solid #c8a96a66;box-shadow:0 14px 40px #0008;text-align:center;touch-action:pan-y;box-sizing:border-box}
#snowBox .sn-choose>b{display:block;font-size:17px;font-weight:600;color:#f2dca8;margin:0 4px 12px;line-height:1.35}
#snowBox .sn-choose .rc-list{display:flex;flex-direction:column;gap:8px}
#snowBox .sn-choose .rc-list button{display:flex;align-items:center;gap:12px;text-align:left;border-radius:14px;background:#14304a;padding:12px;min-height:58px}
#snowBox .sn-choose .rc-ic{font-size:24px;width:30px;text-align:center;flex:none}
#snowBox .sn-choose .rc-tx{display:flex;flex-direction:column;gap:2px}#snowBox .sn-choose .rc-tx em{font-style:normal;font-weight:600;font-size:15px}#snowBox .sn-choose .rc-tx small{font-size:12.5px;opacity:.8;line-height:1.3}
#snowBox .sn-choose .rc-skip{margin-top:10px;background:none;border:0;color:#f2dca8;text-decoration:underline;text-underline-offset:3px;padding:8px}
#snowBox .sn-choose .rc-note{margin:4px 0 0;font-size:12px;opacity:.7}
#snowBox .sn-choose .rc-how{text-align:left;margin:12px 4px 0;padding-left:20px;font-size:13px;line-height:1.5;opacity:.9}
#snowBox .sn-top button[hidden]{display:none}
#snowBox .sn-choose.sn-acts{left:auto;right:calc(12px + env(safe-area-inset-right));top:calc(56px + env(safe-area-inset-top));transform:none;width:min(calc(100vw - 24px),360px);max-height:calc(100vh - 150px);padding:14px 12px 8px;text-align:left;animation:snActsIn .3s ease-out}
#snowBox .sn-acts>b{font-size:15px;margin:0 4px 10px}#snowBox .sn-acts .rc-list{gap:6px}#snowBox .sn-acts .rc-list button{padding:8px 10px;min-height:0;gap:10px}#snowBox .sn-acts .rc-ic{font-size:20px;width:26px}#snowBox .sn-acts .rc-tx em{font-size:14px}#snowBox .sn-acts .rc-tx small{font-size:12px}#snowBox .sn-acts .rc-how{font-size:12.5px;margin-top:10px}#snowBox .sn-acts .rc-skip{display:block;margin:6px auto 0}
#snowBox.sn-kota .sn-rail [data-rl="act"]{display:none}/* trong nhà: chỉ còn ✦ Hoạt động của nhà ở góc trên, không lẫn với 🧭 Hoạt động của cả Xứ Yên */
@media(max-width:700px){#snowBox .sn-choose.sn-acts{top:calc(98px + env(safe-area-inset-top));max-height:calc(100vh - 190px)}}
@keyframes snActsIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
#snowBox .sn-rev .rv-cv{display:block;width:min(240px,62vw,34vh);height:auto;aspect-ratio:1;margin:6px auto 2px;border-radius:14px;background:radial-gradient(#4a3a2a,#1a1410)}
#snowBox .sn-rev .rv-hint{margin:0 0 8px;font-size:12px;opacity:.7}#snowBox .sn-rev .rv-line{margin:0 0 6px;font-size:15px;font-weight:600}#snowBox .sn-rev .rv-sub{margin:0 0 8px;font-size:13px;opacity:.85}#snowBox .sn-rev .rv-quote{margin:10px 0 8px;font-size:13px;font-style:italic;color:#f2dca8}
#snowBox .rv-btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#snowBox .rv-btns button{border-radius:12px;padding:10px 14px;min-height:44px}
#snowBox .sn-pan{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(70px + env(safe-area-inset-bottom));width:min(560px,94vw);max-height:46vh;overflow-y:auto;padding:12px 12px 10px;border-radius:18px;background:#0b1424e8;border:1px solid #d6b87866;z-index:5;touch-action:pan-y;box-sizing:border-box}
#snowBox .sn-pan .xt{margin:0 2px 8px;font-size:14px;color:#f1e2bf;line-height:1.4}
#snowBox .sn-pan .xg{margin:6px 0}#snowBox .sn-pan .xl{display:block;font-size:12px;color:#d6b878;margin:0 2px 4px}
#snowBox .sn-pan .xc{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none;touch-action:pan-x}#snowBox .sn-pan .xc::-webkit-scrollbar{display:none}#snowBox .sn-pan .xc button{flex:none;border-radius:12px;padding:9px 12px;font-size:13.5px;white-space:nowrap;min-height:42px}
#snowBox .sn-pan .xc button.on{background:rgba(197,163,111,.4);border-color:#f2c75c;color:#fff3d6}
#snowBox .sn-pan.scr>.xb2{position:sticky;bottom:-10px;z-index:1;background:linear-gradient(rgba(11,20,36,0),rgba(11,20,36,.96) 30%);padding:10px 0 6px;margin-top:2px}
#snowBox .sn-pan .xq{margin:6px 0 2px;font:italic 14.5px/1.5 Georgia,serif;color:#f6e7c4;text-align:center}#snowBox .sn-pan .xta{display:block;width:100%;box-sizing:border-box;margin:6px 0 2px;border-radius:12px;border:1px solid rgba(242,199,92,.5);background:rgba(10,16,28,.6);color:#fff3d6;font:15px/1.45 inherit;padding:8px 10px;resize:none}
#snowBox .xs{display:inline-block;width:16px;height:16px;border-radius:50%;margin-right:6px;vertical-align:-3px;border:1px solid #ffffff55}
#snowBox .sn-pan .xb2{display:flex;gap:8px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap}#snowBox .sn-pan .xb2 button{min-height:44px;padding:10px 16px}
#snowBox .sn-pan .xb{margin:6px 0;text-align:center;font-size:18px;color:#bff5dc}#snowBox .sn-pan .xb.out{color:#f2dca8}
#snowBox button:disabled{opacity:.45;cursor:default}
@media(max-width:520px){#snowBox .sn-rmp{top:calc(124px + env(safe-area-inset-top));font-size:13px}#snowBox .sn-pan{bottom:calc(66px + env(safe-area-inset-bottom));padding:10px 10px 8px}}
#snowBox.sn-nobot .sn-pan{bottom:calc(12px + env(safe-area-inset-bottom))}body.sn-busy #snowBox .sn-rmp{display:none}
@media(max-width:520px){#snowBox .sn-pan{max-height:42vh}#snowBox .sn-pan .xt{margin-bottom:4px}#snowBox .sn-pan .xg{margin:3px 0}#snowBox .sn-pan .xl{font-size:11.5px;margin-bottom:2px}#snowBox .sn-pan .xc button{min-height:38px;padding:7px 11px}#snowBox .sn-pan .xb2{margin-top:4px}#snowBox .sn-pan .xb2 button{min-height:40px;padding:8px 14px}}

#snowBox .sn-top{gap:6px}#snowBox .sn-top button{font-size:16px;line-height:1;padding:8px 10px;min-height:38px;min-width:40px;white-space:nowrap;touch-action:manipulation}#snowBox .sn-top .sn-lb{display:none;font-size:14px}
@media(min-width:1000px){#snowBox .sn-top .sn-lb{display:inline}#snowBox .sn-top button{padding:8px 13px}}
@media(max-width:520px){#snowBox .sn-top strong{font-size:16px}}
@media(max-width:420px){#snowBox .sn-top{gap:4px}#snowBox .sn-top button{padding:8px 7px;min-width:35px;min-height:36px;font-size:15px}#snowBox .sn-top strong{font-size:15px}}`;
  document.head.appendChild(css);document.body.appendChild(box);document.body.classList.add('snow-open');
  const cv=box.querySelector('#snowCanvas'),capEl=box.querySelector('.sn-cap'),actBtn=box.querySelector('.sn-act'),stopBtn=box.querySelector('.sn-stop'),tripBtn=box.querySelector('.sn-trip'),farBtn=box.querySelector('.sn-far'),viewBtn=box.querySelector('.sn-view'),breathEl=box.querySelector('.sn-breath'),laceEl=box.querySelector('.sn-lace'),mapEl=box.querySelector('.sn-map');
  const snowCleanup=[];
  /* 28/11: đi xe husky, xe trượt như du thuyền ở Vịnh Yên: camera sau lưng xe; nút 🔭 để ngắm xe từ xa, bấm lại về sau lưng */
  // 02/12 (người dùng dặn): lều kính có hai góc nhìn. Đi lại trong lều: Nhìn xa (mặc định, camera lùi cao, nhân vật giữa một phần ba dưới khung) hay Nhìn gần (sau lưng như cũ).
  // Nằm trên giường: Nhìn trời (từ chỗ nằm, như cũ) hay Thấy mình (thấy mình nằm trên giường, trời cực quang phía trên). Camera luôn ở trong vòm kính, không chạm khung.
  const GV={far:true,bed:false,sky:null,fov:58};try{const v=localStorage.getItem('yen_glass_view');if(v){const o=JSON.parse(v);GV.far=o.far!==false;GV.bed=!!o.bed}}catch(e){}
  const gvSave=()=>{try{localStorage.setItem('yen_glass_view',JSON.stringify({far:GV.far,bed:GV.bed}))}catch(e){}};
  viewBtn.addEventListener('click',e=>{e.stopPropagation();if(P.mode==='aurora'){/* 12/12: lều kính: Nhìn trời → Thấy mình nằm → Ngắm từ xa → Nhìn trời; giữa hồ: Nhìn trời ↔ Ngắm từ xa */if(AUR.far)auroraFar(false);else if(AUR.back||GV.bed)auroraFar(true);else auroraView(true)}else{GV.far=!GV.far;first=true}gvSave()});
  let farView=false;farBtn.addEventListener('click',e=>{e.stopPropagation();farView=!farView;farBtn.textContent=P.mode==='gondola'||P.mode==='wheel'?(farView?'🪟 Nhìn từ trong cabin':'🔭 Ngắm cabin từ xa'):farView?'🎥 Về sau lưng':'🔭 Ngắm xe từ xa';if(P.mode==='gondola'||P.mode==='wheel'){me.visible=farView;first=true}});
  let capT=0;const caption=(t,ms)=>{capEl.textContent=t;capEl.classList.add('on');clearTimeout(capT);capT=setTimeout(()=>capEl.classList.remove('on'),ms||5000)};

  // ---------- renderer, cảnh ----------
  /* 06/12 (máy tính bảng: Xứ Yên trắng trơn, không nút nào bấm được): card đồ hoạ hết chỗ thì tạo renderer lỗi giữa chừng, khung Xứ Yên nằm lại trên trang.
     Nay cất cảnh Rừng Yên khỏi card trước (anyenSleep3D), tạo không được thì thử lại bản nhẹ (không khử răng cưa), vẫn không được thì gỡ khung và báo nhẹ nhàng. */
  const SAFE=!!opts.safe;/* 08/12 mức đồ họa: cùng một mã, bật tắt được. Mặc định: đồ họa đẹp; riêng anyen.space mặc định đồ họa nhẹ như trước nâng chất. Ghi nhớ trên máy (xuyen-dohoa), thử nhanh bằng ?dohoa=nhe hoặc ?dohoa=dep */
  let HQ=!SAFE&&(()=>{try{const q=new URLSearchParams(location.search).get('dohoa');if(q)return q!=='nhe';const v=localStorage.getItem('xuyen-dohoa');if(v)return v!=='nhe'}catch(e){}return !/(^|\.)anyen\.space$/.test(location.hostname)})();try{if(typeof window.anyenSleep3D==='function')window.anyenSleep3D()}catch(e){}
  const mkR=o=>{try{return new THREE.WebGLRenderer(Object.assign({canvas:cv},o))}catch(e){console.warn('LÀNG YÊN: Xứ Yên chưa tạo được WebGL',e);return null}};
  const R=(!SAFE&&mkR({antialias:!LOW,powerPreference:'high-performance'}))||mkR({antialias:false});
  if(!R){box.remove();css.remove();document.body.classList.remove('snow-open');const err=new Error('Xứ Yên chưa tạo được WebGL');err.kind='webgl';throw err}
  /* 11/12 (ảnh iPhone: đèn đêm mờ nhoè): điện thoại trước vẽ ở 1,5 điểm ảnh/pt, iPhone màn 3x nên cả cảnh bị phóng to gấp đôi. Đồ họa đẹp nay vẽ 2x như laptop, đồ họa nhẹ giữ 1,5. */
  const PR=()=>SAFE?1:Math.min(LOW&&!HQ?1.5:2,devicePixelRatio||1);R.setPixelRatio(PR());R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
  /* 08/12 (người dùng gửi ảnh mẫu, giai đoạn 1): hậu kỳ phát sáng (bloom) quanh đèn trang trí, cửa sổ, sao, cực quang.
     Cảnh vẽ vào một tấm đệm HDR, lọc phần sáng rồi làm nhòe qua chuỗi ảnh thu nhỏ, cộng lại, cuối cùng mới tone map.
     Chỉ bật khi trời tối (bản Giáng sinh) và máy có WebGL2; máy yếu đi chậm thì POST.guard tự tắt bóng đổ rồi tắt phát sáng. */
  const POST=(()=>{const off={on:false,want:false,render:(s,c)=>R.render(s,c),guard(){}};if(SAFE||!R.capabilities.isWebGL2)return off;
    const HF=THREE.HalfFloatType,mk=(o)=>new THREE.WebGLRenderTarget(1,1,Object.assign({type:HF,depthBuffer:false},o)),main=mk({depthBuffer:true,samples:LOW?2:4}),N=LOW?4:5,mips=[];for(let i=0;i<N;i++)mips.push(mk());
    const qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qs=new THREE.Scene(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
    const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',Q={depthTest:false,depthWrite:false};
    const down=new THREE.ShaderMaterial(Object.assign({uniforms:{t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}},vertexShader:VS,fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform float th;varying vec2 vU;
      void main(){vec3 c=(texture2D(t,vU+px*vec2(-1.,-1.)).rgb+texture2D(t,vU+px*vec2(1.,-1.)).rgb+texture2D(t,vU+px*vec2(-1.,1.)).rgb+texture2D(t,vU+px*vec2(1.,1.)).rgb)*.25;
        if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*1.6,l);c=min(c,vec3(8.));}gl_FragColor=vec4(c,1.);}`},Q));
    const up=new THREE.ShaderMaterial(Object.assign({uniforms:{t:{value:null},px:{value:new THREE.Vector2()},w:{value:.66}},vertexShader:VS,fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform float w;varying vec2 vU;
      void main(){vec3 c=(texture2D(t,vU+px*vec2(-1.,0.)).rgb+texture2D(t,vU+px*vec2(1.,0.)).rgb+texture2D(t,vU+px*vec2(0.,-1.)).rgb+texture2D(t,vU+px*vec2(0.,1.)).rgb)*.25;gl_FragColor=vec4(c*w,1.);}`,
      blending:THREE.AdditiveBlending,transparent:true},Q));
    const comp=new THREE.ShaderMaterial(Object.assign({uniforms:{t:{value:null},b:{value:null},k:{value:.62}},vertexShader:VS,fragmentShader:`uniform sampler2D t,b;uniform float k;varying vec2 vU;
      void main(){gl_FragColor=vec4(texture2D(t,vU).rgb+texture2D(b,vU).rgb*k,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`},Q));
    const sz=new THREE.Vector2();let W0=0,H0=0;
    const fit=()=>{R.getDrawingBufferSize(sz);if(sz.x===W0&&sz.y===H0)return;W0=sz.x;H0=sz.y;main.setSize(W0,H0);let w=W0,h=H0;for(const m of mips){w=Math.max(1,w>>1);h=Math.max(1,h>>1);m.setSize(w,h)}};
    const pass=(mat,tgt)=>{quad.material=mat;R.setRenderTarget(tgt);R.render(qs,qc)};
    const P={on:true,want:false,k:comp.uniforms.k,
      render(s,c){if(!P.on||!P.want||!HQ){R.render(s,c);return}fit();R.setRenderTarget(main);R.render(s,c);
        let src=main;for(let i=0;i<N;i++){down.uniforms.t.value=src.texture;down.uniforms.px.value.set(.5/src.width,.5/src.height);down.uniforms.th.value=i?0:1.05;pass(down,mips[i]);src=mips[i]}
        const ac=R.autoClear;R.autoClear=false;for(let i=N-1;i>0;i--){up.uniforms.t.value=mips[i].texture;up.uniforms.px.value.set(1/mips[i].width,1/mips[i].height);pass(up,mips[i-1])}R.autoClear=ac;
        comp.uniforms.t.value=main.texture;comp.uniforms.b.value=mips[0].texture;pass(comp,null)},
      /* đo nhịp khung hình: trung bình 4 giây chậm hơn ~22 khung/giây thì hạ một bậc (bóng đổ, rồi độ nét 2x → 1,5x, cuối cùng phát sáng) */
      n:0,acc:0,lvl:0,guard(dt,shadowOff){if(dt>.5)return;P.acc+=dt;P.n++;if(P.acc<4)return;const avg=P.acc/P.n;P.acc=0;P.n=0;if(avg<.045)return;
        if(P.lvl===0&&shadowOff){P.lvl=1;shadowOff()}else if(P.lvl<2&&R.getPixelRatio()>1.5){P.lvl=2;R.setPixelRatio(1.5)}else if(P.lvl<3&&P.on){P.lvl=3;P.on=false}}};
    return P})();
  const sc=new THREE.Scene();sc.fog=new THREE.FogExp2('#3e5880',.0052);
  const cam=new THREE.PerspectiveCamera(62,1,.1,1400);/* cùng góc nhìn 62° với Rừng Yên, Vịnh Yên */
  const hemi=new THREE.HemisphereLight('#c4d6f2','#56688e',1.45);sc.add(hemi);
  const moon=new THREE.DirectionalLight('#dfe8ff',1.0);moon.position.set(-60,80,40);sc.add(moon);
  /* 08/12 giai đoạn 1: bóng đổ mềm từ trăng / mặt trời, khung bóng đi theo người chơi (điện thoại 1024, máy tính 2048) */
  const SHQ=SAFE?0:LOW?1024:2048,SHR=LOW?36:50,moonDir=new THREE.Vector3(-60,80,40).normalize();
  if(SHQ){R.shadowMap.enabled=HQ;R.shadowMap.type=THREE.PCFSoftShadowMap;moon.castShadow=HQ;moon.shadow.mapSize.set(SHQ,SHQ);const k=moon.shadow.camera;k.left=k.bottom=-SHR;k.right=k.top=SHR;k.near=1;k.far=330;k.updateProjectionMatrix();moon.shadow.bias=-.0005;moon.shadow.normalBias=.05;sc.add(moon.target)}
  let shT=0;const shadowMark=()=>{sc.traverse(o=>{if(!o.isMesh||o.userData.shd)return;o.userData.shd=1;const m=Array.isArray(o.material)?o.material[0]:o.material;
      if(!m||m.isShaderMaterial||m.isMeshBasicMaterial||o.name==='ice')return;o.receiveShadow=true;if(!m.transparent&&o.name!=='ground')o.castShadow=true})};
  const shadowFollow=()=>{if(!moon.castShadow)return;if(--shT<=0){shadowMark();shT=90}const st=2*SHR/SHQ,cx=Math.round(P.x/st)*st,cz=Math.round(P.z/st)*st;
    moon.target.position.set(cx,0,cz);moon.target.updateMatrixWorld();moon.position.copy(moon.target.position).addScaledVector(moonDir,160)};
  const shadowOff=(on)=>{on=!!on&&!!SHQ;moon.castShadow=on;R.shadowMap.enabled=on;sc.traverse(o=>{if(o.material&&o.material.needsUpdate!==undefined){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)m.needsUpdate=true}})};
  const warm=(x,y,z,i,d)=>{const l=new THREE.PointLight('#ffb366',i,d,1.6);l.position.set(x,y,z);sc.add(l);return l},houseWarm=[],warmH=(...a)=>{const l=warm(...a);l.userData.i0=l.intensity;houseWarm.push(l);return l};/* warmH: ánh ấm hắt từ nhà, tắt khi không bật Giáng sinh */

  // ---------- hàm ngẫu nhiên, nhiễu, độ cao ----------
  let seed=20261127;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const hh=(x,z)=>{const v=Math.sin(x*127.1+z*311.7)*43758.5453;return v-Math.floor(v)};
  const vn=(x,z)=>{const ix=Math.floor(x),iz=Math.floor(z),fx=x-ix,fz=z-iz,sx=fx*fx*(3-2*fx),sz=fz*fz*(3-2*fz);const a=hh(ix,iz),b=hh(ix+1,iz),c=hh(ix,iz+1),d=hh(ix+1,iz+1);return a+(b-a)*sx+(c-a)*sz+(a-b-c+d)*sx*sz};
  const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  const lakeE=(x,z)=>{const dx=x-LAKE.x,dz=z-LAKE.z,u=(dx*LC+dz*LS)/LAKE.rx,v=(-dx*LS+dz*LC)/LAKE.rz,e=Math.hypot(u,v)/LSH(Math.atan2(v,u));if(e<1){const di=Math.hypot(x-ISLE.x,z-ISLE.z)/ISLE.r;if(di<1.35)return Math.max(e,1+(1.35-di)/1.35*.4)}return e};
  // Dáng núi hoang (ảnh 13, nơi không có công trình): đỉnh đá dựng đứng nhọn sắc kiểu vách đá Bắc Âu, mọc thành cụm trên vòng núi ngoài;
  // né núi chùa, núi trượt tuyết, trang trại và cuối đường husky. Sườn dốc lộ đá xám Arctic Slate, chỗ thoải phủ tuyết.
  const PEAKS=[];for(let i=0;i<30;i++){const a=i/30*Math.PI*2+.11*Math.sin(i*7.3),r=222+38*Math.sin(i*3.1),x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(Math.hypot(x-SKI.x,z-SKI.z)<126||Math.hypot(x-HILL.x,z-HILL.z)<75||Math.hypot(x-FARM.x,z-FARM.z)<85||Math.hypot(x-176,z+2)<70)continue;
    PEAKS.push({x,z,A:85+80*(.5+.5*Math.sin(i*5.3)),R:34+16*(.5+.5*Math.cos(i*2.7))});if(i%2===0)PEAKS.push({x:x+Math.cos(a+1.7)*28,z:z+Math.sin(a+1.7)*28,A:55+40*(.5+.5*Math.cos(i*1.9)),R:26})}
  function H(x,z){const r=Math.hypot(x,z);let h=(vn(x*.025,z*.025)-.5)*1.3+(vn(x*.07+9,z*.07)-.5)*.4;
    {const k=sm(175,320,r),rid=1-Math.abs(vn(x*.011,z*.011)*2-1),rid2=1-Math.abs(vn(x*.03+5,z*.03)*2-1);h+=k*(10+rid*rid*72+rid2*14);if(r>150)for(const q of PEAKS){const dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<q.R*1.5){const th=Math.atan2(dz,dx),rr=q.R*(1+.32*Math.sin(3*th+q.A)+.16*Math.sin(5*th+q.R)),t=1-d/rr;if(t>0){const n=vn(x*.12+q.x,z*.12)*.3+.7;h=Math.max(h,q.A*Math.pow(t,1.55)*n+8)}}}}/* núi tuyết vòng ngoài, sống núi nhọn, đỉnh đá dựng */
    const dh=Math.hypot(x-HILL.x,z-HILL.z);h+=HILL.h*(1-sm(HILL.r*.35,HILL.r,dh));/* đồi chùa */
    {const dm=Math.hypot(x-IGLOOS[1][0],z-IGLOOS[1][1]);h+=5*(1-sm(5,15,dm))}/* đồi tuyết dưới Lều Đồi Tuyết */
    {const dq=Math.hypot(x-SKI.x,z-SKI.z);h+=SKI.h*(1-sm(SKI.r*.12,SKI.r,dq))}/* núi Đỉnh Tuyết Yên */
    {const er=Math.hypot((x-RINK.x)/RINK.rx,(z-RINK.z)/RINK.rz);if(er<1.5)h*=sm(1,1.5,er)}/* đồi rừng sau lều kính */
    const e=lakeE(x,z);if(e<1.25)h=e<1?-.6:-.6+(h+.6)*sm(1,1.25,e);return h}
  const iplY=(x,z)=>{const d=Math.hypot(x-IPL.x,z-IPL.z);if(d>=IPL.R[2])return null;if(IPL.y==null)IPL.y=H(ISLE.x,ISLE.z);return IPL.y+(d<IPL.R[0]?IPL.T[0]:d<IPL.R[1]?IPL.T[1]:IPL.T[2])};/* đứng trên bệ, trên bậc đá quanh bệ */
  const groundY=(x,z)=>{const p=iplY(x,z);return p!=null?p:lakeE(x,z)<1?ICE_Y:H(x,z)};

  // ---------- gộp hình: mỗi nhóm vật liệu là một lưới, ít lệnh vẽ, chạy nhẹ trên điện thoại ----------
  const G={box:new THREE.BoxGeometry(1,1,1),cone:new THREE.ConeGeometry(1,1,7,1,true),cone12:new THREE.ConeGeometry(1,1,12),cyl:new THREE.CylinderGeometry(1,1,1,8),cyl12:new THREE.CylinderGeometry(1,1,1,14),sph:new THREE.SphereGeometry(1,10,8),sphLo:new THREE.SphereGeometry(1,6,5),
    prism:new THREE.CylinderGeometry(1,1,1,3).rotateX(-Math.PI/2).translate(0,.5,0).scale(1/1.732,1/1.5,1),pyr4:new THREE.CylinderGeometry(.0001,1,1,4,1).rotateY(Math.PI/4),frus:new THREE.CylinderGeometry(.62,1,1,4,1).rotateY(Math.PI/4),cyl6:new THREE.CylinderGeometry(1,1,1,6),ico:new THREE.IcosahedronGeometry(1,0)};
  for(const k in G)if(G[k].index)G[k]=G[k].toNonIndexed();
  // 29/11 họa tiết Chùa Tuyết Yên: cờ trắng thêu hoa sen vàng (đáy nhọn), khung cửa sổ đêm nhìn ra rừng thông tuyết
  const LOTUS_BANNER=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.fillStyle='#f6f0e2';x.beginPath();x.moveTo(6,0);x.lineTo(122,0);x.lineTo(122,222);x.lineTo(64,252);x.lineTo(6,222);x.closePath();x.fill();
    x.strokeStyle='#c9a24e';x.lineWidth=4;x.stroke();x.lineWidth=3.5;for(const a of [-1.15,-.58,0,.58,1.15]){x.save();x.translate(64,150);x.rotate(a);x.beginPath();x.ellipse(0,-30,a?10:12,30,0,0,Math.PI*2);x.stroke();x.restore()}
    x.beginPath();x.moveTo(28,158);x.quadraticCurveTo(64,180,100,158);x.stroke();t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}})();
  const SNOW_WIN=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#24365a');gr.addColorStop(.7,'#4a6890');gr.addColorStop(1,'#c9d6e6');x.fillStyle=gr;x.fillRect(0,0,128,256);
    x.fillStyle='#e8eef6';x.fillRect(0,214,128,42);for(const [px,h,w] of [[22,120,30],[70,150,38],[112,105,28],[46,80,20]]){x.fillStyle='#1e3a34';for(let i=0;i<4;i++){const y0=216-h+i*h/4.2;x.beginPath();x.moveTo(px,y0);x.lineTo(px-w*(.45+i*.18),y0+h/3);x.lineTo(px+w*(.45+i*.18),y0+h/3);x.fill();x.fillStyle='#eef3f8';x.beginPath();x.moveTo(px,y0);x.lineTo(px-w*(.25+i*.1),y0+h/7);x.lineTo(px+w*(.25+i*.1),y0+h/7);x.fill();x.fillStyle='#1e3a34'}}
    x.fillStyle='#ffffff';for(let i=0;i<40;i++){x.globalAlpha=.6;x.fillRect((i*37)%128,(i*53)%210,2,2)}x.globalAlpha=1;t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}})();
  const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color();
  const MX=(x,y,z,sx,sy,sz,rx,ry,rz)=>{_e.set(rx||0,ry||0,rz||0,'YXZ');_q.setFromEuler(_e);return new THREE.Matrix4().compose(_v.set(x,y,z),_q,_s.set(sx,sy==null?sx:sy,sz==null?sx:sz))};
  /* 09/12 (người dùng dặn "vẽ mảng màu cho cây thông và đồ vật nhìn tự nhiên, không làm quá chi tiết"): màu mỗi đỉnh được pha sẵn lúc dựng cảnh,
     không thêm mặt, không thêm phép tính lúc vẽ nên đồ họa nhẹ và đồ họa đẹp đều có, máy không nặng thêm. Gồm: mảng sáng tối lớn theo khu (~20 m, khóm cây đậm nhạt),
     mảng vừa (~3 m) cho từng tầng lá, mỗi mảnh một sắc hơi khác, sắc xanh ngả ấm (ô liu) hoặc ngả lạnh theo mảng; tầng lá nón sẫm dần vào trong thân, sáng ở mép;
     thân cây, đồ vật sẫm nhẹ sát gốc; mặt úp xuống sẫm hơn; chỗ sẫm ngả xanh lạnh như bóng trên tuyết. Tuyết, đồ trắng chỉ đổi rất nhẹ. Thử: ?mangmau=0 để so với bản phẳng cũ */
  const MV=(()=>{const ly=new WeakMap(),h=(x,z)=>{let n=(Math.imul(x|0,374761393)+Math.imul(z|0,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296},
    vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z);let fx=x-i,fz=z-j;fx=fx*fx*(3-2*fx);fz=fz*fz*(3-2*fz);const a=h(i,j),b=h(i+1,j),c=h(i,j+1),d=h(i+1,j+1);return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz},
    o=[0,0,0],M={on:!/[?&]mangmau=0/.test(location.search),cones:null,
    ly(geo){let a=ly.get(geo);if(a)return a;const P=geo.attributes.position.array,n=P.length/3;let lo=1e9,hi=-1e9;for(let i=1;i<P.length;i+=3){if(P[i]<lo)lo=P[i];if(P[i]>hi)hi=P[i]}const d=hi-lo||1;a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=(P[i*3+1]-lo)/d;ly.set(geo,a);return a},
    /* r,g,b màu gốc · s độ mạnh (thông 1, đồ vật ~.7) · pn: 1 cây thông, 2 tầng lá hình nón · px,pz gốc mảnh · x,y,z toạ độ đỉnh · ny pháp tuyến hướng lên · l độ cao trong mảnh 0..1 */
    f(r,g,b,s,pn,px,pz,x,y,z,ny,l){if(!M.on){o[0]=r;o[1]=g;o[2]=b;return o}const lum=.3*r+.55*g+.15*b;if(lum>.5)s*=.25;
      const big=vn(x*.045+31,z*.045-17)-.5,mid=vn(x*.32+y*.22,z*.32-y*.27)-.5,pc=h(px*7.3+1e3,pz*7.3+2e3)-.5;
      if(pn&&g>r&&g>=b*.9&&lum<.3){/* 09/12 (lần 2, người dùng: nhìn từ camera mặc định hai bản giống nhau): lá thông tối nên nhân hệ số không thấy được.
           Nay pha thẳng về hai tông: xanh ô liu ấm và xanh lam lạnh (theo mảng lớn và từng cây), cùng độ sáng đậm nhạt theo cây, vẫn dịu */
        const hw=Math.min(1,Math.max(0,.5+(vn(x*.03-9,z*.03+40)-.5)*2.2+pc*.9)),lt=Math.min(1,Math.max(0,.5+big*1.4+h(px*3.1+7,pz*3.1-5)*.9-.45+mid*.5)),L=.6+1.1*lt,
          tr=(.018+.05*hw)*L,tg=(.06+.035*hw)*L,tb=(.062-.03*hw)*L,a=.9*s;r+=(tr-r)*a;g+=(tg-g)*a;b+=(tb-b)*a}
      let k=1+(big*.5+mid*.45+pc*.3)*s*(pn?.6:1);
      k*=pn===2?1-s*.45*l:pn?1-s*.35*(1-l):1-s*.3*Math.max(0,1-l*3);/* nón lá: sẫm vào trong, sáng mép · thân, khối lá: sẫm gốc · đồ vật: sẫm nhẹ sát đất */
      if(ny<0)k*=1+ny*.35*s;
      let R=r*k,Gg=g*k,B=b*k;const cool=Math.max(0,1-k)*.45;B*=1+cool*.6;R*=1-cool*.25;
      if(!pn&&g>r&&g>=b*.9){const w=(big*1.2+pc*.8)*s;R*=1+w*.7;B*=1-w*.4}/* đồ vật xanh lá: mảng ngả ô liu ấm, mảng ngả lam lạnh */
      o[0]=R>0?R:0;o[1]=Gg>0?Gg:0;o[2]=B>0?B:0;return o}};return M})();
  class Batch{constructor(){this.p=[];this.n=[];this.c=[];this.T=new THREE.Matrix4()}
    at(x,y,z,ry,s){this.T=MX(x,y,z,s||1,s||1,s||1,0,ry||0,0);return this}
    reset(){this.T=new THREE.Matrix4();return this}
    add(geo,col,m){if(this.k!==undefined&&GRID.rec)return gridRec(this,geo,col,m);const g=geo.clone();g.applyMatrix4(_m.multiplyMatrices(this.T,m));const P=g.attributes.position.array,N=g.attributes.normal.array;_c.set(col);
      const LY=MV.ly(geo),e=_m.elements,px=e[12],pz=e[14];if(!this.v)this.v=[];
      for(let i=0;i<P.length;i++){this.p.push(P[i]);this.n.push(N[i])}for(let i=0;i<P.length/3;i++){this.c.push(_c.r,_c.g,_c.b);this.v.push(LY[i],px,pz)}g.dispose();return this}
    b(col,x,y,z,sx,sy,sz,ry,rx,rz){return this.add(G.box,col,MX(x,y,z,sx,sy,sz,rx,ry,rz))}
    geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.computeBoundingSphere();return g}
    mesh(mat){const g=this.geo();if((mat===LAM||mat===LAMI)&&this.v&&this.v.length===this.c.length){/* 09/12: đồ vật (xe trượt, thú, vòng quay…) cũng có mảng màu nhẹ */const C=g.attributes.color.array,P=this.p,N=this.n,V=this.v;
        for(let i=0;i<C.length;i+=3){const q=MV.f(C[i],C[i+1],C[i+2],.7,0,V[i+1],V[i+2],P[i],P[i+1],P[i+2],N[i+1],V[i]);C[i]=q[0];C[i+1]=q[1];C[i+2]=q[2]}}
      return new THREE.Mesh(g,mat)}}
  /* 08/12 giai đoạn 1 (ảnh mẫu của người dùng): tuyết không còn là mặt phẳng trắng. Mọi bề mặt trắng ngửa lên trời (mặt đất, mái, đụn tuyết)
     có gợn sóng nhỏ do gió (pháp tuyến nhiễu theo toạ độ thế giới) và hạt tuyết lấp lánh đổi theo góc nhìn; ban đêm hạt sáng hơn để bắt ánh phát sáng. */
  const snowSurf=(mat,k)=>{mat.onBeforeCompile=sh=>{sh.uniforms.night=U.night;sh.uniforms.hq=U.hq;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSW;').replace('#include <fog_vertex>','#include <fog_vertex>\nvSW=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
        varying vec3 vSW;uniform float night,hq;
        float snh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float snn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(snh(i),snh(i+vec2(1,0)),f.x),mix(snh(i+vec2(0,1)),snh(i+vec2(1,1)),f.x),f.y);}
        float snH(vec2 p){return snn(p*.55)*.55+snn(vec2(p.x*1.6+p.y*.5,p.y*2.6)+7.)*.32+snn(p*5.3+3.)*.13;}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        float snUp=dot(normal,normalize(mat3(viewMatrix)*vec3(0.,1.,0.)));float snL=dot(diffuseColor.rgb,vec3(.3,.55,.15));
        float snM=smoothstep(.62,.8,snL)*smoothstep(.5,.85,snUp)*hq;float snD=length(vViewPosition);
        if(snM>0.){vec2 q=vSW.xz;float e=.07,h0=snH(q),hx=snH(q+vec2(e,0.)),hz=snH(q+vec2(0.,e));
          vec3 gw=vec3(h0-hx,0.,h0-hz)/e*${(.6*k).toFixed(3)}*snM*(1.-smoothstep(20.,90.,snD));normal=normalize(normal+mat3(viewMatrix)*gw);}`)
      .replace('#include <opaque_fragment>',`if(snM>0.){vec3 cl=floor(vSW*9.);float r=snh(cl.xz+cl.y*13.1);vec3 V=normalize(vViewPosition);
          float tw=snh(cl.xz*1.7+floor(dot(V,vec3(19.,23.,29.))*2.5));float sp=step(.985,r)*step(.55,tw)*snM*(1.-smoothstep(5.,26.,snD))*smoothstep(.42,.12,length(fract(vSW.xz*9.)-.5));
          outgoingLight+=vec3(.92,.96,1.)*sp*(.3+.85*night);}
        #include <opaque_fragment>`)};mat.customProgramCacheKey=()=>'snow'+k;return mat};
  const LAM=snowSurf(new THREE.MeshLambertMaterial({vertexColors:true}),.6),GLOW=new THREE.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false});
  // ---------- Tải bản đồ theo khu (29/11, như Vịnh Yên): lúc vào Xứ Yên chỉ dựng các khu quanh người chơi; đi tới đâu dựng tới đó,
  // mỗi khung hình vài mili giây, khu đã xa thì ẩn. Mã dựng công trình giữ nguyên: sáu lớp cảnh chung (S, L, LA, T, XS, XL) không gộp hình ngay
  // mà ghi lại từng mảnh (hình mẫu, màu, ma trận) vào ô lưới 60 m theo gốc của công trình; tới gần mới gộp thành lưới của ô đó.
  // Núi nền vòng ngoài (xa hơn 330 m) luôn dựng. Ô có công trình cao (cây thông lớn, chùa) được tải sớm hơn để không hiện ra trước mắt.
  const GRID={LOD:LOW?100:130,pine:false,C:60,LOAD:LOW?190:230,DROP:LOW?250:300,NEAR:60,FAR:330,BUD:LOW?4:6,cells:new Map(),todo:null,scanT:0,rec:true,on:false,lx:1e9,lz:1e9,cx:1e9,cz:1e9,winMs:[]};
  const GLO=new Map([[G.cone,new THREE.ConeGeometry(1,1,4,1,true).toNonIndexed()],[G.ico,new THREE.OctahedronGeometry(1,0)]]);/* cây thông ở xa: nón 4 mặt thay nón 7 mặt, khối 8 mặt thay khối 20 mặt */
  const GSH=new Set(Object.values(G)),_gm=new THREE.Matrix4(),_gn=new THREE.Matrix3();
  function gridRec(B,geo,col,m){const M=_m.multiplyMatrices(B.T,m).elements,t=B.T.elements;let x=t[12],z=t[14];if(!x&&!z&&!t[13]){x=M[12];z=M[14]}/* cả công trình theo gốc của nó (S.at), mảnh vẽ toạ độ tuyệt đối theo chính nó */
    const far=Math.hypot(x,z)>GRID.FAR,i=Math.floor(x/GRID.C),j=Math.floor(z/GRID.C),key=far?'far':i+','+j;let c=GRID.cells.get(key);
    if(!c){c={far,i,j,q:[[],[],[],[],[],[],[],[],[]],nv:[0,0,0,0,0,0,0,0,0],top:0,g:null,xg:null,out:null,k:0,p:0};GRID.cells.set(key,c)}
    if(!GSH.has(geo))geo=geo.clone();_c.set(col);const k=GRID.pine&&B.k===3?6:B.k,q=c.q[k];q.push(geo,_c.r,_c.g,_c.b);for(let n=0;n<16;n++)q.push(M[n]);
    c.nv[k]+=geo.attributes.position.count;
    if(k===6){const lo=GLO.get(geo);if(lo){const q7=c.q[7];q7.push(lo,_c.r,_c.g,_c.b);for(let n=0;n<16;n++)q7.push(M[n]);c.nv[7]+=lo.attributes.position.count}}/* bản nhẹ: cùng chỗ, cùng màu, ít mặt hơn; thân cây bỏ */const up=x===t[12]&&z===t[14]?M[13]-t[13]:0;if(up>c.top)c.top=up;return B}/* độ cao công trình tính từ gốc của nó (không tính độ cao núi) */
  function cellStep(c,dl){/* dựng dần một ô; hết thời gian của khung hình thì dừng, khung sau làm tiếp */
    if(!c.out)c.out=c.nv.map(n=>n?{p:new Float32Array(n*3),n:new Float32Array(n*3),c:new Float32Array(n*3),o:0}:null);
    for(;c.k<9;c.k++,c.p=0){const q=c.q[c.k],O=c.out[c.k];
      const vs=c.k===1||c.k===2||c.k===5?0:c.k===3||c.k===6||c.k===7?1:c.k===8?.45:.7;/* 09/12 mảng màu: bỏ qua cửa sổ, đèn; cây thông đậm nhất */if(vs&&!MV.cones)MV.cones=new Set([G.cone,G.cone12,GLO.get(G.cone)]);
      while(c.p<q.length){const P=q[c.p].attributes.position.array,N=q[c.p].attributes.normal.array,r=q[c.p+1],g=q[c.p+2],b=q[c.p+3],LY=vs?MV.ly(q[c.p]):null,pn=vs===1?(MV.cones.has(q[c.p])?2:1):0;_gm.fromArray(q,c.p+4);_gn.getNormalMatrix(_gm);const e=_gm.elements,f=f0=>_gn.elements[f0],n0=f(0),n1=f(1),n2=f(2),n3=f(3),n4=f(4),n5=f(5),n6=f(6),n7=f(7),n8=f(8),A=O.p,B=O.n,C=O.c;let o=O.o;
        for(let v=0;v<P.length;v+=3){const x=P[v],y=P[v+1],z=P[v+2],a=N[v],bb=N[v+1],cc=N[v+2];A[o]=e[0]*x+e[4]*y+e[8]*z+e[12];A[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];A[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
          const nx=n0*a+n3*bb+n6*cc,ny=n1*a+n4*bb+n7*cc,nz=n2*a+n5*bb+n8*cc,l=Math.hypot(nx,ny,nz)||1;B[o]=nx/l;B[o+1]=ny/l;B[o+2]=nz/l;if(vs){const w=MV.f(r,g,b,vs,pn,e[12],e[14],A[o],A[o+1],A[o+2],B[o+1],LY[v/3]);C[o]=w[0];C[o+1]=w[1];C[o+2]=w[2]}else{C[o]=r;C[o+1]=g;C[o+2]=b}o+=3}
        O.o=o;c.p+=20;if(!(c.p%640)&&performance.now()>dl)return false}}
    const mk=(k,mat)=>{const O=c.out[k];if(!O)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(O.p,3));g.setAttribute('normal',new THREE.BufferAttribute(O.n,3));g.setAttribute('color',new THREE.BufferAttribute(O.c,3));g.computeBoundingSphere();return new THREE.Mesh(g,mat)};
    c.g=new THREE.Group();c.xg=new THREE.Group();const w=mk(1,GRID.win);if(w)GRID.winMs.push(w);for(const m of [mk(0,LAM),w,mk(2,GLOW),mk(3,LAM)])if(m)c.g.add(m);c.hi=mk(6,LAM);c.lo=mk(7,LAM);if(c.hi)c.g.add(c.hi);if(c.lo){c.lo.visible=false;c.g.add(c.lo)}{const m8=mk(8,LAMI);if(m8)c.g.add(m8);const m4=mk(4,LAM);if(m4)c.g.add(m4);const m5=mk(5,GLOW);if(m5)c.xg.add(m5)}
    c.g.userData.cell=1;sc.add(c.g);GRID.xg.add(c.xg);c.q=null;c.out=null;return true}
  const cellD=(c,x,z)=>{const C=GRID.C,x0=c.i*C,z0=c.j*C;return Math.hypot(Math.max(x0-x,0,x-x0-C),Math.max(z0-z,0,z-z0-C))};
  function gridUpdate(dt,px,pz){if(!GRID.on)return;const cx=cam.position.x,cz=cam.position.z;
    if(Math.hypot(px-GRID.lx,pz-GRID.lz)>40||Math.hypot(cx-GRID.cx,cz-GRID.cz)>60)dt=0;/* vừa đi nhanh tới khu khác (Bản đồ, Hội chợ, Hoạt động, ra khỏi nhà): dựng ngay khu ở đó trước khi vẽ */
    GRID.lx=px;GRID.lz=pz;GRID.cx=cx;GRID.cz=cz;GRID.scanT-=dt;
    if(dt===0||GRID.scanT<=0||!GRID.todo){GRID.scanT=.35;const todo=[];cullScan();
      const zk=Math.max(1,.601/Math.tan(cam.fov*Math.PI/360));for(const c of GRID.cells.values()){const d=c.far?0:Math.max(0,Math.min(cellD(c,px,pz),cellD(c,cx,cz))-(c.top>8?c.top*1.5:0));if(c.g){const v=d<GRID.DROP;c.g.visible=v;c.xg.visible=v;if(v&&c.lo){const far=Math.min(cellD(c,px,pz),cellD(c,cx,cz))>GRID.LOD*zk;c.lo.visible=far;if(c.hi)c.hi.visible=!far}}else if(d<GRID.LOAD)todo.push([d,c])}
      todo.sort((a,b)=>a[0]-b[0]);GRID.todo=todo}
    const dl=performance.now()+(dt===0?(LOW?20:40):GRID.BUD);
    while(GRID.todo.length){const [d,c]=GRID.todo[0];if(c.g){GRID.todo.shift();continue}const must=d<=GRID.NEAR;if(!must&&performance.now()>dl)break;if(cellStep(c,must?Infinity:dl))GRID.todo.shift();else break}}
  // 29/11 (người dùng hỏi "đi đến đâu vẽ đến đó"): ngoài các ô lưới, cảnh còn hơn 300 vật riêng (tượng Phật, đồ chơi, gian hàng, xe, thú) luôn được vẽ dù ở rất xa.
  // flat(g): gộp một nhóm tĩnh nhiều mảnh (tượng Phật ~250 mảnh) thành vài lưới theo vật liệu, dáng giữ y nguyên, ít lệnh vẽ hơn hẳn.
  // CULL: vật riêng ở xa và nhỏ trên màn hình thì tạm không vẽ (chỉ đổi lớp hiển thị, không đụng .visible của trò chơi; chạm từ xa vẫn như cũ),
  // ngưỡng theo cỡ vật: vật càng nhỏ càng ẩn sớm, chỉ ẩn khi vật còn chưa tới vài điểm ảnh và đã chìm trong sương; lại gần thì hiện lại.
  function flat(g){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),by=new Map(),keep=[];
    g.traverse(o=>{if(o===g)return;if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.visible||Array.isArray(o.material)||o.children.length||o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender){if(o.isMesh||o.isSprite||o.isPoints)keep.push(o);return}
      let p=o.parent,ok=true;for(;p&&p!==g;p=p.parent)if(!p.visible)ok=false;if(!ok){keep.push(o);return}const k=o.material.id+'|'+o.renderOrder;if(!by.has(k))by.set(k,[]);by.get(k).push(o)});
    if(keep.length)return g;/* nhóm có mảnh động hoặc ẩn: để nguyên cho an toàn */
    const out=[],nm=new THREE.Matrix3(),mm=new THREE.Matrix4();
    for(const ms of by.values()){if(ms.length<2){out.push(ms);continue}const uv=ms.every(o=>o.geometry.attributes.uv)&&!!ms[0].material.map;let nv=0,ni=0;
      for(const o of ms){const gg=o.geometry;nv+=gg.attributes.position.count;ni+=gg.index?gg.index.count:gg.attributes.position.count}
      const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=uv?new Float32Array(nv*2):null,I=new (nv>65535?Uint32Array:Uint16Array)(ni);let v0=0,i0=0;
      for(const o of ms){const gg=o.geometry,pa=gg.attributes.position,na=gg.attributes.normal,n=pa.count;mm.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mm);const e=mm.elements,f=nm.elements,flip=mm.determinant()<0;
        for(let v=0;v<n;v++){const x=pa.getX(v),y=pa.getY(v),z=pa.getZ(v),q=(v0+v)*3;P[q]=e[0]*x+e[4]*y+e[8]*z+e[12];P[q+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[q+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
          if(na){const a=na.getX(v),b=na.getY(v),c=na.getZ(v),nx=f[0]*a+f[3]*b+f[6]*c,ny=f[1]*a+f[4]*b+f[7]*c,nz=f[2]*a+f[5]*b+f[8]*c,l=Math.hypot(nx,ny,nz)||1;N[q]=nx/l;N[q+1]=ny/l;N[q+2]=nz/l}
          if(U){U[(v0+v)*2]=gg.attributes.uv.getX(v);U[(v0+v)*2+1]=gg.attributes.uv.getY(v)}}
        const ix=gg.index;const cnt=ix?ix.count:n;for(let t=0;t<cnt;t+=3){const a=ix?ix.getX(t):t,b=ix?ix.getX(t+1):t+1,c=ix?ix.getX(t+2):t+2;I[i0+t]=v0+a;I[i0+t+1]=v0+(flip?c:b);I[i0+t+2]=v0+(flip?b:c)}
        v0+=n;i0+=cnt}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));if(U)geo.setAttribute('uv',new THREE.BufferAttribute(U,2));geo.setIndex(new THREE.BufferAttribute(I,1));geo.computeBoundingSphere();
      const m=new THREE.Mesh(geo,ms[0].material);m.renderOrder=ms[0].renderOrder;out.push([m]);for(const o of ms){o.parent.remove(o);o.geometry.dispose()}}
    for(const c of [...g.children])g.remove(c);for(const ms of out)for(const o of ms){if(o.parent===null||o.parent!==g){/* mảnh đơn: đặt lại theo toạ độ của nhóm */if(o.parent&&o.parent!==g){mm.multiplyMatrices(inv,o.matrixWorld);o.parent.remove(o);mm.decompose(o.position,o.quaternion,o.scale)}g.add(o)}}
    return g}
  const CULL={on:false,L:[],SZ:LOW?120:150,_v:new THREE.Vector3(),_m:new THREE.Matrix4(),_s:new THREE.Sphere()};
  function cullCollect(){sc.updateMatrixWorld(true);const skip=new Set([GRID.xg]);CULL.L=[];
    for(const o of sc.children){if(skip.has(o)||o.userData.cell||o.userData.noCull||o.isLight||o.isPoints||o.name==='ground')continue;if(Math.hypot(o.position.x-HILL.x,o.position.z-HILL.z)<22)continue;/* 30/11 (người dùng dặn): khu chùa Tuyết Yên để nguyên như cũ, luôn vẽ */const ms=[],inv=CULL._m.copy(o.matrixWorld).invert(),sph=[];
      o.traverse(q=>{if(!(q.isMesh||q.isSprite||q.isLine))return;ms.push(q);const g=q.geometry;if(!g||!g.attributes||!g.attributes.position)return;if(!g.boundingSphere)g.computeBoundingSphere();const s=g.boundingSphere.clone().applyMatrix4(q.matrixWorld).applyMatrix4(inv);if(isFinite(s.radius))sph.push(s)});
      if(!ms.length||!sph.length)continue;const c=new THREE.Vector3();for(const s of sph)c.add(s.center);c.divideScalar(sph.length);let r=0;for(const s of sph)r=Math.max(r,c.distanceTo(s.center)+s.radius);
      if(r>60)continue;/* núi, trời, mặt hồ: luôn vẽ */CULL.L.push({o,c,r:r+.3,ms,hid:false})}
    CULL.on=true}
  function cullScan(){if(!CULL.on)return;const cp=cam.position,v=CULL._v,zk=Math.max(1,.601/Math.tan(cam.fov*Math.PI/360));/* thu hẹp góc nhìn (ngắm cực quang, cabin) thì vật trông to hơn: hiện xa hơn */
    for(const e of CULL.L){v.copy(e.c).applyMatrix4(e.o.matrixWorld);const r=e.r*e.o.matrixWorld.getMaxScaleOnAxis(),lim=Math.min(GRID.DROP*zk,Math.max(GRID.NEAR,r*CULL.SZ*zk)),d=v.distanceTo(cp)-r;
      const h=e.hid?d>lim*.9:d>lim;if(h!==e.hid){e.hid=h;for(const q of e.ms)if(h)q.layers.set(5);else q.layers.set(0)}}}
  const S=new Batch(),L=new Batch(),LA=new Batch(),T=new Batch(),XS=new Batch(),XL=new Batch();[S,L,LA,T,XS,XL].forEach((b,k)=>{b.k=k});/* L: cửa sổ, đèn nhà, chỉ sáng ở bản Giáng sinh · LA: luôn sáng (chùa, đèn đá, lửa, lều) *//* XS, XL: trang trí Giáng sinh, chỉ hiện ở phiên bản Giáng sinh */
  {const _xa=XL.add.bind(XL),_sc=new THREE.Vector3(),_wc=new THREE.Color('#ffb030'),_bc=new THREE.Color();XL.add=function(geo,col,m){if(geo===G.sphLo||geo===G.ico){_sc.setFromMatrixScale(m);if(_sc.x<.16){m=m.clone().scale(_sc.set(1.25,1.25,1.25));col=_bc.set(col).lerp(_wc,.5).getHex()}}return _xa(geo,col,m)}}/* 28/11: bóng đèn trang trí to hơn chút (người dùng dặn tăng độ sáng), sau đó ngả vàng óng ấm kiểu đèn Giáng sinh (người dùng dặn tăng màu vàng) */
  const LIT=()=>true;const I4=new THREE.Matrix4(),bulb=(x,y,z,c)=>{const t0=XL.T;XL.T=I4;XL.add(G.sphLo,c||'#ffd896',MX(x,y,z,.075));XL.T=t0};
  const stripLine=(a,b,th,col)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);if(l<.01)return;XL.add(G.box,col||'#ffc35a',MX((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,th||.1,th||.1,l+(th||.1),-Math.asin(dy/l),Math.atan2(dx,dz),0))};/* 28/11 theo mẫu toàn khu: dải đèn vàng ấm liền mảnh thay dây bóng chấm (chỉ sáng ở cảnh đêm) */
  // 28/11 vẽ lại dải sáng mép lối đi (người dùng báo bị lòi ra): mép mỗi lối lệch đều 1.75 m theo pháp tuyến trung bình ở mỗi đỉnh nên ôm cong liền mạch;
  // lấy mẫu dày dọc mép rồi bỏ mọi điểm rơi vào mặt một lối khác (giao lộ, vòng quảng trường, chỗ lối cong gấp), nên dải dừng gọn ở giao lộ, không vắt qua mặt đường.
  {const EW=1.75,SEG=[];for(const p of PATHS)for(let i=0;i+1<p.length;i++)SEG.push([p[i][0],p[i][1],p[i+1][0],p[i+1][1]]);
    const onRoad=(x,z)=>{for(const [ax,az,bx,bz] of SEG){const dx=bx-ax,dz=bz-az,L2=dx*dx+dz*dz;if(L2<1e-6)continue;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L2)),ex=x-ax-dx*t,ez=z-az-dz*t;if(ex*ex+ez*ez<(EW-.06)*(EW-.06))return true}return false};
    const t0=XL.T;XL.T=I4;
    for(const p of PATHS){const n=p.length;if(n<2)continue;const closed=Math.hypot(p[0][0]-p[n-1][0],p[0][1]-p[n-1][1])<.5;
      const nrm=p.map((q,i)=>{const a=p[i>0?i-1:(closed?n-2:0)],b=p[i<n-1?i+1:(closed?1:n-1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [-dz/l,dx/l]});
      for(const sd of [-1,1]){const E=p.map((q,i)=>{const [nx,nz]=nrm[i];let k=1;if(i>0&&i<n-1){const ux=p[i][0]-p[i-1][0],uz=p[i][1]-p[i-1][1],ul=Math.hypot(ux,uz)||1;k=1/Math.max(.5,Math.abs((-uz/ul)*nx+(ux/ul)*nz))}return [q[0]+nx*EW*k*sd,q[1]+nz*EW*k*sd]});
        let prev=null;for(let i=0;i+1<n;i++){const [ax,az]=E[i],[bx,bz]=E[i+1],m=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/1.1));
          for(let j=(i?1:0);j<=m;j++){const t=j/m,x=ax+(bx-ax)*t,z=az+(bz-az)*t,ok=!onRoad(x,z);if(ok)XL.add(G.ico,(j+i)%3?'#ffd58a':'#fff1cc',MX(x,H(x,z)+.1,z,.075));prev=null}/* 02/12 (người dùng dặn): vẽ lại đèn đường thành chuỗi bóng nhỏ ấm cách nhau khoảng 1 m thay dải vàng liền */}}}
    XL.T=t0}/* nguyên tắc toàn bản đồ: không cột đèn, chỉ đèn nhỏ gắn trên đường, hàng rào, kiến trúc, và chỉ bật ở bản Giáng sinh */const _lv=new THREE.Vector3();{const _la=L.add.bind(L);L.add=function(geo,col,m){if(geo===G.sphLo||geo===G.sph||col==='#ffd08a'){const t0=XL.T;XL.T=this.T;XL.add(geo,col,m);XL.T=t0;return this}return _la(geo,col,m)}}/* bóng đèn trang trí chỉ bật cùng nút Giáng sinh *//* S: vật thể thường · L: đèn, cửa sổ sáng · T: cây thông */
  const colliders=[],TG={};const block=(x,z,r)=>colliders.push([x,z,r]);/* vật cản hình hộp theo đúng mặt bằng nhà (vòng tròn cũ để hở góc nhà, đi xuyên vách được) */const blockBox=(x,z,ry,hw,hd,lx,lz)=>{const cs=Math.cos(ry),sn=Math.sin(ry);lx=lx||0;lz=lz||0;colliders.push([x+cs*lx+sn*lz,z-sn*lx+cs*lz,Math.hypot(hw,hd),cs,sn,hw,hd])};

  // ---------- bầu trời đêm xanh thẫm và cực quang (theo ảnh chụp cực quang thật: dải lục toả tia, viền tím hồng) ----------
  // Cực quang: dải sáng uốn lượn ở "độ cao" cố định, dò dọc tia nhìn qua nhiều lớp nên có tia dọc và màu đổi theo chiều cao.
  const U={time:{value:0},boost:{value:1},camP:{value:new THREE.Vector3()},meP:{value:new THREE.Vector3()},fadeR:{value:0},night:{value:0},inGlow:{value:0},hq:{value:HQ?1:0}};
  // Làm mờ vật cản trước camera (như Rừng Yên, Vịnh Yên: vật cản giữa camera và nhân vật trong suốt bớt, không bị xoá).
  // Cảnh Xứ Yên gộp thành vài lưới lớn nên làm mờ theo điểm ảnh: phần vật thể nằm trong ống quanh đường nhìn camera → nhân vật
  // bị đục lỗ lưới mịn khoảng 75% (giống độ mờ .25 ở Rừng Yên), mép ống mờ dần; đoạn sát nhân vật giữ nguyên để không mờ chỗ đang đứng.
  const seeThrough=m=>{m.onBeforeCompile=sh=>{sh.uniforms.camP=U.camP;sh.uniforms.meP=U.meP;sh.uniforms.fadeR=U.fadeR;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSeeW;').replace('#include <project_vertex>','#include <project_vertex>\nvSeeW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSeeW;uniform vec3 camP,meP;uniform float fadeR;').replace('void main() {','void main() {\n if(fadeR>0.){vec3 ab=meP-camP;float L2=max(dot(ab,ab),1.),t=dot(vSeeW-camP,ab)/L2,lim=1.-2.2/sqrt(L2);if(t>0.&&t<lim){float d=length(vSeeW-(camP+ab*t)),k=smoothstep(fadeR,fadeR*.45,d)*smoothstep(0.,.08,t);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(n<k*.75)discard;}}');};m.customProgramCacheKey=()=>'seeThrough'};seeThrough(LAM);seeThrough(GLOW);
  /* 05/12 (người dùng dặn): bên trong gian hàng hội chợ và sân khấu sáng ấm. Không thêm đèn động (nặng trên điện thoại): phần bên trong vẽ bằng vật liệu riêng (lớp 8 của lưới theo khu),
     tự toả ánh vàng ấm theo đúng màu của nó; đêm Giáng sinh sáng rõ như có đèn trong gian, ban ngày chỉ nhích nhẹ cho đỡ tối dưới mái */
  const LAMI=new THREE.MeshLambertMaterial({vertexColors:true});seeThrough(LAMI);{const f0=LAMI.onBeforeCompile;LAMI.onBeforeCompile=sh=>{f0(sh);sh.uniforms.inGlow=U.inGlow;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float inGlow;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vColor.rgb*vec3(1.,.82,.6)*inGlow;')};LAMI.customProgramCacheKey=()=>'seeThroughIn'}
  const inMats=[],_inW=new THREE.Color(1,.82,.6),inGlowSet=()=>{const g=U.inGlow.value;for(const m of inMats){m.emissive.copy(m.color).multiply(_inW).multiplyScalar(g);if(m.map&&m.emissiveMap!==m.map){m.emissiveMap=m.map;m.needsUpdate=true}}},inMat=m=>{if(m&&m.isMeshLambertMaterial&&!inMats.includes(m)){inMats.push(m);inGlowSet()}};/* vải, thẻ, bảng nhỏ bên trong gian: phát sáng theo chính hình của nó */
  const AUR_STEPS=LOW?12:22;
  const SKYFN=`uniform float time,boost,night;
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*n2(p);p=p*2.1+vec2(3.1,1.7);a*=.5;}return v;}
    /* 28/11 (tối): cực quang phủ kín vòm trời. Mỗi dải là tấm rèm đứng thật trong không gian, dò tia nhìn qua nhiều lớp độ cao
       (chiếu lên mặt phẳng ngang ở từng độ cao) nên ở đâu, nhìn hướng nào, kể cả ngửa thẳng lên đỉnh đầu, cũng thấy rèm sáng có tia dọc.
       Chân rèm viền hồng, lõi xanh lục, lên cao ngả xanh ngọc rồi tím. Lớp xa đường chân trời mờ dần để không răng cưa. */
    float band(vec2 q,float c,float A,float k,float ph,float w,float sd,out float al){al=q.x;
      float e=q.y-(c+A*sin(k*q.x+ph+time*.06)+A*.5*sin(k*2.7*q.x-ph*1.3-time*.045));e=abs(e);if(e>w*2.6)return 0.;
      return exp(-e*e/(w*w));}
    float bandRep(vec2 q,float sp,float A,float k,float w,float sd){float c=A*sin(k*q.x+time*.05+sd)+A*.5*sin(k*2.3*q.x-time*.04);float y=q.y-c,id=floor(y/sp+.5),e=abs(y-id*sp);if(e>w*2.6)return 0.;
      float ray=.05+1.2*smoothstep(.35,.8,n2(vec2(q.x*.04-time*.03,id*3.1+sd)));return exp(-e*e/(w*w))*ray;}/* dải lặp đều khắp trời: hướng nào cũng có rèm */
    /* 08/12 (người dùng: cực quang bị vằn vện): trước đây mỗi lớp độ cao lấy mẫu đúng một chỗ cố định nên rèm hiện thành các vệt song song.
       Nay mỗi điểm ảnh lệch lớp lấy mẫu một chút (nhiễu xen kẽ, mắt không thấy hạt), dải rộng hơn khoảng cách lớp để các lớp hòa vào nhau,
       chỉ giữ ba dải lớn vắt qua trời như ảnh mẫu, thêm tia dọc mảnh theo chiều rèm. Ít phép tính hơn bản cũ (3 dải thay vì 7). */
    vec3 aurora(vec3 d){if(d.y<.012)return vec3(0.);vec3 c=vec3(0.);const int N=${AUR_STEPS};
      float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      vec2 wp=d.xz/(d.y+.08)*16.;vec2 warp=vec2(fbm(wp*.025+time*.008),fbm(wp*.025+7.3))*8.-4.;
      for(int i=0;i<N;i++){float v=(float(i)+jit)/float(N),h=11.+v*17.;vec2 p=d.xz*(h/d.y),pw=p+warp*(.55+v*.5);float dist=length(p);if(dist>150.)break;
        float a0,a1,a2;vec2 q1=vec2(pw.x*.8-pw.y*.6,pw.x*.6+pw.y*.8);
        float b0=band(pw,-10.,6.,.055,0.,2.8,1.,a0)*1.2,b1=band(pw,-38.,9.,.038,1.7,3.4,7.,a1),b2=band(q1,16.,7.,.045,3.1,3.,13.,a2)*.85;
        float b=b0*(.2+.8*smoothstep(.25,.8,n2(vec2(pw.x*.5+time*.02,1.))*.65+n2(vec2(pw.x*.09,3.))*.35))+b1*(.2+.8*smoothstep(.25,.8,n2(vec2(pw.x*.42-time*.015,5.))*.65+n2(vec2(pw.x*.08,6.))*.35))+b2*(.2+.8*smoothstep(.25,.8,n2(vec2(q1.x*.45+time*.012,9.))*.65+n2(vec2(q1.x*.08,8.))*.35));
        if(b<.002)continue;
        float prof=smoothstep(0.,.05,v)*pow(1.-v,.6)*(.7+2.2*exp(-v*6.));
        vec3 col=mix(vec3(.3,1.,.45),vec3(.02,1.,.38),smoothstep(.0,.1,v));col=mix(col,vec3(.05,.95,.7),smoothstep(.22,.42,v));col=mix(col,vec3(.62,.12,1.),smoothstep(.38,.72,v));col=mix(col,vec3(1.,.22,.78),.45*smoothstep(.72,1.,v));/* 08/12 tối: xanh lục và tím rực hơn */
        c+=col*b*prof*smoothstep(150.,60.,dist);}
      c*=2.1/float(N)*smoothstep(.012,.12,d.y)*boost;return c/(1.+c*.22);}
    vec3 skyCol(vec3 d){float y=d.y;vec3 c=mix(vec3(.3,.42,.6),vec3(.07,.13,.28),smoothstep(0.,.28,y));c=mix(c,vec3(.012,.025,.075),smoothstep(.28,.9,y));/* 28/11: đỉnh trời xanh đêm thẫm cho cực quang nổi */c*=mix(1.,.32,night);/* bản Giáng sinh: trời tối */
      float south=max(0.,d.z);c+=vec3(.22,.12,.2)*pow(south,2.)*exp(-max(y,0.)*9.)*.5;
      vec2 g=floor(d.xz/(abs(d.y)+.35)*260.);float st=step(.9965,h2(g))*smoothstep(.04,.3,y);c+=vec3(.9,.95,1.)*st*(.55+.45*sin(time*2.+h2(g+3.)*40.));
      c+=aurora(d);return c;}`;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1200,40,20),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:SKYFN+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=d.y<0.?vec3(.3,.42,.6)*mix(1.,.32,night):skyCol(d);gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`}));sky.frustumCulled=false;sky.renderOrder=1e6;sc.add(sky);/* 29/11: vẽ trời sau cùng trong nhóm vật đặc: chỗ đã có núi, cây, nhà che thì card đồ hoạ bỏ qua, không tính cực quang cho cả màn hình */

  // ---------- mặt đất tuyết (vẽ đường đi lên vân) ----------
  const W=900,TX=SAFE?512:LOW?1024:2048,tcv=document.createElement('canvas');tcv.width=tcv.height=TX;{const c=tcv.getContext('2d'),k=TX/W,P=(x,z)=>[(x+W/2)*k,(z+W/2)*k];
    c.fillStyle='#eef2f8';c.fillRect(0,0,TX,TX);
    for(let i=0;i<TX*TX/220;i++){const x=Math.random()*TX,y=Math.random()*TX,r=Math.random()*3*k+.5;c.fillStyle=Math.random()<.5?'rgba(205,216,236,.35)':'rgba(255,255,255,.5)';c.beginPath();c.arc(x,y,r,0,7);c.fill()}
    const line=(pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w*k;c.lineCap=c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>{const q=P(p[0],p[1]);i?c.lineTo(...q):c.moveTo(...q)});c.stroke()};
    for(const p of PATHS){line(p,4.6,'rgba(240,235,225,.6)');line(p,3,'rgba(222,213,197,.97)')}/* 02/12 (người dùng dặn): đường đi toàn Xứ Yên cùng màu kem sáng của lối đá hội chợ, giữ nguyên độ rộng */
    const ell=(o,col,w,off)=>{c.strokeStyle=col;c.lineWidth=w*k;c.beginPath();for(let i=0;i<=96;i++){const a=i/96*Math.PI*2,q=P(o.x+Math.cos(a)*(o.rx+off),o.z+Math.sin(a)*(o.rz+off));i?c.lineTo(...q):c.moveTo(...q)}c.stroke()};
    for(const t of HTRAILS){line(t,5,'rgba(226,230,238,.6)');line(t,1.4,'rgba(222,213,197,.97)')}/* 02/12: vệt đường husky cùng màu kem sáng */for(const r of SKIRUNS){line(r,9,'rgba(250,250,255,.95)')}
    {const q=P(FARM.x,FARM.z);c.fillStyle='rgba(176,184,196,.7)';c.beginPath();c.arc(q[0],q[1],FARM.r*k,0,7);c.fill()}
    {const q=P(TREE.x,TREE.z);c.fillStyle='rgba(222,213,197,.95)';c.beginPath();c.arc(q[0],q[1],16.5*k,0,7);c.fill();c.strokeStyle='rgba(200,190,174,.85)';c.lineWidth=1.2*k;c.beginPath();c.arc(q[0],q[1],13.5*k,0,7);c.stroke()}}
  const ttex=new THREE.CanvasTexture(tcv);ttex.colorSpace=THREE.SRGBColorSpace;ttex.anisotropy=4;
  {const seg=LOW?150:220,g=new THREE.PlaneGeometry(W,W,seg,seg);g.rotateX(-Math.PI/2);const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,H(P.getX(i),P.getZ(i)));g.computeVertexNormals();{const N=g.attributes.normal,C=[];for(let i=0;i<P.count;i++){const st=1-N.getY(i),k=sm(.3,.55,st)*sm(100,180,Math.hypot(P.getX(i),P.getZ(i))),f=1-k*.66;C.push(f*(1-k*.12),f*(1-k*.05),f*(1+k*.04))}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3))}
    const ground=new THREE.Mesh(g,snowSurf(new THREE.MeshLambertMaterial({map:ttex,vertexColors:true}),1));ground.name='ground';sc.add(ground);var groundMesh=ground}
  // núi tuyết xa phía sau vòng ngoài
  for(let i=0;i<46;i++){const a=i/46*Math.PI*2+rnd()*.1,r=380+rnd()*120,h=90+rnd()*120,w=34+rnd()*36,x=Math.cos(a)*r,z=Math.sin(a)*r,ro=rnd()*3;S.add(G.cone,'#7d8896',MX(x,h/2-6,z,w,h,w*(.7+rnd()*.4),0,ro,0));S.add(G.cone,'#e8edf4',MX(x,h-6-h*.16,z,w*.33,h*.32,w*.3,0,ro+.3,0));/* răng cưa đá xa */
    for(let k=0;k<2;k++){const b=a+(k?.05:-.05),hh=h*(.45+rnd()*.3),ww=w*.6;S.add(G.cone,'#8a95a3',MX(Math.cos(b)*(r+10),hh/2-6,Math.sin(b)*(r+10),ww,hh,ww,0,rnd()*3,0))}}
  // hồ băng phẳng lặng như gương: phản chiếu bầu trời và cực quang, vân nứt băng mờ
  /* 12/12 (người dùng gửi ảnh mẫu): mặt Hồ Băng Lớn xanh sáng, vân nứt trắng phân nhánh, vài bông tuyết lớn khắc trên băng (vẽ một lần lên canvas, phủ theo toạ độ hồ) */
  const ICEK=(()=>{const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;g.lineCap='round';g.lineJoin='round';
    const crack=(x,y,a,len,w,d)=>{g.lineWidth=w;g.beginPath();g.moveTo(x,y);for(let k=0;k<len;k++){a+=(rn()-.5)*.7;x+=Math.cos(a)*9;y+=Math.sin(a)*9;g.lineTo(x,y);if(d<2&&rn()<.07)crack(x,y,a+(rn()<.5?1:-1)*(.6+rn()*.6),len*.45|0,w*.7,d+1)}g.stroke();g.beginPath()};
    g.strokeStyle='rgba(255,255,255,.55)';for(let i=0;i<34;i++)crack(rn()*N,rn()*N,rn()*6.28,20+rn()*45|0,2.2,0);
    const flake=(cx,cy,R0)=>{g.save();g.translate(cx,cy);g.rotate(rn());for(const [col,wk] of [['rgba(255,255,255,.35)',2.4],['rgba(255,255,255,.9)',1]]){g.strokeStyle=col;for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.lineWidth=R0*.05*wk;g.beginPath();g.moveTo(0,0);g.lineTo(0,-R0);g.stroke();g.lineWidth=R0*.035*wk;for(const [d,l] of [[.32,.26],[.58,.22],[.8,.15]]){g.beginPath();g.moveTo(0,-R0*d);g.lineTo(-R0*l*.8,-R0*(d+l));g.moveTo(0,-R0*d);g.lineTo(R0*l*.8,-R0*(d+l));g.stroke()}}}g.restore()};
    for(const [u,v,r] of [[.3,.62,70],[.7,.36,60],[.55,.75,46],[.22,.36,40]])flake(u*N,v*N,r);
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t})();
  const ice=new THREE.Mesh((()=>{const sh=new THREE.Shape();for(let i=0;i<=160;i++){const [bx,bz]=lakeShore(-i/160*Math.PI*2,0);i?sh.lineTo(bx-LAKE.x,-(bz-LAKE.z)):sh.moveTo(bx-LAKE.x,-(bz-LAKE.z))}
      const ho=new THREE.Path();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,r=ISLE.r*1.3;const hx=ISLE.x+Math.cos(a)*r,hz=ISLE.z+Math.sin(a)*r;i?ho.lineTo(hx-LAKE.x,-(hz-LAKE.z)):ho.moveTo(hx-LAKE.x,-(hz-LAKE.z))}sh.holes.push(ho);
      return new THREE.ShapeGeometry(sh,4).rotateX(-Math.PI/2)})(),new THREE.ShaderMaterial({uniforms:Object.assign({crk:{value:ICEK},lk:{value:new THREE.Vector3(LAKE.x,LAKE.z,1/(LAKE.rx*2.2))}},U),side:THREE.DoubleSide,fog:false,toneMapped:false,
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:SKYFN+`uniform vec3 camP,lk;uniform sampler2D crk;varying vec3 vW;void main(){vec3 v=normalize(vW-camP);vec2 q=vW.xz*.35;
        vec3 n=normalize(vec3((n2(q*3.)-.5)*.05,1.,(n2(q*3.+7.)-.5)*.05));vec3 r=reflect(v,n);r.y=abs(r.y);
        float fr=.3+.7*pow(1.-max(-v.y,0.),3.);vec3 base=vec3(.14,.5,.76);
        float cr=smoothstep(.48,.5,n2(q*1.3))*smoothstep(.52,.5,n2(q*1.3))*.07;
        vec3 c=mix(base,skyCol(r)*.85,clamp(fr,0.,.36))+cr*vec3(.6,.8,.85)+vec3(.0,.05,.07);float ck=texture2D(crk,(vW.xz-lk.xy)*lk.z+.5).a;c=mix(c,vec3(.84,.95,1.),ck*.62);
        float dist=length(vW-camP);c=mix(c,vec3(.13,.2,.34),1.-exp(-dist*dist*.0000035));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`}));ice.position.set(LAKE.x,ICE_Y,LAKE.z);ice.name='ice';sc.add(ice);
  {/* 29/11 (người dùng gửi ảnh mẫu): mặt sân băng xanh nhạt, vệt lưỡi trượt mảnh, bông tuyết lớn trắng giữa sân */
    const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),C=512;const gr=g.createRadialGradient(C,C,60,C,C,C);gr.addColorStop(0,'#e4f2fb');gr.addColorStop(.75,'#cfe6f5');gr.addColorStop(1,'#b9daf0');g.fillStyle=gr;g.fillRect(0,0,1024,1024);
    let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.4;for(let i=0;i<70;i++){const a=rn()*6.283,r=120+rn()*360,l=.3+rn()*.9;g.beginPath();g.arc(C,C,r,a,a+l);g.stroke()}/* vệt lưỡi trượt vòng */
    g.strokeStyle='rgba(150,190,220,.35)';g.lineWidth=1;for(let i=0;i<40;i++){let x=rn()*1024,y=rn()*1024;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=(rn()-.5)*120;y+=(rn()-.5)*120;g.lineTo(x,y)}g.stroke()}/* vân nứt mảnh */
    for(const [col,wk] of [['rgba(120,170,210,.75)',2.1],['#ffffff',1]]){g.save();g.translate(C,C);g.strokeStyle=col;g.lineCap='round';for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.lineWidth=13*wk;g.beginPath();g.moveTo(0,0);g.lineTo(0,-215);g.stroke();g.lineWidth=9*wk;for(const [d,l] of [[70,58],[128,50],[175,34]]){g.beginPath();g.moveTo(0,-d);g.lineTo(-l*.8,-d-l);g.moveTo(0,-d);g.lineTo(l*.8,-d-l);g.stroke()}g.lineWidth=7*wk;g.beginPath();g.moveTo(-22,-42);g.lineTo(0,-28);g.lineTo(22,-42);g.stroke()}g.restore()}/* bông tuyết lớn */
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
    const rk=new THREE.Mesh(new THREE.CircleGeometry(RINK.rx,72).rotateX(-Math.PI/2),new THREE.MeshPhongMaterial({map:tx,specular:'#ffffff',shininess:70}));rk.position.set(RINK.x,.05,RINK.z);sc.add(rk)}

  // ---------- các mẫu dựng ----------
  const SNOW='#f4f7fc',IVORY='#f1eee5',WREATH=new THREE.TorusGeometry(.42,.13,5,14).toNonIndexed();
  // cây thông theo dáng Rừng Yên (thông cao thân trần tán bẹt, thông vừa tầng nón, thông non), phủ tuyết, cao thấp tự nhiên
  const NEEDLE=['#2b4c3f','#335a48','#264438','#3d6450'],BARK='#6e4632',hsh=(x,z,k)=>{const v=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return v-Math.floor(v)};
  /* 12/12 (người dùng gửi ảnh mẫu Hồ Băng Lớn): bụi cây nhỏ phủ sương trắng, nhánh toả như san hô, đầu nhánh đọng tuyết; berry: thêm chùm quả đỏ. Thấp (chừng 1 m), không che trời */
  function frostBush(x,z,s,berry,y0,stem){const y=y0==null?H(x,z):y0,r0=hsh(x,z,4)*6.28,N=berry?6:7;S.add(G.sph,SNOW,MX(x,y,z,.42*s,.16*s,.42*s));
    for(let k=0;k<N;k++){const a=r0+k*2.4,t=.28+.32*hsh(x+k,z,5),l=(.62+.38*hsh(x,z+k,6))*s,sx=Math.sin(a)*Math.sin(t),sy=Math.cos(t),sz=Math.cos(a)*Math.sin(t);
      S.b(stem||(berry?'#d8d2cc':'#e6edf3'),x+sx*l/2,y+sy*l/2,z+sz*l/2,.05*s,l,.05*s,a,t);const tx=x+sx*l,ty=y+sy*l,tz=z+sz*l;
      S.add(G.sphLo,'#f6f9fc',MX(tx,ty,tz,.11*s));for(const [u,v] of [[.55,.6],[.7,-.7]]){const ba=a+v,bl=l*.42,bx=x+sx*l*u,by=y+sy*l*u,bz=z+sz*l*u,ex=bx+Math.sin(ba)*Math.sin(t+.35)*bl,ey=by+Math.cos(t+.35)*bl,ez=bz+Math.cos(ba)*Math.sin(t+.35)*bl;S.b(stem||'#eef3f7',(bx+ex)/2,(by+ey)/2,(bz+ez)/2,.035*s,bl,.035*s,ba,t+.35);S.add(G.sphLo,'#f6f9fc',MX(ex,ey,ez,.07*s))}
      if(berry)for(let j=0;j<3;j++)S.add(G.sphLo,j%2?'#c4262e':'#de3b3b',MX(tx+Math.sin(a+j*2.1)*.1*s,ty-.06*s-j*.03*s,tz+Math.cos(a+j*2.1)*.1*s,.06*s))}}
  function pine(B,x,z,h,y0){GRID.pine=true;try{pine0(B,x,z,h,y0)}finally{GRID.pine=false}}
  function pine0(B,x,z,h,y0){if(B===T){const k=((x/8)|0)+','+((z/8)|0);(TG[k]||(TG[k]=[])).push([x,z,.75])}/* thân cây là vật cản */const y=y0==null?H(x,z):y0,r=hsh(x,z,1),r2=hsh(x,z,2),r3=hsh(x,z,3),ry=r2*6.28;h*=.8+.45*r3;
    const kind=h<4.6?'young':r<.3?'tall':r<.8?'mid':'young';
    if(kind==='tall'){const Ht=h*1.5,k=Ht/16;B.add(G.cyl,BARK,MX(x,y+Ht*.4,z,.16*k+.05,Ht*.8,.16*k+.05));
      const tiers=[[0,1,0,1.4,.8,1.4],[.9,.93,.4,2.1,.7,1.8],[-1.1,.87,-.3,2.2,.62,1.9],[.5,.81,-1,1.9,.58,1.7],[-.5,.75,1,1.8,.55,1.6],[1.3,.7,.2,1.3,.5,1.2]];
      tiers.forEach(([ox,fy,oz,sx,sy,sz],i)=>{if(i===5&&r2<.5)return;const c=Math.cos(ry),s=Math.sin(ry),px=x+(ox*c-oz*s)*k,pz=z+(ox*s+oz*c)*k,py=y+Ht*fy;
        B.add(G.ico,NEEDLE[i%4],MX(px,py,pz,sx*k,sy*k,sz*k,0,i*.9+ry,0));B.add(G.ico,SNOW,MX(px,py+sy*k*.42,pz,sx*k*.86,sy*k*.42,sz*k*.86,0,i*.9+ry,0))});return}
    if(kind==='mid'){const k=h/10;B.add(G.cyl,BARK,MX(x,y+h*.3,z,.17*k,h*.6,.17*k));
      for(const [cr,ch,cy,c] of [[2.2,3,6.1,1],[1.8,2.7,7.6,0],[1.25,2.3,8.9,3],[.6,1.6,10.1,1]]){B.add(G.cone,NEEDLE[c],MX(x,y+cy*k-1.6*k,z,cr*k*(1.1+.25*r2),ch*k,cr*k*(1.1+.25*r2),0,ry+cy,0));B.add(G.cone,SNOW,MX(x,y+cy*k-1.6*k+ch*k*.2,z,cr*k*.9,ch*k*.45,cr*k*.9,0,ry+cy+.3,0))}return}
    const k=h/4.6;B.add(G.cyl,BARK,MX(x,y+1*k,z,.08*k,2*k,.08*k));
    for(const [cr,ch,cy,c] of [[1.25,2.1,2,3],[.9,1.8,3.1,1],[.5,1.2,4.05,0]]){B.add(G.cone,NEEDLE[c],MX(x,y+cy*k,z,cr*k*1.15,ch*k,cr*k*1.15,0,ry+cy,0));B.add(G.cone,SNOW,MX(x,y+cy*k+ch*k*.2,z,cr*k*.74,ch*k*.42,cr*k*.74,0,ry+cy+.3,0))}}
  // nhà gỗ Lapland: thân gỗ sẫm (đỏ Falu, nâu), mái dốc phủ tuyết dày, cửa sổ vàng ấm, ống khói, củi xếp hiên
  function cabin(x,z,ry,o){o=o||{};const w=o.w||7,d=o.d||9,h=o.h||3.2,col=o.col||'#c99d70',y=H(x,z);S.at(x,y,z,ry);L.at(x,y,z,ry);
    S.b('#8f98a3',0,-.3,0,w+.5,.8,d+.5);S.b(col,0,h/2,0,w,h,d);
    for(let i=0;i<6;i++){S.b(i%2?'#b08660':col,0,.3+i*.5,d/2+.01,w,.06,.02)}
    const a=.72,s=w/2+.45,Lr=s/Math.cos(a),rh=Math.tan(a)*(w/2);
    S.add(G.prism,col,MX(0,h,0,w,rh,d));
    const ry0=h+rh-Math.tan(a)*s/2+.1;for(const sd of [-1,1]){S.b('#b8906a',sd*s/2,ry0,0,Lr,.22,d+.8,0,0,-sd*a);S.b(SNOW,sd*(s/2-.08),ry0+.27,0,Lr+.05,.38,d+1,0,0,-sd*a)}
    S.b(SNOW,0,h+rh+.18,0,.7,.4,d+1);
    S.b('#5c5550',w*.25,h+rh*.7,-d*.2,.7,2.2,.7);S.b(SNOW,w*.25,h+rh*.7+1.15,-d*.2,.85,.2,.85);
    S.b('#3b2a20',0,1.1,d/2+.06,1.2,2.2,.12);L.b('#ffd08a',0,2.6,d/2+.05,.5,.35,.05);
    for(const sx of [-1,1]){L.b('#ffc977',sx*w*.3,1.7,d/2+.04,1.1,1,.05);S.b('#e9e2d6',sx*w*.3,1.17,d/2+.12,1.3,.1,.2);
      for(const sz of [-.22,.22])L.b('#ffc977',sx*(w/2+.03),1.7,sz*d,.05,1,1.1)}
    if(o.porch!==false){S.b('#7a5a40',0,.15,d/2+1.1,w*.6,.2,2);for(const sx of [-1,1])S.b('#9a7a5a',sx*w*.28,1.3,d/2+2,.18,2.4,.18);S.b('#b8906a',0,2.6,d/2+1.3,w*.66,.16,2.4,0,-.18);S.b(SNOW,0,2.76,d/2+1.3,w*.68,.18,2.4,0,-.18)}
    for(let i=0;i<5;i++)S.add(G.cyl,i%2?'#8a6a4a':'#7a5a3e',MX(-w/2-.5,.25+Math.floor(i/3)*.4,-d*.15+(i%3)*.42-.4,.18,1.4,.18,Math.PI/2,0,0));
    stringLights(L,-w/2-.45,h+.05,d/2+.12,0,h+rh+.15,d/2+.12,12,0);stringLights(L,0,h+rh+.15,d/2+.12,w/2+.45,h+.05,d/2+.12,12,0);stringLights(L,-w/2-.45,h+.02,-d/2,-w/2-.45,h+.02,d/2,14,0);stringLights(L,w/2+.45,h+.02,-d/2,w/2+.45,h+.02,d/2,14,0);
    XS.T=S.T;XL.T=L.T;XS.add(WREATH,'#2f5b48',MX(0,h+rh*.42,d/2+.14,1));XS.add(G.sphLo,'#a5302a',MX(0,h+rh*.42-.42,d/2+.2,.1));XS.reset();XL.reset();
    S.reset();L.reset();block(x,z,Math.max(w,d)/2+.8);blockBox(x,z,ry,w/2+.25,d/2+.25);if(o.porch!==false)for(const sx of [-1,1])blockBox(x,z,ry,.2,.2,sx*w*.28,d/2+2)}
  // lều kota gỗ sáu cạnh, mái nón, khói bếp
  function kota(x,z,r,col){const y=H(x,z);S.at(x,y,z,0);S.add(G.cyl6,col||'#a8805c',MX(0,.9,0,r,1.8,r));S.add(G.cone,'#9a7a5a',MX(0,1.8+r*.6,0,r*1.15,r*1.3,r*1.15,0,Math.PI/6,0));S.add(G.cone,SNOW,MX(0,1.95+r*.6,0,r*1.08,r*1.12,r*1.08,0,Math.PI/6,0));S.b('#2a1e16',0,.85,r*.86,.9,1.7,.1);L.reset();L.b('#ffb35a',x,y+.8,z+r*.9,.7,1.4,.05);S.reset();block(x,z,r+.6)}
  // lều lavvu của người Sámi: cọc gỗ chụm đầu, bạt nhạt
  function lavvu(x,z,r){const y=H(x,z);S.add(G.cone12,'#d8cbb2',MX(x,y+r*1.1,z,r,r*2.2,r));for(let i=0;i<7;i++){const a=i/7*6.28;S.add(G.cyl,'#5a4532',MX(x+Math.cos(a)*.2,y+r*2.2+.5,z+Math.sin(a)*.2,.05,1.2,.05,Math.sin(a)*.3,0,-Math.cos(a)*.3))}S.b('#9a7a5a',x,y+.7,z+r*.75,.8,1.3,.05);block(x,z,r+.4)}
  function lantern(){}/* bỏ toàn bộ cột đèn, trụ đèn */
  function reindeer(B,x,z,ry,s,graze){const y=H(x,z);B.at(x,y,z,ry,s);const br='#9a8268',dk='#5a4838',lt='#efe6d6';
    B.add(G.sph,br,MX(0,1.05,0,.38,.36,.78));B.add(G.sph,lt,MX(0,.95,.55,.3,.3,.2));B.add(G.sph,lt,MX(0,.98,-.72,.16,.18,.08));
    const hy=graze?.55:1.55,hz=graze?.95:.85;B.add(G.cyl,br,MX(0,(1.15+hy)/2+.05,(.55+hz)/2,.13,.7,.13,graze?1.1:-.5,0,0));B.add(G.sph,br,MX(0,hy,hz+.12,.15,.15,.26));B.add(G.sph,dk,MX(0,hy-.03,hz+.36,.07,.06,.06));
    for(const sx of [-1,1]){for(const sz of [-.45,.45])B.add(G.cyl,dk,MX(sx*.18,.45,sz,.05,.9,.05));
      const ax=sx*.1,ay=hy+.18,az=hz+.05;B.add(G.cyl,'#cbb89a',MX(ax+sx*.12,ay+.25,az-.05,.025,.6,.025,-.3,0,-sx*.4));B.add(G.cyl,'#cbb89a',MX(ax+sx*.32,ay+.55,az-.18,.02,.45,.02,-.7,0,-sx*.2));B.add(G.cyl,'#cbb89a',MX(ax+sx*.2,ay+.5,az+.1,.02,.3,.02,.5,0,-sx*.3))}
    B.reset()}
  function fence(cx,cz,r,n,gap){const gs=gap?[].concat(gap):[];for(let i=0;i<n;i++){const a0=i/n*6.28,a1=(i+1)/n*6.28;if(gs.some(g=>Math.abs(Math.atan2(Math.sin(a0-g),Math.cos(a0-g)))<.3))continue;const x0=cx+Math.cos(a0)*r,z0=cz+Math.sin(a0)*r,x1=cx+Math.cos(a1)*r,z1=cz+Math.sin(a1)*r,mx=(x0+x1)/2,mz=(z0+z1)/2,len=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0),y=H(mx,mz);
    S.b('#8f7258',x0,H(x0,z0)+.55,z0,.12,1.1,.12);S.b(SNOW,x0,H(x0,z0)+1.12,z0,.16,.06,.16);for(const hy of [.4,.85])S.b('#9a7a5a',mx,y+hy,mz,.06,.08,len,ang);for(const t of [.25,.75])bulb(x0+(x1-x0)*t,y+.93,z0+(z1-z0)*t)}}

  // dây đèn dưới mái hiên: chuỗi bóng vàng ấm như ảnh Xứ Yên
  function stringLights(B,x0,y0,z0,x1,y1,z1,n,sag,r){for(let i=0;i<=n;i++){const t=i/n;_lv.set(x0+(x1-x0)*t,y0,z0+(z1-z0)*t).applyMatrix4(B.T);if(!LIT(_lv.x,_lv.z))continue;B.add(G.sphLo,i%4?'#ffd27a':'#ffe8b8',MX(x0+(x1-x0)*t,y0+(y1-y0)*t-Math.sin(t*Math.PI)*(sag||0),z0+(z1-z0)*t,r||.07))}}/* r: cỡ bóng, mặc định .07 */
  // 28/11 viền đèn kín mái mọi ngôi nhà (người dùng dặn): mái hai dốc, sống dọc trục z cục bộ; e nửa bề rộng mép mái ở cao ye, sống ở cao yr, từ z0 tới z1.
  // Hai mép mái, bốn cạnh đầu hồi và sống mái. Bóng đèn vào XL nên chỉ sáng khi bật Giáng sinh; máy yếu thưa bóng hơn.
  function roofLine(T,e,ye,yr,z0,z1){XL.T=T;const ln=(a,b)=>stripLine(a,b,.11);
    for(const sx of [-1,1])ln([sx*e,ye,z0],[sx*e,ye,z1],.06);for(const z of [z0,z1])for(const sx of [-1,1])ln([sx*e,ye,z],[0,yr,z]);ln([0,yr,z0],[0,yr,z1]);XL.reset();roofGarland(T,e,ye,yr,z0,z1)}
  // 28/11 trang trí Giáng sinh mọi ngôi nhà theo mẫu (trừ chùa, tượng Phật): dây lá thông xanh điểm quả đỏ võng nhẹ dưới mép mái và đầu hồi trước,
  // đèn nhỏ ấm lẫn trong dây lá (XL, chỉ sáng ban đêm), nơ đỏ ở hai góc mái trước. Lá, quả, nơ (S) không phát sáng nên ban ngày vẫn thấy. Máy yếu thưa lá hơn.
  const GL1='#2b5638',GL2='#3b6b46',BERRY='#b3262a';
  function garland(a,b,sag){const L0=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(L0<.3)return;const st=LOW?.4:.23,n=Math.max(2,Math.round(L0/st)),sw=Math.max(1,Math.round(L0/1.7));
    for(let i=0;i<=n;i++){const t=i/n,u=(t*sw)%1,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t-Math.sin(u*Math.PI)*sag,z=a[2]+(b[2]-a[2])*t;
      S.add(G.ico,i%2?GL1:GL2,MX(x,y,z,.16,.13,.16,i*.7,i*1.3,0));if(i%3===1)S.add(G.sphLo,BERRY,MX(x+.04,y-.06,z+.1,.065));if(i%4===0)XL.add(G.sphLo,'#ffd08a',MX(x,y-.05,z+.12,.05))}}
  function redBow(x,y,z){for(const sd of [-1,1]){S.b(BERRY,x+sd*.12,y,z,.24,.15,.06,0,0,sd*.45);S.b(BERRY,x+sd*.07,y-.2,z,.07,.3,.04,0,0,-sd*.3)}S.b('#8e1c20',x,y,z+.02,.09,.11,.08)}
  function roofGarland(T,e,ye,yr,z0,z1){const s0=S.T,x0=XL.T;S.T=T;XL.T=T;const y=ye-.17,yt=yr-.2,zf=z1+.06;
    for(const sx of [-1,1]){garland([sx*e,y,z0],[sx*e,y,z1],.16);garland([sx*e,y,zf],[0,yt,zf],.12);redBow(sx*e,y,zf+.04)}
    S.T=s0;XL.T=x0}
  // cây thông chậu nhỏ có đèn hai bên bậc thềm (toạ độ theo khung nhà hiện tại của S)
  function potPine(x,z){S.add(G.cyl12,'#8a3a2a',MX(x,.22,z,.3,.44,.3));S.add(G.cyl12,'#6e2c20',MX(x,.46,z,.33,.06,.33));
    for(const [r,h,cy] of [[.55,.9,.95],[.42,.75,1.35],[.26,.6,1.7]])S.add(G.cone12,cy>1.5?GL2:GL1,MX(x,cy,z,r,h,r,0,cy,0));S.add(G.cone12,SNOW,MX(x,1.85,z,.16,.3,.16));
    const XT=XL.T;XL.T=S.T;for(let i=0;i<(LOW?5:9);i++){const a=i*2.4,hy=.65+i*.13,r=.5-i*.04;XL.add(G.sphLo,'#ffd08a',MX(x+Math.cos(a)*r,hy,z+Math.sin(a)*r,.05))}
    for(let i=0;i<4;i++){const a=i*1.6+.5,hy=.75+i*.22,r=.46-i*.06;S.add(G.sphLo,BERRY,MX(x+Math.cos(a)*r,hy,z+Math.sin(a)*r,.06))}XL.T=XT}
  // 28/11 viền đèn tường mọi ngôi nhà (người dùng dặn): bốn cạnh góc dựng đứng, vòng chân tường và vòng đỉnh tường; khối tường tâm (cx,cz), nửa rộng hw, nửa sâu hd, từ cao y0 tới y1.
  function wallLine(){/* 28/11 theo mẫu toàn khu: bỏ viền tường, chỉ giữ dải đèn mép mái */}function wallLineOld(T,cx,cz,hw,hd,y0,y1,o){o=o||{};XL.T=T;const st=LOW?.62:.44,ln=(a,b)=>{const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/st));for(let i=0;i<=n;i++){const t=i/n;XL.add(G.ico,i%5===0?'#fff3d6':i%2?'#ffd98e':'#ffc870',MX(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,.075))}};
    const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx,sz])=>[cx+sx*(hw+.06),cz+sz*(hd+.06)]);for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];if(o.skip&&o.skip.includes(i))continue;ln([a[0],y0,a[1]],[b[0],y0,b[1]]);if(!o.noTop)ln([a[0],y1,a[1]],[b[0],y1,b[1]])}for(const a of P)ln([a[0],y0,a[1]],[a[0],y1,a[1]]);XL.reset()}
  // ---------- Cổng Xứ Yên ----------
  {const GX=14,GZ=98,y=H(GX,GZ);S.at(GX,y,GZ,0);L.at(GX,y,GZ,0);for(const sx of [-1,1]){S.b('#8a6a4a',sx*3.4,2,0,.5,4,.5);S.b('#9a7a5a',sx*3.4,.2,0,.8,.4,.8);L.b('#ffcc7a',sx*3.4,3.4,.3,.3,.4,.06)}
    S.b('#4a3426',0,4.3,0,8.4,.5,.7);S.add(G.prism,'#4a3426',MX(0,4.55,0,9.4,1.9,1.6));S.b(SNOW,-2.4,5.55,0,5.3,.3,1.9,0,0,.38);S.b(SNOW,2.4,5.55,0,5.3,.3,1.9,0,0,-.38);
    XL.T=S.T;stripLine([-4.6,4.5,.95],[0,6.35,.95]);stripLine([0,6.35,.95],[4.6,4.5,.95]);XL.reset();S.reset();L.reset();block(GX-3.4,GZ,.6);block(GX+3.4,GZ,.6);
    const sg=signTex('XỨ YÊN','Arctic Wonderland'),m=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.27),new THREE.MeshBasicMaterial({map:sg,transparent:true}));m.position.set(GX,y+3.45,GZ+.4);sc.add(m);const m2=m.clone();m2.rotation.y=Math.PI;m2.position.z=GZ-.4;sc.add(m2);
    for(const [lx,lz] of [[12,108],[17,108],[13.5,90],[19,90],[15,84],[20,84]])lantern(lx,lz)}
  // ---------- 2 Làng Lapland quanh cây thông lớn ----------
  // Cây thông trung tâm: cao 26 m, 9 tầng tán xếp so le, tuyết đọng thành cụm trên mặt cành, sao vàng tám cánh trên đỉnh.
  // 12/12 (người dùng gửi ảnh mẫu, "trang trí lại cây thông trung tâm cho đẹp"): sao vàng tám cánh mặt vát, tuyết đọng dày hơn trên vai từng tầng,
  // bản Giáng sinh thêm bốn hàng chuông vàng dọc thân (nơ đỏ bỏ theo lời người dùng cùng ngày), vòng nhựa ruồi quả đỏ quanh mép mỗi tầng, quả châu đỏ, vàng, champagne, ngà to hơn,
  // 460 bóng đèn xoắn ốc nhỏ lại cho nơ, châu nổi lên; bệ tròn kem hai bậc viền đèn, quà đỏ, kem, xanh thắt nơ xếp quanh gốc trên bệ.
  // Chỗ chạm, lời chúc (quả châu sáng) và trạm 'tree' giữ nguyên.
  {const X=TREE.x,Z=TREE.z,y=H(X,Z),h=26,base=y+1.6,tiers=9,R0=7.6,rad=t=>R0*Math.pow(1-t,.92)+.25,yP=y+.62/* mặt bệ */;
    S.add(G.cyl12,'#cfc8bc',MX(X,y+.12,Z,9.35,.24,9.35));S.add(G.cyl12,'#e4ddd0',MX(X,y+.36,Z,8.6,.5,8.6));S.add(G.cyl12,SNOW,MX(X,y+.6,Z,8.45,.06,8.45));/* bệ tròn kem hai bậc, mặt phủ tuyết */
    T.add(G.cyl,'#6e4632',MX(X,y+1.5,Z,.75,3,.75));
    for(let i=0;i<tiers;i++){const t=i/tiers,r=rad(t),th=6.4-t*3.4,ty=base+t*(h-3.2);/* mỗi tầng xoè rộng hơn đỉnh tầng dưới nên thấy rõ từng bậc tán */
      const hb=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};/* 08/12 (người dùng: mảng màu trên cây thông cho tự nhiên hơn): thay nón trơn và vành tuyết tròn bằng từng cành thông chĩa ra, rủ nhẹ,
         nhiều sắc xanh đậm nhạt khác nhau, tuyết đọng thành cụm trên mặt cành (không còn vành trắng đều). 12/12: cụm tuyết dày và rộng hơn trên vai mỗi tầng như ảnh mẫu, vẫn so le không thành vành */
      T.add(G.cone12,'#1c382e',MX(X,ty+th*.55,Z,r*.86,th*.9,r*.86,0,i*.45+.2,0));/* lõi tối giữ cho tán đặc */
      for(const [lv,yk,rk] of [[0,.1,1],[1,.34,.66]]){const ns=Math.max(7,Math.round(r*(lv?2.2:3.1)));
        for(let k=0;k<ns;k++){const hh=hb(i*131+k*17+lv*7),q=i*.45+lv*.5+(k+hh*.55)/ns*Math.PI*2,R=r*rk,L=R*(.58+hb(k*3+i+lv)*.24),w=Math.max(.35,R*.2)*(.85+hh*.3),
          dr=1.68+hb(k+i*5+lv)*.28,cx=X+Math.sin(q)*(R*.32+L*.5*Math.sin(dr)),cz=Z+Math.cos(q)*(R*.32+L*.5*Math.sin(dr)),cy=ty+th*yk+Math.cos(dr)*L*.5;
          const col=['#23493a','#2c5745','#33604b','#1f4234','#3a6a50','#284f40'][(k*5+i*3+lv)%6];
          T.add(G.cone,col,MX(cx,cy,cz,w,L,w*.72,dr,q,0));
          if(hb(k*11+i*3+lv*5)<(lv?.72:.86)){const sl=-Math.cos(dr)*.5;T.add(G.ico,SNOW,MX(cx+Math.sin(q)*L*.04,cy+w*.38+sl*L*.1,cz+Math.cos(q)*L*.04,w*.74,.2+hh*.1,L*.46,dr-Math.PI/2,q,0))}}}}
    T.add(G.cone12,'#2e5a48',MX(X,base+h-2.9,Z,.8,2.6,.8));T.add(G.cone12,SNOW,MX(X,base+h-2.5,Z,.62,1.3,.62));
    const sR=hy=>{let m=0;for(let i=0;i<tiers;i++){const t=i/tiers,r=rad(t),th=6.4-t*3.4,ty=base+t*(h-3.2);if(hy>=ty&&hy<=ty+th*.64)m=Math.max(m,r*1.04*(ty+th*.64-hy)/(th*.64));if(hy>=ty+th*.1&&hy<=ty+th)m=Math.max(m,r*.86*(ty+th-hy)/(th*.9))}return m};/* bán kính mặt tán thật ở độ cao hy, để châu và đèn bám sát lá */
    /* 12/12: sao vàng tám cánh (bốn cánh dài, bốn cánh ngắn) mặt vát như pha lê, hai mặt sao bắt chéo để nhìn hướng nào cũng ra hình sao; lõi sáng ấm khi bật Giáng sinh */
    {const sy=base+h+.55,pts=[];for(let k=0;k<16;k++){const a=k/16*Math.PI*2,rr=k%2?.6:(k%4?1.3:2.1);pts.push([Math.sin(a)*rr,Math.cos(a)*rr])}
      const PL=[],PD=[],dz=.46;for(let k=0;k<16;k++){const a=pts[k],b=pts[(k+1)%16],F=k%2?PL:PD,B=k%2?PD:PL;F.push(0,0,dz,a[0],a[1],0,b[0],b[1],0);B.push(0,0,-dz,b[0],b[1],0,a[0],a[1],0)}/* mặt sáng, mặt tối xen nhau hai bên sống mỗi cánh nên sao có khối dù luôn sáng */
      const sg=P=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g},gL=sg(PL),gD=sg(PD);
      for(const ry of [0,Math.PI/2]){LA.add(gL,'#f6d47e',MX(X,sy,Z,1,1,1,0,ry,0));LA.add(gD,'#c8902e',MX(X,sy,Z,1,1,1,0,ry,0))}S.add(G.cyl12,'#c9a24e',MX(X,base+h-.6,Z,.16,1.2,.16))}/* sao vào lớp luôn sáng (LA): ban ngày, ban đêm đều vàng ấm */
    const hs=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
    for(let i=0;i<tiers-1;i++){const t=i/tiers,r=rad(t),ty=base+t*(h-3.2)+.5,n=Math.max(4,Math.round(r*2.2));
      for(let k=0;k<n;k++){const q=k/n*Math.PI*2+i*.6+hs(i*31+k)*.9,yy=ty+(hs(k*3+i*11)-.5)*1.9,rr=sR(yy)+.52,c=['#b3202a','#e6cf98','#efe6d2','#b3202a','#c8a24e'][(i*2+k+Math.floor(hs(k+i*5)*3))%5];XS.add(G.sph,c,MX(X+Math.cos(q)*rr,yy,Z+Math.sin(q)*rr,.3+hs(k+i*7)*.18))}/* 08/12: quả châu so le cao thấp, không xếp thành hàng. 12/12: đỏ tươi hơn, thêm champagne, to hơn một chút */}
    /* 12/12: vòng nhựa ruồi quanh mép mỗi tầng: cụm hai lá xanh thẫm, ba quả đỏ, so le cao thấp */
    for(let i=0;i<tiers-1;i++){const t=i/tiers,r=rad(t),th=6.4-t*3.4,ty=base+t*(h-3.2),n=Math.max(5,Math.round(r*1.7));
      for(let k=0;k<n;k++){const q=(k+.5+hs(i*17+k*5)*.4)/n*Math.PI*2+i*.9,yy=ty+th*(.12+hs(k*7+i)*.1),rr=sR(yy)+.22,cx=X+Math.cos(q)*rr,cz=Z+Math.sin(q)*rr,ry=Math.PI/2-q;
        for(const sd of [-1,1])XS.add(G.ico,'#1e4a2f',MX(cx+Math.sin(q)*sd*.2,yy+.05,cz-Math.cos(q)*sd*.2,.3,.06,.15,0,ry,sd*.35));
        for(let b=0;b<3;b++){const a=b/3*Math.PI*2;XS.add(G.sphLo,'#c4161f',MX(cx+Math.cos(q)*.1+Math.sin(q)*Math.cos(a)*.11,yy+.1+Math.sin(a)*.09,cz+Math.sin(q)*.1-Math.cos(q)*Math.cos(a)*.11,.1))}}}
    /* 12/12: bốn hàng chuông vàng dọc thân (một hàng quay về phía nam, nơi khách tới gửi lời chúc), mỗi hàng bốn chuông ở tầng 1, 3, 5, 7. Nơ đỏ đã bỏ theo lời người dùng */
    {const t0=XS.T;for(let c=0;c<4;c++){const q0=Math.PI/2+c*Math.PI/2+.12;for(const i of [1,3,5,7]){const t=i/tiers,th=6.4-t*3.4,ty=base+t*(h-3.2),yy=ty+th*.3,q=q0+(i%4?.1:-.1),rr=sR(yy)+.34,s=1.6-i*.08;
      XS.T=MX(X+Math.cos(q)*rr,yy,Z+Math.sin(q)*rr,s,s,s,0,Math.PI/2-q,0);
      /* 12/12 (người dùng: bỏ nơ trên cây thông): bỏ nơ đỏ, giữ chuông vàng treo bằng móc vàng nhỏ */XS.add(G.cyl12,'#c89632',MX(0,-.02,.24,.035,.2,.035));
      XS.add(G.sph,'#f2cc62',MX(0,-.3,.26,.2));XS.add(G.cone12,'#ecc04c',MX(0,-.62,.26,.38,.52,.38,-.2,0,0));XS.add(G.cyl12,'#d8a83e',MX(0,-.89,.21,.42,.08,.42,-.2,0,0));XS.add(G.sphLo,'#9a7428',MX(0,-.97,.2,.09))}}XS.T=t0}
    for(let i=0;i<460;i++){const t=i/460,q=t*Math.PI*2*13+1.3,hy=base+.2+t*(h-3.4),r=sR(hy)+.42;XL.add(G.sphLo,i%9===0?'#ff9a86':i%4?'#ffd18a':'#fff1d0',MX(X+Math.cos(q)*r,hy,Z+Math.sin(q)*r,.095))}
    block(X,Z,9.4);{const t0=XL.T;XL.T=I4;XL.add(new THREE.TorusGeometry(8.62,.07,6,96).rotateX(Math.PI/2).toNonIndexed(),'#ffc35a',MX(X,yP-.02,Z,1));XL.add(new THREE.TorusGeometry(9.37,.06,6,96).rotateX(Math.PI/2).toNonIndexed(),'#ffc35a',MX(X,y+.24,Z,1));XL.T=t0}/* hai vòng sáng viền hai bậc bệ */warmH(X,y+6,Z+9,34,40);
    /* 12/12: quà quanh gốc trên mặt bệ: hộp đỏ, kem, xanh thông thắt ruy băng, nơ trên nắp; vài hộp nhỏ chồng lên hộp lớn */
    {const GC=[['#b3202a','#e2c27a'],['#efe3c8','#b3202a'],['#2f6a45','#e2c27a'],['#b3202a','#efe3c8'],['#efe3c8','#c8a24e'],['#9e1c24','#e2c27a']];
      const box=(x,yb,z,w,hh,d,ry,[c,rb])=>{XS.b(c,x,yb+hh/2,z,w,hh,d,ry);XS.b(rb,x,yb+hh/2,z,w+.02,hh+.02,w*.15,ry);XS.b(rb,x,yb+hh/2,z,w*.15,hh+.02,d+.02,ry);
        const sn=Math.sin(ry),cs=Math.cos(ry),bs=Math.min(w,d)*.24;for(const sd of [-1,1])XS.add(G.sph,rb,MX(x+cs*sd*bs*.8,yb+hh+bs*.35,z-sn*sd*bs*.8,bs,bs*.6,bs*.45,0,ry,-sd*.5));XS.add(G.sphLo,rb,MX(x,yb+hh+bs*.3,z,bs*.4))};
      const N=22;for(let i=0;i<N;i++){const q=(i+hs(i*3+7)*.5)/N*Math.PI*2,rr=7.25+hs(i+60)*.95,w=.85+hs(i+40)*.65,hh=w*(.75+hs(i+90)*.4),d=w*(.85+hs(i+20)*.3),ry=q+hs(i+11)*.8,col=GC[i%GC.length],x=X+Math.cos(q)*rr,z=Z+Math.sin(q)*rr;
        box(x,yP,z,w,hh,d,ry,col);if(i%4===1)box(x,yP+hh,z,w*.58,w*.5,w*.58,ry+.5,GC[(i+2)%GC.length])}}}
  // Làng Lapland: các nhà theo VH, cửa quay về cây thông và hồ băng, lối lát đá từ cửa ra vòng quảng trường
  // Kiến trúc nhà Làng Lapland (ảnh tham khảo 12): gỗ súc nâu ấm trên chân đá, mái dốc phủ tuyết dày, hiên cột gỗ tròn, khung cửa sổ đỏ trầm.
  // Nhà chính: mặt bằng chữ thập, lõi đá và gỗ súc, tầng tháp gỗ sồi có dải cửa sổ sáng ấm và ban công lan can đỏ, mái loe rộng,
  // chóp nhọn trắng rất cao có cột thu lôi; mặt trước và sau chóp gắn huy hiệu riêng của Xứ Yên (vòng vàng champagne, lục giác xanh thông).
  const LOG='#c8884a',LOGD='#8e5a32',STONE='#9a948c',RED='#9e2b2b',OAK='#b8743c',FRAME='#5a3a24';/* gỗ thông xử lý sáng (tấm 14) */
  const logWall=(cx,y0,cz,w,h,d)=>{S.b(LOG,cx,y0+h/2,cz,w,h,d);for(let yy=y0+.3;yy<y0+h-.1;yy+=.34){S.b(LOGD,cx,yy,cz+d/2+.02,w+.12,.06,.05);S.b(LOGD,cx,yy,cz-d/2-.02,w+.12,.06,.05);S.b(LOGD,cx+w/2+.02,yy,cz,.05,.06,d+.12);S.b(LOGD,cx-w/2-.02,yy,cz,.05,.06,d+.12)}
    for(const sx of [-1,1])for(const sz of [-1,1])S.add(G.cyl,LOG,MX(cx+sx*(w/2),y0+h/2,cz+sz*(d/2),.2,h,.2))};
  const snowRoof=(cx,y0,cz,w,rh,len,rot)=>{S.add(G.prism,OAK,MX(cx,y0-.12,cz,w+1.1,rh+.25,len+.9,0,rot,0));S.add(G.prism,SNOW,MX(cx,y0+.02,cz,w+1.3,rh+.45,len+1.1,0,rot,0))};/* mái tuyết dày, lộ viền gỗ sồi dưới mép */
  const win=(x,y,z,ry,w,h)=>{S.b(FRAME,x,y,z,w+.24,h+.24,.1,ry);L.b('#ffd79a',x+Math.sin(ry)*.04,y,z+Math.cos(ry)*.04,w,h,.05,ry);S.b(FRAME,x+Math.sin(ry)*.07,y,z+Math.cos(ry)*.07,.07,h,.04,ry);S.b(FRAME,x+Math.sin(ry)*.07,y,z+Math.cos(ry)*.07,w,.07,.04,ry)};
  // 28/11 vẽ lại nhà chính (công trình điểm nhấn Làng Lapland, người dùng dặn): giữ mặt bằng chữ thập, lõi gỗ súc trên chân đá,
  // tầng tháp dải cửa sổ, chóp nhọn nay tám mặt cao thanh hơn có bốn cửa mái nhỏ và huy hiệu Xứ Yên viền đèn; mái cánh có cửa mái,
  // hiên cổng có vòng nguyệt quế, dây lá thông, hai cây thông chậu. Đèn nhỏ viền kín mép mái, sống mái tháp, cạnh chóp, hiên, cửa sổ,
  // quấn xoắn quanh cột hiên. Không cột đèn; bóng đèn (XL) và trang trí lễ (XS) chỉ hiện khi bật Giáng sinh, cửa sổ (L) tắt lúc thường.
  function mainHall(v){const y=H(v.x,v.z);S.at(v.x,y,v.z,v.ry);L.at(v.x,y,v.z,v.ry);XL.T=S.T;XS.T=S.T;
    const K=LOW?1.4:1,BW='#ffd98e',BC='#fff3d6',BG='#ffc46a',PINE='#2d5544';
    const ln=(x0,y0,z0,x1,y1,z1)=>stripLine([x0,y0,z0],[x1,y1,z1],.1);/* dải đèn liền */
    const box4=(x,y,z,w,h)=>{ln(x-w/2,y-h/2,z,x+w/2,y-h/2,z,.3);ln(x-w/2,y+h/2,z,x+w/2,y+h/2,z,.3);ln(x-w/2,y-h/2,z,x-w/2,y+h/2,z,.3);ln(x+w/2,y-h/2,z,x+w/2,y+h/2,z,.3)};/* viền đèn quanh cửa sổ */
    const winF=(x,y,z,w,h)=>{win(x,y,z,0,w,h);S.b('#7a2e26',x-w/2-.32,y,z+.02,.3,h+.2,.08);S.b('#7a2e26',x+w/2+.32,y,z+.02,.3,h+.2,.08);/* cánh chớp gỗ đỏ trầm */
      S.b(FRAME,x,y-h/2-.2,z+.16,w+.5,.22,.34);S.b(SNOW,x,y-h/2-.07,z+.18,w+.46,.06,.3);XS.b(PINE,x,y-h/2-.02,z+.2,w+.3,.16,.22);for(const sx of [-1,0,1])XS.add(G.sphLo,'#b8322c',MX(x+sx*w*.33,y-h/2+.08,z+.26,.07));box4(x,y,z+.1,w+.36,h+.36)};/* bậu hoa có lá thông, quả đỏ */
    // ----- lõi nhà, mái loe, tầng tháp -----
    S.b(STONE,0,.6,0,9.8,1.2,9.8);logWall(0,1.2,0,9,3.2,9);
    S.add(G.pyr4,OAK,MX(0,5.15,0,6.2*1.414,1.7,6.2*1.414));S.add(G.pyr4,SNOW,MX(0,5.3,0,6.4*1.414,1.8,6.4*1.414));
    for(const [sx,sz] of [[-1,-1],[-1,1],[1,-1],[1,1]])ln(sx*6.4,4.44,sz*6.4,sx*3.25,5.32,sz*3.25,.4);/* đèn sống mái lõi */
    S.b(STONE,0,5.6,0,6.4,1.2,6.4);S.b(OAK,0,7.2,0,6,2.4,6);
    for(let k=0;k<4;k++){const q=k*Math.PI/2;for(let i=-1.5;i<=1.5;i++){const fx=Math.sin(q)*3.02+Math.cos(q)*i*1.3,fz=Math.cos(q)*3.02-Math.sin(q)*i*1.3;S.b('#8a6244',fx,7.25,fz,1.1,1.4,.08,q);L.b('#ffd79a',fx+Math.sin(q)*.03,7.25,fz+Math.cos(q)*.03,.9,1.2,.04,q);S.b('#8a6244',fx+Math.sin(q)*.06,7.25,fz+Math.cos(q)*.06,.06,1.2,.03,q)}}/* dải cửa sổ tầng tháp */
    for(const sx of [-1,1])for(const sz of [-1,1])S.b(RED,sx*3.02,7.2,sz*3.02,.22,2.4,.22);S.b(RED,0,6.1,0,6.12,.12,6.12);S.b(RED,0,8.3,0,6.12,.12,6.12);/* góc và đai gỗ đỏ */
    S.b(RED,0,6.35,3.55,4.4,.1,.1);for(let i=-2;i<=2;i++)S.b(RED,i*1.05,5.95,3.55,.1,.8,.1);S.b(OAK,0,5.55,3.3,4.6,.14,.8);ln(-2.2,6.45,3.6,2.2,6.45,3.6,.32);/* ban công lan can đỏ */
    XS.add(new THREE.CylinderGeometry(.09,.09,4.4,6).rotateZ(Math.PI/2).toNonIndexed(),PINE,MX(0,6.2,3.62,1));for(const sx of [-2.2,2.2])XS.add(G.sphLo,'#b8322c',MX(sx,6.2,3.7,.14));/* dây lá thông lan can */
    S.add(G.pyr4,OAK,MX(0,9.05,0,4.9*1.414,1.5,4.9*1.414));S.add(G.pyr4,SNOW,MX(0,9.2,0,5.1*1.414,1.6,5.1*1.414));/* mái tháp loe rộng */
    for(const [a,b] of [[[-5.1,5.1],[5.1,5.1]],[[5.1,5.1],[5.1,-5.1]],[[5.1,-5.1],[-5.1,-5.1]],[[-5.1,-5.1],[-5.1,5.1]]])ln(a[0],8.44,a[1],b[0],8.44,b[1],.42);
    for(const [sx,sz] of [[-1,-1],[-1,1],[1,-1],[1,1]])ln(sx*5.1,8.46,sz*5.1,sx*2.05,9.6,sz*2.05,.4);
    // ----- chóp tám mặt -----
    const sp0=9.6,sh=11.4,sr=2.35,ap=sr*Math.cos(Math.PI/8);
    S.add(new THREE.CylinderGeometry(sr*1.12,sr*1.12,.5,8).rotateY(Math.PI/8).toNonIndexed(),OAK,MX(0,sp0+.05,0,1));
    S.add(new THREE.CylinderGeometry(.0001,sr,sh,8).rotateY(Math.PI/8).toNonIndexed(),'#eef0f2',MX(0,sp0+.3+sh/2,0,1));
    for(let k=0;k<8;k++){const q=k*Math.PI/4+Math.PI/8,vx=Math.sin(q)*sr,vz=Math.cos(q)*sr;S.add(G.cyl,'#d8dce2',MX(vx/2,sp0+.3+sh/2,vz/2,.05,Math.hypot(sh,sr),.05,Math.atan2(sr,sh)*Math.cos(q)*-1,0,Math.atan2(sr,sh)*Math.sin(q)));
      ln(vx*1.02,sp0+.35,vz*1.02,0,sp0+.3+sh-.35,0,.5)}/* gờ cạnh chóp và đèn chạy dọc tám cạnh lên đỉnh */
    S.add(G.cyl12,'#d6b878',MX(0,sp0+.3+sh+.1,0,.16,.3,.16));S.add(G.cyl,'#9a958e',MX(0,sp0+.3+sh+1.1,0,.04,2,.04));S.add(G.sph,'#d6b878',MX(0,sp0+sh+2.2,0,.12));
    {const ty=sp0+sh+2.55;for(let k=0;k<5;k++){const q=k/5*Math.PI*2;XS.add(G.cone12,'#e3c88c',MX(Math.sin(q)*.22,ty+Math.cos(q)*.22,0,.12,.5,.06,0,0,-q))}XL.add(G.sph,'#fff0c4',MX(0,ty,0,.3))}/* sao vàng trên đỉnh */
    {const dy=sp0+1.6;for(let k=0;k<4;k++){const q=k*Math.PI/2,c=Math.cos(q),s=Math.sin(q),rr=ap*(1-(dy-sp0-.3)/sh),P=(lx,ly,lz)=>[lx*c+lz*s,ly,-lx*s+lz*c];/* bốn cửa mái nhỏ dưới chân chóp */
      if(k%2===0)continue;const [x0,,z0]=P(0,0,rr+.15);S.b(OAK,x0,dy,z0,1,1.3,1.1,q);L.b('#ffd79a',x0+s*.56,dy,z0+c*.56,.5,.75,.04,q);S.add(G.prism,SNOW,MX(x0,dy+.62,z0,1.4,.8,1.4,0,q,0));
      const [ax,,az]=P(-.7,0,rr+.75),[bx,,bz]=P(0,0,rr+.75),[cx2,,cz2]=P(.7,0,rr+.75);ln(ax,dy+.62,az,bx,dy+1.42,bz,.28);ln(bx,dy+1.42,bz,cx2,dy+.62,cz2,.28)}}
    {const ey=sp0+3.4,hw=ap*(1-(ey-sp0-.3)/sh)+.05,t=Math.atan(ap/sh);for(let k=0;k<4;k+=2){const q=k*Math.PI/2,ex=Math.sin(q)*hw,ez=Math.cos(q)*hw;/* huy hiệu Xứ Yên ở mặt trước và mặt sau chóp, vòng đèn quanh */
      S.add(G.cyl12,'#d6b878',MX(ex,ey,ez,.95,.05,.95,Math.PI/2-t,q,0));S.add(G.cyl12,IVORY,MX(ex+Math.sin(q)*.03,ey+.01,ez+Math.cos(q)*.03,.8,.05,.8,Math.PI/2-t,q,0));S.add(G.cyl6,'#2f5a4a',MX(ex+Math.sin(q)*.06,ey+.02,ez+Math.cos(q)*.06,.45,.05,.45,Math.PI/2-t,q,0));S.add(G.cyl6,IVORY,MX(ex+Math.sin(q)*.09,ey+.03,ez+Math.cos(q)*.09,.18,.05,.18,Math.PI/2-t,q,0));
      const N=Math.round(18/K);for(let i=0;i<N;i++){const a=i/N*Math.PI*2,lx=Math.cos(a)*1.15,ly=Math.sin(a)*1.15,ux=0,uy=Math.cos(t),uz=-Math.sin(t),px=lx,py=ly*uy,pz=ly*uz+.12;XL.add(G.ico,i%2?BW:BC,MX(ex+px*Math.cos(q)+pz*Math.sin(q),ey+py,ez-px*Math.sin(q)+pz*Math.cos(q),.075))}}}
    // ----- hai cánh và cánh sau -----
    for(const sx of [-1,1]){const cx=sx*8.3;S.b(STONE,cx,.3,0,7.8,.6,7.4);logWall(cx,.6,0,7.6,3,7);snowRoof(cx,3.6,0,7,2.6,7.8,Math.PI/2);
      for(const wx of [-2.4,0,2.4])winF(cx+wx,2.1,3.53,1,1.2);chimney(cx+sx*1.8,-1.2,5,7.3,sx>0?{ax:v.x,az:v.z}:null);XL.T=S.T;/* 29/11: hai ống khói đá trên hai cánh Nhà Ông Già Noel; ống cánh đông là nhà thứ năm xe trao Yên ghé (xe dừng lùi ra ngoài, xa tháp) */
      const ex=cx+sx*4.45,e0=cx-sx*1.7;/* đèn mép mái trước, sau, đầu hồi */
      for(const sz of [-1,1])ln(e0,3.64,sz*4.17,ex,3.64,sz*4.17,.42,.06);for(const sz of [-1,1])ln(ex,3.66,sz*4.17,ex,6.68,0,.4);
      S.add(G.cyl12,FRAME,MX(cx+sx*3.86,5,0,.62,.08,.62,0,0,Math.PI/2));L.add(G.cyl12,'#ffd79a',MX(cx+sx*3.92,5,0,.5,.06,.5,0,0,Math.PI/2));ln(cx+sx*3.98,4.38,-.62,cx+sx*3.98,4.38,.62,.3);/* cửa sổ tròn đầu hồi */
      for(const dx of [-1.3,1.3]){const x=cx+dx,z0=2.55,yb=3.62+3.05*(1-z0/4.15);S.b(LOG,x,yb+.55,z0-.8,1.25,1.5,1.7);S.b(FRAME,x,yb+.62,z0+.06,.78,.9,.06);L.b('#ffd79a',x,yb+.62,z0+.09,.6,.72,.04);
        S.add(G.prism,OAK,MX(x,yb+1.25,z0-.75,1.5,.7,2.1));S.add(G.prism,SNOW,MX(x,yb+1.32,z0-.75,1.65,.78,2.2));ln(x-.82,yb+1.32,z0+.36,x,yb+2.08,z0+.36,.25);ln(x,yb+2.08,z0+.36,x+.82,yb+1.32,z0+.36,.25)}}/* cửa mái */
    S.b(STONE,0,.3,-8.2,7.4,.6,7.6);logWall(0,.6,-8.2,7,3,7.2);snowRoof(0,3.6,-8.2,7,2.6,7.4,0);
    for(const sx of [-1,1]){ln(sx*4.17,3.64,-4.6,sx*4.17,3.64,-12.4,.45,.06);ln(sx*4.17,3.66,-12.45,0,6.68,-12.45,.42)}/* đèn cánh sau */
    // ----- hiên cổng -----
    {const pz=7.1;S.b(STONE,0,.35,pz,6.2,.7,4.6);for(const sx of [-2.3,2.3])for(const sz of [-1.6,1.6]){S.add(G.cyl12,OAK,MX(sx,2.3,pz+sz,.34,3.3,.34));S.add(G.cyl12,STONE,MX(sx,.85,pz+sz,.5,.3,.5));S.add(G.cyl12,'#d6b878',MX(sx,3.9,pz+sz,.4,.12,.4));
        for(let i=0;i<Math.round(20/K);i++){const a=i*1.05,h=1.05+i*(2.75/(Math.round(20/K)-1));XL.add(G.ico,i%2?BW:BC,MX(sx+Math.cos(a)*.4,h,pz+sz+Math.sin(a)*.4,.07))}}/* cột gỗ tròn to, đèn quấn xoắn */
      for(const sx of [-2.3,2.3])S.add(G.cyl12,OAK,MX(sx,4,pz,.24,4.2,.24,Math.PI/2,0,0));S.add(G.cyl12,OAK,MX(0,4.05,pz+2.1,.24,5,.24,0,0,Math.PI/2));
      snowRoof(0,4.1,pz,5.6,2.4,4.8,0);for(const sd of [-1,1])S.add(G.cyl12,OAK,MX(sd*1.4,4.8,pz+2.45,.16,3.1,.16,0,0,sd*1.0));
      for(const sd of [-1,1]){ln(sd*3.47,4.14,pz+2.96,0,6.98,pz+2.96,.36);ln(sd*3.47,4.13,pz-1.8,sd*3.47,4.13,pz+2.96,.42,.05)}/* đèn đầu hồi và mép mái hiên */
      XS.add(WREATH,PINE,MX(0,5.35,pz+3.02,1.25,1.25,1.6));XS.b('#b8322c',0,4.82,pz+3.08,.34,.26,.08);for(const sd of [-1,1])XS.b('#b8322c',sd*.18,4.6,pz+3.08,.1,.4,.06,0,0,sd*.3);
      {const N=Math.round(18/K);for(let i=0;i<N;i++){const a=i/N*Math.PI*2;XL.add(G.ico,i%2?BC:BG,MX(Math.cos(a)*.62,5.35+Math.sin(a)*.62,pz+3.12,.065))}}/* vòng nguyệt quế lớn nơ đỏ, viền đèn */
      for(let i=0;i<=12;i++){const t=i/12,x=-2.3+4.6*t,yy=3.9-Math.sin((t*2%1)*Math.PI)*.38;XS.add(G.ico,PINE,MX(x,yy,pz+2.22,.2,.15,.15,0,i,0));if(i%2)XL.add(G.ico,i%4===1?BC:BG,MX(x,yy-.12,pz+2.38,.07))}/* dây lá thông võng giữa cột */
      for(let k=0;k<4;k++)S.b('#a9b0b9',0,.62-k*.17,pz+2.6+k*.45,4.6,.17,.45);S.b('#4a3424',0,3.2,pz+2.25,2.6,.6,.12);S.add(G.cyl6,'#d6b878',MX(0,3.2,pz+2.33,.22,.04,.22,Math.PI/2,0,0));
      S.b('#3b2a20',0,1.7,4.53,1.6,2.4,.1);S.b('#5a3c28',-.41,1.7,4.6,.7,2.2,.04);S.b('#5a3c28',.41,1.7,4.6,.7,2.2,.04);L.b('#ffd08a',0,3.1,4.55,1.4,.5,.04);box4(0,1.95,4.64,1.9,2.85);/* cửa đôi, ô kính vòm */
      for(const sx of [-1,1])winF(sx*2.9,2.3,4.53,1.1,1.3);
      for(const sx of [-3.35,3.35]){const tz=pz+3.4;S.b('#7a5434',sx,.3,tz,.8,.6,.8);S.b('#d6b878',sx,.62,tz,.86,.06,.86);for(const [r,hh,yy] of [[.75,1.1,1.1],[.55,.9,1.65],[.32,.7,2.15]]){S.add(G.cone12,PINE,MX(sx,yy,tz,r,hh,r));S.add(G.cone12,SNOW,MX(sx,yy+hh*.22,tz,r*.7,hh*.4,r*.7))}
        for(let i=0;i<14;i++){const a=i*1.3,hh=.75+i*.12,rr=.8-i*.045;XL.add(G.ico,i%2?BW:BC,MX(sx+Math.cos(a)*rr,hh,tz+Math.sin(a)*rr,.06))}for(let i=0;i<5;i++){const a=i*1.9+1;XS.add(G.sphLo,i%2?'#c8a24e':'#b8322c',MX(sx+Math.cos(a)*.6,1+i*.22,tz+Math.sin(a)*.6,.08))}XL.add(G.sph,'#fff0c4',MX(sx,2.55,tz,.1))}}/* hai cây thông chậu hai bên bậc */
    for(const sx of [-1,1]){S.b(STONE,sx*8.3,.5,5,7.8,1,.6);S.b(RED,sx*8.3,1.35,5,7.8,.1,.1);for(let i=0;i<9;i++)S.b(RED,sx*8.3-3.6+i*.9,1.05,5,.08,.6,.08);ln(sx*4.5,1.44,5,sx*12.1,1.44,5,.36)}/* lan can đỏ trên kè đá, đèn dọc tay vịn */
    wallLine(S.T,0,0,4.5,4.5,1.22,4.35,{noTop:1});for(const sx of [-1,1])wallLine(S.T,sx*8.3,0,3.8,3.5,.62,3.55,{noTop:1});wallLine(S.T,0,-8.2,3.5,3.6,.62,3.55,{noTop:1});wallLine(S.T,0,0,3,3,6.05,8.35);/* viền đèn góc và chân tường nhà chính, tầng tháp */
    S.reset();L.reset();XL.reset();XS.reset();const sn=Math.sin(v.ry),cs=Math.cos(v.ry);block(v.x,v.z,6);blockBox(v.x,v.z,v.ry,4.95,4.95);for(const sx of [-8.3,8.3])block(v.x+cs*sx,v.z-sn*sx,4.4);block(v.x-sn*8.2,v.z-cs*8.2,4.2);block(v.x+sn*7.1,v.z+cs*7.1,2.4);
    for(const sx of [-3.35,3.35])block(v.x+cs*sx+sn*10.5,v.z-sn*sx+cs*10.5,.6)}
  // Bộ sưu tập nhà làng (tấm 14): nhà hàng và café hai tầng có ban công, cửa hàng lưu niệm có tủ kính, chalet lưu trú ban công gỗ,
  // nhà nhỏ ống khói đá, nhà ngắm cảnh chữ A mặt kính. Đầu hồi có kèo gỗ lộ, vòng nguyệt quế chỉ hiện ở bản Giáng sinh.
  function gableTimber(w,y0,rh,z){const a=Math.atan2(rh,w/2),L0=Math.hypot(w/2,rh);for(const sd of [-1,1])S.b(FRAME,sd*w/4,y0+rh/2,z,L0,.16,.1,0,0,-sd*a);S.b(FRAME,0,y0+rh/2,z,.14,rh,.1);S.b(FRAME,0,y0+.08,z,w,.14,.1);for(const sd of [-1,1])S.b(FRAME,sd*w*.16,y0+rh*.3,z,.1,rh*.55,.08,0,0,-sd*.5)}
  // ống khói đá lớn cho chuyến xe trao Yên: thân đá xếp lớp, miệng rộng mở tối, gờ phủ tuyết; lưu vị trí miệng để thả quà
  function chimney(cx,cz,y0,y1,drop){const hh=y1-y0,c0='#a39d95',c1='#8b857d',rim='#6e6862';S.b(c0,cx,y0+hh/2,cz,1.5,hh,1.5);for(let k=0;k*.45<hh-.2;k++)S.b(k%2?c1:'#b1aba3',cx,y0+.3+k*.45,cz,1.56,.07,1.56);
    for(const sd of [-1,1]){S.b(rim,cx,y1+.13,cz+sd*.8,1.95,.28,.36);S.b(rim,cx+sd*.8,y1+.13,cz,.36,.28,1.25);S.b(SNOW,cx,y1+.31,cz+sd*.8,1.9,.09,.32);S.b(SNOW,cx+sd*.8,y1+.31,cz,.32,.09,1.25)}
    S.b('#1b1816',cx,y1+.05,cz,1.26,.06,1.26);XL.T=S.T;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;XL.add(G.sphLo,'#ffd08a',MX(cx+Math.cos(a)*1.05,y1+.42,cz+Math.sin(a)*1.05,.075))}XL.reset();
    if(drop===null)return;_lv.set(cx,y1+.3,cz).applyMatrix4(S.T);CHIMNEYS.push(Object.assign({x:_lv.x,y:_lv.y,z:_lv.z},drop))}
  // 29/11 thiết kế lại 3 nhà quanh cây thông theo bảng mẫu (người dùng dặn): Nhà Gỗ Lò Sưởi (fire), Nhà Tiệm Bánh (bakery), Nhà Xưởng Quà Tặng (workshop).
  // Nhà một tầng rưỡi mái dốc phủ tuyết, dải đèn liền mảnh viền mái + dây lá thông (roofLine), ống khói vẫn nằm trên tuyến xe trao Yên.
  // Cửa sổ (L) và đèn (XL) chỉ sáng ở cảnh đêm Giáng sinh; biển hiệu, mái bạt, củi, quà, xe trượt (S) luôn thấy.
  function houseSign(T,x,y,z,ry,W,Hh,txt,icon,bg,fg){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*Hh/W);const g=c.getContext('2d'),ch=c.height;
    g.fillStyle=bg;g.beginPath();g.roundRect(6,6,500,ch-12,26);g.fill();g.strokeStyle=fg;g.lineWidth=7;g.beginPath();g.roundRect(18,18,476,ch-36,18);g.stroke();
    g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const lines=txt.split('\n'),fs=Math.min(96,(ch-60)/lines.length*.78);g.font=`600 ${fs}px Cambria,Noto Serif,Georgia, serif`;const ox=icon?60:0;
    const mw=Math.max(...lines.map(t=>g.measureText(t).width)),fs2=Math.min(fs,fs*(440-ox*2)/mw);g.font=`600 ${fs2}px Cambria,Noto Serif,Georgia, serif`;lines.forEach((t,i)=>g.fillText(t,256+ox,ch/2+(i-(lines.length-1)/2)*fs2*1.12));
    if(icon==='cup'){const cx=92,cy=ch/2;g.fillStyle='#e9a3b4';g.beginPath();g.arc(cx,cy-8,34,Math.PI,0);g.fill();g.fillStyle='#c8323a';g.beginPath();g.arc(cx,cy-46,9,0,7);g.fill();g.fillStyle='#d9b77e';g.beginPath();g.moveTo(cx-34,cy-4);g.lineTo(cx+34,cy-4);g.lineTo(cx+24,cy+40);g.lineTo(cx-24,cy+40);g.fill()}
    if(icon==='gift'){const cx=92,cy=ch/2+6;g.fillStyle='#c8323a';g.fillRect(cx-34,cy-24,68,58);g.fillStyle='#e8c46a';g.fillRect(cx-6,cy-24,12,58);g.fillRect(cx-40,cy-34,80,14);g.beginPath();g.ellipse(cx-14,cy-42,14,9,.4,0,7);g.ellipse(cx+14,cy-42,14,9,-.4,0,7);g.fill()}
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(W,Hh),new THREE.MeshLambertMaterial({map:tx,transparent:true}));
    const p=new THREE.Vector3(x,y,z).applyMatrix4(T),q=new THREE.Quaternion().setFromRotationMatrix(T);m.position.copy(p);m.quaternion.copy(q);m.rotateY(ry||0);sc.add(m)}
  function giftBox(x,y,z,s,col,rib,ry){S.b(col,x,y+s/2,z,s,s*.9,s,ry);S.b(rib,x,y+s/2,z,s*1.02,s*.92,s*.16,ry);S.b(rib,x,y+s/2,z,s*.16,s*.92,s*1.02,ry);S.b(rib,x,y+s*.95,z,s*.3,s*.12,s*.3,ry+.6)}
  function wallLamp(x,y,z){XL.T=S.T;S.b('#2c2620',x,y+.05,z+.12,.26,.34,.22);S.b('#2c2620',x,y+.27,z+.12,.32,.06,.28);S.b('#2c2620',x,y-.05,z+.03,.06,.06,.2);XL.add(G.sph,'#ffd08a',MX(x,y+.04,z+.13,.11))}
  function snowmanS(x,z){for(const [r,yy] of [[.42,.4],[.3,1.02],[.22,1.48]])S.add(G.sph,SNOW,MX(x,yy,z,r));S.add(G.cyl12,'#1d1d22',MX(x,1.72,z,.16,.26,.16));S.add(G.cyl12,'#1d1d22',MX(x,1.6,z,.25,.04,.25));
    S.add(G.cyl12,'#c8323a',MX(x,1.27,z,.24,.08,.24));S.b('#c8323a',x+.12,1.1,z+.2,.08,.3,.05);S.add(G.cone12,'#e8862a',MX(x,1.48,z+.27,.035,.16,.035,Math.PI/2,0,0));for(const sx of [-.07,.07])S.add(G.sphLo,'#1d1d22',MX(x+sx,1.55,z+.19,.025))}
  function styledHouse(v){const y=H(v.x,v.z),k=v.k,w=v.w,d=v.d,h=3.7,rh=w*.62,y1=.9+h,dz=d/2+.06,K=LOW?1.4:1;S.at(v.x,y,v.z,v.ry);L.at(v.x,y,v.z,v.ry);XL.T=S.T;
    S.b(STONE,0,.45,0,w+.4,.9,d+.4);for(let i=0;i<3;i++)S.b('#a9b0b9',0,.6-i*.2,d/2+.42+i*.42,2,.2,.42);
    const PL=k==='workshop'?'#a8382c':k==='bakery'?'#d19a42':null;
    if(PL){S.b(PL,0,.9+h/2,0,w,h,d);const BT=k==='workshop'?'#8a2c22':'#b07f30';for(let xx=-w/2+.35;xx<w/2-.1;xx+=.5)for(const sz of [-1,1])S.b(BT,xx,.9+h/2,sz*(d/2+.02),.07,h,.04);for(let zz=-d/2+.35;zz<d/2-.1;zz+=.5)for(const sx of [-1,1])S.b(BT,sx*(w/2+.02),.9+h/2,zz,.04,h,.07);
      for(const sx of [-1,1])for(const sz of [-1,1])S.b('#efe6d0',sx*(w/2+.03),.9+h/2,sz*(d/2+.03),.2,h,.2)}else logWall(0,.9,0,w,h,d);
    if(k==='workshop'){S.add(G.prism,PL,MX(0,y1,0,w,rh,d));snowRoof(0,y1,0,w,rh,d,0);
      L.add(G.prism,'#ffd9a0',MX(0,y1+.15,d/2+.61,w*.62,rh*.62,.05));S.b('#efe6d0',0,y1+.08,d/2+.65,w*.66,.16,.1);S.b('#efe6d0',0,y1+rh*.33,d/2+.66,.14,rh*.62,.1);for(const sd of [-1,1]){const a=Math.atan2(rh*.62,w*.31);S.b('#efe6d0',sd*w*.155,y1+rh*.32,d/2+.66,Math.hypot(w*.31,rh*.62),.14,.1,0,0,-sd*a);S.b('#efe6d0',sd*w*.12,y1+rh*.2,d/2+.66,.08,rh*.36,.08)}S.b('#efe6d0',0,y1+rh*.25,d/2+.66,w*.4,.08,.08)}
    else{snowRoof(0,y1,0,w,rh,d,0);gableTimber(w,y1,rh,d/2+.62)}
    {const GC=k==='workshop'?'#a8382c':k==='bakery'?'#d19a42':'#8a5a36';S.add(G.prism,GC,MX(0,y1-.05,d/2+.57,w+.5,rh+.05,.04))}/* mặt đầu hồi gỗ (che mặt tuyết của khối mái) */
    chimney(w*.3,-d*.15,y1,y1+rh*.4+(k==='fire'?2.4:1.8));
    if(k==='fire'){/* Nhà Gỗ Lò Sưởi: cửa kính thấy lửa lò sưởi, đèn tường, mái hiên nhỏ, chái củi bên phải, thông nhỏ và hộp quà */
      win(0,y1+rh*.26,d/2+.64,0,.9,.95);S.add(WREATH,'#2f5a4a',MX(0,y1+rh*.6,d/2+.72,.62,.62,1));redBow(0,y1+rh*.6-.3,d/2+.78);
      S.b('#4a3424',0,2.05,dz,1.5,2.4,.12);L.b('#ffb35c',0,2.15,dz+.05,1.05,1.9,.04);S.b('#4a3424',0,2.15,dz+.09,.07,1.9,.04);S.b('#4a3424',0,2.4,dz+.09,1.05,.07,.04);S.b('#3a2a20',0,1.45,dz+.08,.8,.5,.03);XL.add(G.ico,'#ff9a3a',MX(0,1.5,dz+.12,.13));
      for(const sx of [-1,1]){win(sx*w*.31,2.15,dz,0,1.3,1.25);wallLamp(sx*1.05,2.75,dz)}
      for(const sz of [-.22,.22])win(-(w/2+.06),2.15,sz*d,-Math.PI/2,.95,1.05);win(w/2+.06,2.15,-d*.28,Math.PI/2,.95,1.05);
      {const pz=dz+.55;S.add(G.prism,'#6e4a30',MX(0,3.35,pz-.05,2.3,.62,1.2));S.add(G.prism,SNOW,MX(0,3.42,pz-.05,2.5,.7,1.35));for(const sx of [-1,1])S.b('#6e4a30',sx*1,3,pz+.5,.12,.6,.12);roofLine(S.T,1.25,3.38,4.1,dz-.05,pz+.62)}
      {const sx0=w/2,sw=2.1,sd=d*.8;for(const zz of [-sd/2+.15,sd/2-.15])S.b('#6e4a30',sx0+sw-.1,1.6,zz,.16,3.2,.16);const a=Math.atan2(.7,sw);S.b('#6e4a30',sx0+sw/2,3.25,0,Math.hypot(sw,.7)+.3,.14,sd+.3,0,0,-a);S.b(SNOW,sx0+sw/2,3.36,0,Math.hypot(sw,.7)+.3,.1,sd+.35,0,0,-a);
        for(let r=0;r<(LOW?3:4);r++)for(let c=0;c<4;c++)for(const zs of [-1,1])S.add(G.cyl,(r+c)%2?'#8a5a34':'#7a4c2c',MX(sx0+.4+c*.4+(r%2)*.15,.2+r*.36,zs*sd/4,.18,sd/2-.08,.18,Math.PI/2,0,0))}
      potPine(-w/2+.5,d/2+1.1);giftBox(1.6,0,d/2+.95,.45,'#b3262a','#e8c46a',.3);giftBox(2.15,0,d/2+.8,.35,'#2f6a45','#e8c46a',-.2);giftBox(1.9,.41,d/2+.9,.28,'#e8c46a','#b3262a',.5);potPine(w/2+1.6,d/2+1.4)}
    if(k==='bakery'){/* Nhà Tiệm Bánh: cửa sổ mái, biển hiệu cupcake, mái bạt sọc đỏ trắng, tủ kính bày bánh, bảng đen, người tuyết, bồn hoa */
      houseSign(S.T,0,y1+rh*.36,d/2+.74,0,2.6,1.05,'Tiệm Bánh','cup','#5a3b26','#f4e3c0');
      {const dx=w*.25,sy=y1+rh*(1-2*(dx+1)/w)-.1;S.b(PL,dx+.3,sy+.75,d*.12,1.4,1.5,1.5);S.add(G.prism,'#6e4a30',MX(dx+.3,sy+1.45,d*.12,1.5,.7,1.7,0,0,0));S.add(G.prism,SNOW,MX(dx+.3,sy+1.52,d*.12,1.7,.78,1.9));win(dx+.3,sy+.8,d*.12+.76,0,.7,.75)}
      const winX=-w*.22,doorX=w*.26;win(winX,1.95,dz,0,2.6,1.7);S.b('#5a3b26',winX,1.0,dz+.18,2.9,.12,.32);
      const CK=['#f2c7d1','#fbe7c6','#e07a8a','#d9b77e','#fff4e0','#c8323a'];for(let r=0;r<2;r++)for(let i=0;i<(LOW?4:6);i++){const xx=winX-1.05+i*2.1/((LOW?4:6)-1),yy=1.45+r*.62;S.add(G.cyl12,'#ffffff',MX(xx,yy,dz+.1,.18,.02,.18));S.add(r?G.sphLo:G.cyl12,CK[(i+r*2)%6],MX(xx,yy+.11,dz+.12,.14,.18,.14));if(!r&&i%2)S.add(G.sphLo,'#c8323a',MX(xx,yy+.24,dz+.14,.04))}
      S.b('#4a3424',doorX,2.05,dz,1.2,2.3,.12);L.b('#ffd08a',doorX,2.55,dz+.05,.8,.9,.04);S.b('#e8c46a',doorX+.42,1.95,dz+.1,.06,.06,.08);wallLamp(doorX+.95,2.85,dz);
      for(const [cx,aw] of [[winX,3.1],[doorX,1.7]]){const n=Math.round(aw/.3),sw2=aw/n;for(let i=0;i<n;i++){const col=i%2?'#f4ece0':'#c8323a',xx=cx-aw/2+sw2*(i+.5);S.b(col,xx,3.35,dz+.5,sw2,.05,1.05,0,.55);S.b(col,xx,2.98,dz+.95,sw2,.2,.04)}}
      {const XT=XL.T;XL.T=S.T;stripLine([winX-1.55,3.62,dz+.1],[doorX+.85,3.62,dz+.1],.08);XL.T=XT}
      S.b('#6e4a30',winX,.98,dz+.42,2.6,.32,.42);for(let i=0;i<9;i++)S.add(G.sphLo,i%3?'#2f6a45':'#c8323a',MX(winX-1.15+i*.29,1.2,dz+.42+(i%2)*.08,.14));
      {const bx=doorX+.6,bz=d/2+2.3;for(const sd of [-1,1]){S.b('#6e4a30',bx,.5,bz+sd*.2,.8,1.0,.06,0,sd*.2);S.b('#1d2420',bx,.52,bz+sd*.23,.66,.82,.03,0,sd*.2)}S.b('#d6c08c',bx,.67,bz+.26,.3,.05,.01,0,.2)}
      snowmanS(w/2+1.2,d/2+1.6);potPine(-w/2-.9,d/2+.4);for(const zz of [-.25,.25])win(w/2+.06,2.1,zz*d,Math.PI/2,.9,1);win(-(w/2+.06),2.1,0,-Math.PI/2,1,1);giftBox(-w/2+.6,0,d/2+.9,.4,'#b3262a','#e8c46a',.4)}
    if(k==='workshop'){/* Nhà Xưởng Quà Tặng: cửa kho hai cánh thanh chéo, ô kính tam giác đầu hồi, biển gỗ, chái bên trái, thùng gỗ, chồng quà, xe trượt đỏ */
      const DW=2.6,DH=2.7;S.b('#efe6d0',0,.9+DH/2+.05,dz,DW+.3,DH+.2,.1);for(const sd of [-1,1]){const cx=sd*DW/4;S.b('#9a6438',cx,.9+DH/2,dz+.06,DW/2-.06,DH,.06);S.b('#efe6d0',cx,.9+DH/2,dz+.1,DW/2-.2,.1,.03);
        const a=Math.atan2(DH/2-.2,DW/2-.25);for(const hh of [-1,1])S.b('#efe6d0',cx,.9+DH/2+hh*DH/4,dz+.11,Math.hypot(DW/2-.25,DH/2-.2),.1,.03,0,0,sd*hh*a)}
      S.add(WREATH,'#2f5a4a',MX(0,.9+DH+.45,dz+.12,.55,.55,1));redBow(0,.9+DH+.2,dz+.16);wallLamp(-DW/2-.35,3.05,dz);
      win(-w*.33,2.15,dz,0,1.15,1.3);houseSign(S.T,w*.33,2.5,dz+.1,0,1.9,1.15,'Xưởng\nQuà Tặng','gift','#6b4a30','#f4e3c0');
      for(const zz of [-.22,.22])win(w/2+.06,2.15,zz*d,Math.PI/2,.95,1.05);
      {const lx=-w/2,lw=1.9,ld=d*.55,lz=-d*.1;S.b(PL,lx-lw/2,1.65,lz,lw,3.3,ld);for(let zz=lz-ld/2+.3;zz<lz+ld/2;zz+=.5)S.b('#24483a',lx-lw-.02,1.65,zz,.04,3.3,.07);const a=Math.atan2(.6,lw);S.b('#6e4a30',lx-lw/2,3.55,lz,Math.hypot(lw,.6)+.4,.14,ld+.4,0,0,a);S.b(SNOW,lx-lw/2,3.66,lz,Math.hypot(lw,.6)+.4,.1,ld+.45,0,0,a);win(lx-lw/2,2.1,lz+ld/2+.05,0,.8,.85)}
      for(const [bx,bz] of [[-w/2-.2,d/2+.9],[-w/2+.55,d/2+1.25]]){S.add(G.cyl12,'#8a5a34',MX(bx,.45,bz,.36,.9,.36));for(const hy of [.18,.72])S.add(G.cyl12,'#3a3530',MX(bx,hy,bz,.38,.06,.38));S.add(G.cyl12,SNOW,MX(bx,.92,bz,.34,.05,.34))}
      giftBox(-2.1,0,d/2+1.1,.55,'#b3262a','#e8c46a',.2);giftBox(-2.1,.5,d/2+1.1,.4,'#2f6a45','#e8c46a',-.3);giftBox(-1.5,0,d/2+1.3,.38,'#e8c46a','#b3262a',.6);
      {const sx=2.6,sz=d/2+1.8;for(const sd of [-1,1]){S.b('#d6b056',sx,.08,sz+sd*.38,1.7,.06,.07);S.b('#d6b056',sx+.9,.25,sz+sd*.38,.07,.4,.07,0,0,.5);for(const px of [-.5,.4])S.b('#d6b056',sx+px,.2,sz+sd*.38,.05,.26,.05)}
        S.b('#b3262a',sx,.55,sz,1.5,.5,.85);S.b('#b3262a',sx-.65,.95,sz,.25,.6,.85);for(const sd of [-1,1])S.b('#e8c46a',sx,.8,sz+sd*.43,1.52,.06,.04);giftBox(sx+.2,.8,sz-.05,.42,'#2f6a45','#e8c46a',.4);giftBox(sx+.25,1.22,sz,.3,'#f4ece0','#b3262a',-.2)}
      potPine(w/2+1,d/2+.2)}
    roofLine(S.T,(w+1.3)/2+.02,y1+.06,y1+rh+.5,-(d+1.1)/2-.02,(d+1.1)/2+.02);
    S.reset();L.reset();XL.reset();block(v.x,v.z,Math.max(w,d)*.55);blockBox(v.x,v.z,v.ry,w/2+.25,d/2+.25);
    if(k==='fire')blockBox(v.x,v.z,v.ry,1.1,d*.42,w/2+1.05,0);if(k==='workshop')blockBox(v.x,v.z,v.ry,1,d*.3,-w/2-.95,-d*.1)}
  function logHouse(v){const y=H(v.x,v.z),k=v.k||'cottage',w=v.w,d=v.d,two=k==='cafe'||k==='chalet',h=two?5.4:v.h;S.at(v.x,y,v.z,v.ry);L.at(v.x,y,v.z,v.ry);
    if(k==='aframe'){const H0=7.6*w/7;S.b(STONE,0,.3,0,w+.6,.6,d+.6);S.add(G.prism,OAK,MX(0,.55,0,w+.5,H0+.2,d+.6));S.add(G.prism,SNOW,MX(0,.7,0,w+.9,H0+.35,d+.4));/* nhà ngắm cảnh chữ A */
      L.add(G.prism,'#ffd9a0',MX(0,.65,d/2+.33,w*.88,H0*.88,.05));const a=Math.atan2(H0,w/2),L0=Math.hypot(w/2,H0);for(const sd of [-1,1])S.b(FRAME,sd*w/4,.6+H0/2,d/2+.38,L0,.2,.14,0,0,-sd*a);
      S.b(FRAME,0,.6+H0*.42,d/2+.38,.12,H0*.84,.08);for(const hy of [2.4,4.6])S.b(FRAME,0,.6+hy,d/2+.38,w*(1-hy/H0),.12,.08);S.b(OAK,0,.65,d/2+1.4,w*.8,.14,2);for(let i=-3;i<=3;i++)S.b(OAK,i*w*.13,1.15,d/2+2.35,.08,.9,.08);S.b(OAK,0,1.6,d/2+2.35,w*.8,.08,.1);
      {const cx=w*.2;chimney(cx,-d*.2,.6,.55+(H0+.2)*(1-cx/((w+.5)/2))+1.9)}
      roofLine(S.T,(w+.9)/2+.02,.74,.7+H0+.4,-(d+.4)/2-.02,(d+.4)/2+.02);/* viền đèn hai mái chữ A */{const wy=.6+H0*.66;S.add(WREATH,'#2f5a4a',MX(0,wy,d/2+.5,.85,.85,1));redBow(0,wy-.38,d/2+.56)}for(const sx of [-1,1])potPine(sx*(w*.4+.6),d/2+2.9);
      S.reset();L.reset();block(v.x,v.z,Math.max(w,d)*.55);blockBox(v.x,v.z,v.ry,w/2+.35,d/2+.35);blockBox(v.x,v.z,v.ry,w*.4,1.2,0,d/2+1.4);return}
    S.b(STONE,0,.45,0,w+.4,.9,d+.4);logWall(0,.9,0,w,h,d);const rh=w*.62;snowRoof(0,.9+h,0,w,rh,d,0);gableTimber(w,.9+h,rh,d/2+.12);
    S.add(WREATH,'#2f5a4a',MX(0,.9+h+rh*.38,d/2+.25,.8,.8,1));redBow(0,.9+h+rh*.38-.36,d/2+.3);for(let i=0;i<10;i++){const q=i/10*6.283;S.add(G.sphLo,i%2?BERRY:'#d9b45a',MX(Math.cos(q)*.42,.9+h+rh*.38+Math.sin(q)*.42,d/2+.4,.06))}/* vòng nguyệt quế nơ đỏ (28/11: hiện cả ban ngày) */
    chimney(w*.3,-d*.15,.9+h,.9+h+rh*.4+2.1);/* ống khói đá thả quà */
    const dz=d/2+.06;S.b('#4a3424',0,2,dz,1.2,2.2,.1);L.b('#ffd08a',0,2.7,dz+.01,.6,.6,.03);
    if(k==='shop'){for(const sx of [-1,1]){win(sx*w*.3,2,dz,0,1.6,1.5);S.b(FRAME,sx*w*.3,1.1,dz+.15,1.9,.12,.4)}S.b('#4a3424',0,3.55,dz+.08,w*.55,.55,.1);S.add(G.cyl6,'#d6b878',MX(0,3.55,dz+.15,.2,.04,.2,Math.PI/2,0,0))}/* tủ kính, biển hiệu */
    else for(const sx of [-1,1])win(sx*w*.3,2.1,dz,0,1,1.15);
    if(two){for(const sx of [-1,0,1])win(sx*w*.3,4.3,dz,0,.85,1.05);S.b(OAK,0,3.25,dz+.55,w*.8,.16,1.1);S.b(OAK,0,4.05,dz+1.05,w*.8,.08,.08);for(let i=0;i<=8;i++)S.b(OAK,-w*.4+i*w*.1,3.65,dz+1.05,.07,.7,.07);for(const sx of [-1,1])S.b(FRAME,sx*w*.38,2.6,dz+.9,.14,1.3,.14,0,.5*sx,0)}/* ban công gỗ, công-xon */
    for(const sz of [-.25,.25])for(const sx of [-1,1]){win(sx*(w/2+.06),2.1,sz*d,sx*Math.PI/2,.9,1);if(two)win(sx*(w/2+.06),4.3,sz*d,sx*Math.PI/2,.8,.9)}
    {const pz=d/2+1.1;for(const sx of [-1.2,1.2])S.add(G.cyl12,OAK,MX(sx,1.75,pz+.4,.17,1.9,.17));S.b(OAK,0,2.75,pz+.4,2.9,.14,.2);S.add(G.prism,SNOW,MX(0,2.75,pz-.1,3.3,1,2.4));S.b(OAK,0,2.68,pz-.1,3.1,.06,2.2)}/* mái hiên cột tròn */
    for(let i=0;i<3;i++)S.b('#a9b0b9',0,.6-i*.2,d/2+1.7+i*.42,1.8,.2,.42);
    for(const sx of [-1,1])potPine(sx*(w/2-.55),d/2+.75);/* thông chậu ở hai góc mặt tiền, bên mái hiên (không vướng bàn café, bậc thềm) */
    if(k==='cafe')XL.add(G.sph,'#ffd896',MX(0,2.4,d/2+1.5,.18));
    wallLine(S.T,0,0,w/2,d/2,.92,.9+h-.05);
    roofLine(S.T,(w+1.3)/2+.02,.9+h+.06,.9+h+rh+.5,-(d+1.1)/2-.02,(d+1.1)/2+.02);{const pz=d/2+1.1;roofLine(S.T,1.67,2.78,3.78,pz-1.3,pz+1.1)}/* dây đèn viền kín mái, đầu hồi hai đầu, sống mái, mái hiên */
    S.reset();L.reset();block(v.x,v.z,Math.max(w,d)*.55);blockBox(v.x,v.z,v.ry,w/2+.25,d/2+.25);for(const sx of [-1.2,1.2])blockBox(v.x,v.z,v.ry,.2,.2,sx,d/2+1.5)}
  for(const v of VH){const sn=Math.sin(v.ry),cs=Math.cos(v.ry);if(v.k==='main')mainHall(v);else if(v.k==='fire'||v.k==='bakery'||v.k==='workshop')styledHouse(v);else logHouse(v);
    if(v.k==='cafe')for(const k of [-1.8,1.8]){const bx=v.x+cs*k+sn*(v.d/2+3.2),bz=v.z-sn*k+cs*(v.d/2+3.2),by=H(bx,bz);S.add(G.cyl12,'#a07a56',MX(bx,by+.45,bz,.5,.06,.5));S.b('#a07a56',bx,by+.22,bz,.1,.45,.1);S.b('#c5a36f',bx,by+1.6,bz,1.4,.06,1.4)}}
  logHouse(AFR);/* nhà chữ A nhỏ bên bếp lửa, cạnh Hồ Băng Lớn */
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2+.13;/* ghế gỗ quanh gốc cây thông */
    if(i%3===1){const bx=TREE.x+Math.cos(a+.26)*11,bz=TREE.z+Math.sin(a+.26)*11,by=H(bx,bz),br=-a-.26+Math.PI/2;S.b('#a07a56',bx,by+.45,bz,1.8,.1,.5,br);S.b(SNOW,bx,by+.53,bz,1.7,.05,.45,br);S.b('#a07a56',bx,by+.8,bz,1.8,.5,.08,br)}}
  // ---------- Hội Chợ Giáng Sinh Xứ Yên (Bạn đồng hành, Giáng sinh 2026): theo tranh mẫu người dùng gửi 28/11 ----------
  // Người tuyết lớn ở giữa trên bệ tuyết; 6 gian gỗ hai bên, mỗi bên 3 gian, xếp vòng cung bán kính 14 m mở về phía sân băng.
  // Gian: mái dốc phủ tuyết dày, đầu hồi gỗ có vòng lá thông nơ đỏ, biển gỗ khắc tên, dây đèn viền mái (không mái hiên sọc), hàng bày trên quầy,
  // chậu trạng nguyên trước gian. Không đèn lồng đứng, không trụ đèn: chỉ đèn trang trí gắn lên gian, cổng (người dùng dặn 28/11). Lối lát đá uốn vòng trước các gian; cổng chào gỗ phía trước có biển, nơ đỏ, chuông vàng, hai lính gỗ, hàng rào thấp.
  // Đèn (L, XL) chỉ sáng ở bản Giáng sinh; trang trí lễ (XS) chỉ hiện ở bản Giáng sinh. Gian chưa có nhà tài trợ: biển trơn, quầy phủ tuyết.
  // Ốc đảo cảm xúc · 5 phần, mỗi phần một xấp thẻ trên quầy. Lời giới thiệu từng phần theo bài người dùng gửi 29/11; lá thẻ mẫu chép đúng 5 lá trong ảnh "Themes of Ốc đảo cảm xúc".
  // Chưa có nội dung các lá khác nên mỗi xấp chỉ mở lá mẫu của phần đó. [phần, biểu tượng, giới thiệu, tên lá, tên tiếng Anh, lời lá thẻ, màu thẻ, màu chữ, vân màu nước: 0 trên, 1 dưới, 2 cả lá]
  const OCDAO5=[['Khoảnh khắc an yên','✨','Chủ đề khởi đầu gợi mở cách tìm lại sự bình yên qua những hành động giản dị như thở sâu, đi bộ, thưởng trà hay lắng nghe.','Biết ơn','Gratitude','Kết thúc một ngày thật ý nghĩa bằng cách ghi lại 3 điều mà bạn biết ơn.','#dce4e9','#2f3e4a',0],
    ['Khoảng lặng cảm xúc','💧','Viết ra nỗi niềm, lo lắng hay tha thứ cho bản thân là những khoảng lặng giúp bạn nhận diện và lắng nghe chính mình.','Viết tự do','Write freely','Viết về một cảm xúc mạnh mẽ mà bạn đã trải qua hôm nay mà không phán xét.','#8e9c8a','#f4f1ea',1],
    ['Kích hoạt năng lượng','🔥','Khi tâm hồn lắng dịu, bạn sẵn sàng khơi dậy năng lượng tích cực qua những hành động đơn giản như ngủ sâu, uống nước, nhảy nhót hay hoạt động ngoài trời.','Tập trung vào thức ăn','Food focus','Ăn một bữa có nhiều rau và chú ý cảm giác của cơ thể bạn sau đó.','#e4dfd3','#3a3a36',0],
    ['Khơi nguồn phát triển','🌱','Từ nguồn năng lượng mới, bạn gieo mầm phát triển nội tâm qua những hành động nhỏ, nhắc mình rằng hiểu chính mình là bước để tiến về phía trước.','Học kỹ năng mới','Skills school','Dành 30 phút để học một điều gì đó mới mẻ mà bạn thấy hứng thú và cuốn hút.','#4f6c86','#f1efe8',1],
    ['Sống đời thư giãn','🌸','Hành trình khép lại với sự thảnh thơi, như một kỳ nghỉ cho tâm trí: nghe nhạc, hoà mình vào thiên nhiên hay tự thưởng một chuyến “đi trốn” cuối tuần.','Chuyến đi ngắn cuối tuần','Weekend getaway','Lên kế hoạch cho một kỳ nghỉ cuối tuần tại một địa điểm yên bình, tách biệt khỏi nhịp sống hối hả hằng ngày.','#a9bccb','#f6f2ea',2]],OCLV=[];
  // vân màu nước xanh lam điểm vàng như mặt bộ thẻ (vẽ trên canvas, cố định theo hạt giống để mọi máy giống nhau)
  const ocWash=(g,x,y,w,h,seed)=>{let r=seed||7;const rnd=()=>(r=(r*9301+49297)%233280)/233280;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='#eef3f6';g.fillRect(x,y,w,h);
    for(let i=0;i<14;i++){const cx=x+rnd()*w,cy=y+rnd()*h,rr=(.25+rnd()*.45)*Math.max(w,h),gr=g.createRadialGradient(cx,cy,0,cx,cy,rr),c=['#9fb8cc','#c4d4e0','#7f9cb5','#dfe8ee','#ffffff'][i%5];gr.addColorStop(0,c+'cc');gr.addColorStop(1,c+'00');g.fillStyle=gr;g.fillRect(x,y,w,h)}
    g.strokeStyle='#d2ac5a';g.lineCap='round';for(let i=0;i<6;i++){g.lineWidth=1+rnd()*2.5;g.globalAlpha=.55+rnd()*.4;g.beginPath();let px=x+rnd()*w,py=y+rnd()*h;g.moveTo(px,py);for(let k=0;k<3;k++){px+=(rnd()-.5)*w*.35;py+=(rnd()-.3)*h*.25;g.quadraticCurveTo(px+(rnd()-.5)*30,py+(rnd()-.5)*30,px,py)}g.stroke()}g.restore()};
  // PINES · 9 chiếc lá: tên tạm 9 khía cạnh hạnh phúc (đợi PINES gửi tên chính thức 9 trụ cột thì thay ở đây). [tên, màu lá, câu hỏi, việc nhỏ mang về đời thực]
  const PINES9=[['Thân thể','#f2b8c6','Cơ thể bạn hôm nay đang nhắn nhủ điều gì?','Đứng dậy duỗi vai, uống một cốc nước ấm thật chậm.'],
    ['Cảm xúc','#f6c79a','Nếu gọi tên một cảm xúc bạn đang có, đó là gì?','Đặt tay lên ngực, thở ba hơi cùng cảm xúc ấy, không cần đổi nó.'],
    ['Tâm trí','#f3d77a','Điều gì đang chiếm nhiều chỗ nhất trong đầu bạn?','Viết điều đó ra giấy, rồi để tờ giấy sang một bên mười phút.'],
    ['Các mối quan hệ','#e6dc7a','Ở cạnh ai, bạn thấy mình được là chính mình?','Nhắn cho người ấy một lời hỏi thăm ngắn.'],
    ['Công việc và đóng góp','#c6df7c','Việc nhỏ nào gần đây làm bạn thấy mình có ích?','Làm trọn vẹn một việc nhỏ, không vừa làm vừa lướt điện thoại.'],
    ['Học hỏi và trưởng thành','#9fd69a','Gần đây bạn học được điều gì về chính mình?','Đọc mười trang sách, hoặc hỏi một người điều bạn tò mò.'],
    ['Ý nghĩa sống','#8fd6c8','Điều gì khiến một ngày của bạn trở nên đáng sống?','Viết một câu về điều bạn muốn giữ gìn trong năm tới.'],
    ['Biết ơn','#a2bfe8','Hôm nay có điều gì nhỏ mà bạn thấy biết ơn?','Nói lời cảm ơn với một người, bằng lời thật.'],
    ['Bình an nội tâm','#c4a8e6','Lúc nào trong ngày lòng bạn yên nhất?','Dành một phút ngồi yên, chỉ nghe hơi thở.']],PINESLV=[];
  const BOOTHS=[];{const R=20.5,BS=1.5/* 28/11: chợ rộng hơn (14 → 20,5 m), gian hàng to hơn 1,5 lần, giữ nguyên thiết kế */,AS=[1.06,.665,.27,1.46,1.88,2.3,-2.6,2.72,Math.PI]/* 04/12 (người dùng dặn, theo ảnh): hai gian đầu phía bắc dời sang phía đông nam, cạnh lối từ cổng chào ra bếp lửa lối vào; phía bắc hội chợ mở ra nhìn lên khu vui chơi (cũ: -1.68, -2.14) *//* 02/12 tối (người dùng dặn): gian tím dời sang cạnh gian xanh lá, phía nam, chừa chỗ cho sân khấu (cũ: -1.22) *//* 28/11 tối: 9 gian xếp vòng cung phía tây người tuyết, mở về cổng chào; 0-2 bắc, 3-5 nam, 6-8 phía sau */,FX=SNOWMAN.x+10,FZ=SNOWMAN.z,
    WOOD='#9a6a44',WOODL='#b98a5c',WOODD='#6e4a30',TOP='#d9c09a',RED='#b8322c',CRM='#f3ead8',PINE='#2e5a48',GOLD='#d6b878',COB='#d6cdbd',COBL='#c3b8a6'/* 02/12: lối lát đá hội chợ màu kem ấm */;
    const SPON={0:{name:'ANN CANDLE',th:'candle',sub:'NẾN THƠM THỦ CÔNG'/* 30/11 (người dùng dặn): slogan Ann Candle */,side:'img/dong-hanh/vua/logo-ann-candle.webp'},1:{name:'HALAN CHAM POTTERY',th:'pottery',sub:'POTTERY',logo:'img/dong-hanh/vua/logo-halan-cham.webp',la:840/196},3:{name:'MsSlim',th:'rice',sub:'CƠM ĐỘ DƯỠNG',logo:'img/dong-hanh/vua/logo-msslim.webp',la:2},2:{name:'ỐC ĐẢO CẢM XÚC',th:'ocdao',sub:'TÌM VỀ & KẾT NỐI VỚI CHÍNH MÌNH'}/* bộ thẻ Ốc đảo cảm xúc (thông tin bộ thẻ người dùng gửi 30/11; không ghi tên tác giả, đơn vị); chưa có logo riêng nên tạm dùng chữ */,5:{name:'GHÉP HÌNH',th:'g06',sub:'GIAN 06 · KHÁM PHÁ'},6:{name:'SĂN TÌM',th:'g07',sub:'GIAN 07 · VẬT PHẨM BÍ MẬT'},7:{name:'TRÍ NHỚ',th:'g08',sub:'GIAN 08 · LẬT THẺ'},8:{name:'NÉM VÒNG',th:'g09',sub:'GIAN 09 · NHẬN QUÀ'}/* 08/12 (người dùng dặn, theo ảnh): bốn chỗ trống thành bốn gian mẫu có trò chơi 2D (js/gian-tro-choi.js); có nhà tài trợ thì biển đổi sang tên nhà tài trợ */,4:{name:'PINES',th:'pines',sub:'seeds of happiness',row:['img/dong-hanh/vua/logo-pines-icon.webp',315/384,'img/dong-hanh/vua/logo-pines-chu.webp',819/327]}/* logo chính thức PINES: quả thông, chữ PINES, seeds of happiness (người dùng gửi 28/11) */};
    const PAL0={wall:'#a8382c',plank:'#b8483a',post:'#efe4d0',gable:'#efe4d0',roof:'#6e2c22',/* 28/11 tối: gian trống gỗ sáng để đứng cạnh các gian màu thương hiệu */a1:RED,a2:CRM,bow:RED},PALS={rice:{wall:'#cdb8ec',plank:'#d8c6f0',post:'#9370c4',gable:'#f3ead8',roof:'#e9dcc6',a1:'#7a3a5c',a2:'#f1e8d6',bow:'#9b7cc8',strip:true,sg:{bg:'#f7f0e3',fg:'#6e48a0',fg2:'#7d55a8',bd:'#8a63b8',sprig:'#9b7cc8'}}/* 28/11 tối: MsSlim theo mẫu mới: tím oải hương, cột tím đậm, đầu hồi và mặt trong kem, biển kem viền tím có nhành lá */,
      pottery:{wall:'#f1e6d2',plank:'#e6d8c0',post:'#b0473a',gable:'#f3ead8',roof:'#b0473a',a1:'#a8302c',a2:'#f1e4cc',bow:'#c0302a',strip:true,inner:'#f6eddc',sg:{bg:'#f7f0e3',fg:'#a8382f',fg2:'#a8382f',bd:'#a8382f',cham:true}}/* 28/11 tối: Halan Cham theo mẫu mới: cột đỏ đất nung, thân và mặt trong kem, biển kem viền đỏ đất */,/* Halan Cham Pottery: gỗ nâu trầm, mái hiên đỏ kem, biển nâu đất viền vàng, hoạ tiết Chăm xanh ngọc (người dùng gửi 28/11) */
      pines:{wall:'#f1e8d4',plank:'#e7dcc4',post:'#3f6f52',gable:'#b9cdb5',roof:'#efe4d0',a1:'#2f5a40',a2:'#f1e8d2',bow:'#efe0c4',big:true,strip:true,inner:'#dbe7d5',sg:{bg:'#2f5a40',fg:'#ecd49c',fg2:'#ecd49c',bd:'#e8d9b0'}}/* 28/11 tối: PINES theo mẫu mới: cột xanh rừng, đầu hồi và mặt trong xanh xô thơm nhạt, thân quầy kem, nơ kem */,/* PINES: xanh rừng, vàng champagne, gỗ ấm (người dùng gửi 28/11); 28/11 tối: thân gian sáng hơn màu logo một tông (MsSlim tím, Halan đỏ nâu, PINES xanh rừng, Ann Candle xanh thông) */
      ocdao:{wall:'#d3dfe6',plank:'#dfe8ee',post:'#5d7d96',gable:'#f1ead9',roof:'#efe4d0',a1:'#4f6c86',a2:'#f1ead9',bow:'#efe0c4',strip:true,inner:'#eef1ec',sg:{bg:'#f6f1e6',fg:'#4f6c86',fg2:'#b8935a',bd:'#c9a868'}}/* 29/11: Ốc đảo cảm xúc theo màu bộ thẻ: xanh lam nhạt như vân màu nước, cột xanh lam xám, đầu hồi kem, biển kem chữ xanh viền vàng */,
      g06:{wall:'#f7a0bd',plank:'#fab4ca',post:'#e0708f',gable:'#fbc0d2',roof:'#efe4d0',a1:'#b85a76',a2:'#f1e8d2',bow:'#d98aa0',strip:true,inner:'#fbe9ee',sg:{bg:'#f7f0e3',fg:'#b85a76',fg2:'#b85a76',bd:'#c9a868'},fl:'#f4f1ea'},
      g07:{wall:'#dcdfe3',plank:'#e6e8eb',post:'#a9b0b7',gable:'#eceef0',roof:'#efe4d0',a1:'#6e767e',a2:'#f1e8d2',bow:'#9aa1a8',strip:true,inner:'#f1f2f3',sg:{bg:'#f7f0e3',fg:'#5a626a',fg2:'#5a626a',bd:'#c9a868'},fl:'#b9a0e0'},
      g08:{wall:'#fad54a',plank:'#fce072',post:'#e0a818',gable:'#fde58e',roof:'#efe4d0',a1:'#a87a1c',a2:'#f1e8d2',bow:'#c0302a',strip:true,inner:'#fbf2d8',sg:{bg:'#f7f0e3',fg:'#9a6e14',fg2:'#9a6e14',bd:'#c9a868'},fl:'red'},
      g09:{wall:'#9ccdf2',plank:'#b2d9f6',post:'#5aa0d8',gable:'#c4e2f8',roof:'#efe4d0',a1:'#3f78a8',a2:'#f1e8d2',bow:'#6e9cc4',strip:true,inner:'#eaf3fa',sg:{bg:'#f7f0e3',fg:'#2f6a9a',fg2:'#2f6a9a',bd:'#c9a868'},fl:'#f4f1ea'},/* 08/12: bốn gian mẫu; chiều 08/12 (người dùng dặn): hồng, xám, vàng, xanh dương; cột và đầu hồi cùng màu gian */
      candle:{wall:'#aec3aa',plank:'#bccfb8',post:'#8ea98b',gable:'#aec3aa',roof:'#efe4d0',a1:'#a8302c',a2:'#f3ead8',bow:'#efe0c4',strip:true,sg:{bg:'#f7f0e2',fg:'#6a4428',fg2:'#b8935a',bd:'#dcc58f',lotus:true,sprig:'#c9a24e'}}/* 28/11 tối: Ann Candle theo mẫu mới: xanh xô thơm nhạt, cột sage đậm hơn, biển kem viền vàng nhạt có nhành lá vàng, nơ kem */};/* Ann Candle: xanh thông, đỏ Noel, kem champagne, vàng ánh nến (người dùng gửi 28/11) *//* MsSlim: tím mận, kem ivory, nâu walnut, champagne, sage (người dùng gửi 28/11) *//* gian thật: Ann Candle (nến thơm thủ công), MsSlim (cơm độ dưỡng) */
    let demo=[];try{if(new URLSearchParams(location.search).has('gian-mau'))demo=['Đồ Uống Ấm','Quà Lưu Niệm','Sách & Thiền','Bánh & Ngọt','Đồ Trang Trí','Len Ấm Mùa Đông']}catch(e){}
    const plaque=(t,w,h,f,o)=>{o=o||{};const c=document.createElement('canvas');c.width=w||512;c.height=h||128;const g=c.getContext('2d'),W=c.width,Hh=c.height;g.fillStyle=o.bg||'#6a4428';if(g.roundRect){g.beginPath();g.roundRect(4,4,W-8,Hh-8,Hh*.3);g.fill()}else g.fillRect(0,0,W,Hh);g.strokeStyle=o.bd||'#e0bf7a';g.lineWidth=6;if(g.roundRect){g.beginPath();g.roundRect(12,12,W-24,Hh-24,Hh*.24);g.stroke()}
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=o.fg||'#fbefd2';const L2=String(t||'✧').split('\n'),fs=f||(t?50:44),dy=o.cham?Hh*.13:o.lotus&&!o.side?Hh*.12:o.sub?-Hh*.12:0/* 30/11: biển có logo bên cạnh (Ann Candle) không vẽ hoa sen nên không hạ chữ, tránh đè dòng phụ */;if(o.cham){const cy=Hh*.29,cx=W/2;if(!o.logo){g.lineWidth=3;g.strokeStyle=o.bd;for(const [ox,oy] of [[0,-11],[11,0],[0,11],[-11,0],[0,0]]){g.save();g.translate(cx+ox,cy+oy);g.rotate(Math.PI/4);g.strokeRect(-6,-6,12,12);g.restore()}/* nút kết hình thoi */
        g.strokeStyle=o.fg2;g.lineWidth=4;for(const sd of [-1,1]){const x0=cx+sd*48;g.beginPath();g.arc(x0+sd*14,cy,13,Math.PI,0,sd<0);g.arc(x0+sd*40,cy,13,Math.PI,0,sd>0);g.stroke();g.beginPath();g.arc(x0+sd*58,cy+5,5,0,7);g.stroke()}}/* xoắn cuộn hai bên */
        for(const sd of [-1,1]){const ex=sd<0?54:W-54,ey=o.logo?Hh*.45:Hh*.6;g.beginPath();g.ellipse(ex,ey,30,13,0,0,7);g.stroke();g.beginPath();g.arc(ex+sd*4,ey,6,0,7);g.stroke();g.beginPath();g.moveTo(ex-sd*30,ey);g.quadraticCurveTo(ex-sd*12,ey-22,ex+sd*8,ey-6);g.stroke()}/* hoạ tiết mắt lá hai đầu biển */}if(o.lotus&&!o.side){const cx=W/2,cy=Hh*.27;g.strokeStyle=o.fg2;g.lineWidth=3;for(const [a,r] of [[0,1],[-.55,.85],[.55,.85],[-1.05,.6],[1.05,.6]]){g.save();g.translate(cx,cy+12);g.rotate(a);g.beginPath();g.ellipse(0,-16*r,7*r,16*r,0,0,7);g.stroke();g.restore()}}g.font='600 '+fs+'px Cambria,Noto Serif,Georgia,serif';const TX=o.side?W*.6:W/2;if(!o.logo&&!o.row)L2.forEach((s,i)=>g.fillText(s,TX,Hh/2+dy+(i-(L2.length-1)/2)*fs*1.15,o.side?W*.62:o.cham?W-190:W-60));if(o.sub&&o.sub.trim()&&!o.row){g.font='500 '+Math.round(fs*(o.leaf?.34:.42))+'px system-ui,sans-serif';g.fillStyle=o.fg2||'#e0bf7a';g.fillText(o.leaf?o.sub:'— '+o.sub.split('').join('\u200a')+' —',TX,Hh*(o.logo?.85:.74),o.leaf?W-150:o.side?W*.62:W-60)}
      if(o.leaf){g.strokeStyle=o.fg2;g.lineWidth=2;g.beginPath();g.moveTo(W/2-60,Hh*.6);g.lineTo(W/2+60,Hh*.6);g.stroke();g.lineWidth=3;for(const sd of [-1,1]){const lx=sd<0?52:W-52,ly=Hh/2;g.save();g.translate(lx,ly);g.rotate(sd*-.6);g.beginPath();g.ellipse(0,0,13,24,0,0,7);g.stroke();g.beginPath();g.moveTo(0,-22);g.lineTo(0,26);for(const vy of [-8,2,12]){g.moveTo(0,vy+6);g.lineTo(-8,vy);g.moveTo(0,vy+6);g.lineTo(8,vy)}g.stroke();g.restore()}}/* hai biểu tượng lá hai đầu biển PINES */const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;if(o.side){const sz=Hh*.84,im=new Image();im.onload=()=>{g.drawImage(im,Hh*.2,(Hh-sz)/2,sz,sz);tx.needsUpdate=true};im.src=o.side}/* logo tròn Ann Candle bên trái, chữ bên phải (người dùng gửi 29/11) */if(o.sprig&&!o.side){g.strokeStyle=o.sprig;g.fillStyle=o.sprig;g.lineWidth=3;for(const sd of [-1,1]){const bx=sd<0?W*(o.lotus?.075:.13):W*(o.lotus?.925:.87),by=Hh*.62;g.beginPath();g.moveTo(bx-sd*14,by+22);g.quadraticCurveTo(bx,by,bx+sd*16,by-30);g.stroke();for(let j=0;j<4;j++){const t=j/4,px=bx-sd*14+(sd*30)*t,py=by+22-52*t;for(const k of [-1,1]){g.save();g.translate(px,py);g.rotate(k*.85+sd*.45);g.beginPath();g.ellipse(0,-9,4.5,10,0,0,7);g.fill();g.restore()}}}}/* hai nhành lá tím hai bên biển MsSlim */
      if(o.row){const [i1,a1,i2,a2]=o.row,h1=Hh*.7,h2=Hh*.6,w1=h1*a1,w2=h2*a2,gap=Hh*.16,x0=(W-(w1+gap+w2))/2;let n=0;const d=()=>{if(++n===2)tx.needsUpdate=true};const m1=new Image(),m2=new Image();m1.onload=()=>{g.drawImage(m1,x0,(Hh-h1)/2,w1,h1);d()};m2.onload=()=>{g.drawImage(m2,x0+w1+gap,(Hh-h2)/2,w2,h2);d()};m1.src=i1;m2.src=i2}/* logo PINES nằm ngang: quả thông bên trái, chữ PINES và seeds of happiness bên phải */
      if(o.flake){g.strokeStyle=o.fg||'#fbefd2';g.lineCap='round';for(const sd of [-1,1]){const cx=sd<0?Hh*.55:W-Hh*.55,cy=Hh/2,R=Hh*.26;g.lineWidth=4;for(let k=0;k<3;k++){const a=k*Math.PI/3;g.beginPath();g.moveTo(cx-Math.cos(a)*R,cy-Math.sin(a)*R);g.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.stroke()}g.lineWidth=3;for(let k=0;k<6;k++){const a=k*Math.PI/3,bx=cx+Math.cos(a)*R*.6,by=cy+Math.sin(a)*R*.6;for(const d of [-.6,.6]){g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(a+d)*R*.3,by+Math.sin(a+d)*R*.3);g.stroke()}}}}/* hai bông tuyết hai bên chữ */
      if(o.logo){const lh=Hh*((o.la||2)<3?.56:.47),lw=lh*(o.la||2),bw=lw+Hh*.3,bh=lh+Hh*.12,bx=(W-bw)/2,by=Hh*.07;g.fillStyle=o.lbg||'#f6efe0';if(g.roundRect){g.beginPath();g.roundRect(bx,by,bw,bh,bh*.22);g.fill()}else g.fillRect(bx,by,bw,bh);/* ô kem giữ đúng màu logo gốc */
        const im=new Image();im.onload=()=>{g.drawImage(im,(W-lw)/2,by+(bh-lh)/2,lw,lh);tx.needsUpdate=true};im.src=o.logo}return tx};/* logo nhà tài trợ (ảnh người dùng gửi 28/11) */
    const sign=(t,x,y,z,ry,w,h,tw,th,fs,two,o)=>{const mt=new THREE.MeshBasicMaterial({map:plaque(t,tw,th,fs,o),fog:true}),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);m.position.set(x,y,z);m.rotation.y=ry;sc.add(m);if(two){const m2=m.clone();m2.rotation.set(0,ry+Math.PI,0)/* 05/12: đặt lại cả ba trục; bản sao đổi góc qua quaternion nên biển hai mặt quay chéo (ry quá 90°) bị lật vuông góc */;m2.position.set(x-Math.sin(ry)*.06,y,z-Math.cos(ry)*.06);sc.add(m2)}return m};
    const poins=(x,y,z)=>{S.add(G.cyl12,'#8a5a3a',MX(x,y+.18,z,.26,.36,.26));for(let i=0;i<6;i++){const q=i/6*6.28;XS.add(G.ico,RED,MX(x+Math.cos(q)*.17,y+.45,z+Math.sin(q)*.17,.14,.06,.14,0,q,0))}XS.add(G.ico,PINE,MX(x,y+.4,z,.22,.08,.22));XS.add(G.sph,GOLD,MX(x,y+.5,z,.05))};
    const gift=(B,x,y,z,s,c,r)=>{B.b(c,x,y+s/2,z,s,s,s,r||0);B.b(GOLD,x,y+s/2,z,s+.02,s+.02,s*.18,r||0);B.b(GOLD,x,y+s/2,z,s*.18,s+.02,s+.02,r||0)};
    // dáng gốm Chăm Bàu Trúc (Halan Cham Pottery): tiện tròn theo mặt cắt (bán kính, độ cao), cao 1, dùng chung cho mọi món trên kệ
    const lathe=pts=>new THREE.LatheGeometry(pts.map(([r,h])=>new THREE.Vector2(r,h)),12).toNonIndexed(),POT={
      jar:lathe([[0,0],[.28,0],[.42,.12],[.5,.38],[.46,.66],[.32,.86],[.26,.93],[.3,1],[.24,1],[.2,.92],[0,.9]]),/* chum bầu */
      vase:lathe([[0,0],[.2,0],[.34,.18],[.38,.4],[.28,.62],[.14,.78],[.12,.9],[.18,1],[.13,1],[.09,.9],[0,.88]]),/* bình cổ cao */
      wide:lathe([[0,0],[.3,0],[.5,.2],[.55,.45],[.45,.75],[.3,.88],[.32,1],[.26,1],[.24,.9],[0,.88]]),/* chum dẹt miệng rộng */
      slim:lathe([[0,0],[.16,0],[.26,.2],[.24,.5],[.12,.8],[.08,.93],[.12,1],[.08,1],[.05,.9],[0,.88]]),/* bình thon thả (đen khói) */
      bowl:lathe([[0,0],[.25,0],[.32,.06],[.48,.36],[.5,.42],[.45,.42],[.3,.12],[0,.1]]),
      cup:lathe([[0,0],[.3,0],[.34,.6],[.38,1],[.33,1],[.29,.2],[0,.18]]),
      plate:lathe([[0,0],[.3,0],[.5,.08],[.5,.1],[.45,.1],[.28,.04],[0,.04]]),
      ear:new THREE.TorusGeometry(.1,.025,4,8,Math.PI).toNonIndexed()};
    // lối lát đá: vòng bán kính 9,5 m trước các gian, lối thẳng từ vòng ra cổng chào và tới đường đi phía đông
    {const seg=(x0,z0,x1,z1,w)=>{const l=Math.hypot(x1-x0,z1-z0),mx=(x0+x1)/2,mz=(z0+z1)/2,r=Math.atan2(x1-x0,z1-z0);S.b(COB,mx,H(mx,mz)+.035,mz,w,.04,l+.05,r);for(const sd of [-1,1]){const ex=mx+Math.cos(r)*sd*(w/2+.12),ez=mz-Math.sin(r)*sd*(w/2+.12);S.b(COBL,ex,H(ex,ez)+.05,ez,.22,.07,l+.05,r)}};
      const RR=11.5,n=44;for(let i=0;i<n;i++){const q0=-2.55+5.1*i/n,q1=-2.55+5.1*(i+1)/n;seg(SNOWMAN.x+Math.cos(q0+FA)*RR,SNOWMAN.z+Math.sin(q0+FA)*RR,SNOWMAN.x+Math.cos(q1+FA)*RR,SNOWMAN.z+Math.sin(q1+FA)*RR,2.4)}
      for(let i=0;i<6;i++){const d0=RR+i*1.05,d1=d0+1.05;seg(SNOWMAN.x+FD[0]*d0,SNOWMAN.z+FD[1]*d0,SNOWMAN.x+FD[0]*d1,SNOWMAN.z+FD[1]*d1,2.8)}
      {const c=Math.cos(FG2.a),sn=Math.sin(FG2.a);for(let i=0;i<9;i++){const d0=RR+i*1.05,d1=d0+1.05;seg(SNOWMAN.x+c*d0,SNOWMAN.z+sn*d0,SNOWMAN.x+c*d1,SNOWMAN.z+sn*d1,2.8)}}/* 04/12: lối đá từ vòng ra phía bắc */
      for(let i=0;i<6;i++){const d0=RR+i*1.05,d1=d0+1.05;seg(SNOWMAN.x+FGD[0]*d0,SNOWMAN.z+FGD[1]*d0,SNOWMAN.x+FGD[0]*d1,SNOWMAN.z+FGD[1]*d1,2.8)}/* 05/12: lối đá ngắn xuyên cổng chào mới */}
    // 6 gian hàng
    for(let k=0;k<AS.length;k++){const a=AS[k]+FA,x=SNOWMAN.x+Math.cos(a)*R,z=SNOWMAN.z+Math.sin(a)*R,y=H(x,z),ry=Math.atan2(SNOWMAN.x-x,SNOWMAN.z-z)/* 28/11 tối: mặt trước mọi gian quay về người tuyết lớn */,sp=SPON[k],name=sp?sp.name:(demo[k]||''),th=sp&&sp.th,PA=PALS[th]||PAL0;
      S.at(x,y,z,ry,BS);L.at(x,y,z,ry,BS);XS.at(x,y,z,ry,BS);XL.at(x,y,z,ry,BS);
      S.k=8;S.b('#a99a84',0,.08,0,3.8,.16,3.0);S.k=0;/* sàn (05/12: lớp bên trong, sáng ấm) */
      S.b(PA.wall,0,1.3,-1.25,3.3,2.4,.14);for(const sx of [-1,1])S.b(PA.wall,sx*1.6,1.3,0,.14,2.4,2.5);/* vách sau, hai vách hông */
      S.k=8;for(let i=0;i<6;i++)S.b(i%2?PA.plank:PA.wall,0,.3+i*.4,-1.17,3.2,.05,.02);/* đường ván ngang */
      if(PA.inner){S.b(PA.inner,0,1.35,-1.155,3.15,2.3,.02);for(const sx of [-1,1])S.b(PA.inner,sx*1.525,1.35,0,.02,2.3,2.4)}/* mặt trong kem */
      else{S.b(PA.wall,0,1.3,-1.177,3.2,2.4,.01);for(const sx of [-1,1])S.b(PA.wall,sx*1.527,1.3,0,.01,2.4,2.36)}S.k=0;/* 05/12: lớp lót mặt trong vách cùng màu vách, sáng ấm khi đêm; mặt ngoài vách giữ như cũ */
      for(const sx of [-1,1])S.b(PA.post,sx*1.62,1.3,1.25,.2,2.6,.2);/* cột trước */
      S.b(PA.wall,0,.55,1.1,3.1,.95,.3);for(let i=0;i<8;i++)S.b(PA.plank,-1.4+i*.4,.55,1.26,.03,.9,.02);S.b(TOP,0,1.06,1.15,3.3,.08,.5);/* quầy, ván dọc */
      S.b(WOODL,0,2.4,1.27,3.44,.3,.1);/* xà ngang trước */
      S.add(G.prism,PA.roof,MX(0,2.55,0,4.1,1.35,3.25));S.add(G.prism,PA.gable,MX(0,2.56,.02,3.5,1.18,3.3));if(PA.sg){S.b(GOLD,0,2.57,1.66,3.5,.04,.02);for(const sx of [-1,1])S.b(GOLD,sx*.88,3.2,1.66,2.05,.035,.02,0,0,sx*-.6)}/* mái gỗ, đầu hồi */
      S.add(G.prism,SNOW,MX(0,2.72,-.05,4.35,1.42,3.05));for(const sx of [-1,1])S.b(SNOW,sx*1.95,2.6,-.05,.5,.22,3.1,0,0,sx*-.55);/* tuyết dày trên mái, mép tuyết rủ */
      {const WY=PA.sg?(PA.big?3.62:3.56):3.12,WS=PA.sg?(PA.big?.56:.42):.62,wr=WS*.43;if(th==='pines'){S.add(G.cyl12,'#2f5a40',MX(0,WY,1.69,.17,.02,.17,Math.PI/2,0,0));S.add(G.cyl12,'#e8d9b0',MX(0,WY,1.685,.185,.02,.185,Math.PI/2,0,0));const tl=new THREE.TextureLoader().load('img/dong-hanh/vua/logo-pines-icon.webp');tl.colorSpace=THREE.SRGBColorSpace;const im=new THREE.Mesh(new THREE.PlaneGeometry(.2*BS,.244*BS),new THREE.MeshBasicMaterial({map:tl,transparent:true,depthWrite:false,fog:true}));im.position.set(x+Math.sin(ry)*1.72*BS,y+WY*BS,z+Math.cos(ry)*1.72*BS);im.rotation.y=ry;sc.add(im)}/* biểu tượng quả thông PINES trong vòng nguyệt quế */S.add(WREATH,PINE,MX(0,WY,1.68,WS,WS,.9));XS.b(PA.bow,-.12,WY-wr-.04,1.74,.22,.14,.05,0,0,.5);XS.b(PA.bow,.12,WY-wr-.04,1.74,.22,.14,.05,0,0,-.5);XS.b(PA.bow,0,WY-wr-.04,1.76,.08,.1,.06);XS.b(PA.bow,-.07,WY-wr-.18,1.74,.06,.22,.04,0,0,-.3);XS.b(PA.bow,.07,WY-wr-.18,1.74,.06,.22,.04,0,0,.3);for(let j=0;j<6;j++){const q=j/6*6.28+.3;XS.add(G.sph,j%2?RED:'#efe6d2',MX(Math.cos(q)*wr,WY+Math.sin(q)*wr,1.75,.045))}if(PA.bell)XS.add(G.cone12,GOLD,MX(0,WY-.02,1.74,.09,.16,.09))}/* vòng lá thông nơ đỏ */
      /* 28/11 tối: bỏ mái hiên sọc (dù sọc) ở cả 6 gian theo lời người dùng, để lộ trọn kệ hàng */
      if(PA.strip){for(const sd of [-1,1])L.b('#ffd58a',sd*1.025,3.235,1.69,2.44,.045,.035,0,0,-sd*.572);L.b('#ffd58a',0,2.23,1.22,3.0,.03,.03);L.b('#ffd58a',0,.99,1.42,3.1,.03,.035)}/* MsSlim: dải đèn vàng ấm liền mảnh viền mái, dưới xà và hắt dưới mặt quầy (sáng khi bật Giáng sinh) */
      else{stringLights(L,-2.05,2.58,1.66,0,3.9,1.66,14,0,.035);stringLights(L,0,3.9,1.66,2.05,2.58,1.66,14,0,.035);stringLights(L,-1.6,1.96,1.34,1.6,1.96,1.34,16,.06,.032);/* 28/11 tối: bóng đèn gian nhỏ lại, dày hơn chút cho đều *//* hạ dưới biển tên vì không còn mái hiên *//* đèn viền mái và xà */{const fz=1.29,x0=1.48,yt=.96,yb=.17;stringLights(L,-x0,yt,fz,x0,yt,fz,18,0,.03);stringLights(L,-x0,yb,fz,x0,yb,fz,18,0,.03);for(const sx of [-1,1])stringLights(L,sx*x0,yb,fz,sx*x0,yt,fz,6,0,.03)}/* đèn viền ô chữ nhật mặt quầy phía dưới (người dùng dặn 28/11) */}
      S.k=8;const nIn=sc.children.length;/* 05/12: hàng hoá, kệ bày trong gian vào lớp sáng ấm */
      if(!name)S.b(SNOW,0,1.12,1.15,3.2,.05,.45);
      else if(th==='candle'){/* Ann Candle: kệ ba tầng; tầng dưới nến hoa cúc, mẫu đơn, nến bánh kem, hộp quà thắt nơ đỏ, ba bảng nhỏ; tầng giữa nến bơ hoa sen trong bát sen pastel;
        tầng trên nến ly ngà có ngọn lửa, nến trái tim, hộp quà. Hoạ tiết hoa sen vàng trên mặt quầy. Ngọn lửa chỉ sáng ở bản Giáng sinh. */
        const CR='#f3ead8',flame=(lx,ly,lz,s)=>XL.add(G.cone12,'#ffcf6a',MX(lx,ly,lz,.025*(s||1),.08*(s||1),.025*(s||1)));
        for(const [ty,tz] of [[1.27,.6],[1.47,.12]]){S.b('#d9b98a',0,ty,tz,3.0,.05,.4);for(const sx of [-1.45,0,1.45])S.b('#b98a5c',sx,ty-.16,tz,.05,.32,.36)}/* kệ bậc */
        [['#f2c94c',-1.3],['#e79ab0',-.95],['#f6efe0',-.6]].forEach(([c,lx])=>{S.add(G.cyl12,'#7f9a7a',MX(lx,1.15,1.15,.13,.08,.13));for(let j=0;j<8;j++){const q=j/8*6.28;S.add(G.sph,c,MX(lx+Math.cos(q)*.09,1.24,1.15+Math.sin(q)*.09,.06,.035,.06))}S.add(G.sph,'#e8b84a',MX(lx,1.25,1.15,.04))});/* nến hoa cúc, mẫu đơn */
        S.add(G.cyl12,'#6f9ad0',MX(.15,1.2,1.14,.17,.18,.17));S.add(G.cyl12,'#f6efe0',MX(.15,1.3,1.14,.18,.04,.18));for(let j=0;j<7;j++){const q=j/7*6.28;S.add(G.sph,'#3f6fb8',MX(.15+Math.cos(q)*.1,1.35,1.14+Math.sin(q)*.1,.045))}flame(.15,1.42,1.14);/* nến bánh kem xanh */
        S.b('#f3e6d2',.6,1.18,1.12,.32,.14,.24,.2);for(const [dx,c] of [[-.08,'#e15b6a'],[.04,'#f2c94c'],[.1,'#7fb77e']])S.add(G.sph,c,MX(.6+dx,1.27,1.12,.04));/* nến bánh kem trái cây */
        S.b(CR,1.15,1.21,1.12,.36,.2,.26);S.b(RED,1.15,1.21,1.12,.06,.21,.27);S.b(RED,1.15,1.21,1.12,.37,.21,.06);XS.b(RED,1.08,1.34,1.12,.12,.07,.04,0,0,.5);XS.b(RED,1.22,1.34,1.12,.12,.07,.04,0,0,-.5);/* hộp quà handmade nơ đỏ */
        [['#bfe3d6',-1.1],['#d9c7e6',-.55],['#f3e6c4',0],['#f2c9d2',.55],['#bfe3d6',1.1]].forEach(([c,lx])=>{const lz=.6,ly=1.37;S.add(G.cyl12,c,MX(lx,ly,lz,.17,.14,.17));for(let j=0;j<6;j++){const q=j/6*6.28;S.add(G.cone12,c,MX(lx+Math.cos(q)*.14,ly+.08,lz+Math.sin(q)*.14,.06,.16,.06,Math.cos(q)*.5,0,-Math.sin(q)*.5))}S.add(G.cyl12,'#f2c24e',MX(lx,ly+.07,lz,.13,.02,.13));XS.add(G.sph,'#d9577f',MX(lx,ly+.1,lz,.05))});/* nến bơ hoa sen */
        for(let i=0;i<4;i++){const lx=-1.25+i*.4;S.add(G.cyl12,'#f6efe0',MX(lx,1.61,.12,.12,.22,.12));S.b(['#d9c7e6','#f2c9d2','#bfe3d6','#f3e6c4'][i],lx,1.59,.24,.1,.08,.005);flame(lx,1.77,.12)}/* nến ly tinh dầu */
        for(const [dx,dy] of [[0,0],[.14,0],[.07,.12],[-.07,.12],[.21,.12],[.07,.24]])S.add(G.sph,'#f2a7bd',MX(.5+dx,1.57+dy,.12,.075));/* nến trái tim */
        S.add(G.cyl12,'#f6efe0',MX(1.05,1.59,.12,.15,.18,.15));for(const [dx,dz,c] of [[-.05,0,'#9b7fc4'],[.05,.03,'#f2c9d2'],[0,-.05,'#7a5aa0']])S.add(G.ico,c,MX(1.05+dx,1.7,.12+dz,.04));/* nến đính đá */
        S.b(CR,1.4,1.61,.12,.24,.22,.2);S.b(RED,1.4,1.61,.12,.05,.23,.21);/* hộp quà nhỏ */
        const tag=(t,lx)=>{const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='#f6eedc';g.fillRect(0,0,256,96);g.strokeStyle='#c9a24e';g.lineWidth=4;g.strokeRect(6,6,244,84);g.fillStyle='#5a3a22';g.textAlign='center';g.font='600 26px Cambria,Noto Serif,Georgia,serif';const w=t.split('|');w.forEach((s2,i)=>g.fillText(s2,128,40+i*30));const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(.36,.135),new THREE.MeshBasicMaterial({map:tx,fog:true}));m.position.set(x+(Math.cos(ry)*lx+Math.sin(ry)*1.37)*BS,y+1.17*BS,z+(-Math.sin(ry)*lx+Math.cos(ry)*1.37)*BS);m.rotation.set(-.35,ry,0,'YXZ');m.scale.setScalar(BS);sc.add(m)/* theo cỡ gian 1,2 lần */};
        tag('Nến Hoa|Thủ Công',-.95);{const lx=-1.45,lz=.62;S.add(G.cyl12,'#efe6d6',MX(lx,1.36,lz,.07,.26,.07));for(let j=0;j<5;j++){const q=(j-2)*.25;S.b('#6a4a32',lx+Math.sin(q)*.07,1.66,lz,.01,.36,.01,0,0,-q);for(let k=0;k<3;k++)S.add(G.sph,'#f8f4ec',MX(lx+Math.sin(q)*(.07+k*.05),1.6+k*.08,lz,.03))}}/* bình cắm cành bông góc trái */tag('Nến Thơm|Thiên Nhiên',.15);tag('Nến Ép|Năng Lượng',.85);/* ba bảng nhỏ */
        {const ly=.6,lz=1.265;S.add(G.ico,GOLD,MX(0,ly+.04,lz,.08,.12,.02));for(const sx of [-1,1]){S.add(G.ico,GOLD,MX(sx*.1,ly,lz,.07,.1,.02,0,0,sx*.6));for(let j=0;j<4;j++){S.b(GOLD,sx*(.3+j*.22),ly-.04+Math.sin(j*1.3)*.05,lz,.22,.02,.01,0,0,sx*.2*Math.cos(j*1.3));S.add(G.ico,GOLD,MX(sx*(.32+j*.22),ly+.04+Math.sin(j*1.3)*.05,lz,.04,.025,.01,0,0,sx*.8))}}}/* hoạ tiết hoa sen vàng trên mặt quầy */}
      else if(th==='pottery'){/* Halan Cham Pottery (28/11, theo tranh mẫu người dùng gửi): gốm là nhân vật chính. Mặt quầy: chum, bình lớn khắc hoạ tiết sóng nước, lá, răng cưa,
        một bình thon thả đen khói như sản phẩm thật của Halan; khăn dệt hoa văn Chăm rủ xuống. Kệ bậc phía sau: tượng dê nhỏ, bình, ly, chồng đĩa, bát, hũ.
        Trang trí Giáng sinh vừa phải và chỉ hiện ở bản Giáng sinh: hai hộp quà nhỏ, nhành thông quả đỏ. */
        const TC='#cf7442',TL='#e0965c',TD='#a95a33',MD='#5a2e1a',MC='#f0d9b0',BK='#2f2925',WD='#6e4a30';
        const pot=(k,c,lx,ly,lz,s,sy)=>S.add(POT[k],c,MX(lx,ly,lz,s,s*(sy||1),s));
        const ring=(c,lx,ly,lz,r)=>S.add(G.cyl12,c,MX(lx,ly,lz,r,.014,r));
        const zig=(c,lx,ly,lz,r,n,hh)=>{for(let i=0;i<n;i++){const a=-1.25+2.5*(i+.5)/n;S.b(c,lx+Math.sin(a)*r,ly,lz+Math.cos(a)*r,.012,hh||.07,.012,a,0,i%2?.65:-.65)}};/* răng cưa khắc trên mặt trước */
        const wave=(c,lx,ly,lz,r,n)=>{for(let i=0;i<n;i++){const a=-1.25+2.5*(i+.5)/n;S.b(c,lx+Math.sin(a)*r,ly+Math.sin(i*1.6)*.012,lz+Math.cos(a)*r,2.5/n*r*1.05,.012,.012,a,0,Math.cos(i*1.6)*.35)}};/* sóng nước */
        {const ty=1.2,tz=.58;S.b('#8a5a3a',0,ty,tz,3.0,.05,.36);S.b(WD,0,ty-.035,tz+.17,3.0,.04,.03);for(const sx of [-1.45,0,1.45])S.b(WD,sx,(ty+.16)/2,tz,.05,ty-.16,.05)}/* kệ bậc thấp sau quầy (mái hiên che phần cao) */
        {const y0=1.1,z0=1.0;/* hàng sau mặt quầy: chum, bình lớn */
          pot('jar',TC,-1.08,y0,z0,.46);ring(MD,-1.08,y0+.1,z0,.165);wave(MD,-1.08,y0+.19,z0,.225,10);wave(MD,-1.08,y0+.24,z0,.23,10);ring(MD,-1.08,y0+.36,z0,.17);/* chum sóng nước */
          pot('vase',TL,-.5,y0,z0,.46);S.b(MD,-.5,y0+.18,z0+.175,.014,.19,.01);for(let j=0;j<3;j++)for(const sd of [-1,1])S.b(MD,-.5+sd*.045,y0+.12+j*.053,z0+.171,.07,.012,.01,0,0,sd*.6);/* bình lá */
          pot('slim',BK,-.02,y0,z0-.04,.5);ring('#4a423b',-.02,y0+.1,z0-.04,.125);/* bình thon thả đen khói */
          pot('vase',TC,.48,y0,z0,.5,1.04);for(const sd of [-1,1])S.add(POT.ear,TD,MX(.48+sd*.115,y0+.355,z0,1,1,1,0,0,sd*-1.57));ring(MD,.48,y0+.26,z0,.145);zig(MD,.48,y0+.16,z0,.185,12,.06);/* bình hai quai răng cưa */
          pot('wide',TD,1.1,y0,z0,.42);zig(MC,1.1,y0+.19,z0,.225,12,.08);ring(MC,1.1,y0+.25,z0,.215);ring(MC,1.1,y0+.13,z0,.215)/* chum dẹt hoạ tiết răng cưa kem */}
        {const y0=1.1,z0=1.3;/* hàng trước mặt quầy: món nhỏ */
          {const lx=-1.36;S.add(G.sph,TC,MX(lx,y0+.1,z0,.1,.075,.065));S.add(G.sph,TC,MX(lx+.1,y0+.15,z0,.045));for(const sd of [-1,1])S.add(POT.ear,TD,MX(lx+.1,y0+.17,z0+sd*.035,.4,.4,.4,0,Math.PI/2,0));for(const dx of [-.06,.06])S.b(TC,lx+dx,y0+.03,z0,.025,.06,.05)}/* tượng dê gốm nhỏ */
          pot('cup',TL,-.8,y0,z0,.13);zig(MD,-.8,y0+.07,z0,.048,6,.03);
          for(let j=0;j<3;j++)pot('plate',j%2?TL:TC,-.22,y0+j*.035,z0,.36);pot('bowl',TD,-.22,y0+.105,z0,.18);/* chồng đĩa, bát */
          pot('jar',TL,.22,y0,z0,.2);zig(MD,.22,y0+.08,z0,.1,8,.04);
          pot('cup',TC,.78,y0,z0,.13);pot('bowl',TC,1.3,y0,z0,.22)}
        {const y0=1.225,z0=.58;pot('vase',TL,-.78,y0,z0,.3);ring(MD,-.78,y0+.1,z0,.085);pot('jar',TD,.22,y0,z0,.24);zig(MD,.22,y0+.1,z0,.12,8,.04);pot('cup',TC,.8,y0,z0,.16);pot('jar',TC,-1.4,y0,z0,.22)}/* kệ thấp phía sau */
        for(let i=0;i<4;i++)L.b('#ffd58a',-1.2+i*.8,1.54,-1.0,.56,.02,.02);/* đèn hắt dưới bốn kệ nhỏ */
        {const lx=-1.42,lz=.86;pot('vase','#efe3cc',lx,1.225,lz,.3);for(let j=0;j<5;j++){const q=(j-2)*.22;S.b('#6a3a22',lx+Math.sin(q)*.08,1.62,lz,.012,.42,.012,0,0,-q);for(let k=0;k<6;k++)S.add(G.sph,'#c8302a',MX(lx+Math.sin(q)*(.06+k*.035)+(k%2?.02:-.02),1.5+k*.06,lz,.022))}}/* bình cắm cành quả đỏ góc trái */
        for(let i=0;i<4;i++){const bx=-1.2+i*.8,y0=1.65,z0=-1.1;pot(['jar','vase','wide','slim'][i],[TC,TL,TD,BK][i],bx-.15,y0,z0,.26);pot(i%2?'bowl':'cup',i%2?TC:TL,bx+.1,y0,z0,.18);pot('jar',[TD,TC,TL,TC][i],bx+.24,y0,z0,.14)}/* kệ sau: thêm gốm nhỏ, giờ đã lộ ra khi bỏ mái hiên */
        gift(XS,1.32,1.225,.58,.17,RED,.2);gift(XS,1.12,1.225,.62,.11,RED,-.3);/* hai hộp quà nhỏ */
        for(const [lx,ly,lz] of [[-1.52,1.1,1.0],[1.52,1.1,1.05]]){XS.add(G.ico,PINE,MX(lx,ly+.06,lz,.14,.07,.11,0,lx>0?.5:-.5,0));for(let j=0;j<3;j++)XS.add(G.sph,RED,MX(lx+(j-1)*.035,ly+.1,lz+.05,.026))}/* nhành thông quả đỏ */
        {const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d');g.fillStyle='#efe2c8';g.fillRect(0,0,256,384);/* khăn dệt thổ cẩm Chăm */
          for(const by of [40,190]){g.fillStyle='#a8302c';g.fillRect(0,by,256,10);g.fillRect(0,by+70,256,10);for(let i=0;i<8;i++){const cx=16+i*32,cy=by+45;g.fillStyle='#a8302c';g.beginPath();g.moveTo(cx,cy-18);g.lineTo(cx+14,cy);g.lineTo(cx,cy+18);g.lineTo(cx-14,cy);g.closePath();g.fill();g.fillStyle='#efe2c8';g.fillRect(cx-3,cy-3,6,6)}g.fillStyle='#4e2a18';g.fillRect(0,by+16,256,3);g.fillRect(0,by+72,256,3)}
          g.fillStyle='#b98a5c';for(let i=0;i<32;i++)g.fillRect(4+i*8,348,3,36);g.fillStyle='#efe2c8';g.fillRect(0,330,256,18);g.fillStyle='#4e2a18';g.fillRect(0,340,256,3);
          const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const mt=new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide}),wp=(lx,ly,lz)=>[x+(Math.cos(ry)*lx+Math.sin(ry)*lz)*BS,y+ly*BS,z+(-Math.sin(ry)*lx+Math.cos(ry)*lz)*BS];
          const f=new THREE.Mesh(new THREE.PlaneGeometry(.78,.62),mt);f.position.set(...wp(-.3,.8,1.412));f.rotation.y=ry;f.scale.setScalar(BS);sc.add(f);
          const t=new THREE.Mesh(new THREE.PlaneGeometry(.78,.44),mt);t.position.set(...wp(-.3,1.104,1.18));t.rotation.set(-Math.PI/2,ry,0,'YXZ');t.scale.setScalar(BS);sc.add(t)}/* khăn rủ từ mặt quầy xuống */}
      else if(th==='pines'){/* PINES (28/11, theo tranh mẫu người dùng gửi): kệ bậc có 9 chiếc lá nhiều màu trên đế gỗ (9 trụ cột hạnh phúc, chạm từng lá để khám phá);
        mặt quầy: sách đứng, chồng sách, quả cầu ánh sáng AI có cây phát sáng bên trong, bảng thông tin lá 9 cánh, khăn xanh rừng thêu lá vàng rủ xuống. Lá sáng nhẹ khi bật Giáng sinh. */
        const FG='#2f5a40',CG='#e8cf96',CR='#f1e8d2',WD='#6e4a30',wp=(lx,ly,lz)=>[x+(Math.cos(ry)*lx+Math.sin(ry)*lz)*BS,y+ly*BS,z+(-Math.sin(ry)*lx+Math.cos(ry)*lz)*BS];
        {const ty=1.2,tz=.6;S.b('#8a5a3a',0,ty,tz,3.0,.05,.36);S.b(WD,0,ty-.035,tz+.17,3.0,.04,.03);for(const sx of [-1.45,0,1.45])S.b(WD,sx,(ty+.16)/2,tz,.05,ty-.16,.05)}/* kệ bậc gỗ thấp sau quầy (mái hiên che phần cao) */
        const lv=[];PINES9.forEach((pl,i)=>{const lx=-1.28+i*.32,ly=1.225,lz=.6,tl=(i%2?.12:-.12);S.add(G.cyl12,'#9a6a44',MX(lx,ly+.025,lz,.075,.05,.075));S.add(G.sph,pl[1],MX(lx,ly+.17,lz,.075,.12,.02,0,0,tl));S.b('#ffffff',lx,ly+.17,lz+.027,.008,.18,.004,0,0,tl);XL.add(G.sph,pl[1],MX(lx,ly+.17,lz+.012,.077,.122,.012,0,0,tl));lv.push(wp(lx,ly+.17,lz))});/* 9 chiếc lá */
        for(const sd of [-1,1]){XS.add(G.ico,PINE,MX(sd*1.5,1.16,1.0,.12,.08,.1));for(let j=0;j<3;j++)XS.add(G.sph,RED,MX(sd*1.5+(j-1)*.035,1.21,1.06,.026))}/* nhành thông quả đỏ */
        {const y0=1.1,z0=1.1;
          for(const [lx,c] of [[-1.25,FG],[1.2,FG]]){S.b(CR,lx,y0+.09,z0+.06,.3,.18,.24);S.b(c,lx,y0+.09,z0+.06,.06,.185,.245);S.b(c,lx,y0+.09,z0+.06,.305,.185,.06);S.b(c,lx-.05,y0+.2,z0+.06,.1,.05,.04,0,0,.5);S.b(c,lx+.05,y0+.2,z0+.06,.1,.05,.04,0,0,-.5)}/* hai hộp quà kem nơ xanh *//* sách đứng */
          for(let j=0;j<3;j++)S.b(j%2?CR:FG,-.8,y0+.025+j*.045,z0+.08,.3,.045,.22,j*.08);/* chồng sách */
          S.add(G.cyl12,'#9a6a44',MX(0,y0+.03,z0+.06,.13,.06,.13));S.add(G.cyl12,CG,MX(0,y0+.062,z0+.06,.135,.01,.135));/* đế quả cầu */
          const oy=y0+.19;S.b(CG,0,oy-.05,z0+.06,.012,.1,.012);for(const [a,l] of [[-.7,.07],[.7,.07],[-.35,.085],[.35,.085],[0,.05]]){S.b(CG,Math.sin(a)*l/2,oy+.01+Math.cos(a)*l/2,z0+.06,.008,l,.008,0,0,-a);XL.add(G.sph,'#fff2cc',MX(Math.sin(a)*l,oy+.01+Math.cos(a)*l,z0+.06,.014))}XL.add(G.sph,'#fff6e0',MX(0,oy,z0+.06,.05));/* cây ánh sáng trong quả cầu */
          const gl=new THREE.Mesh(new THREE.SphereGeometry(.13,20,14),new THREE.MeshLambertMaterial({color:'#d8ece6',transparent:true,opacity:.28,depthWrite:false}));gl.position.set(...wp(0,oy,z0+.06));gl.scale.setScalar(BS);sc.add(gl);/* quả cầu kính */
          {const c=document.createElement('canvas');c.width=256;c.height=300;const g=c.getContext('2d');g.fillStyle='#f4ecd8';g.fillRect(0,0,256,300);g.strokeStyle='#b8935a';g.lineWidth=8;g.strokeRect(6,6,244,288);
            for(let j=0;j<9;j++){const q=-2.3+4.6*j/8;g.save();g.translate(128+Math.sin(q)*36,130-Math.cos(q)*36);g.rotate(q);g.fillStyle=j%2?'#c9a24e':FG;g.beginPath();g.ellipse(0,0,10,26,0,0,7);g.fill();g.restore()}
            g.fillStyle=FG;g.font='600 26px Cambria,Noto Serif,Georgia,serif';g.textAlign='center';g.fillText('9 trụ cột',128,222);g.font='500 19px system-ui,sans-serif';g.fillText('khám phá bản thân',128,252);
            const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(.24,.28),new THREE.MeshLambertMaterial({map:tx}));m.position.set(...wp(.6,y0+.12,z0+.12));m.rotation.set(-.55,ry,0,'YXZ');m.scale.setScalar(BS);sc.add(m);S.b(WD,.6,y0+.12,z0+.105,.27,.31,.02,0,-.55,0)}/* bảng thông tin */
          }/* sách đứng bên phải */
        {const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d');g.fillStyle=FG;g.fillRect(0,0,256,384);g.strokeStyle=CG;g.lineWidth=4;g.strokeRect(12,12,232,318);/* khăn xanh rừng thêu lá vàng */
          for(let j=0;j<9;j++){const q=-2.3+4.6*j/8;g.save();g.translate(128+Math.sin(q)*30,180-Math.cos(q)*30);g.rotate(q);g.fillStyle=CG;g.beginPath();g.ellipse(0,0,8,20,0,0,7);g.fill();g.restore()}
          g.fillStyle=CR;for(let i=0;i<32;i++)g.fillRect(4+i*8,340,3,44);
          const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const mt=new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide});
          const f=new THREE.Mesh(new THREE.PlaneGeometry(.72,.62),mt);f.position.set(...wp(0,.8,1.412));f.rotation.y=ry;f.scale.setScalar(BS);sc.add(f);
          const t=new THREE.Mesh(new THREE.PlaneGeometry(.72,.44),new THREE.MeshLambertMaterial({color:FG}));t.position.set(...wp(0,1.103,1.18));t.rotation.set(-Math.PI/2,ry,0,'YXZ');t.scale.setScalar(BS);sc.add(t)}
        for(let i=0;i<4;i++){const bx=-1.2+i*.8;for(let j=0;j<6;j++)S.b([FG,CR,'#3f6a50',CG,FG,CR][(i+j)%6],bx-.22+j*.065,1.76+(j%3)*.01,-1.1,.055,.22+(j%3)*.02,.18,0,0,j===5?-.25:0)}/* kệ sau: sách xanh rừng, kem, vàng */
        for(let i=0;i<4;i++)L.b('#ffd58a',-1.2+i*.8,1.54,-1.0,.56,.02,.02);L.b('#ffd58a',0,1.17,.79,2.9,.02,.02);/* đèn hắt dưới kệ */
        for(const sd of [-1,1]){const cx=sd*.85,cy=.62,cz=1.27;S.b(CG,cx,cy,cz,.6,.018,.01,0,0,sd*.12);for(let j=0;j<5;j++){const t=(j-2)/2.5,px=cx+t*.27;for(const k of [-1,1])S.add(G.sph,CG,MX(px+.025*sd,cy+k*.035+t*sd*.032,cz,.035,.016,.008,0,0,k*.7))}}/* hai nhành lá vàng trên thân quầy */
        PINESLV.push(...lv)}
      else if(th==='ocdao'){/* Ốc đảo cảm xúc (29/11): kệ thấp sau quầy bày 5 xấp thẻ, mỗi xấp dựng một lá mẫu của một phần (chạm xấp nào thì rút lá phần đó).
        Mặt quầy: hộp bộ thẻ mở nắp, quạt thẻ úp, chén trà; khăn vân màu nước rủ trước quầy; kệ sau bày hộp thẻ năm màu. */
        const BL='#4f6c86',CR='#f1ead9',GD='#c9a868',WD='#8a6a4a',wp=(lx,ly,lz)=>[x+(Math.cos(ry)*lx+Math.sin(ry)*lz)*BS,y+ly*BS,z+(-Math.sin(ry)*lx+Math.cos(ry)*lz)*BS];
        const card=(i)=>{const C=OCDAO5[i],c=document.createElement('canvas');c.width=256;c.height=360;const g=c.getContext('2d'),wm=C[8];g.fillStyle=C[6];g.fillRect(0,0,256,360);
          if(wm===0)ocWash(g,0,0,256,160,11+i);else if(wm===1)ocWash(g,0,200,256,160,11+i);else{ocWash(g,0,0,256,360,11+i);g.fillStyle=C[6]+'e6';g.fillRect(20,26,216,210);g.fillStyle=GD;g.fillRect(0,46,256,4)}
          const ty=wm===0?205:wm===1?70:92;g.fillStyle=C[7];g.textAlign='center';g.textBaseline='middle';const T=C[3].toUpperCase(),ws=T.split(' ');let L=[T];if(T.length>13){const h=Math.ceil(ws.length/2);L=[ws.slice(0,h).join(' '),ws.slice(h).join(' ')]}
          g.font='500 25px Cambria,Noto Serif,Georgia,serif';L.forEach((t,k)=>g.fillText(t,128,ty+k*28,228));const ey=ty+L.length*28-6;g.font='500 12px system-ui,sans-serif';g.globalAlpha=.85;g.fillText(C[4].toUpperCase(),128,ey);g.globalAlpha=1;
          g.font='400 12.5px system-ui,sans-serif';const words=C[5].split(' ');let ln='',ly2=ey+26;for(const w2 of words){const t2=ln?ln+' '+w2:w2;if(g.measureText(t2).width>190){g.fillText(ln,128,ly2);ly2+=17;ln=w2}else ln=t2}if(ln)g.fillText(ln,128,ly2);
          g.strokeStyle=C[7];g.globalAlpha=.6;g.lineWidth=1;g.font='500 9px system-ui,sans-serif';const tw2=g.measureText(C[0].toUpperCase()).width+18,tg=ly2+24;g.strokeRect(128-tw2/2,tg-9,tw2,18);g.globalAlpha=1;g.fillText(C[0].toUpperCase(),128,tg);
          const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return tx};
        {const ty=1.2,tz=.62;S.b('#b08a64',0,ty,tz,3.0,.05,.36);S.b(WD,0,ty-.035,tz+.17,3.0,.04,.03);for(const sx of [-1.45,0,1.45])S.b(WD,sx,(ty+.16)/2,tz,.05,ty-.16,.05)}/* kệ bậc gỗ thấp sau quầy */
        const lv=[];OCDAO5.forEach((C,i)=>{const lx=-1.2+i*.6,ly=1.225,lz=.6;
          for(let j=0;j<4;j++)S.b(j%2?CR:C[6],lx,ly+.012+j*.012,lz+.06,.3,.012,.2,j*.03-.04);/* xấp thẻ */
          S.b(WD,lx,ly+.06,lz-.08,.4,.035,.06);S.b(WD,lx,ly+.3,lz-.13,.04,.5,.03,-.18,0,0);/* giá gỗ dựng thẻ */
          const m=new THREE.Mesh(new THREE.PlaneGeometry(.44,.62),new THREE.MeshLambertMaterial({map:card(i)}));m.position.set(...wp(lx,ly+.38,lz-.07));m.rotation.set(-.18,ry,0,'YXZ');m.scale.setScalar(BS);sc.add(m);/* lá thẻ mẫu */
          L.b('#ffe9b8',lx,ly+.72,lz,.34,.012,.012);lv.push(wp(lx,ly+.34,lz))});/* đèn nhỏ hắt trên mỗi lá */
        {const y0=1.1,z0=1.12;
          S.b(CR,0,y0+.05,z0,.42,.1,.3);S.b(BL,0,y0+.05,z0+.151,.42,.1,.004);S.b(GD,0,y0+.05,z0+.153,.42,.012,.004);S.b(CR,0,y0+.16,z0-.17,.42,.3,.03,-.35,0,0);/* hộp bộ thẻ mở nắp */
          for(let j=0;j<5;j++)S.b(OCDAO5[j][6],-.04+j*.02,y0+.11+j*.004,z0-.02,.05,.012,.2,0,(j-2)*.08);/* thẻ trong hộp */
          for(let j=0;j<5;j++)S.b(j%2?BL:'#a9bccb',-.9+j*.06,y0+.006+j*.003,z0+.04,.22,.01,.3,0,(j-2)*.28);/* quạt thẻ úp */
          S.add(G.cyl12,'#f4f1ea',MX(.9,y0+.012,z0+.02,.16,.02,.16));S.add(G.cyl12,'#f4f1ea',MX(.9,y0+.06,z0+.02,.09,.08,.09));S.add(G.cyl12,'#b98a4e',MX(.9,y0+.095,z0+.02,.08,.01,.08));/* chén trà */
          for(const sd of [-1,1]){XS.add(G.ico,PINE,MX(sd*1.42,y0+.05,z0+.02,.12,.08,.1));for(let j=0;j<3;j++)XS.add(G.sph,RED,MX(sd*1.42+(j-1)*.035,y0+.1,z0+.08,.026))}}/* nhành thông quả đỏ */
        {const c=document.createElement('canvas');c.width=256;c.height=384;const g=c.getContext('2d');ocWash(g,0,0,256,384,5);g.strokeStyle=GD;g.lineWidth=4;g.strokeRect(12,12,232,318);/* khăn vân màu nước viền vàng */
          g.fillStyle='#f6f1e6dd';g.fillRect(34,130,188,96);g.fillStyle=BL;g.textAlign='center';g.font='500 26px Cambria,Noto Serif,Georgia,serif';g.fillText('Ốc đảo',128,168);g.fillText('cảm xúc',128,200);
          g.fillStyle=CR;for(let i=0;i<32;i++)g.fillRect(4+i*8,340,3,44);
          const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const mt=new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide});
          const f=new THREE.Mesh(new THREE.PlaneGeometry(.72,.62),mt);f.position.set(...wp(0,.8,1.412));f.rotation.y=ry;f.scale.setScalar(BS);sc.add(f)}
        for(let i=0;i<4;i++){const bx=-1.2+i*.8;for(let j=0;j<5;j++)S.b(OCDAO5[(i+j)%5][6],bx-.2+j*.1,1.78,-1.1,.08,.26,.18)}/* kệ sau: hộp thẻ năm màu */
        for(let i=0;i<4;i++)L.b('#ffd58a',-1.2+i*.8,1.54,-1.0,.56,.02,.02);L.b('#ffd58a',0,1.17,.79,2.9,.02,.02);/* đèn hắt dưới kệ */
        OCLV.push(...lv)}
      else if(th==='rice'){/* MsSlim (28/11 tối, theo mẫu mới người dùng gửi): mặt trong kem; kệ gỗ sau bày 4 hộp sản phẩm trắng tím; trên quầy: bình hoa oải hương,
        nồi cơm trắng nắp tím trên đế gỗ, hai hộp quà trắng nơ tím, hai hộp sản phẩm lớn, một hũ nhỏ nắp gỗ */
        const PL='#7d55a8',LV='#9b7cc8',WH='#f7f3ec',CR='#f3ead8',WO='#c9935a';
        S.b(CR,0,1.35,-1.155,3.15,2.3,.02);for(const sx of [-1,1])S.b(CR,sx*1.525,1.35,0,.02,2.3,2.4);/* mặt trong kem */
        S.b(WO,0,1.6,-1.06,3.0,.05,.2);for(let i=0;i<4;i++){const lx=-1.15+i*.77;S.b(WH,lx,1.76,-1.06,.2,.27,.13);S.b(PL,lx,1.66,-1.0,.2,.08,.005);S.b(PL,lx,1.82,-.995,.1,.02,.004)}/* kệ gỗ, 4 hộp sản phẩm */
        {const lx=-1.3,lz=1.08;S.add(G.cyl12,WH,MX(lx,1.24,lz,.075,.28,.075));S.add(G.cyl12,WH,MX(lx,1.39,lz,.045,.04,.045));for(let j=0;j<7;j++){const q=(j-3)*.13;S.b('#6f8f5f',lx+Math.sin(q)*.06,1.53,lz,.01,.26,.01,0,0,-q);for(let k=0;k<4;k++)S.add(G.sph,j%2?LV:'#8a68c0',MX(lx+Math.sin(q)*(.1+k*.03),1.58+k*.04,lz,.018,.026,.018))}}/* bình hoa oải hương */
        {const lx=-.78,lz=1.12;S.add(G.cyl12,'#b98a5c',MX(lx,1.12,lz,.32,.04,.32));S.add(G.cyl12,WH,MX(lx,1.21,lz,.26,.15,.26));S.add(G.sph,LV,MX(lx,1.29,lz,.24,.12,.24));S.b(PL,lx,1.21,lz+.262,.07,.05,.005)}/* nồi cơm trắng nắp tím */
        for(const lx of [-.15,.32]){S.b(WH,lx,1.18,1.14,.36,.16,.26);S.b(LV,lx,1.18,1.14,.05,.165,.265);S.b(LV,lx,1.18,1.14,.365,.165,.05);S.b(LV,lx-.06,1.28,1.14,.11,.06,.04,0,0,.5);S.b(LV,lx+.06,1.28,1.14,.11,.06,.04,0,0,-.5)}/* hai hộp quà trắng nơ tím */
        for(const lx of [.78,1.08]){S.b(WO,lx,1.115,1.06,.3,.03,.24);S.b(WH,lx,1.42,1.06,.26,.58,.2);S.b(PL,lx,1.23,1.061,.26,.22,.2);S.add(G.sph,PL,MX(lx,1.42,1.162,.06,.04,.015));S.b(PL,lx,1.62,1.161,.12,.03,.005)}/* hai hộp sản phẩm lớn */
        S.add(G.cyl12,WH,MX(1.36,1.19,1.18,.08,.15,.08));S.add(G.cyl12,'#c9935a',MX(1.36,1.28,1.18,.085,.04,.085));/* hũ nhỏ nắp gỗ */}
      else{const v=k%3,C=[[RED,CRM,'#5b7da8'],['#c9a24e',RED,PINE],[CRM,'#8a5a3a',RED]][v];for(let i=0;i<5;i++)XS.b(C[i%3],-1.2+i*.6,1.24+(i%2)*.04,1.12,.42,.28+(i%2)*.08,.32,(i-2)*.1);
        S.add(G.sph,'#cfe3ef',MX(-.85,1.42,.6,.18));S.add(G.cyl12,GOLD,MX(-.85,1.27,.6,.13,.08,.13));S.add(G.cone12,PINE,MX(.95,1.5,.55,.2,.6,.2));XL.add(G.sphLo,'#ffe3a8',MX(.95,1.84,.55,.05))}/* hàng bày: hộp, quả cầu tuyết, cây thông nhỏ */
      if(/^g0\d$/.test(th||'')){const C=PA.a1;/* 08/12: bốn gian mẫu, đồ trên quầy theo trò chơi (theo ảnh người dùng gửi) */
        S.b(CRM,-1.25,1.36,1.0,.34,.46,.03,-.25);S.b(C,-1.25,1.36,.985,.28,.38,.01,-.25);S.b('#8a5a3a',-1.25,1.22,.92,.03,.34,.03,.3);/* giá vẽ nhỏ có biểu tượng trò chơi */
        if(th==='g06'){S.b('#e9dcc2',.15,1.12,1.16,1.5,.03,.48);for(let r=0;r<3;r++)for(let c=0;c<5;c++)if((r*5+c)%7)S.b(['#5d8aa8','#7fa36a','#cfe0ea','#3f6f52','#9fbcd0'][(r+c)%5],-.4+c*.27,1.142,1.0+r*.155,.25,.01,.14)}/* bàn ghép hình dở dang */
        else if(th==='g07'){for(const ox of [-.5,.15,.8]){S.add(G.cyl12,CRM,MX(ox,1.13,1.12,.16,.04,.16));XL.add(G.sphLo,'#ffe3a8',MX(ox,1.3,1.12,.15))}}/* ba quả cầu sáng giấu vật phẩm */
        else if(th==='g08'){S.b('#efe4d0',.2,1.115,1.15,1.6,.02,.5);for(let r=0;r<2;r++)for(let c=0;c<4;c++)S.b(C,-.36+c*.37,1.135,1.04+r*.22,.3,.02,.18)}/* bàn tám thẻ úp */
        else if(th==='g09'){for(const [ox,hh] of [[-.6,.16],[.15,.26],[.9,.16]]){S.add(G.cyl12,'#e0b45c',MX(ox,1.1+hh/2,1.08,.17,hh,.17));S.b('#d6b878',ox,1.1+hh+.16,1.08,.035,.32,.035);S.add(G.cyl12,CRM,MX(ox,1.1+hh+.36,1.08,.13,.13,.03,Math.PI/2,0,0))}
          for(const ox of [-.95,-.25])for(const [dy,c2] of [[0,C],[.016,CRM]])S.add(G.cyl12,c2,MX(ox,1.112+dy,1.32,.17-dy*4,.012,.17-dy*4))}}/* ba cột mục tiêu, hai chiếc vòng trên quầy */
      for(let i=0;i<4;i++)S.b(i%2?'#8a5a3a':'#a8784e',-1.2+i*.8,1.6,-1.1,.6,.1,.3);/* kệ sau */
      S.k=0;for(const o of sc.children.slice(nIn))inMat(o.material);
      if(th==='candle')for(const sx of [-1,1]){const bx=sx*2.05,bz=1.7;S.add(G.cyl12,'#8a5a3a',MX(bx,.28,bz,.3,.56,.3));for(const hy of [.12,.44])S.add(G.cyl12,GOLD,MX(bx,hy,bz,.31,.03,.31));XS.add(G.ico,PINE,MX(bx,.64,bz,.32,.16,.32));for(let j=0;j<7;j++){const q=j/7*6.28;XS.add(G.ico,RED,MX(bx+Math.cos(q)*.18,.76,bz+Math.sin(q)*.18,.13,.05,.13,0,q,0))}XS.add(G.sph,GOLD,MX(bx,.8,bz,.05))}/* chậu thùng gỗ hoa trạng nguyên */
      else if(th==='pottery'||th==='pines'||th==='ocdao')for(const sx of [-1,1]){const bx=sx*2.05,bz=1.7;S.add(G.cyl12,'#8a5a3a',MX(bx,.28,bz,.3,.56,.3));for(const hy of [.12,.44])S.add(G.cyl12,'#4a3020',MX(bx,hy,bz,.31,.035,.31));for(let j=0;j<8;j++)S.b('#6e4a30',bx+Math.sin(j/8*6.28)*.305,.28,bz+Math.cos(j/8*6.28)*.305,.02,.5,.02,j/8*6.28);XS.add(G.ico,PINE,MX(bx,.64,bz,.32,.16,.32));for(let j=0;j<7;j++){const q=j/7*6.28;XS.add(G.ico,RED,MX(bx+Math.cos(q)*.18,.76,bz+Math.sin(q)*.18,.13,.05,.13,0,q,0))}XS.add(G.sph,GOLD,MX(bx,.8,bz,.05))}/* chậu thùng gỗ hoa trạng nguyên */
      else if(th==='rice')for(const sx of [-1,1]){const bx=sx*2.05,bz=1.7;S.add(G.cyl12,'#a8784e',MX(bx,.28,bz,.3,.56,.3));S.add(G.cyl12,'#9b7cc8',MX(bx,.5,bz,.31,.06,.31));S.add(G.cyl12,'#4a3122',MX(bx,.12,bz,.31,.03,.31));for(let j=0;j<6;j++){const q=j/6*6.28;S.add(G.ico,'#4f7a4a',MX(bx+Math.cos(q)*.22,.6,bz+Math.sin(q)*.22,.13,.05,.08,0,-q,0))}for(const [dx,dz,dy,c] of [[0,0,.78,'#a98ad6'],[.15,.08,.7,'#b9a0e0'],[-.15,.06,.7,'#9b7cc8'],[.05,-.15,.72,'#b39ad8'],[-.08,.16,.72,'#a98ad6']])for(let k=0;k<5;k++)S.add(G.sph,c,MX(bx+dx+Math.cos(k*1.26)*.05,dy+(k%2)*.02,bz+dz+Math.sin(k*1.26)*.05,.06))}/* MsSlim: hai thùng gỗ đai tím trồng cẩm tú cầu tím */
      else if(PA.fl)for(const sx of [-1,1]){const bx=sx*2.05,bz=1.7;S.add(G.cyl12,'#8a5a3a',MX(bx,.28,bz,.3,.56,.3));for(const hy of [.12,.44])S.add(G.cyl12,'#4a3020',MX(bx,hy,bz,.31,.035,.31));XS.add(G.ico,PINE,MX(bx,.62,bz,.3,.14,.3));
        if(PA.fl==='red'){for(let j=0;j<7;j++){const q=j/7*6.28;XS.add(G.ico,RED,MX(bx+Math.cos(q)*.18,.76,bz+Math.sin(q)*.18,.13,.05,.13,0,q,0))}XS.add(G.sph,GOLD,MX(bx,.8,bz,.05))}
        else for(const [dx,dz,dy] of [[0,0,.8],[.15,.08,.72],[-.15,.06,.72],[.05,-.15,.74],[-.08,.16,.74]])for(let k=0;k<5;k++)S.add(G.sph,PA.fl,MX(bx+dx+Math.cos(k*1.26)*.05,dy+(k%2)*.02,bz+dz+Math.sin(k*1.26)*.05,.06))}/* 08/12: gian mẫu, thùng gỗ trồng cẩm tú cầu (đỏ: trạng nguyên) */
      else{poins(-2.0,0,1.7);poins(2.0,0,1.7)}
      S.reset();L.reset();XS.reset();XL.reset();blockBox(x,z,ry,1.95*BS,1.5*BS);
      const m=th==='ocdao'?sign(name,x+Math.sin(ry)*1.7*BS,y+2.86*BS,z+Math.cos(ry)*1.7*BS,ry,2.5*BS,.66*BS,768,200,60,false,Object.assign({sub:sp.sub},PA.sg)):th==='pines'?sign(name,x+Math.sin(ry)*1.7*BS,y+2.86*BS,z+Math.cos(ry)*1.7*BS,ry,2.5*BS,.66*BS,768,200,54,false,Object.assign({row:sp.row},PA.sg)):th==='pottery'?sign(name,x+Math.sin(ry)*1.7*BS,y+2.88*BS,z+Math.cos(ry)*1.7*BS,ry,2.6*BS,.6*BS,768,176,54,false,Object.assign({sub:sp.sub,logo:sp.logo,la:sp.la},PA.sg)):sp&&sp.sub?sign(name,x+Math.sin(ry)*1.7*BS,y+2.86*BS,z+Math.cos(ry)*1.7*BS,ry,2.2*BS,.58*BS,512,140,56,false,Object.assign({sub:sp.sub,logo:sp.logo,la:sp.la,side:sp.side},PA.sg)):sign(name,x+Math.sin(ry)*1.36*BS,y+2.4*BS,z+Math.cos(ry)*1.36*BS,ry,2.3*BS,.52*BS,512,116,name.length>13?44:50);
      /* 30/11 (người dùng dặn): vẽ tên và thương hiệu lên vách sau, nhìn từ cabin, cáp treo hay lối sau vẫn biết gian nào của ai. Dùng chung lưới và vật liệu với biển trước (cùng chữ, cùng logo), treo giữa vách sau, quay ra ngoài */
      if(name){const bk=m.clone(),bz=-1.36*BS;bk.material=m.material.clone();bk.material.alphaTest=.5;/* bỏ bốn góc đen ngoài khung bo tròn, nền vách lộ ra */bk.rotation.set(0,ry+Math.PI,0)/* đặt lại cả ba trục: bản sao đổi góc qua quaternion nên gian quay về hướng nam bị lật */;bk.position.set(x+Math.sin(ry)*bz,y+1.62*BS,z+Math.cos(ry)*bz);sc.add(bk);m.userData.bk=bk}
      BOOTHS.push({k,x,z,ry,s:BS,name,th,sign:m,front:[x+Math.sin(ry)*3.4*BS,z+Math.cos(ry)*3.4*BS]});
      if(/^g0\d$/.test(th||'')){const b=BOOTHS[BOOTHS.length-1];b.resign=nm=>{for(const o of [b.sign,b.sign&&b.sign.userData.bk])if(o){sc.remove(o);if(o.material.map)o.material.map.dispose();o.material.dispose()}
        const m2=sign(nm,x+Math.sin(ry)*1.7*BS,y+2.86*BS,z+Math.cos(ry)*1.7*BS,ry,2.2*BS,.58*BS,512,140,nm.length>14?40:nm.length>10?48:56,false,Object.assign({sub:sp.sub},PA.sg));
        const bk=m2.clone(),bz=-1.36*BS;bk.material=m2.material.clone();bk.material.alphaTest=.5;bk.rotation.set(0,ry+Math.PI,0);bk.position.set(x+Math.sin(ry)*bz,y+1.62*BS,z+Math.cos(ry)*bz);sc.add(bk);m2.userData.bk=bk;b.sign=m2;b.name=nm}}/* 08/12: gian mẫu có nhà tài trợ thì biển đổi sang tên nhà tài trợ (gianSigns) */if(th)STATIONS.push({id:'booth_'+th,x:x+Math.sin(ry)*3.1*BS,z:z+Math.cos(ry)*3.1*BS,label:{candle:'🕯 Thắp một ngọn nến bình an',rice:'🍚 Một miếng cơm chánh niệm',pottery:'🏺 Sang Nhà Chạm nặn gốm',pines:'🌿 Chạm 9 chiếc lá PINES',ocdao:'🏝 Rút một lá thẻ Ốc đảo cảm xúc',g06:'🧩 Ghép hình khám phá',g07:'🔍 Săn tìm vật phẩm bí mật',g08:'🃏 Thử thách trí nhớ',g09:'⭕ Ném vòng nhận quà'}[th]})}
    // 29/11 (người dùng chọn hình 2): cổng gỗ nhỏ phủ tuyết trước Cây thông ước nguyện, quấn dây lá thông có đèn, biển "Cây Thông Ước Nguyện" hai bông tuyết (không đèn lồng)
    const fairGate=(gx,gz,FD)=>{/* 02/12 (người dùng dặn): cổng dời ra mép ngoài vòng lối đá, chỗ lối vào; biển đổi thành Hội Chợ Giáng Sinh. 04/12: dựng thành hàm để có thêm cổng phía bắc */const gy=H(gx,gz),ry=Math.atan2(FD[0],FD[1]),W2=1.75;S.at(gx,gy,gz,ry);XS.at(gx,gy,gz,ry);XL.at(gx,gy,gz,ry);
      for(const sx of [-1,1]){S.b('#d9d1c3',sx*W2,.12,0,.5,.24,.5);S.b(WOODD,sx*W2,1.5,0,.26,2.8,.26);S.b(SNOW,sx*W2,2.95,0,.34,.1,.34);
        for(let i=0;i<14;i++){const a=i*1.15,yy=.35+i*.18,px=sx*W2+Math.cos(a)*.17,pz=Math.sin(a)*.17;XS.add(G.ico,PINE,MX(px,yy,pz,.16,.12,.16,0,a,0));if(i%2===0)XL.add(G.sphLo,i%4?'#ffd27a':'#fff0c4',MX(sx*W2+Math.cos(a)*.24,yy,Math.sin(a)*.24,.045))}}/* hai cột gỗ quấn lá thông, đèn */
      S.b(WOODD,0,2.38,0,3.5,1.12,.12);/* tấm gỗ sau biển */for(let i=0;i<9;i++){const x=-1.75+i*.4375;S.add(G.sph,SNOW,MX(x,2.98+Math.sin(i*1.7)*.03,0,.34+(i%3)*.05,.17,.2))}/* tuyết phủ mép trên biển */
      for(const fz of [-.08,.08])stringLights(L,-1.7,2.86,fz,1.7,2.86,fz,16,0,.035);
      S.reset();XS.reset();XL.reset();L.reset();for(const sx of [-1,1])blockBox(gx,gz,ry,.25,.25,sx*W2,0);
      sign('Hội Chợ\nGiáng Sinh',gx+FD[0]*.07,gy+2.38,gz+FD[1]*.07,ry,3.1,1.0,512,166,50,true,{flake:true})};
    fairGate(SNOWMAN.x+FGD[0]*13.6,SNOWMAN.z+FGD[1]*13.6,FGD)/* 05/12 (người dùng dặn, theo ảnh): bỏ cổng phía đông (lối bếp lửa lối vào) và cổng phía bắc (04/12), chỉ dựng một cổng ở giữa cung trước, giữa hai lối đó */
    for(const k of [0,3]){const q=AS[k]*.5+FA,sd=k?1.6:-1.6,px=SNOWMAN.x+Math.cos(q)*11.5-FD[1]*sd,pz=SNOWMAN.z+Math.sin(q)*11.5+FD[0]*sd;poins(px,H(px,pz),pz)}}
  for(const v of VHA)warmH(v.x+Math.sin(v.ry)*6,4,v.z+Math.cos(v.ry)*6,10,18);
  
  // ---------- 4 Khu Vui Chơi Giáng Sinh: ngựa gỗ, vòng quay, bếp lửa kota, người tuyết ----------
  // Vòng xoay ngựa gỗ theo tấm 10: mái sọc đỏ trắng hai tầng, diềm lượn, cột giữa gương vàng, 12 ngựa gỗ ngà và sồi nhấp nhô trên cột vàng.
  // Đèn trên mái và trên vòng quay chỉ bật ở bản Giáng sinh (xmasOnly).
  const xmasOnly=[],CRR=5.6,horses=[],CARV={zoom:1,lift:1,yaw:0},CAR_SEAT=-.05/* chân nhân vật (đang ngồi) so với gốc con ngựa: ngồi vừa trên yên */;
  // 02/12 (người dùng dặn, theo hai ảnh mẫu): chỉ ở chế độ Giáng sinh, thêm đèn và đồ trang trí cho hội chợ và quảng trường Lapland. Không đổi đèn các gian hàng; chế độ thường giữ nguyên.
  // Hội chợ: dải đèn viền hai mép lối đá vòng và lối vào; 10 cột gỗ quấn lá thông, nơ đỏ, đèn lồng nhỏ trên đỉnh đứng sau lưng dãy gian, dây đèn võng nối các cột (chừa lối vào); bụi tuyết quả đỏ có nến hai bên lối vào.
  // Quảng trường: hai cây thông nhỏ quấn đèn hai bên mặt tiền mỗi nhà, hộp quà bên cạnh. Gian hội chợ (02/12): dây lá thông dọc mép mái trước, nơ đỏ hai góc mái, chồng quà hai bên; không đụng đèn, biển, hàng bày. Đồ trang trí (D) và đèn (XL) đều chỉ hiện khi bật Giáng sinh.
  {const D=new Batch(),y0=(x,z)=>H(x,z),RR=11.5,cx=SNOWMAN.x,cz=SNOWMAN.z,P=(q,r)=>[cx+Math.cos(q+FA)*r,cz+Math.sin(q+FA)*r];XL.reset();
    for(const off of [-1.32,1.32]){const r=RR+off,n=Math.round(5.1*r/.8);for(let i=0;i<=n;i++){const q=-2.55+5.1*i/n,[x,z]=P(q,r);XL.add(G.ico,i%3?'#ffd58a':'#fff1cc',MX(x,y0(x,z)+.1,z,.07))}}/* viền đèn hai mép lối vòng */
    for(const sd of [-1,1]){const a=P(FGA-FA,RR+1.32),[ax,az]=[a[0]-FGD[1]*sd*1.52,a[1]+FGD[0]*sd*1.52];for(let k=0;k<=6;k++){const x=ax+FGD[0]*5*k/6,z=az+FGD[1]*5*k/6;XL.add(G.ico,k%3?'#ffd58a':'#fff1cc',MX(x,y0(x,z)+.1,z,.07))}}/* viền đèn lối vào */
    const PA=[.47,.86,1.26,1.67,2.09,2.51,2.93,-2.87,-2.37]/* 04/12: theo hai gian dời sang đông nam, phía bắc để trống cho cổng bắc */,PR=25.2,PH=6.4,tops=[];/* 02/12 (người dùng dặn): cột và dây đèn dời ra vòng ngoài, sau lưng các gian, cột đứng ở khe giữa hai gian */
    for(const q of PA){const [x,z]=P(q,PR),y=y0(x,z);D.b('#d9d1c3',x,y+.1,z,.42,.2,.42);D.add(G.cyl,'#5a3d28',MX(x,y+PH/2,z,.09,PH,.09));
      for(let i=0;i<12;i++){const a=i*1.2,yy=.4+i*.22;D.add(G.ico,'#2e5a48',MX(x+Math.cos(a)*.12,y+yy,z+Math.sin(a)*.12,.13,.1,.13,0,a,0));if(i%2===0)XL.add(G.sphLo,i%4?'#ffd27a':'#fff0c4',MX(x+Math.cos(a)*.18,y+yy,z+Math.sin(a)*.18,.04))}/* quấn lá thông, đèn */
      const ry=Math.atan2(cx-x,cz-z);for(const sd of [-1,1])D.b('#b8262c',x+Math.cos(ry)*sd*.14,y+PH-.35,z-Math.sin(ry)*sd*.14,.24,.16,.05,0,ry,sd*.5);D.b('#8e1c20',x,y+PH-.35,z,.09,.1,.09);for(const sd of [-1,1])D.b('#b8262c',x+Math.cos(ry)*sd*.07,y+PH-.6,z-Math.sin(ry)*sd*.07,.06,.34,.03,0,ry,-sd*.25);/* nơ đỏ */
      D.b('#2b2622',x,y+PH+.05,z,.3,.08,.3);D.b('#2b2622',x,y+PH+.42,z,.36,.06,.36);D.add(G.cone12,SNOW,MX(x,y+PH+.55,z,.24,.18,.24));XL.add(G.box,'#ffd896',MX(x,y+PH+.24,z,.22,.3,.22));/* đèn lồng nhỏ */
      tops.push([x,y+PH-.12,z]);block(x,z,.3)}
    for(let i=0;i+1<tops.length;i++){const a=tops[i],b=tops[i+1];stringLights(XL,a[0],a[1],a[2],b[0],b[1],b[2],24,.9,.065)}/* dây đèn võng nối các cột vòng quanh phía sau dãy gian */
    /* 02/12 (người dùng dặn): bỏ 4 bụi tuyết quả đỏ hai bên lối vào */
    for(const v of VH){const c=Math.cos(v.ry),sn=Math.sin(v.ry),W=(lx,lz)=>[v.x+lx*c+lz*sn,v.z-lx*sn+lz*c];for(const sd of [-1,1]){const [x,z]=W(sd*(v.w/2+.75),v.d/2+.45),y=y0(x,z);if(colliders.some(c=>c.length<=3&&Math.hypot(x-c[0],z-c[1])<c[2]+.9))continue;if(v.k==='bakery'&&sd>0)continue;/* góc phải Tiệm Bánh đã có người tuyết *//* chừa người tuyết, chậu thông có sẵn */
      D.add(G.cyl12,'#8c2f2a',MX(x,y+.25,z,.32,.5,.32));D.add(G.cyl12,'#d6b878',MX(x,y+.47,z,.34,.05,.34));for(let k=0;k<3;k++)D.add(G.cone12,k%2?'#2e5a48':'#335a48',MX(x,y+.95+k*.42,z,.62-k*.16,.75,.62-k*.16));D.add(G.cone12,SNOW,MX(x,y+2.05,z,.2,.25,.2));
      for(let k=0;k<20;k++){const t=k/20,a=t*6.28*3,r=.6*(1-t)+.08,yy=.7+t*1.4;XL.add(G.sphLo,k%3?'#ffd27a':'#ff9a7a',MX(x+Math.cos(a)*r,y+yy,z+Math.sin(a)*r,.045))}XL.add(G.sphLo,'#fff0c4',MX(x,y+2.2,z,.09));block(x,z,.5)}}/* hai cây thông nhỏ quấn đèn trước mỗi nhà */
    {const gift=(x,y,z,w,h,c,rb,ry)=>{D.b(c,x,y+h/2,z,w,h,w,0,ry);D.b(rb,x,y+h/2,z,w+.02,h+.02,w*.16,0,ry);D.b(rb,x,y+h/2,z,w*.16,h+.02,w+.02,0,ry);for(const sd of [-1,1])D.b(rb,x+sd*.06,y+h+.04,z,.12,.07,.04,0,ry,sd*.5)};
      const GC=[['#b8262c','#e8d39a'],['#2e5a48','#e8d39a'],['#f3ead8','#b8262c'],['#d6b878','#8e1c20']];
      for(const b of BOOTHS){const y=H(b.x,b.z);D.at(b.x,y,b.z,b.ry,b.s);
        for(const sd of [-1,1]){const x0=sd*2.05,y0=2.58,x1=0,y1=3.9,n=11;for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,yy=y0+(y1-y0)*t;if(t>.78)break;D.add(G.ico,i%2?'#2b5638':'#3b6b46',MX(x,yy-.17,1.64,.11,.06,.08,0,0,sd*.8));if(i%3===1)D.add(G.sph,'#b3262a',MX(x,yy-.22,1.66,.032))}/* dây lá thông mảnh ngay dưới dải đèn mép mái, lùi sau mặt đèn và biển để không che (02/12) */
          {const bx=x0-sd*.12,by=y0-.36,bz=1.58;D.b('#b8262c',bx+.07,by,bz,.18,.12,.04,0,0,.45);D.b('#b8262c',bx-.07,by,bz,.18,.12,.04,0,0,-.45);D.b('#8e1c20',bx,by,bz+.02,.07,.07,.05);D.b('#b8262c',bx,by-.18,bz,.045,.26,.03)}/* nơ đỏ ở hai góc mái */
          const gx=sd*2.5,gz=1.95,[c1,r1]=GC[(b.k+(sd>0?1:0))%4],[c2,r2]=GC[(b.k+2+(sd>0?1:0))%4];gift(gx,0,gz,.5,.42,c1,r1,.2*sd);gift(gx+sd*.05,.42,gz-.02,.34,.3,c2,r2,-.3*sd);gift(gx-sd*.42,0,gz+.25,.3,.26,GC[(b.k+3)%4][0],GC[(b.k+3)%4][1],.5)}/* chồng quà hai bên gian */
        D.reset()}
      for(const v of VH){const c=Math.cos(v.ry),sn=Math.sin(v.ry),W=(lx,lz)=>[v.x+lx*c+lz*sn,v.z-lx*sn+lz*c];for(const sd of [-1,1]){if(v.k==='bakery'&&sd>0)continue;const [x,z]=W(sd*(v.w/2+.1),v.d/2+.9);const y=y0(x,z);gift(x,y,z,.46,.4,'#b8262c','#e8d39a',v.ry+.3);gift(x+sd*.3*c,y,z-sd*.3*sn,.32,.28,'#2e5a48','#e8d39a',v.ry-.4)}}/* hộp quà cạnh cây thông nhỏ trước mỗi nhà */}
    XL.reset();const dm=D.mesh(LAM);dm.userData.noCull=1;sc.add(dm);var xmasDecor=dm}
  xmasOnly.push(xmasDecor);
  const carousel=new THREE.Group();{const CB=new Batch(),CL=new Batch(),y=H(CAR.x,CAR.z);
    CB.add(G.cyl12,'#e9e0cf',MX(0,.25,0,CRR+.4,.5,CRR+.4));CB.add(G.cyl12,'#c5a36f',MX(0,.52,0,CRR+.45,.06,CRR+.45));CB.add(G.cyl12,'#8c2f2a',MX(0,.56,0,CRR-.2,.04,CRR-.2));
    for(let k=0;k<2;k++)CB.b('#b4bbc4',0,.1,CRR+.65+k*.45,2.4,.2-k*.08,.5);/* bậc lên */
    CB.add(G.cyl12,'#d6b878',MX(0,3,0,1.1,4.8,1.1));CB.add(G.cyl12,'#efe6d6',MX(0,3,0,1.14,3.4,1.14));for(let i=0;i<8;i++){const q=i/8*6.28;CB.b('#c5a36f',Math.cos(q)*1.13,3,Math.sin(q)*1.13,.12,3.4,.12,-q)}/* cột giữa */
    CB.add(G.cyl12,'#8c2f2a',MX(0,5.55,0,CRR+.5,.5,CRR+.5));/* vành mái */
    for(let i=0;i<16;i++){const q=(i+.5)/16*6.28;CB.add(G.sph,i%2?'#efe6d6':'#8c2f2a',MX(Math.cos(q)*(CRR+.45),5.2,Math.sin(q)*(CRR+.45),.62,.42,.62))}/* diềm lượn */
    for(let i=0;i<12;i++){const q=i/12*6.28,g=new THREE.ConeGeometry(CRR+.7,2.3,2,1,true,q,6.28/12);CB.add(g.toNonIndexed(),i%2?'#efe6d6':'#8c2f2a',MX(0,6.9,0,1))}/* mái 12 múi sọc đỏ trắng */
    CB.add(G.cyl12,'#efe6d6',MX(0,8.25,0,1.6,.6,1.6));CB.add(G.cone12,'#8c2f2a',MX(0,9.1,0,1.9,1.2,1.9));CB.add(G.cyl,'#d6b878',MX(0,10,0,.06,.8,.06));CB.add(G.sph,'#d6b878',MX(0,10.45,0,.24));CB.add(G.cone,'#c8a96a',MX(0,10.85,.0,.18,.5,.18));
    for(let i=0;i<12;i++){const q=i/12*6.28;CB.add(G.cyl,'#d6b878',MX(Math.cos(q)*(CRR-.15),3,Math.sin(q)*(CRR-.15),.07,4.8,.07))}/* cột viền */
    for(let i=0;i<48;i++){const q=i/48*6.28;CL.add(G.sphLo,i%4?'#ffd896':'#fff0c8',MX(Math.cos(q)*(CRR+.78),5.55,Math.sin(q)*(CRR+.78),.1))}
    for(let i=0;i<24;i++){const q=i/24*6.28;CL.add(G.sphLo,'#ffe2a8',MX(Math.cos(q)*(CRR+.1)*.8,7.1,Math.sin(q)*(CRR+.1)*.8,.08))}
    const cl=CL.mesh(GLOW);xmasOnly.push(cl);carousel.add(CB.mesh(LAM),cl);
    const hg=(()=>{const HB=new Batch(),c='#efe6d6';HB.add(G.sph,c,MX(0,0,0,.28,.3,.62));HB.add(G.cyl,c,MX(0,.38,.48,.12,.55,.14,-.55,0,0));HB.add(G.sph,c,MX(0,.66,.66,.13,.14,.27,.3,0,0));
      HB.add(G.box,'#c5a36f',MX(0,.5,.4,.05,.5,.22,-.55,0,0));/* bờm */HB.add(G.box,'#8c2f2a',MX(0,.28,0,.5,.08,.42));HB.add(G.box,'#d6b878',MX(0,.33,0,.52,.03,.44));
      for(const sx of [-1,1]){HB.add(G.cyl,c,MX(sx*.13,-.18,.35,.05,.5,.05,-.9,0,0));HB.add(G.cyl,c,MX(sx*.13,-.38,-.38,.05,.55,.05,.35,0,0))}HB.add(G.cyl,'#c5a36f',MX(0,.02,-.68,.05,.45,.05,.9,0,0));return HB})();
    const hgeo=[hg.geo()];
    for(let i=0;i<12;i++){const q=i/12*6.28+.26,r=i%2?CRR-1.4:CRR-2.6,m=new THREE.Mesh(hgeo[0],LAM);m.position.set(Math.cos(q)*r,1.7,Math.sin(q)*r);m.rotation.y=-q;m.scale.setScalar(1.25);m.userData={q,r,ph:i*1.3};carousel.add(m);horses.push(m)
      const pole=new THREE.Mesh(G.cyl,new THREE.MeshLambertMaterial({color:'#d6b878'}));pole.position.set(Math.cos(q)*r,3.05,Math.sin(q)*r);pole.scale.set(.05,4.9,.05);carousel.add(pole)}
    carousel.position.set(CAR.x,y,CAR.z);sc.add(carousel);block(CAR.x,CAR.z,CRR+.6);warmH(CAR.x,y+3,CAR.z+7,10,18)}
  // 04/12 (người dùng dặn, theo ảnh mẫu): vẽ lại đu quay: vành vàng kim hai lớp nối giàn mảnh, dây đèn ấm dọc vành và nan hoa, trục giữa có bông tuyết (sáng đèn ở bản Giáng sinh),
  // 12 cabin đỏ trắng mái tròn phủ tuyết, vòng nguyệt quế, ô cửa kính ấm đèn; chân chữ A màu kem; bục gỗ có bậc lên, lan can, dây lá thông nơ đỏ, đèn nhỏ trên cột lan can.
  // Giữ nguyên tâm, bán kính, chỗ ngồi trong cabin, cách quay (khoảng 80 giây một vòng, chỉ quay khi có người chơi). 12 cabin vẽ chung bằng InstancedMesh: 3 lệnh vẽ thay cho 12.
  const WR=12.5,WY=15.4,WF=-2.1/* sàn cabin so với điểm treo trên vành */,wheel=new THREE.Group(),gondolas=[],wheelMark=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),new THREE.MeshBasicMaterial({color:'#ffd27a',fog:false,toneMapped:false}));/* 29/11: đèn vàng nhỏ trên nóc cabin mình ngồi, chỉ hiện khi ngắm từ xa */
  let gondSync=()=>{};
  {const y=H(WHEEL.x,WHEEL.z),X0=WHEEL.x,Z0=WHEEL.z,GD='#d9b56a',GD2='#c49a4e',CR='#efe6d6',RD='#9a2a26',WD='#a8774f',WD2='#7a5638',PG='#2f5b48',PG2='#3d6b52',T0=[S.T,XS.T,XL.T];S.T=XS.T=XL.T=I4;
    const beam=(B,col,a,b,w,d)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);if(l<.01)return;B.add(G.box,col,MX((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,d==null?w:d,l,-Math.asin(dy/l),Math.atan2(dx,dz),0))};
    // chân chữ A màu kem (trước đây hai chân choãi ngược thành chữ V), đế bê tông phủ tuyết, trục vàng kim
    const FX6=6.6,LZ=1.75,LB=new Batch(),LBL=new Batch();/* 05/12: chân và trục đứng riêng một lưới để ẩn đi khi ngồi trong cabin nhìn ra */
    for(const sz of [-LZ,LZ]){for(const sx of [-1,1]){const ft=[X0+sx*FX6,y+.45,Z0+sz],tp=[X0+sx*.5,y+WY,Z0+sz];beam(LB,CR,ft,tp,.36,.46);
        S.b('#d9d4ca',X0+sx*FX6,y+.2,Z0+sz,1.2,.5,1);S.b(SNOW,X0+sx*FX6,y+.47,Z0+sz,1.26,.06,1.06);
        for(let i=1;i<18;i++){const t=i/18;LBL.add(G.ico,i%3?'#ffd896':'#fff0c8',MX(ft[0]+(tp[0]-ft[0])*t+sx*.3,ft[1]+(tp[1]-ft[1])*t,ft[2]+Math.sign(sz)*.24,.08))}}/* dây đèn dọc mép ngoài chân */
      LB.add(G.cyl12,GD,MX(X0,y+WY,Z0+sz,.62,.3,.62,Math.PI/2,0,0))}
    for(const sx of [-1,1])S.b(CR,X0+sx*FX6,y+.42,Z0,.36,.26,LZ*2);
    LB.add(G.cyl12,GD,MX(X0,y+WY,Z0,.3,LZ*2+.5,.3,Math.PI/2,0,0));const legM=LB.mesh(LAM),legL=LBL.mesh(GLOW);sc.add(legM,legL);
    // bục gỗ lên cabin: mặt sàn thấp (0,42 m) để cabin thấp nhất lướt qua; lan can gỗ, cột có đèn nhỏ, dây lá thông nơ đỏ; ba bậc gỗ phía trước; hai chậu thông nhỏ hai bên bậc
    const DH=.42,DX=4.4,DZ0=-2.2,DZ1=3.6,DC=(DZ0+DZ1)/2;
    S.b(WD,X0,y+DH/2-.1,Z0+DC,DX*2,DH+.2,DZ1-DZ0);S.b('#e8dfcf',X0,y+DH-.04,Z0+DZ1+.02,DX*2+.04,.08,.06);
    for(let i=-4;i<=4;i++)S.b(WD2,X0+i*.98,y+DH+.004,Z0+DC,.035,.01,DZ1-DZ0-.06);/* rãnh ván sàn */
    const rail=(x1,z1,x2,z2,ends)=>{const n=Math.max(1,Math.round(Math.hypot(x2-x1,z2-z1)/1.1));
      for(let i=0;i<=n;i++){if(!ends&&(i===0||i===n))continue;const px=X0+x1+(x2-x1)*i/n,pz=Z0+z1+(z2-z1)*i/n;S.b(WD2,px,y+DH+.45,pz,.11,.9,.11);S.b(CR,px,y+DH+.93,pz,.16,.06,.16);XL.add(G.ico,'#ffe2a8',MX(px,y+DH+1.02,pz,.085))}
      const a=[X0+x1,y+DH+.84,Z0+z1],b=[X0+x2,y+DH+.84,Z0+z2];beam(S,WD2,a,b,.08,.08);beam(S,WD2,[a[0],y+DH+.45,a[2]],[b[0],y+DH+.45,b[2]],.05,.05);
      const L=Math.hypot(x2-x1,z2-z1),m=Math.max(2,Math.round(L/.3));for(let k=0;k<=m;k++){const t=k/m,px=a[0]+(b[0]-a[0])*t,pz=a[2]+(b[2]-a[2])*t,sag=Math.sin(t*n*Math.PI)*.12;XS.add(G.sphLo,k%2?PG:PG2,MX(px,y+DH+.8-Math.abs(sag),pz,.13,.11,.13));if(k%3===1)XL.add(G.ico,['#ffd27a','#fff0d0','#ffb27a'][k%3],MX(px,y+DH+.74-Math.abs(sag),pz,.06))}
      for(let i=0;i<=n;i++){if(i%2)continue;const px=X0+x1+(x2-x1)*i/n,pz=Z0+z1+(z2-z1)*i/n,ry=Math.atan2(x2-x1,z2-z1)+Math.PI/2;XS.add(G.sph,'#b8322c',MX(px+Math.sin(ry)*.09,y+DH+.72,pz+Math.cos(ry)*.09,.11,.08,.05,0,ry,.4));XS.add(G.sph,'#b8322c',MX(px+Math.sin(ry)*.09,y+DH+.72,pz+Math.cos(ry)*.09,.11,.08,.05,0,ry,-.4))}};/* nơ đỏ trên cột */
    rail(-DX,1.2,-DX,DZ1,true);rail(DX,1.2,DX,DZ1,true);/* lan can chỉ ở nửa trước, chừa đường cabin lướt qua phía sau */rail(-DX,DZ1,-1.7,DZ1,true);rail(1.7,DZ1,DX,DZ1,true);
    for(let k=0;k<3;k++){const h=DH*(3-k)/4;S.b('#b48a60',X0,y+h/2,Z0+DZ1+.27+k*.5,3.2,h,.5);S.b(SNOW,X0,y+h+.01,Z0+DZ1+.07+k*.5,3.2,.02,.1)}
    for(const sx of [-1,1]){const px=X0+sx*2.35,pz=Z0+DZ1+1.1;S.b(RD,px,y+.25,pz,.6,.5,.6);S.b(GD,px,y+.52,pz,.66,.05,.66);S.add(G.cyl,WD2,MX(px,y+.65,pz,.07,.3,.07));
      for(const [h,r,cy] of [[.8,.5,1.1],[.65,.38,1.5],[.5,.25,1.85]]){S.add(G.cone12,PG,MX(px,y+cy,pz,r,h,r));S.add(G.cone12,SNOW,MX(px,y+cy+h*.3,pz,r*.5,h*.42,r*.5))}
      for(let i=0;i<10;i++){const q=i*2.4,hh=.9+i*.1,rr=.5*(1-(hh-.7)/1.5);XL.add(G.ico,i%2?'#ffd896':'#ff9a8a',MX(px+Math.cos(q)*rr,y+hh,pz+Math.sin(q)*rr,.06))}XL.add(G.ico,'#fff0c8',MX(px,y+2.14,pz,.11))}
    S.T=T0[0];XS.T=T0[1];XL.T=T0[2];
    // vòng quay (quay cùng wheel): vành ngoài, vành trong vàng kim nối giàn chữ V, vòng giữa mảnh, 24 nan hoa mỗi mặt, trục giữa bông tuyết
    const WB=new Batch(),WL=new Batch(),RI=WR-.75,TOR=(r,t,n)=>new THREE.TorusGeometry(r,t,5,n).toNonIndexed();
    const flake=(B,c,zf,s)=>{for(let k=0;k<6;k++){const a=k/6*6.2832+Math.PI/2,ca=Math.cos(a),sa=Math.sin(a);B.add(G.box,c,MX(ca*.5*s,sa*.5*s,zf,s,.11*s,.04,0,0,a));
        for(const [t,l] of [[.48,.34],[.76,.24]])for(const sd of [-1,1]){const b=a+sd*.8;B.add(G.box,c,MX((ca*t+Math.cos(b)*l/2)*s,(sa*t+Math.sin(b)*l/2)*s,zf,l*s,.08*s,.04,0,0,b))}}
      B.add(G.cyl6,c,MX(0,0,zf,.17*s,.05,.17*s,Math.PI/2,0,0))};
    for(const z of [-1.1,1.1]){const zs=Math.sign(z);WB.add(TOR(WR,.15,80),GD,MX(0,0,z,1));WB.add(TOR(RI,.1,72),GD,MX(0,0,z,1));WB.add(TOR(WR*.55,.05,48),CR,MX(0,0,z,1));
      for(let i=0;i<60;i++){const a1=i/60*6.2832,a2=(i+.5)/60*6.2832,a3=(i+1)/60*6.2832;beam(WB,GD2,[Math.cos(a1)*RI,Math.sin(a1)*RI,z],[Math.cos(a2)*WR,Math.sin(a2)*WR,z],.05);beam(WB,GD2,[Math.cos(a2)*WR,Math.sin(a2)*WR,z],[Math.cos(a3)*RI,Math.sin(a3)*RI,z],.05)}/* giàn chữ V giữa hai vành */
      for(let i=0;i<24;i++){const a=i/24*6.2832,r0=1.9;WB.add(G.box,CR,MX(Math.cos(a)*(r0+RI)/2,Math.sin(a)*(r0+RI)/2,z,RI-r0,.065,.065,0,0,a));
        for(let k=0;k<7;k++){const r=2.3+k*1.33;WL.add(G.ico,k%2?'#ffe6b0':'#fff3d6',MX(Math.cos(a)*r,Math.sin(a)*r,z+zs*.09,.075))}}/* nan hoa mảnh có đèn */
      for(let i=0;i<108;i++){const a=i/108*6.2832;WL.add(G.ico,i%3?'#ffd896':'#fff0c8',MX(Math.cos(a)*WR,Math.sin(a)*WR,z+zs*.17,.1))}
      for(let i=0;i<84;i++){const a=(i+.5)/84*6.2832;WL.add(G.ico,i%4?'#ffe2a8':'#fff0c8',MX(Math.cos(a)*RI,Math.sin(a)*RI,z+zs*.12,.085))}/* hai lớp dây đèn ấm dọc vành */
      WB.add(G.cyl12,'#c9b48a',MX(0,0,zs*2.07,1.85,.06,1.85,Math.PI/2,0,0));WB.add(TOR(1.95,.13,32),GD,MX(0,0,zs*2.09,1));flake(WB,'#fffaf0',zs*2.11,1.45);flake(WL,'#fff4d6',zs*2.14,1.45);
      for(let i=0;i<32;i++){const a=i/32*6.2832;WL.add(G.ico,'#fff0c8',MX(Math.cos(a)*1.95,Math.sin(a)*1.95,zs*2.24,.1))}}/* trục giữa: mặt đĩa, viền vàng, bông tuyết, vòng đèn */
    for(let i=0;i<30;i++){const a=i/30*6.2832;WB.add(G.box,GD2,MX(Math.cos(a)*WR,Math.sin(a)*WR,0,.07,.07,2.2))}/* thanh giằng hai mặt vành */
    WB.add(G.cyl12,CR,MX(0,0,0,1.5,4.1,1.5,Math.PI/2,0,0));/* trục giữa nhô ra trước chân chữ A, mặt bông tuyết không bị chân che */
    for(let i=0;i<12;i++){const a=i/12*6.2832;WB.add(G.box,GD,MX(Math.cos(a)*WR,Math.sin(a)*WR,0,.12,.12,2.4))}/* trục treo cabin */
    const wl=WL.mesh(GLOW),wbm=WB.mesh(LAM);wheel.add(wbm,wl);
    // 05/12 (người dùng dặn): cabin toàn kính, chỉ giữ sàn đỏ; trụ góc kem rất mảnh, mái tròn trắng phủ tuyết, vòng nguyệt quế treo trên kính hai mặt.
    // Kính luôn có (ban ngày trong xanh nhạt, bản Giáng sinh ấm đèn). Sàn và băng ghế (GF) tách riêng: khi ngồi trong cabin nhìn ra chỉ còn sàn, ghế của cabin mình.
    const GF=new Batch(),GB=new Batch(),GL=new Batch(),GW=new Batch(),DOME=new THREE.SphereGeometry(1,12,5,0,Math.PI*2,0,Math.PI/2).toNonIndexed();
    {const F=WF,RB=-.4,wh=RB-F;
      GF.b(RD,0,F-.14,0,1.4,.28,1.5);GF.b('#b23a33',0,F-.005,0,1.36,.01,1.46);GF.b(GD,0,F-.27,0,1.46,.05,1.56);for(const sz of [-1,1])GF.b(GD,0,F-.02,sz*.75,1.42,.04,.03);for(const sx of [-1,1])GF.b(GD,sx*.7,F-.02,0,.03,.04,1.5);
      for(const sz of [-1,1]){GF.b(WD,0,F+.38,sz*.47,1.2,.08,.4);GF.b(WD,0,F+.17,sz*.3,1.2,.34,.05);GF.b(WD,0,F+.64,sz*.66,1.2,.4,.06)}/* băng ghế như cũ */
      for(const sx of [-1,1])for(const sz of [-1,1])GB.b(CR,sx*.69,F+wh/2,sz*.74,.05,wh,.05);/* trụ góc mảnh */
      for(const sz of [-1,1])GB.b(CR,0,RB,sz*.74,1.44,.06,.06);for(const sx of [-1,1])GB.b(CR,sx*.69,RB,0,.06,.06,1.54);
      GB.b(RD,0,RB+.1,0.79,1.52,.12,.04);GB.b(RD,0,RB+.1,-.79,1.52,.12,.04);GB.b(RD,.75,RB+.1,0,.04,.12,1.6);GB.b(RD,-.75,RB+.1,0,.04,.12,1.6);/* đai đỏ dưới mái */
      GB.b(CR,0,RB+.04,0,1.6,.05,1.7);GB.add(DOME,CR,MX(0,RB+.06,0,.8,.34,.86));GB.add(DOME,SNOW,MX(0,RB+.2,0,.68,.24,.72));
      for(let i=0;i<10;i++){const q=i/10*6.2832;GB.add(G.sphLo,SNOW,MX(Math.cos(q)*.74,RB+.06,Math.sin(q)*.8,.12,.07,.12))}/* tuyết đọng mép mái */
      GB.add(G.cyl,GD,MX(0,-.02,0,.05,.3,.05));GB.add(G.sph,GD,MX(0,RB+.48,0,.07));
      GB.add(G.sph,'#b8322c',MX(-.09,RB+.2,.8,.1,.07,.04,0,0,.4));GB.add(G.sph,'#b8322c',MX(.09,RB+.2,.8,.1,.07,.04,0,0,-.4));GB.add(G.sph,GD,MX(0,RB+.1,.82,.045));/* nơ đỏ chuông vàng trước mái */
      for(const sz of [-1,1]){const wy=F+.45;GB.add(WREATH,PG,MX(0,wy,sz*.77,.38,.38,.4));for(let k=0;k<6;k++){const q=k/6*6.2832+.3;GB.add(G.sphLo,'#c0392b',MX(Math.cos(q)*.16,wy+Math.sin(q)*.16,sz*.8,.03))}
        GB.add(G.sph,'#b8322c',MX(-.06,wy-.15,sz*.8,.07,.05,.03,0,0,.4));GB.add(G.sph,'#b8322c',MX(.06,wy-.15,sz*.8,.07,.05,.03,0,0,-.4))}/* vòng nguyệt quế treo thấp trên kính hai mặt */
      GL.add(G.sph,'#ffe2a8',MX(0,RB-.06,0,.09));for(let i=0;i<16;i++){const q=i/16*6.2832;GL.add(G.ico,i%2?'#ffd896':'#fff0c8',MX(Math.cos(q)*.82,RB+.02,Math.sin(q)*.88,.05))}GL.add(G.ico,'#fff0c8',MX(0,RB+.48,0,.075));/* đèn trong cabin, dây đèn viền mái */
      for(const sz of [-1,1])GW.b('#fff',0,F+wh/2,sz*.735,1.34,wh,.01);for(const sx of [-1,1])GW.b('#fff',sx*.685,F+wh/2,0,.01,wh,1.44)}
    const WGL=new THREE.MeshBasicMaterial({color:'#ffc870',transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),WGD=new THREE.MeshLambertMaterial({color:'#dcecf4',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}),
      GI=[new THREE.InstancedMesh(GB.geo(),LAM,12),new THREE.InstancedMesh(GL.geo(),GLOW,12),new THREE.InstancedMesh(GW.geo(),WGL,12),new THREE.InstancedMesh(GF.geo(),LAM,12)];GI[2].renderOrder=2;
    for(const m of GI){m.frustumCulled=false;wheel.add(m)}
    for(let i=0;i<12;i++){const g=new THREE.Object3D();g.userData.a=i/12*6.2832;g.matrixAutoUpdate=false;wheel.add(g);gondolas.push(g)}
    const Z=new THREE.Matrix4().makeScale(0,0,0);let lastR=NaN,lastH=null,lastX=null;
    gondSync=hide0=>{const r=gondolas[0].rotation.z;
      if(FX.xmas!==lastX){lastX=FX.xmas;GI[2].material=FX.xmas?WGL:WGD}
      wbm.visible=legM.visible=!hide0;wl.visible=legL.visible=FX.xmas&&!hide0;GI[1].visible=FX.xmas;/* đèn chỉ bật ở bản Giáng sinh */
      if(r===lastR&&hide0===lastH)return;lastR=r;lastH=hide0;
      for(let i=0;i<12;i++){const g=gondolas[i];g.updateMatrix();const own=hide0&&i===0;GI[3].setMatrixAt(i,g.matrix);for(let k=0;k<3;k++)GI[k].setMatrixAt(i,own?Z:g.matrix)}for(const m of GI)m.instanceMatrix.needsUpdate=true};
    /* 05/12 (người dùng hỏi camera trong cabin có thể không bị che gì không): ngồi trong cabin nhìn ra thì ẩn khung, mái, kính, đèn của cabin mình (chỉ còn sàn đỏ, băng ghế),
       ẩn luôn vành, nan hoa, trục, chân đu quay; các cabin khác vẫn hiện. Ngắm từ xa thì hiện đủ như cũ. */
    wheel.position.set(X0,y+WY,Z0);sc.add(wheel);wheelMark.visible=false;sc.add(wheelMark);
    blockBox(X0,Z0+DC,0,DX+.1,(DZ1-DZ0)/2+.05);for(const sx of [-1,1])blockBox(X0+sx*FX6,Z0,0,.65,LZ+.55);warmH(X0,y+3,Z0+5,12,22)}
  function deerFig(B,col){const T0=B.T.clone(),add=(g,c,m)=>{B.T=T0;B.add(g,c,m)};add(G.sph,col,MX(0,.9,0,.3,.3,.62));add(G.cyl,col,MX(0,1.3,.45,.1,.6,.1,-.5,0,0));add(G.sph,col,MX(0,1.6,.62,.13,.13,.24));for(const sx of [-1,1]){for(const sz of [-.35,.35])add(G.cyl,col,MX(sx*.14,.45,sz,.05,.8,.05));add(G.cyl,'#c8a96a',MX(sx*.12,1.85,.55,.025,.45,.025,-.3,0,-sx*.4))}add(G.box,'#8c2f2a',MX(0,1.18,0,.5,.06,.4));B.T=new THREE.Matrix4()}
  // Khu Vui Chơi theo tấm 03: cổng vòm đỏ, sân khấu vòm gỗ bông tuyết
  // cổng đỏ Giáng sinh giữa cây thông và hồ trượt băng (vẽ lại 28/11): cột sọc kẹo gậy đỏ trắng trên bệ đá phủ tuyết, chóp cột quả cầu vàng;
  // vòm đỏ viền trắng, vòng lá thông ôm theo vòm có nơ đỏ và quả thông; vòng nguyệt quế giữa đỉnh; bảng gỗ "Xứ Yên"; hai chuông vàng treo dải ruy băng;
  // hai cây thông nhỏ hai bên; đèn chỉ sáng khi bật Giáng sinh
  {const ax=ARCH.x,az=ARCH.z,y=H(ax,az),RED='#b8322c',WH='#f4efe6',GR='#2f5b48',GR2='#3d6b52',GOLD='#d9b56a';S.at(ax,y,az,ARCH.ry);XL.at(ax,y,az,ARCH.ry);
    for(const sx of [-1,1]){const px=sx*2.8;S.b('#d9d4ca',px,.2,0,1.0,.4,1.0);S.b(SNOW,px,.43,0,1.06,.08,1.06);S.b(RED,px,2.1,0,.56,3.4,.56);
      for(let i=0;i<9;i++)S.b(WH,px,.65+i*.38,0,.6,.1,.6,0,0,sx*.42);/* sọc trắng chéo kiểu kẹo gậy */
      S.b(WH,px,3.85,0,.7,.14,.7);S.add(G.sph,GOLD,MX(px,4.0,0,.16));}
    const R=2.8,H0=3.85,HA=1.5,arc=t=>{const a=Math.PI*t;return [-Math.cos(a)*R,H0+Math.sin(a)*HA,a]};
    for(let i=0;i<18;i++){const [x,yy,a]=arc(i/17);S.b(RED,x,yy,0,.56,.56,.56,0,0,a-Math.PI/2)}
    for(let i=0;i<34;i++){const [x,yy,a]=arc(i/33),ox=-Math.cos(a)*.34,oy=Math.sin(a)*.34;S.b(WH,x+ox*.0,yy,.3,.2,.08,.04,0,0,a-Math.PI/2);/* viền trắng mặt trước */
      S.add(G.sphLo,i%2?GR:GR2,MX(x+ox,yy+oy,(i%3-1)*.12,.26,.2,.3));if(i%3===0)XL.add(G.sphLo,['#ffd27a','#ff9a8a','#fff0d0'][(i/3)%3|0],MX(x+ox*1.5,yy+oy*1.5,.22,.08))}/* vòng lá thông ôm vòm */
    for(const t of [.12,.3,.7,.88]){const [x,yy,a]=arc(t),ox=-Math.cos(a)*.5,oy=Math.sin(a)*.5;S.add(G.sph,RED,MX(x+ox-.1,yy+oy,.3,.12,.09,.06));S.add(G.sph,RED,MX(x+ox+.1,yy+oy,.3,.12,.09,.06));S.add(G.sph,'#8e2024',MX(x+ox,yy+oy,.33,.05));S.b(RED,x+ox,yy+oy-.17,.31,.06,.26,.03,0,0,.25);S.add(G.sph,'#6b4a2c',MX(x+ox,yy+oy-.05,-.3,.08,.12,.08))}/* nơ đỏ, quả thông */
    // vòng nguyệt quế giữa đỉnh vòm, nơ đỏ dưới
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2;S.add(G.sphLo,i%2?GR:GR2,MX(Math.cos(a)*.48,H0+HA+.05+Math.sin(a)*.48,.42,.17,.17,.12))}for(let i=0;i<5;i++){const a=i/5*Math.PI*2+.3;S.add(G.sphLo,RED,MX(Math.cos(a)*.48,H0+HA+.05+Math.sin(a)*.48,.52,.06))}
    S.add(G.sph,RED,MX(-.13,H0+HA-.43,.52,.13,.09,.06));S.add(G.sph,RED,MX(.13,H0+HA-.43,.52,.13,.09,.06));S.add(G.sph,'#8e2024',MX(0,H0+HA-.43,.55,.05));for(const sx of [-1,1])S.b(RED,sx*.08,H0+HA-.62,.53,.06,.3,.03,0,0,sx*.25);
    S.b(SNOW,0,H0+HA+.38,0,1.6,.16,.8);for(const sx of [-1,1])S.b(SNOW,sx*2.0,H0+HA*.72+.34,0,1.2,.13,.7,0,0,-sx*.55);
    // hai chuông vàng treo dải ruy băng đỏ dưới vòm
    for(const sx of [-1,1]){const bx=sx*1.85,top=H0+HA*Math.sin(Math.acos(bx/R))-.25;S.b(RED,bx,top-.35,0,.05,.7,.05);S.add(G.cone,GOLD,MX(bx,top-.92,0,.2,.32,.2));S.add(G.sph,GOLD,MX(bx,top-1.1,0,.07));S.add(G.cyl12,GOLD,MX(bx,top-1.07,0,.21,.04,.21))}
    S.reset();XL.reset();
    // bảng gỗ "Xứ Yên" dưới vòm (canvas)
    {const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');g.fillStyle='#f4efe6';g.fillRect(0,0,512,160);g.strokeStyle='#b8322c';g.lineWidth=12;g.strokeRect(6,6,500,148);g.strokeStyle='#d9b56a';g.lineWidth=3;g.strokeRect(20,20,472,120);
      g.fillStyle='#9a2226';g.textAlign='center';g.font='700 76px Cambria,Noto Serif,Georgia,serif';g.fillText('Xứ Yên',256,104);g.fillStyle='#6f8fb0';g.font='38px serif';g.fillText('❄',70,96);g.fillText('❄',442,96);
      const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.84),new THREE.MeshLambertMaterial({map:tx}));const d=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.84),new THREE.MeshLambertMaterial({map:tx}));
      const fw=(lx,ly,lz)=>new THREE.Vector3(ax+Math.cos(ARCH.ry)*lx+Math.sin(ARCH.ry)*lz,y+ly,az-Math.sin(ARCH.ry)*lx+Math.cos(ARCH.ry)*lz);m.position.copy(fw(0,4.35,.32));m.rotation.y=ARCH.ry;d.position.copy(fw(0,4.35,-.32));d.rotation.y=ARCH.ry+Math.PI;sc.add(m,d);
      for(const sx of [-1,1]){const p=fw(sx*1.1,4.95,0);S.b('#9a7a56',p.x,p.y,p.z,.04,.4,.04)}}
    for(const sx of [-2.8,2.8]){const [bx,bz]=archW(sx,0);block(bx,bz,.6)}
    // hai cây thông nhỏ hai bên cổng, đèn khi Giáng sinh
    for(const sx of [-1,1]){const [px,pz]=archW(sx*4.4,-1.2),py=H(px,pz);for(let k=0;k<4;k++){const r=1.1-k*.24,hh=.9;S.add(G.cone,k%2?GR:GR2,MX(px,py+.5+k*.55+hh/2,pz,r,hh,r));S.add(G.cone,SNOW,MX(px,py+.5+k*.55+hh*.72,pz,r*.55,hh*.35,r*.55))}S.add(G.cyl12,'#5e4330',MX(px,py+.25,pz,.14,.5,.14));
      for(let i=0;i<10;i++){const a=i*2.1,hy=.7+i*.2,r=1.0-i*.08;bulb(px+Math.cos(a)*r,py+hy,pz+Math.sin(a)*r,i%2?'#ffd27a':'#ff9a8a')}block(px,pz,1)}}
  // Sân khấu Cung Băng (theo ảnh mẫu 28/11): bục tròn mặt băng hoa văn bông tuyết, ba bậc vòng cung, vòm nhọn băng có bông tuyết lớn, phông lâu đài băng dưới cực quang,
  // cụm tinh thể băng, rèm trắng, hai cờ xanh bông tuyết; mặt quay về sân trượt băng. Phong cách cung điện băng chung, không dùng tên, hình nhân vật hay biểu tượng của phim nào.
  /* 29/11 (người dùng dặn): bỏ sân khấu vòm băng cạnh hồ trượt băng; dựng sân khấu gỗ rèm đỏ theo ảnh mẫu bên trái rạp xiếc */
  // Sân khấu nhỏ: bục gỗ hai bậc, vách hậu và rèm nhung đỏ vén hai bên, mái gỗ phủ tuyết đỉnh có ngôi sao vàng, dây lá thông nơ đỏ và dải đèn viền mái,
  // hai loa gỗ, hai chân micro, thông nhỏ và hộp quà hai góc, hai dãy ghế băng phía trước. Đèn chỉ sáng ở bản Giáng sinh, không cột đèn.
  {const {x,z,ry}=STG,y=H(x,z),W=10,D=6,PH=.9,WOOD='#8a5e3c',WOODL='#a77a52',WOODD='#5e3e28',RED='#a8252a',RED2='#8c1c22',GOLD='#e0b85a',PINE='#2e5a48';
    S.at(x,y,z,ry);L.at(x,y,z,ry);XS.at(x,y,z,ry);XL.at(x,y,z,ry);
    S.b(WOODD,0,PH/2,0,W,PH,D);S.k=8;S.b(WOODL,0,PH+.03,0,W-.1,.06,D-.1);for(let i=0;i<10;i++)S.b(WOOD,-W/2+.5+i,PH+.065,0,.04,.01,D-.2);S.k=0;/* bục gỗ, ván sàn (05/12: mặt sàn, vách hậu, rèm vào lớp sáng ấm bên trong) */
    for(let k=0;k<2;k++)S.b(k?WOODL:WOOD,0,PH*(1-k)/2*.9+.12,D/2+.4+k*.45,3.4-k*.2,PH*(1-k*.5)*.5,.5);/* hai bậc lên ở giữa */
    S.k=8;S.b(RED2,0,PH+2.1,-D/2+.2,W-.6,4.2,.12);/* vách hậu nhung đỏ */for(let i=0;i<14;i++)S.b(i%2?RED:RED2,-W/2+.65+i*.67,PH+2.1,-D/2+.3,.36,4.1,.06);/* nếp rèm */
    for(const sd of [-1,1]){S.k=0;S.b(WOODD,sd*(W/2-.2),PH+2.3,D/2-.3,.35,4.6,.35);S.b(WOODD,sd*(W/2-.2),PH+2.3,-D/2+.3,.35,4.6,.35);S.k=8;S.b(WOOD,sd*(W/2-.15),PH+2.2,0,.12,4.4,D-.6);/* cột, vách hông */
      for(let k=0;k<4;k++)S.b(k%2?RED:RED2,sd*(W/2-.75-k*.32),PH+2.35-k*.12,D/2-.55,.4,4.1-k*.3,.12,0,0,sd*k*.04);S.b(GOLD,sd*(W/2-1.6),PH+1.6,D/2-.5,.5,.06,.18,0,0,sd*.3)}/* rèm vén hai bên, dây vén vàng */
    S.b(RED,0,PH+4.35,D/2-.5,W-.6,.6,.12);for(let i=0;i<12;i++)S.b(RED2,-W/2+.75+i*.78,PH+4.0,D/2-.48,.5,.22,.1,0,0,0);S.k=0;/* diềm rèm trên */
    S.b(WOODD,0,PH+4.75,D/2-.3,W+.3,.3,.4);S.b(WOODD,0,PH+4.75,-D/2+.3,W+.3,.3,.4);
    S.add(G.prism,WOOD,MX(0,PH+4.9,0,W+1.2,1.7,D+.9));S.add(G.prism,SNOW,MX(0,PH+5.06,-.05,W+1.4,1.75,D+.6));for(const sd of [-1,1])S.b(SNOW,sd*(W/2+.55),PH+4.95,0,.6,.22,D+.5);/* mái gỗ, tuyết */
    S.b(WOODL,0,PH+5.25,D/2+.42,3,1.3,.12);S.b(WOODD,0,PH+5.25,D/2+.46,2.6,1.0,.04);/* đầu hồi */
    {const sy=PH+7.0,sz=D/2+.2;for(let i=0;i<5;i++){const a=i/5*Math.PI*2+Math.PI/2,b=a+Math.PI/5;XS.b(GOLD,Math.cos(a)*.38,sy+Math.sin(a)*.38,sz,.22,.62,.12,0,0,a-Math.PI/2);XS.b(GOLD,Math.cos(b)*.18,sy+Math.sin(b)*.18,sz,.2,.2,.13,0,0,b)}XS.add(G.sph,GOLD,MX(0,sy,sz,.24,.24,.1));XL.add(G.sph,'#fff0b0',MX(0,sy,sz+.08,.14,.14,.05))}/* ngôi sao vàng trên đỉnh */
    stringLights(L,-W/2-.6,PH+4.95,D/2+.45,0,PH+6.7,D/2+.45,16,0);stringLights(L,0,PH+6.7,D/2+.45,W/2+.6,PH+4.95,D/2+.45,16,0);stringLights(L,-W/2+.1,PH+4.55,D/2-.05,W/2-.1,PH+4.55,D/2-.05,26,.25);stringLights(L,-W/2,PH+.08,D/2+.05,W/2,PH+.08,D/2+.05,26,0);/* đèn viền mái, xà, mép bục */
    for(let i=0;i<14;i++){const t=i/13,lx=-W/2+.3+t*(W-.6);XS.add(G.ico,PINE,MX(lx,PH+4.62-Math.sin(t*Math.PI)*.25,D/2+.05,.34,.2,.2,0,i,0));if(i%3===1)XS.add(G.sph,RED,MX(lx,PH+4.42-Math.sin(t*Math.PI)*.25,D/2+.15,.1))}/* dây lá thông quả đỏ */
    for(const sd of [-1,1]){S.b('#2a2522',sd*3.6,PH+.65,1.4,.7,1.3,.6);S.add(G.cyl12,'#55504a',MX(sd*3.6,PH+.9,1.71,.2,.02,.2,Math.PI/2,0,0));S.add(G.cyl12,'#55504a',MX(sd*3.6,PH+.4,1.71,.14,.02,.14,Math.PI/2,0,0));/* loa */
      S.add(G.cyl12,'#2a2522',MX(sd*1.1,PH+.75,1.2,.025,1.5,.025));S.add(G.cyl12,'#2a2522',MX(sd*1.1,PH+.03,1.2,.22,.04,.22));S.add(G.sph,'#3a3632',MX(sd*1.1,PH+1.55,1.25,.07,.09,.07));/* micro */
      const px=sd*(W/2+1.1),pz=D/2-.2;S.add(G.cyl12,'#5e3e28',MX(px,.25,pz,.12,.5,.12));for(let k=0;k<3;k++)S.add(G.cone12,PINE,MX(px,.9+k*.55,pz,.85-k*.22,1.1-k*.2,.85-k*.22));S.add(G.cone12,SNOW,MX(px,2.35,pz,.25,.35,.25));
      for(let k=0;k<6;k++){const q=k/6*Math.PI*2;XL.add(G.sphLo,k%2?'#ffd27a':'#ffe8b8',MX(px+Math.cos(q)*(.7-k*.06),.95+k*.27,pz+Math.sin(q)*(.7-k*.06),.06))}/* thông nhỏ có đèn hai góc */
      for(const [gx,gz,gs,gc] of [[.4,.9,.45,RED],[-.3,1.2,.35,'#2f5b48'],[.2,1.5,.3,GOLD]]){const qx=px+gx*sd,qz=pz+gz;XS.b(gc,qx,gs/2,qz,gs,gs,gs,.3);XS.b(GOLD,qx,gs/2,qz,gs+.02,gs+.02,gs*.2,.3)}}/* hộp quà */
    for(const [r,n] of [[5,3],[7.4,4]])for(let i=0;i<n;i++){const th=(i-(n-1)/2)*(r<6?.36:.3),bx=Math.sin(th)*r,bz=D/2+Math.cos(th)*r;S.b('#7a5236',bx,.45,bz,2.2,.1,.5,th);S.b(SNOW,bx,.53,bz,2.1,.05,.45,th);for(const sd of [-1,1])S.b('#5e3e28',bx+Math.cos(th)*sd*.9,.22,bz-Math.sin(th)*sd*.9,.1,.44,.4,th)}/* hai hàng ghế băng xếp vòng cung quay về sân khấu (theo ảnh mẫu) */
    S.reset();L.reset();XS.reset();XL.reset();blockBox(x,z,ry,W/2+.2,D/2+.2);blockBox(x,z,ry,1.8,.5,0,D/2+.6+.45)}
  for(const [lx,lz,c] of [[4.2,.8,'#b8322c'],[4.9,-.4,'#c5a36f'],[-4.2,.6,'#2f5b48']]){const [gx,gz]=archW(lx,lz),y=H(gx,gz);XS.b(c,gx,y+.35,gz,.7,.7,.7,.4);XS.b('#f1eee5',gx,y+.35,gz,.72,.72,.12,.4)}
  // Hồ Trượt Băng theo tấm 04: nhà dịch vụ (trên trái), café kính ven sân (trên phải), góc sưởi (dưới phải), khung đèn trái tim (dưới trái)
  {const x=FIREC.x,z=FIREC.z,y=H(x,z);/* đống lửa quảng trường cây thông (30/11: về chỗ cột biển chỉ đường cũ) */for(let i=0;i<9;i++){const a=i/9*6.28;S.add(G.sph,'#8d8780',MX(x+Math.cos(a)*.75,y+.12,z+Math.sin(a)*.75,.2,.16,.2))}block(x,z,1);S.add(G.cyl12,'#9a7a5a',MX(x,y+.4,z,.5,.8,.5));LA.add(G.cone12,'#ffae4a',MX(x,y+1.05,z,.35,.6,.35));for(const a of [0,2.1,4.2]){const bx=x+Math.cos(a)*2,bz=z+Math.sin(a)*2;S.b('#a07a56',bx,H(bx,bz)+.4,bz,1.6,.12,.5,-a+Math.PI/2)}warm(x,y+1.5,z,6,10)}
  // 28/11 tối: Nhà Ấm tròn thành Rạp Xiếc theo ảnh mẫu người dùng gửi. Giữ khối nhà 12 cạnh tường kính, lầu kính bát giác, chóp xanh và vị trí cũ;
  // thêm cờ đỏ trên chóp, mái nón thành bạt sọc đỏ kem có tuyết phủ mép và đỉnh, biển RẠP XIẾC nền đỏ đô viền bóng đèn, cổng vòm đỏ viền đèn có rèm nhung vén hai bên,
  // vòng nguyệt quế nơ đỏ trên cổng, dây lá thông có đèn dưới mép mái, hai băng rôn lều xiếc bên cửa, rèm đỏ sau ô kính, bậc thềm có dải sáng, hai trống xiếc, hộp quà, thông chậu có đèn.
  // Mọi bóng đèn, dải sáng (XL) và ô kính sáng (L) chỉ bật ở cảnh đêm khi bật Giáng sinh; ban ngày tắt hết.
  const CIRC={};{
    const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
    const star=(g,cx,cy,r,col)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}g.closePath();g.fill()};
    const tent=(g,cx,cy,s,red,cream)=>{g.save();g.translate(cx,cy);g.scale(s,s);g.fillStyle=cream;g.beginPath();g.moveTo(-40,30);g.lineTo(-40,0);g.quadraticCurveTo(-20,-12,0,-38);g.quadraticCurveTo(20,-12,40,0);g.lineTo(40,30);g.closePath();g.fill();
      g.fillStyle=red;for(const k of [-1,1]){g.beginPath();g.moveTo(0,-38);g.quadraticCurveTo(k*12,-14,k*24,-5);g.lineTo(k*24,30);g.lineTo(k*12,30);g.lineTo(k*12,-8);g.closePath();g.fill()}
      g.fillStyle='#3a1012';g.beginPath();g.moveTo(-9,30);g.lineTo(0,8);g.lineTo(9,30);g.fill();g.strokeStyle=cream;g.lineWidth=3;g.beginPath();g.moveTo(0,-38);g.lineTo(0,-54);g.stroke();g.fillStyle=red;g.beginPath();g.moveTo(0,-54);g.lineTo(16,-49);g.lineTo(0,-44);g.fill();g.restore()};
    CIRC.cv=cv;CIRC.star=star;CIRC.tent=tent;
    // biển hiệu: khung đỏ đô bo vỏ sò, viền vàng, lều xiếc, chữ RẠP XIẾC và CIRCUS giữa hai ngôi sao
    CIRC.sign=()=>cv(512,256,(g,w,h)=>{const sh=()=>{g.beginPath();g.moveTo(40,70);g.quadraticCurveTo(40,40,90,40);g.lineTo(190,40);g.quadraticCurveTo(256,-6,322,40);g.lineTo(422,40);g.quadraticCurveTo(472,40,472,70);g.quadraticCurveTo(500,128,472,186);g.quadraticCurveTo(472,216,422,216);g.lineTo(90,216);g.quadraticCurveTo(40,216,40,186);g.quadraticCurveTo(12,128,40,70);g.closePath()};
      sh();g.fillStyle='#d9b26a';g.fill();g.save();g.translate(256,128);g.scale(.94,.9);g.translate(-256,-128);sh();g.fillStyle='#5e1418';g.fill();g.restore();
      tent(g,256,62,.5,'#c23a32','#f4e6c8');g.fillStyle='#f6dfa4';g.textAlign='center';g.font='700 70px Cambria,Noto Serif,Georgia,serif';g.fillText('RẠP XIẾC',256,152);g.font='600 26px Cambria,Noto Serif,Georgia,serif';g.fillText('C I R C U S',256,192);star(g,150,184,11,'#f6dfa4');star(g,362,184,11,'#f6dfa4')});
    // băng rôn đỏ: lều xiếc và ba ngôi sao, viền vàng
    CIRC.banner=()=>cv(128,256,(g,w,h)=>{g.fillStyle='#9e2328';g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h);g.lineTo(w/2,h-26);g.lineTo(0,h);g.fill();g.strokeStyle='#d9b26a';g.lineWidth=5;g.strokeRect(9,9,w-18,h-48);star(g,64,48,14,'#f2d38a');tent(g,64,140,.7,'#c23a32','#f4e6c8');star(g,40,200,9,'#f2d38a');star(g,88,200,9,'#f2d38a')});
    // trống xiếc: thân kem, răng cưa đỏ, viền đỏ trên dưới
    CIRC.drum=()=>{const t=cv(256,64,(g,w,h)=>{g.fillStyle='#f3e8d4';g.fillRect(0,0,w,h);g.fillStyle='#b8262c';g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9);for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*32,h-9);g.lineTo(i*32+16,10);g.lineTo(i*32+32,h-9);g.fill()}});t.wrapS=THREE.RepeatWrapping;return t};
    CIRC.drumMat=null;CIRC.drumGeo=new THREE.CylinderGeometry(1,1,1,16);
    CIRC.drumMesh=(x,y,z,r,h)=>{if(!CIRC.drumMat)CIRC.drumMat=[new THREE.MeshLambertMaterial({map:CIRC.drum()}),new THREE.MeshLambertMaterial({color:'#f6efe2'}),new THREE.MeshLambertMaterial({color:'#f6efe2'})];const m=new THREE.Mesh(CIRC.drumGeo,CIRC.drumMat);m.scale.set(r,h,r);m.position.set(x,y,z);return m};
    // tam giác phẳng cho cờ, cờ đuôi nheo (hai mặt)
    {const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(1,-.5);s.lineTo(0,-1);s.closePath();CIRC.tri=new THREE.ShapeGeometry(s).toNonIndexed();const d=new THREE.Shape();d.moveTo(-.5,0);d.lineTo(.5,0);d.lineTo(0,-1);d.closePath();CIRC.pen=new THREE.ShapeGeometry(d).toNonIndexed();
      const st=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,rr=i%2?.42:1;i?st.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):st.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}st.closePath();CIRC.starG=new THREE.ExtrudeGeometry(st,{depth:.25,bevelEnabled:false}).translate(0,0,-.125).toNonIndexed()}
  }
  {const X=RH.x,Z=RH.z,y=H(X,Z),R0=8,N=12,ry0=Math.atan2(FIRE2.x-X,FIRE2.z-Z)/* 29/11: cửa rạp xiếc quay về đống lửa phía trước như ảnh mẫu */,CR='#b8262c',CRD='#8e1c20',CREAM='#f3e8d4',GOLD='#d9b26a';S.at(X,y,Z,ry0);L.at(X,y,Z,ry0);XS.at(X,y,Z,ry0);XL.at(X,y,Z,ry0);
    S.add(new THREE.CylinderGeometry(R0+.35,R0+.5,.8,N).toNonIndexed(),STONE,MX(0,.4,0,1));
    const ap=R0*Math.cos(Math.PI/N);
    for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2,am=(a0+a1)/2,cw=2*R0*Math.sin(Math.PI/N),px=Math.sin(am)*ap,pz=Math.cos(am)*ap,cs=Math.cos(am),sn=Math.sin(am);
      L.b('#ffd79a',px,2.35,pz,cw-.35,3,.06,am);for(const f of [-.25,.25])S.b('#8a6244',px+cs*f*cw,2.35,pz-sn*f*cw,.06,3,.1,am);S.b('#8a6244',px,2.35,pz,cw-.3,.06,.1,am);S.b('#8a6244',px,1.2,pz,cw-.3,.2,.14,am);
      for(const sd of [-1,1]){const f=sd*(cw/2-.42),o=.05;S.b(CR,px+cs*f+sn*o,2.4,pz-sn*f+cs*o,.34,2.9,.02,am);S.b(GOLD,px+cs*(f-sd*.02)+sn*.07,1.75,pz-sn*(f-sd*.02)+cs*.07,.38,.07,.02,am)}/* rèm nhung đỏ vén hai bên mỗi ô kính, dây vàng */
      if(i){const cx=Math.sin(a0)*R0,cz=Math.cos(a0)*R0;S.add(G.cyl12,'#efe6d6',MX(cx,2.45,cz,.2,3.4,.2))}}/* bỏ cột ngay sau cổng vòm */
    S.add(new THREE.CylinderGeometry(R0+.2,R0+.2,.7,N).toNonIndexed(),CRD,MX(0,4.3,0,1));
    // mái bạt sọc đỏ kem 24 múi, tuyết phủ mép mái và quanh đỉnh
    {const RR=R0+1.6,hh=2.8,NS=24;for(let i=0;i<NS;i++)S.add(new THREE.CylinderGeometry(.01,RR,hh,1,1,true,i/NS*Math.PI*2,Math.PI*2/NS).toNonIndexed(),i%2?CREAM:CR,MX(0,5.95,0,1));
      const rAt=yy=>RR*(7.35-yy)/hh;S.add(new THREE.CylinderGeometry(rAt(4.8)+.12,RR+.14,.22,NS,1,true).toNonIndexed(),SNOW,MX(0,4.69,0,1));S.add(new THREE.CylinderGeometry(RR+.17,RR+.2,.14,NS,1,true).toNonIndexed(),SNOW,MX(0,4.6,0,1));
      S.add(new THREE.CylinderGeometry(.01,rAt(6.75)+.1,.6,NS,1,true).toNonIndexed(),SNOW,MX(0,7.1,0,1));
      for(let i=0;i<(LOW?60:96);i++){const a=i/(LOW?60:96)*Math.PI*2;XL.add(G.sphLo,i%4?'#ffd08a':'#fff0c4',MX(Math.sin(a)*(RR+.12),4.5,Math.cos(a)*(RR+.12),.07))}}/* một hàng bóng đèn ấm viền mép mái */
    S.add(new THREE.CylinderGeometry(1.45,1.45,.3,8).toNonIndexed(),'#2f5a4a',MX(0,6.9,0,1));for(let i=0;i<8;i++){const a=i/8*Math.PI*2,px=Math.sin(a+Math.PI/8)*1.34,pz=Math.cos(a+Math.PI/8)*1.34;L.b('#ffe2a8',px,7.65,pz,.9,1.1,.05,a+Math.PI/8);S.add(G.cyl,'#2f5a4a',MX(Math.sin(a)*1.45,7.65,Math.cos(a)*1.45,.07,1.3,.07))}/* lầu kính bát giác */
    S.add(new THREE.CylinderGeometry(.01,1.95,.9,8).toNonIndexed(),SNOW,MX(0,8.7,0,1));S.add(new THREE.CylinderGeometry(.01,1.1,4.6,8).toNonIndexed(),'#2e7a52',MX(0,10.9,0,1));S.add(G.sph,GOLD,MX(0,13.3,0,.16));S.add(G.cyl,GOLD,MX(0,14.1,0,.03,1.5,.03));/* chóp xanh, cột cờ */
    for(const r of [0,Math.PI])S.add(CIRC.tri,CR,MX(0,14.8,0,.95,.55,1,0,r,0));/* cờ đỏ đuôi nheo trên đỉnh chóp */
    XL.add(G.sph,'#ffe2a8',MX(0,13.3,0,.24));
    // dây lá thông có đèn võng dưới mép mái, nơ đỏ ở mỗi góc
    {const gy=3.98,gr=R0+.42;for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2;garland([Math.sin(a0)*gr,gy,Math.cos(a0)*gr],[Math.sin(a1)*gr,gy,Math.cos(a1)*gr],.3)}}
    // biển hiệu RẠP XIẾC dựng trên mép mái trước cửa, viền bóng đèn
    {const sw=4.4,shh=2.2,sz=R0+1.3,sy=5.75;S.b(CRD,0,sy-.1,sz-.08,sw*.8,shh*.6,.08);for(const sx of [-1.2,1.2])S.b('#5a3a26',sx,sy-.6,sz-.5,.1,1.4,.1,0,.5);
      const m=new THREE.Mesh(new THREE.PlaneGeometry(sw,shh),new THREE.MeshBasicMaterial({map:CIRC.sign(),transparent:true,alphaTest:.5,color:'#e9e2d8'}));m.position.set(0,sy,sz).applyMatrix4(S.T);m.rotation.y=ry0;sc.add(m);
      const E=[[-.92,.36],[-.62,.66],[-.25,.68],[0,.9],[.25,.68],[.62,.66],[.92,.36],[.97,0],[.92,-.36],[.62,-.69],[0,-.69],[-.62,-.69],[-.92,-.36],[-.97,0],[-.92,.36]];
      for(let k=0;k+1<E.length;k++){const [ax,ay]=E[k],[bx,by]=E[k+1],n=Math.max(1,Math.round(Math.hypot((bx-ax)*sw/2,(by-ay)*shh/2)/.3));for(let j=0;j<n;j++){const t=j/n;XL.add(G.sphLo,'#fff0c4',MX((ax+(bx-ax)*t)*sw/2*.97,sy+(ay+(by-ay)*t)*shh/2*.97,sz+.05,.06))}}}
    // cổng vòm đỏ viền bóng đèn, rèm nhung đỏ vén hai bên, khoảng cửa sáng ấm, vòng nguyệt quế nơ đỏ phía trên
    {const zf=R0+.32,hw=1.3,ph=2.0,ar=hw;S.b(CRD,0,1.9,ap+.12,2.5,3.6,.12);L.b('#ffcf86',0,1.55,ap+.2,2.3,2.3,.04);
      for(const sx of [-1,1]){S.b(CR,sx*(hw+.15),.8+ph/2,zf,.36,ph,.6);S.b(GOLD,sx*(hw+.15),.85,zf,.42,.1,.64);for(let j=0;j<7;j++)XL.add(G.sphLo,'#fff0c4',MX(sx*(hw-.05),.95+j*ph/7,zf+.31,.055))}
      for(let k=0;k<10;k++){const a=k/9*Math.PI,a2=(k+.5)/9*Math.PI;S.b(CR,Math.cos(a2)*(ar+.15),.8+ph+Math.sin(a2)*(ar+.15),zf,.48,.32,.5,0,0,a2+Math.PI/2);XL.add(G.sphLo,'#fff0c4',MX(Math.cos(a)*(ar-.03),.8+ph+Math.sin(a)*(ar-.03),zf+.31,.055))}
      for(const sx of [-1,1]){for(let j=0;j<6;j++){const t=j/5,w=.62-Math.sin(t*Math.PI)*.34+(t>.6?(t-.6)*.5:0);S.b(j%2?CR:'#a51f26',sx*(hw-.18-w/2+.12),.85+ph+.75-t*(ph+.75),zf+.2,w,(ph+.75)/5.6,.06)}S.b(GOLD,sx*(hw-.34),1.65,zf+.25,.14,.12,.08)}
      for(let i=0;i<14;i++){const a=i/14*Math.PI*2;S.add(G.ico,i%2?GL1:GL2,MX(Math.cos(a)*.42,4.15+Math.sin(a)*.42,zf+.4,.15,.13,.15,i,i*.7,0));if(i%3===0)S.add(G.sphLo,BERRY,MX(Math.cos(a)*.42,4.15+Math.sin(a)*.42,zf+.52,.06));if(i%2)XL.add(G.sphLo,'#ffd08a',MX(Math.cos(a)*.42,4.15+Math.sin(a)*.42,zf+.54,.045))}redBow(0,3.8,zf+.56)}
    // hai băng rôn đỏ treo bên cửa
    {const bt=CIRC.banner(),bm=new THREE.MeshLambertMaterial({map:bt,transparent:true,alphaTest:.5});for(const sd of [-1,1]){const am=sd*Math.PI*1.5/N,m=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.9),bm);m.position.set(Math.sin(am)*(ap+.14),2.7,Math.cos(am)*(ap+.14)).applyMatrix4(S.T);m.rotation.y=ry0+am;sc.add(m);S.b(GOLD,Math.sin(am)*(ap+.14),3.68,Math.cos(am)*(ap+.14),1.1,.05,.05,am)}}
    // bậc thềm có dải sáng ở mép bậc
    for(let k=0;k<3;k++){S.b('#a9b0b9',0,.62-k*.2,R0+.7+k*.45,2.6,.2,.45);stripLine([-1.28,.72-k*.2,R0+.93+k*.45],[1.28,.72-k*.2,R0+.93+k*.45],.04,'#ffe0a0')}
    // hai trống xiếc đỏ kem, hộp quà, thông chậu có đèn hai bên thềm
    for(const sx of [-1,1]){const p=new THREE.Vector3(sx*2.2,.42,R0+1.15).applyMatrix4(S.T);sc.add(CIRC.drumMesh(p.x,p.y,p.z,.55,.84));block(p.x,p.z,.6);
      for(const [gx,gz,c,s] of [[sx*2.95,R0+1.6,'#2f6a44',.42],[sx*2.85,R0+2.2,CR,.34]]){S.b(c,gx,s/2,gz,s,s,s,.3*sx);S.b(GOLD,gx,s/2,gz,s+.02,s+.02,.07,.3*sx);S.b(GOLD,gx,s+.04,gz,.18,.08,.18,.3*sx)}
      potPine(sx*3.9,R0+1.1);potPine(sx*5.6,R0+.4)}
    for(const [a,r,kind] of [[.6,12,'b'],[-.6,12,'b'],[1.9,12.5,'t'],[2.5,13,'t'],[-2.2,12.5,'t']]){const bx=Math.sin(a)*r,bz=Math.cos(a)*r,br=a+Math.PI;
      if(kind==='b'){S.b('#a07a56',bx,.45,bz,1.9,.1,.5,br);S.b(SNOW,bx,.53,bz,1.8,.05,.45,br);S.b('#a07a56',bx,.8,bz-.0,1.9,.5,.08,br)}
      else{S.b('#a07a56',bx,.78,bz,1.9,.08,.9,br);for(const sd of [-.75,.75])S.b('#a07a56',bx+Math.cos(br)*0+Math.sin(br)*sd,.42,bz+Math.cos(br)*sd,1.9,.07,.3,br);S.b(SNOW,bx,.84,bz,1.8,.04,.8,br)}}/* ghế băng, bàn dã ngoại */
    S.reset();L.reset();XS.reset();XL.reset();block(X,Z,R0+.7);warmH(X,y+2.5,Z,10,20)}
  // ---------- Chòi lửa: lều kota nướng kiểu Lapland (grillikota) ở chân đồi chùa ----------
  // theo lều kota thật: thân tám cạnh ghép gỗ khúc nằm ngang, mái chóp tám mặt dốc lợp ván (phủ tuyết), ống khói kim loại giữa đỉnh mái, cửa gỗ một cánh, ô cửa sổ nhỏ ở vài mặt, củi xếp bên hông
  {const {x,z,R,ry}=KOTA,y=H(x,z),a=R*Math.cos(Math.PI/8),L8=2*R*Math.sin(Math.PI/8),hw=2.15,rh=3.3,LOG=['#8a5e3a','#7a5032','#93663f'];S.at(x,y,z,ry);L.at(x,y,z,ry);
    S.add(new THREE.CylinderGeometry(R+.35,R+.45,.3,8).toNonIndexed(),'#8c96a2',MX(0,.12,0,1,1,1,0,Math.PI/8,0));/* bệ đá */
    for(let k=0;k<8;k++){const f=k*Math.PI/4,cx=Math.sin(f)*a,cz=Math.cos(f)*a;for(let i=0;i<8;i++){const yy=.4+i*.235;S.add(G.cyl12,LOG[(i+k)%3],MX(cx,yy,cz,.13,L8+.3,.13,0,f,Math.PI/2))}/* khúc gỗ tròn nằm ngang, đầu khúc chìa ra ở góc */
      if(k===3||k===5||k===6){L.b('#ffcf8a',Math.sin(f)*(a+.09),1.35,Math.cos(f)*(a+.09),.62,.5,.04,0,f,0);for(const [w,h2,dy] of [[.74,.07,.29],[.74,.07,-.29]])S.b('#5a3c26',Math.sin(f)*(a+.13),1.35+dy,Math.cos(f)*(a+.13),w,h2,.08,0,f,0);for(const dx of [-.34,0,.34])S.b('#5a3c26',Math.sin(f)*(a+.13)+Math.cos(f)*dx,1.35,Math.cos(f)*(a+.13)-Math.sin(f)*dx,.06,.62,.08,0,f,0)}}
    S.b('#4e3424',0,1.12,a+.12,1.0,1.85,.1);for(const dx of [-.56,.56])S.b('#3e2a1c',dx,1.12,a+.15,.12,1.95,.14);S.b('#3e2a1c',0,2.08,a+.15,1.24,.12,.14);S.add(G.sphLo,'#c9a24a',MX(.33,1.1,a+.2,.05));L.b('#ffcf8a',0,1.8,a+.18,.6,.18,.02);/* cửa gỗ, ô kính trên cửa */
    S.b('#9aa3ad',0,.18,a+.9,1.6,.16,1.1);/* bậc đá trước cửa */
    S.add(new THREE.ConeGeometry(R+.75,rh,8).toNonIndexed(),'#4a3a30',MX(0,hw+rh/2,0,1,1,1,0,Math.PI/8,0));S.add(new THREE.ConeGeometry(R+.7,rh*.93,8).toNonIndexed(),SNOW,MX(0,hw+rh/2+.2,0,1,1,1,0,Math.PI/8,0));/* mái chóp lợp ván, tuyết phủ */
    S.add(G.cyl12,'#2b2c2e',MX(0,hw+rh+.35,0,.17,1.4,.17));S.add(G.cone,'#2b2c2e',MX(0,hw+rh+1.15,0,.36,.3,.36));S.add(G.cyl12,SNOW,MX(0,hw+rh+1.32,0,.3,.06,.3));/* ống khói giữa đỉnh mái */
    for(let i=0;i<4;i++)for(let j=0;j<5-i%2;j++)S.add(G.cyl12,j%2?'#a07a56':'#8f6a48',MX(-a*.75+Math.cos(Math.PI/4)*0-1.3,.3+i*.26,a*.45+(j-2)*.27+(i%2)*.13,.12,.9,.12,Math.PI/2,0,0));S.b(SNOW,-a*.75-1.3,1.36,a*.45,1,.08,1.5);/* củi xếp bên hông, mái tuyết */
    S.reset();L.reset();block(x,z,R+.5);
    {const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.fillStyle='#5e4128';g.fillRect(0,0,256,96);g.strokeStyle='#d9b77e';g.lineWidth=5;g.strokeRect(5,5,246,86);g.fillStyle='#f6efe2';g.font='600 46px Cambria,Noto Serif,Georgia,serif';g.textAlign='center';g.fillText('Chòi Lửa',128,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
      const m=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.42),new THREE.MeshLambertMaterial({map:t}));m.position.set(x+Math.sin(ry)*(a+.24),y+2.42,z+Math.cos(ry)*(a+.24));m.rotation.y=ry;sc.add(m)}}{const fx=FIRE2.x,fz=FIRE2.z,y=H(fx,fz);const fire=new THREE.Group();const fl=new THREE.Mesh(new THREE.ConeGeometry(.35,1,7),new THREE.MeshBasicMaterial({color:'#ffae4a',fog:false}));fl.position.y=.6;fire.add(fl);
    for(let i=0;i<8;i++){const a=i/8*6.28;S.add(G.sph,'#5e5a56',MX(fx+Math.cos(a)*1,y+.1,fz+Math.sin(a)*1,.2,.15,.2))}fire.position.set(fx,y,fz);sc.add(fire);block(fx,fz,1.3);var fireFl=fl;var fireLight=warm(fx,y+1.2,fz,14,14);
    for(const a of [0.6,1.57,2.6,3.6,4.6,5.6])S.b('#7a5a3e',fx+Math.cos(a)*2.6,y+.35,fz+Math.sin(a)*2.6,1.4,.3,.4,-a+Math.PI/2)}
  // người tuyết nhỏ bên cổng đỏ (vẽ lại 28/11): mắt than, má hồng, miệng cười, mũi cà rốt, cúc áo, tay cành cây vẫy chào, khăn len đỏ sọc trắng có đuôi, mũ len xanh quả bông, găng đỏ; quay mặt về hồ trượt băng
  {const [sx,sz]=archW(3.7,1.8),y=H(sx,sz),k=1.2;S.at(sx,y,sz,ARCH.ry);
    S.add(G.sph,SNOW,MX(0,.7*k,0,.9*k,.82*k,.9*k));S.add(G.sph,SNOW,MX(0,1.82*k,0,.62*k));S.add(G.sph,SNOW,MX(0,2.68*k,0,.44*k));S.add(G.cyl12,SNOW,MX(0,.06,0,1.1*k,.12,1.1*k));
    for(const ex of [-.15,.15]){S.add(G.sph,'#1e1c1a',MX(ex*k,2.8*k,.39*k,.055*k));S.add(G.sph,'#e8a1a0',MX(ex*1.7*k,2.62*k,.36*k,.07*k,.045*k,.03*k))}S.add(G.cone,'#e07a3a',MX(0,2.68*k,.62*k,.07*k,.44*k,.07*k,Math.PI/2,0,0));
    for(let i=0;i<5;i++){const t=(i-2)/2*.55;S.add(G.sph,'#1e1c1a',MX(Math.sin(t)*.22*k,2.54*k-Math.cos(t)*.06*k+.04*k,.4*k-Math.abs(t)*.03*k,.03*k))}
    for(const [h,zz] of [[1.62,.6],[1.86,.62],[2.08,.58],[1.05,.86],[.7,.9]])S.add(G.sph,'#1e1c1a',MX(0,h*k,zz*k,.05*k));
    S.add(G.cyl12,'#b8322c',MX(0,2.3*k,0,.5*k,.17*k,.5*k));for(const yy of [2.26,2.34])S.add(G.cyl12,'#f4efe6',MX(0,yy*k,0,.505*k,.025*k,.505*k));S.b('#b8322c',-.22*k,1.98*k,.44*k,.17*k,.62*k,.06*k,.12,0,-.2);for(const yy of [1.85,1.75])S.b('#f4efe6',-.23*k-(2.0-yy)*.07*k,yy*k,.47*k,.18*k,.035*k,.065*k,.12,0,-.2);
    S.add(G.cyl12,'#5e4330',MX(-.95*k,2.0*k,0,.03*k,.95*k,.03*k,0,0,1.0));S.add(G.cyl12,'#5e4330',MX(.9*k,2.35*k,0,.03*k,.95*k,.03*k,0,0,-.55));S.add(G.cyl12,'#5e4330',MX(1.05*k,2.85*k,.02*k,.02*k,.3*k,.02*k,0,0,.3));/* một tay buông, một tay vẫy */
    S.add(G.sph,'#b8322c',MX(-1.37*k,2.27*k,0,.11*k));S.add(G.sph,'#b8322c',MX(1.15*k,2.78*k,0,.11*k));
    S.add(G.sph,'#3d6fb0',MX(0,2.98*k,0,.42*k,.3*k,.42*k));S.add(G.cyl12,'#f4efe6',MX(0,2.96*k,0,.43*k,.09*k,.43*k));for(let i=0;i<6;i++){const a=i/6*Math.PI*2;S.add(G.sphLo,'#f4efe6',MX(Math.sin(a)*.3*k,3.12*k,Math.cos(a)*.3*k,.035*k))}S.add(G.sph,'#f4efe6',MX(0,3.3*k,0,.13*k));
    S.reset();block(sx,sz,1*k)}
  // 29/11 (người dùng chọn hình 2): Cây thông ước nguyện dạng xoắn ốc ánh sáng thay người tuyết lớn giữa hội chợ: trụ vàng mảnh, dây vàng xoắn đều thu nhỏ dần lên đỉnh, đèn vàng ấm dọc dây, ngôi sao sáng dịu trên đỉnh; bệ trắng hai bậc viền sáng, hộp quà trắng vàng. Thẻ ước nguyện treo trên các vòng xoắn (vẽ ở phần hoạt động). Không đèn lồng
  {const X=SNOWMAN.x,Z=SNOWMAN.z,y=H(X,Z),base=y+WT.base,h=WT.h,hs=i=>{const v=Math.sin(i*91.7+17.3)*43758.5453;return v-Math.floor(v)},GLD='#e2c07a';
    S.add(G.cyl12,'#ece7df',MX(X,y+.16,Z,4.6,.32,4.6));S.add(G.cyl12,'#f6f2ec',MX(X,y+.47,Z,3.7,.3,3.7));S.add(G.cyl12,'#ddd6cb',MX(X,y+.02,Z,4.75,.04,4.75));/* bệ trắng hai bậc */
    {const t0=LA.T;LA.T=I4;for(const [r,yy] of [[4.62,y+.32],[3.72,y+.62]])LA.add(new THREE.TorusGeometry(r,.055,6,96).rotateX(Math.PI/2).toNonIndexed(),'#ffcf7a',MX(X,yy,Z,1));LA.T=t0}/* viền sáng mép hai bậc */
    S.add(G.cyl12,'#e6c886',MX(X,base+(h-.4)/2,Z,.05,h-.4,.05));S.add(G.cyl12,'#e6c886',MX(X,base+.06,Z,.35,.12,.35));/* trụ vàng mảnh, đế trụ */
    const TURNS=13,U0=.25,U1=h-.75,hp=t=>{const u=U0+t*(U1-U0),r=WT.sr(u),a=t*TURNS*Math.PI*2+FA;return new THREE.Vector3(X+Math.cos(a)*r,base+u,Z+Math.sin(a)*r)};
    class Helix extends THREE.Curve{getPoint(t,o){return (o||new THREE.Vector3()).copy(hp(t))}}const hx=new Helix(),seg=LOW?520:1100;
    {const t0=S.T;S.T=I4;S.add(new THREE.TubeGeometry(hx,seg,.034,5,false).toNonIndexed(),GLD,I4);S.T=t0}{const t0=LA.T;LA.T=I4;LA.add(new THREE.TubeGeometry(hx,seg,.05,5,false).toNonIndexed(),'#ffc865',I4);LA.T=t0}/* dây vàng xoắn: ban ngày là dây kim loại, bật Giáng sinh thì cả dây sáng ấm */
    {const n=LOW?260:520;for(let i=0;i<n;i++){const p=hp((i+.5)/n);LA.add(G.sphLo,i%5===0?'#fff4dc':i%3?'#ffd98a':'#ffe7b0',MX(p.x,p.y,p.z,i%5===0?.05:.036))}}/* đèn vàng ấm lấp lánh dọc dây */
    {const RG=5.0,ns=LOW?12:18,nb=LOW?16:26,top=new THREE.Vector3(X,base+h-.3,Z);for(let k=0;k<ns;k++){const a=FA+(k+.5)/ns*Math.PI*2,bx=X+Math.cos(a)*RG,bz=Z+Math.sin(a)*RG,by=y+.06,d=new THREE.Vector3(bx-top.x,by-top.y,bz-top.z),L2=d.length();
      LA.add(G.cyl,'#ffcf7a',new THREE.Matrix4().compose(new THREE.Vector3((top.x+bx)/2,(top.y+by)/2,(top.z+bz)/2),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()),new THREE.Vector3(.012,L2,.012)));/* sợi dây mảnh */
      for(let i=1;i<=nb;i++){const t=i/(nb+1);LA.add(G.sphLo,i%4?'#ffdc94':'#fff3d6',MX(top.x+d.x*t,top.y+d.y*t,top.z+d.z*t,.034))}}
     const t0=LA.T;LA.T=I4;LA.add(new THREE.TorusGeometry(RG,.05,6,120).rotateX(Math.PI/2).toNonIndexed(),'#ffd88f',MX(X,y+.06,Z,1));LA.T=t0}/* 29/11 tối (người dùng gửi ảnh): dây đèn chấm nhỏ chạy thẳng từ ngôi sao xuống vòng sáng ngoài cùng trên mặt đất, thành hình nón ánh sáng */
    {const sh=new THREE.Shape();for(let k=0;k<10;k++){const a=Math.PI/2+k*Math.PI/5,r=k%2?.26:.64;k?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}sh.closePath();
      const sg=new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:1}).translate(0,0,-.05).toNonIndexed(),sy=base+h-.15,sry=Math.atan2(FD[0],FD[1]);
      S.add(sg,'#e8b44a',MX(X,sy,Z,1,1,1,0,sry,0));LA.add(sg,'#ffd46a',MX(X,sy,Z,1.06,1.06,1.2,0,sry,0));LA.add(G.sphLo,'#ffe7a8',MX(X,sy,Z,.24))}/* ngôi sao năm cánh trên đỉnh, quay về phía cổng. 12/12 (người dùng gửi ảnh mẫu): sao vàng ấm, to hơn */
    /* 12/12 (người dùng gửi ảnh mẫu "trang trí lại cây thông ước nguyện cho đẹp"): hộp quà đứng thẳng trên bậc trên (trước đây hộp bị nghiêng), quả châu treo dưới vòng xoắn.
       Cùng ngày người dùng dặn bỏ các chi tiết xanh đỏ (lá thông, quả đỏ, châu đỏ), quà về màu trắng vàng như cũ: cây giữ một tông vàng ấm. Trang trí ở lớp thường (S) nên lúc nào cũng có, như đèn của cây */
    const BOWL=new THREE.TorusGeometry(1,.5,6,12).toNonIndexed();
    {const gf=(x,yy,z,sz,c,rb,a)=>{const hh=sz*.9;S.b(c,x,yy+hh/2,z,sz,hh,sz,a);S.b(rb,x,yy+hh/2,z,sz+.02,hh+.02,sz*.16,a);S.b(rb,x,yy+hh/2,z,sz*.16,hh+.02,sz+.02,a);
        const sn=Math.sin(a),cs=Math.cos(a),bs=sz*.22;for(const d of [-1,1])S.add(BOWL,rb,MX(x+cs*d*bs*.85,yy+hh+bs*.45,z-sn*d*bs*.85,bs,bs*.75,bs*.7,0,a,-d*.5));S.add(G.sphLo,rb,MX(x,yy+hh+bs*.3,z,bs*.4))};
      [[-.7,2.75,.7,0],[-.25,3.05,.48,1],[.3,2.95,.6,0],[.75,2.7,.45,1],[1.6,2.85,.55,0],[-1.55,2.9,.5,1],[2.7,2.6,.62,0],[-2.7,2.65,.5,1]].forEach(([q,rr,sz,w],i)=>{const a=FA+q,x=X+Math.cos(a)*rr,z=Z+Math.sin(a)*rr;gf(x,y+.62,z,sz,w?'#f6f1e6':'#d9b56a',w?'#d9b56a':'#f6f1e6',a+hs(i)*.6)});
      }/* 12/12 (người dùng: bỏ chi tiết xanh đỏ, quà màu vàng như cũ): hộp quà trắng, vàng có nơ trên bậc trên, đứng thẳng */
    {const nb=LOW?14:24;for(let i=0;i<nb;i++){const t=.06+.86*((i*.618034)%1),p=hp(t),L=.18+hs(i+5)*.12,r=.11+hs(i+9)*.05;S.add(G.cyl,'#c9a25a',MX(p.x,p.y-L/2,p.z,.008,L,.008));S.add(G.sph,i%2?'#e6e9ee':'#e2c07a',MX(p.x,p.y-L-r,p.z,r));S.add(G.cyl,'#c9a25a',MX(p.x,p.y-L+.01,p.z,.035,.05,.035))}}/* quả châu vàng, bạc treo dưới vòng xoắn (12/12: bỏ châu đỏ theo lời người dùng) */
    warm(X+FD[0]*5,y+3,Z+FD[1]*5,12,16)/* 29/11 (người dùng dặn): Cây thông ước nguyện lúc nào cũng bật đèn, kể cả ban ngày: đèn xoắn, dây đèn, viền bệ, ngôi sao vào lớp luôn sáng (LA), ánh ấm không tắt theo chế độ */;block(X,Z,4.7)}
  /* 29/11: đống cầu tuyết, hộp quà và người tuyết nhỏ cũ ở SMB thay bằng khu đắp người tuyết theo ảnh mẫu (smKit) */
  {const n=56,GA=RGA,pt=i=>{const a=i/n*Math.PI*2,k=RSH(a);return [RINK.x+Math.cos(a)*(RINK.rx*k+1),RINK.z+Math.sin(a)*(RINK.rz*k+1)]};
    for(let i=0;i<96;i++){const a=i/96*Math.PI*2,x=RINK.x+Math.cos(a)*(RINK.rx+.45),z=RINK.z+Math.sin(a)*(RINK.rz+.45);S.b(SNOW,x,H(x,z)+.08,z,.9,.22,1.05,-a)}/* gờ tuyết ôm viền sân */block(RINK.x,RINK.z,RINK.rx+1.5);/* 28/11: mặt sân băng là vật cản khi đi bộ, đi vòng qua hàng rào; chỉ vào sân bằng hoạt động trượt băng *//* sân trượt băng: hàng rào gỗ + đèn */
    for(let i=0;i<n;i++){const am=(i+.5)/n*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(am-GA),Math.cos(am-GA)))<.17)continue;const [x0,z0]=pt(i),[x1,z1]=pt(i+1),mx=(x0+x1)/2,mz=(z0+z1)/2,ln=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(-(z1-z0),x1-x0),y=H(mx,mz);
      S.b('#9a7454',mx,y+.72,mz,ln,.12,.09,ry);S.b('#9a7454',mx,y+.38,mz,ln,.1,.08,ry);S.b(SNOW,mx,y+.8,mz,ln,.04,.12,ry);S.b('#7a5a40',x0,y+.48,z0,.16,.96,.16);S.add(G.sph,SNOW,MX(x0,y+1,z0,.13,.08,.13))}/* hàng rào gỗ thấp, đầu cọc và thanh trên phủ tuyết (theo ảnh mẫu, không đèn) */
    {const R0=RINK.rx+1,gx=RINK.x+Math.cos(GA)*R0,gz=RINK.z+Math.sin(GA)*R0,y=H(gx,gz),ry=Math.atan2(Math.cos(GA),Math.sin(GA)),W=3.6,WOOD='#8a5e3c',WOODD='#6a4630';S.at(gx,y,gz,ry);
      for(const sd of [-1,1]){S.b(WOODD,sd*W/2,1.4,0,.28,2.8,.28);S.b(WOOD,sd*W/2,.12,0,.42,.24,.42);S.b(WOODD,sd*(W/2-.35),2.45,0,.7,.12,.12,0,0,sd*.6)}/* hai cột, giằng chéo */
      S.b(WOOD,0,2.85,0,W+.5,.24,.36);S.add(G.prism,WOODD,MX(0,3.35,0,W+.9,.85,1.5));S.add(G.prism,SNOW,MX(0,3.48,0,W+1.05,.85,1.35));for(const sd of [-1,1])S.b(SNOW,sd*(W/2+.42),3.02,0,.3,.12,1.4);/* mái gỗ phủ tuyết */
      S.b(WOOD,0,3.3,.74,1.6,.62,.06);S.reset();
      const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.translate(64,64);g.strokeStyle='#fff6d8';g.lineCap='round';g.shadowColor='#ffe08a';g.shadowBlur=10;for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.lineWidth=6;g.beginPath();g.moveTo(0,0);g.lineTo(0,-46);g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(0,-24);g.lineTo(-12,-36);g.moveTo(0,-24);g.lineTo(12,-36);g.stroke()}
      const em=new THREE.Mesh(new THREE.PlaneGeometry(.56,.56),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,toneMapped:false}));em.position.set(gx+Math.sin(ry)*.78,y+3.3,gz+Math.cos(ry)*.78);em.rotation.y=ry;sc.add(em);/* biểu tượng bông tuyết sáng trên đầu hồi cổng */
      for(const sd of [-1,1]){const c=Math.cos(ry),sn=Math.sin(ry);block(gx+c*sd*W/2,gz-sn*sd*W/2,.3)}}
    const BERRY='#c22c2c',PINE='#2e5a48',bush=(a,r,k)=>{const x=RINK.x+Math.cos(a)*r,z=RINK.z+Math.sin(a)*r,y=H(x,z);S.add(G.sph,'#3f6b52',MX(x,y+.3*k,z,.75*k,.5*k,.7*k));S.add(G.sph,SNOW,MX(x,y+.52*k,z,.7*k,.32*k,.66*k));for(let j=0;j<6;j++){const q=j*1.9+a*3;S.add(G.sphLo,BERRY,MX(x+Math.cos(q)*.6*k,y+.36*k+(j%2)*.14,z+Math.sin(q)*.56*k,.11))}};
    const mini=(a,r,h)=>{const x=RINK.x+Math.cos(a)*r,z=RINK.z+Math.sin(a)*r,y=H(x,z);S.add(G.cyl12,'#5e3e28',MX(x,y+.3,z,.14,.6,.14));for(let k=0;k<3;k++){S.add(G.cone12,PINE,MX(x,y+.7+k*h*.24,z,(h*.32)*(1-k*.25),h*.36,(h*.32)*(1-k*.25)));S.add(G.cone12,SNOW,MX(x,y+.86+k*h*.24,z,(h*.2)*(1-k*.25),h*.12,(h*.2)*(1-k*.25)))}for(let j=0;j<5;j++){const q=j*1.3;XS.add(G.sphLo,j%2?BERRY:'#d6b04a',MX(x+Math.cos(q)*h*.22,y+.9+j*h*.12,z+Math.sin(q)*h*.22,.08))}block(x,z,.6)};
    for(const [o,r,k] of [[.45,RINK.rx+2.1,1],[.7,RINK.rx+2.3,.8],[-.45,RINK.rx+2.1,.9],[2.5,RINK.rx+2.2,1.1],[2.8,RINK.rx+2.0,.9],[3.6,RINK.rx+2.2,1],[4.6,RINK.rx+2.1,.85],[5.0,RINK.rx+2.3,1]])bush(GA+o,r,k);/* bụi cây phủ tuyết điểm quả đỏ quanh rào */
    for(const [o,h] of [[.95,3.2],[3.15,3.6],[-1.4,3.0]])mini(GA+o,RINK.rx+3,h);/* vài cây thông nhỏ trang trí */}
  // Người trượt băng làm cảnh: một dáng người áo ấm lướt chậm theo vòng trên sân (không chặn lối, khách vẫn tự trượt được)
  const SKATERS=[];{const cols=[['#b8322c','#2b3440'],['#3d6fb0','#2b3440'],['#d9c3a0','#3a3230'],['#c86a3a','#2b3440']];for(let i=0;i<0;i++){/* 29/11 tối (người dùng dặn): bỏ hẳn người trượt băng làm cảnh, sân chỉ có khách thật */const g=new THREE.Group(),[c1,c2]=cols[i],m=c=>new THREE.MeshLambertMaterial({color:c}),body=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.75,10),m(c1));body.position.y=1.15;g.add(body);
      const h=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),m('#f0d2b4'));h.position.y=1.7;g.add(h);const hat=new THREE.Mesh(new THREE.SphereGeometry(.18,10,6,0,Math.PI*2,0,Math.PI/2),m(i%2?'#efe6d6':'#8c2f2a'));hat.position.y=1.74;g.add(hat);
      for(const sd of [-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.8,6),m(c2));l.position.set(sd*.12,.42,0);l.userData.leg=sd;g.add(l);const a=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.6,6),m(c1));a.position.set(sd*.32,1.2,0);a.rotation.z=sd*.7;g.add(a)}
      if(i===3)g.scale.setScalar(.72);/* một em bé */g.userData={r:[6.6,4.4,7.4,6.2][i],w:[.22,-.28,.18,.24][i],ph:i*1.7};sc.add(g);SKATERS.push(g)}}
  const skatersTick=t=>{for(const g of SKATERS){const {r,w,ph}=g.userData,a=ph+t*w,dir=Math.sign(w);g.position.set(RINK.x+Math.cos(a)*r,.05,RINK.z+Math.sin(a)*r);g.rotation.y=Math.atan2(-Math.sin(a)*dir,Math.cos(a)*dir);g.rotation.z=-dir*.08;for(const o of g.children)if(o.userData.leg)o.rotation.x=Math.sin(t*2.2+ph+o.userData.leg)*.35}};
  // ---------- 1 Rừng Kính: lều kính vòm dọc bờ bắc Hồ Băng ----------
  // lều kính vòm trắc địa (khung tam giác) trên sàn gỗ sát bờ hồ, bên trong đèn vàng ấm, bậc thềm, ghế gỗ phủ tuyết (theo ảnh mẫu 27/11)
  const glassMat=new THREE.MeshPhongMaterial({color:'#4a6588',specular:'#ffffff',shininess:120,transparent:true,opacity:.1,/* 28/11: kính trong hơn, không phủ màu xám lên trời đêm */depthWrite:false,side:THREE.DoubleSide});
  const glowMat=new THREE.MeshBasicMaterial({color:'#ffb866',transparent:true,opacity:.22,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,fog:false});
  // 3 lều ngắm cực quang theo bộ thiết kế Rừng Kính: vòm kính khung tối, vách sau gỗ sồi, sàn gỗ, nội thất ấm (Lều Rừng Thông · Lều Đồi Tuyết · Lều Bờ Hồ)
  const DR=4,RIB='#33383d',geo=new THREE.SphereGeometry(DR,28,12,0,Math.PI*2,0,Math.PI/2).toNonIndexed();
  const ribM=new THREE.TorusGeometry(DR+.03,.055,4,28,Math.PI).toNonIndexed(),ribR=[[.0,1],[.5,Math.cos(Math.PI/6)],[.966,.26]].map(([sy,cr])=>[sy*DR,new THREE.TorusGeometry(DR*cr+.03,.05,4,36).rotateX(Math.PI/2).toNonIndexed()]);
  const glassB=new Batch(),glowB=new Batch();
  IGLOOS.forEach(([x,z],idx)=>{const y=H(x,z)+.5,r=DR,ry=Math.atan2(LAKE.x-x,LAKE.z-z);S.at(x,y,z,ry);L.at(x,y,z,ry);
    // Lều Kính Tròn (tấm mới): vòm kính trọn vẹn, khung mảnh tối chia múi, vòng nhỏ ở đỉnh, sàn gỗ tròn sáng màu, bậc thềm rộng; bên trong tối giản
    S.add(G.cyl12,'#8d8a85',MX(0,-.55,0,r+1.5,.5,r+1.5));S.add(G.cyl12,OAK,MX(0,-.2,0,r+1.3,.5,r+1.3));S.add(G.cyl12,'#d8b48a',MX(0,.04,0,r+1.25,.04,r+1.25));
    for(let k=0;k<6;k++)S.add(ribM,RIB,MX(0,.06,0,1,1,1,0,k*Math.PI/6,0));for(const [ry2,rg] of ribR)S.add(rg,RIB,MX(0,.06+ry2,0,1));S.add(G.cyl12,'#5c6066',MX(0,r+.02,0,.28,.08,.28));/* khung, vòng đỉnh nhỏ để nằm ngửa vẫn thấy trời đỉnh đầu */
    S.add(G.cyl12,'#e9e2d6',MX(0,.08,-.3,2.1,.04,2.1));/* thảm tròn */
    S.b('#b8906a',0,.4,-1.3,2.6,.35,2.2);S.b(IVORY,0,.68,-1.3,2.4,.25,2.0);S.b(IVORY,-.6,.88,-2.2,.8,.22,.4);S.b(IVORY,.6,.88,-2.2,.8,.22,.4);S.b('#d5c7ad',0,.83,-.6,2.45,.06,.7);S.b('#b8906a',0,1.1,-2.45,2.7,1.3,.15);/* giường lớn */
    for(const sx of [-1.75,1.75]){S.add(G.cyl12,OAK,MX(sx,.35,-2.1,.3,.6,.3));L.add(G.sph,'#ffcf86',MX(sx,.85,-2.1,.15))}/* bàn nhỏ, đèn bàn */
    S.b('#d5c7ad',1.7,.45,.9,.9,.5,.85);S.b('#d5c7ad',1.95,.85,.9,.15,.6,.85);S.add(G.cyl12,OAK,MX(.7,.4,1.1,.35,.5,.35));/* ghế bành, bàn trà */
    for(const sx of [-1,1])S.b('#f4f1ea',sx*2.9,1.6,-1.6,.12,2.6,.7,sx*.5);/* rèm trắng mỏng vén hai bên */
    for(let i=0;i<3;i++)S.b(OAK,0,-.25-i*.22,r+1.55+i*.5,3.6-i*.1,.22,.6);/* bậc thềm rộng */
    L.add(G.sph,'#ffe2b0',MX(0,2.6,-.6,.16));
    S.reset();L.reset();
    glassB.T=MX(x,y+.06,z,1);glassB.add(geo,'#ffffff',new THREE.Matrix4());glowB.T=MX(x,y+.06,z,1);glowB.add(geo,'#ffffff',MX(0,0,0,.96));
    if(idx===1){const [lx,lz]=toLake([x,z],1);const dx=lx-x,dz=lz-z;for(let k=0;k<5;k++){/* 29/11: bậc đá dừng ở mép đường đá ven hồ */const sx=x+dx*(r+2.6+k*.85),sz=z+dz*(r+2.6+k*.85),sy=H(sx,sz);S.b('#9aa2ac',sx,sy+.12,sz,2.2,.3,1,Math.atan2(-dz,dx)+Math.PI/2);if(k%3===1){lantern(sx+dz*1.6,sz-dx*1.6,1.1);lantern(sx-dz*1.6,sz+dx*1.6,1.1)}}}/* bậc đá xuống đồi */
    for(let k=0;k<4;k++){const a=k*1.6+x,mx=x+Math.cos(a)*(r+3.2),mz=z+Math.sin(a)*(r+3.2);S.add(G.sph,SNOW,MX(mx,H(mx,mz)+.1,mz,1+k*.2,.5,.9))}
    {const la=Math.atan2(LAKE.z-z,LAKE.x-x),N=idx===0?11:idx===1?6:4;for(let k=0;k<N;k++){const a=la+Math.PI*.42+k*(Math.PI*1.16/(N-1)),rr=r+4.5+((k*7)%4)*1.6,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr;if(!homeClear(px,pz))pine(T,px,pz,6+((k*5)%4)*1.6)}}/* thông ôm sau lều */
    block(x,z,r+1.5)});
  for(let k=0;k<3;k++){const [ax,az]=IGLOOS[k],[bx,bz]=IGLOOS[(k+1)%3],mx=(ax+bx)/2,mz=(az+bz)/2,[ox,oz]=toLake([mx,mz],-3);/* cụm thông dày giữa các lều: riêng tư, không nhìn thẳng sang nhau */
    for(let j=0;j<7;j++){const a=j*2.4+k,rr=1+j*.7,px=ox+Math.cos(a)*rr,pz=oz+Math.sin(a)*rr;if(lakeE(px,pz)>1.12&&IGLOOS.every(([ix,iz])=>Math.hypot(px-ix,pz-iz)>DR+3.2)&&!homeClear(px,pz))pine(T,px,pz,5+((j*3+k)%4)*1.5)}}
  {const gm=glassB.mesh(glassMat);gm.renderOrder=2;sc.add(gm);const gl=glowB.mesh(glowMat);gl.renderOrder=1;sc.add(gl);var domeGlow=gl}
  for(const [x,z] of IGLOOS)warmH(x,H(x,z)+2.5,z,10,30);
  // ---------- tuyến đường phát sáng: husky vàng cam, xe trượt xanh lam, trượt tuyết hồng ----------
  const glow=(pts,col,w,yf,closed)=>{const P=closed?[...pts,pts[0]]:pts;for(let i=0;i+1<P.length;i++){const [x0,z0]=P[i],[x1,z1]=P[i+1],ln=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(ln/2)),ry=Math.atan2(-(z1-z0),x1-x0);
    for(let k=0;k<n;k++){const t=(k+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;L.b(col,x,yf(x,z),z,ln/n+.05,.05,w,ry)}}};
  /* không vẽ dải đèn dọc tuyến đường: tuyến husky, xe trượt, dốc trượt chỉ in trên nền tuyết */
  // ---------- 7 đảo nhỏ trồng thông giữa hồ, cầu gỗ cong nối bờ ----------
  // Đảo ngắm cực quang (tấm 07 mới): viền đá phủ tuyết, vài cây thông phía sau, sân tròn, ghế băng cong thấp, bậc thềm, kính thiên văn đồng
  const ISEATS=[],BRG={},DEERS=[];let isleSel=0;
  {const X=ISLE.x,Z=ISLE.z,y=H(X,Z),fa=Math.atan2(-.3,-.95);/* hướng ra cầu */
    for(let k=0;k<30;k++){const a=k/30*6.283,r=ISLE.r*(1.02+.12*Math.sin(k*2.7)),sz=.45+.25*((k*7)%5)/5;S.add(G.sphLo,k%3?'#b6b2ab':'#c4c0b9',MX(X+Math.cos(a)*r,ICE_Y+.15,Z+Math.sin(a)*r,sz*1.3,sz*.7,sz));S.add(G.sphLo,SNOW,MX(X+Math.cos(a)*r,ICE_Y+.15+sz*.45,Z+Math.sin(a)*r,sz*1.05,sz*.3,sz*.8))}
    for(const [a,r,sz,b] of [[fa+Math.PI-.6,ISLE.r*.84,2.5,1],[fa+Math.PI-.15,ISLE.r*.88,2.2,0],[fa+Math.PI+.3,ISLE.r*.84,2.45,0],[fa+Math.PI+.75,ISLE.r*.82,2.3,1],[fa+Math.PI+1.2,ISLE.r*.88,2.1,0],[fa+Math.PI-1.05,ISLE.r*.88,2.1,1]])frostBush(X+Math.cos(a)*r,Z+Math.sin(a)*r,sz,b);/* 12/12 (người dùng gửi ảnh mẫu): đảo ngắm cực quang chỉ có vài bụi nhỏ phủ sương và bụi quả đỏ, không cây cao che trời */
    const cx=IPL.x,cz=IPL.z,[R0,R1,R2]=IPL.R,[T0,T1,T2]=IPL.T,ST='#cfc5b3',ST2='#dcd3c3';S.add(G.cyl12,'#c9c5be',MX(cx,y+(T0-.06-.3)/2,cz,R0,T0-.06+.3,R0));S.add(G.cyl12,SNOW,MX(cx,y+T0-.03,cz,R0-.15,.06,R0-.15));
    // 29/11 (người dùng dặn): hai vòng bậc đá xám bao quanh bệ (cùng màu đá lối đi ven hồ), lên bệ từ mọi phía; mỗi bậc ghép từ 24 phiến đá low-poly, mép phủ tuyết mỏng
    for(const [ri,ro,top,c] of [[R0,R1,T1,ST2],[R1,R2,T2,ST]]){const n=24,rm=(ri-.15+ro)/2,w=ro-ri+.17,h=top+.3,ln=2*Math.PI*ro/n+.04;for(let k=0;k<n;k++){const a=(k+.5)/n*Math.PI*2,x=cx+Math.cos(a)*rm,z=cz+Math.sin(a)*rm;S.b(k%3?c:'#939ba5',x,y+top-h/2,z,w,h,ln,-a);S.b(SNOW,x+Math.cos(a)*.08,y+top+.015,z+Math.sin(a)*.08,w*.62,.03,ln*.9,-a)}}
    for(let i=0;i<9;i++){const a=fa+Math.PI-1.1+i*2.2/8,r=2.6;S.b('#d4d0c9',cx+Math.cos(a)*r,y+1.05,cz+Math.sin(a)*r,.55,.12,1.05,-a);S.b('#c4c0b9',cx+Math.cos(a)*r,y+.88,cz+Math.sin(a)*r,.45,.3,.9,-a)}
    {const tx=cx+Math.cos(fa+.9)*2,tz=cz+Math.sin(fa+.9)*2;S.add(G.cyl,'#5c5550',MX(tx,y+1.3,tz,.08,1.2,.08));S.add(G.cyl12,'#b08a4a',MX(tx,y+2.05,tz,.13,1.3,.13,0,0,1.1));S.add(G.cyl12,'#c5a36f',MX(tx-.45,y+2.3,tz,.17,.25,.17,0,0,1.1))}
    // chỗ ngồi ngắm cực quang trên đảo: 9 phiến ghế đá dài quanh bệ và các ụ đá ven đảo; chạm để tới ngồi
    for(let i=0;i<9;i++){const a=fa+Math.PI-1.1+i*2.2/8,r=2.6,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;ISEATS.push({x,z,y:y+1.11,a:Math.atan2(-Math.cos(a),-Math.sin(a))/* ngồi quay vào bệ, nhìn qua kính viễn vọng ra mặt hồ */,ax:cx+Math.cos(a)*1.85,az:cz+Math.sin(a)*1.85,hit:[x,y+.8,z,.75,.7,1.15,-a]})}/* 29/11: bệ đi lên được, đứng trên bệ ngay trước ghế rồi ngồi */
    for(let k=0;k<30;k++){const a=k/30*6.283;let da=a-fa;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<.4)continue;const r=ISLE.r*(1.02+.12*Math.sin(k*2.7)),sz=.45+.25*((k*7)%5)/5,x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r;
      ISEATS.push({x,z,y:ICE_Y+.15+sz*.75,a:Math.atan2(Math.cos(a),Math.sin(a)),ax:X+Math.cos(a)*(r-1.1),az:Z+Math.sin(a)*(r-1.1),hit:[x,ICE_Y+.4,z,sz*2.4,.9,sz*2.2,-a]})}
    {const tx=cx+Math.cos(fa+.9)*2,tz=cz+Math.sin(fa+.9)*2;block(tx,tz,.35)}/* 29/11: bệ đi lên được qua bậc đá vòng tròn, chỉ chắn chân kính viễn vọng */}
  for(let k=0;k<3;k++){const a=k*2.1+.5;lantern(ISLE.x+Math.cos(a)*ISLE.r*.95,ISLE.z+Math.sin(a)*ISLE.r*.95,1.3)}
  {let dx=-.95,dz=-.3;const l=Math.hypot(dx,dz);dx/=l;dz/=l;const ax=ISLE.x+dx*ISLE.r*1.05,az=ISLE.z+dz*ISLE.r*1.05;let len=2;while(len<60&&lakeE(ax+dx*len,az+dz*len)<1.08)len+=.5;
    const ry=Math.atan2(-dz,dx),n=Math.ceil(len/1.05);let sc=len*.8,bd=1e9;for(let q=0;q<=len;q+=.25){const x=ax+dx*q,z=az+dz*q;for(const w of SLOOP){const d=Math.hypot(w[0]-x,w[1]-z);if(d<bd){bd=d;sc=q}}}/* chỗ tuyến xe trượt chạy dưới cầu: cầu vồng cao lên để xe lọt qua */
    // Cầu theo ảnh 16: mặt cầu và lan can gỗ sồi sáng, trụ lan can vuông có tuyết trên đầu, dầm vòm và mố trụ đá xám nhạt trơn, ít chi tiết.
    const yAt=q=>ICE_Y+.45+Math.sin(Math.PI*q/len)*1.1+2.3*Math.exp(-Math.pow((q-sc)/6,2)),STN='#c9c5be',STN2='#b8b4ad',DECK='#d6d4cf',RAIL='#c8c6c1';/* 28/11: cầu xám nhạt */Object.assign(BRG,{ax,az,dx,dz,len,ry,yAt,sc});
    {const seg=(q0,q1)=>{if(q1-q0<.5)return;const qm=(q0+q1)/2;blockBox(ax+dx*qm,az+dz*qm,ry,(q1-q0)/2,1.45)};seg(.3,sc-5);seg(sc+5,len-.3)}/* đi trên băng không xuyên qua thân cầu thấp; chỗ vòm cao (xe trượt lọt qua) thì đi dưới được */
    for(let i=0;i<n;i++){const t=(i+.5)/n,q=len*t,x=ax+dx*q,z=az+dz*q,y=yAt(q),y2=yAt(Math.min(len,q+len/n)),y1=yAt(Math.max(0,q-len/n)),pit=Math.atan2(y2-y1,2*len/n);
      S.add(G.box,STN,MX(x,y-.32,z,len/n+.04,.5,2.5,0,ry,pit));S.add(G.box,DECK,MX(x,y,z,len/n+.02,.14,2.8,0,ry,pit));S.add(G.box,SNOW,MX(x,y+.08,z,len/n*.95,.03,1.9,0,ry,pit));
      for(const sd of [-1.3,1.3]){const rx=x+Math.sin(ry)*sd,rz=z+Math.cos(ry)*sd;S.add(G.box,RAIL,MX(rx,y+.95,rz,len/n+.02,.12,.14,0,ry,pit));S.add(G.box,RAIL,MX(rx,y+.5,rz,len/n+.02,.09,.09,0,ry,pit));
        if(i%2===0){S.b(RAIL,rx,y+.55,rz,.2,1.1,.2,ry);S.b(SNOW,rx,y+1.13,rz,.24,.08,.24,ry)}}}
    for(const q of [0,len,Math.max(1,sc-4.2),Math.min(len-1,sc+4.2)]){const x=ax+dx*q,z=az+dz*q,y=yAt(q);S.b(STN2,x,(ICE_Y+y-.5)/2,z,1.4,y-.5-ICE_Y,2.7,ry);S.b(SNOW,x,ICE_Y+.06,z,1.6,.1,2.9,ry)}/* mố và trụ đá trơn */
  }
  // ---------- 9 Đỉnh Tuyết Yên: nhà nghỉ trên đỉnh, cáp treo, cờ, dốc trượt ----------
  // 29/11: Nhà Ấm tròn dời lên đỉnh Đỉnh Tuyết Yên theo ảnh mẫu người dùng gửi (chỗ cũ gần hội chợ giờ là Rạp Xiếc). Giữ nguyên dáng nhà cũ: 12 cạnh, chân đá, vòng cửa kính sáng ấm,
  // cột gỗ ngà, mái nón thấp rộng phủ tuyết viền dải đèn liền mảnh, lầu kính bát giác, chóp xanh; cửa và bậc thềm quay xuống hai dốc trượt; quanh nền là đá tảng phủ tuyết và vài cây thông nhỏ.
  // Thay chỗ nhà ngắm cảnh mái tam giác (chỉ để trang trí, không có hoạt động) vì đỉnh núi chỉ phẳng khoảng 16 m.
  {const X=WARM.x,Z=WARM.z,y=H(X,Z)-.15,R0=8,N=12,ry0=WARM.ry;S.at(X,y,Z,ry0);L.at(X,y,Z,ry0);
    S.add(new THREE.CylinderGeometry(R0+.35,R0+.5,.8,N).toNonIndexed(),STONE,MX(0,.4,0,1));
    for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2,am=(a0+a1)/2,cw=2*R0*Math.sin(Math.PI/N),px=Math.sin(am)*R0*Math.cos(Math.PI/N),pz=Math.cos(am)*R0*Math.cos(Math.PI/N);
      L.b('#ffd79a',px,2.35,pz,cw-.35,3,.06,am);for(const f of [-.25,.25])S.b('#8a6244',px+Math.cos(am)*f*cw,2.35,pz-Math.sin(am)*f*cw,.06,3,.1,am);S.b('#8a6244',px,2.35,pz,cw-.3,.06,.1,am);S.b('#8a6244',px,1.2,pz,cw-.3,.2,.14,am);
      const cx=Math.sin(a0)*R0,cz=Math.cos(a0)*R0;S.add(G.cyl12,'#efe6d6',MX(cx,2.45,cz,.2,3.4,.2))}
    S.add(new THREE.CylinderGeometry(R0+.2,R0+.2,.7,N).toNonIndexed(),OAK,MX(0,4.3,0,1));
    S.add(new THREE.CylinderGeometry(.01,R0+1.6,2.8,N,1,true).toNonIndexed(),OAK,MX(0,5.95,0,1));S.add(new THREE.CylinderGeometry(.01,R0+1.75,3,N,1,true).toNonIndexed(),SNOW,MX(0,6.12,0,1));/* mái nón thấp rộng */
    S.add(new THREE.CylinderGeometry(1.45,1.45,.3,8).toNonIndexed(),'#2f5a4a',MX(0,6.9,0,1));for(let i=0;i<8;i++){const a=i/8*Math.PI*2,px=Math.sin(a+Math.PI/8)*1.34,pz=Math.cos(a+Math.PI/8)*1.34;L.b('#ffe2a8',px,7.65,pz,.9,1.1,.05,a+Math.PI/8);S.add(G.cyl,'#2f5a4a',MX(Math.sin(a)*1.45,7.65,Math.cos(a)*1.45,.07,1.3,.07))}/* lầu kính bát giác */
    S.add(new THREE.CylinderGeometry(.01,1.95,.9,8).toNonIndexed(),SNOW,MX(0,8.7,0,1));S.add(new THREE.CylinderGeometry(.01,1.1,4.6,8).toNonIndexed(),'#3aa996',MX(0,10.9,0,1));S.add(G.sph,'#d6b878',MX(0,13.3,0,.16));S.add(G.cyl,'#d6b878',MX(0,13.8,0,.03,.9,.03));/* chóp xanh ngọc */
    XL.add(G.sph,'#bff5e8',MX(0,13.3,0,.24));
    for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2;XL.T=L.T;stripLine([Math.sin(a0)*(R0+1.5),4.55,Math.cos(a0)*(R0+1.5)],[Math.sin(a1)*(R0+1.5),4.55,Math.cos(a1)*(R0+1.5)]);XL.reset()}/* dây đèn viền mái, chỉ bản Giáng sinh */
    S.b('#3b2a20',0,1.95,R0*Math.cos(Math.PI/N)+.1,1.6,2.4,.12);/* cửa chính; 29/11 (người dùng dặn): bỏ ba bậc thang trước cửa */
    for(let k=0;k<11;k++){const a=(k/11)*Math.PI*2+.3;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.5)continue;const r=R0+1.3+((k*7)%3)*.35,s=.9+((k*5)%4)*.25;S.add(G.sphLo,k%2?'#8f8a84':'#a29d96',MX(Math.sin(a)*r,.25,Math.cos(a)*r,s*1.3,s*.8,s,0,k,0));S.add(G.sphLo,SNOW,MX(Math.sin(a)*r,.25+s*.55,Math.cos(a)*r,s*1.05,s*.42,s*.85,0,k,0))}/* đá tảng phủ tuyết quanh nền, chừa lối bậc thềm */
    for(const [a,r,k] of [[1.2,13,1],[1.75,14.5,.8],[2.6,13.5,1.1],[-1.3,13.2,.9],[-2.1,14,1.2],[-2.9,13,.8],[3.1,15,1]]){const px=Math.sin(a)*r,pz=Math.cos(a)*r,py=H(X+Math.sin(a+ry0)*r,Z+Math.cos(a+ry0)*r)-y;S.add(G.cyl12,'#5e4330',MX(px,py+.4*k,pz,.14*k,.8*k,.14*k));for(let j=0;j<4;j++){const rr=(1.25-j*.27)*k,hh=1*k;S.add(G.cone,j%2?'#2f5b48':'#284f3e',MX(px,py+(.7+j*.6)*k+hh/2,pz,rr,hh,rr));S.add(G.cone,SNOW,MX(px,py+(.7+j*.6)*k+hh*.75,pz,rr*.55,hh*.32,rr*.55))}}/* vài cây thông nhỏ phủ tuyết */
    S.reset();L.reset();block(X,Z,R0+.7);warmH(X,y+2.5,Z,10,20);
    /* 29/11 (người dùng dặn): ghế đá nhỏ trước cửa Nhà Ấm, quay lưng về nhà, nhìn xuống Xứ Yên. Chạm ghế để ngồi uống ly ấm. Hai chân đá, mặt ghế đá phẳng, viền tuyết mỏng phía sau */
    {const bx=WARM_BENCH.x,bz=WARM_BENCH.z,by=H(bx,bz);S.at(bx,by,bz,WARM_BENCH.a);for(const sx of [-.62,.62]){S.b('#8f8a84',sx,.2,0,.34,.4,.46);S.b(SNOW,sx,.03,0,.44,.06,.56)}S.b('#a9a49d',0,.45,0,1.7,.12,.56);S.b(SNOW,0,.53,-.24,1.66,.05,.1);S.reset();blockBox(bx,bz,WARM_BENCH.a,.88,.3)}}
  // biển gỗ "Khu Trượt Tuyết" hình núi, mái nhỏ phủ tuyết, ở chân dốc
  {const x=92,z=-54,y=H(x,z);S.at(x,y,z,0);for(const sx of [-1.3,1.3])S.b('#b8906a',sx,1.6,0,.25,3.2,.25);S.b('#c99d70',0,2.3,0,2.4,1,.16);S.b('#8a6a4a',0,3.3,0,3.2,.14,.9);S.b(SNOW,0,3.45,0,3.3,.2,1);S.add(G.pyr4,'#f1eee5',MX(0,2.95,.12,.5,.45,.05));S.reset();block(x,z,1.6)}
  // cọc đỏ trắng nối dây hai bên tuyến trượt
  // 29/11: Đường trượt tuyết chữ S theo ảnh mẫu, thay hai dốc trượt thẳng cũ (chỉ có cọc cờ trang trí, không có hoạt động). Từ đỉnh cạnh Nhà Ấm, bên phải tuyến cáp treo, uốn lượn xuống chân núi;
  // mặt tuyết nén có vệt trượt, rào lưới đỏ trên cọc đỏ ôm theo khúc cua, cổng xuất phát (29/11: bỏ hết người trượt tuyết tự chạy làm cảnh). Đường trượt không đi bộ vào được (như sân băng),
  // chỉ vào bằng hoạt động trượt tuyết: đứng trên đỉnh, chạm cổng xuất phát hoặc mặt đường trượt (chạm lần đầu đi tới cổng, chạm lần nữa bắt đầu), trượt êm thong thả theo đường chữ S, tới chân núi tự dừng và đứng cạnh ga cáp treo dưới.
  const SKIW=4.2,SKIP=(()=>{const c=new THREE.CatmullRomCurve3(SKIRUN.map(([x,z])=>new THREE.Vector3(x,0,z)));const n=Math.round(c.getLength()/1.5);return c.getSpacedPoints(n).map(v=>[v.x,v.z])})();
  const SKIS=[0];for(let i=1;i<SKIP.length;i++)SKIS.push(SKIS[i-1]+Math.hypot(SKIP[i][0]-SKIP[i-1][0],SKIP[i][1]-SKIP[i-1][1]));const SKIL=SKIS[SKIS.length-1];
  const skiAt=s=>{s=Math.max(0,Math.min(SKIL-1e-3,s));let i=1;while(SKIS[i]<s)i++;const q=(s-SKIS[i-1])/(SKIS[i]-SKIS[i-1]),a=SKIP[i-1],b=SKIP[i];return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,Math.atan2(b[0]-a[0],b[1]-a[1])]};
  const onSki=(x,z,pad)=>{for(let i=0;i+1<SKIP.length;i++)if(segD(x,z,...SKIP[i],...SKIP[i+1])<SKIW+(pad||0))return true;return false};
  {const N=SKIP.length;
    for(let i=0;i+1<N;i++){const [x0,z0]=SKIP[i],[x1,z1]=SKIP[i+1],mx=(x0+x1)/2,mz=(z0+z1)/2,l=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(x1-x0,z1-z0),y0=H(x0,z0),y1=H(x1,z1),pit=-Math.atan2(y1-y0,l),nx=Math.cos(ry),nz=-Math.sin(ry);
      blockBox(mx,mz,ry,SKIW-.2,l/2+.15)}/* đi bộ không vào đường trượt */
    // mặt tuyết nén ôm sát sườn núi (lưới bám địa hình, 13 điểm ngang), sọc vệt trượt nhạt xen kẽ
    {const NL=12,pos=[],col=[],idx=[],c1=new THREE.Color('#fbfcff'),c2=new THREE.Color('#dfe6f2');for(let i=0;i<N;i++){const a=i+1<N?SKIP[i+1]:SKIP[i],b=i+1<N?SKIP[i]:SKIP[i-1],ry=Math.atan2(a[0]-b[0],a[1]-b[1]),nx=Math.cos(ry),nz=-Math.sin(ry);
        for(let j=0;j<=NL;j++){const o=(j/NL*2-1)*(SKIW-.15),x=SKIP[i][0]+nx*o,z=SKIP[i][1]+nz*o;pos.push(x,H(x,z)+.07,z);const c=j%3===1?c2:c1;col.push(c.r,c.g,c.b)}}
      for(let i=0;i+1<N;i++)for(let j=0;j<NL;j++){const a=i*(NL+1)+j,b=a+NL+1;idx.push(a,b,a+1,a+1,b,b+1)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));sc.add(m)}
    // rào lưới đỏ trên cọc đỏ: từng đoạn ôm khúc cua, xen chỗ hở
    const post=(x,z)=>{const y=H(x,z);S.b('#c22a2a',x,y+.6,z,.09,1.2,.09)};
    for(const sd of [-1,1])for(let i=2;i+1<N-1;i++){if(((i+(sd>0?3:0))%9)>5)continue;const [x0,z0]=SKIP[i],[x1,z1]=SKIP[i+1],ry=Math.atan2(x1-x0,z1-z0),nx=Math.cos(ry)*sd*(SKIW+.35),nz=-Math.sin(ry)*sd*(SKIW+.35),ax=x0+nx,az=z0+nz,bx=x1+nx,bz=z1+nz,l=Math.hypot(bx-ax,bz-az),ya=H(ax,az),yb=H(bx,bz),pit=-Math.atan2(yb-ya,l);
      post(ax,az);if(((i+(sd>0?3:0))%9)===5)post(bx,bz);for(const h of [.25,.6,.95])S.add(G.box,'#e04848',MX((ax+bx)/2,(ya+yb)/2+h,(az+bz)/2,.025,.025,l,pit,ry,0));for(let k=0;k<4;k++){const t=(k+.5)/4;S.add(G.box,'#e86a6a',MX(ax+(bx-ax)*t,ya+(yb-ya)*t+.6,az+(bz-az)*t,.015,.7,.015,0,ry,0))}}
    // cổng xuất phát trên đỉnh: hai cột đỏ trắng, băng rôn
    {const [x0,z0,a]=skiAt(1.2),nx=Math.cos(a),nz=-Math.sin(a),y=H(x0,z0);for(const sd of [-1,1]){const px=x0+nx*sd*(SKIW-.3),pz=z0+nz*sd*(SKIW-.3);for(let k=0;k<6;k++)S.b(k%2?'#f1eee5':'#c22a2a',px,y+.3+k*.5,pz,.22,.5,.22)}S.b('#c22a2a',x0,y+3.05,z0,SKIW*2-.4,.6,.12,a);S.b('#f1eee5',x0,y+3.05,z0,SKIW*2-.9,.36,.14,a);XL.T=I4;stripLine([x0-nx*(SKIW-.3),y+3.4,z0-nz*(SKIW-.3)],[x0+nx*(SKIW-.3),y+3.4,z0+nz*(SKIW-.3)],.07)}}
  const GOND={off:0,ride:null,Y0:-3.45/* 29/11: sàn cabin cáp treo hạ thấp 0,65 m để ngồi ghế không chạm mái */},SKR={s:0,v:0,g:new THREE.Group()};{for(const sx of [-.13,.13]){const m=new THREE.Mesh(new THREE.BoxGeometry(.08,.03,1.5),new THREE.MeshLambertMaterial({color:'#c22a2a'}));m.position.set(sx,.02,.1);SKR.g.add(m)}SKR.g.visible=false}
  // 29/11: Cáp treo Xứ Yên theo ảnh mẫu, thay cáp kéo ghế cũ (chỉ trang trí, không gắn hoạt động). Nhà ga gỗ chân núi mái phủ tuyết, biển "CÁP TREO XỨ YÊN" có bông tuyết,
  // cửa sáng ấm, bậc thềm, bệ đá, hai thông chậu; trụ thép xám xà ngang viền đèn ấm dọc sườn trái dốc trượt; hai dây cáp song song; 6 cabin đỏ có bông tuyết, phần trên kính sáng ấm,
  // treo bằng tay móc, mỗi bên 3 cabin: bên trái đi lên, bên phải đi xuống; ga trên ngay cạnh Nhà Ấm tròn. Cáp đứng yên, chỉ chạy khi có khách bấm đi lên hoặc đi xuống;
  // tới nơi khách tự bước ra khỏi cabin. Đèn trụ (XL) và kính cabin chỉ sáng ở cảnh đêm khi bật Giáng sinh.
  {const [[ax,az],[bx,bz]]=LIFT,hl=Math.hypot(bx-ax,bz-az),fx=(bx-ax)/hl,fz=(bz-az)/hl,lx=fz,lz=-fx,ry=Math.atan2(fx,fz),OFF=1.4,WH=5.6,TT=[0,.2,.4,.6,.8,1];
    const P0=TT.map(t=>[ax+(bx-ax)*t,az+(bz-az)*t]),hs=TT.map((t,i)=>i===0||i===TT.length-1?WH:7.5);
    const cy=()=>P0.map((p,i)=>H(p[0],p[1])+hs[i]);
    for(let it=0;it<40;it++){const c=cy();let ok=true;for(let i=0;i+1<P0.length;i++)for(let k=1;k<10;k++){const u=k/10,x=P0[i][0]+(P0[i+1][0]-P0[i][0])*u,z=P0[i][1]+(P0[i+1][1]-P0[i][1])*u;for(const sd of [-OFF,OFF])if(c[i]+(c[i+1]-c[i])*u-H(x+lx*sd,z+lz*sd)<5.2){ok=false;if(i>0)hs[i]+=.4;if(i+1<P0.length-1)hs[i+1]+=.4}}if(ok)break}/* nâng trụ cho cabin không chạm sườn núi */
    const CY=cy();GOND.L=hl;GOND.f=[fx,fz];GOND.ry=ry;
    GOND.at=(u,sd)=>{const t=Math.max(0,Math.min(1,u)),s=t*(TT.length-1),i=Math.min(TT.length-2,Math.floor(s)),q=s-i;return [ax+(bx-ax)*t+lx*OFF*sd,CY[i]+(CY[i+1]-CY[i])*q,az+(bz-az)*t+lz*OFF*sd]};
    // trụ thép: cột, xà ngang có puli, dải đèn ấm viền xà
    for(let i=1;i<TT.length-1;i++){const [x,z]=P0[i],y=H(x,z),top=CY[i];S.b('#6c727b',x,(y+top)/2-.2,z,.42,top-y,.42,ry);S.b('#5a5f68',x,y+.15,z,1,.3,1,ry);S.b('#6c727b',x,top+.1,z,3.6,.26,.5,ry);
      for(const sd of [-OFF,OFF]){S.add(G.cyl12,'#3a3d42',MX(x+lx*sd,top,z+lz*sd,.26,.22,.26,Math.PI/2,ry,0));S.add(G.cyl12,'#3a3d42',MX(x+lx*sd-fx*.5,top,z+lz*sd-fz*.5,.2,.18,.2,Math.PI/2,ry,0))}S.b(SNOW,x,top+.26,z,3.5,.06,.46,ry);
      XL.T=I4;stripLine([x-lx*1.75,top-.06,z-lz*1.75],[x+lx*1.75,top-.06,z+lz*1.75],.07);for(let k=0;k<7;k++){const q=(k/6-.5)*3.4;XL.add(G.sphLo,'#ffe0a0',MX(x+lx*q-fx*.27,top+.1,z+lz*q-fz*.27,.06))}}
    // hai dây cáp song song
    for(const sd of [-1,1])for(let i=0;i+1<P0.length;i++){const a=GOND.at(TT[i],sd),b=GOND.at(TT[i+1],sd),l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);S.add(G.box,'#24262a',MX((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,.05,.05,l,-Math.asin((b[1]-a[1])/l),ry,0))}
    // bánh xe đổi chiều ở hai ga: khung thép, bánh nằm ngang nối hai dây
    const wheelAt=(x,z,sgn)=>{const y=H(x,z);for(const sd of [-1,1])S.b('#6c727b',x+lx*1.6*sd,y+WH/2,z+lz*1.6*sd,.3,WH,.3,ry);S.b('#6c727b',x,y+WH+.55,z,3.8,.25,.6,ry);S.add(new THREE.TorusGeometry(OFF,.09,5,20).rotateX(Math.PI/2).toNonIndexed(),'#3a3d42',MX(x,y+WH,z,1));S.add(G.cyl12,'#3a3d42',MX(x,y+WH+.25,z,.2,.6,.2));
      for(const sd of [-1,1])S.add(G.box,'#24262a',MX(x+lx*OFF*sd-fx*sgn*.75,y+WH,z+lz*OFF*sd-fz*sgn*.75,.05,.05,1.5,0,ry,0));XL.T=I4;stripLine([x-lx*1.9,y+WH+.42,z-lz*1.9],[x+lx*1.9,y+WH+.42,z+lz*1.9],.07)};
    wheelAt(ax,az,-1);wheelAt(bx,bz,1);
    // nhà ga gỗ chân núi: cửa quay xuống chân dốc
    {const cx=ax-fx*4.6,cz=az-fz*4.6,y=H(cx,cz),w=4.6,d=4.2,h=2.8,ryB=Math.atan2(-fx,-fz),rt=.62,rh=Math.tan(rt)*(w/2+.3),Lr=(w/2+.5)/Math.cos(rt),WOOD='#9a6a44';S.at(cx,y,cz,ryB);L.at(cx,y,cz,ryB);XL.at(cx,y,cz,ryB);
      S.b('#8f8a84',0,.25,0,w+.8,.5,d+.8);for(let i=0;i<5;i++)S.b(i%2?'#7c7a76':'#9a9792',-w/2-.1+i*(w+.2)/4.5+.25,.25,d/2+.42,.8,.42,.04);
      S.b(WOOD,0,.5+h/2,0,w,h,d);for(let i=0;i<=11;i++)S.b('#7e5434',-w/2+i*w/11,.5+h/2,d/2+.01,.05,h,.02);for(const sx of [-1,1])for(const sz of [-1,1])S.b('#6a4528',sx*(w/2+.03),.5+h/2,sz*(d/2+.03),.16,h+.04,.16);
      {const tri=new THREE.Shape();tri.moveTo(-w/2,0);tri.lineTo(w/2,0);tri.lineTo(0,rh-.1);tri.closePath();for(const sz of [-1,1])S.add(new THREE.ShapeGeometry(tri).toNonIndexed(),WOOD,MX(0,.5+h,sz*(d/2+.005),1,1,1,0,sz<0?Math.PI:0,0))}
      for(const sd of [-1,1]){const px=sd*(w/4+.15),py=.5+h+rh/2;S.b('#6a4528',px,py,0,Lr,.22,d+1.2,0,0,-sd*rt);S.b(SNOW,px-sd*.03,py+.18,0,Lr-.1,.18,d+1.1,0,0,-sd*rt);S.b('#f2efe8',px,py-.02,d/2+.6,Lr+.04,.16,.08,0,0,-sd*rt)}
      L.b('#ffcf86',0,.5+1.05,d/2+.03,1.5,2.1,.04);for(const sx of [-1,1]){S.b('#5a3a26',sx*.82,.5+1.1,d/2+.06,.14,2.3,.1);L.add(G.box,'#ffd08a',MX(sx*1.35,.5+1.75,d/2+.12,.14,.24,.14));S.b('#3a2a20',sx*1.35,.5+1.92,d/2+.12,.2,.06,.2)}S.b('#5a3a26',0,.5+2.25,d/2+.06,1.8,.14,.1);
      for(let k=0;k<3;k++){S.b('#a9b0b9',0,.42-k*.15,d/2+.55+k*.38,1.9,.15,.38);stripLine([-.93,.5-k*.15,d/2+.75+k*.38],[.93,.5-k*.15,d/2+.75+k*.38],.035,'#ffe0a0')}
      potPine(-w/2-.9,d/2+.6);potPine(w/2+.9,d/2+.6);
      {const t=(()=>{const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d');g.fillStyle='#3e2a1c';g.fillRect(0,0,256,160);g.strokeStyle='#d9b77e';g.lineWidth=5;g.strokeRect(6,6,244,148);g.save();g.translate(128,38);g.strokeStyle='#f6efe2';g.lineWidth=4;g.lineCap='round';for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-22);g.moveTo(0,-13);g.lineTo(-6,-19);g.moveTo(0,-13);g.lineTo(6,-19);g.stroke()}g.restore();g.fillStyle='#f6efe2';g.textAlign='center';g.font='700 40px Cambria,Noto Serif,Georgia,serif';g.fillText('CÁP TREO',128,100);g.font='600 32px Cambria,Noto Serif,Georgia,serif';g.fillText('XỨ YÊN',128,140);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return tx})();
        const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.06),new THREE.MeshLambertMaterial({map:t}));m.position.set(0,.5+h+.75,d/2+.04).applyMatrix4(S.T);m.rotation.y=ryB;sc.add(m)}
      S.reset();L.reset();XL.reset();blockBox(cx,cz,ryB,w/2+.5,d/2+.5)}
    // ga trên: bệ đá nhỏ cạnh Nhà Ấm, ghế băng chờ
    {const y=H(bx,bz);S.add(G.cyl12,'#9a958e',MX(bx,y+.15,bz,3.2,.5,3.2));S.b(SNOW,bx,y+.42,bz,5.6,.04,5.6,ry);block(bx,bz,2.2)}
    // 29/11 (người dùng dặn): 6 cabin tròn vách kính trong suốt bao quanh như lều kính ven hồ, khung mảnh, ngồi trong nhìn ra được mọi phía.
    // Sàn gỗ tròn, viền chân đỏ thấp (dưới tầm mắt khi ngồi), 6 nan khung mảnh, vòng đèn ấm dưới mái (bật theo chế độ Giáng sinh), mái tròn đỏ nhỏ, tay móc lên dây cáp.
    {const BB=new Batch(),GB=new Batch(),CRD='#b8262c',FR='#3a3d42',R0=.9,Y0=GOND.Y0,Y1=-1.42;
      BB.add(G.cyl12,'#6b4a32',MX(0,Y0,0,R0-.08,.06,R0-.08));BB.add(new THREE.CylinderGeometry(R0,R0+.02,.16,24,1,true).toNonIndexed(),CRD,MX(0,Y0+.1,0,1));
      for(let k=0;k<4;k++){const a=k/4*Math.PI*2+Math.PI/4;BB.b('#9aa1a8',Math.sin(a)*(R0-.02),(Y0+.18+Y1-.06)/2,Math.cos(a)*(R0-.02),.02,Y1-.06-Y0-.18,.02,a)}/* 4 nan khung mảnh màu bạc, chéo góc, không chắn hướng nhìn lên núi hay xuống làng */
      for(const sz of [-1,1]){BB.b('#8a5e3c',0,Y0+.41,sz*.5,.92,.08,.36);BB.b('#7a5234',0,Y0+.2,sz*.34,.92,.36,.04);BB.b('#8a5e3c',0,Y0+.66,sz*.69,.8,.42,.05)}/* 29/11 (người dùng dặn): ngồi chứ không đứng: hai băng ghế gỗ đối diện, mặt ghế cao 0,42 m, tựa lưng sát vách kính */
      BB.add(new THREE.TorusGeometry(R0-.01,.025,6,32).rotateX(Math.PI/2).toNonIndexed(),FR,MX(0,Y0+.18,0,1));BB.add(new THREE.TorusGeometry(R0-.04,.025,6,32).rotateX(Math.PI/2).toNonIndexed(),FR,MX(0,Y1-.06,0,1));
      BB.add(new THREE.SphereGeometry(R0+.02,24,8,0,Math.PI*2,0,Math.PI/2).toNonIndexed(),CRD,MX(0,Y1-.04,0,1,.34,1));BB.add(G.sph,'#f6efe2',MX(0,Y1+.3,0,.09));
      BB.b(FR,0,(Y1+.3)/2,0,.07,-Y1-.3,.07);BB.b(FR,0,-.12,.18,.07,.07,.42);BB.b(FR,0,0,.36,.12,.16,.22);
      GB.add(new THREE.TorusGeometry(R0-.1,.03,6,32).rotateX(Math.PI/2).toNonIndexed(),'#ffd79a',MX(0,Y1-.14,0,1));
      const bg=BB.geo(),gg=GB.geo();GOND.glass=[];GOND.cabs=[];
      const glassG=new THREE.CylinderGeometry(R0-.03,R0-.03,Y1-.06-Y0-.18,32,1,true),glassM=new THREE.MeshPhongMaterial({color:'#dff2ff',transparent:true,opacity:.16,shininess:90,specular:'#ffffff',side:THREE.DoubleSide,depthWrite:false});
      for(let i=0;i<6;i++){const g=new THREE.Group(),bm=new THREE.Mesh(bg,LAM),gm=new THREE.Mesh(gg,GLOW),gl=new THREE.Mesh(glassG,glassM);gl.position.y=(Y0+.18+Y1-.06)/2;gl.renderOrder=2;g.add(bm,gm,gl);GOND.glass.push(gm);g.rotation.y=ry;sc.add(g);GOND.cabs.push(g)}}
    GOND.place=()=>{for(let i=0;i<6;i++){const u=((GOND.off+i/3)%2+2)%2,up=u<1,p=up?GOND.at(u,1):GOND.at(2-u,-1);GOND.cabs[i].position.set(p[0],p[1],p[2]);GOND.cabs[i].rotation.y=up?ry:ry+Math.PI}};GOND.place();
  }
  // 29/11 (người dùng dặn): đường ven hồ nối các lều kính lát đá nhỏ màu xám, một dải liền mạch thay các tấm ván rời.
  // Tim đường bám đúng dải lối đi vòng hồ (cách bờ 4,5 m) nên không đè lên mặt băng; dải đá bám theo lưới mặt đất (lấy cao hơn mặt lưới lẫn mặt địa hình),
  // dừng gọn ở mép sàn lều Rừng Thông và lều Bờ Hồ, có hai bậc đá nhỏ lên sàn; lều Đồi Tuyết nối xuống bằng bậc đá có sẵn.
  {const PW=2.6,R0=DR+1.5,seg=LOW?150:220,cs=W/seg;
    const gridY=(x,z)=>{const gx=(x+W/2)/cs,gz=(z+W/2)/cs,ix=Math.floor(gx),iz=Math.floor(gz),fx=gx-ix,fz=gz-iz,h=(i,j)=>H((ix+i)*cs-W/2,(iz+j)*cs-W/2);
      return fx+fz<=1?h(0,0)+(h(1,0)-h(0,0))*fx+(h(0,1)-h(0,0))*fz:h(1,1)+(h(0,1)-h(1,1))*(1-fx)+(h(1,0)-h(1,1))*(1-fz)};
    const sy=(x,z)=>Math.max(H(x,z),gridY(x,z))+.07;
    const cp=[];for(let a=-1.46;a<=.3;a+=.04)cp.push(new THREE.Vector3(...(([x,z])=>[x,0,z])(lakeShore(a,4.5))));
    const cv=new THREE.CatmullRomCurve3(cp,false,'centripetal'),N=Math.ceil(cv.getLength()/.5),C=cv.getSpacedPoints(N);
    const inPad=(x,z,m)=>[0,2].some(k=>Math.hypot(x-IGLOOS[k][0],z-IGLOOS[k][1])<R0+m);
    const runs=[];let cur=[];for(const q of C){if(inPad(q.x,q.z,.9)){if(cur.length>1)runs.push(cur);cur=[]}else cur.push([q.x,q.z])}if(cur.length>1)runs.push(cur);
    const tex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
      g.fillStyle='#b9ad98';g.fillRect(0,0,256,256);/* mạch vữa (02/12: đường ven hồ cùng màu kem sáng như mọi đường ở Xứ Yên) */
      const stone=(x,y,w,h,base)=>{const v=(rn()-.5)*22,col=`rgb(${base+v|0},${base-7+v|0},${base-20+v|0})`;g.fillStyle=col;g.beginPath();g.roundRect(x+1.5,y+1.5,w-3,h-3,Math.min(w,h)*.32);g.fill();
        g.fillStyle='rgba(255,255,255,.10)';g.beginPath();g.roundRect(x+3,y+2.5,w-7,(h-5)*.4,3);g.fill()};
      for(let y=0;y<256;y+=32){stone(0,y,22,32,200);stone(234,y,22,32,200)}/* viền đá dài hai mép */
      for(let r=0;r<256/16;r++){let x=22+(r%2?-8:0);const y=r*16;while(x<234){const w=14+rn()*12,x0=Math.max(22,x),x1=Math.min(234,x+w);if(x1-x0>5)stone(x0,y,x1-x0,16,222);x+=w}}/* đá nhỏ xếp so le */
      for(let i=0;i<160;i++){g.fillStyle='rgba(240,245,252,'+(.25+rn()*.35)+')';g.beginPath();g.arc(rn()*256,rn()*256,.6+rn()*1.4,0,7);g.fill()}/* lấm tấm tuyết */
      const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t})();
    const mat=new THREE.MeshLambertMaterial({map:tex,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    for(const pts of runs){const n=pts.length,P=[],UV=[],I=[];let v=0;
      for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;
        if(i)v+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])/PW;
        for(const s of [-1,1]){const x=pts[i][0]+nx*PW/2*s,z=pts[i][1]+nz*PW/2*s;P.push(x,sy(x,z),z);UV.push(s<0?0:1,v)}
        if(i){const o=(i-1)*2;I.push(o,o+1,o+2,o+1,o+3,o+2)}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
      const m=new THREE.Mesh(g,mat);m.name='lakePath';sc.add(m)}
    for(const k of [0,2]){const [cx,cz]=IGLOOS[k],top=H(cx,cz)+.56;/* hai bậc đá nhỏ lên sàn lều ở mỗi đầu đường chạm lều */
      for(const pts of runs)for(const e of [pts[0],pts[pts.length-1]]){const dx=cx-e[0],dz=cz-e[1],d=Math.hypot(dx,dz);if(d>R0+1.6)continue;const ux=dx/d,uz=dz/d,ry=Math.atan2(-uz,ux)+Math.PI/2,g0=sy(e[0],e[1]),rise=top-g0;if(rise<.12)continue;
        for(let j=0;j<2;j++){const rr=R0+.68-j*.45,x=cx-ux*rr,z=cz-uz*rr,t=g0+rise*(j+1)/2.6;S.b('#8a9098',x,(t+g0-.15)/2,z,PW-.1,t-g0+.15,.46,ry);S.b('#a2a8b0',x,t+.01,z,PW-.2,.02,.4,ry)}}}}
  // ---------- 6 Hồ Băng & Xe Trượt: cầu gỗ bờ tây, xe trượt tuyết đỏ chạy chậm, đèn băng ----------
  
  // tuyến trượt băng nét đứt xanh chạy vòng trên mặt hồ (tấm 07 mới)
  for(let i=0;i<SLOOP.length;i+=6){const [x0,z0]=SLOOP[i],[x1,z1]=SLOOP[(i+3)%SLOOP.length];S.b('#9fd0e6',(x0+x1)/2,ICE_Y+.03,(z0+z1)/2,.3,.02,Math.hypot(x1-x0,z1-z0)*.8,Math.atan2(x1-x0,z1-z0))}
  function kickSled(B){B.b('#8c2f2a',0,.5,.2,.55,.08,.5);B.b('#8c2f2a',0,.75,-.05,.55,.5,.06);for(const sx of [-.22,.22]){B.b('#2b2622',sx,.05,-.2,.04,.04,2.2);B.b('#2b2622',sx,.55,-.35,.04,1.1,.04,0,.2);B.b('#2b2622',sx,1.05,-.4,.04,.04,.3)}B.b('#2b2622',0,1.08,-.48,.5,.04,.04)}
  function snowmobile(B){B.b('#2b2622',0,.25,-.5,.9,.4,1.8);B.b('#b8322c',0,.55,.2,1,.45,1.6);B.add(G.sph,'#b8322c',MX(0,.6,1,.5,.35,.6));B.b('#1d1a18',0,.82,-.35,.6,.18,1.1);B.b('#9fc4dd',0,1.0,.55,.7,.4,.05,0,-.5);for(const sx of [-.45,.45])B.b('#2b2622',sx,.05,1.2,.12,.06,1.2);B.b('#c8a96a',0,.95,.25,.8,.05,.05);L.reset()}
  // 3 xe trượt băng kiểu xe kéo Bắc Âu, ba cỡ: nhỏ 1 chỗ (ngà), vừa 2 chỗ (đỏ trầm), lớn 4 chỗ (gỗ sồi, đệm xanh thông).
  // Luật chạy: mọi xe chạy một chiều trên vòng sát bờ; xe sau giữ cách xe trước ít nhất 9 m (chậm lại khi gần);
  // xe chỉ vào vòng khi khoảng trống quanh điểm nhập đủ rộng; người lái bấm vào bờ thì xe ghé bờ chỗ đó và cho xuống.
  // Lúc vắng, xe có người khác lái chạy một vòng rồi về bến, nhưng luôn chừa ít nhất 1 xe ở bến cho mình.
  function sleigh(B,k){const L0=[2.2,3,4.2][k],W=[1,1.3,1.6][k],body=['#efe6d6','#8c2f2a','#c99d70'][k],seat=['#8c2f2a','#efe6d6','#2f5a4a'][k],trim='#d6b878';
    for(const sx of [-W/2+.08,W/2-.08]){B.b('#3a3430',sx,.06,0,.07,.06,L0+.3);B.add(G.cyl12,'#3a3430',MX(sx,.32,L0/2+.15,.26,.05,.26,0,0,Math.PI/2));for(const z of [-L0*.3,L0*.3])B.b('#3a3430',sx,.28,z,.06,.44,.06)}/* càng trượt cong mũi */
    B.b(body,0,.62,0,W,.38,L0);B.b(trim,0,.82,0,W+.04,.04,L0+.04);
    B.b(body,0,1.05,L0/2-.15,W,.5,.3,-.35,0,0);B.add(G.cyl12,body,MX(0,1.25,L0/2-.05,W/2,.12,W/2,0,0,Math.PI/2));B.b(trim,0,1.33,L0/2-.02,W*.9,.04,.12);/* mũi cong */
    const rows=[1,1,2][k];for(let r=0;r<rows;r++){const z=-L0/2+.55+r*1.6;B.b(seat,0,.86,z+.25,W-.16,.12,.8);B.b(body,0,1.25,z-.12,W,.75,.14);B.b(seat,0,1.2,z-.04,W-.2,.55,.06)}
    B.b(trim,0,1.64,-L0/2+.42,W*.9,.04,.08);for(const sx of [-1,1])B.b(body,sx*(W/2-.03),.98,-L0/2+.9,.06,.32,1.1)}
  const sleds=[0,1,2].map(k=>{const g=new THREE.Group(),B=new Batch();sleigh(B,k);g.add(B.mesh(LAM));
    const npc=new THREE.Group();{const c=new THREE.Mesh(new THREE.CylinderGeometry(.3,.4,.8,10),new THREE.MeshLambertMaterial({color:['#2f5a4a','#c5a36f','#8c2f2a'][k]}));c.position.y=1.3;npc.add(c);const h=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshLambertMaterial({color:'#e7c9a8'}));h.position.y=1.92;npc.add(h);const hat=new THREE.Mesh(new THREE.ConeGeometry(.24,.34,10),new THREE.MeshLambertMaterial({color:'#efe6d6'}));hat.position.y=2.15;npc.add(hat);npc.position.z=-[2.2,3,4.2][k]/2+.75;npc.visible=false;g.add(npc)}
    const d=SDOCK[k],ry=Math.atan2(d.m[0]-d.p[0],d.m[1]-d.p[1]);g.position.set(d.p[0],ICE_Y,d.p[1]);g.rotation.y=ry;sc.add(g);g.userData.sl=k;
    return {k,g,npc,st:'park',s:0,v:0,from:null,to:null,exitS:null,exit:null,rider:null,wait:15+k*22,len:[2.2,3,4.2][k],seatZ:-[2.2,3,4.2][k]/2+.75}});
  const SLL=(()=>{const c=[0];for(let i=1;i<=SLOOP.length;i++){const a=SLOOP[i-1],b=SLOOP[i%SLOOP.length];c.push(c[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}return c})(),STOT=SLL[SLOOP.length];
  const sAt=s=>{s=((s%STOT)+STOT)%STOT;let i=0,j=SLOOP.length;while(j-i>1){const m=(i+j)>>1;if(SLL[m]<=s)i=m;else j=m}const a=SLOOP[i],b=SLOOP[(i+1)%SLOOP.length],t=(s-SLL[i])/(SLL[i+1]-SLL[i]);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1]),a[2]]};
  const sNear=(x,z)=>{let bi=0,bd=1e9;SLOOP.forEach((q,i)=>{const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;bi=i}});return SLL[bi]};
  const fwd=(a,b)=>((b-a)%STOT+STOT)%STOT;/* quãng đường xuôi chiều từ a tới b */
  const gapFree=(s0,me0)=>sleds.every(o=>o===me0||o.st!=='loop'||(fwd(o.s,s0)>14&&fwd(s0,o.s)>9));/* điểm nhập trống: không xe nào sắp tới trong 14 m hay vừa qua trong 9 m */
  let mySled=null,sledPick=null;
  const sledStart=(o,rider)=>{o.rider=rider;o.npc.visible=rider==='npc';o.from=[o.g.position.x,o.g.position.z];const d=SDOCK[o.k];o.to=d.m;o.mS=sNear(...d.m);o.exitS=fwd(0,o.mS-6);o.exit={dock:true};o.st='merge';o.v=0;o.laps=0;o.home=false};
  let sledK=1;window.__sledFast=k=>{sledK=k;return STOT};
  function sledTick(dt0){const dt=dt0*sledK;for(const o of sleds){const g=o.g;
      if(o.st==='park')continue/* 29/11 tối (người dùng dặn): bỏ xe trượt băng mẫu tự chạy, xe chỉ chạy khi khách lên *//* 29/11 (người dùng dặn): mỗi lúc chỉ một xe chạy trên Hồ Băng Lớn, xe tự chạy chỉ xuất phát khi cả hồ trống */
      if(o.st==='merge'||o.st==='leave'){const [tx,tz]=o.to,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);
        if(o.st==='merge'&&d<1.2&&!gapFree(o.mS,o)){o.v=0;continue}
        o.v=Math.min(3,o.v+dt*3);const st=Math.min(d,o.v*dt);if(d>.05){g.position.x+=dx/d*st;g.position.z+=dz/d*st;let ry=Math.atan2(dx,dz),dr=ry-g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));g.rotation.y+=dr*Math.min(1,dt*4)}
        if(d<.1){if(o.st==='merge'){o.st='loop';o.s=o.mS}else{
          if(o.exit.dock){o.st='park';o.rider=null;o.npc.visible=false;const d0=SDOCK[o.k];g.rotation.y=Math.atan2(d0.m[0]-d0.p[0],d0.m[1]-d0.p[1])}
          else{if(o===mySled){mySled=null;const [lx,lz]=o.exit.land;stand();P.x=lx;P.z=lz;P.a=g.rotation.y;caption('🛷 Đã ghé bờ. Xe tự chạy về bến.',4000)}o.rider=null;o.npc.visible=false;o.from=null;o.to=[...SLOOP[0]];o.to=[...sAt(sNear(g.position.x,g.position.z)+5)].slice(0,2);o.mS=sNear(...o.to);const d0=SDOCK[o.k];o.exitS=fwd(0,sNear(...d0.m)-6);o.exit={dock:true};o.st='merge';o.v=0}}}continue}
      if(o.st==='loop'){let vmax=o.rider==='me'?5.5:o.home?8:4.5;if(P.mode==='walk'){const fx=o.g.position.x+Math.sin(o.g.rotation.y)*2.5,fz=o.g.position.z+Math.cos(o.g.rotation.y)*2.5;if(Math.hypot(P.x-fx,P.z-fz)<3.2)vmax=0}/* nhường người đi bộ trên băng */for(const q of sleds)if(q!==o&&q.st==='loop'){const ahead=fwd(o.s,q.s);if(ahead<16)vmax=Math.min(vmax,Math.max(0,(ahead-9)/7)*q.v+(ahead>9?.6:0))}/* giữ khoảng cách xe trước */
        o.v+=(vmax-o.v)*Math.min(1,dt*1.8);const ns=o.s+o.v*dt,hit=o.exitS!=null&&fwd(o.s,o.exitS)<=o.v*dt+.01&&(o.rider!=='npc'||o.home||o.laps>0||fwd(o.mS,o.s)>STOT*.5);
        if(fwd(o.mS,ns)<fwd(o.mS,o.s))o.laps++;o.s=ns%STOT;const [x,z,ry]=sAt(o.s);g.position.set(x,ICE_Y,z);let dr=ry-g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));g.rotation.y+=dr*Math.min(1,dt*6);
        if(hit){o.st='leave';o.v=Math.min(o.v,3);o.to=o.exit.dock?SDOCK[o.k].p:o.exit.water}}}}
  // bấm vào bờ khi đang ngồi xe: xe chạy tiếp tới điểm gần chỗ bấm nhất trên vòng rồi rẽ vào bờ
  function sledLand(x,z){const o=mySled;if(!o)return false;const a=Math.atan2(0,1);const s0=sNear(x,z),q=sAt(s0),aa=q[3],water=lakeShore(aa,-1.6),land=lakeShore(aa,1.8);
    o.exitS=fwd(0,s0);o.exit={water,land};if(o.st==='park'){}caption('🛷 Xe sẽ ghé bờ chỗ bạn chọn.',3500);return true}
  // ---------- Xe trượt gỗ dáng cong dùng chung (vẽ lại theo ảnh mẫu 28/11): càng trượt cong cuộn phía trước, hai càng uốn móc phía sau, thành kem, đệm ghế đỏ,
  // khăn kem thêu bông tuyết đỏ vắt bên hông, tuyết đọng nhẹ trên thành. Bản Giáng sinh (chỉ hiện khi bật 🎄): dây đèn nhỏ ấm viền thành xe và càng trượt,
  // hộp quà đỏ nơ vàng sau ghế, cụm lá thông nơ đỏ bên hông, ánh ấm hắt dưới xe. Không đèn lồng. Đơn vị: xe husky (dài ~2,4 m); xe ông già Noel phóng to.
  const CURL=new THREE.TorusGeometry(1,.11,4,9,Math.PI).toNonIndexed(),CURL2=new THREE.TorusGeometry(1,.24,4,8,Math.PI).toNonIndexed(),HARN=new THREE.TorusGeometry(1,.13,4,12).toNonIndexed();
  const segB=(B,col,a,b,th)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);B.add(G.box,col,MX((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,th,th,l+th*.6,-Math.asin(dy/l),Math.atan2(dx,dz),0))};
  const glowTex=(()=>{let t=null;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(255,190,110,.85)');r.addColorStop(.45,'rgba(255,160,70,.32)');r.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=r;g.fillRect(0,0,128,128);t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}})();
  const groundGlow=(w,d,x,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(x,.03,z);m.renderOrder=2;return m};
  {/* 05/12: vũng sáng ấm hắt ra trước mỗi gian hàng và trên sàn sân khấu, chỉ đêm Giáng sinh (mặt phẳng cộng sáng, không phải đèn động) */
    const pool=(x,y,z,ry,w,d,op)=>{const m=groundGlow(w,d,0,0);m.position.set(x,y,z);m.rotation.y=ry;m.material.opacity=op;xmasOnly.push(m);sc.add(m)};
    for(const b of BOOTHS){const fx=b.x+Math.sin(b.ry)*1.9*b.s,fz=b.z+Math.cos(b.ry)*1.9*b.s;pool(fx,H(fx,fz)+.06,fz,b.ry,6.4,4.2,.55)}
    {const {x,z,ry}=STG;pool(x,H(x,z)+.9+.1,z,ry,9.4,5.6,.5);const fx=x+Math.sin(ry)*5,fz=z+Math.cos(ry)*5;pool(fx,H(fx,fz)+.06,fz,ry,10,4,.35)}}
  function woodSled(grp,s,dz){const B=new Batch(),X=new Batch(),XG=new Batch();for(const q of [B,X,XG])q.at(0,0,dz,0,s);
    const WD='#6b4428',WL='#9a6a3e',CR='#e8dcc8',RD='#a3282b',RDK='#7e1f22',SN='#f4f7fc',hw=.45;
    const curlFront=(x,y,z,r)=>B.add(CURL,WD,MX(x,y+r,z,r,r,r*1.6,0,-Math.PI/2,-Math.PI/2));
    for(const sx of [-hw,hw]){
      B.b(WD,sx,.035,-.25,.05,.05,2.2);curlFront(sx,.035,.85,.22);/* càng trượt cuộn lên phía trước */
      for(const sz of [-.95,-.35,.25])B.b(WL,sx,.18,sz,.04,.3,.04);/* chân đỡ */
      B.b(CR,sx,.45,-.32,.04,.26,1.86);/* thành kem */
      const ra=[sx,.5,.84],rb=[sx,.78,-1.2];segB(B,WL,ra,rb,.045);segB(B,SN,[sx,.535,.82],[sx,.815,-1.18],.04);/* thanh thành gỗ, tuyết đọng */
      for(const sz of [-.9,-.45,0,.45]){const t=(.84-sz)/2.04,y=.5+.28*t;B.b(WL,sx,(.58+y)/2,sz,.03,y-.58,.03)}/* song chắn */
      segB(B,WL,[sx,.5,.84],[sx,.32,.72],.04);
      B.b(WD,sx,.66,-1.3,.05,1.26,.05);/* càng sau thẳng đứng */
      B.add(CURL2,WD,MX(sx,1.39,-1.3,.1,.1,.1,0,-Math.PI/2,Math.PI/2));/* móc uốn trên đầu càng sau */
      B.add(G.sph,SN,MX(sx,1.5,-1.3,.05,.025,.05))}
    B.b(WL,0,.32,-.28,.92,.04,2.04);/* sàn */B.b(WD,0,1.12,-1.3,.9,.045,.045);B.b(SN,0,1.155,-1.3,.9,.025,.06);/* tay vịn */B.b(WD,0,.6,-1.3,.9,.04,.04);
    B.b(CR,0,.47,-.35,.82,.26,.7);B.b(RD,0,.64,-.35,.8,.1,.7);B.b(RDK,0,.69,-.35,.72,.025,.62);/* đệm ghế đỏ */
    B.b(RD,0,.92,-.78,.8,.48,.13,0,-.18);B.b(RDK,0,.92,-.715,.66,.36,.02,0,-.18);/* lưng tựa đỏ */
    B.b(CR,0,.48,.79,.86,.3,.04);segB(B,SN,[-hw+.04,.535,.82],[hw-.04,.535,.82],.035);/* tấm chắn trước */
    // khăn kem bông tuyết đỏ vắt qua thành trái (cùng bên với cụm lá thông, như ảnh mẫu)
    const kx=-hw;B.b(CR,kx-.035,.5,-.32,.025,.42,.5);B.b(CR,kx+.01,.69,-.32,.1,.03,.5);for(let i=0;i<6;i++)B.b('#d8cdb8',kx-.036,.27,-.52+i*.08,.02,.05,.015);
    for(let k=0;k<3;k++)B.b(RD,kx-.05,.53,-.32,.01,.26,.025,0,k*Math.PI/3);for(let k=0;k<6;k++){const a=k*Math.PI/3,cy=.53+Math.cos(a)*.1,cz=-.32+Math.sin(a)*.1;B.b(RD,kx-.05,cy,cz,.01,.06,.02,0,a+Math.PI/2)}
    // bản Giáng sinh: quà, lá thông, đèn, ánh ấm
    X.b(RD,.12,.48,-1.07,.3,.3,.3);X.b('#e2b44a',.12,.48,-1.07,.31,.31,.06);X.b('#e2b44a',.12,.48,-1.07,.06,.31,.31);for(const sx of [-1,1])X.add(G.sph,'#e2b44a',MX(.12+sx*.06,.66,-1.07,.07,.045,.04,0,0,sx*.5));
    X.b('#2f6a3c',-.14,.4,-1.07,.2,.16,.2);X.b('#e2b44a',-.14,.4,-1.07,.21,.17,.04);
    for(const [y,z,r] of [[.55,-.85,.13],[.47,-.98,.11],[.48,-.72,.11],[.62,-.96,.1],[.62,-.74,.1],[.42,-.85,.09]])X.add(G.ico,'#2e5b39',MX(-hw-.07,y,z-.05,.07,r,r));
    X.add(G.sph,RD,MX(-hw-.15,.56,-.85,.03,.07,.05,0,0,0));for(const sz of [-1,1])X.add(G.sph,RD,MX(-hw-.15,.56,-.85+sz*.07,.025,.05,.07,sz*.4,0,0));for(const [y,z] of [[.48,-.8],[.5,-.9],[.45,-.86]])X.add(G.sphLo,'#c4262b',MX(-hw-.14,y,z,.025));
    const bl=(a,b,n)=>{for(let i=0;i<=n;i++){const t=i/n;XG.add(G.sphLo,i%3===1?'#ffe2a8':'#ffc670',MX(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,.022))}};
    for(const sx of [-hw,hw]){const o=sx>0?.035:-.035;bl([sx+o,.56,.82],[sx+o,.84,-1.18],16);bl([sx+o,.075,.8],[sx+o,.075,-1.3],14);bl([sx+o,.1,-1.3],[sx+o,1.25,-1.3],8);for(let i=0;i<=6;i++){const a=-Math.PI/2+i/6*Math.PI;XG.add(G.sphLo,'#ffc670',MX(sx+o,.035+.22+Math.sin(a)*.22,.85+Math.cos(a)*.22,.022))}}
    bl([-hw+.06,.56,.84],[hw-.06,.56,.84],6);bl([-hw+.06,1.17,-1.33],[hw-.06,1.17,-1.33],6);
    grp.add(B.mesh(LAM));const xm=new THREE.Group();const gl=groundGlow(2*s,3.2*s,0,dz-.25*s);xm.add(X.mesh(LAM),XG.mesh(GLOW),gl);xm.userData.glow=gl;grp.add(xm);xmasOnly.push(xm);return xm}
  // ---------- 3 Rừng Thông & Husky ----------
  const huskyG=new THREE.Group();const dogs=[];{const DG=(()=>{const B=new Batch();const g='#7d8590',d='#535a65',w='#f3f2ee',hr='#b3282b';/* husky xám trắng, mặt nạ trắng, đuôi cong, đai kéo đỏ (theo ảnh mẫu 28/11) */
      B.add(G.sph,g,MX(0,.52,0,.19,.19,.4));B.add(G.sph,d,MX(0,.6,-.05,.13,.1,.3));B.add(G.sph,w,MX(0,.44,.03,.16,.14,.34));B.add(G.sph,w,MX(0,.54,.3,.15,.17,.15));
      B.add(G.sph,g,MX(0,.68,.36,.12,.15,.14,-.5,0,0));B.add(G.sph,g,MX(0,.78,.46,.14,.13,.15));B.add(G.sph,w,MX(0,.74,.54,.115,.09,.1));B.add(G.sph,w,MX(0,.71,.62,.06,.055,.1));B.add(G.sph,'#1f1d1c',MX(0,.73,.715,.026,.022,.02));
      for(const sx of [-1,1]){B.add(G.cone,g,MX(sx*.075,.94,.43,.045,.13,.04,0,0,-sx*.15));B.add(G.cone,w,MX(sx*.075,.93,.445,.025,.08,.02,0,0,-sx*.15));B.b('#26231f',sx*.055,.8,.585,.025,.02,.01);for(const sz of [-.26,.26]){B.add(G.cyl,w,MX(sx*.09,.21,sz,.045,.42,.045));B.add(G.sph,w,MX(sx*.09,.02,sz+.02,.05,.025,.06))}}
      B.add(G.sph,g,MX(0,.7,-.42,.065,.065,.13,-1,0,0));B.add(G.sph,g,MX(0,.82,-.38,.07,.08,.08));B.add(G.sph,w,MX(0,.86,-.3,.06,.05,.06));
      B.add(HARN,hr,MX(0,.55,.25,.165,.185,.3));B.add(HARN,hr,MX(0,.53,-.08,.2,.2,.3));B.b(hr,0,.715,.05,.05,.03,.44);return B.geo()})();
    for(let i=0;i<6;i++){const m=new THREE.Mesh(DG,LAM);m.position.set(i%2?.4:-.4,0,2.2+Math.floor(i/2)*1.2);huskyG.add(m);dogs.push(m)}
    woodSled(huskyG,1,0);const B=new Batch();for(const sx of [-.4,.4]){segB(B,'#7a3a26',[sx*.6,.42,.9],[sx,.6,2.2],.025);segB(B,'#7a3a26',[sx,.6,2.2],[sx,.62,4.9],.025)}segB(B,'#7a3a26',[-.24,.42,.9],[.24,.42,.9],.025);
    huskyG.add(B.mesh(LAM));const hgl=groundGlow(2.2,4.4,0,3.4);xmasOnly.push(hgl);huskyG.add(hgl);sc.add(huskyG)}
  // ---------- Chuyến xe trao Yên: xe tuần lộc của ông già Noel bay qua 5 ống khói trong làng, chạm để thả một lời chúc; lúc nào cũng chơi được ----------
  const SP={x:FARM.x-23,z:FARM.z+5,ry:Math.PI},santaG=new THREE.Group(),santaLegs=[];let santaGlow=null;
  {const B=new Batch(),G0='#d6b04a',RD='#a8262b';
    santaGlow=woodSled(santaG,2,.5).userData.glow;/* 28/11: xe gỗ dáng cong như xe husky (phóng to), bản Giáng sinh hiện khi bật 🎄 */
    B.add(G.sph,'#7a4a2e',MX(0,1.72,-.95,.3,.34,.26));B.add(G.sph,'#6a3f27',MX(0,2.02,-.95,.1,.08,.1));/* túi quà nhỏ giữa hai chỗ ngồi */
    // ông già Noel ngồi ghế trước, bên trái; chỗ trống bên phải dành cho bạn
    B.add(G.cyl12,'#b8262b',MX(-.45,1.75,-.2,.42,.9,.38));B.add(G.sph,'#f1e2d0',MX(-.45,2.35,-.15,.22));B.add(G.sph,'#ffffff',MX(-.45,2.2,0,.24,.26,.16));B.add(G.cone,'#b8262b',MX(-.45,2.65,-.18,.22,.45,.22,-.3,0,0));B.add(G.sphLo,'#ffffff',MX(-.45,2.86,-.3,.08));B.b('#2b2622',-.45,1.42,-.2,.86,.08,.4);
    for(const sx of [-.6,.6])segB(B,'#7a3a26',[sx*.5,.85,2.5],[sx,1.05,5.6],.04);/* dây kéo nối xe với đàn tuần lộc */
    const deer=(lx,lz)=>{const br='#8f7c66',dk='#4f4032',lt='#efe7d8',an='#cdb894';B.add(G.sph,br,MX(lx,1.05,lz,.38,.36,.76));B.add(G.sph,lt,MX(lx,.98,lz+.48,.3,.32,.24));B.add(G.cyl,lt,MX(lx,1.45,lz+.68,.14,.62,.14,-.5,0,0));B.add(G.sph,br,MX(lx,1.72,lz+.96,.15,.15,.26));B.add(G.sph,'#b8322c',MX(lx,1.68,lz+1.2,.06));
      for(const sx of [-1,1]){for(const sz of [-.42,.42])B.add(G.cyl,dk,MX(lx+sx*.18,.45,lz+sz,.05,.9,.05));B.add(G.cyl,an,MX(lx+sx*.2,2.1,lz+.85,.03,.65,.03,-.35,0,-sx*.45));B.add(G.cyl,an,MX(lx+sx*.42,2.45,lz+.7,.025,.45,.025,-.7,0,-sx*.2))}
      B.add(WREATH,'#b8322c',MX(lx,1.03,lz+.26,.92,.9,.42));B.add(G.sphLo,'#e0b04a',MX(lx,.66,lz+.34,.08))};
    for(const [lx,lz] of [[-.6,4.2],[.6,4.2],[-.6,6.2],[.6,6.2]])deer(lx,lz);
    santaG.add(B.mesh(LAM));santaG.position.set(SP.x,H(SP.x,SP.z),SP.z);santaG.rotation.y=SP.ry;sc.add(santaG)}
  STATIONS.push({id:'gift',x:SP.x+2.6,z:SP.z-.5,label:'🎅 Lên xe tuần lộc đi trao Yên'});
  const WISHES=[['🕊','Bình an'],['🔥','Ấm áp'],['✨','Niềm vui'],['🌙','Ngủ ngon'],['🌲','Vững vàng']],SANTA_SAY=['Ống khói năm nay hơi chật, ta thả nhẹ tay thôi nhé.','Nhà này ngủ sớm rồi. Suỵt, khẽ thôi.','Ta già rồi, ngắm cháu thả cho chuẩn.','Nhìn kìa, cửa sổ vừa sáng lên. Đẹp không?','Chà, ống khói này còn ấm. Chắc vừa nấu cacao.'];
  const REAL=['Nhắn một lời cảm ơn cho một người đã giúp bạn gần đây.','Pha cho mình một cốc nước ấm, uống chậm từng ngụm.','Gọi cho một người thân chỉ để hỏi thăm, không cần lý do.','Tối nay tắt màn hình sớm hơn 15 phút và nằm nghe hơi thở.','Viết ra một điều nhỏ hôm nay làm bạn mỉm cười.','Khen một người bên cạnh, thật lòng và cụ thể.'];
  const SR={on:false,leg:0,t:0,legs:[],stops:[],wait:false,gift:null,puffs:[],done:[],lights:[]};
  const giftBar=document.createElement('div');giftBar.className='sn-gift';giftBar.hidden=true;giftBar.innerHTML='<div class="sn-gq">Chọn một lời chúc để thả vào ống khói</div>'+'<button type="button" data-w="skip" class="sn-skip">Bỏ qua nhà này ›</button>';box.append(giftBar);
  giftBar.addEventListener('pointerdown',e=>e.stopPropagation());
  const _gp=new THREE.Vector3(),_gq=new THREE.Vector3();
  // Đường bay một mạch liền: cất cánh, đi vòng trong rồi vòng ngoài các nhà theo một chiều (không lượn qua lại giữa hai vòng), dừng cạnh từng ống khói,
  // phát xong bay một vòng lớn quanh Xứ Yên rồi hạ về bãi đỗ trại tuần lộc. Xuống xe giữa chừng: đứng trước cửa Nhà Mái Cỏ, xe về chuồng ngay. Xe đổi hướng từ từ, có giới hạn tốc độ quay.
  // 29/11 (người dùng báo xe bay xuyên cây thông): các công trình cao. Đường bay và camera đi theo xe phải vượt lên trên chúng, càng gần càng cao
  let TALL=null;const tallL=()=>TALL||(TALL=[[TREE.x,TREE.z,8.2,H(TREE.x,TREE.z)+28.6],[SNOWMAN.x,SNOWMAN.z,4,H(SNOWMAN.x,SNOWMAN.z)+11.5],[WHEEL.x,WHEEL.z,WR+1,H(WHEEL.x,WHEEL.z)+WY+WR+1.5],[RH.x,RH.z,10,H(RH.x,RH.z)+13],[CAR.x,CAR.z,7,H(CAR.x,CAR.z)+9],...VH.filter(v=>v.k==='main').map(v=>[v.x,v.z,7,H(v.x,v.z)+23])]);
  const tallY=(x,z)=>{let y=-1e9;for(const [ox,oz,r,top] of tallL()){const d=Math.hypot(x-ox,z-oz);if(d<r+16)y=Math.max(y,top+2-Math.max(0,d-r)*2.4)}return y};/* độ cao tối thiểu: ngay trên công trình thì cao hơn đỉnh, ra xa thì hạ dần theo sườn dốc */
  const houseY=(x,z)=>{let y=-1e9;for(const v of VHA){const d=Math.hypot(x-v.x,z-v.z);if(d<Math.max(v.w,v.d)*.62+1.2)y=Math.max(y,H(v.x,v.z)+(v.k==='main'?23:v.h*2.4+1.5))}return y};/* nhà trong làng: camera không lọt vào trong nhà */
  let camBK=1;const camBKs=(k,dt)=>(camBK+=(k-camBK)*Math.min(1,dt*(k<camBK?8:1.5)));/* kéo lại gần nhanh, lùi ra xa chậm cho êm */
  const camClear=(t,yaw,D,hy,low)=>{const sx=Math.sin(yaw),sz=Math.cos(yaw);for(const k of [1,.85,.7,.55,.42,.3]){const x=t.x+sx*D*k,z=t.z+sz*D*k;if(t.y+hy*Math.max(.55,k)>Math.max(low?-1e9:tallY(x,z),houseY(x,z))+1.5)return k}return .3};/* low: xe chạy sát mặt tuyết (husky, xe trượt) chỉ cần tránh thân nhà, không né sườn dốc ảo quanh cây thông, vòng quay (trước đây camera bị kéo sát lưng, giật) *//* camera đi theo xe: nếu chỗ đặt camera lọt vào công trình cao thì kéo camera lại gần xe cho tới khi thoáng */
  const flyPath=(wps)=>{const cv=new THREE.CatmullRomCurve3(wps,false,'centripetal'),N=(wps.length-1)*24,pts=[],cum=[0];for(let i=0;i<=N;i++){const q=cv.getPoint(i/N);q.y=Math.max(q.y,H(q.x,q.z)+(i===0||i===N?0:1.2));if(i>2&&i<N-2)q.y=Math.max(q.y,tallY(q.x,q.z));pts.push(q);if(i)cum.push(cum[i-1]+q.distanceTo(pts[i-1]))}return {pts,cum,tot:cum[N],at:d=>{d=Math.max(0,Math.min(cum[N],d));let a=0,b=N;while(b-a>1){const m=(a+b)>>1;if(cum[m]<=d)a=m;else b=m}const t=(d-cum[a])/((cum[b]-cum[a])||1);return pts[a].clone().lerp(pts[b],t)},wpD:k=>cum[Math.min(N,k*24)]}};
  const santaStart=()=>{const ang=c=>Math.atan2(c.z-TREE.z,c.x-TREE.x),rad=c=>Math.hypot(c.x-TREE.x,c.z-TREE.z),inner=CHIMNEYS.filter(c=>rad(c)<VFRONT+12).sort((a,b)=>ang(a)-ang(b)),outer=CHIMNEYS.filter(c=>rad(c)>=VFRONT+12).sort((a,b)=>ang(a)-ang(b)),order=[...inner,...outer];
    const y0=H(SP.x,SP.z)+.02,park=new THREE.Vector3(SP.x,y0,SP.z),fw=[Math.sin(SP.ry),Math.cos(SP.ry)],wps=[park,new THREE.Vector3(SP.x+fw[0]*8,y0+3,SP.z+fw[1]*8),new THREE.Vector3(SP.x+fw[0]*20,y0+14,SP.z+fw[1]*20)],stopK=[];
    let prev=null;for(const c of order){const dx=c.x-(c.ax??TREE.x),dz=c.z-(c.az??TREE.z),l=Math.hypot(dx,dz)||1,off=c.ax!=null?4:3.4,sp=new THREE.Vector3(c.x+dx/l*off,c.y+1.6,c.z+dz/l*off);
      if(!prev){const ax=c.x+dx/l*18,az=c.z+dz/l*18;wps.push(new THREE.Vector3(ax,Math.max(H(ax,az),c.y)+14,az))}/* bay cao tới làng, tới gần nhà đầu tiên mới hạ thấp */
      if(prev){const a0=Math.atan2(prev.z-TREE.z,prev.x-TREE.x),a1=Math.atan2(sp.z-TREE.z,sp.x-TREE.x);let da=a1-a0;da=Math.atan2(Math.sin(da),Math.cos(da));const am=a0+da/2,rm=(Math.hypot(prev.x-TREE.x,prev.z-TREE.z)+Math.hypot(sp.x-TREE.x,sp.z-TREE.z))/2+2;wps.push(new THREE.Vector3(TREE.x+Math.cos(am)*rm,Math.max(prev.y,sp.y)+6,TREE.z+Math.sin(am)*rm))}/* điểm giữa hai nhà nằm trên vòng cung, cao hơn mái: bay vòng theo dãy nhà */
      stopK.push(wps.length);wps.push(sp);prev=sp}
    const CX=30,CZ=15,R=105,a0=Math.atan2(prev.z-CZ,prev.x-CX);for(let k=1;k<=8;k++){const a=a0+k/8*Math.PI*2;wps.push(new THREE.Vector3(CX+Math.cos(a)*R,34,CZ+Math.sin(a)*R))}/* một vòng lớn quanh Xứ Yên */
    wps.push(new THREE.Vector3(SP.x+fw[0]*34,y0+18,SP.z+fw[1]*34),new THREE.Vector3(SP.x+fw[0]*16,y0+7,SP.z+fw[1]*16),new THREE.Vector3(SP.x+fw[0]*6,y0+2,SP.z+fw[1]*6),park.clone());/* 29/11 (người dùng dặn): xong vòng lớn thì hạ về bãi đỗ trại tuần lộc */
    SR.path=flyPath(wps);SR.stopD=stopK.map(k=>SR.path.wpD(k));SR.d=0;SR.v=0;SR.ret=null;
    SR.stops=order;SR.on=true;SR.leg=0;SR.wait=false;SR.done=[];P.mode='santa';P.ride=0;setSit(true);me.visible=true;
    caption('🎅 Ho ho, lên xe nào! Tuần lộc đưa cháu qua '+order.length+' nhà có ống khói. Mỗi nhà thả một lời chúc là xong. Rồi ta bay một vòng Xứ Yên và về trại tuần lộc. Muốn về nhà trước thì cứ bấm Xuống xe.',8000)};
  // Xe không người: từ chỗ hiện tại bay lên, vòng về bãi đỗ cạnh trại tuần lộc
  const santaPark=()=>{SR.ret=null;santaG.position.set(SP.x,H(SP.x,SP.z),SP.z);santaG.rotation.set(0,SP.ry,0)};/* 29/11 (người dùng dặn): kết thúc chuyến thì xe về ngay chuồng tuần lộc */
  const santaHead=(p,q,dt,k)=>{if(Math.hypot(q.x-p.x,q.z-p.z)>.02){const hd=Math.atan2(q.x-p.x,q.z-p.z);let d=hd-santaG.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));santaG.rotation.y+=Math.sign(d)*Math.min(Math.abs(d)*Math.min(1,dt*1.6),.9*dt)}/* quay đầu từ từ, tối đa ~50 độ mỗi giây */
    const pt=-Math.max(-.3,Math.min(.3,(q.y-p.y)/(Math.hypot(q.x-p.x,q.z-p.z)+.01)*.8));santaG.rotation.x+=(pt*k-santaG.rotation.x)*Math.min(1,dt*2)};
  const santaEnd=(early)=>{SR.on=false;SR.wait=false;giftBar.hidden=true;if(window.yenAuto6)window.yenAuto6(giftBar,null);if(SR.gift){sc.remove(SR.gift.m);SR.gift.m.geometry.dispose();SR.gift=null}santaPark();
    if(!early){const task=REAL[(Math.random()*REAL.length)|0];caption('🎅 Về tới trại tuần lộc rồi. Cảm ơn cháu đã trao Yên cho '+SR.done.length+' nhà. Món quà của ta cho cháu: '+task,12000);
      if(window.__xuyenJournal)window.__xuyenJournal('Chuyến xe trao Yên: đã thả '+(SR.done.length?SR.done.join(', '):'những lời chúc')+'. Mang Yên về đời thực: '+task,'🎅 Chuyến xe trao Yên')}};
  /* 05/12 (người dùng dặn): bỏ hàng nút lời chúc; năm túi quà màu hiện lơ lửng phía trên ống khói khi xe dừng, chạm túi nào thì thả túi đó. Túi luôn xoay ngang theo màn hình và giữ cỡ dễ chạm */
  const BAGC=['#b8322c','#2f5b48','#d6b04a','#3d6fb0','#c46a8a'],bagG=new THREE.Group(),bagHits=[];bagG.visible=false;sc.add(bagG);
  /* 05/12 (người dùng dặn): quà là hộp quà nhiều dáng, có ruy băng thắt nơ và ánh lấp lánh nhẹ; chất thêm hộp quà lên xe ông già Noel */
  const GIFT_RB=['#f4d77a','#f4efe6','#b8322c','#f4d77a','#f4efe6'],giftTx=[];/* 05/12 (người dùng dặn): bỏ ánh nhấp nháy, vẽ hoa văn lên giấy gói: chấm bi, sọc chéo, ngôi sao, hoa tuyết, trái tim */
  const giftMap=i=>{if(giftTx[i])return giftTx[i];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=BAGC[i];x.fillRect(0,0,128,128);x.fillStyle=x.strokeStyle='rgba(255,246,220,.8)';x.lineWidth=5;x.lineCap='round';
    const at=f=>{for(const [a,b] of [[32,32],[96,32],[0,96],[64,96],[128,96]]){x.save();x.translate(a,b);f();x.restore()}};
    if(i===0)at(()=>{x.beginPath();x.arc(0,0,11,0,7);x.fill()});
    else if(i===1){x.lineWidth=12;for(let k=-128;k<256;k+=42){x.beginPath();x.moveTo(k,0);x.lineTo(k+128,128);x.stroke()}}
    else if(i===2)at(()=>{x.beginPath();for(let k=0;k<10;k++){const r=k%2?7:17,a=-Math.PI/2+k*Math.PI/5;x[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.fill()});
    else if(i===3)at(()=>{x.lineWidth=4;for(let k=0;k<3;k++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(-16,0);x.lineTo(16,0);x.stroke()}});
    else at(()=>{x.beginPath();x.moveTo(0,14);x.bezierCurveTo(-22,-2,-12,-18,0,-6);x.bezierCurveTo(12,-18,22,-2,0,14);x.fill()});
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(2,2);return giftTx[i]=tx};
  const mkGift=(i)=>{const g=new THREE.Group(),col=BAGC[i%5],rc=GIFT_RB[i%5],M=c=>new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.12}),[w,h,d,cyl]=[[.62,.62,.62,0],[.46,.82,.46,0],[.84,.38,.6,0],[.66,.56,.66,16],[.7,.5,.7,6]][i%5];
    const body=new THREE.Mesh(cyl?new THREE.CylinderGeometry(w/2,w/2,h,cyl):new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({map:giftMap(i%5),emissive:col,emissiveIntensity:.1}));g.add(body);const lid=new THREE.Mesh(cyl?new THREE.CylinderGeometry(w/2+.03,w/2+.03,.1,cyl):new THREE.BoxGeometry(w+.06,.1,d+.06),M(col));lid.position.y=h/2-.03;g.add(lid);
    const rm=M(rc),r1=new THREE.Mesh(new THREE.BoxGeometry(w+.08,h+.05,.1),rm),r2=new THREE.Mesh(new THREE.BoxGeometry(.1,h+.05,d+.08),rm);g.add(r1,r2);
    for(const s of [-1,1]){const lp=new THREE.Mesh(new THREE.TorusGeometry(.1,.035,6,12),rm);lp.position.set(s*.1,h/2+.1,0);lp.rotation.set(0,0,s*.6);lp.scale.set(1.25,.8,1);g.add(lp);const tl=new THREE.Mesh(new THREE.BoxGeometry(.06,.02,.2),rm);tl.position.set(s*.1,h/2+.04,.12);tl.rotation.y=s*.5;g.add(tl)}const kn=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),rm);kn.position.y=h/2+.09;g.add(kn);
    g.userData.h=h;return g};
  {const pile=[[0,-.42,1.62,-1.2,.62,.3],[1,.36,1.72,-1.25,.6,-.4],[2,0,1.5,-1.75,.62,.2],[3,-.4,1.52,-1.72,.55,0],[4,.42,1.5,-1.8,.55,.5],[1,0,2.08,-1.45,.5,.8],[0,.05,1.95,-.95,.42,-.3],[2,-.38,1.3,-2.5,.75,.15],[3,.42,1.36,-2.45,.7,0],[1,.05,1.42,-2.85,.7,.6],[4,0,1.75,-2.5,.5,.3]];for(const [k,x,y,z,s,ry] of pile){const g=mkGift(k);g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=ry;santaG.add(g)}}
  WISHES.forEach((w,i)=>{const g=new THREE.Group(),bx=mkGift(i);bx.rotation.set(.38,.62,0);bx.position.y=.02;g.add(bx);
    const c=document.createElement('canvas');c.width=256;c.height=112;const x=c.getContext('2d');x.fillStyle='#0b1424cc';x.beginPath();x.roundRect(4,4,248,104,26);x.fill();x.fillStyle='#f6ecd2';x.textAlign='center';x.textBaseline='middle';x.font='600 40px system-ui,sans-serif';x.fillText(w[0]+' '+w[1],128,58);const btx=new THREE.CanvasTexture(c);btx.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:btx,depthTest:false,fog:false}));sp.scale.set(1.25,.55,1);sp.position.y=1.05;sp.renderOrder=20;g.add(sp);
    const h=new THREE.Mesh(new THREE.BoxGeometry(1.15,1.9,.6),new THREE.MeshBasicMaterial({visible:false}));h.position.y=.35;h.userData.bag=i;g.add(h);bagHits.push(h);bagG.add(g)});
  const bagTick=()=>{const on=P.mode==='santa'&&SR.on&&SR.wait&&!SR.gift;if(bagG.visible!==on)bagG.visible=on;if(!on)return;const ch=SR.stops[SR.leg-1],d=Math.max(5,Math.min(14,(ch?cam.position.distanceTo(_bv.set(ch.x,ch.y,ch.z)):9)*.8)),c=_bv.set(0,.1,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(d).add(cam.position),hw=d*Math.tan(cam.fov*Math.PI/360)*cam.aspect,s=Math.min(d*.1,hw*1.8/6.3);/* hàng túi lơ lửng giữa màn hình, phía trên ống khói, luôn vừa bề ngang */_br.set(1,0,0).applyQuaternion(cam.quaternion);bagG.children.forEach((g,i)=>{g.position.copy(c).addScaledVector(_br,(i-2)*1.25*s);g.scale.setScalar(s);g.quaternion.copy(cam.quaternion)})},_bv=new THREE.Vector3(),_br=new THREE.Vector3();
  const santaDrop=i=>{if(!SR.wait||SR.gift)return;if(window.yenAuto6)window.yenAuto6(giftBar,null);const c=SR.stops[SR.leg-1];if(i==='skip'){giftBar.hidden=true;SR.wait=false;caption('🎅 Nhà này để lần sau vậy.',2500);return}
    const w=WISHES[i],m=mkGift(i);m.scale.setScalar(.8);m.geometry={dispose(){}};/* hộp quà rơi vào ống khói: nhóm dùng chung hình khối, không cần huỷ */m.position.copy(bagG.visible?bagG.children[i].position:santaG.position);if(!bagG.visible)m.position.y+=1.9;sc.add(m);
    SR.gift={m,a:m.position.clone(),b:new THREE.Vector3(c.x,c.y-.2,c.z),t:0,w:w[1],c};giftBar.hidden=true};
  giftBar.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b)santaDrop(b.dataset.w==='skip'?'skip':+b.dataset.w)});
  const santaTick=dt=>{bagTick();if(SR.fast)dt*=8;if(!SR.on){const R=SR.ret;if(R){const left=R.tot-SR.rd;SR.rv+=(Math.min(9,Math.max(1.5,left*.5))-SR.rv)*Math.min(1,dt*1.5);SR.rd=Math.min(R.tot,SR.rd+SR.rv*dt);const p=R.at(SR.rd),q=R.at(SR.rd+1.5);santaG.position.copy(p);santaHead(p,q,dt,1);if(SR.rd>=R.tot){SR.ret=null;santaG.rotation.set(0,SP.ry,0)}}return}
    if(SR.gift){const g=SR.gift;g.t=Math.min(1,g.t+dt/1.1);g.m.position.lerpVectors(g.a,g.b,g.t);g.m.position.y+=Math.sin(g.t*Math.PI)*2.2;g.m.rotation.set(g.t*6,g.t*4,0);
      if(g.t>=1){sc.remove(g.m);g.m.geometry.dispose();for(let k=0;k<7;k++){const p=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),new THREE.MeshBasicMaterial({color:'#f4f6fa',transparent:true,opacity:.8,fog:false}));p.position.set(g.c.x+(Math.random()-.5)*.4,g.c.y+.3,g.c.z+(Math.random()-.5)*.4);p.userData={v:.9+Math.random()*.8,dx:(Math.random()-.5)*.5,life:0};sc.add(p);SR.puffs.push(p)}
        const l=new THREE.PointLight('#ffc27a',0,16,1.6);l.position.set(g.c.x,g.c.y-3,g.c.z);sc.add(l);SR.lights.push({l,t:0});SR.done.push(g.w);caption('🎅 '+SANTA_SAY[(SR.leg-1)%SANTA_SAY.length]+'  ('+g.w+')',4500);SR.gift=null;SR.wait=false}}
    for(let i=SR.puffs.length-1;i>=0;i--){const p=SR.puffs[i],u=p.userData;u.life+=dt;p.position.y+=u.v*dt;p.position.x+=u.dx*dt;p.scale.setScalar(1+u.life*1.6);p.material.opacity=Math.max(0,.8-u.life*.45);if(u.life>1.8){sc.remove(p);p.geometry.dispose();p.material.dispose();SR.puffs.splice(i,1)}}
    for(const o of SR.lights)if(o.t<1){o.t=Math.min(1,o.t+dt*.6);o.l.intensity=o.t*14}
    if(SR.wait)return;const Pth=SR.path,nx=SR.leg<SR.stopD.length?SR.stopD[SR.leg]:Pth.tot,left=nx-SR.d;
    SR.v+=(Math.min(SR.leg>=SR.stopD.length&&left>40?13:8,Math.max(1.2,left*.55),1.5+SR.d*.6)-SR.v)*Math.min(1,dt*1.5);SR.d=Math.min(nx,SR.d+SR.v*dt);const p=Pth.at(SR.d),q=Pth.at(SR.d+1.5);santaG.position.copy(p);santaHead(p,q,dt,1);/* chậm dần khi tới ống khói, nhanh dần khi rời đi */
    if(SR.d>=nx-.01){if(SR.leg<SR.stopD.length){SR.leg++;SR.wait=true;giftBar.querySelector('.sn-gq').textContent='🎅 Nhà '+SR.leg+'/'+SR.stops.length+' · Chạm một hộp quà để thả lời chúc vào ống khói. Sau 6 giây ông chọn giúp.';giftBar.hidden=false;SR.v=0;clearTimeout(capT);capEl.classList.remove('on');/* 29/11: số nhà ghi ngay trên bảng lời chúc, không hiện thêm dòng chữ đè lên bảng */if(window.yenAuto6)window.yenAuto6(giftBar,()=>{if(SR.wait&&!SR.gift)santaDrop(Math.floor(Math.random()*WISHES.length))})/* 29/11: quá 6 giây chưa chọn thì tự chọn một lời chúc */}
      else{santaEnd(false);stand(true);P.a=Math.atan2(SP.x-P.x,SP.z-P.z);P.yaw=P.a+Math.PI;P.camAim=null;first=true}}};/* về tới trại: đứng cạnh xe, kết thúc hoạt động */
  window.__santa=()=>({on:SR.on,leg:SR.leg,wait:SR.wait,done:SR.done.slice(),stops:SR.stops.length,d:SR.path?+SR.d.toFixed(1):0,tot:SR.path?+SR.path.tot.toFixed(0):0,ret:!!SR.ret});window.__santaDrop=i=>santaDrop(i);window.__santaFast=()=>{SR.fast=1};
  // nhà gỗ mở (chuồng, chòi nghỉ, xưởng): cột, vách sau, mái dốc phủ tuyết, dây đèn
  function openShed(x,z,ry,w,d,h,o){o=o||{};const y=H(x,z),col=o.col||'#98745a';S.at(x,y,z,ry);L.at(x,y,z,ry);
    S.b('#7a756e',0,.08,0,w+.4,.16,d+.4);S.b(col,0,h/2,-d/2+.15,w,h,.3);for(const sx of [-1,1])S.b(col,sx*(w/2-.15),h/2,0,.3,h,d);
    for(let i=0;i<=Math.round(w/2.4);i++){const px=-w/2+.2+i*(w-.4)/Math.round(w/2.4);S.b('#a8805c',px,h/2,d/2-.2,.26,h,.26);if(o.stalls&&i>0&&i<Math.round(w/2.4))S.b(col,px,.6,0,.12,1.2,d-.6)}
    const a=.6,rh=Math.tan(a)*(d/2+.5),Lr=(d/2+.6)/Math.cos(a);for(const sd of [-1,1]){S.b('#8a6a4a',0,h+rh/2,sd*(d/4+.15),w+.8,.2,Lr,sd*a,0,0);S.b(SNOW,0,h+rh/2+.22,sd*(d/4+.15),w+.9,.3,Lr+.05,sd*a,0,0)}
    if(o.chimney){S.b('#9a958e',w/2-1,h+rh*.6,-d*.2,.8,2.4,.8);S.b(SNOW,w/2-1,h+rh*.6+1.25,-d*.2,.95,.2,.95)}
    stringLights(L,-w/2-.4,h,d/2+.2,w/2+.4,h,d/2+.2,Math.round(w*1.6),.15);if(o.wreath){XS.T=S.T;XS.add(WREATH,'#2f5b48',MX(0,h+rh*.45,d/2+.35,1));XS.add(G.sphLo,'#a5302a',MX(0,h+rh*.45-.42,d/2+.4,.1));XS.reset()}
    S.reset();L.reset();block(x,z,Math.max(w,d)/2+.6);blockBox(x,z,ry,w/2+.2,d/2+.2)}
  // nhà kính mái gỗ (café ấm): khung gỗ, kính sáng vàng, mái tuyết
  function glassHouse(x,z,ry,w,d,h){const y=H(x,z);S.at(x,y,z,ry);L.at(x,y,z,ry);S.b('#8f98a3',0,.12,0,w+.6,.24,d+.6);
    L.b('#d9a868',0,h/2+.2,0,w-.2,h-.2,d-.2);S.b('#a8805c',0,h*.55,0,w+.05,.12,d+.05);for(let i=0;i<=4;i++){const t=-w/2+i*w/4;for(const sz of [-1,1])S.b('#a8805c',t,h/2+.2,sz*d/2,.16,h,.16)}for(let i=0;i<=3;i++){const t=-d/2+i*d/3;for(const sx of [-1,1])S.b('#a8805c',sx*w/2,h/2+.2,t,.16,h,.16)}
    for(const sz of [-1,1])S.b('#a8805c',0,h+.2,sz*d/2,w+.2,.2,.2);const a=.5,rh=Math.tan(a)*(d/2+.5),Lr=(d/2+.7)/Math.cos(a);
    for(const sd of [-1,1]){S.b('#8a6a4a',0,h+.2+rh/2,sd*(d/4+.2),w+1,.22,Lr,sd*a,0,0);S.b(SNOW,0,h+.42+rh/2,sd*(d/4+.2),w+1.1,.3,Lr+.05,sd*a,0,0)}
    stringLights(L,-w/2-.5,h+.25,d/2+.4,w/2+.5,h+.25,d/2+.4,Math.round(w*1.6),.12);S.reset();L.reset();block(x,z,Math.max(w,d)/2+.8);blockBox(x,z,ry,w/2+.3,d/2+.3)}
  // hàng rào gỗ thấp hai bên đường xe kéo, đèn lồng Bắc Âu cách quãng: tách đường xe với lối đi bộ
  function trailRails(pts,off,every){let acc=0;for(let i=0;i+1<pts.length;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len,ang=Math.atan2(ux,uz),n=Math.max(1,Math.round(len/3));
    for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n;for(const sd of [-1,1]){const x0=ax+(bx-ax)*t0-uz*off*sd,z0=az+(bz-az)*t0+ux*off*sd,x1=ax+(bx-ax)*t1-uz*off*sd,z1=az+(bz-az)*t1+ux*off*sd,mx=(x0+x1)/2,mz=(z0+z1)/2;
      S.b('#9a7a5a',x0,H(x0,z0)+.35,z0,.1,.7,.1);S.b('#b8906a',mx,H(mx,mz)+.55,mz,.06,.07,len/n,ang);S.b(SNOW,mx,H(mx,mz)+.62,mz,.1,.04,len/n,ang);bulb(mx,H(mx,mz)+.68,mz)}}}}
  // nhà gỗ sồi sáng có đầu hồi kính lớn khung gỗ chéo (nhà trại husky, nhà trang trại tuần lộc)
  function glassGable(x,z,ry,w,d,h,o){cabin(x,z,ry,Object.assign({w,d,h},o||{}));const y=H(x,z),rh=Math.tan(.72)*(w/2);S.at(x,y,z,ry);L.at(x,y,z,ry);
    L.b('#ffd9a0',0,h*.5,d/2+.05,w*.72,h*.92,.05);L.add(G.prism,'#ffd9a0',MX(0,h,d/2+.05,w*.62,rh*.72,.05));
    for(const sx of [-1,-.33,.33,1])S.b('#8a6a4a',sx*w*.36,h*.5,d/2+.1,.14,h*.92,.08);S.b('#8a6a4a',0,h,d/2+.1,w*.74,.16,.08);
    for(const sd of [-1,1])S.b('#8a6a4a',sd*w*.16,h+rh*.32,d/2+.1,.12,rh*.82,.08,0,0,-sd*.72);S.reset();L.reset()}
  // ---------- 05 Trại Husky (vẽ lại theo ảnh mẫu 28/11): nhà đón khách đầu hồi kính, biển đầu husky, ống khói đá, chân tường đá, ghế băng; dãy chuồng mở nối nhà bằng hành lang mái thấp;
  // bãi tròn rào gỗ hai thanh, 5 husky đeo đai, xe trượt gỗ; xe husky đậu trên sân lát đá trước Chuồng Chó (30/11: bỏ cổng gỗ và cọc dây thừng ở lối vào) ----------
  {const huskyHead=(g,cx,cy,r)=>{g.fillStyle='#7d838c';g.beginPath();g.ellipse(cx,cy,r,r*.95,0,0,7);g.fill();for(const s of [-1,1]){g.beginPath();g.moveTo(cx+s*r*.35,cy-r*.6);g.lineTo(cx+s*r*.95,cy-r*1.45);g.lineTo(cx+s*r*.95,cy-r*.3);g.fill()}
      g.fillStyle='#f4f2ee';g.beginPath();g.moveTo(cx,cy-r*.55);g.quadraticCurveTo(cx+r*.75,cy-r*.15,cx+r*.55,cy+r*.55);g.quadraticCurveTo(cx,cy+r*1.05,cx-r*.55,cy+r*.55);g.quadraticCurveTo(cx-r*.75,cy-r*.15,cx,cy-r*.55);g.fill();
      g.fillStyle='#2a2d33';for(const s of [-1,1]){g.beginPath();g.ellipse(cx+s*r*.33,cy-r*.08,r*.1,r*.08,0,0,7);g.fill()}g.beginPath();g.ellipse(cx,cy+r*.45,r*.14,r*.1,0,0,7);g.fill()};
    const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
    const plane=(t,w,h,lx,ly,lz,ry,dbl)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,transparent:true,side:dbl?THREE.DoubleSide:THREE.FrontSide}));m.position.copy(new THREE.Vector3(lx,ly,lz).applyMatrix4(S.T));m.rotation.y=ry;sc.add(m)};
    // nhà đón khách: mặt nhìn ra bãi husky (hướng đông)
    {const x=-2,z=-21,y=H(x,z),ry=Math.PI/2,w=11,d=9,h=3.4,a=.62,b0=.6,rh=Math.tan(a)*(w/2+.9),Lr=(w/2+1)/Math.cos(a);S.at(x,y,z,ry);L.at(x,y,z,ry);
      S.b('#8c96a2',0,b0/2,0,w+.3,b0+.1,d+.3);S.b('#b98a5a',0,b0+h/2,0,w,h,d);for(let k=0;k<6;k++)S.b('#a07a50',0,b0+.3+k*.6,d/2+.02,w+.04,.06,.04);S.add(G.prism,'#b98a5a',MX(0,b0+h,0,w,rh-.3,d));
      for(const sd of [-1,1]){S.b('#5e4330',sd*(w/4+.2),b0+h+rh/2-.2,0,Lr,.26,d+1.8,0,0,-sd*a);S.b(SNOW,sd*(w/4+.2)-sd*.1,b0+h+rh/2+.05,0,Lr,.3,d+1.9,0,0,-sd*a)}
      L.add(G.prism,'#ffd9a0',MX(0,b0+h+.1,d/2+.04,w*.66,rh*.68,.05));S.b('#6e4a30',0,b0+h+.05,d/2+.1,w*.7,.18,.1);S.b('#6e4a30',0,b0+h+rh*.36,d/2+.12,.16,rh*.7,.1);for(const sd of [-1,1])S.b('#6e4a30',sd*w*.17,b0+h+rh*.34,d/2+.12,.12,rh*.66,.1,0,0,-sd*a);
      S.b('#6e4a30',0,b0+1.15,d/2+.06,1.7,2.3,.12);L.b('#ffd9a0',0,b0+1.25,d/2+.08,1.2,1.8,.03);for(const sx of [-1,1]){L.b('#ffd9a0',sx*3.1,b0+1.4,d/2+.04,2.6,2.1,.05);for(const k of [-1,0,1])S.b('#6e4a30',sx*3.1+k*1.3,b0+1.4,d/2+.09,.1,2.2,.06);S.b('#6e4a30',sx*3.1,b0+2.5,d/2+.09,2.8,.12,.06)}
      {const cx=w*.3,cz=-d*.2,y1=b0+h+rh*.4+1.9;S.b('#9d978f',cx,(b0+h+y1)/2,cz,1.2,y1-b0-h,1.2);for(let k=0;k*.45<y1-b0-h-.2;k++)S.b(k%2?'#8b857d':'#b1aba3',cx,b0+h+.3+k*.45,cz,1.25,.07,1.25);S.b('#6e6862',cx,y1+.1,cz,1.45,.2,1.45);S.b(SNOW,cx,y1+.24,cz,1.4,.1,1.4)}/* ống khói đá */
      // biển gỗ đầu husky "TRẠI HUSKY"
      plane(tex(640,260,(g)=>{g.fillStyle='#5e4128';g.beginPath();g.moveTo(20,110);g.lineTo(230,110);g.quadraticCurveTo(320,-10,410,110);g.lineTo(620,110);g.lineTo(620,250);g.lineTo(20,250);g.closePath();g.fill();g.strokeStyle='#d9b77e';g.lineWidth=6;g.stroke();
        huskyHead(g,320,72,34);g.fillStyle='#f6efe2';g.textAlign='center';g.font='700 58px Cambria,Noto Serif,Georgia,serif';g.fillText('TRẠI HUSKY',320,182,560);g.font='italic 30px Cambria,Noto Serif,Georgia,serif';g.fillStyle='#e8d6b4';g.fillText('Husky Camp',320,228)}),5.2,2.1,0,b0+h-.15,d/2+.2,ry);
      // ghế băng gỗ trước cửa
      for(const sx of [-3.6,3.6]){S.b('#a07a56',sx,.45,d/2+1.5,1.8,.1,.5);S.b(SNOW,sx,.53,d/2+1.5,1.7,.05,.45);S.b('#a07a56',sx,.8,d/2+1.3,1.8,.5,.08);for(const ex of [-.75,.75])S.b('#7a5a40',sx+ex,.22,d/2+1.5,.1,.44,.4)}
      // mái hiên trước cửa trên hai cột gỗ, bậc đá
      for(const sx of [-1.7,1.7]){S.b('#8a5f3a',sx,b0+1.25,d/2+1.9,.24,2.5,.24);S.b('#8a5f3a',sx*.7,b0+2.3,d/2+1.4,.12,.12,1.1,-.6,0,0)}S.b('#5e4330',0,b0+2.62,d/2+1.1,4.3,.16,2.5,.12,0,0);S.b(SNOW,0,b0+2.76,d/2+1.1,4.4,.16,2.6,.12,0,0);S.b('#8c96a2',0,.15,d/2+.9,3,.3,1.4);
      S.add(WREATH,'#2f5b48',MX(0,b0+h+rh*.42,d/2+.2,1.15,1.15,1));redBow(0,b0+h+rh*.42-.5,d/2+.3);/* vòng nguyệt quế chỉ khi bật Giáng sinh */
      wallLine(S.T,0,0,w/2,d/2,b0+.03,b0+h-.08);
      roofLine(S.T,w/2+.75,b0+h-.2,b0+h+rh+.1,-(d/2+.95),d/2+.95);
      S.reset();L.reset();block(x,z,6.6);blockBox(x,z,ry,w/2+.15,d/2+.15)}
    // bãi tròn rào gỗ hai thanh, hai cửa rào (30/11: xe husky không xuất phát từ bãi nữa, bãi để đàn chó nghỉ)
    fence(16,-22,7,30,[1.66,4.25]);for(let i=0;i<60;i++){const a=i/60*6.28;if([1.66,4.25].some(g=>Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))<.34))continue;block(16+Math.cos(a)*7,-22+Math.sin(a)*7,.55)}/* rào không đi xuyên, vào qua hai cửa */
    // 5 husky xám trắng đeo đai: ngồi, nằm, đứng
    const DG2=(x,z,r,pose,hc,yo)=>{const y=H(x,z)+(yo||0),sit=pose==='sit',lie=pose==='lie';S.at(x,y,z,r);const g='#7d838c',w='#f1f1ee',by=lie?.3:sit?.42:.5,hy=lie?.45:sit?.95:.72;
      S.add(G.sph,g,MX(0,by,sit?-.05:0,.2,sit?.26:.2,sit?.3:.42,sit?-.6:0,0,0));S.add(G.sph,w,MX(0,by-.06,.05,.16,.15,sit?.24:.35,sit?-.6:0,0,0));S.add(G.sph,g,MX(0,hy,sit?.2:.42,.15,.14,.17));S.add(G.sph,w,MX(0,hy-.06,sit?.34:.56,.08,.07,.1));
      for(const sx of [-1,1]){S.add(G.cone,g,MX(sx*.07,hy+.17,sit?.18:.4,.04,.12,.04));if(!lie)for(const sz of sit?[.18]:[-.25,.25])S.add(G.cyl,w,MX(sx*.09,.2,sz,.04,.4,.04))}
      S.add(G.sph,g,MX(0,by+.12,sit?-.32:-.45,.06,.06,.18,-.9,0,0));S.b(hc,0,by+.02,sit?.1:.18,.42,.42*.95,.08);S.b(hc,0,by+.2,sit?-.05:-.02,.08,.04,.4);S.reset();if(!yo)block(x,z,lie?.7:.5)};
    for(const [x,z,r,p,c] of [[10.9,-24.6,1.2,'sit','#2f5fa8'],[10.4,-20.6,.4,'lie','#b8322c']/* 29/11: dời khỏi lối xe husky giữa hai cửa rào */,[20.5,-17.6,3.6,'stand','#2f5fa8'],[21.2,-25.4,4.4,'lie','#b8322c'],[19.4,-27.6,5.2,'sit','#2f5fa8']])DG2(x,z,r,p,c);
    // Chuồng Chó Husky (theo ảnh mẫu): nhà riêng kế bên nhà trại, lùi về trước; mặt trước mở ba khoang vòm khung gỗ, rào thấp, mỗi khoang một husky; huy hiệu dấu chân trên đầu hồi; bệ đá; biển gỗ trên cột; lối lát đá xám
    {const x=1.2,z=-8.6,y=H(x,z),ry=Math.PI/2,W=8.4,D=4.4,b0=.3,h=2.7,a=.46,rh=Math.tan(a)*(W/2+.7),Lr=(W/2+.9)/Math.cos(a),WD='#b07a4c',TB='#8a5a34';S.at(x,y,z,ry);
      S.b('#8c96a2',0,b0/2,0,W+.5,b0+.1,D+.5);for(let k=0;k<9;k++)S.b(k%2?'#7f8994':'#9aa3ad',-W/2-.2+k*(W+.4)/8,b0*.5,D/2+.27,.9,b0*.8,.04);S.b('#d9bd82',0,b0+.03,.1,W-.3,.05,D-.4);/* bệ đá, rơm lót */
      S.b(WD,0,b0+h/2,-D/2+.1,W,h,.2);for(const sx of [-1,1])S.b(WD,sx*(W/2-.1),b0+h/2,0,.2,h,D);for(let k=0;k<7;k++)S.b('#9a6a40',-W/2+.6+k*(W-1.2)/6,b0+h/2,-D/2+.22,.06,h,.04);/* vách sau ván dọc */
      S.add(G.prism,WD,MX(0,b0+h,0,W,rh-.25,D));for(const sd of [-1,1]){S.b('#5e4330',sd*(W/4+.2),b0+h+rh/2-.18,0,Lr,.22,D+1.4,0,0,-sd*a);S.b(SNOW,sd*(W/4+.2)-sd*.08,b0+h+rh/2+.08,0,Lr,.32,D+1.5,0,0,-sd*a)}
      for(let i=0;i<4;i++){const px=-W/2+i*W/3;S.b(TB,px,b0+h/2,D/2-.15,.3,h,.3);if(i>0&&i<3)S.b(TB,px,b0+h/2,0,.12,h,D-.3)}/* cột trước, vách ngăn khoang */
      S.b(TB,0,b0+h-.05,D/2-.15,W+.3,.26,.32);/* xà đầu */roofLine(S.T,W/2+.7,b0+h-.22,b0+h+rh+.05,-(D+1.5)/2,(D+1.5)/2);wallLine(S.T,0,0,W/2,D/2,b0+.03,b0+h-.1);
      for(let i=0;i<3;i++){const cx=-W/3+i*W/3,bw=W/3;for(const sd of [-1,1]){S.b(TB,cx+sd*(bw/2-.42),b0+h-.5,D/2-.12,.95,.18,.2,0,0,sd*.75);S.b(TB,cx+sd*(bw/2-.95),b0+h-.24,D/2-.12,.5,.16,.2,0,0,sd*.3)}/* vòm khung gỗ */
        for(const hy of [.3,.68])S.b('#c08d5a',cx,b0+hy,D/2-.08,bw-.4,.08,.07);for(let k=0;k<6;k++)S.b('#c08d5a',cx-bw/2+.4+k*(bw-.8)/5,b0+.38,D/2-.08,.06,.7,.06)}/* rào thấp */
      S.b('#6e4a30',0,b0+h+.18,D/2+.05,W*.82,.16,.14);S.b('#6e4a30',0,b0+h+rh*.42,D/2+.05,.16,rh*.62,.14);for(const sd of [-1,1])S.b('#6e4a30',sd*W*.2,b0+h+rh*.36,D/2+.05,.13,rh*.64,.13,0,0,-sd*(a+.5));/* kèo đầu hồi */
      plane(tex(200,200,g=>{g.fillStyle='#6b4a2c';g.beginPath();g.arc(100,100,96,0,7);g.fill();g.strokeStyle='#d9b77e';g.lineWidth=8;g.stroke();g.fillStyle='#f3e6c8';g.beginPath();g.ellipse(100,122,34,28,0,0,7);g.fill();for(const [px,py,r] of [[58,82,13],[82,60,14],[118,60,14],[142,82,13]]){g.beginPath();g.ellipse(px,py,r,r*1.25,0,0,7);g.fill()}}),1.25,1.25,0,b0+h+rh*.46,D/2+.14,ry);/* huy hiệu dấu chân */
      S.reset();for(const k of [-1,0,1])block(...[x,z-k*2.8],2.2);
      // ba husky trong ba khoang
      for(const [k,p,c] of [[-1,'lie','#2f5fa8'],[0,'sit','#b8322c'],[1,'lie','#2f5fa8']]){const lz=k*W/3;DG2(x+.4,z-lz,Math.PI/2+(k?k*.25:0),p,c,b0+.05)}
      // biển gỗ "Chuồng Chó Husky" trên cột, phía trước bên trái
      {const sx=x+2.4,sz=z+5.3,sy=H(sx,sz);S.b('#7a5a40',sx,sy+1.3,sz,.22,2.6,.22);S.b('#7a5a40',sx,sy+2.5,sz-.7,.18,.18,1.6);S.b(SNOW,sx,sy+2.62,sz-.7,.24,.08,1.65);S.b('#5e4128',sx,sy+1.6,sz-.95,.08,.9,1.6);S.b(SNOW,sx,sy+2.08,sz-.95,.14,.08,1.65);block(sx,sz,.4);
        const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.82),new THREE.MeshLambertMaterial({map:tex(360,200,g=>{g.fillStyle='#5e4128';g.fillRect(0,0,360,200);g.strokeStyle='#d9b77e';g.lineWidth=6;g.strokeRect(8,8,344,184);g.strokeStyle='#f3e6c8';g.lineWidth=4;g.beginPath();g.moveTo(130,78);g.lineTo(165,40);g.lineTo(185,60);g.lineTo(205,36);g.lineTo(240,78);g.stroke();g.fillStyle='#f6efe2';g.textAlign='center';g.font='600 40px Cambria,Noto Serif,Georgia,serif';g.fillText('Chuồng Chó Husky',180,135,330)})}));m.position.set(sx+.05,sy+1.6,sz-.95);m.rotation.y=Math.PI/2;sc.add(m)}
      // lối lát đá xám nhỏ từ lối vào trại tới trước chuồng
      {const PV=['#9aa2ac','#a9b0b9','#8f98a3','#b4bbc4'];for(let i=0;i<5;i++)for(let j=-3;j<=3;j++){const px=x+D/2+.8+i*.62,pz=z+j*.62+(i%2?.31:0),py=H(px,pz);S.b('#e6ebf2',px,py+.03,pz,.64,.06,.64);S.b(PV[(i*3+j+9)%4],px,py+.08,pz,.55,.08,.55,0,(i+j)%3*.04,0)}}}
    // xe trượt gỗ mộc chờ trong bãi
    {const x=21.5,z=-21.5,y=H(x,z);S.at(x,y,z,.3);S.b('#c99d70',0,.35,-.2,.9,.1,1.9);S.b('#8f949a',0,.55,-.4,.8,.25,1);S.b('#c99d70',0,.8,-.95,.86,.6,.1);for(const sx of [-.45,.45]){S.b('#b8906a',sx,.04,-.2,.06,.06,2.4);S.b('#b8906a',sx,.6,-1.05,.06,1.1,.06);S.add(G.cyl,'#b8906a',MX(sx,.25,1.05,.05,.5,.05,.6,0,0))}S.reset();block(x,z,1.1)}
    /* 30/11 (người dùng dặn): bỏ cổng gỗ mái tuyết và hàng cọc dây thừng trước Chuồng Chó; xe husky đậu ở đó */
    /* đường husky không rào; bản Giáng sinh có đèn nhỏ hai bên */for(const t of HTRAILS)for(let i=0;i+1<t.length;i++){const [ax,az]=t[i],[bx,bz]=t[i+1],ln=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/ln,uz=(bz-az)/ln,n=Math.max(1,Math.round(ln/3.2));for(let k=0;k<n;k++){const q=(k+.5)/n,x=ax+(bx-ax)*q,z=az+(bz-az)*q;for(const sd of [-1,1]){const px=x-uz*2.4*sd,pz=z+ux*2.4*sd;if(Math.hypot(px-16,pz+22)>7.6&&!(px<5&&Math.abs(pz+8.6)<5))bulb(px,H(px,pz)+.12,pz)}}}}
  // ---------- 06 Trang Trại Tuần Lộc (vẽ lại theo ảnh mẫu 28/11): nhà gỗ đầu hồi kính, biển tuần lộc trắng, chân tường đá, hai cánh mái thấp; bãi bầu dục rào gỗ hai thanh; tuần lộc đeo đai đỏ; xe tuần lộc ông già Noel chờ xuất phát ----------
  {const FX=FARM.x,FZ=FARM.z,FRX=17,FRZ=11.5;
    // rào bầu dục hai thanh ngang, cột có mũ tuyết, cổng mở phía tây (đèn nhỏ chỉ sáng khi bật Giáng sinh)
    {const n=56,pt=i=>{const a=i/n*Math.PI*2;return [FX+Math.cos(a)*FRX,FZ+Math.sin(a)*FRZ]};
      for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a-Math.PI),Math.cos(a-Math.PI)))<.16)continue;
        const [x0,z0]=pt(i),[x1,z1]=pt(i+1),mx=(x0+x1)/2,mz=(z0+z1)/2,ln=Math.hypot(x1-x0,z1-z0),ang=Math.atan2(x1-x0,z1-z0),y=H(mx,mz);
        S.b('#8f7258',x0,H(x0,z0)+.6,z0,.16,1.2,.16);S.b(SNOW,x0,H(x0,z0)+1.23,z0,.2,.07,.2);for(const hy of [.45,.95])S.b('#a07e5c',mx,y+hy,mz,.08,.12,ln+.1,ang);S.b(SNOW,mx,y+1.02,mz,.1,.04,ln,ang);
        for(const t of [.3,.7])bulb(x0+(x1-x0)*t,y+1.06,z0+(z1-z0)*t)}
      for(const sd of [-1,1]){const gz=FZ+sd*Math.sin(.16)*FRZ*1.05,gx=FX-FRX-.1,gy=H(gx,gz);S.b('#7a5a40',gx,gy+.8,gz,.24,1.6,.24);S.b(SNOW,gx,gy+1.63,gz,.3,.08,.3)}}
    // tuần lộc: lông xám nâu, ngực trắng, đai đỏ; con đứng, con gặm tuyết, con nằm
    const deer=(x,z,ry,mode)=>{const DD={x,z,ry,lie:mode==='lie',graze:mode==='graze'};DEERS.push(DD);const y=H(x,z),lie=mode==='lie',graze=mode==='graze',br='#8f7c66',dk='#4f4032',lt='#efe7d8',an='#cdb894',B=new Batch();B.at(0,-(lie?.62:0),0,0);/* 29/11: mỗi con tuần lộc là một khối riêng để đi tới chỗ rêu được ném */
      B.add(G.sph,br,MX(0,1.05,0,.4,.38,.8));B.add(G.sph,lt,MX(0,.98,.5,.33,.34,.26));B.add(G.sph,lt,MX(0,1.0,-.74,.16,.18,.08));
      const hy=graze?.55:1.6,hz=graze?.98:.88;B.add(G.cyl,lt,MX(0,(1.15+hy)/2+.05,(.55+hz)/2,.15,.72,.15,graze?1.1:-.5,0,0));B.add(G.sph,br,MX(0,hy,hz+.12,.16,.16,.28));B.add(G.sph,dk,MX(0,hy-.03,hz+.38,.07,.06,.06));
      for(const sx of [-1,1]){if(!lie)for(const sz of [-.45,.45])B.add(G.cyl,dk,MX(sx*.19,.45,sz,.055,.9,.055));else for(const sz of [-.4,.42])B.b(dk,sx*.3,.72,sz+.1,.12,.12,.5);
        const ax=sx*.1,ay=hy+.2,az=hz+.05;B.add(G.cyl,an,MX(ax+sx*.14,ay+.3,az-.08,.03,.75,.03,-.35,0,-sx*.45));B.add(G.cyl,an,MX(ax+sx*.4,ay+.68,az-.25,.025,.55,.025,-.75,0,-sx*.2));
        B.add(G.cyl,an,MX(ax+sx*.24,ay+.6,az+.12,.022,.36,.022,.55,0,-sx*.3));B.add(G.cyl,an,MX(ax+sx*.5,ay+.9,az-.05,.02,.3,.02,.2,0,-sx*.6))}
      B.add(WREATH,'#b8322c',MX(0,1.03,.28,.95,.92,.45));B.b('#b8322c',0,1.42,.05,.12,.06,.62);B.add(G.sphLo,'#e0b04a',MX(0,.66,.36,.08));{const m=B.mesh(LAM);m.rotation.order='YXZ';m.position.set(x,y,z);m.rotation.y=ry;sc.add(m);DD.g=m}block(x,z,lie?1:.9)};
    for(const [x0,z0,r,m] of [[132,84,.6,'stand'],[137,93,2.3,'graze'],[141,86,4.2,'lie'],[146,82,1.2,'stand'],[150,91,5.4,'graze'],[136,80,2.9,'stand'],[153,86,.2,'lie'],[145,95,3.3,'graze'],[129,91,1.7,'stand']])deer(x0-142+FARM.x,z0-88+FARM.z,r,m);
    // nhà trang trại: phía đông bãi, mặt nhìn về bãi tuần lộc
    {const x=FX+FRX+8.5,z=FZ,y=H(x,z),ry=-Math.PI/2,w=12,d=9,h=3.4,a=.62,b0=.6,rh=Math.tan(a)*(w/2+.9),Lr=(w/2+1)/Math.cos(a);S.at(x,y,z,ry);L.at(x,y,z,ry);
      S.b('#8c96a2',0,b0/2,0,w+.3,b0+.1,d+.3);S.b('#bf915f',0,b0+h/2,0,w,h,d);for(let k=0;k<6;k++)S.b('#a97e52',0,b0+.3+k*.6,d/2+.02,w+.04,.06,.04);/* chân tường đá, vách gỗ ghép */
      S.add(G.prism,'#bf915f',MX(0,b0+h,0,w,rh-.3,d));
      for(const sd of [-1,1]){S.b('#5e4330',sd*(w/4+.2),b0+h+rh/2-.2,0,Lr,.26,d+1.8,0,0,-sd*a);S.b(SNOW,sd*(w/4+.2)-sd*.1,b0+h+rh/2+.05,0,Lr,.3,d+1.9,0,0,-sd*a)}
      // đầu hồi kính lớn, kèo gỗ
      L.add(G.prism,'#ffd9a0',MX(0,b0+h+.1,d/2+.04,w*.66,rh*.68,.05));S.b('#7a5434',0,b0+h+.05,d/2+.1,w*.7,.18,.1);S.b('#7a5434',0,b0+h+rh*.36,d/2+.12,.16,rh*.7,.1);for(const sd of [-1,1])S.b('#7a5434',sd*w*.17,b0+h+rh*.34,d/2+.12,.12,rh*.66,.1,0,0,-sd*a);
      // cửa gỗ giữa, vòng nguyệt quế (Giáng sinh), hai ô kính lớn sáng ấm
      S.b('#7a5434',0,b0+1.15,d/2+.06,1.7,2.3,.12);S.b('#5e4330',0,b0+1.15,d/2+.13,.06,2.2,.04);XS.T=S.T;XS.add(WREATH,'#2f5b48',MX(0,b0+1.75,d/2+.2,.75));XS.add(G.sphLo,'#a5302a',MX(0,b0+1.45,d/2+.22,.08));XS.reset();
      for(const sx of [-1,1]){L.b('#ffd9a0',sx*3.2,b0+1.4,d/2+.04,2.8,2.1,.05);for(const k of [-1,0,1])S.b('#7a5434',sx*3.2+k*1.4,b0+1.4,d/2+.09,.1,2.2,.06);S.b('#7a5434',sx*3.2,b0+2.5,d/2+.09,3,.12,.06);S.b('#7a5434',sx*3.2,b0+1.4,d/2+.09,2.9,.08,.05)}
      // biển gỗ có tuần lộc trắng trên cửa
      {const c=document.createElement('canvas');c.width=640;c.height=240;const g=c.getContext('2d');g.fillStyle='#6b4a30';g.beginPath();g.moveTo(20,90);g.lineTo(240,90);g.quadraticCurveTo(320,0,400,90);g.lineTo(620,90);g.lineTo(620,230);g.lineTo(20,230);g.closePath();g.fill();g.strokeStyle='#d9b77e';g.lineWidth=6;g.stroke();
        g.fillStyle='#f6efe2';g.strokeStyle='#f6efe2';g.lineWidth=5;g.lineCap='round';g.beginPath();g.ellipse(318,74,22,11,0,0,7);g.fill();g.beginPath();g.ellipse(340,56,6,9,.3,0,7);g.fill();for(const [x0,y0,x1,y1] of [[304,80,302,100],[312,82,312,100],[326,82,327,100],[334,80,337,100],[340,50,333,26],[342,50,350,26],[336,36,328,30],[346,36,355,31]]){g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}
        g.textAlign='center';g.font='700 54px Cambria,Noto Serif,Georgia,serif';g.fillText('TRANG TRẠI TUẦN LỘC',320,162,580);g.font='italic 30px Cambria,Noto Serif,Georgia,serif';g.fillStyle='#e8d6b4';g.fillText('Reindeer Ranch',320,208);
        const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(5.4,2.02),new THREE.MeshLambertMaterial({map:tx,transparent:true}));
        const p=new THREE.Vector3(0,b0+h-.25,d/2+.2).applyMatrix4(S.T);m.position.copy(p);m.rotation.y=ry;sc.add(m)}
      // hai cánh mái thấp hai bên, ô cửa sáng
      for(const sd of [-1,1]){const cx=sd*(w/2+1.6);S.b('#8c96a2',cx,b0/2,.6,3.4,b0+.1,d-2.6);S.b('#bf915f',cx,b0+1.2,.6,3.2,2.4,d-3);L.b('#ffd9a0',cx,b0+1.3,d/2-.88,1.6,1.1,.05);S.b('#7a5434',cx,b0+1.3,d/2-.84,1.7,.08,.05);
        S.b('#5e4330',cx+sd*.15,b0+2.75,.6,3.9,.2,d-1.8,0,0,-sd*.32);S.b(SNOW,cx+sd*.1,b0+2.95,.6,3.9,.26,d-1.7,0,0,-sd*.32);XL.T=L.T;stripLine([cx-1.9,b0+2.4,d/2-.6],[cx+1.9,b0+2.4,d/2-.6]);XL.reset()}
      // dây đèn viền đầu hồi (chỉ sáng khi Giáng sinh)
      wallLine(S.T,0,0,w/2,d/2,b0+.03,b0+h-.08);
      roofLine(S.T,w/2+.75,b0+h-.2,b0+h+rh+.1,-(d/2+.95),d/2+.95);
      S.reset();L.reset();block(x,z,7.5);for(const sd of [-1,1])block(x,z+sd*7.5,2.4);blockBox(x,z,ry,w/2+.15,d/2+.15);for(const sd of [-1,1])blockBox(x,z,ry,1.8,(d-2.6)/2+.1,sd*(w/2+1.6),.6)}
    block(FX-FRX-6,FZ+5,0);/* xe tuần lộc của ông già Noel: xem Chuyến xe trao Yên */
    block(FX,FZ,11.5);block(FX-7,FZ,10.5);block(FX+7,FZ,10.5)}
  {
    // 3 Khu nghỉ ngắm cảnh: chòi gỗ nhỏ bên trái và một góc ghế
    for(const [bx,bz,br] of [[153,70,.3],[156,72,1.1]]){const by=H(bx,bz);S.b('#c99d70',bx,by+.45,bz,1.8,.1,.5,br);S.b('#a8805c',bx,by+.22,bz,1.6,.44,.12,br)}
    // cổng biển gỗ "Trang Trại Tuần Lộc" có gạc, mái nhỏ phủ tuyết; bảng thông tin gỗ cạnh cổng
    {const x=124.5,z=96,y=H(x,z);S.at(x,y,z,-Math.PI/2);for(const sx of [-1.3,1.3])S.b('#b8906a',sx,1.6,0,.25,3.2,.25);S.b('#c99d70',0,2.3,0,2.4,1,.16);S.b('#8a6a4a',0,3.3,0,3.2,.14,.9,0,0,0);S.b(SNOW,0,3.45,0,3.3,.2,1);
      for(const sx of [-1,1]){S.add(G.cyl,'#f1eee5',MX(sx*.3,3.05,.12,.04,.5,.04,0,0,-sx*.5));S.add(G.cyl,'#f1eee5',MX(sx*.48,3.2,.12,.03,.3,.03,0,0,sx*.4))}S.reset();
      const ix=125,iz=80,iy=H(ix,iz);S.at(ix,iy,iz,-Math.PI/2);S.b('#b8906a',0,.6,0,.14,1.2,.14);S.b('#c99d70',0,1.25,0,1.4,.9,.1,0,-.35,0);S.b('#f1eee5',0,1.27,.05,1.1,.6,.02,0,-.35,0);S.reset();block(x,z,1.6);block(ix,iz,.9)}
  }
  // ---------- Chùa Tuyết Yên trên núi, góc trên bên trái bản đồ (tây bắc) ----------
  // 29/11 vẽ lại theo ảnh mẫu người dùng gửi: chùa tròn ba tầng mái phủ tuyết, chóp đồng vàng, hoa sen vàng trên tầng hai, cửa mở thấy tượng Phật ngồi vàng bên trong;
  // tượng Phật đứng màu trắng (ấn vô úy) trên đài sen viền vàng, bệ đá xám bên phải chùa. Không đèn lồng, không hồ nước (người dùng dặn). Chùa và tượng không trang trí Giáng sinh.
  const TP={x:HILL.x,z:HILL.z},TRY=Math.atan2(STAIR.x-HILL.x,STAIR.z-HILL.z),tw=(lx,lz)=>[TP.x+Math.cos(TRY)*lx+Math.sin(TRY)*lz,TP.z-Math.sin(TRY)*lx+Math.cos(TRY)*lz];
  const CZ0=-1.5,CR=4.6,CY0=.9,SBX=10.5,SBZ=2;/* tâm chánh điện (local z), bán kính vách, mặt nền đá; chỗ tượng Phật đứng */
  // đầu tượng Phật: tóc xoắn ốc, nhục kế, dái tai dài, mắt khép hờ, nụ cười nhẹ, ba ngấn cổ; dùng chung cho tượng ngồi và tượng đứng
  const buddhaHead=m=>{const h=new THREE.Group(),A=(geo,mt,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.scale.set(sx,sy,sz);h.add(o);return o};
    A(new THREE.SphereGeometry(.34,24,18),m.skin,0,0,.02,1,1.14,1.02);A(new THREE.SphereGeometry(.355,24,14,0,Math.PI*2,0,Math.PI*.45),m.hair,0,.02,-.01,1,1.12,1.04);A(new THREE.SphereGeometry(.17,16,12),m.hair,0,.42,-.02,1,1.05,1);
    for(let ring=0;ring<4;ring++){const n=[14,12,9,5][ring],el=.25+ring*.22;for(let k=0;k<n;k++){const a=k/n*Math.PI*2+ring*.2,r=.36*Math.sin(Math.PI/2-el)*1.02;A(new THREE.SphereGeometry(.04,6,5),m.hair,Math.sin(a)*r,.02+.38*Math.cos(Math.PI/2-el)*1.1,Math.cos(a)*r*1.02)}}
    for(let k=0;k<7;k++){const a=k/7*Math.PI*2;A(new THREE.SphereGeometry(.035,6,5),m.hair,Math.sin(a)*.12,.47,Math.cos(a)*.12-.02)}
    for(const s of [-1,1]){A(new THREE.CapsuleGeometry(.05,.3,3,8),m.skin,s*.34,-.1,0);A(new THREE.TorusGeometry(.065,.009,4,12,Math.PI),m.line,s*.12,.02,.33).rotation.z=Math.PI;A(new THREE.TorusGeometry(.1,.008,4,14,Math.PI*.8),m.line,s*.12,.06,.32).rotation.z=Math.PI*.1}
    A(new THREE.ConeGeometry(.035,.14,8),m.skin,0,-.06,.37).rotation.x=.2;A(new THREE.SphereGeometry(.018,6,5),m.gold,0,.1,.36);A(new THREE.TorusGeometry(.05,.008,4,10,Math.PI),m.line,0,-.16,.33).rotation.z=Math.PI;return h};
  const bMats=c=>{const o={};for(const k in c)o[k]=new THREE.MeshLambertMaterial({color:c[k]});return o};
  // tượng Phật ngồi kiết già, thiền định ấn (hai bàn tay ngửa chồng trong lòng), y vắt vai trái; đài sen hai lớp cánh
  function seatedBuddha(m){const g=new THREE.Group(),A=(geo,mt,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};
    const limb=(r,a,b,mt)=>{const P0=new THREE.Vector3(...a),P1=new THREE.Vector3(...b),d=P1.clone().sub(P0),o=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.01,d.length()),5,12),mt);o.position.copy(P0).add(P1).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(o);return o};
    A(new THREE.CylinderGeometry(1.05,1.2,.28,24),m.gold,0,.14,0);
    for(let ring=0;ring<2;ring++)for(let k=0;k<12;k++){const a=k*Math.PI/6+ring*Math.PI/12,r=ring?.95:1.12,p=A(new THREE.SphereGeometry(.3,10,8),ring?m.robe:m.gold,Math.cos(a)*r,.34+ring*.1,Math.sin(a)*r,.55,.42,1.1);p.rotation.y=-a+Math.PI/2;p.rotation.x=ring?-.5:-.25}
    A(new THREE.SphereGeometry(1,24,14),m.robe,0,.6,.12,1.02,.27,.66);
    limb(.19,[-.82,.62,.12],[.36,.66,.46],m.robe);limb(.19,[.82,.66,.18],[-.34,.74,.4],m.fold);
    A(new THREE.SphereGeometry(.22,14,10),m.robe,-.84,.6,.14);A(new THREE.SphereGeometry(.22,14,10),m.fold,.84,.64,.18);
    for(const [x,z,s] of [[.44,.44,1],[-.42,.38,-1]]){A(new THREE.SphereGeometry(.14,12,8),m.skin,x,.82,z,1.5,.5,.85).rotation.z=s*.35;for(let t=0;t<5;t++)A(new THREE.SphereGeometry(.032,6,5),m.skin,x+s*.2,.86+t*.012,z-.09+t*.045)}
    A(new THREE.CylinderGeometry(1.02,1.08,.12,28),m.fold,0,.46,.1,1,1,.68);
    A(new THREE.LatheGeometry([[0,.82],[.44,.84],[.42,1.05],[.46,1.35],[.53,1.62],[.6,1.84],[.5,1.98],[.2,2.07],[0,2.08]].map(([r,y])=>new THREE.Vector2(r,y)),24),m.robe,0,0,.02,1,1,.7);
    A(new THREE.SphereGeometry(.34,16,12),m.skin,.28,1.72,.06,1,.95,.72);A(new THREE.SphereGeometry(.24,14,10),m.skin,.56,1.84,0,1,.8,.85);
    limb(.06,[-.42,1.98,.3],[.4,1.1,.34],m.fold);limb(.05,[-.5,1.95,-.05],[-.55,1.2,-.2],m.fold);
    limb(.15,[-.6,1.82,.02],[-.66,1.22,.12],m.robe);limb(.14,[.6,1.82,.02],[.66,1.22,.12],m.skin);
    limb(.13,[-.66,1.22,.12],[-.22,.92,.48],m.robe);limb(.12,[.66,1.22,.12],[.22,.94,.5],m.skin);
    A(new THREE.SphereGeometry(.15,14,10),m.fold,-.66,1.22,.12);A(new THREE.SphereGeometry(.14,14,10),m.skin,.66,1.22,.12);
    A(new THREE.SphereGeometry(.2,14,10),m.skin,0,.9,.5,1.25,.32,.78);A(new THREE.SphereGeometry(.19,14,10),m.skin,0,.95,.52,1.2,.3,.74);
    limb(.035,[-.13,.98,.6],[0,1.05,.6],m.skin);limb(.035,[.13,.98,.6],[0,1.05,.6],m.skin);
    A(new THREE.CylinderGeometry(.15,.18,.24,14),m.skin,0,2.14,0);for(const y of [2.08,2.14,2.2])A(new THREE.TorusGeometry(.16,.008,4,20),m.line,0,y,0).rotation.x=Math.PI/2;
    const hd=buddhaHead(m);hd.position.y=2.48;g.add(hd);return g}
  const GOLDB={skin:'#e2ac4c',robe:'#d9a040',fold:'#c48a2e',hair:'#b5822c',line:'#8f6420',gold:'#efc35e'};/* Phật ngồi vàng ánh đồng dịu trong chánh điện */
  // tượng Phật đứng trắng theo bảng mẫu: ấn vô úy tay phải giơ trước ngực, tay trái buông thả lòng bàn tay mở; y phủ hai vai, nếp áo thanh thoát rủ xuống chân
  function standingBuddha(){const m=bMats({skin:'#f4f1ea',robe:'#efebe3',fold:'#dcd6cb',hair:'#e7e2d9',line:'#b5ad9f',gold:'#e9d6a6'}),g=new THREE.Group(),A=(geo,mt,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};
    const limb=(r,a,b,mt)=>{const P0=new THREE.Vector3(...a),P1=new THREE.Vector3(...b),d=P1.clone().sub(P0),o=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.01,d.length()),5,12),mt);o.position.copy(P0).add(P1).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(o);return o};
    A(new THREE.LatheGeometry([[0,.07],[.37,.07],[.39,.13],[.35,.4],[.32,.8],[.31,1.2],[.32,1.5],[.35,1.8],[.37,1.95],[.3,2.05],[.14,2.12],[0,2.13]].map(([r,y])=>new THREE.Vector2(r,y)),28),m.robe,0,0,0,1,1,.66);
    A(new THREE.CylinderGeometry(.36,.4,.1,24),m.fold,0,.1,0,1,1,.7);
    for(const s of [-1,1])A(new THREE.SphereGeometry(1,12,8),m.skin,s*.1,.05,.22,.08,.05,.13);
    for(const [y,r] of [[1.72,.13],[1.46,.17],[1.2,.19],[.94,.2],[.68,.21],[.42,.22]])A(new THREE.TorusGeometry(r,.013,4,18,Math.PI),m.fold,0,y,.215+(.24-r)*.15).rotation.z=Math.PI;/* nếp áo hình chữ U rủ trước ngực xuống chân */
    limb(.012,[-.28,2.0,.16],[.24,1.25,.22],m.fold);
    for(const s of [-1,1])A(new THREE.SphereGeometry(.15,14,10),m.robe,s*.3,1.97,0);
    // tay phải ấn vô úy: cẳng tay dựng lên, lòng bàn tay mở hướng ra trước; ống tay áo rủ dài
    limb(.1,[.33,1.96,0],[.4,1.56,.12],m.robe);limb(.085,[.4,1.56,.12],[.39,1.86,.3],m.robe);A(new THREE.SphereGeometry(1,14,10),m.fold,.45,1.22,.07,.08,.36,.15);
    A(new THREE.SphereGeometry(1,12,10),m.skin,.4,2.0,.33,.072,.105,.03);for(let f=0;f<4;f++)limb(.017,[.36+f*.027,2.08,.33],[.36+f*.027,2.16-Math.abs(f-1.5)*.015,.33],m.skin);limb(.018,[.45,1.98,.33],[.48,2.05,.33],m.skin);
    // tay trái buông, lòng bàn tay mở hướng ra trước; vạt tay áo dài bên trái
    limb(.1,[-.33,1.96,0],[-.39,1.55,.05],m.robe);limb(.085,[-.39,1.55,.05],[-.35,1.27,.26],m.robe);A(new THREE.SphereGeometry(1,14,10),m.fold,-.44,1.02,.03,.08,.5,.16);
    {const p=A(new THREE.SphereGeometry(1,12,10),m.skin,-.35,1.19,.3,.07,.1,.03);p.rotation.x=-.35;for(let f=0;f<4;f++)limb(.016,[-.39+f*.027,1.12,.31],[-.39+f*.027,1.04+Math.abs(f-1.5)*.012,.34],m.skin)}
    A(new THREE.CylinderGeometry(.12,.15,.2,14),m.skin,0,2.18,0);for(const y of [2.13,2.18,2.23])A(new THREE.TorusGeometry(.13,.007,4,18),m.line,0,y,0).rotation.x=Math.PI/2;
    const hd=buddhaHead(m);hd.position.y=2.42;hd.scale.setScalar(.78);g.add(hd);return g}
  {const y=H(TP.x,TP.z),z0=CZ0,R=CR,y0=CY0,N=16,wH=3.5,yT=y0+wH,oak='#c8955e',dk='#7a5234',st='#a3a9b1',st2='#8f96a0',GD='#d6a243',GL='#ffc760',GL2='#ffe2a0';
    S.at(TP.x,y,TP.z,TRY);L.at(TP.x,y,TP.z,TRY);LA.at(TP.x,y,TP.z,TRY);XL.T=MX(TP.x,y,TP.z,1,1,1,0,TRY,0);
    const C40=new THREE.CylinderGeometry(1,1,1,40).toNonIndexed(),ring=(r,th)=>new THREE.TorusGeometry(r,th,6,80).rotateX(Math.PI/2).toNonIndexed(),
      roofLathe=(Re,yb,Ri,yt)=>{const p=[[Re-.3,yb-.06],[Re+.08,yb+.02],[Re+.1,yb+.12],[Re+.02,yb+.22]];for(let i=1;i<=12;i++){const t=i/12;p.push([Re-(Re-Ri)*t,yb+.22+(yt-yb-.22)*(1-Math.pow(1-t,1.7))])}return new THREE.LatheGeometry(p.map(([r,yy])=>new THREE.Vector2(Math.max(.001,r),yy)),48).toNonIndexed()},
      soffit=(r0,r1,yy)=>XL.add(new THREE.RingGeometry(r0,r1,48).rotateX(Math.PI/2).toNonIndexed(),'#e9b872',MX(0,yy,z0,1)),
      tier=(Re,yb,Ri,yt,rIn)=>{S.add(C40,'#b98a58',MX(0,yb-.16,z0,Re-.04,.32,Re-.04));S.add(roofLathe(Re,yb,Ri,yt),SNOW,MX(0,0,z0,1));XL.add(ring(Re-.02,.035),GL,MX(0,yb-.34,z0,1));soffit(rIn,Re-.1,yb-.33)};/* một tầng mái: diềm gỗ, mái tuyết cong tròn, viền đèn vàng dưới mép, trần mái gỗ hắt sáng */
    // nền đá tròn, bậc thềm đá phía trước
    S.add(C40,st,MX(0,y0/2,z0,R+1.8,y0,R+1.8));S.add(C40,st2,MX(0,y0*.45,z0,R+1.83,.06,R+1.83));S.add(C40,SNOW,MX(0,y0+.01,z0,R+1.7,.02,R+1.7));
    for(let k=0;k<28;k++){const a=k/28*Math.PI*2;S.b(st2,Math.sin(a)*(R+1.82),y0*(k%2?.24:.7),z0+Math.cos(a)*(R+1.82),.05,y0*.42,.04,a)}/* mạch đá */
    for(let i=0;i<5;i++){const top=y0-i*.18,zc=z0+R+1.55+i*.42;S.b(i%2?'#aab0b8':st,0,top/2,zc,4.4,top,.46);XL.add(G.box,GL2,MX(0,top-.03,zc+.24,4.3,.04,.03))}
    for(const sd of [-1,1])S.b(st2,sd*2.45,y0/2+.06,z0+R+2.35,.5,y0+.12,2.3);
    // vách gỗ tròn 16 khoang: cột gỗ, chân vách gỗ, kính sáng ấm có song gỗ, lam gỗ trên; khoang trước là cửa mở
    for(let k=0;k<N;k++){const a=k/N*Math.PI*2,pa=a+Math.PI/N;S.add(G.cyl12,dk,MX(Math.sin(pa)*R,y0+wH/2,z0+Math.cos(pa)*R,.16,wH,.16));
      const cx=Math.sin(a)*R,cz=z0+Math.cos(a)*R,pw=2*R*Math.sin(Math.PI/N)-.18,ca=Math.cos(a),sa=Math.sin(a);
      if(k===0){S.b(oak,cx,yT-.42,cz,pw,.84,.16,a);for(const f of [-.33,0,.33])S.b(dk,cx+ca*f*pw,yT-.42,cz-sa*f*pw,.05,.8,.18,a);continue}
      S.b(oak,cx,y0+.3,cz,pw,.6,.14,a);L.b('#ffcf86',cx,y0+1.75,cz,pw-.04,2.3,.08,a);S.b(oak,cx,yT-.32,cz,pw,.64,.14,a);
      for(const f of [-.33,0,.33])S.b(dk,cx+ca*f*pw,y0+1.75,cz-sa*f*pw,.05,2.3,.12,a);S.b(dk,cx,y0+2.35,cz,pw,.05,.12,a);for(const f of [-.25,0,.25])S.b(dk,cx+ca*f*pw,yT-.32,cz-sa*f*pw,.04,.56,.16,a)}
    // trong cửa: sàn và vách gỗ ấm, bệ tròn, vầng hào quang trên vách sau; hai cánh cửa gỗ mở ra ngoài
    LA.add(C40,'#d49a58',MX(0,y0+wH/2,z0,-(R-.22),wH,R-.22));LA.add(C40,'#e9cf9c',MX(0,y0+.03,z0,R-.3,.04,R-.3));
    for(let i=-6;i<=6;i++)if(i)LA.b('#b67c42',i*.42,y0+1.8,z0-(R-.3)+Math.abs(i)*.06,.08,3.4,.04);
    LA.add(new THREE.CircleGeometry(1.15,40).toNonIndexed(),'#f7dca2',MX(0,y0+1.75,z0-(R-.42),1));LA.add(new THREE.RingGeometry(1.15,1.24,48).toNonIndexed(),'#ffc760',MX(0,y0+1.75,z0-(R-.43),1));
    S.add(C40,'#efe4cf',MX(0,y0+.12,z0-2.4,1.15,.24,1.15));S.add(C40,'#efe4cf',MX(0,y0+.33,z0-2.4,.9,.2,.9));
    for(const s of [-1,1]){const hx=s*Math.sin(Math.PI/N)*R,hz=z0+Math.cos(Math.PI/N)*R,ry=s*.38,ex=hx+Math.sin(ry)*.44,ez=hz+Math.cos(ry)*.44;S.b(dk,ex,y0+1.35,ez,.07,2.62,.86,ry);L.b('#ffd9a0',ex+s*.04,y0+1.5,ez,.02,1.7,.6,ry)}
    // tầng 1: mái lớn; tầng 2: trống gỗ có dải cửa sổ, hoa sen vàng phía trước; tầng 3: trống nhỏ; chóp đồng vàng nhiều tầng
    S.add(C40,dk,MX(0,yT+.12,z0,R+.12,.24,R+.12));tier(6.7,yT+.6,R,6.2,R);
    S.add(C40,oak,MX(0,6.75,z0,3.5,1.5,3.5));S.add(C40,dk,MX(0,7.55,z0,3.58,.16,3.58));
    for(let k=0;k<12;k++){const a=k/12*Math.PI*2,pa=a+Math.PI/12;S.add(G.cyl12,dk,MX(Math.sin(pa)*3.52,6.75,z0+Math.cos(pa)*3.52,.1,1.5,.1));if(k)L.b('#ffcf86',Math.sin(a)*3.52,6.85,z0+Math.cos(a)*3.52,1.4,.78,.06,a)}
    {const gy=6.75,gz=z0+3.56;for(const [a,s] of [[0,1],[-.5,.92],[.5,.92],[-1,.78],[1,.78],[-1.45,.6],[1.45,.6]]){S.add(G.sph,'#e3bf72',MX(Math.sin(a)*.3*s,gy+Math.cos(a)*.3*s,gz,.12*s,.38*s,.05,0,0,-a));XL.add(G.sph,'#ffe7b0',MX(Math.sin(a)*.3*s,gy+Math.cos(a)*.3*s,gz+.04,.1*s,.34*s,.03,0,0,-a))}S.b('#e3bf72',0,gy-.2,gz,1.1,.07,.05);XL.b(GL2,0,gy-.2,gz+.04,1.05,.05,.03)}
    tier(4.9,8.0,3.5,8.9,3.5);
    S.add(C40,oak,MX(0,9.3,z0,2.3,1.1,2.3));for(let k=0;k<8;k++){const a=k/8*Math.PI*2,pa=a+Math.PI/8;S.add(G.cyl12,dk,MX(Math.sin(pa)*2.32,9.3,z0+Math.cos(pa)*2.32,.08,1.1,.08));L.b('#ffcf86',Math.sin(a)*2.32,9.32,z0+Math.cos(a)*2.32,1.25,.55,.06,a)}
    tier(3.4,10.25,2.3,11.55,2.3);
    for(const [geo,r,h,yy] of [[C40,.55,.26,11.55],[C40,.72,.08,11.74],[G.sph,.38,.38,12.08],[C40,.46,.06,12.44],[G.sph,.26,.26,12.66],[C40,.3,.05,12.9],[G.cone12,.13,.72,13.26],[G.sph,.065,.065,13.66]])S.add(geo,GD,MX(0,yy,z0,r,h,r));
    // tượng Phật đứng trắng bên phải chùa: bệ đá tự nhiên xám nhạt, mạch đá, tuyết trên mặt bệ
    S.add(C40,'#a2a8af',MX(SBX,.32,SBZ,2.05,.64,2.05));S.add(C40,SNOW,MX(SBX,.65,SBZ,1.98,.03,1.98));for(let k=0;k<16;k++){const a=k/16*Math.PI*2;S.b('#8a9098',SBX+Math.sin(a)*2.06,.32,SBZ+Math.cos(a)*2.06,.05,.6,.04,a)}
    S.reset();L.reset();LA.reset();XL.reset();warmH(...tw(0,6).slice(0,1),y+3.4,tw(0,6)[1],16,18);
    {const p=tw(0,CZ0+1.4);warm(p[0],y+y0+2.3,p[1],5,5)}/* ánh vàng bên trong cửa chiếu lên tượng Phật ngồi (luôn sáng) */
    {const b=seatedBuddha(bMats(GOLDB)),c=tw(0,CZ0-2.5);b.scale.set(-.62,.62,.62);b.position.set(c[0],y+y0+.43,c[1]);b.rotation.y=TRY;b.userData.noCull=true;sc.add(b)}/* 30/11 (người dùng dặn): tượng Phật chùa Tuyết Yên để nguyên như cũ, không gộp, không ẩn khi xa */
    {const g=new THREE.Group(),m=bMats({w:'#f3efe8',w2:'#ebe5db',gd:'#d9b45c'}),A=(geo,mt,x,yy,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x,yy,z);o.scale.set(sx,sy,sz);g.add(o);return o};
      A(new THREE.CylinderGeometry(1.5,1.55,.18,40),m.w,0,.09,0);A(new THREE.TorusGeometry(1.5,.025,6,64),m.gd,0,.18,0).rotation.x=Math.PI/2;A(new THREE.CylinderGeometry(1.25,1.3,.12,40),m.w2,0,.24,0);
      A(new THREE.CylinderGeometry(.95,.75,.55,32),m.w,0,.55,0);
      for(let r2=0;r2<2;r2++)for(let k=0;k<14;k++){const a=(k+r2*.5)/14*Math.PI*2,rr=r2?.82:1.08,p=A(new THREE.SphereGeometry(1,14,10),r2?m.w2:m.w,Math.sin(a)*rr,.6+r2*.2,Math.cos(a)*rr,.3,.36,.18);p.rotation.y=a;p.rotation.x=r2?-.25:-.5}
      A(new THREE.TorusGeometry(1.16,.022,6,64),m.gd,0,.78,0).rotation.x=Math.PI/2;A(new THREE.TorusGeometry(.9,.02,6,64),m.gd,0,1.0,0).rotation.x=Math.PI/2;A(new THREE.CylinderGeometry(.82,.86,.08,32),m.w,0,1.0,0);
      const f=standingBuddha();f.scale.set(-1.7,1.7,1.7);/* soi gương: tay phải tượng giơ ấn vô úy (bên trái người nhìn) */f.position.y=1.04;g.add(f);
      const c=tw(SBX,SBZ);g.position.set(c[0],y+.66,c[1]);g.rotation.y=TRY;g.userData.noCull=true;sc.add(g);
      const TB=MX(c[0],y+.66,c[1],1,1,1,0,TRY,0);XL.T=TB;XL.add(ring(1.17,.03),'#ffc760',MX(0,.78,0,1));XL.add(ring(.91,.026),'#ffe2a0',MX(0,1.0,0,1));XL.add(ring(1.52,.03),'#ffc760',MX(0,.19,0,1));XL.reset()}
    // cờ Phật giáo trắng thêu hoa sen vàng hai bên cửa
    {const bm=new THREE.MeshLambertMaterial({map:LOTUS_BANNER(),transparent:true,alphaTest:.5,side:THREE.DoubleSide});for(const s of [-1,1]){const a=s*Math.PI*2/N,m=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.85),bm),p=tw(Math.sin(a)*(R+.1),z0+Math.cos(a)*(R+.1));m.position.set(p[0],y+y0+2.0,p[1]);m.rotation.y=TRY+a;sc.add(m)}}
    for(let k=0;k<6;k++){const a=-.6+k*.35+(k>2?2.1:0),r=2.9+(k%2)*.35,p=tw(SBX+Math.sin(a)*r,SBZ+Math.cos(a)*r),py=H(p[0],p[1]),s=.38+(k%3)*.1;S.add(G.ico,'#2d5544',MX(p[0],py+s*.8,p[1],s,s*.9,s,0,k,0));S.add(G.ico,SNOW,MX(p[0],py+s*1.25,p[1],s*.8,s*.45,s*.8,0,k+.4,0))}/* bụi cây phủ tuyết quanh bệ tượng */
    {const c=tw(0,CZ0);block(c[0],c[1],R+1.95)}{const c=tw(0,CZ0+R+2.6);block(c[0],c[1],1.5)}{const c=tw(SBX,SBZ);block(c[0],c[1],2.3)}
    for(const [lx,lz,h] of [[-11,-3,8],[-9,-10,9],[9,-10,7],[-13,4,6],[16,-4,8],[4,-12,6]]){const c=tw(lx,lz);pine(T,c[0],c[1],h)}}
  // lối lên chùa lát đá nhỏ xám liền mạch, tuyết ở khe (theo ảnh mẫu đá lát); không có trụ hai bên
  {const a=tw(0,7.2),b=STAIR,len=Math.hypot(a[0]-b.x,a[1]-b.z),ang=Math.atan2(a[0]-b.x,a[1]-b.z),ux=(a[0]-b.x)/len,uz=(a[1]-b.z)/len,PV=['#9aa2ac','#a9b0b9','#8f98a3','#b4bbc4','#a3abb5'],W=3.4,R=.62;
    for(let r=0;r*R<=len;r++){const cx=b.x+ux*r*R,cz=b.z+uz*r*R,yc=H(cx,cz);S.b('#e6ebf2',cx,yc+.04,cz,W+.2,.08,R+.02,ang);const off=r%2?R/2:0;
      for(let c=-W/2+R/2+off;c<=W/2-R/3;c+=R){const px=cx+Math.cos(ang)*c,pz=cz-Math.sin(ang)*c,py=H(px,pz),k=(r*7+Math.round(c*10))%PV.length;S.b(PV[(k+PV.length)%PV.length],px,py+.1,pz,Math.min(R-.07,W/2-c+R/2-.07),.1,R-.07,ang+((r+k)%3-1)*.03)}}}
  {const s=STATIONS.find(s=>s.id==='sit'),c=tw(0,7.6);s.x=c[0];s.z=c[1];const b=STATIONS.find(s=>s.id==='bell'),d=tw(SBX,SBZ+3.2);b.x=d[0];b.z=d[1]}

  // ---------- trồng thông: dày ở rừng tây và dải sau lều kính, thưa quanh làng ----------
  const segD=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-dx*t,z-az-dz*t)};
  const stTop=tw(0,7.2);
  /* 29/11: tra nhanh lối đi, đường husky, vật cản gần chỗ định trồng thông bằng lưới 10 m (cùng phép đo khoảng cách như cũ, cùng kết quả, rừng y như trước) */
  const nearIdx=(segs,rad)=>{const M=new Map(),K=10;for(const s of segs){const r=rad(s);for(let i=Math.floor((Math.min(s[0],s[2])-r)/K);i<=Math.floor((Math.max(s[0],s[2])+r)/K);i++)for(let j=Math.floor((Math.min(s[1],s[3])-r)/K);j<=Math.floor((Math.max(s[1],s[3])+r)/K);j++){const k=i+','+j;(M.get(k)||M.set(k,[]).get(k)).push(s)}}
    return t=>(x,z)=>{const L=M.get(Math.floor(x/K)+','+Math.floor(z/K));return !!L&&L.some(s=>t(s,x,z))}};
  const segsOf=ls=>{const o=[];for(const p of ls)for(let i=0;i+1<p.length;i++)o.push([...p[i],...p[i+1]]);return o};
  const nearPath=nearIdx(segsOf(PATHS),()=>4)((s,x,z)=>segD(x,z,...s)<4),nearTrail=nearIdx(segsOf(HTRAILS),()=>4)((s,x,z)=>segD(x,z,...s)<4);
  let nearColl=nearIdx(colliders.map(c=>[c[0],c[1],c[0],c[1],c]),s=>s[4][2]+1.5)((s,x,z)=>Math.hypot(x-s[4][0],z-s[4][1])<s[4][2]+1.5);
  const keep=(x,z)=>{if(lakeE(x,z)<1.12)return false;if(Math.hypot(x-ISLE.x,z-ISLE.z)<ISLE.r*1.5)return false;/* 12/12: đảo ngắm cực quang giữa hồ chỉ có vài thông non trồng riêng, rừng không mọc cây to lên đảo che trời */
    if(Math.hypot(x-FARM.x,z-FARM.z)<FARM.r+6)return false;if(Math.hypot(x-TREE.x,z-TREE.z)<46||VHA.some(v=>Math.hypot(x-v.x,z-v.z)<(v.k==='main'?15.5:Math.max(v.w,v.d)*.6+4))||/* chừa rừng quanh nhà làng đã lùi ra xa */Math.hypot(x-FUN.x,z-FUN.z)<24||Math.hypot(x-RH.x,z-RH.z)<18||Math.hypot(x-16,z+22)<13||Math.hypot(x-6,z+9)<7||Math.hypot(x-FIRE2.x,z-FIRE2.z)<6||Math.hypot(x-SMB.x,z-SMB.z)<13||/* 02/12: chừa bãi đắp người tuyết mới */Math.hypot(x-STG.x,z-STG.z-4)<15||segD(x,z,SNOWMAN.x+FGD[0]*14.6,SNOWMAN.z+FGD[1]*14.6,FIREC.x,FIREC.z)<6||/* lối từ cổng chào hội chợ sang bếp lửa */Math.hypot(x-KOTA.x,z-KOTA.z)<8||Math.hypot(x-SNOWMAN.x,z-SNOWMAN.z)<24||/* chừa lối đá vòng quanh người tuyết của hội chợ */homeClear(x,z)||Math.hypot(x-WHEEL.x,z-WHEEL.z)<18||Math.hypot(x-CAR.x,z-CAR.z)<10||Math.hypot(x-FARM.x-25,z-FARM.z)<14||Math.hypot(x-FARM.x+23,z-FARM.z-3)<7)return false;if(Math.hypot(x-TP.x,z-TP.z)<15)return false;if(segD(x,z,STAIR.x,STAIR.z,stTop[0],stTop[1])<5)return false;
    for(const [ix,iz] of IGLOOS){const [lx,lz]=toLake([ix,iz],16);if(Math.hypot(x-ix,z-iz)<8.5||segD(x,z,ix,iz,lx,lz)<4.5)return false}if(Math.abs(x)<9&&z>80&&z<124)return false;/* 05/12: chừa cả khoảng sau lưng chỗ xuất phát (0,104) tới camera, để không có cây thông chắn ngay giữa màn hình khi vừa vào Xứ Yên (cũ: z<104) */
    if(nearPath(x,z))return false;
    if(nearColl?nearColl(x,z):colliders.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+1.5))return false;/* lưới tra nhanh chỉ dùng lúc trồng thông; sau đó (bản đồ) đo theo vật cản hiện có */for(const q of PEAKS)if(Math.hypot(x-q.x,z-q.z)<q.R*1.25)return false;/* không trồng cây trên vách đá */if(nearTrail(x,z))return false;for(let i=0;i+1<SKIP.length;i+=2)if(segD(x,z,...SKIP[i],...SKIP[Math.min(i+2,SKIP.length-1)])<SKIW+3)return false;/* 29/11: đo theo đường cong thật của đường trượt (dốc dài hơn) */if(segD(x,z,...LIFT[0],...LIFT[1])<4||Math.hypot(x-SKI.x,z-SKI.z+2)<12)return false;if(Math.abs(x-SKI.x)<30&&z>SKI.z-4&&z<SKI.z+SKI.r-4&&rnd()<.85)return false;if(segD(x,z,PIER[0][0],PIER[0][1],PIER[0][0]-8,PIER[0][1])<4)return false;if(Math.hypot((x-RINK.x)/(RINK.rx+6),(z-RINK.z)/(RINK.rz+6))<1)return false;for(let i=0;i+1<HUSKY_TRAIL.length;i++)if(segD(x,z,...HUSKY_TRAIL[i],...HUSKY_TRAIL[i+1])<4)return false;
    for(const zn of ZONES){const l=Math.hypot(zn.cam[0],zn.cam[1]);if(Math.hypot(x-zn.x,z-zn.z)<8||segD(x,z,zn.x,zn.z,zn.x-zn.cam[0]/l*18,zn.z-zn.cam[1]/l*18)<8)return false}return true};
  {const N=LOW?1500:4800;let n=0,tries=0;while(n<N&&tries<N*12){tries++;const x=(rnd()-.5)*560,z=(rnd()-.5)*560,r=Math.hypot(x,z);if(r>300)continue;
    let p=.12;if(x<-40&&z<20&&z>-150)p=.92;else if(z<-20)p=.93;else if(x>30)p=.9;else if(z<20)p=.6;else if(z<-60)p=.5;else if(r>130)p=.55;if(rnd()>p||!keep(x,z))continue;pine(T,x,z,5+rnd()*7*(r>160?1.4:1));n++}}
  /* 12/12 (người dùng gửi ảnh mẫu): cụm bụi nhỏ phủ sương, bụi quả đỏ ven bờ Hồ Băng Lớn và quanh nhà gỗ đỏ mái cỏ (Tư Gia), chừa lối đi, vật cản, lều kính */
  {const okB=(x,z)=>lakeE(x,z)>1.08&&!nearPath(x,z)&&!(nearColl&&nearColl(x,z))&&IGLOOS.every(([ix,iz])=>Math.hypot(x-ix,z-iz)>8)&&Math.hypot(x-HOME.x,z-HOME.z)>5.2&&ZONES.every(zn=>{const l=Math.hypot(zn.cam[0],zn.cam[1]);return Math.hypot(x-zn.x,z-zn.z)>=8&&segD(x,z,zn.x,zn.z,zn.x-zn.cam[0]/l*18,zn.z-zn.cam[1]/l*18)>=8})/* không đặt bụi ngay trước camera khi vừa đến một khu */;
    const clump=(cx,cz,k)=>{let m=0;for(let j=0;j<4&&m<3;j++){const a=k*1.7+j*2.1,rr=j?1.7+.7*j:0,x=cx+Math.cos(a)*rr,z=cz+Math.sin(a)*rr;if(!okB(x,z))continue;frostBush(x,z,2.2+.5*hsh(x,z,7),(j+k)%3===0)/* 12/12 (người dùng dặn): bụi cao cỡ người */;m++}};
    for(let k=0;k<22;k++){for(const off of [3,5.5,8,10.5]){const [x,z]=lakeShore(k/22*Math.PI*2+.13,off+(k%2)*.8);if(okB(x,z)){clump(x,z,k);break}}}/* bám sát mép ngoài lối đá ven hồ */
    for(let k=0;k<7;k++){const a=k/7*Math.PI*2+.4,x=HOME.x+Math.cos(a)*7.2,z=HOME.z+Math.sin(a)*7.2;clump(x,z,k+3)}}
  /* 12/12 (người dùng dặn, chỉ Đồ họa đẹp): rải thưa bụi phủ sương, bụi quả đỏ trên các khoảng tuyết trống cho đỡ trống; chừa Làng Lapland, khu vui chơi, hội chợ, sân băng, lối đi (keep) */
  const okS=(x,z)=>{if(lakeE(x,z)<1.15||Math.hypot(x-FARM.x,z-FARM.z)<FARM.r+4||Math.hypot(x-KOTA.x,z-KOTA.z)<8||Math.hypot(x-TP.x,z-TP.z)<10||homeClear(x,z)||segD(x,z,STAIR.x,STAIR.z,stTop[0],stTop[1])<4||Math.abs(x)<9&&z>80&&z<124)return false;
    if(nearPath(x,z)||nearTrail(x,z)||nearColl&&nearColl(x,z))return false;for(const q of PEAKS)if(Math.hypot(x-q.x,z-q.z)<q.R*1.25)return false;for(let i=0;i+1<SKIP.length;i+=2)if(segD(x,z,...SKIP[i],...SKIP[Math.min(i+2,SKIP.length-1)])<SKIW+3)return false;
    if(segD(x,z,...LIFT[0],...LIFT[1])<4||Math.hypot(x-SKI.x,z-SKI.z+2)<14)return false;for(let i=0;i+1<HUSKY_TRAIL.length;i++)if(segD(x,z,...HUSKY_TRAIL[i],...HUSKY_TRAIL[i+1])<3.5)return false;for(const [ix,iz] of IGLOOS)if(Math.hypot(x-ix,z-iz)<8.5)return false;
    for(const zn of ZONES){const l=Math.hypot(zn.cam[0],zn.cam[1]);if(Math.hypot(x-zn.x,z-zn.z)<5||segD(x,z,zn.x,zn.z,zn.x-zn.cam[0]/l*18,zn.z-zn.cam[1]/l*18)<3)return false}return true};/* như keep (chừa lối đi, đường husky, dốc trượt, vật cản, vách đá) nhưng cho mọc ở các khoảng trống rừng chừa ra; không gọi rnd() để rừng y như cũ */
  if(HQ){let sd=4242;const rb=()=>(sd=(sd*16807)%2147483647)/2147483647;let n=0;
    for(let t=0;t<3200&&n<300;t++){const x=(rb()-.5)*520,z=(rb()-.5)*520;if(Math.hypot(x,z)>250||!okS(x,z))continue;
      if(Math.hypot(x-TREE.x,z-TREE.z)<48||Math.hypot(x-22,z-76)<30||Math.hypot(x-FUN.x,z-FUN.z)<42||Math.hypot(x-RH.x,z-RH.z)<30||Math.hypot(x-SNOWMAN.x,z-SNOWMAN.z)<30||Math.hypot(x-RINK.x,z-RINK.z)<22)continue;
      const BS='#9a8f86';/* nhánh nâu xám, đầu nhánh đọng tuyết: nổi trên nền tuyết */frostBush(x,z,1.3+.7*rb(),rb()<.5,null,BS);n++;if(rb()<.5){const a=rb()*6.28,x2=x+Math.cos(a)*2.2,z2=z+Math.sin(a)*2.2;if(okS(x2,z2)){frostBush(x2,z2,1+.5*rb(),rb()<.5,null,BS);n++}}}}
  nearColl=null;

  roofLine(MX(HOME.x,H(HOME.x,HOME.z)-.1,HOME.z,1,1,1,0,HOME.ry,0),3.98,3.12,7.12,-3.08,3.08);wallLine(MX(HOME.x,H(HOME.x,HOME.z)-.1,HOME.z,1,1,1,0,HOME.ry,0),0,0,3.6,2.6,.52,3.05);/* viền đèn mái cỏ Nhà Mái Cỏ Riêng (W 7.2, D 5.2 như TGH) */
  const WINOFF=new THREE.MeshLambertMaterial({vertexColors:true,color:'#4f5c6c'}),WINDAY=new THREE.MeshBasicMaterial({vertexColors:true,color:'#e8b46a',toneMapped:false}),winM={set material(m){GRID.win=m;for(const w of GRID.winMs)w.material=m}};/* bình thường: cửa kính tối màu lam xám, không phát sáng; áp cho cả các khu tải sau */GRID.win=WINDAY;const xmasG=new THREE.Group();sc.add(xmasG);GRID.xg=xmasG;GRID.rec=false;GRID.on=true;/* từ đây mới dựng theo khu, trong vòng lặp */

  // ---------- nhãn tên các khu ----------
  const labels=[];
  function signTex(t1,t2){const c=document.createElement('canvas');c.width=512;c.height=180;const g=c.getContext('2d');g.fillStyle='rgba(14,22,36,.72)';g.beginPath();if(g.roundRect)g.roundRect(8,8,496,164,40);else g.rect(8,8,496,164);g.fill();g.strokeStyle='rgba(214,184,120,.7)';g.lineWidth=3;g.stroke();
    g.textAlign='center';g.fillStyle='#f1e2bf';g.font='600 50px Cambria,Noto Serif,Georgia,serif';g.fillText(t1,256,90,470);g.fillStyle='#cfd8e6';g.font='28px system-ui,sans-serif';g.fillText(t2,256,138,470);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return tx}
  for(const zn of ZONES){if(zn.id==='don')continue;const p={rungkinh:[...IGLOOS[1],8],lang:[TREE.x+Math.sin((VA0+VSTEP*.85)*Math.PI/180)*31,TREE.z-Math.cos((VA0+VSTEP*.85)*Math.PI/180)*31,9.5]/* nhãn khu nằm giữa nhà chính và Xưởng Quà Tặng */,hobang:[LAKE.x,LAKE.z,4],rung:[12,-40,6],vuichoi:[RH.x+10,RH.z+12,7],tuanloc:[FARM.x,FARM.z-12,5],dinh:[SKI.x,SKI.z-2,12],chua:[...tw(0,0),16.5]}[zn.id];if(!p)continue;
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:signTex(zn.name.toUpperCase(),zn.note.split('.')[0].slice(0,40)),transparent:true,fog:false,depthWrite:false}));s.scale.set(4.6,1.6,1);labels.push(s);s.position.set(p[0],H(p[0],p[1])+p[2],p[1]);sc.add(s)}

  // ---------- tuyết rơi ----------
  const SNN=LOW?900:2200,sp=new Float32Array(SNN*3);for(let i=0;i<SNN;i++){sp[i*3]=(rnd()-.5)*70;sp[i*3+1]=rnd()*30;sp[i*3+2]=(rnd()-.5)*70}
  const snowG=new THREE.BufferGeometry();snowG.setAttribute('position',new THREE.BufferAttribute(sp,3));
  const flake=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(c)})();
  const snow=new THREE.Points(snowG,new THREE.PointsMaterial({size:.16,map:flake,transparent:true,depthWrite:false,opacity:.85}));snow.frustumCulled=false;sc.add(snow);
  // hai nút bật tắt trong Xứ Yên: Giáng sinh (đèn và trang trí Noel ở làng, khu vui chơi) · Tuyết rơi. Cả hai tắt là cảnh bình thường
  const fog0=sc.fog.density,FX={xmas:false,snow:false};let fogK=fog0;
  const applyFx=()=>{xmasG.visible=FX.xmas;POST.want=FX.xmas;GLOW.color.setScalar(FX.xmas&&POST.on&&HQ?1.45:1);for(const m of GOND.glass)m.material=FX.xmas?GLOW:WINOFF;winM.material=FX.xmas?GLOW:WINDAY;for(const l of houseWarm)l.intensity=FX.xmas?l.userData.i0:0;U.night.value=FX.xmas?1:0;U.inGlow.value=FX.xmas?.4:.18;inGlowSet();hemi.intensity=FX.xmas?.62:1.45;moon.intensity=FX.xmas?.38:1;sc.fog.color.set(FX.xmas?'#1a2640':'#3e5880');for(const m of xmasOnly)m.visible=FX.xmas;snow.visible=FX.snow;fogK=fog0*(FX.snow?1.35:1);sc.fog.density=fogK;
    for(const k of ['xmas','snow']){const b=box.querySelector('[data-sn="'+k+'"]');if(b){b.setAttribute('aria-pressed',FX[k]?'true':'false');b.classList.toggle('on',FX[k])}}{const b=box.querySelector('[data-sn="hq"]');if(b){b.hidden=SAFE;b.setAttribute('aria-pressed',HQ?'true':'false');b.classList.toggle('on',HQ)}}
    try{localStorage.setItem('xuyen-fx',JSON.stringify(FX))}catch(e){}};
  {try{const q=new URLSearchParams(location.search).get('xuyen');const sv=JSON.parse(localStorage.getItem('xuyen-fx')||'{}');FX.xmas=!!sv.xmas;FX.snow=!!sv.snow;if(q){FX.xmas=/giangsinh/.test(q);FX.snow=/tuyetroi/.test(q)}}catch(e){}if(opts.fx)Object.assign(FX,opts.fx);applyFx()}
  const setMode=m=>{FX.xmas=/giangsinh/.test(m||'');FX.snow=/tuyetroi/.test(m||'');applyFx()};
  window.__snowMode=setMode;window.__snowChimneys=CHIMNEYS;

  // ---------- nhân vật ----------
  let prof={};try{prof=JSON.parse(localStorage.getItem('yenGuestProfile17')||'{}')||{}}catch(e){}
  // 29/11 (người dùng dặn): ngồi trong cabin đu quay, cáp treo chứ không đứng: thêm hai cẳng chân buông thõng trước mép ghế và đôi giày, chỉ hiện khi ngồi ghế (gốc nhân vật đặt ở mặt ghế, đùi là vạt áo phủ đùi sẵn có)
  // 09/12 (người dùng dặn): nhân vật có đôi tay, cử chỉ chào, bắt tay, chắp tay, nhảy, xoay một vòng mềm và tự nhiên (đưa tay lên, vẫy, lắc tay, cúi chào từ hông,
  // khuỵu gối lấy đà rồi tiếp đất, xoay chậm dần hai tay mở nhẹ, vạt áo xoè). Đi bộ thì tay đánh nhẹ theo bước; thiền hành thì hai tay khép trước bụng.
  // Tư thế tay: [dang ngang, đưa ra trước, xoay vai, gập khuỷu sang bên, gập khuỷu ra trước] (radian, tay nào cũng dương là hướng ra ngoài). Bản gốc ở js/world3d.js (Xứ Yên dùng vật liệu Lambert, tay có thể đeo găng).
  const ARM_GEO={up:new THREE.CapsuleGeometry(.074,.27,3,10),lo:new THREE.CapsuleGeometry(.064,.22,3,10),hd:new THREE.SphereGeometry(.072,12,9)};
  function makeArms(group){const sleeve=new THREE.MeshLambertMaterial({color:'#687b48'}),skin=new THREE.MeshLambertMaterial({color:'#e7c9a8'});const side=s=>{const sh=new THREE.Group();sh.position.set(s*.39,1.47,0);const up=new THREE.Mesh(ARM_GEO.up,sleeve);up.position.y=-.19;sh.add(up);const el=new THREE.Group();el.position.y=-.38;sh.add(el);const lo=new THREE.Mesh(ARM_GEO.lo,sleeve);lo.position.y=-.16;el.add(lo);const hd=new THREE.Mesh(ARM_GEO.hd,skin);hd.position.y=-.33;hd.scale.set(.82,1.18,.62);el.add(hd);group.add(sh);return {sh,el,s}};
    const A={R:side(-1),L:side(1),sleeve,skin,ph:0,mv:0};setArm(A.R,ARM_REST);setArm(A.L,ARM_REST);return A}
  const ARM_REST=[.1,.04,0,0,.14],ARM_CLASP=[-.12,.42,-.62,-.1,.95]/* thiền hành: hai tay khép trước bụng */,GEST_T={hello:2.3,handshake:2.5,namaste:2.9,jump:1.3,spin:1.9};
  const sstep=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mixA=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  function setArm(a,p){a.sh.rotation.set(-p[1],a.s*p[2],a.s*p[0]);a.el.rotation.set(-p[4],0,a.s*p[3])}
  // t giây kể từ lúc bắt đầu; R, L là tư thế tay lúc chưa làm cử chỉ. Trả về tư thế tay, cúi (lean), nghiêng (tilt), nâng hạ (lift), xoay thêm (yaw), xoè vạt áo (flare)
  function gesturePose(kind,t,R,L){const o={R,L,lean:0,tilt:0,lift:0,yaw:0,flare:1,step:0};
    if(kind==='hello'){const w=sstep(0,.42,t)*(1-sstep(1.8,2.3,t)),wv=Math.sin(Math.max(0,t-.3)*Math.PI*3.4)*sstep(.3,.55,t)*(1-sstep(1.55,1.85,t));o.R=mixA(R,[1.22,.42,-.15,1.6+.3*wv,.22],w);o.L=mixA(L,[.16,.1,0,0,.25],w);o.tilt=-.045*w;o.lean=.025*w}
    else if(kind==='handshake'){const w=sstep(0,.5,t)*(1-sstep(1.95,2.5,t)),pm=Math.sin(Math.max(0,t-.55)*Math.PI*4.2)*sstep(.5,.7,t)*(1-sstep(1.45,1.7,t));o.R=mixA(R,[-.04,.64+.1*pm,-.3,0,1.0+.06*pm],w);o.L=mixA(L,[.08,.06,0,0,.2],w);o.lean=(.08+.02*pm)*w;o.step=.14*w}/* bước nhẹ tới trước nửa bước */
    else if(kind==='namaste'){const wh=sstep(0,.55,t)*(1-sstep(2.35,2.9,t)),bow=sstep(.6,1.35,t)*(1-sstep(1.65,2.35,t)),P=[-.34,1.23,-.76,-.09,.89];o.R=mixA(R,P,wh);o.L=mixA(L,P,wh);o.lean=.3*bow}
    else if(kind==='spin'){const k=Math.min(1,t/GEST_T.spin),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,op=Math.sin(Math.PI*k);o.yaw=Math.PI*2*e;o.R=mixA(R,[.58,.2,0,.42,.22],op);o.L=mixA(L,[.58,.2,0,.42,.22],op);o.flare=1+.1*op;o.lift=.03*op}
    else if(kind==='jump'){const c=sstep(0,.22,t)*(1-sstep(.24,.34,t)),a=Math.min(1,Math.max(0,(t-.28)/.58)),up=sstep(.26,.44,t)*(1-sstep(.7,.98,t)),ld=sstep(.84,.92,t)*(1-sstep(.96,1.25,t));
      o.lift=-.1*c+.62*Math.sin(Math.PI*a)-.07*ld;o.lean=.12*c+.08*ld;const back=[.22,-.5,0,0,.25],high=[.5,2.55,0,.15,.25];o.R=mixA(mixA(R,back,c),high,up);o.L=mixA(mixA(L,back,c),high,up);o.flare=1+.05*Math.sin(Math.PI*a)}
    return o}
  // Đặt tư thế cho một nhân vật: arms (makeArms), g (nhóm nhân vật, đã đặt vị trí, hướng), spd (m/giây), act ('walk' = thiền hành), G ({kind,start}) hoặc null.
  // Cúi người quanh hông (cao 0,85 m) nên chân không trượt; xoay theo thứ tự YXZ để cúi về phía mặt. Trả về false khi cử chỉ đã xong.
  function poseArms(arms,g,dt,now,spd,act,G,robe){arms.mv+=(Math.min(1,spd/3)-arms.mv)*Math.min(1,dt*6);arms.ph+=spd*dt*2.3;
    const calm=act==='walk',br=Math.sin(now/1000*1.3+arms.ph*.1)*.018;let R=calm?ARM_CLASP.slice():ARM_REST.slice(),L=R.slice();
    if(!calm){const sw=Math.sin(arms.ph)*.34*arms.mv;R[1]+=sw;L[1]-=sw;R[4]+=.14*arms.mv;L[4]+=.14*arms.mv}R[0]+=br;L[0]+=br;
    let alive=!!G,fl=1;if(G){const t=G.hold!=null?G.hold:(now-G.start)/1000;if(t>=(GEST_T[G.kind]||1.5))alive=false;else{const o=gesturePose(G.kind,t,R,L);R=o.R;L=o.L;g.rotation.order='YXZ';g.rotation.y+=o.yaw;g.rotation.x+=o.lean;g.rotation.z+=o.tilt;
      const hp=.85,s=Math.sin(o.lean)*hp-o.step;g.position.x-=Math.sin(g.rotation.y)*s;g.position.z-=Math.cos(g.rotation.y)*s;g.position.y+=o.lift+hp*(1-Math.cos(o.lean));fl=o.flare}}
    if(robe&&robe.userData.bx!=null){robe.scale.x=robe.userData.bx*fl;robe.scale.z=robe.userData.bz*fl}/* vạt áo xoè khi xoay, tính từ cỡ gốc nên không cộng dồn */
    setArm(arms.R,R);setArm(arms.L,L);return alive}
  // Xứ Yên: tay áo theo màu phần chính của bộ đồ (áo choàng, áo khoác), bàn tay theo màu găng nếu bộ đồ có găng. Đứng thì hiện tay, ẩn găng gắn sẵn;
  // ngồi thì ẩn tay, hiện lại găng gắn sẵn (đặt trên đùi như trước)
  function armsDress(A,s,bodyCol){A.sleeve.color.copy(s.main&&s.main.length?s.main[0][0].color:bodyCol);A.skin.color.set(s.up.userData.mittCol||'#e7c9a8')}
  function armsSit(A,s,on){A.R.sh.visible=A.L.sh.visible=!on;if(s)s.up.traverse(o=>{if(o.userData.mitt)o.visible=!!on})}
  function seatLegs(g){const L=new THREE.Group(),pant=new THREE.MeshLambertMaterial({color:'#4a4038'}),boot=new THREE.MeshLambertMaterial({color:'#7a5234'});for(const sx of [-.15,.15]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.1,.09,.46,8),pant);c.position.set(sx,-.17,.48);L.add(c);const b=new THREE.Mesh(new THREE.SphereGeometry(1,10,6),boot);b.scale.set(.11,.08,.17);b.position.set(sx,-.42,.55);L.add(b)}L.visible=false;g.add(L);return L}
  const me=new THREE.Group();{const col=prof.color||'#687b48';const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.8,4,10),new THREE.MeshLambertMaterial({color:col}));body.position.y=1.05;me.add(body);
    const coat=new THREE.Mesh(new THREE.CylinderGeometry(.36,.48,.9,12),new THREE.MeshLambertMaterial({color:col}));coat.position.y=.72;me.add(coat);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.25,14,10),new THREE.MeshLambertMaterial({color:'#e7c9a8'}));head.position.y=1.85;me.add(head);
    const hat=new THREE.Mesh(new THREE.SphereGeometry(.27,14,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshLambertMaterial({color:'#efe6d6'}));hat.position.y=1.9;me.add(hat);const pom=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),hat.material);pom.position.y=2.2;me.add(pom);
    const scarf=new THREE.Mesh(new THREE.TorusGeometry(.22,.07,6,16),new THREE.MeshLambertMaterial({color:'#8c2f2a'}));scarf.rotation.x=Math.PI/2;scarf.position.y=1.6;me.add(scarf);var meParts={body,coat,hat,scarf,pom};me.scale.setScalar(.85);coat.userData.bx=coat.userData.bz=1;var meArms=makeArms(me),AR={G:null,off:null,lx:NaN,lz:NaN};
    const lap=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),coat.material);lap.scale.set(.5,.16,.42);lap.position.set(0,.16,.12);lap.visible=false;me.add(lap);const shins=seatLegs(me);
    var setSit=(on,chair)=>{const k=on?-.55:0;shins.visible=!!(on&&chair);body.position.y=1.05+k*.8;body.scale.y=on?.7:1;coat.visible=!on;lap.visible=on;head.position.y=1.85+k;hat.position.y=1.9+k;pom.position.y=2.2+k;scarf.position.y=1.6+k;if(WEAR.cur)wearSit(on,k);else coat.visible=!on;armsSit(meArms,WEAR.cur,on)}}
  sc.add(me);
  // ---------- Trang phục mùa đông Xứ Yên (28/11, theo bộ sưu tập người dùng gửi): Thiền phục quàng khăn ấm, 4 bộ mùa đông và bộ Giản Dị (29/11);
  // mỗi bộ chọn 1 trong 8 màu chung (Vàng, Xanh, Kem, Tím, Rêu, Hồng, Đỏ, Cam nâu), màu tô vào phần chính (áo choàng, váy, áo khoác), viền lông và phụ kiện giữ màu riêng.
  // Mỗi bộ chia phần trên (hạ xuống theo đầu khi ngồi) và phần dưới (ẩn khi ngồi, thay bằng vạt áo phủ đùi) ----------
  const WEAR_COLORS=[['Vàng','#d9b67d'],['Xanh','#90b7a5'],['Kem','#f0e5d4'],['Tím','#b5a1c7'],['Rêu','#687b48'],['Hồng','#e8a1b4'],['Đỏ','#b8322c'],['Cam nâu','#b0592f']];/* 29/11: thêm Đỏ, Cam nâu cho bộ Giản Dị */
  const WEAR_STYLES=[['robe','🧘','Thiền phục','quàng khăn ấm'],['amap','🧣','Ấm Áp Yên','áo choàng viền lông, váy len'],['bangtuyet','❄️','Băng Tuyết Yên','váy dài hoa tuyết, choàng voan'],['dungkhi','🛡','Dũng Khí Yên','áo choàng, áo khoác đai da'],['khampha','🎒','Khám Phá Yên','áo khoác bông, mũ len, ba lô'],['giandi','🧥','Giản Dị Yên','áo khoác trơn, mũ len, quần sẫm']];
  const WEAR={cur:null,st:{},mats:[]};
  function wearBuild(root,only,ST){root=root||me;ST=ST||WEAR.st;const want=id=>!only||only===id;const FUR='#f4f1ea',BOOT='#7a5234',mixW=(c,k)=>'#'+new THREE.Color(c).lerp(new THREE.Color('#ffffff'),k).getHexString(),dk=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
    const mat=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})),lathe=(pts,seg,p0,pl)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg||24,p0||0,pl||Math.PI*2);
    const add=(g,geo,m,x,y,z,sx,sy,sz,rx,ry,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx||0,ry||0,rz||0);g.add(o);return o};
    const SPH=new THREE.SphereGeometry(1,12,8),CYL=new THREE.CylinderGeometry(1,1,1,12),BX=new THREE.BoxGeometry(1,1,1),TOR=(r,t)=>new THREE.TorusGeometry(r,t,8,24);
    // hoa tuyết nhỏ trên vải: ba nét trắng chéo nhau, áp lên mặt cong theo góc a, bán kính r
    const flake=(g,r,y,a,s,m)=>{const q=new THREE.Group();q.position.set(Math.sin(a)*r,y,Math.cos(a)*r);q.rotation.y=a;for(let i=0;i<3;i++){const b=new THREE.Mesh(BX,m);b.scale.set(s,s*.16,.01);b.rotation.z=i*Math.PI/3;q.add(b)}g.add(q)};
    const legs=(g,col,fur)=>{const ml=mat(col),mb=mat(BOOT),mf=mat(FUR);for(const sx of [-.14,.14]){add(g,CYL,ml,sx,.38,0,.11,.5,.11);add(g,CYL,mb,sx,.15,.02,.125,.3,.125);add(g,BX,mb,sx,.04,.08,.2,.08,.3);if(fur)add(g,TOR(.13,.05),mf,sx,.31,.02,1,1,1,Math.PI/2)}};
    const mitt=(g,col,y,r)=>{const m=mat(col);g.userData.mittCol=col;for(const sx of [-1,1])add(g,SPH,m,sx*(r||.36),y||.98,.18,.09,.1,.09).userData.mitt=1};
    const mk=(id,o)=>{const up=new THREE.Group(),low=new THREE.Group();up.visible=low.visible=false;root.add(up,low);ST[id]=Object.assign({up,low,main:[]},o);return ST[id]};
    // Thiền phục: giữ áo, mũ len; khăn quàng len dày hơn, có đuôi khăn tua rua buông trước ngực
    if(want('robe')){const s=mk('robe',{base:true,body:c=>c,lap:c=>c});const m=mat('#8c2f2a'),cr=mat('#efe6d6');s.scarf=m;
      add(s.up,TOR(.29,.13),m,0,1.6,0,1,1,1.15,Math.PI/2);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;add(s.up,BX,mat('#7a2824'),Math.sin(a)*.41,1.6,Math.cos(a)*.41,.02,.12,.01,0,a,0)}/* cổ khăn len to, gân đan */
      // hai mảng khăn buông dài: mảng trước ngực xuống gần gối, mảng sau vắt qua vai; sọc kem, tua rua cuối khăn
      const pan=(x,z,h,ry,rx)=>{const q=new THREE.Group();q.position.set(x,1.52,z);q.rotation.set(rx,ry,0);add(q,BX,m,0,-h/2,0,.24,h,.07);for(const f of [.22,.3])add(q,BX,cr,0,-h*(1-f)+.02,.037,.24,.035,.005);for(let i=0;i<6;i++)add(q,BX,cr,-.1+i*.04,-h-.05,0,.016,.1,.016);s.up.add(q)};
      pan(.13,.4,.82,0,-.1);pan(-.1,-.38,.6,Math.PI,-.12)}
    // Ấm Áp Yên: áo choàng ngắn viền lông trắng có hoa tuyết, nơ và hai quả bông; váy len kem; mũ nồi lông trắng; găng; bốt nâu cổ lông
    if(want('amap')){const s=mk('amap',{body:()=>'#efe6d6',lap:()=>'#efe6d6'}),mc=mat('#b8322c',{side:THREE.DoubleSide}),fur=mat(FUR),wt=mat('#ffffff');s.main.push([mc,0]);
      add(s.up,new THREE.Mesh(lathe([[.62,.95],[.52,1.2],[.41,1.45],[.33,1.62]],28)).geometry,mc,0,0,0,1,1,1);add(s.up,TOR(.6,.065),fur,0,.95,0,1,1,1,Math.PI/2);add(s.up,TOR(.3,.085),fur,0,1.62,0,1,1,1,Math.PI/2);
      for(const [a,y,r] of [[.6,1.12,.56],[-.7,1.2,.53],[2.2,1.1,.57],[3.1,1.25,.5],[-2.3,1.08,.58],[1.4,1.32,.47],[-1.5,1.3,.48]])flake(s.up,r+.012,y,a,.1,wt);
      const bow=mat('#a8262a');s.bow=bow;add(s.up,SPH,bow,-.08,1.56,.39,.08,.055,.03,0,0,.4);add(s.up,SPH,bow,.08,1.56,.39,.08,.055,.03,0,0,-.4);add(s.up,SPH,bow,0,1.56,.41,.035,.035,.03);for(const sx of [-1,1])add(s.up,BX,bow,sx*.05,1.47,.43,.04,.14,.01,-.3,0,sx*.3);
      for(const sx of [-1,1]){add(s.up,CYL,wt,sx*.07,1.4,.47,.006,.16,.006);add(s.up,SPH,fur,sx*.07,1.3,.51,.06,.06,.06)}
      add(s.up,SPH,fur,0,2.03,0,.33,.15,.33,0,0,.12);add(s.up,SPH,fur,.05,2.13,-.02,.1,.08,.1);mitt(s.up,'#a8262a',.86,.4);
      const kn=mat('#efe6d6');add(s.low,new THREE.Mesh(lathe([[.44,.42],[.4,.7],[.35,.98]],24)).geometry,kn,0,0,0,1,1,1);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;add(s.low,BX,mat('#dcd2bf'),Math.sin(a)*.415,.56,Math.cos(a)*.415,.015,.28,.01,0,a,0)}
      legs(s.low,'#efe6d6',true);for(const sx of [-.14,.14])add(s.low,SPH,mat(BOOT),sx+.06,.3,.12,.04,.03,.02)}
    // Băng Tuyết Yên: váy dài xoè có hoa tuyết, áo choàng voan trong mờ phía sau, cổ lông trắng, trâm hoa tuyết, tóc búi thấp, găng sáng màu
    if(want('bangtuyet')){const s=mk('bangtuyet',{body:c=>mixW(c,.3),lap:c=>mixW(c,.3)}),mg=mat('#9cc6e8',{side:THREE.DoubleSide}),mv=mat('#cfe6f7',{transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}),fur=mat(FUR),wt=mat('#ffffff'),ice=mat('#dff2ff');
      s.main.push([mg,.3],[mv,.55]);add(s.up,new THREE.Mesh(lathe([[.76,.04],[.58,.6],[.42,1.2],[.32,1.6]],28,1.15,Math.PI*2-2.3)).geometry,mv,0,0,0,1,1,1);
      add(s.up,TOR(.29,.07),fur,0,1.61,0,1,1,1,Math.PI/2);flake(s.up,.36,1.55,0,.09,ice);
      const hair=mat('#efe0b8');add(s.up,new THREE.SphereGeometry(.27,14,8,0,Math.PI*2,0,Math.PI*.55),hair,0,1.86,-.02,1,1,1,-.25,0,0);flake(s.up,.24,2.0,.7,.09,ice);
      // 02/12 (người dùng dặn): tóc dài bạch kim, phần trên chải phồng ra sau, gom ở gáy thành một bím dày tết lỏng vắt qua vai trái buông trước ngực, buộc dây nhỏ, đuôi tóc tỏa nhẹ.
      // Bím đi phía trên cổ lông (cao hơn mép cổ ≥ 7 cm) rồi buông phía trước, cách áo ≥ 3 cm nên không xuyên cổ lông, áo hay găng; khi ngồi cả bím hạ theo đầu
      {const h2=mat('#dccb9c');add(s.up,SPH,hair,0,1.96,-.08,.26,.19,.27,-.35,0,0);add(s.up,SPH,hair,-.05,2.06,.07,.19,.09,.16,.25,0,.18);add(s.up,SPH,hair,.1,1.79,-.15,.17,.12,.13,0,.6,0);
        const V=(x,y,z)=>new THREE.Vector3(x,y,z),cu=new THREE.CatmullRomCurve3([V(.06,1.8,-.21),V(.2,1.77,-.15),V(.32,1.79,-.01),V(.32,1.7,.22),V(.25,1.49,.4),V(.21,1.2,.41),V(.18,.97,.39)]),Y=V(0,1,0),N=26,mx=new THREE.Matrix4(),rz=new THREE.Matrix4();
        add(s.up,new THREE.TubeGeometry(cu,40,.048,8,false),h2,0,0,0,1,1,1);
        for(let i=0;i<N;i++){const t=(i+.5)/N,p=cu.getPointAt(t),tg=cu.getTangentAt(t),sd=new THREE.Vector3().crossVectors(tg,Y);if(sd.lengthSq()<1e-4)sd.set(1,0,0);sd.normalize();const nr=new THREE.Vector3().crossVectors(sd,tg).normalize(),r=.074*(1-.3*t),k=i%2?1:-1;
          const o=new THREE.Mesh(SPH,i%4<2?hair:h2);mx.makeBasis(sd,tg,nr).multiply(rz.makeRotationZ(k*.55));o.quaternion.setFromRotationMatrix(mx);o.position.copy(p).addScaledVector(sd,k*r*.32);o.scale.set(r*.78,r*1.25,r*.72);s.up.add(o)}
        const e=cu.getPointAt(1);add(s.up,TOR(.042,.016),ice,e.x,e.y-.01,e.z,1,1,1,Math.PI/2+.1,0,0);add(s.up,new THREE.ConeGeometry(.06,.17,8),hair,e.x,e.y-.1,e.z,1,1,.8,Math.PI,0,0)}
      mitt(s.up,'#e8f3fb');
      add(s.low,new THREE.Mesh(lathe([[.68,.02],[.56,.3],[.43,.65],[.32,1.0]],32)).geometry,mg,0,0,0,1,1,1);
      for(const [a,y,r] of [[0,.35,.56],[.9,.2,.62],[-.9,.25,.6],[.45,.62,.45],[-.45,.6,.45],[2.0,.3,.58],[-2.0,.4,.55],[3.1,.25,.6],[0,.75,.4]])flake(s.low,r+.01,y,a,a===0&&y<.4?.2:.11,wt)}
    // Dũng Khí Yên: áo choàng dài mở trước có hoa tuyết, cổ lông kem dày, khoá sao vàng; áo khoác xám thắt đai da; quần sẫm; bốt nâu cổ lông; găng nâu; tóc nâu
    if(want('dungkhi')){const s=mk('dungkhi',{body:()=>'#4a4f5c',lap:()=>'#3a4256'}),mc=mat('#34406a',{side:THREE.DoubleSide}),fur=mat('#efe6d6'),wt=mat('#ffffff'),gold=mat('#d9b56a');s.main.push([mc,0]);
      add(s.up,new THREE.Mesh(lathe([[.66,.5],[.53,.9],[.42,1.3],[.34,1.6]],28,.6,Math.PI*2-1.2)).geometry,mc,0,0,0,1,1,1);add(s.up,TOR(.3,.1),fur,0,1.6,0,1,1,1,Math.PI/2);
      for(const [a,y,r] of [[1.3,1.0,.5],[1.9,.7,.6],[2.6,1.1,.49],[3.14,.75,.59],[-2.6,1.05,.5],[-1.9,.72,.6],[-1.3,1.15,.47]])flake(s.up,r+.012,y,a,.1,wt);
      {const q=new THREE.Group();q.position.set(0,1.5,.36);for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.OctahedronGeometry(.05),gold);b.scale.set(.35,1,.3);b.rotation.z=i*Math.PI/4;q.add(b)}s.up.add(q)}
      add(s.up,new THREE.SphereGeometry(.265,14,8,0,Math.PI*2,0,Math.PI*.5),mat('#6b4a32'),0,1.88,-.02,1,1,1,-.2,0,0);mitt(s.up,'#4f3a2a');
      add(s.low,new THREE.Mesh(lathe([[.4,.6],[.36,.92]],20)).geometry,mat('#4a4f5c'),0,0,0,1,1,1);add(s.low,TOR(.355,.035),mat('#6b4a2c'),0,.9,0,1,1,1,Math.PI/2);add(s.low,BX,gold,0,.9,.37,.09,.07,.02);
      legs(s.low,'#3a4256',true)}
    // Khám Phá Yên: áo khoác bông có cúc sừng và túi, mũ len có quả bông và hoa tuyết, khăn len xanh, ba lô nâu có cuộn chăn, quần túi hộp, bốt nâu
    if(want('khampha')){const s=mk('khampha',{body:c=>c,lap:()=>'#3e4a5e'}),mc=mat('#f0e5d4',{side:THREE.DoubleSide}),mc2=mat('#e0d3bd'),br=mat('#7a5234'),navy=mat('#4a5a86'),blue=mat('#5f73a8'),wt=mat('#ffffff');s.main.push([mc,0],[mc2,-.1]);
      add(s.low,new THREE.Mesh(lathe([[.44,.55],[.39,.9],[.36,1.2]],24)).geometry,mc,0,0,0,1,1,1);for(const sx of [-1,1])add(s.low,BX,mc2,sx*.2,.72,.39,.16,.15,.03);
      for(const y of [1.0,1.18,1.36])add(s.up,BX,br,0,y,.355,.1,.03,.03);add(s.up,TOR(.3,.06),mc2,0,1.58,0,1,1,1,Math.PI/2);
      add(s.up,TOR(.24,.09),blue,0,1.63,0,1,1,1,Math.PI/2);add(s.up,BX,blue,-.13,1.4,.27,.14,.38,.06,.1,0,-.06);
      add(s.up,new THREE.SphereGeometry(.275,14,8,0,Math.PI*2,0,Math.PI/2),navy,0,1.9,0,1,1.05,1);add(s.up,TOR(.265,.05),blue,0,1.93,0,1,1,1,Math.PI/2);add(s.up,SPH,wt,0,2.22,0,.09,.09,.09);flake(s.up,.27,2.04,0,.1,wt);
      add(s.up,BX,br,0,1.15,-.42,.42,.5,.2);add(s.up,BX,mat('#6b4628'),0,1.05,-.53,.3,.2,.04);add(s.up,CYL,mat('#9a7a56'),0,1.46,-.42,.1,.5,.1,0,0,Math.PI/2);for(const sx of [-1,1])add(s.up,BX,mat('#5e3e28'),sx*.16,1.2,-.3,.04,.5,.03);
      mitt(s.up,'#4a5a86');legs(s.low,'#3e4a5e',false);for(const sx of [-1,1])add(s.low,BX,mat('#334056'),sx*.25,.4,0,.04,.14,.12)}
    // Giản Dị Yên (29/11, theo dáng người trượt băng làm cảnh): áo khoác mùa đông trơn màu dài qua hông, cổ áo đứng, mũ len đỏ có vành gấp, quần sẫm, giày sẫm. Không hoạ tiết
    if(want('giandi')){const s=mk('giandi',{body:c=>c,lap:()=>'#2b3440'}),mc=mat('#b8322c',{side:THREE.DoubleSide}),mc2=mat('#a02c27'),hat=mat('#8c2f2a'),hb=mat('#7a2824'),pant=mat('#2b3440'),shoe=mat('#22262e');s.main.push([mc,0],[mc2,-.12]);
      add(s.low,new THREE.Mesh(lathe([[.45,.5],[.4,.85],[.36,1.2]],24)).geometry,mc,0,0,0,1,1,1);add(s.up,TOR(.29,.07),mc2,0,1.6,0,1,1,1,Math.PI/2);
      add(s.up,new THREE.SphereGeometry(.28,14,8,0,Math.PI*2,0,Math.PI/2),hat,0,1.9,0,1,1.08,1);add(s.up,TOR(.27,.055),hb,0,1.93,0,1,1,1,Math.PI/2);
      mitt(s.up,'#3a3230');for(const sx of [-.14,.14]){add(s.low,CYL,pant,sx,.32,0,.11,.62,.11);add(s.low,BX,shoe,sx,.04,.06,.18,.08,.28)}}}
  function wearApply(style,color){if(!WEAR.st.robe)wearBuild();const s=WEAR.st[style]||WEAR.st.robe,P2=meParts;WEAR.cur=s;for(const k in WEAR.st){const q=WEAR.st[k];q.up.visible=q===s;q.low.visible=q===s&&!WEAR.sit}
    P2.body.material.color.set(s.body(color));P2.coat.material.color.set(s.lap(color));const base=!!s.base;P2.coat.visible=base&&!WEAR.sit;P2.hat.visible=base;P2.pom.visible=base;P2.scarf.visible=false;
    for(const [m,k] of s.main){const c=new THREE.Color(color);if(k>0)c.lerp(new THREE.Color('#ffffff'),k);else if(k<0)c.multiplyScalar(1+k);m.color.copy(c)}armsDress(meArms,s,P2.body.material.color);armsSit(meArms,s,!!WEAR.sit)}
  function wearSit(on,k){WEAR.sit=on;const s=WEAR.cur;if(!s)return;s.up.position.y=k;s.low.visible=!on;if(!s.base)meParts.coat.visible=false}

  const P={x:0,z:104,a:Math.PI,dest:null,mode:'walk',ride:0,yaw:0,pitch:.2,dist:9,camT:new THREE.Vector3(),sitAt:null};
  me.position.set(P.x,groundY(P.x,P.z),P.z);

  // ---------- âm thanh: tiếng chuông tổng hợp ----------
  let ac=null;const bell=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const t0=ac.currentTime;for(const [m,a] of [[1,1],[2.76,.35],[5.4,.12]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=196*m;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.14*a,t0+.02);g.gain.exponentialRampToValueAtTime(.0003,t0+7/Math.sqrt(m));o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+7)}}catch(e){}};

  // ---------- chạm, kéo, chụm ----------
  // Nguyên tắc camera giống Rừng Yên, Vịnh Yên (world3d.js): camera sau lưng 14 m × zoom, cao 5,6 m × zoom × độ nâng; zoom 0,45–3 và độ nâng 0,35–2,6 lưu chung
  // 'yen_cam_zoom', 'yen_cam_lift'; vuốt một ngón khoá trục (ngang xoay ~200° mỗi bề ngang màn hình, có quán tính; dọc nâng hạ camera); hai ngón chụm để zoom
  // hoặc xoay để quay quanh nhân vật; con lăn chuột zoom tối đa ±18% mỗi nấc; chạm đúp: zoom 0,6 ↔ 1 và trả độ nâng về 1. Xoay chỉ đổi camera, không đổi hướng nhân vật.
  let camZoom=1,camLift=1;try{const z=Number(localStorage.getItem('yen_cam_zoom'));if(z>=.45&&z<=3)camZoom=z;const v=Number(localStorage.getItem('yen_cam_lift'));if(v>=.35&&v<=2.6)camLift=Math.max(.8,v)}catch(e){}let camZoomS=camZoom;const LIFT_FREE=['aurora','wheel','gondola'];/* chỉ các chế độ ngồi ngắm này mới kéo dọc ngước nhìn trời được */
  const setZoom=z=>{camZoom=Math.max(.45,Math.min(3,z));try{localStorage.setItem('yen_cam_zoom',String(camZoom))}catch(e){}};
  const setCamLift=v=>{camLift=Math.max(LIFT_FREE.includes(P.mode)?.35:.8,Math.min(2.6,v));try{localStorage.setItem('yen_cam_lift',String(camLift))}catch(e){}};
  const ray=new THREE.Raycaster(),pts=new Map();ray.layers.enableAll();let drag=null,g2=null,pinch0=0,ang0=0,swipeAxis=null,swipeAcc=[0,0],swipeV=0,swipeT=0,inV=0,lastTap=null,dtIn=false;
  const two=()=>{const [a,b]=[...pts.values()];return [Math.max(10,Math.hypot(a.x-b.x,a.y-b.y)),Math.atan2(b.y-a.y,b.x-a.x)]};
  cv.addEventListener('pointerdown',e=>{inV=0;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId)}catch(_){}swipeAxis=null;swipeAcc=[0,0];
    if(pts.size===1)drag={mv:0,x:e.clientX,y:e.clientY};else{if(drag)drag.mv=99;if(pts.size===2){[pinch0,ang0]=two();g2={mode:null,s:0,a:0}}}});
  cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(pts.size===2&&g2){const [d,a]=two(),f=Math.max(.8,Math.min(1.25,pinch0/d));let da=a-ang0;da=Math.atan2(Math.sin(da),Math.cos(da));pinch0=d;ang0=a;
      if(!g2.mode){g2.s+=Math.log(f);g2.a+=da;if(Math.abs(g2.a)>.14)g2.mode='rot';else if(Math.abs(g2.s)>.08)g2.mode='zoom';else return}
      if(g2.mode==='rot')P.yaw-=da;else setZoom(camZoom*f);return}
    if(!drag||pts.size!==1)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>12)drag.mv=99;
    if(!swipeAxis){swipeAcc[0]+=dx;swipeAcc[1]+=dy;const ax=Math.abs(swipeAcc[0]),ay=Math.abs(swipeAcc[1]);if(Math.max(ax,ay)<8)return;swipeAxis=ax>=ay*.8?'x':'y';dx=swipeAcc[0];dy=swipeAcc[1]}
    if(swipeAxis==='x'){const k=dx/Math.max(320,innerWidth)*3.5,n0=performance.now();swipeV=-k/Math.max(8,n0-swipeT)*1000;swipeT=n0;P.yaw-=k}else setCamLift(camLift+dy/Math.max(320,innerHeight)*2.4)});
  const inertia=()=>{let tl=performance.now();const f=()=>{const n=performance.now(),dt=Math.min(.05,(n-tl)/1000);tl=n;P.yaw+=inV*dt;inV*=Math.exp(-dt*3.2);if(Math.abs(inV)>.03&&!pts.size&&run)requestAnimationFrame(f)};requestAnimationFrame(f)};
  cv.addEventListener('pointerup',e=>{const one=pts.size===1;if(!pts.delete(e.pointerId))return;if(one&&swipeAxis==='x'&&performance.now()-swipeT<90&&Math.abs(swipeV)>.3){inV=swipeV;inertia()}
    if(pts.size===2){[pinch0,ang0]=two();g2={mode:null,s:0,a:0}}else g2=null;swipeAxis=null;swipeAcc=[0,0];if(pts.size)return;const d=drag;drag=null;if(!d||d.mv>8)return;
    const nt=performance.now();if(lastTap&&nt-lastTap.t<330&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<28){lastTap=null;setZoom(camZoom>.85?.6:1);setCamLift(1);return}lastTap={t:nt,x:e.clientX,y:e.clientY};tap(e.clientX,e.clientY)});
  cv.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);if(!pts.size){drag=null;g2=null}});
  cv.addEventListener('wheel',e=>{e.preventDefault();const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);setZoom(camZoom*Math.exp(Math.max(-.18,Math.min(.18,dy*(e.ctrlKey?.006:.0012)))))},{passive:false});
  const keys=new Set();const onKey=e=>{if(e.target&&e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]'))return;/* 06/12: gõ chữ trong Túi An Yên (lời nhắn tặng quà) không làm nhân vật đi */const k={w:'f',arrowup:'f',s:'b',arrowdown:'b',a:'l',arrowleft:'l',d:'r',arrowright:'r'}[e.key.toLowerCase()];if(e.key==='Escape'&&e.type==='keydown'){if(!mapEl.hidden)mapEl.hidden=true;else if(P.mode!=='walk'&&P.mode!=='bridge')stand();return}if(!k)return;e.preventDefault();if(e.type==='keydown'){keys.add(k);P.dest=null}else keys.delete(k)};
  document.addEventListener('keydown',onKey);document.addEventListener('keyup',onKey);
  function tap(cx,cy){if(P.mode!=='bridge'){tap0(cx,cy);return}/* 29/11: đang đứng trên cầu */
    const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1),cam);const bh=ray.intersectObjects(PROX.filter(m=>m.userData.st==='bridge'),false)[0];
    if(bh){P.pend=null;P.bqT=bridgeQ(bh.point);return}/* chạm chỗ khác trên cầu: đi tới đó luôn */
    const B=BRG,q0=P.bq;P.mode='walk';P.dest=null;tap0(cx,cy);if(P.mode!=='walk')return;const d=P.dest;if(!d){P.mode='bridge';return}
    P.pend={dest:d,autoAct:P.autoAct,arrive:P.arrive};P.dest=null;P.autoAct=null;P.arrive=null;P.mode='bridge';P.bq=q0;const e0=[B.ax-B.dx*.9,B.az-B.dz*.9],e1=[B.ax+B.dx*(B.len+1.2),B.az+B.dz*(B.len+1.2)];P.bqT=Math.hypot(d.x-e0[0],d.z-e0[1])<Math.hypot(d.x-e1[0],d.z-e1[1])?-.9:B.len+1.2}/* chạm bờ, đảo hay vật khác: đi về đầu cầu gần chỗ đó, xuống cầu rồi đi tiếp tới nơi */
  function tap0(cx,cy){if(P.mode==='build'){buildTap(cx,cy);return}if(P.mode==='santa'){if(SR.wait&&!SR.gift){{const r0=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((cx-r0.left)/r0.width*2-1,-(cy-r0.top)/r0.height*2+1),cam);const bh=ray.intersectObjects(bagHits,false)[0];if(bh){santaDrop(bh.object.userData.bag);return}}const c=SR.stops[SR.leg-1],r=cv.getBoundingClientRect(),p=new THREE.Vector3(c.x,c.y,c.z).project(cam),sx=r.left+(p.x+1)/2*r.width,sy=r.top+(1-p.y)/2*r.height;if(Math.hypot(sx-cx,sy-cy)<110)santaDrop((Math.random()*WISHES.length)|0)}return}if(stSignTap(cx,cy))return;if(P.mode!=='walk'&&P.mode!=='sled'&&P.mode!=='skate'&&P.mode!=='kota')return;const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1),cam);
    if(P.mode==='sled'){const h=ray.intersectObjects([groundMesh],false)[0];if(h&&lakeE(h.point.x,h.point.z)>=1&&Math.hypot(h.point.x-LAKE.x,h.point.z-LAKE.z)<90)sledLand(h.point.x,h.point.z);else caption('Bấm vào bờ hồ để ghé bờ nhé.',2500);return}
    if(P.mode==='kota'){kotaTap();return}
    if(P.mode==='skate'){if(SK.lace)return;const h=ray.intersectObjects([groundMesh],false)[0];if(h&&Math.hypot(h.point.x-RINK.x,h.point.z-RINK.z)<RINK.rx-.9){P.dest={x:h.point.x,z:h.point.z};P.camAim=null/* 28/11: không xoay camera ra sau lưng khi bắt đầu đi */}else caption('Chạm vào mặt băng để lướt. Muốn ra thì bấm Rời sân băng.',3000);return}
    P.autoAct=null;P.arrive=null;{const lf=LEAFHIT.length?ray.intersectObjects(LEAFHIT,false)[0]:null;pinesLeaf=lf&&lf.object.userData.leaf!=null?lf.object.userData.leaf:null;ocPick=lf&&lf.object.userData.oc!=null?lf.object.userData.oc:null}/* chạm đúng chiếc lá PINES nào thì mở lá đó */
    if(boothView&&(!baEl.hidden||boothView.keep)&&BOOTHPROX[boothView.th]){const bh=ray.intersectObject(BOOTHPROX[boothView.th],false)[0];if(bh||pinesLeaf!=null&&boothView.th==='pines'||ocPick!=null&&boothView.th==='ocdao'){boothTap(bh&&bh.point,pinesLeaf);pinesLeaf=null;ocPick=null;return}}if(boothView&&baBusy&&!baEl.hidden){caption('🎪 Bạn đang làm dở ở gian này. Làm xong, hoặc bấm ✕ trên bảng để dừng, rồi mới đi tiếp nhé.',3200);return}/* đang ở gian: chạm quầy thay cho bấm nút trên bảng */
    {const camD=cam.position.distanceTo(me.position)-1,oL=ray.intersectObjects([...PROX,santaG,huskyG,...sleds.map(q=>q.g),...DEERHIT],true).filter(h=>h.distance>camD),o=oL.find(h=>h.object.userData.smm)||oL[0]/* 29/11: người tuyết mẫu nằm trong vùng chạm lớn của vòng quay: chạm trúng người tuyết thì ưu tiên người tuyết *//* 29/11: bỏ qua vật nằm giữa camera và nhân vật (như vùng chạm vô hình của ga cáp treo trên đỉnh khi camera lùi sau ga), để chạm trúng cái mình nhìn thấy phía trước */,gh=ray.intersectObjects([ice,groundMesh],false)[0];if(o&&(!gh||o.distance<gh.distance+.5)){let q=o.object;if(q.userData.deer!=null){const di=q.userData.deer,d=DEERS[di];if(!FEED.hold){caption(FEED.fly||FEED.deer?'🦌 Chú tuần lộc đang ăn. Ăn xong thì chạm thùng rêu để lấy thêm nhé.':'🦌 Chạm thùng rêu gỗ cạnh cửa chuồng để lấy một nắm rêu trước nhé.',3500);return}if(atBin()){feedGive(di);return}FEED.tgt=di;P.autoAct='deerfeed';P.dest={x:MOSSBIN.st.x,z:MOSSBIN.st.z};P.camAim=null;return}/* chạm tuần lộc: đứng tại thùng rêu ném rêu; đã đi xa thì quay về thùng rồi ném */
    while(q&&!q.userData.st&&q!==santaG&&q!==huskyG&&q.userData.sl==null)q=q.parent;if(q&&q.userData.sl!=null){const so=sleds[q.userData.sl];if(so.rider){caption('🛷 Xe này đang có người lái, bấm chiếc xe trống nhé.',3000);return}if(so.st!=='park'){caption('🛷 Xe đang chạy về bến, đợi xe đỗ rồi bấm nhé.',3000);return}sledPick=so;const g=so.g,sx=g.position.x+Math.cos(g.rotation.y)*(so.len*.55+.6),sz=g.position.z-Math.sin(g.rotation.y)*(so.len*.55+.6);P.autoAct='sledpick';if(Math.hypot(sx-P.x,sz-P.z)<1){P.autoAct=null;sledBoard(so);return}P.dest={x:sx,z:sz};P.camAim=null;return}/* bấm vào xe trượt trống: tới cạnh xe rồi lên xe luôn */if(q&&q.userData.st==='wheel_body'){const wb=PROX.find(m=>m.userData.st==='wheel');if(wb&&ray.intersectObject(wb,false)[0])q=wb;else{caption('🎡 Chạm vào bục gỗ dưới đu quay để lên chơi nhé.',3000);return}}if(q&&q.userData.st==='wtree_body'){const wb=PROX.find(m=>m.userData.st==='wtree');if(wb&&ray.intersectObject(wb,false)[0])q=wb;else{caption('🌟 Chạm vào đế Cây thông ước nguyện để đi tới cây nhé.',3000);return}}/* chạm trúng đế (kể cả phần đế khuất sau thân cây) thì vẫn tính là chạm đế */const id=q===santaG?'gift':q===huskyG?'husky':q&&q.userData.st;if(id==='isle')isleSet(q.userData.seat);if(id==='aurora')igSet(q.userData.ig);if(id==='bridge')bridgeSet(o.point);if(id==='isteps'){if(Math.hypot(o.point.x-IPL.x,o.point.z-IPL.z)<IPL.R[0]-.1){P.dest={x:o.point.x,z:o.point.z};P.camAim=null;return}istepSet(o.point)}/* chạm mặt bệ: đi lên bệ tới chỗ đó */const st=id&&STATIONS.find(s=>s.id===id);if(st&&!(id==='husky'&&Math.hypot(huskyG.position.x-st.x,huskyG.position.z-st.z)>8)&&!(id==='gift'&&SR.on)){const sd=Math.hypot(st.x-P.x,st.z-P.z);if(ONE_TAP.includes(id)){P.autoAct=id;if(sd<.6){near=st;P.autoAct=null;act();return}P.dest={x:st.x,z:st.z};P.camAim=null;return}/* xe, cầu, ụ đá: chạm là tới rồi lên xe, lên cầu, ngồi luôn */if(sd<ARRIVE_R){near=st;act();return}/* đã đứng trước cửa, trước gian: chạm lần nữa mới bắt đầu */P.arrive=id;P.dest={x:st.x,z:st.z};P.camAim=null/* 28/11: không xoay camera ra sau lưng khi bắt đầu đi */;return}}}
    const hit=ray.intersectObjects([ice,groundMesh],false)[0];if(!hit)return;let x=hit.point.x,z=hit.point.z;{const f=xyFront(ray,hit);if(f){x=f[0];z=f[1]}}
    /* 29/11 (người dùng dặn): chạm xuống đất cạnh công trình chỉ là đi tới chỗ đó, không tự tới trước cửa hay bắt đầu */if(P.mode==='walk'&&onSki(x,z,.5)){const q=STATIONS.find(o=>o.id==='ski'),qd=Math.hypot(q.x-P.x,q.z-P.z);if(qd<30){if(qd<ARRIVE_R){near=q;act();return}P.arrive='ski';P.dest={x:q.x,z:q.z};P.camAim=null;return}/* 29/11 (người dùng dặn): đang đứng trên đỉnh thì chạm mặt đường trượt cũng như chạm cổng: tới cổng, chạm lần nữa thì trượt */caption('⛷ Đường trượt chỉ dành cho người đang trượt. Lên đỉnh bằng cáp treo, rồi chạm cổng xuất phát cạnh Nhà Ấm để trượt xuống.',5500);return}else if(P.mode==='walk'&&Math.hypot(x-RINK.x,z-RINK.z)<RINK.rx+1.5){caption('⛸ Muốn trượt băng, bạn chạm vào cổng gỗ của sân để xỏ giày nhé.',4000);return}/* 29/11 (người dùng dặn): chạm mặt sân băng không tự vào trượt; chỉ chạm cổng gỗ mới xỏ giày rồi vào sân */
    if(Math.hypot(x,z)>220){caption('Phía xa là núi tuyết, mình dạo quanh làng thôi nhé');return}P.dest={x,z};if(Math.hypot(x-P.x,z-P.z)>.5)P.camAim=null/* 28/11: không xoay camera ra sau lưng khi bắt đầu đi */}
  // Va chạm khi đi: nhà, công trình (colliders), thân cây (lưới TG 8 m), xe trượt và đàn husky đang đứng hay chạy. Không đi xuyên, không đè lên nhau.
  const BM=.38,hitC=(x,z)=>{for(const c of colliders){if(c.length>3){const dx=x-c[0],dz=z-c[1];if(Math.hypot(dx,dz)>c[2]+BM)continue;const cs=c[3],sn=c[4],hw=c[5],hd=c[6],lx=cs*dx-sn*dz,lz=sn*dx+cs*dz;let qx=Math.max(-hw,Math.min(hw,lx)),qz=Math.max(-hd,Math.min(hd,lz)),ex=lx-qx,ez=lz-qz,e=Math.hypot(ex,ez);if(e>=BM)continue;/* hộp: trả về vòng tròn lớn tiếp xúc mặt tường để trượt dọc tường */if(e<1e-6){if(hw-Math.abs(lx)<hd-Math.abs(lz)){ex=Math.sign(lx)||1;ez=0;qx=hw*ex}else{ex=0;ez=Math.sign(lz)||1;qz=hd*ez}}else{ex/=e;ez/=e}const wx=cs*ex+sn*ez,wz=-sn*ex+cs*ez,px=c[0]+cs*qx+sn*qz,pz=c[1]-sn*qx+cs*qz;return [px-wx*20,pz-wz*20,20+BM]}if(Math.hypot(x-c[0],z-c[1])<c[2])return c}const gx=(x/8)|0,gz=(z/8)|0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=TG[(gx+i)+','+(gz+j)];if(a)for(const c of a)if(Math.hypot(x-c[0],z-c[1])<c[2])return c}
    for(const o of sleds)if(o!==mySled){const c=[o.g.position.x,o.g.position.z,o.len*.55];if(Math.hypot(x-c[0],z-c[1])<c[2])return c}
    if(P.mode!=='husky')for(const k of [0,3.8]){const c=[huskyG.position.x+Math.sin(huskyG.rotation.y)*k,huskyG.position.z+Math.cos(huskyG.rotation.y)*k,k?1.3:2.6];if(Math.hypot(x-c[0],z-c[1])<c[2])return c}/* 30/11: thêm vòng chạm cho đàn chó phía trước xe */
    if(P.mode!=='santa')for(const k of [0,4.6]){const c=[santaG.position.x+Math.sin(santaG.rotation.y)*k,santaG.position.z+Math.cos(santaG.rotation.y)*k,k?1.6:2.1];if(Math.hypot(x-c[0],z-c[1])<c[2])return c}return null};
  const blocked=(x,z)=>!!hitC(x,z);
  /* 05/12 (người dùng dặn): chạm một điểm thì tự tìm đường vòng qua nhà, công trình, gốc thông để tới nơi, không đâm vào vật rồi đứng kẹt hay trượt sang hướng lạ.
     A* trên lưới quanh người và điểm đến, chỉ xét vật đứng yên (colliders, TG), chừa rộng hơn lúc đi một chút để đi không cọ vách; xe trượt, đàn chó vẫn né như cũ lúc đi.
     Đường thẳng thông thì đi thẳng như trước, không tốn gì. Thử: __xyPath(x,z) trả về các điểm rẽ. */
  const PF_M=.14,pfIdx=()=>{const h=new Map();for(const c of colliders){const r=c[2]+BM+PF_M,i0=Math.floor((c[0]-r)/8),i1=Math.floor((c[0]+r)/8),j0=Math.floor((c[1]-r)/8),j1=Math.floor((c[1]+r)/8);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i*1e4+j;let a=h.get(k);if(!a)h.set(k,a=[]);a.push(c)}}return h};
  const pfFree=(h,x,z)=>{if(x*x+z*z>=228*228)return false;const a=h.get(Math.floor(x/8)*1e4+Math.floor(z/8));if(a)for(const c of a){const dx=x-c[0],dz=z-c[1];if(c.length>3){const lx=Math.abs(c[3]*dx-c[4]*dz)-c[5],lz=Math.abs(c[4]*dx+c[3]*dz)-c[6],ex=lx>0?lx:0,ez=lz>0?lz:0,m=BM+PF_M;if(ex*ex+ez*ez<m*m)return false}else{const r=c[2]+PF_M;if(dx*dx+dz*dz<r*r)return false}}
    const gx=(x/8)|0,gz=(z/8)|0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const b=TG[(gx+i)+','+(gz+j)];if(b)for(const c of b){const r=c[2]+PF_M;if((x-c[0])**2+(z-c[1])**2<r*r)return false}}return true};
  const pfLine=(h,a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.3));for(let i=1;i<=n;i++)if(!pfFree(h,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
  function xyRoute(sx,sz,tx,tz){const h=pfIdx(),tFree=pfFree(h,tx,tz);if(tFree&&pfLine(h,[sx,sz],[tx,tz]))return {wp:[],end:false};
    const D=Math.hypot(tx-sx,tz-sz),S=D>140?1:.6,M=22+D*.25,x0=Math.max(-230,Math.min(sx,tx)-M),z0=Math.max(-230,Math.min(sz,tz)-M),nx=Math.ceil((Math.min(230,Math.max(sx,tx)+M)-x0)/S)+1,nz=Math.ceil((Math.min(230,Math.max(sz,tz)+M)-z0)/S)+1,N=nx*nz;
    const st=new Uint8Array(N),free=k=>{if(!st[k])st[k]=pfFree(h,x0+(k%nx)*S,z0+((k/nx)|0)*S)?1:2;return st[k]===1},pos=k=>[x0+(k%nx)*S,z0+((k/nx)|0)*S];
    const near=(x,z,R)=>{const ci=Math.round((x-x0)/S),cj=Math.round((z-z0)/S);for(let r=0;r<=R;r++){let best=-1,bd=1e9;for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;const i=ci+di,j=cj+dj;if(i<0||j<0||i>=nx||j>=nz)continue;const k=j*nx+i;if(!free(k))continue;const p=pos(k),d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;best=k}}if(best>=0)return best}return -1};
    const s0=near(sx,sz,Math.ceil(4/S)),t0=near(tx,tz,Math.ceil(12/S));if(s0<0||t0<0)return null;
    const g=new Float32Array(N).fill(Infinity),par=new Int32Array(N).fill(-1),cl=new Uint8Array(N),hk=[],hf=[],tp=pos(t0);
    const push=(k,f)=>{let i=hk.length;hk.push(k);hf.push(f);while(i){const p=(i-1)>>1;if(hf[p]<=f)break;hk[i]=hk[p];hf[i]=hf[p];i=p}hk[i]=k;hf[i]=f};
    const pop=()=>{const top=hk[0],lk=hk.pop(),lf=hf.pop();if(hk.length){let i=0;for(;;){let c=i*2+1;if(c>=hk.length)break;if(c+1<hk.length&&hf[c+1]<hf[c])c++;if(hf[c]>=lf)break;hk[i]=hk[c];hf[i]=hf[c];i=c}hk[i]=lk;hf[i]=lf}return top};
    g[s0]=0;push(s0,0);let found=false,n=0;
    while(hk.length&&n++<160000){const k=pop();if(cl[k])continue;cl[k]=1;if(k===t0){found=true;break}const i=k%nx,j=(k/nx)|0;
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=nz)continue;const kk=b*nx+a;if(cl[kk]||!free(kk))continue;if(di&&dj&&(!free(j*nx+a)||!free(b*nx+i)))continue;
        const gg=g[k]+(di&&dj?1.4142:1)*S;if(gg<g[kk]){g[kk]=gg;par[kk]=k;const q=pos(kk);push(kk,gg+Math.hypot(q[0]-tp[0],q[1]-tp[1])*1.02)}}}
    if(!found)return null;const raw=[];for(let k=t0;k!==-1;k=par[k])raw.push(pos(k));raw.reverse();
    /* kéo thẳng: nối tắt tới điểm xa nhất còn nhìn thông */
    const out=[];let a=[sx,sz],k=0;while(k<raw.length){let j=k;for(let m=Math.min(raw.length-1,k+90);m>k;m--)if(pfLine(h,a,raw[m])){j=m;break}out.push(raw[j]);a=raw[j];k=j+1}
    if(tFree&&pfLine(h,out[out.length-1],[tx,tz])){if(out.length>1&&pfLine(h,out[out.length-2],[tx,tz]))out.pop();return {wp:out,end:false}}return {wp:out,end:true}}
  window.__xyPath=(x,z)=>{const r=xyRoute(P.x,P.z,x,z);return r&&{wp:r.wp.map(q=>q.map(v=>+v.toFixed(1))),end:r.end}};window.__xyT={st:()=>STATIONS.filter(o=>Math.abs(o.z)<900).map(o=>[o.id,+o.x.toFixed(1),+o.z.toFixed(1)]),houses:()=>VHA.map(v=>[v.k,+v.x.toFixed(1),+v.z.toFixed(1),v.w,v.d,+v.ry.toFixed(2)]),free:(x,z)=>pfFree(pfIdx(),x,z),walk:(x,z)=>{P.dest={x,z}},st8:()=>({x:P.x,z:P.z,dest:P.dest,wp:P.wp&&P.wp.length,arrive:P.arrive})};/* kiểm thử tìm đường */
  /* 05/12 (người dùng dặn): chạm vào một ngôi nhà, cây, công trình không có lối vào riêng thì tia chạm xuyên qua tới mặt đất phía sau, nhân vật đi vòng ra sau nhà.
     Nay lấy vật đầu tiên tia chạm trúng: điểm chạm nằm trên vật cản thì lùi dọc tia về phía camera tới chỗ trống đầu tiên, tức là đứng trước mặt vật, phía mình đang nhìn. */
  function xyFront(ray,gh){const L=[],walk=o=>{if(o===me||o.userData.st||o.userData.deer!=null||o.userData.leaf!=null||o.userData.oc!=null)return;if(!o.visible&&!o.userData.gopAn)return;if((o.isMesh||o.isInstancedMesh)&&o!==groundMesh&&o!==ice&&o.material&&o.material.visible!==false&&!(o.material.transparent&&o.material.opacity<.2))L.push(o);for(const c of o.children)walk(c)};walk(sc);
    const hs=ray.intersectObjects(L,false),camD=cam.position.distanceTo(me.position)-1;let o=null;for(const q of hs){if(q.distance>gh.distance-.3)break;if(q.distance>camD&&q.point.y>groundY(q.point.x,q.point.z)+.25){o=q;break}}if(!o)return null;
    const h=pfIdx(),cx=cam.position.x,cz=cam.position.z;let x=o.point.x,z=o.point.z;if(pfFree(h,x,z))return [x,z];const dl=Math.hypot(cx-x,cz-z)||1,ux=(cx-x)/dl,uz=(cz-z)/dl;
    for(let s=.3;s<Math.min(dl,40);s+=.3){const px=x+ux*s,pz=z+uz*s;if(pfFree(h,px,pz)&&pfFree(h,px+ux*.4,pz+uz*.4))return [px+ux*.2,pz+uz*.2]}return null}

  let first=true;
  // ---------- hoạt động ----------
  let near=null;
  // ---------- đợt 3: đắp người tuyết, cây thông lời chúc và cây thông ước nguyện, trượt băng ----------
  const lam=c=>new THREE.MeshLambertMaterial({color:c}),gSph=new THREE.SphereGeometry(1,18,12),gCone=new THREE.ConeGeometry(1,1,10),gCyl=new THREE.CylinderGeometry(1,1,1,14);
  // Người tuyết tự đắp: tối đa 4 chỗ phía tây bãi tuyết, đắp chỗ thứ 5 thì thay người tuyết cũ nhất
  const SMK={picks:[],center:null,guard:0};let buildK=0,myMan=null;
  const BOBS=[[CAR.x,CAR.z,7.5],[WHEEL.x,WHEEL.z,5],[RH.x,RH.z,9.5]];/* vật lớn quanh bãi: tránh để chúng che camera lúc đắp */
  // 29/11 (người dùng dặn, theo ảnh mẫu): khu đắp người tuyết bày cố định quanh SMB, nhìn từ phía tây về Nhà Ông Già Noel.
  // Trái: người tuyết mẫu (to hơn mọi viên tuyết). Giữa: chỗ đắp của mình. Phải: kệ gỗ, tầng trên 3 nón, tầng dưới 3 khăn.
  // Trước kệ (29/11 xếp lại): đống 6 viên tuyết nhiều cỡ, quanh đống rải tròn cành cây, cà rốt, nút áo; vài vật trang trí nhỏ dưới đất. Chạm lần lượt: viên dưới, viên giữa, viên trên, nón, khăn, mũi, nút áo, hai tay.
  const SMMS=1.5/* tỉ lệ người tuyết mẫu */,BR=[.86,.75,.65,.56,.47,.38],SCOL=['#b8322c','#efe6d6','#25365f'],BCOL=['#1e1c1a','#a8692c','#c0392b'],NOSEL=[.22,.32,.46];
  const BSTEP=[['ball','viên tuyết dưới cùng'],['ball','viên tuyết ở giữa'],['ball','viên tuyết trên cùng'],['hat','nón'],['scarf','khăn'],['nose','mũi cà rốt'],['btn','nút áo'],['arms','hai tay cành cây']];
  const SMYAW=Math.atan2(SMF.dx,SMF.dz),bMesh=(q,geo,mat,x,y,z,sx,sy,sz,rx,ry,rz)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx||0,ry||0,rz||0);q.add(o);return o};
  const snM=lam('#f4f7fb'),coalM=lam('#1e1c1a'),woodM=lam('#8a5a36'),woodD=lam('#6e4632'),carM=lam('#e07a3a'),boxG=new THREE.BoxGeometry(1,1,1);
  // món đồ ở dạng gắn lên người tuyết; d: kích thước người tuyết (r1 thân giữa, r2 đầu, y1, y2)
  function mkHat(i,s){const q=new THREE.Group();
    if(i===0){bMesh(q,gCyl,coalM,0,.02*s,0,.36*s,.04*s,.36*s);bMesh(q,gCyl,coalM,0,.22*s,0,.23*s,.38*s,.23*s);bMesh(q,gCyl,lam('#b8322c'),0,.08*s,0,.235*s,.07*s,.235*s)}/* mũ chóp đen dải đỏ */
    else if(i===1){const r=lam('#b8322c');bMesh(q,gSph,r,0,.04*s,0,.31*s,.3*s,.31*s);bMesh(q,gCyl,snM,0,.03*s,0,.32*s,.09*s,.32*s);bMesh(q,gSph,snM,0,.36*s,0,.1*s,.1*s,.1*s)}/* mũ len đỏ quả bông trắng */
    else{const b=lam('#8a5a3a');bMesh(q,gSph,b,0,.04*s,0,.32*s,.28*s,.32*s);bMesh(q,gCyl,lam('#efe2cc'),0,.03*s,0,.33*s,.08*s,.33*s);for(const sx of [-1,1]){bMesh(q,gCyl,woodD,sx*.17*s,.4*s,0,.025*s,.3*s,.025*s,0,0,-sx*.45);bMesh(q,gCyl,woodD,sx*.25*s,.45*s,0,.02*s,.13*s,.02*s,0,0,-sx*1.2)}}/* mũ tuần lộc có gạc */
    return q}
  function mkScarf(i,nr){const q=new THREE.Group(),m=lam(SCOL[i]);bMesh(q,gCyl,m,0,0,0,nr*1.06,.16,nr*1.06);if(i!==1)bMesh(q,gCyl,lam('#f4efe6'),0,0,0,nr*1.07,.04,nr*1.07);const t=bMesh(q,boxG,m,nr*.45,-.3,nr*.9,.17,.55,.05,0,0,.12);if(i===2)bMesh(q,boxG,lam('#f4efe6'),nr*.45,-.38,nr*.93,.18,.05,.05,0,0,.12);return q}
  function mkNose(i){const q=new THREE.Group(),L=NOSEL[i];bMesh(q,gCone,carM,0,0,L/2,.055+L*.07,L/2,.055+L*.07,Math.PI/2,0,0);return q}
  function mkArms(i,r1){const q=new THREE.Group();for(const sx of [-1,1]){const a=new THREE.Group();a.position.set(sx*r1*.85,0,0);a.rotation.z=-sx*1.0;bMesh(a,gCyl,woodD,0,.45,0,.035,.45,.035);
      if(i>=1)bMesh(a,gCyl,woodD,sx*-.09,.62,0,.022,.14,.022,0,0,sx*.7);if(i===2){bMesh(a,gCyl,woodD,sx*.08,.5,0,.02,.12,.02,0,0,-sx*.8);for(const [x,y] of [[.14,.6],[.2,.55],[.16,.66]])bMesh(a,gSph,lam('#c0392b'),sx*x,y,0,.04,.04,.04)}q.add(a)}return q}
  // ----- dựng khu cố định -----
  function smPut(r,f,build,pc,hr){const [x,z]=LP(r,f),q=new THREE.Group();q.position.set(x,H(x,z),z);q.rotation.y=SMYAW;build(q);if(pc){const h=new THREE.Mesh(gSph,new THREE.MeshBasicMaterial({visible:false}));h.scale.setScalar(hr||.35);h.position.y=(hr||.35)*.7;q.add(h);q.traverse(o=>o.userData.pc=pc);SMK.picks.push(q)}sc.add(q);return q}
  function smKit(){SMK.src={};
    // người tuyết mẫu: to hơn viên tuyết lớn nhất; 29/11 (người dùng dặn): cao gấp rưỡi, đống tuyết để đắp giữ nguyên cỡ
    {const r0=1.12,r1=.82,r2=.6,y0=r0*.9,y1=y0+(r0+r1)*.82,y2=y1+(r1+r2)*.82;smPut(-2.75,1.7,q=>{bMesh(q,gSph,snM,0,y0,0,r0,r0,r0);bMesh(q,gSph,snM,0,y1,0,r1,r1,r1);bMesh(q,gSph,snM,0,y2,0,r2,r2,r2);
      for(const sx of [-1,1])bMesh(q,gSph,coalM,sx*.2,y2+.12,r2*.9,.055,.055,.055);for(let k=0;k<5;k++){const a=(k-2)*.32;bMesh(q,gSph,coalM,Math.sin(a)*.2,y2-.13-Math.cos(a)*.06+.06,r2*.93,.035,.035,.035)}
      const n=mkNose(1);n.position.set(0,y2,r2*.92);q.add(n);for(const t of [-.4,0,.4])bMesh(q,gCyl,coalM,0,y1+t*r1,Math.sqrt(1-t*t)*r1,.08,.03,.08,Math.PI/2,0,0);
      const sf=mkScarf(0,r2*.98);sf.position.y=y1+r1*.78;q.add(sf);const h=mkHat(0,r2/.45);h.position.y=y2+r2*.78;q.add(h);const a=mkArms(1,r1);a.position.y=y1+.1;a.scale.setScalar(1.25);q.add(a);q.scale.setScalar(SMMS)});
      const [x,z]=LP(-2.75,1.7);colliders.push([x,z,1.2*SMMS])}
    {const g=smPut(-4.85,.35,q=>{bMesh(q,boxG,lam('#b8322c'),0,.28,0,.56,.56,.56);bMesh(q,boxG,lam('#d6b04a'),0,.28,0,.58,.58,.1);bMesh(q,boxG,lam('#d6b04a'),0,.28,0,.1,.58,.58);bMesh(q,boxG,lam('#f2e7cf'),.62,.22,.25,.44,.44,.44,0,.4,0);bMesh(q,boxG,lam('#d6b04a'),.62,.22,.25,.46,.08,.46,0,.4,0)})}/* hộp quà cạnh người tuyết mẫu */
    // 29/11 (người dùng dặn, theo ảnh): đống 6 viên tuyết dời sang phía trước kệ khăn nón, xếp gọn; cành cây, cà rốt, nút áo rải thành vòng tròn trên tuyết quanh đống
    const SP=[1.2,-1.75]/* 29/11: lùi đống ra trước thêm để không che kệ */,PO=[[-.4,.42],[.5,.38],[.02,-.24],[.6,-.36],[-.55,-.3],[-.15,-.85]]/* viên lớn phía sau, viên nhỏ phía trước để không che nhau; 29/11: viên nhỏ nhất ra hẳn phía trước, trước đây nằm khuất sau đống */;
    BR.forEach((r,i)=>{SMK.src['ball:'+i]=smPut(SP[0]+PO[i][0],SP[1]+PO[i][1],q=>bMesh(q,gSph,snM,0,r*.9,0,r,r,r),'ball:'+i,r)});{const [x,z]=LP(SP[0],SP[1]+.1);colliders.push([x,z,1.1])}
    // kệ gỗ: tầng trên nón, tầng dưới khăn
    // 29/11 (người dùng báo trên điện thoại khăn nón bị đống tuyết che): kệ đứng cao trên bốn chân (KL), tầng khăn cũng cao hơn đỉnh đống tuyết nhìn từ camera
    {const W=2.3,KL=.75;smPut(2.8,1.1,q=>{for(const sx of [-1,1]){bMesh(q,boxG,woodM,sx*W/2,KL+.95,0,.1,1.9,.55);for(const sz of [-1,1])bMesh(q,boxG,woodD,sx*(W/2-.02),KL/2,sz*.22,.09,KL,.09)}bMesh(q,boxG,woodM,0,KL+.08,0,W,.1,.55);bMesh(q,boxG,woodM,0,KL+.95,0,W,.08,.55);bMesh(q,boxG,woodM,0,KL+1.85,0,W+.2,.08,.6);bMesh(q,boxG,woodD,0,KL+.95,-.26,W,1.85,.04);bMesh(q,boxG,snM,0,KL+1.93,0,W+.24,.1,.64)});
      const [x,z]=LP(2.8,1.1);colliders.push([x,z,1.25]);
      for(let i=0;i<3;i++){SMK.src['hat:'+i]=smPut(2.8+(i-1)*.72,1.1,q=>{const h=mkHat(i,1.05);h.position.y=KL+1.0;q.add(h)},'hat:'+i,.38);
        SMK.src['scarf:'+i]=smPut(2.8+(i-1)*.72,1.12,q=>{const m=lam(SCOL[i]);bMesh(q,boxG,m,0,KL+.3,0,.5,.34,.4);for(const k of [-.15,0,.15])bMesh(q,boxG,m,k,KL+.08,.18,.06,.14,.04);if(i!==1)bMesh(q,boxG,lam('#f4efe6'),0,KL+.3,0,.51,.06,.41)},'scarf:'+i,.36);
        for(const k of ['hat:'+i,'scarf:'+i])SMK.src[k].children.at(-1).position.y+=KL+(k[0]==='h'?1.05:.15)/* vùng chạm nằm đúng chỗ món đồ trên kệ */}}
    // vòng đồ quanh đống tuyết: 3 cành cây, 3 cà rốt, 3 nút áo, mỗi món nằm thẳng trên tuyết (không còn khay)
    const RA=k=>Math.PI*(.8+k*.174)/* từ phía trái vòng ra trước rồi sang phải; phía sau đống bị đống che nên để trống */,rp=k=>[SP[0]+Math.cos(RA(k))*1.42,SP[1]+Math.sin(RA(k))*1.25];
    for(let i=0;i<3;i++){{const [r,f]=rp(i);SMK.src['arms:'+i]=smPut(r,f,q=>{const a=new THREE.Group();bMesh(a,gCyl,woodD,0,0,0,.03,.26,.03);if(i>=1)bMesh(a,gCyl,woodD,.06,.12,0,.02,.09,.02,0,0,-.7);if(i===2)for(const [x,y] of [[.1,.2],[-.06,.18],[.1,.08]])bMesh(a,gSph,lam('#c0392b'),x,y,0,.035,.035,.035);a.rotation.set(-Math.PI/2+.08,0,.5-i*.45);a.position.y=.05;q.add(a)},'arms:'+i,.24)}
      {const [r,f]=rp(3+i);SMK.src['nose:'+i]=smPut(r,f,q=>{const w=new THREE.Group();w.rotation.y=Math.PI/2+.6-i*.5;w.position.y=.07;q.add(w);const n=mkNose(i);n.position.z=-NOSEL[i]/2;w.add(n);bMesh(w,gCone,lam('#4f8a3a'),0,0,-NOSEL[i]/2-.05,.05,.06,.05,-Math.PI/2,0,0)}/* cà rốt nằm trên tuyết, lá xanh ở đuôi */,'nose:'+i,.24)}
      {const [r,f]=rp(6+i);SMK.src['btn:'+i]=smPut(r,f,q=>{const m=lam(BCOL[i]);for(const [x,z] of [[-.08,-.08],[.08,-.05],[0,.09]])bMesh(q,gCyl,m,x,.02,z,.075,.025,.075)},'btn:'+i,.24)}}
    // vài vật trang trí nhỏ dưới đất: gốc cây phủ tuyết có đèn lồng, cụm đá, nhánh thông quả đỏ, hộp quà nhỏ, dấu chân
    {const stoneG=new THREE.DodecahedronGeometry(1,0),stM=new THREE.MeshLambertMaterial({color:'#8d939b',flatShading:true}),pineM=lam('#2f5d46'),berM=lam('#c0392b'),glowM=new THREE.MeshBasicMaterial({color:'#ffd58a'});
      const sprig=(q,x,z,ry)=>{const g=new THREE.Group();g.position.set(x,.04,z);g.rotation.y=ry;q.add(g);bMesh(g,gCyl,woodD,0,0,0,.018,.5,.018,Math.PI/2,0,0);for(const t of [-.18,-.06,.06,.18])for(const sx of [-1,1])bMesh(g,gCone,pineM,sx*.06,0,t,.04,.16,.025,Math.PI/2,0,sx*1.1);for(const [x2,z2] of [[.03,.22],[-.03,.25],[.01,.28]])bMesh(g,gSph,berM,x2,.03,z2,.035,.035,.035)};
      const stones=(q,L)=>{for(const [x,z,s,ry] of L){bMesh(q,stoneG,stM,x,s*.45,z,s,s*.7,s*.9,0,ry,0);bMesh(q,gSph,snM,x,s*.82,z,s*.8,s*.22,s*.7)}};
      smPut(-2.45,-1.55,q=>{bMesh(q,gCyl,woodD,0,.22,0,.34,.44,.34);bMesh(q,gCyl,lam('#c9a77a'),0,.445,0,.3,.01,.3);bMesh(q,gSph,snM,0,.45,0,.34,.08,.34);
        const l=new THREE.Group();l.position.set(.05,.5,0);q.add(l);bMesh(l,boxG,coalM,0,.02,0,.2,.04,.2);bMesh(l,boxG,glowM,0,.17,0,.15,.24,.15);for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]])bMesh(l,boxG,coalM,x*.085,.17,z*.085,.025,.28,.025);bMesh(l,gCone,coalM,0,.37,0,.15,.14,.15,0,Math.PI/4,0);bMesh(l,gSph,snM,0,.42,0,.08,.03,.08)}/* gốc cây phủ tuyết, đèn lồng nhỏ sáng ấm */);
      {const [x,z]=LP(-2.45,-1.55);colliders.push([x,z,.4])}
      smPut(-3.55,-.55,q=>{stones(q,[[0,0,.3,.3],[.42,.12,.2,1.2],[.18,-.32,.15,2]]);sprig(q,-.35,.2,.6)});
      smPut(3.75,-.05,q=>{stones(q,[[0,0,.22,.8],[-.3,.14,.14,2.1]]);sprig(q,.1,-.32,-.9)});
      smPut(.05,-2.2,q=>sprig(q,0,0,1.75));
      smPut(-.95,2.25,q=>{bMesh(q,boxG,lam('#25365f'),0,.17,0,.34,.34,.34,0,.5,0);bMesh(q,boxG,lam('#d6b04a'),0,.17,0,.36,.06,.36,0,.5,0);bMesh(q,gSph,lam('#d6b04a'),0,.36,0,.06,.04,.06)}/* hộp quà nhỏ cạnh người tuyết mẫu */);
      smPut(-.9,-2.4,q=>{const pM=lam('#dbe3ec');for(let k=0;k<5;k++){const sx=k%2?.11:-.11;bMesh(q,gCyl,pM,sx,.012,-k*.42,.08,.01,.12)}}/* dấu chân nhỏ in trên tuyết dẫn vào khu đắp */)}
    for(const k in SMK.src)if(/^(arms|nose|btn)/.test(k)){SMK.src[k].scale.setScalar(1.6)}}
  smKit();
  // ----- đắp -----
  function snowmanBuild(){if(SMK.center){const o=SMK.center,G=[[-4.9,3],[4.6,3.1],[0,3.6]][SMK.guard++%3],[x,z]=LP(G[0],G[1]);o.g.position.set(x,H(x,z),z);o.c[0]=x;o.c[1]=z;SMK.center=null}/* người tuyết lần trước dời ra đứng canh quanh bãi */
    const [x,z]=LP(0,.5),g=new THREE.Group();g.position.set(x,H(x,z),z);g.rotation.y=SMYAW;sc.add(g);const c=[x,z,.9];colliders.push(c);buildK++;
    for(const k in SMK.src)SMK.src[k].visible=true;
    const dx=SMF.dx,dz=SMF.dz,[mx,mz]=LP(-1.3,-.5);
    myMan={sp:{x,z,g,c},g,stack:[],fly:[],t:0,me:[mx,mz],yaw:SMYAW,dx,dz};bbarShow();return myMan}
  const bBack=box.querySelector('.sn-bback'),bOk=box.querySelector('.sn-bok');
  function bbarShow(){const m=myMan,on=!!m&&m.fin==null;bBack.hidden=!on||!m.stack.length;bOk.hidden=!on||m.stack.length<3}
  function bStepCap(){const m=myMan;if(!m)return;const n=m.stack.length;if(n>=BSTEP.length){caption('⛄ Đủ cả 8 bước rồi. Bấm Xong khi bạn ưng ý, hoặc Chọn lại để đổi.',6000);return}
    caption('⛄ Bước '+(n+1)+'/8: chạm chọn '+BSTEP[n][1]+(n===1||n===2?' (nhỏ hơn viên bên dưới)':'')+'.',8000)}
  function buildTap(cx,cy){const m=myMan;if(!m||m.fin!=null)return;const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1),cam);
    const hs=ray.intersectObjects(SMK.picks.filter(q=>q.visible),true),cur=m.stack.length<BSTEP.length?BSTEP[m.stack.length][0]:'',h=hs.find(o=>(o.object.userData.pc||'').split(':')[0]===cur)||hs[0];if(!h){bStepCap();return}buildPick(h.object.userData.pc)}/* 29/11: món đang cần chọn được ưu tiên, dù có vật khác nằm chắn phía trước */
  function bDims(m){const b=m.stack.filter(s=>s.cat==='ball').map(s=>BR[s.i]),r0=b[0],r1=b[1],r2=b[2];const y0=r0*.9,y1=r1?y0+(r0+r1)*.82:0,y2=r2?y1+(r1+r2)*.82:0;return {r0,r1,r2,y0,y1,y2}}
  function buildPick(k){const m=myMan;if(!m||!k||m.fin!=null)return;const [cat,si]=k.split(':'),i=+si,n=m.stack.length;
    if(n>=BSTEP.length){bStepCap();return}if(cat!==BSTEP[n][0]){caption('⛄ Giờ chọn '+BSTEP[n][1]+' nhé.',3000);return}
    if(cat==='ball'&&n>0){const below=m.stack[n-1];if(BR[i]>=BR[below.i]){caption('⛄ Viên này không nhỏ hơn viên bên dưới. Chọn viên nhỏ hơn nhé.',3500);return}}
    const src=SMK.src[k];let o;const d=(()=>{const t={cat,i};m.stack.push(t);const dd=bDims(m);m.stack.pop();return dd})();
    if(cat==='ball'){const r=BR[i],y=[d.y0,d.y1,d.y2][n];o=new THREE.Group();bMesh(o,gSph,snM,0,0,0,r,r,r);o.position.y=y;
      if(n===2){for(const sx of [-1,1])bMesh(o,gSph,coalM,sx*.33*r,.2*r,.9*r,.11*r,.11*r,.11*r);for(let j=0;j<5;j++){const a=(j-2)*.32;bMesh(o,gSph,coalM,Math.sin(a)*.34*r,-.26*r+(1-Math.cos(a))*.25*r,.93*r,.07*r,.07*r,.07*r)}}}/* viên trên cùng có sẵn mắt than và miệng cười */
    else if(cat==='hat'){o=mkHat(i,d.r2/.45);o.position.y=d.y2+d.r2*.8}
    else if(cat==='scarf'){o=mkScarf(i,d.r2*.98);o.position.y=d.y1+d.r1*.78}
    else if(cat==='nose'){o=mkNose(i);o.position.set(0,d.y2,d.r2*.92)}
    else if(cat==='btn'){o=new THREE.Group();const mt=lam(BCOL[i]);for(const t of [-.45,-.05,.35])bMesh(o,gCyl,mt,0,d.y1+t*d.r1,Math.sqrt(1-t*t)*d.r1+.01,.07,.03,.07,Math.PI/2,0,0)}
    else{o=mkArms(i,d.r1);o.position.y=d.y1+d.r1*.1}
    const to=o.position.clone(),from=m.g.worldToLocal(src.getWorldPosition(new THREE.Vector3()));m.g.add(o);o.position.copy(from);src.visible=false;
    m.stack.push({cat,i,o,src});m.fly.push({o,t:0,from,to});bbarShow();bStepCap()}
  function buildBack(){const m=myMan;if(!m||m.fin!=null||!m.stack.length)return;const s=m.stack.pop();m.g.remove(s.o);m.fly=m.fly.filter(f=>f.o!==s.o);s.src.visible=true;bbarShow();bStepCap()}
  function buildOk(){const m=myMan;if(!m||m.fin!=null||m.stack.length<3)return;for(const f of m.fly){f.o.position.copy(f.to)}m.fly=[];m.fin=0;bbarShow();caption('⛄ Người tuyết của bạn đã đứng vững trên tuyết rồi.',4000);
    if(window.__xuyenJournal)window.__xuyenJournal('Mình đã tự tay đắp một người tuyết, chọn từng viên tuyết, nón, khăn, mũi, nút áo và đôi tay.','⛄ Đắp người tuyết')}
  bBack.onclick=e=>{e.stopPropagation();buildBack()};bOk.onclick=e=>{e.stopPropagation();buildOk()};
  // rời bãi đắp (Xong hay Dừng đắp): giữ phần đã đắp, đồ trên kệ và quanh đống tuyết trở lại chỗ cũ
  function buildEnd(){const m=myMan;if(!m)return;for(const f of m.fly)f.o.position.copy(f.to);m.g.scale.set(1,1,1);if(m.stack.length){SMK.center=m.sp}else{sc.remove(m.g);const i=colliders.indexOf(m.sp.c);if(i>=0)colliders.splice(i,1)}
    for(const k in SMK.src)SMK.src[k].visible=true;myMan=null;bBack.hidden=bOk.hidden=true}
  function buildDoneOpen(){}
  function buildDone(){stand(true);caption('⛄ Người tuyết của bạn đứng canh bãi tuyết rồi. Nhìn thành quả nhỏ, thấy lòng vui.',6000)}
  const outfitNow=()=>{try{return Object.assign({hat:'#efe6d6',scarf:'#8c2f2a'},JSON.parse(localStorage.getItem('xuyen-outfit')||'{}'))}catch(e){return {hat:'#efe6d6',scarf:'#8c2f2a'}}};
  function buildTick(dt){const m=myMan;if(!m)return;m.t+=dt;if(m.t<.05)bStepCap();
    for(const f of m.fly){f.t=Math.min(1,f.t+dt/.7);const e=1-Math.pow(1-f.t,3),arc=Math.sin(Math.PI*f.t)*.9;f.o.position.lerpVectors(f.from,f.to,e);f.o.position.y+=arc}
    m.fly=m.fly.filter(f=>f.t<1);
    if(m.fin!=null){const f0=m.fin;m.fin+=dt;if(m.fin<1.1){const q=m.fin/1.1;m.g.scale.set(1,1+Math.sin(q*Math.PI*3)*.06*(1-q),1)}else m.g.scale.set(1,1,1);if(f0<=1.3&&m.fin>1.3)buildDone()}}
  // 29/11 (người dùng dặn): hai cây thông, hai hoạt động. Cây thông lời chúc ở quảng trường: gửi lời chúc cho người mình thương, mỗi lời chúc là một quả châu sáng trên tán.
  // Cây thông ước nguyện giữa hội chợ: ghi mơ ước của mình cho đêm Giáng sinh, mỗi mơ ước là một thẻ giấy kem treo trên cây. Cả hai lưu trên máy và ghi vào Nhật ký.
  const TG_KEY='xuyen-tree-greets',TW_KEY='xuyen-tree-wishes',TGC={'Bình an':'#cfe4ff','Ấm áp':'#ffb36b','Niềm vui':'#ffe07a','Ngủ ngon':'#c7b8ff','Vững vàng':'#9fe0b8'},TWC={'Bình an':'#cfe4ff','Khỏe mạnh':'#9fe0b8','Nhẹ lòng':'#ffe07a','Ngủ ngon':'#c7b8ff','Thương mình hơn':'#ffb3c1'},orn=[];
  const readL=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(e){return []}},saveL=(k,l)=>{try{localStorage.setItem(k,JSON.stringify(l.slice(-60)))}catch(e){}};
  try{if(!localStorage.getItem('xuyen-tree-split')){const all=readL(TW_KEY),g=all.filter(w=>w&&['Ấm áp','Niềm vui','Vững vàng'].includes(w.w));if(g.length){saveL(TG_KEY,readL(TG_KEY).concat(g));saveL(TW_KEY,all.filter(w=>!g.includes(w)))}localStorage.setItem('xuyen-tree-split','1')}}catch(e){}/* lời chúc cũ (trước khi tách hai cây) về lại cây thông lời chúc */
  const treeRad=t=>7.6*Math.pow(1-t,.92)+.25;
  function hangGreet(w,i){const t=.1+((i*37)%55)/100,a=Math.PI/2+(((i*53)%100)/100-.5)*2.4,r=treeRad(t)*.84+.1,y=H(TREE.x,TREE.z)+1.6+t*26-1.1,x=TREE.x+Math.cos(a)*r,z=TREE.z+Math.sin(a)*r;
    const g=new THREE.Group();g.position.set(x,y,z);const b=new THREE.Mesh(gSph,new THREE.MeshBasicMaterial({color:TGC[w.w]||'#ffe07a'}));b.scale.setScalar(.38);const cap=new THREE.Mesh(gCyl,lam('#c8a96a'));cap.scale.set(.09,.1,.09);cap.position.y=.32;g.add(b,cap);sc.add(g);orn.push(g);return g}
  // thẻ ước nguyện: giấy kem viền vàng, bông tuyết vàng ở giữa, nơ vàng, treo bằng sợi dây trên vòng xoắn của Cây thông ước nguyện
  const tagTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=176;const g=c.getContext('2d');g.fillStyle='#fff4dc';g.beginPath();g.moveTo(30,4);g.lineTo(98,4);g.lineTo(124,30);g.lineTo(124,172);g.lineTo(4,172);g.lineTo(4,30);g.closePath();g.fill();
    g.strokeStyle='#c9a25a';g.lineWidth=4;g.beginPath();g.moveTo(32,12);g.lineTo(96,12);g.lineTo(116,32);g.lineTo(116,164);g.lineTo(12,164);g.lineTo(12,32);g.closePath();g.stroke();g.fillStyle='#c9a25a';g.beginPath();g.arc(64,26,6,0,7);g.fill();
    const cx=64,cy=100,R=34;g.lineCap='round';g.lineWidth=5;for(let k=0;k<3;k++){const a=k*Math.PI/3;g.beginPath();g.moveTo(cx-Math.cos(a)*R,cy-Math.sin(a)*R);g.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.stroke()}
    g.lineWidth=3.5;for(let k=0;k<6;k++){const a=k*Math.PI/3,bx=cx+Math.cos(a)*R*.62,by=cy+Math.sin(a)*R*.62;for(const d of [-.65,.65]){g.beginPath();g.moveTo(bx,by);g.lineTo(bx+Math.cos(a+d)*R*.32,by+Math.sin(a+d)*R*.32);g.stroke()}}
    const t=new THREE.CanvasTexture(c);if('colorSpace' in t)t.colorSpace=THREE.SRGBColorSpace;return t})();
  const gTag=new THREE.PlaneGeometry(.46,.63),tagM=new THREE.MeshBasicMaterial({map:tagTex,side:THREE.DoubleSide}),gBowL=new THREE.BoxGeometry(.13,.08,.03),gStr=new THREE.CylinderGeometry(.006,.006,1,4),strM=new THREE.MeshBasicMaterial({color:'#c9a25a'});
  function hangTag(seed,col,qf){const X=SNOWMAN.x,Z=SNOWMAN.z,base=H(X,Z)+WT.base,TURNS=13,U0=.25,U1=WT.h-.75,q=qf?qf[0]:FA+(((seed*53)%100)/100-.5)*4.2,f=qf?qf[1]:.12+((seed*37)%64)/100,frac=(((q-FA)/(Math.PI*2))%1+1)%1,k=Math.max(0,Math.min(TURNS-1,Math.round(f*TURNS-frac))),t=(k+frac)/TURNS,u=U0+t*(U1-U0),r=WT.sr(u)+.03;
    const g=new THREE.Group();g.position.set(X+Math.cos(q)*r,base+u,Z+Math.sin(q)*r);g.rotation.y=Math.atan2(Math.cos(q),Math.sin(q));g.scale.setScalar(1.35);
    const st=new THREE.Mesh(gStr,strM);st.scale.y=.16;st.position.y=-.08;const c=new THREE.Mesh(gTag,tagM);c.position.set(0,-.48,.01);const bm=new THREE.MeshBasicMaterial({color:col||'#d9b56a'});
    for(const d of [-1,1]){const b=new THREE.Mesh(gBowL,bm);b.position.set(d*.065,-.17,.02);b.rotation.z=d*.5;g.add(b)}const kn=new THREE.Mesh(gBowL,bm);kn.scale.set(.4,.9,1.2);kn.position.set(0,-.17,.025);g.add(st,c,kn);sc.add(g);orn.push(g);return g}
  function hangWish(w,i){return hangTag(i+11,TWC[w.w])}
  for(let i=0;i<(LOW?14:20);i++){const n=LOW?14:20,f=.08+.7*((i*7)%n)/(n-1),q=FA+i*2.39996+(i%3)*.3;hangTag(0,'#d9b56a',[q,f])}/* thẻ ước nguyện trang trí sẵn: rải đều quanh cây từ thấp lên cao (góc vàng) */
  readL(TG_KEY).slice(-30).forEach((w,i)=>hangGreet(w,i));readL(TW_KEY).slice(-30).forEach((w,i)=>hangWish(w,i));
  const wishEl=document.createElement('div');wishEl.className='sn-wish';wishEl.hidden=true;box.appendChild(wishEl);wishEl.addEventListener('pointerdown',e=>e.stopPropagation());wishEl.addEventListener('keydown',e=>e.stopPropagation());
  let wishPick='Bình an',wishKind='wish',treeView=false,treeHold=0,boothView=null,boothWas=false,postB=null,walkFar=1;/* boothView: đang làm hoạt động ở gian hàng, camera lùi ra để gian nằm cao trên màn hình, bảng hoạt động ở dưới không che gian */const TREE_SPOT=[TREE.x-1.5,TREE.z+11],WT_SPOT=[SNOWMAN.x+FD[0]*5.9,SNOWMAN.z+FD[1]*5.9];
  const esc1=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const wishAuto=sel=>{if(window.yenAuto6)window.yenAuto6(wishEl,()=>{const L=[...wishEl.querySelectorAll('.wr '+sel)];if(L.length)L[Math.floor(Math.random()*L.length)].click()})};/* 29/11: 6 giây chưa chọn (và chưa viết gì) thì tự chọn một lời, bảng ẩn đi */
  function wishOpen(kind){wishKind=kind==='greet'?'greet':'wish';wishPick='Bình an';const C=wishKind==='greet'?TGC:TWC;wishEl.classList.remove('tv');
    /* 29/11 (người dùng dặn): chọn lời chúc không có đồ vật để chạm nên hiện bảng; chạm một lời là treo luôn, bảng ẩn đi. Muốn viết thêm thì viết trước rồi chạm lời */
    wishEl.innerHTML=(wishKind==='greet'?'<b>🎄 Bạn muốn gửi lời chúc gì tới người mình thương?</b>':'<b>🌟 Đêm Giáng sinh này, bạn mơ ước điều gì cho mình?</b>')
      +(wishKind==='greet'?'<input data-to maxlength="30" placeholder="Gửi tới ai? Ví dụ: Mẹ, Bố, bạn thân"><input data-tx maxlength="80" placeholder="Vài chữ gửi kèm (không bắt buộc)">':'<input data-tx maxlength="80" placeholder="Viết mơ ước của bạn (không bắt buộc)">')
      +'<p class="wq">'+(wishKind==='greet'?'Chạm một lời chúc để treo lên cây':'Chạm một điều ước để treo thẻ')+'</p><div class="wr">'+Object.keys(C).map(k=>'<button type="button" data-w="'+esc1(k)+'">'+k+'</button>').join('')+'</div>'
      +'<div class="rw"><button type="button" data-x>Thôi</button></div>';wishEl.hidden=false;if(window.yenAuto6)window.yenAuto6(wishEl,null)}/* 29/11 (người dùng dặn): lời chúc ở cây thông trung tâm và ước nguyện ở cây thông ước nguyện không tự chọn, chờ người chơi chọn, viết cho xong */
  // màn ánh sáng cảm ơn sau khi treo lời chúc (~3 giây): một làn sáng ấm dịu chạy xoắn từ gốc lên ngọn, ngôi sao toả quầng rồi lặng dần; không chớp gắt
  function thankShow(){const X=TREE.x,Z=TREE.z,y0=H(X,Z)+1.6,N=LOW?90:150,g=new THREE.Group(),ms=[];
    for(let i=0;i<N;i++){const h=i/N,q=h*Math.PI*2*7+.6,r=treeRad(h*.96)*.9+.35,m=new THREE.Mesh(gSph,new THREE.MeshBasicMaterial({color:i%6?'#ffd98a':'#ffc8a8',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.position.set(X+Math.cos(q)*r,y0+h*24.6,Z+Math.sin(q)*r);m.scale.setScalar(.01);m.userData.h=h;g.add(m);ms.push(m)}
    const halo=new THREE.Mesh(gSph,new THREE.MeshBasicMaterial({color:'#ffe0a0',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));halo.position.set(X,y0+25.1,Z);g.add(halo);sc.add(g);
    const t0=performance.now(),D=3000,step=()=>{const k=(performance.now()-t0)/D,wave=k*1.45-.1,fade=k>.8?Math.max(0,(1-k)/.2):1;
      for(const m of ms){const a=Math.exp(-Math.pow((m.userData.h-wave)/.11,2))+(k>.55?.25*Math.min(1,(k-.55)/.15):0);m.material.opacity=Math.min(.9,a*.85)*fade;m.scale.setScalar(.22+.32*Math.min(1,a))}
      const hk=Math.max(0,Math.min(1,(k-.55)/.3));halo.material.opacity=.28*Math.sin(hk*Math.PI*.5)*fade;halo.scale.setScalar(.8+3.2*hk);
      if(k<1)requestAnimationFrame(step);else{sc.remove(g);ms.forEach(m=>m.material.dispose());halo.material.dispose()}};step()}
  // gửi về Làng Yên: lời chúc vào trang admin; ước nguyện vào danh sách điều ước của kho quà (chỉ khi đã đăng nhập bằng email). Không được thì vẫn giữ trên máy, không báo lỗi
  async function sendUp(kind,w){try{if(typeof window.anyenAuthClient!=='function')return;const c=await window.anyenAuthClient();if(!c)return;
    if(kind==='greet'){let nm='';try{nm=String((JSON.parse(localStorage.getItem('yenGuestProfile17')||'{}')||{}).name||'').slice(0,40)}catch(e){}await c.rpc('anyen_save_greeting',{p_pick:w.w,p_to:w.to||null,p_message:w.txt||null,p_name:nm||null})}
    else{await c.rpc('anyen_save_wish',{p_wish:w.w+(w.txt?': '+w.txt:''),p_topic:w.w});if(window.anyenGifts)window.anyenGifts.refresh()}}catch(e){}}
  function popIn(o){const s0=o.scale.x;o.scale.setScalar(.01);const t0=performance.now(),pop=()=>{const k=Math.min(1,(performance.now()-t0)/700);o.scale.setScalar(s0*(1+Math.sin(k*Math.PI)*.5)*k||.01);if(k<1)requestAnimationFrame(pop)};pop()}
  wishEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.lt)letPick=b.dataset.lt;if(b.dataset.lt||b.dataset.burn!=null){const txt=wishEl.querySelector('input').value.trim().slice(0,80);wishEl.hidden=true;letBurn(txt);return}if(b.dataset.w)wishPick=b.dataset.w;
    if(b.dataset.x!=null){wishEl.hidden=true;return}if(b.dataset.bdone!=null){buildDone();return}
    if(b.dataset.go!=null||b.dataset.w){const tx=wishEl.querySelector('[data-tx]'),txt=tx?tx.value.trim().slice(0,80):'';
      if(wishKind==='greet'){const toEl=wishEl.querySelector('[data-to]'),to=toEl?toEl.value.trim().slice(0,30):'',list=readL(TG_KEY),w={w:wishPick,to,txt,at:Date.now()};list.push(w);saveL(TG_KEY,list);
        popIn(hangGreet(w,list.length-1));wishEl.hidden=true;treeHold=performance.now()+4600;setTimeout(thankShow,650);sendUp('greet',w);
        if(window.__xuyenJournal)window.__xuyenJournal((to?'Gửi '+to+': ':'')+wishPick+(txt?' · '+txt:''),'🎄 Lời chúc trên cây thông');
        caption('🎄 Quả châu "'+wishPick+'"'+(to?' gửi '+to:'')+' đã sáng trên cây. Cảm ơn bạn đã gửi yêu thương. Mang Yên về đời thực: hôm nay, nhắn hoặc gọi '+(to||'người ấy')+' một câu thật lòng nhé.',8000)}
      else{const list=readL(TW_KEY),w={w:wishPick,txt,at:Date.now()};list.push(w);saveL(TW_KEY,list);
        popIn(hangWish(w,list.length-1));wishEl.hidden=true;treeHold=performance.now()+4000;sendUp('wish',w);
        if(window.__xuyenJournal)window.__xuyenJournal(wishPick+(txt?': '+txt:''),'🌟 Thẻ ước nguyện đêm Giáng sinh');
        caption('🌟 Thẻ ước nguyện "'+wishPick+'" đã treo lên Cây thông ước nguyện và được ghi vào Nhật ký. Hôm nay, làm một việc nhỏ cho mơ ước ấy nhé.',8000)}}});
  // Trượt băng: chạm mặt băng để lướt tới, có quán tính, không ra khỏi sân
  const SK={vx:0,vz:0,lace:0,gate:null};
  /* 29/11 (người dùng dặn): chỉ vào sân băng khi chạm cổng gỗ; trước khi vào thì xỏ giày trượt (giày trắng, lưỡi bạc dưới chân nhân vật) */
  const SKB=new THREE.Group();{const bm=new THREE.MeshLambertMaterial({color:'#f4efe6'}),lm=new THREE.MeshLambertMaterial({color:'#c9d3dc'});for(const sx of [-.13,.13]){const b=new THREE.Mesh(new THREE.BoxGeometry(.14,.18,.3),bm);b.position.set(sx,.11,.03);SKB.add(b);const l=new THREE.Mesh(new THREE.BoxGeometry(.03,.04,.38),lm);l.position.set(sx,.01,.03);SKB.add(l)}SKB.visible=false}
  const laceDone=()=>{const GA=SK.gate;SK.lace=0;laceEl.hidden=true;P.x=RINK.x+Math.cos(GA)*(RINK.rx-2);P.z=RINK.z+Math.sin(GA)*(RINK.rz-2);{const f=CUNG.freeSpot(P.x,P.z);P.x=f[0];P.z=f[1]}P.yaw=Math.atan2(Math.cos(GA),Math.sin(GA));P.a=P.yaw+Math.PI;me.rotation.y=P.a;SK.vx=SK.vz=0;first=true;caption('⛸ Giày đã buộc xong. Chạm vào mặt băng để lướt tới. Lướt dài, thở dài, để cơ thể tự cân bằng.',7000)};
  // Biểu diễn trên sân khấu: ngồi ghế băng thì sân khấu bật một đoạn Jingle Bells (dân gian, hết bản quyền) dài chừng 5 giây, lặp lại nhẹ nhàng; người hát nhún theo nhịp, đứng dậy là dừng
  let stageMusic=()=>{},stageList=[];const singer=new THREE.Group();{const m=c=>new THREE.MeshLambertMaterial({color:c}),{x,z,ry}=STG,y=H(x,z)+.93,b=new THREE.Mesh(new THREE.CylinderGeometry(.24,.36,1.0,10),m('#2f5b48'));b.position.y=.95;singer.add(b);const h=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),m('#f0d2b4'));h.position.y=1.66;singer.add(h);const hat=new THREE.Mesh(new THREE.ConeGeometry(.2,.42,10),m('#b8322c'));hat.position.y=1.98;singer.add(hat);const pom=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),m('#f4efe6'));pom.position.y=2.2;singer.add(pom);for(const sd of [-1,1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.6,6),m('#2f5b48'));a.position.set(sd*.32,1.15,.08);a.rotation.z=sd*.5;a.userData.arm=sd;singer.add(a)}singer.position.set(x+Math.sin(ry)*.4,y,z+Math.cos(ry)*.4);singer.rotation.y=ry;sc.add(singer);singer.traverse(o=>inMat(o.material))}
  const STG_KEY='xuyen-stage-song',stEl=document.createElement('div');stEl.className='sn-wish sn-ba sn-stage';stEl.hidden=true;box.appendChild(stEl);stEl.addEventListener('pointerdown',e=>e.stopPropagation());
  let stSong='st1',stOpen=false;try{stSong=localStorage.getItem(STG_KEY)||'st1'}catch(e){}
  /* 29/11 (người dùng dặn): chỗ nào phải chọn mà không có đồ vật để chạm thì hiện bảng cho chọn, chọn xong bảng ẩn đi. Ngồi ghế sân khấu: hiện bảng chọn bài ở phía dưới; chọn xong (hoặc 6 giây không chọn thì giữ bài đang hát) bảng ẩn, còn nút nhỏ 🎼 Đổi bài cạnh Đứng dậy */
  const songBtn=box.querySelector('.sn-song');let stT=0;
  // 29/11 (người dùng dặn): ngồi vòng ngựa gỗ thì tự phát bài nhạc thiếu nhi dân gian, có nút tắt/bật nhạc; tắt thì nhớ trong phiên.
  let carMusic=()=>{},carOn=false;const MUTE_KEY='xuyen_car_mute',muteBtn=box.querySelector('.sn-mute'),carMuted=()=>{try{return sessionStorage.getItem(MUTE_KEY)==='1'}catch(e){return false}},muteDraw=()=>{muteBtn.textContent=carMuted()?'🔇 Bật nhạc':'🔊 Tắt nhạc'};
  const carShow=on=>{if(on===carOn)return;carOn=on;muteBtn.hidden=!on;if(on)muteDraw();carMusic(on)};
  muteBtn.addEventListener('pointerdown',e=>e.stopPropagation());muteBtn.addEventListener('click',e=>{e.stopPropagation();const m=!carMuted();try{sessionStorage.setItem(MUTE_KEY,m?'1':'0')}catch(err){}muteDraw();if(carOn)carMusic(true)});
  const stDraw=()=>{clearTimeout(stT);if(window.yenAuto6)window.yenAuto6(stEl,null);const on=P.mode==='sit'&&P.sitAt&&P.sitAt.stage;if(!stOpen||!on){stEl.hidden=true;songBtn.hidden=true;return}
    stEl.innerHTML='<b>🎵 Chọn một bài cho sân khấu</b><div class="wr">'+stageList.map(([k,i,n])=>'<button type="button" data-sts="'+k+'"'+(k===stSong?' class="on"':'')+'>'+i+' '+n+'</button>').join('')+'</div>';stEl.hidden=false;songBtn.hidden=true;if(window.yenAuto6)window.yenAuto6(stEl,()=>{stOpen=false;stDraw()});else stT=setTimeout(()=>{stOpen=false;stDraw()},6000)};
  stEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.sts)return;const ch=b.dataset.sts!==stSong;stSong=b.dataset.sts;stOpen=false;try{localStorage.setItem(STG_KEY,stSong)}catch(err){}if(ch)stageMusic(true,stSong);stDraw();const cur=stageList.find(x=>x[0]===stSong);if(cur)caption('🎵 Sân khấu đang hát: '+cur[1]+' '+cur[2]+'. Thả lỏng vai, gõ nhẹ ngón tay theo nhịp.',5000)});
  songBtn.addEventListener('click',e=>{e.stopPropagation();stOpen=true;stDraw()});
  /* 05/12 (người dùng dặn): bỏ bảng chọn bài; năm bảng gỗ ghi tên bài cắm trước sân khấu, ngồi ghế rồi chạm bảng nào thì sân khấu hát bài đó. Bảng đang hát viền vàng */
  const stSigns=[],stSignDraw=()=>{for(const s of stSigns){const g=s.cv.getContext('2d'),on=s.k===stSong;g.fillStyle=on?'#f6e3a8':'#e6d6b8';g.fillRect(0,0,256,150);g.lineWidth=on?14:6;g.strokeStyle=on?'#d6a531':'#6a4a30';g.strokeRect(7,7,242,136);g.fillStyle='#3a2a1c';g.textAlign='center';g.textBaseline='middle';g.font='50px serif';g.fillText(s.i,128,40);g.font='700 30px system-ui,sans-serif';const ws=s.n.split(' '),L=[''];for(const w of ws){if((L[L.length-1]+' '+w).trim().length>13)L.push(w);else L[L.length-1]=(L[L.length-1]+' '+w).trim()}L.forEach((l,j)=>g.fillText(l,128,(L.length>2?80:L.length>1?90:104)+j*(L.length>2?24:30)));s.tx.needsUpdate=true}};
  const stSignMake=()=>{if(stSigns.length||!stageList.length)return;const sn=Math.sin(STG.ry),c=Math.cos(STG.ry),wood=new THREE.MeshLambertMaterial({color:'#6a4a30'});stageList.forEach(([k,i,n],j)=>{const o=(j-2)*1.42,up=[0,.2,.55,.2,0][j]||0,x=STG.x+sn*5.2+c*o,z=STG.z+c*5.2-sn*o,y=H(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=STG.ry;const post=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.75+up,8),wood);post.position.y=.37+up/2;g.add(post);const cv2=document.createElement('canvas');cv2.width=256;cv2.height=150;const tx=new THREE.CanvasTexture(cv2);tx.colorSpace=THREE.SRGBColorSpace;const bd=new THREE.Mesh(new THREE.BoxGeometry(1.28,.75,.06),[wood,wood,wood,wood,new THREE.MeshBasicMaterial({map:tx}),wood]);bd.position.y=1.0+up;bd.rotation.x=-.12;g.add(bd);const hit=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.5+up,.5),new THREE.MeshBasicMaterial({visible:false}));hit.position.y=.75+up/2;hit.userData.sts=k;g.add(hit);sc.add(g);stSigns.push({k,i,n,cv:cv2,tx,hit})});stSignDraw()};
  const stPick=k=>{const ch=k!==stSong;stSong=k;stOpen=false;try{localStorage.setItem(STG_KEY,stSong)}catch(err){}if(ch)stageMusic(true,stSong);stDraw();stSignDraw();const cur=stageList.find(x=>x[0]===stSong);if(cur)caption('🎵 Sân khấu đang hát: '+cur[1]+' '+cur[2]+'. Thả lỏng vai, gõ nhẹ ngón tay theo nhịp. Muốn đổi bài thì chạm bảng khác.',5000)};
  const stSignTap=(cx,cy)=>{if(!(P.mode==='sit'&&P.sitAt&&P.sitAt.stage)||!stSigns.length)return false;const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((cx-r.left)/r.width*2-1,-(cy-r.top)/r.height*2+1),cam);const h=ray.intersectObjects(stSigns.map(s=>s.hit),false)[0];if(h)stPick(h.object.userData.sts);return true};
  const stageShow=on=>{stOpen=false;if(on){stSignMake();stageMusic(true,stSong);stDraw()}else{stEl.hidden=true;songBtn.hidden=true;clearTimeout(stT);if(window.yenAuto6)window.yenAuto6(stEl,null);stageMusic(false)}};/* bảng chọn bài phía dưới màn hình khi ngồi ghế sân khấu, không đè lời dẫn ở trên */
  const singerTick=t=>{const on=P.mode==='sit'&&P.sitAt&&P.sitAt.stage;singer.position.y=H(STG.x,STG.z)+.93+(on?Math.abs(Math.sin(t*Math.PI/.6))*.08:0);singer.rotation.z=on?Math.sin(t*Math.PI/1.2)*.06:0;for(const o of singer.children)if(o.userData.arm)o.rotation.z=o.userData.arm*(on?.9+Math.sin(t*5+o.userData.arm)*.35:.5)};
  function skateTick(dt,t){if(SK.lace){if(performance.now()<SK.lace){me.position.set(P.x,groundY(P.x,P.z),P.z);tgt.set(P.x,me.position.y+1.5,P.z);return}laceDone()}let ax=0,az=0;if(keys.size){const f=(keys.has('f')?1:0)-(keys.has('b')?1:0),s2=(keys.has('r')?1:0)-(keys.has('l')?1:0),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);ax=-sy*f+cy*s2;az=-cy*f-sy*s2}
    else if(P.dest){const dx=P.dest.x-P.x,dz=P.dest.z-P.z,d=Math.hypot(dx,dz);if(d<.6)P.dest=null;else{ax=dx/d;az=dz/d}}
    const l=Math.hypot(ax,az);if(l){SK.vx+=ax/l*4.2*dt;SK.vz+=az/l*4.2*dt}{const q=CUNG.avoid(P.x,P.z);SK.vx+=q[0]*dt;SK.vz+=q[1]*dt}/* lướt tránh khách khác và người trượt làm cảnh */const v=Math.hypot(SK.vx,SK.vz),vm=3.8;if(v>vm){SK.vx*=vm/v;SK.vz*=vm/v}const fr=Math.exp(-dt*(l?.6:.9));SK.vx*=fr;SK.vz*=fr;
    let nx=P.x+SK.vx*dt,nz=P.z+SK.vz*dt;const dr=Math.hypot(nx-RINK.x,nz-RINK.z),R=RINK.rx-.9;if(dr>R){const ux=(nx-RINK.x)/dr,uz=(nz-RINK.z)/dr,vn=SK.vx*ux+SK.vz*uz;nx=RINK.x+ux*R;nz=RINK.z+uz*R;if(vn>0){SK.vx-=ux*vn*1.6;SK.vz-=uz*vn*1.6}}
    P.x=nx;P.z=nz;const sp=Math.hypot(SK.vx,SK.vz);if(sp>.2)P.a=Math.atan2(SK.vx,SK.vz);me.position.set(P.x,groundY(P.x,P.z)+.06,P.z);let da=P.a-me.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));me.rotation.y+=da*Math.min(1,dt*4);me.rotation.z=Math.sin(t*2.2)*.09*Math.min(1,sp/2);me.rotation.x=.12*Math.min(1,sp/2);
    if(P.camAim!=null){follow(P.camAim,dt,3);let d=P.camAim+Math.PI-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<.03||pts.size)P.camAim=null}tgt.set(P.x,me.position.y+1.5,P.z)}
  // Bấm vào đồ vật để bắt đầu: vùng chạm vô hình quanh cây thông, bãi tuyết, vòng quay, vòng ngựa gỗ, bếp lửa, tượng Phật
  // ---------- đợt 4: buông bỏ bên lửa, ly ấm, nằm ngắm sao, dâng hương, cho tuần lộc ăn ----------
  const FXS=[],steamM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.35,depthWrite:false}),sparkM=new THREE.MeshBasicMaterial({color:'#ffc06a',fog:false});
  const puff=(x,y,z,o)=>{const m=new THREE.Mesh(gSph,o.mat||steamM.clone());m.position.set(x,y,z);m.scale.setScalar(o.r||.08);sc.add(m);FXS.push({m,t:0,life:o.life||2.4,vx:o.vx||0,vy:o.vy||.35,vz:o.vz||0,g:o.g||1.6,fade:o.fade!==false})};
  const fxTick=dt=>{for(let i=FXS.length-1;i>=0;i--){const f=FXS[i];f.t+=dt;const k=f.t/f.life;f.m.position.x+=f.vx*dt;f.m.position.y+=f.vy*dt;f.m.position.z+=f.vz*dt;f.m.scale.multiplyScalar(1+dt*(f.g-1));if(f.fade&&f.m.material.transparent)f.m.material.opacity=Math.max(0,.35*(1-k));if(k>=1){sc.remove(f.m);if(f.m.material!==sparkM)f.m.material.dispose();FXS.splice(i,1)}}};
  // ly ấm cầm tay và hương trầm: chỉ hiện khi đang làm hoạt động
  const cup=new THREE.Group();{const c=new THREE.Mesh(gCyl,lam('#efe6d6'));c.scale.set(.09,.16,.09);cup.add(c);const d=new THREE.Mesh(gCyl,lam('#6b3f26'));d.scale.set(.075,.01,.075);d.position.y=.075;cup.add(d);const h=new THREE.Mesh(new THREE.TorusGeometry(.05,.015,6,10),c.material);h.position.set(.1,0,0);cup.add(h)}cup.visible=false;sc.add(cup);
  let fxClock=0;const FIRE=[FIREC.x,FIREC.z];
  // Buông bỏ bên đống lửa: viết điều muốn buông, mảnh giấy bay vào lửa, lửa bùng nhẹ, tàn lửa bay lên
  const LET=['Lo âu','Giận dữ','Mệt mỏi','Tiếc nuối','Sợ hãi'];let letPick=LET[0];
  function letOpen(){letPick=LET[0];wishEl.innerHTML='<b>🔥 Điều gì bạn muốn buông xuống tối nay?</b><input maxlength="80" placeholder="Viết ra điều đang đè nặng (chỉ bạn thấy, không bắt buộc)"><p class="wq">Chạm một điều để thả vào lửa</p><div class="wr">'+LET.map(k=>'<button type="button" data-lt="'+k+'">'+k+'</button>').join('')+'</div><div class="rw"><button type="button" data-x>Thôi</button></div>';wishEl.hidden=false;wishAuto('[data-lt]')}/* 29/11: chạm một điều là thả luôn, bảng ẩn đi */
  function letBurn(txt){const sx=P.x,sz=P.z,y0=H(sx,sz)+1.1,paper=new THREE.Mesh(new THREE.PlaneGeometry(.28,.2),new THREE.MeshLambertMaterial({color:'#f4ecd8',side:THREE.DoubleSide}));paper.position.set(sx,y0,sz);sc.add(paper);
    const fy=H(FIRE[0],FIRE[1]),t0=performance.now(),fl=new THREE.PointLight('#ffb050',0,16,1.6);fl.position.set(FIRE[0],fy+1.4,FIRE[1]);sc.add(fl);
    const step=()=>{const k=(performance.now()-t0)/1600;if(k<1){paper.position.set(sx+(FIRE[0]-sx)*k,y0+Math.sin(k*Math.PI)*1.2+(fy+.9-y0)*k,sz+(FIRE[1]-sz)*k);paper.rotation.set(k*6,k*4,k*3);requestAnimationFrame(step);return}
      if(paper.parent){sc.remove(paper);paper.geometry.dispose();paper.material.dispose();for(let i=0;i<26;i++)puff(FIRE[0]+(Math.random()-.5)*.6,fy+1,FIRE[1]+(Math.random()-.5)*.6,{mat:sparkM,r:.035,life:1.6+Math.random()*1.4,vy:1.2+Math.random()*1.4,vx:(Math.random()-.5)*.5,vz:(Math.random()-.5)*.5,g:.7,fade:false})}
      const q=k-1;fl.intensity=q<2.5?18*Math.sin(Math.min(1,q/2.5)*Math.PI):0;if(q<2.5)requestAnimationFrame(step);else{sc.remove(fl);fl.dispose()}};step();
    if(window.__xuyenJournal)window.__xuyenJournal('Mình đã thả "'+letPick+'"'+(txt?' ('+txt+')':'')+' vào lửa và để nó cháy thành tro.','🔥 Buông bỏ bên lửa');
    setTimeout(()=>caption('🔥 Nhìn nó cháy thành tro. Hít vào hơi ấm, thở ra thật dài. Bạn không cần mang nó theo nữa.',8000),1700)}
  // Cho tuần lộc ăn: nắm rêu địa y trên tay, đàn tuần lộc gần đó cúi xuống ăn (chỉ là gợi ý nhẹ), đếm số lần trên máy
  const deerFed={n:0,t:0};/* không đếm hiển thị; cho ăn quá 3 lần trong 10 phút thì tuần lộc báo đã no */
  const moss=new THREE.Mesh(gSph,lam('#b9c29a'));moss.scale.set(.22,.12,.22);moss.visible=false;sc.add(moss);
  // 29/11 (người dùng dặn): thùng rêu đặt sát cửa vào chuồng tuần lộc (bên nam cổng tây). Chạm thùng để lấy một nắm rêu, rồi chạm một chú tuần lộc:
  // nhân vật đứng nguyên chỗ thùng rêu, ném rêu qua cổng vào trong chuồng; chú được chọn đi tới chỗ rêu rơi, cúi xuống ăn rồi thong thả về chỗ cũ.
  const MOSSBIN=(()=>{const st=STATIONS.find(o=>o.id==='deer'),x=FARM.x-17-1.3,z=FARM.z-3.2,y=H(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=0;
    const wood=lam('#8a6446'),dk=lam('#5e4330');for(const [sx,sy,sz,px,py,pz] of [[1.2,.08,.85,0,.08,0],[1.2,.6,.06,0,.38,.4],[1.2,.6,.06,0,.38,-.4],[.06,.6,.85,.58,.38,0],[.06,.6,.85,-.58,.38,0]]){const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),wood);m.scale.set(sx,sy,sz);m.position.set(px,py,pz);g.add(m)}
    for(const sx of [-.58,.58])for(const sz of [-.4,.4]){const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),dk);m.scale.set(.09,.72,.09);m.position.set(sx,.36,sz);g.add(m)}
    const lich=lam('#b9c29a'),lich2=lam('#9fae86');for(let i=0;i<9;i++){const m=new THREE.Mesh(gSph,i%2?lich:lich2);m.scale.set(.26,.14,.24);m.position.set(-.38+(i%3)*.38,.66+(i%2)*.04,-.22+Math.floor(i/3)*.22);g.add(m)}
    {const m=new THREE.Mesh(gSph,lam('#f4f7fb'));m.scale.set(.5,.06,.35);m.position.set(.1,.75,.05);g.add(m)}
    sc.add(g);block(x,z,.85);st.x=FARM.x-17-2.7;st.z=FARM.z-1.9;return {x,z,g,st}})();/* người chơi đứng ngay cạnh thùng, trước cửa chuồng, mặt nhìn vào trong */
  const FEED={hold:false,on:false,n:0,fly:null,tgt:-1,deer:null,full:null};
  const atBin=()=>Math.hypot(MOSSBIN.x-P.x,MOSSBIN.z-P.z)<4.3||Math.hypot(MOSSBIN.st.x-P.x,MOSSBIN.st.z-P.z)<2.8;
  const feedEnd=msg=>{FEED.on=false;FEED.hold=false;if(!FEED.fly&&!FEED.deer)moss.visible=false;stopBtn.hidden=true;if(msg)caption(msg,6000)};
  const feedTake=()=>{const now=performance.now();if(now-deerFed.t>600000)deerFed.n=0;if(deerFed.n>=5){caption('🦌 Tuần lộc no rồi, chúng nằm xuống nhai lại thong thả. Để chúng nghỉ, lát nữa ghé lại nhé.',6000);return}
    if(FEED.fly||FEED.deer){caption('🦌 Đợi chú tuần lộc ăn xong nắm rêu này đã nhé. Ăn chậm mới ngon.',3000);return}
    FEED.on=true;FEED.hold=true;moss.visible=true;moss.scale.set(.22,.12,.22);stopBtn.hidden=false;stopBtn.textContent='⏹ Dừng cho ăn';P.a=Math.atan2(FARM.x-P.x,FARM.z-P.z);caption('🦌 Bạn bốc một nắm rêu địa y mềm. Giờ chạm vào chú tuần lộc bạn muốn cho ăn, bạn sẽ ném rêu từ đây.',5000)};
  const feedGive=i=>{const d=DEERS[i];if(!d||!d.g||!FEED.hold)return;if(FEED.fly||FEED.deer){caption('🦌 Một chú đang ăn, đợi chú ăn xong rồi ném tiếp nhé.',3000);return}
    const now=performance.now();deerFed.t=now;deerFed.n++;FEED.n++;FEED.hold=false;
    let lx,lz;if(d.lie){lx=d.x+Math.sin(d.ry)*1.35;lz=d.z+Math.cos(d.ry)*1.35}else{lx=FARM.x-17+3.2+(Math.random()-.5)*1.2;lz=FARM.z+(Math.random()-.5)*3}/* con nằm: ném tới trước mõm; con đứng: ném qua cổng, chú tự đi tới */
    P.a=Math.atan2(lx-P.x,lz-P.z);const b=new THREE.Vector3(lx,H(lx,lz)+.1,lz),dist=moss.position.distanceTo(b);
    FEED.fly={a:moss.position.clone(),b,t:-.32,dur:Math.min(1.6,.6+dist*.05),h:Math.min(3.2,1+dist*.09)};FEED.deer={i,ph:'wait',lx,lz,t:0,pf:0};
    FEED.full=deerFed.n>=5;
    caption(d.lie?'🦌 Bạn ném nhẹ nắm rêu tới trước mõm chú tuần lộc đang nằm.':'🦌 Bạn ném nắm rêu qua cổng. Chú tuần lộc vểnh tai, rồi thong thả đi tới.',4000)};
  const feedDone=()=>{const n=deerFed.n;if(FEED.full){FEED.full=null;feedEnd('🦌 Nắm rêu cuối cùng. Tuần lộc no rồi, thở ra một làn hơi ấm rồi nằm xuống nhai lại. Cảm ơn bạn đã chăm chúng. Mang Yên về đời thực: hôm nay ăn chậm một bữa, như tuần lộc vậy.');return}
    if(FEED.on)caption(['🦌 Chú tuần lộc nhai rêu chậm rãi, khẽ thở ra một làn hơi ấm. Chạm thùng rêu để lấy thêm nhé.','🦌 Chú này ăn xong còn gật gù như cảm ơn. Lấy thêm rêu cho bạn khác nhé.','🦌 Tuần lộc sống chậm theo mùa, không vội vàng. Còn đói một chút, lấy thêm rêu nhé.','🦌 Gần no rồi. Thêm một nắm nữa thôi.'][Math.min(3,n-1)],5000)};
  const deerTick=dt=>{const F=FEED.deer;if(!F)return;const d=DEERS[F.i],g=d.g;F.t+=dt;
    const walk=(tx,tz,sp)=>{const dx=tx-g.position.x,dz=tz-g.position.z,l=Math.hypot(dx,dz);let da=Math.atan2(dx,dz)-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*4);
      if(l<.08)return true;const s=Math.min(l,sp*dt*(Math.abs(da)>1?.3:1));g.position.x+=dx/l*s;g.position.z+=dz/l*s;g.position.y=H(g.position.x,g.position.z)+Math.abs(Math.sin(F.t*7))*.06;return false};
    if(F.ph==='wait'){if(!FEED.fly||FEED.fly.t>=1){F.ph=d.lie?'eat':'go';F.t=0}return}
    if(F.ph==='go'){const dx=F.lx-d.x,dz=F.lz-d.z,l=Math.hypot(dx,dz)||1;if(walk(F.lx-dx/l*1.15,F.lz-dz/l*1.15,2.2)){F.ph='eat';F.t=0}return}
    if(F.ph==='eat'){g.rotation.x+=((d.lie?.06:.2)-g.rotation.x)*Math.min(1,dt*3);const k=Math.min(1,F.t/3);moss.scale.set(.22*(1-k),.12*(1-k),.22*(1-k));
      F.pf+=dt;if(F.pf>.55){F.pf=0;const nx=g.position.x+Math.sin(g.rotation.y)*1.05,nz=g.position.z+Math.cos(g.rotation.y)*1.05;puff(nx,g.position.y+(d.lie?.9:1.25),nz,{r:.07,vy:.35,life:1.8,g:1.8})}
      if(F.t>=3){moss.visible=false;moss.scale.set(.22,.12,.22);for(let k2=0;k2<5;k2++)puff(g.position.x+(Math.random()-.5)*.6,g.position.y+1.8+Math.random()*.4,g.position.z+(Math.random()-.5)*.6,{mat:sparkM,r:.04,vy:.5,life:1.1,g:.9});F.ph=d.lie?'rest':'back';F.t=0;feedDone()}return}
    g.rotation.x+=(0-g.rotation.x)*Math.min(1,dt*3);
    if(F.ph==='back'){if(walk(d.x,d.z,1.6)){F.ph='rest';F.t=0}return}
    if(F.ph==='rest'){let da=d.ry-g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));g.rotation.y+=da*Math.min(1,dt*3);g.position.set(d.x,H(d.x,d.z),d.z);if(Math.abs(da)<.02&&Math.abs(g.rotation.x)<.01){g.rotation.set(0,d.ry,0);FEED.deer=null}}};
  const feedTick=dt=>{if(FEED.hold&&P.mode==='walk'){moss.position.set(P.x+Math.sin(P.a)*.45,groundY(P.x,P.z)+1,P.z+Math.cos(P.a)*.45)}
    if(!giftBar.hidden&&!(P.mode==='santa'&&SR.on&&SR.wait)){giftBar.hidden=true;if(window.yenAuto6)window.yenAuto6(giftBar,null)}/* 29/11: bảng chọn lời chúc chỉ hiện khi xe Noel đang dừng ở ống khói */
    const f=FEED.fly;if(f){if(f.t<0){f.t=Math.min(0,f.t+dt);const k=1+f.t/.32;moss.position.set(f.a.x-Math.sin(P.a)*.35*k,f.a.y+.55*k,f.a.z-Math.cos(P.a)*.35*k);if(P.mode==='walk')me.rotation.x=-.12*k;if(f.t>=0)f.a=moss.position.clone()}/* lấy đà: nắm rêu đưa lên qua vai, người hơi ngả ra sau */
      else{f.t=Math.min(1,f.t+dt/f.dur);moss.position.lerpVectors(f.a,f.b,f.t);moss.position.y+=Math.sin(f.t*Math.PI)*f.h;if(P.mode==='walk')me.rotation.x=f.t<.3?.18*(1-f.t/.3):0;if(f.t>=1){FEED.fly=null;if(P.mode==='walk')me.rotation.x=0}}}
    deerTick(dt)};
  window.__snowFeed=()=>({hold:FEED.hold,on:FEED.on,fly:!!FEED.fly,deer:FEED.deer&&{i:FEED.deer.i,ph:FEED.deer.ph},bin:[MOSSBIN.x,MOSSBIN.z],st:[MOSSBIN.st.x,MOSSBIN.st.z],deers:DEERS.map(d=>[+d.g.position.x.toFixed(1),+d.g.position.z.toFixed(1),d.lie?1:0])});
  // ---------- Bên trong chòi lửa (lều kota): dựng khi vào lần đầu, đặt riêng dưới mặt đất; bếp nướng giữa nhà có chụp khói và ống khói lên đỉnh mái,
  // ghế băng quanh vách phủ da tuần lộc, 6 chỗ ngồi quây quanh lửa, ấm trà trên vỉ nướng, kệ chén, ô cửa mái nhìn lên trời; ánh sáng chỉ từ lửa và cửa sổ ----------
  const KI={x:420,y:-80,z:420,g:null,floor:null,seats:[],fl:null,light:null,kettle:null,sit:-1,seatTo:-1,camY:2.75,li:22,kp:[.45,1.6,.25],ent:[0,0,Math.PI],
    msg:'🔥 Chòi lửa · chạm sàn để đi, chạm ghế da tuần lộc để ngồi quây quanh bếp lửa · 🚪 Ra cửa để ra ngoài',sitMsg:'🔥 Ngồi quây quanh bếp lửa. Nghe củi tí tách, ấm trà reo khẽ.'},KA=KOTA.R*Math.cos(Math.PI/8);
  let RM=KI;/* phòng đang ở trong: chòi lửa hoặc Nhà Mái Cỏ Riêng; cả hai dùng chung chế độ 'kota' (trong nhà) */
  KI.ent[1]=KA-1.1;KI.build=()=>kotaBuild();
  KI.clamp=(lx,lz)=>{let r=Math.hypot(lx,lz);const mx=KA-.95;if(r>mx){lx*=mx/r;lz*=mx/r;r=mx}if(r<1.75){const k=1.75/(r||1);lx*=k;lz*=k}return [lx,lz]};
  KI.camClamp=(cx,cz)=>{const rr=Math.hypot(cx,cz),mx=KA-.35;return rr>mx?[cx/rr*mx,cz/rr*mx]:[cx,cz]};
  KI.exit=()=>{const dx=Math.sin(KOTA.ry),dz=Math.cos(KOTA.ry);P.x=KOTA.x+dx*(KA+1.6);P.z=KOTA.z+dz*(KA+1.6);P.a=KOTA.ry;P.yaw=KOTA.ry};
  function kotaBuild(){if(KI.g)return;const g=new THREE.Group();g.position.set(KI.x,KI.y,KI.z);const M=(geo,c,x,y,z,sx,sy,sz,rx,ry,rz,basic)=>{const m=new THREE.Mesh(geo,basic?new THREE.MeshBasicMaterial({color:c,fog:false}):lam(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);return m},box=new THREE.BoxGeometry(1,1,1),oct=new THREE.CylinderGeometry(1,1,1,8),R=KOTA.R,a=KA,L8=2*R*Math.sin(Math.PI/8);
    KI.floor=M(oct,'#b98a5a',0,0,0,R,.1,R,0,Math.PI/8,0);for(let i=-4;i<=4;i++)M(box,'#a8784c',i*.8,.052,0,.03,.01,2*a-.2);/* sàn ván */
    for(let k=0;k<8;k++){const f=k*Math.PI/4;for(let i=0;i<9;i++)M(gCyl,['#a87a4e','#9a6c44','#b3845a'][(i+k)%3],Math.sin(f)*(a-.08),.2+i*.235,Math.cos(f)*(a-.08),.13,L8+.1,.13,0,f,Math.PI/2)}/* vách gỗ khúc */
    {const rf=new THREE.Mesh(new THREE.ConeGeometry(R+.1,3.3,8,1,true),new THREE.MeshLambertMaterial({color:'#7a5236',side:THREE.BackSide}));rf.position.y=2.15+1.65;rf.rotation.y=Math.PI/8;g.add(rf);for(let k=0;k<8;k++){const f=(k+.5)*Math.PI/4;const r0=R*.98,len=Math.hypot(r0,3.3);const m=M(box,'#5e3e28',Math.sin(f)*r0/2,2.15+1.65,Math.cos(f)*r0/2,.12,len,.12,0,f,0);m.rotation.set(Math.atan2(r0,3.3),f,0,'YXZ')}}/* mái trong, kèo */
    M(box,'#3e2a1c',0,1.05,a-.02,1.0,1.9,.06);M(box,'#ffcf8a',0,1.8,a-.06,.6,.18,.02,0,0,0,1);/* cửa */
    for(const k of [3,5,6]){const f=k*Math.PI/4;M(box,'#ffdca0',Math.sin(f)*(a-.16),1.35,Math.cos(f)*(a-.16),.6,.48,.02,0,f,0,1)}/* cửa sổ (đêm ngoài sáng ánh tuyết) */
    {const f=Math.PI,rr=R*.55,h=2.15+3.3*(1-.55/1);const m=M(box,'#8fe6cf',Math.sin(f)*rr,h,Math.cos(f)*rr,.9,.7,.02,0,0,0,1);m.rotation.set(-Math.atan2(R,3.3),f,0,'YXZ')}/* ô cửa mái nhìn lên trời cực quang */
    // ghế băng quanh vách (trừ mặt cửa), da tuần lộc trên 6 chỗ ngồi
    for(let k=1;k<8;k++){const f=k*Math.PI/4,r=a-.42;M(box,'#8a5e3a',Math.sin(f)*r,.42,Math.cos(f)*r,L8+.05,.08,.62,0,f,0);M(box,'#6e4a30',Math.sin(f)*r,.2,Math.cos(f)*r,L8-.2,.4,.5,0,f,0)}
    KI.seats=[1,2,3,5,6,7].map(k=>{const f=k*Math.PI/4,r=a-.44,x=Math.sin(f)*r,z=Math.cos(f)*r;M(gSph,k%2?'#e9e2d4':'#8a6a4c',x,.5,z,.42,.07,.32,0,f,0);M(gSph,k%2?'#d8cfbe':'#6e5238',x*.96,.52,z*.96,.18,.05,.12,0,f,0);const hit=M(box,'#000',x,.6,z,1,1.2,.9,0,f,0);hit.material.visible=false;hit.userData.seat=1;const rr=Math.hypot(x,z);return {x,z,px:x*.94,pz:z*.94,ax:x*(rr-.75)/rr,az:z*(rr-.75)/rr,a:f+Math.PI,hit}});
    // kệ chén ở mặt sau, chăn len gấp
    {const f=Math.PI,r=a-.12;M(box,'#7a5032',Math.sin(f)*r,1.5,Math.cos(f)*r,1.2,.06,.28,0,f,0);for(let i=0;i<5;i++)M(gCyl,['#efe6d6','#c46a4a','#6f8fb0','#efe6d6','#d6b878'][i],Math.sin(f)*r+(i-2)*.2,1.6,Math.cos(f)*r,.06,.12,.06);M(box,'#b8322c',-2.2,.55,-.6,.5,.12,.4,0,.6,0);M(box,'#efe6d6',-2.2,.66,-.6,.48,.08,.38,0,.6,0)}
    // bếp nướng giữa nhà: bàn tám cạnh bằng gỗ ôm lò đá, vỉ nướng, chụp khói đen và ống khói lên đỉnh mái
    M(oct,'#7a5a40',0,.36,0,1.25,.72,1.25,0,Math.PI/8,0);M(oct,'#9a7450',0,.74,0,1.32,.06,1.32,0,Math.PI/8,0);M(gCyl,'#5e5a56',0,.78,0,.72,.08,.72);for(let i=0;i<9;i++){const t=i/9*6.28;M(gSph,'#4e4a46',Math.cos(t)*.6,.84,Math.sin(t)*.6,.14,.1,.14)}
    for(let i=0;i<3;i++)M(gCyl,'#5a3a22',(i-1)*.18,.88,0,.07,.6,.07,Math.PI/2,i*.8,0);KI.fl=[0,1,2].map(i=>{const m=M(gCone,i?'#ffcf5a':'#ff8a3a',(i-1)*.12,1.1,(i%2)*.08,.16-i*.03,.5-i*.08,.16-i*.03,0,0,0,1);m.userData.h=.5-i*.08;return m});for(let i=-3;i<=3;i++)M(box,'#222326',i*.12,1.32,0,.02,.02,1.1);
    M(gCone,'#222326',0,2.35,0,.95,.55,.95);M(gCyl,'#222326',0,3.75,0,.15,2.3,.15);
    KI.kettle=new THREE.Group();{const k=KI.kettle;const b=new THREE.Mesh(gSph,lam('#2f3338'));b.scale.set(.17,.14,.17);k.add(b);const sp=new THREE.Mesh(gCyl,b.material);sp.scale.set(.03,.16,.03);sp.position.set(.17,.04,0);sp.rotation.z=-1;k.add(sp);const hd=new THREE.Mesh(new THREE.TorusGeometry(.12,.012,5,12,Math.PI),b.material);hd.position.y=.1;k.add(hd)}KI.kettle.position.set(.3,1.47,.25);g.add(KI.kettle);
    KI.light=new THREE.PointLight('#ffb060',22,12,1.4);KI.light.position.set(0,1.6,0);g.add(KI.light);{const l2=new THREE.PointLight('#ffd9a8',5,9,1.6);l2.position.set(0,3.2,0);g.add(l2)}
    sc.add(g);KI.g=g}
  function roomEnter(R){R.build();RM=R;P.mode='kota';R.sit=-1;R.seatTo=-1;P.dest=null;P.x=R.x+R.ent[0];P.z=R.z+R.ent[1];P.a=R.ent[2];P.yaw=R.yaw!=null?R.yaw:R.ent[2]+Math.PI;first=true;snow.visible=false;me.visible=true;R.g.visible=true;caption(R.msg,8000);if(R.onEnter)R.onEnter()}
  const kotaEnter=()=>roomEnter(KI);
  function kotaExit(){if(RM.onLeave)RM.onLeave();RM.sit=-1;setSit(false);snow.visible=FX.snow;RM.exit();first=true;if(typeof camZoom!=='undefined'&&camZoom<1.3)setZoom(1.3)}/* ra cửa: đứng trước cửa quay lưng về nhà, camera phía đối diện nhìn ngược về nhà */
  function kotaTick(dt,t){const R=RM;if(R.tick)R.tick(dt,t);if(R.fl)R.fl.forEach((f,i)=>{f.scale.y=f.userData.h*(1+Math.sin(t*(9+i*3)+i)*.18)});if(R.light)R.light.intensity=R.li*(1+Math.sin(t*8)*.11+Math.sin(t*21)*.055);
    if(R.kettle&&Math.random()<dt*4)puff(R.x+R.kp[0],R.y+R.kp[1],R.z+R.kp[2],{r:.04,vy:.35,life:1.8,g:1.6});
    if(R.sit>=0){const s=R.seats[R.sit];me.position.set(R.x+s.px,R.y+(s.y||.12),R.z+s.pz);me.rotation.set(0,s.a,0);tgt.set(me.position.x,me.position.y+1.2,me.position.z);return}
    if(P.dest){const dx=P.dest.x-P.x,dz=P.dest.z-P.z,d=Math.hypot(dx,dz);if(d<.12){P.dest=null;if(R.seatTo>=0){const si=R.seatTo;R.seatTo=-1;if(!(R.onSeat&&R.onSeat(si))){R.sit=si;setSit(true);caption(R.sitMsg,6000)}}if(R.arrive){const f=R.arrive;R.arrive=null;f()}}else{const sp=Math.min(d,2.2*dt);const [lx,lz]=R.clamp(P.x+dx/d*sp-R.x,P.z+dz/d*sp-R.z);P.x=R.x+lx;P.z=R.z+lz;P.a=Math.atan2(dx,dz)}}
    me.position.set(P.x,R.y+.05+(P.dest?Math.abs(Math.sin(t*8))*.04:0),P.z);let da=P.a-me.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));me.rotation.y+=da*Math.min(1,dt*10);tgt.set(P.x,me.position.y+1.4,P.z)}
  function kotaTap(){const R=RM;if(R.tap&&R.tap())return;const sp=R.spots||[],h=ray.intersectObjects([...sp.map(s=>s.hit),...R.seats.map(s=>s.hit).filter(Boolean),R.floor],false)[0];if(!h)return;R.arrive=null;const pi=sp.findIndex(s=>s.hit===h.object);if(pi>=0){xGoSpot(R,sp[pi].id);return}const si=R.seats.findIndex(s=>s.hit===h.object);
    if(R.sit>=0){R.sit=-1;setSit(false)}
    if(si>=0){const s=R.seats[si];P.dest={x:R.x+s.ax,z:R.z+s.az};R.seatTo=si;return}
    const [lx,lz]=R.clamp(h.point.x-R.x,h.point.z-R.z);P.dest={x:R.x+lx,z:R.z+lz};R.seatTo=-1}
  // ---------- 02/12 (người dùng duyệt đề xuất): gian trong các nhà quanh quảng trường, mỗi nhà một hoạt động Giáng sinh Bắc Âu ----------
  // Dùng chung chế độ 'kota' như Chòi lửa: phòng dựng khi vào lần đầu, đặt riêng dưới mặt đất, trục phòng thẳng (cửa ở phía +z, nhìn vào phía -z).
  // Đồ đạc chỉ kê sát tường, giữa phòng để trống cho đi lại; mỗi hoạt động có một chỗ riêng (vùng chạm lớn, vô hình) trên bàn, giỏ, quầy.
  // Lần đầu vào nhà hiện bảng chọn hoạt động (nhớ ở localStorage yenRoomChoose), sau đó chỉ còn dòng nhắc và nút i cạnh tên nhà.
  // Camera trong nhà luôn thấp hơn chân mái (camY < chiều cao vách), không ra ngoài vách (camClamp); lúc làm hoạt động thì đặt góc máy cận cảnh riêng (R.cam).
  // Làm ra món gì thì có màn xem lại (khung xem riêng, món xoay chậm, kéo ngang để xoay) và nút cất vào Túi An Yên (sự kiện anyen-bag-add).
  let xPend=null;const XHR={},XMC=new Map(),xmat=(c,o)=>{const k=c+(o?JSON.stringify(o):'');if(!XMC.has(k))XMC.set(k,o&&o.basic?new THREE.MeshBasicMaterial({color:c,fog:false}):new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})));return XMC.get(k)};
  const XG={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,18),cyl8:new THREE.CylinderGeometry(1,1,1,8),sph:new THREE.SphereGeometry(1,16,12),cone:new THREE.ConeGeometry(1,1,16),tor:new THREE.TorusGeometry(1,.08,8,32)};
  const xEsc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const xLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}},xSave=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  /* vẽ đồ trong phòng: M(hình, màu, vị trí, cỡ, góc xoay, {basic}) — cùng màu dùng chung vật liệu để gộp lưới được */
  const xM=(g,geo,c,x,y,z,sx,sy,sz,rx,ry,rz,o)=>{const m=new THREE.Mesh(geo,typeof c==='string'?xmat(c,o):c);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);return m};
  function xRoom(o){const v=VHA.find(q=>q.k===o.k),W=o.W,D=o.D,R={k:o.k,v,x:o.x,y:-80,z:420,g:null,floor:null,seats:[],spots:[],obs:[],fl:null,light:null,kettle:null,sit:-1,seatTo:-1,camY:o.camY||2.3,li:o.li||0,kp:[0,0,0],
      W,D,WH:o.WH,name:o.name,icon:o.icon,msg:o.msg,sitMsg:o.sitMsg,q:o.q,how:o.how,act:null,cam:null,arrive:null,label:o.label};
    R.ent=[o.doorX||0,o.entZ!=null?o.entZ:D/2-1.9,Math.PI];R.yaw=0;
    R.clamp=(lx,lz)=>{lx=Math.max(-W/2+.45,Math.min(W/2-.45,lx));lz=Math.max(-D/2+.45,Math.min(D/2-.55,lz));
      for(const [x0,x1,z0,z1] of R.obs)if(lx>x0&&lx<x1&&lz>z0&&lz<z1){const d=[lx-x0,x1-lx,lz-z0,z1-lz],m=Math.min(...d);if(m===d[0])lx=x0;else if(m===d[1])lx=x1;else if(m===d[2])lz=z0;else lz=z1}return [lx,lz]};
    R.camClamp=(cx,cz)=>[Math.max(-W/2+.35,Math.min(W/2-.35,cx)),Math.max(-D/2+.35,Math.min(D/2-.35,cz))];
    R.exit=()=>{const c=Math.cos(v.ry),s=Math.sin(v.ry),lx=o.doorX||0,lz=o.exitZ||v.d/2+2.1;P.x=v.x+lx*c+lz*s;P.z=v.z-lx*s+lz*c;P.a=v.ry;P.yaw=v.ry};
    R.build=()=>{if(R.g)return;const g=new THREE.Group();g.position.set(R.x,R.y,R.z);R.g=g;o.build(R,g);sc.add(g);g.updateMatrixWorld(true);gopKhoi(g,g.children.slice(),p=>p.userData.dyn)};
    R.onEnter=()=>xEnter(R);R.onLeave=()=>xLeave(R);R.tap=()=>!!(R.act&&R.act.tap&&R.act.tap());R.tick=(dt,t)=>{if(o.tick)o.tick(R,dt,t);if(R.act&&R.act.tick)R.act.tick(dt,t)};
    R.items=o.items;XHR['h_'+o.k]=R;return R}
  /* vỏ phòng: sàn, bốn vách, trần dốc hai mái (nóc chạy theo trục z như mái ngoài), xà, cửa sổ nhìn ra tuyết, cánh cửa ra vào ở vách trước */
  function xShell(R,g,o){const W=R.W,D=R.D,WH=R.WH,RH=o.RH,M=(...a)=>xM(g,...a),B=XG.box;
    R.floor=M(B,o.floor,0,-.05,0,W,.1,D);if(o.floorFx)o.floorFx(M);
    for(const sz of [-1,1]){if(o.glassFront&&sz>0)continue;M(B,o.wall,0,WH/2,sz*D/2,W,WH,.1);M(B,o.wain,0,o.wainH/2,sz*(D/2-.06),W,o.wainH,.03);M(B,o.trim,0,o.wainH,sz*(D/2-.08),W,.06,.05)}
    for(const sx of [-1,1]){M(B,o.wall,sx*W/2,WH/2,0,.1,WH,D);M(B,o.wain,sx*(W/2-.06),o.wainH/2,0,.03,o.wainH,D);M(B,o.trim,sx*(W/2-.08),o.wainH,0,.05,.06,D)}
    if(o.planks)for(let yy=o.wainH+.3;yy<WH-.05;yy+=.3){for(const sz of (o.glassFront?[-1]:[-1,1]))M(B,o.planks,0,yy,sz*(D/2-.055),W,.018,.012);for(const sx of [-1,1])M(B,o.planks,sx*(W/2-.055),yy,0,.012,.018,D)}
    for(const sz of (o.glassFront?[-1]:[-1,1])){const tri=new THREE.Shape();tri.moveTo(-W/2,0);tri.lineTo(W/2,0);tri.lineTo(0,RH);tri.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(tri),xmat(o.gable||o.wall,{side:THREE.DoubleSide}));m.position.set(0,WH,sz*(D/2-.04));g.add(m)}
    {const rt=Math.atan2(RH,W/2),L=Math.hypot(W/2,RH)+.12;for(const sd of [-1,1]){M(B,o.ceil,sd*W/4,WH+RH/2,0,L,.06,D,0,0,-sd*rt);for(let i=0;i<5;i++)M(B,o.beam,sd*W/4,WH+RH/2-.07,-D/2+.35+i*(D-.7)/4,L,.11,.13,0,0,-sd*rt)}
      M(B,o.beam,0,WH+RH-.1,0,.2,.2,D);for(let i=1;i<=3;i++){const ty=o.tieY||WH+.02,tw=o.tieY?W*(1-(o.tieY-WH)/RH)-.1:W-.1;M(B,o.beam,0,ty,-D/2+i*D/4,tw,.16,.16)}}
    const wm=new THREE.MeshBasicMaterial({map:SNOW_WIN(),fog:false});
    for(const w of o.wins||[]){const [f,p,yy,ww,hh]=w,q=new THREE.Group();g.add(q);if(f==='f'){q.position.set(p,yy,D/2-.06);q.rotation.y=Math.PI}else if(f==='b')q.position.set(p,yy,-D/2+.06);else if(f==='l'){q.position.set(-W/2+.06,yy,p);q.rotation.y=Math.PI/2}else{q.position.set(W/2-.06,yy,p);q.rotation.y=-Math.PI/2}
      const gl=new THREE.Mesh(new THREE.PlaneGeometry(ww,hh),wm);gl.position.z=.005;q.add(gl);const a=(c,x,y,z,sx,sy,sz)=>xM(q,B,c,x,y,z,sx,sy,sz);
      for(const s of [-1,1]){a(o.frame,0,s*(hh/2+.04),.04,ww+.16,.08,.07);a(o.frame,s*(ww/2+.04),0,.04,.08,hh+.16,.07)}a(o.frame,0,0,.04,.04,hh,.04);a(o.frame,0,hh*.12,.04,ww,.04,.04);a(o.frame,0,-hh/2-.08,.1,ww+.3,.05,.16)}
    {const dx=o.doorX||0,dz=D/2-.06,dh=2.25,dw=o.doorW||1.1;if(o.doorW)M(B,o.frame,dx,dh/2,dz-.04,.06,dh,.03);M(B,o.door,dx,dh/2,dz,dw,dh,.06);for(const s of [-1,1])M(B,o.frame,dx+s*(dw/2+.05),dh/2+.02,dz-.03,.1,dh+.06,.08);M(B,o.frame,dx,dh+.06,dz-.03,dw+.2,.1,.08);
      for(const yy of [.55,1.15,1.75])M(B,o.doorL||o.frame,dx,yy,dz-.04,dw-.2,.05,.02);M(XG.sph,'#d6b056',dx-dw/2+.14,1.05,dz-.07,.04,.04,.04);M(B,'#5a4232',dx,.01,dz-.5,1.3,.02,.8)}}
  const xSpot=(R,g,id,x,y,z,sx,sy,sz,ax,az,a)=>{const m=new THREE.Mesh(XG.box,new THREE.MeshBasicMaterial({visible:false}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.userData.dyn=1;g.add(m);R.spots.push({id,hit:m,ax,az,a});return m};
  const xLight=(g,c,i,d,x,y,z)=>{const l=new THREE.PointLight(c,i,d,1.4);l.position.set(x,y,z);g.add(l);return l};
  /* ghế bành bọc nỉ, chân gỗ; trả về chỗ ngồi theo kiểu R.seats (px,pz: chỗ ngồi; ax,az: chỗ đứng trước ghế; a: hướng mặt) */
  function xArmchair(g,x,z,a,col,col2){const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=a;g.add(q);const M=(...p)=>xM(q,...p),B=XG.box;
    M(B,col,0,.32,0,.86,.24,.8);M(B,col2||col,0,.48,.03,.72,.1,.66);M(B,col,0,.82,-.34,.86,.78,.16,-.1);for(const s of [-1,1]){M(B,col,s*.38,.6,0,.12,.32,.8);M(XG.cyl,col,s*.38,.76,0,.08,.8,.08,Math.PI/2)}
    for(const s of [-1,1])for(const t of [-1,1])M(XG.cyl,'#5a3a24',s*.36,.1,t*.32,.035,.2,.035);
    return {px:x,pz:z,ax:x+Math.sin(a)*.78,az:z+Math.cos(a)*.78,a,y:.3,hit:null}}
  // ---------- giao diện chung: tên nhà + nút i, bảng chọn, bảng hoạt động, màn xem lại ----------
  let xUI=null,xCard=null;
  function xUi(){if(xUI)return xUI;const p=document.createElement('div');p.className='sn-rmp';p.hidden=true;p.innerHTML='<b></b>';/* 05/12: bỏ nút i cạnh tên nhà, danh sách hoạt động và cách chơi nay ở nút ✦ Hoạt động góc trên bên phải */
    const pan=document.createElement('div');pan.className='sn-pan';pan.hidden=true;box.append(p,pan);for(const el of [p,pan])el.addEventListener('pointerdown',e=>e.stopPropagation());
    pan.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-x]');if(!b||b.disabled)return;e.stopPropagation();const R=RM;if(R&&R.act&&R.act.on)R.act.on(b.dataset.x,b)});
    snowCleanup.push(()=>{document.body.classList.remove('sn-in','sn-busy');xStopPv()});xUI={p,pan};return xUI}
  const xCloseCard=()=>{if(xCard){xCard.remove();xCard=null}xStopPv()};
  function xPan(html){const u=xUi();u.pan.innerHTML=html;u.pan.hidden=!html;u.pan.classList.toggle('scr',!!html&&u.pan.scrollHeight>u.pan.clientHeight+4);document.body.classList.toggle('sn-busy',!!html)}
  function xChoose(R,force){const K='yenRoomChoose',seen=xLS(K,{}),id='xy_'+R.k;if(!force&&seen[id])return;xCloseCard();
    const c=document.createElement('div');c.className='sn-choose';c.setAttribute('role','dialog');c.setAttribute('aria-label',R.q);
    c.innerHTML='<b>'+xEsc(R.q)+'</b><div class="rc-list">'+R.items.map((it,i)=>'<button type="button" data-rc="'+i+'"><span class="rc-ic">'+it.icon+'</span><span class="rc-tx"><em>'+xEsc(it.t)+'</em><small>'+xEsc(it.s)+'</small></span></button>').join('')+'</div>'
      +(force&&R.how?'<ul class="rc-how">'+R.how.map(t=>'<li>'+xEsc(t)+'</li>').join('')+'</ul>':'')+'<button type="button" class="rc-skip" data-rc="-1">'+(force?'Đóng':'Để mình tự đi dạo')+'</button>'+(force?'':'<p class="rc-note">Muốn chọn lại thì bấm ✦ Hoạt động ở góc trên bên phải</p>');
    c.addEventListener('pointerdown',e=>e.stopPropagation());
    c.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rc]');if(!b)return;e.stopPropagation();xCloseCard();seen[id]=1;xSave(K,seen);const i=+b.dataset.rc;if(i>=0&&R.items[i])R.items[i].go()});
    box.appendChild(c);xCard=c}
  /* 05/12 (người dùng dặn): trong mỗi nhà, nút ✦ Hoạt động ở góc trên bên phải mở danh sách việc làm được trong nhà đó; chạm một việc là đi tới và bắt đầu luôn.
     Nhà có bảng chọn riêng (R.items) dùng đúng danh sách đó kèm cách chơi; các nhà còn lại (chòi lửa, Nhà Mái Cỏ, Rạp Xiếc, Chánh điện, lều kính) khai ở xActsOf. */
  const xNear=(R,f)=>{let b=-1,bd=1e9;R.seats.forEach((q,i)=>{if(f&&!f(q))return;const d=Math.hypot(R.x+q.ax-P.x,R.z+q.az-P.z);if(d<bd){bd=d;b=i}});return b};
  const xSeatGo=(R,f,msg)=>()=>{if(R.sit>=0&&(!f||f(R.seats[R.sit]))){caption(msg||R.sitMsg,4000);return}const i=xNear(R,f);if(i<0)return;if(R.sit>=0){R.sit=-1;setSit(false)}const q=R.seats[i];P.dest={x:R.x+q.ax,z:R.z+q.az};R.seatTo=i;R.arrive=null};
  function xActsOf(R){if(!R)return null;if(R.items&&R.items.length)return {n:R.icon+' '+R.name,items:R.items,how:R.how};
    if(R===KI)return {n:'🔥 Chòi lửa',items:[{icon:'🔥',t:'Ngồi quây quanh bếp lửa',s:'Ghế da tuần lộc, nghe củi tí tách, ấm trà reo khẽ',go:xSeatGo(KI)}]};
    if(R===HI)return {n:'🏡 Nhà Mái Cỏ Riêng',items:[{icon:'🪑',t:'Ngồi bên bàn gỗ',s:'Lửa lò sưởi ấm, ngoài cửa sổ là hồ băng',go:xSeatGo(HI)}]};
    if(R===CI)return {n:'🎪 Rạp Xiếc',items:CACT.map((A,i)=>({icon:A[1],t:A[2],s:i===0?'Ngồi đệm đỏ trên khán đài, xem theo nhịp thở':i===1?'Trong mũ ra hoa, khăn lụa hay bông tuyết':'Nghệ sĩ cầm ô giấy hoặc sào thăng bằng',go:()=>{CSEL.a=i;if(CI.sit>=0){if(!CI.show)ciPick()}else xSeatGo(CI)()}}))};
    if(R===TI)return {n:'🪷 Chánh điện Chùa Tuyết Yên',items:[{icon:'🧘',t:'Ngồi thiền trước Phật',s:'Bồ đoàn trước tượng, thở theo vòng sáng',go:xSeatGo(TI)}]};
    if(R===GI)return {n:'✨ Lều kính',items:[{icon:'🌌',t:'Nằm ngắm cực quang',s:'Nằm trên giường, nhìn qua vòm kính',go:xSeatGo(GI,q=>q.bed)},{icon:'🛋',t:'Ngồi ghế bành',s:'Nhìn ra mặt hồ đêm',go:xSeatGo(GI,q=>!q.bed)}]};
    return null}
  let xActsEl=null;
  function xActsClose(){if(xActsEl){if(xCard===xActsEl)xCard=null;xActsEl.remove();xActsEl=null}if(snActsB)snActsB.setAttribute('aria-expanded','false')}
  function xActsOpen(){if(xActsEl){xActsClose();return}const R=RM,A=P.mode==='kota'&&xActsOf(R);if(!A)return;xCloseCard();capEl.classList.remove('on');
    const c=document.createElement('div');c.className='sn-choose sn-acts';c.setAttribute('role','dialog');c.setAttribute('aria-label','Hoạt động trong nhà');
    c.innerHTML='<b>Trong '+xEsc(A.n)+' có thể</b><div class="rc-list">'+A.items.map((it,i)=>'<button type="button" data-rc="'+i+'"><span class="rc-ic">'+it.icon+'</span><span class="rc-tx"><em>'+xEsc(it.t)+'</em>'+(it.s?'<small>'+xEsc(it.s)+'</small>':'')+'</span></button>').join('')+'</div>'
      +(A.how&&A.how.length?'<ul class="rc-how">'+A.how.map(t=>'<li>'+xEsc(t)+'</li>').join('')+'</ul>':'')+'<button type="button" class="rc-skip" data-rc="-1">Đóng</button>';
    c.addEventListener('pointerdown',e=>e.stopPropagation());
    c.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rc]');if(!b)return;e.stopPropagation();const it=A.items[+b.dataset.rc];xActsClose();
      if(it&&R.items===A.items){const K='yenRoomChoose',sn=xLS(K,{});sn['xy_'+R.k]=1;xSave(K,sn)}if(it&&it.go)it.go()});
    box.appendChild(c);xCard=xActsEl=c;if(snActsB)snActsB.setAttribute('aria-expanded','true')}
  let snActsB=null;
  function xEnter(R){const u=xUi();u.p.querySelector('b').textContent=R.icon+' '+R.name;u.p.hidden=false;document.body.classList.add('sn-in');R.act=null;R.cam=null;R.arrive=null;
    if(xPend&&XHR[xPend.r]===R){const sp=xPend.s;xPend=null;const K='yenRoomChoose',sn=xLS(K,{});sn['xy_'+R.k]=1;xSave(K,sn);setTimeout(()=>{if(P.mode==='kota'&&RM===R&&!R.act)xGoSpot(R,sp)},600);return}xPend=null;
    const seen=xLS('yenRoomChoose',{})['xy_'+R.k];if(!seen)setTimeout(()=>{if(P.mode==='kota'&&RM===R&&!R.act)xChoose(R)},700)}
  function xLeave(R){if(R.act&&R.act.end)R.act.end(true);R.act=null;R.cam=null;R.arrive=null;me.visible=true;xPan('');xCloseCard();const u=xUi();u.p.hidden=true;document.body.classList.remove('sn-in','sn-busy')}
  /* đi tới một chỗ trong phòng rồi gọi f (tới nơi thì quay mặt theo a) */
  function xWalk(R,lx,lz,a,f){if(R.sit>=0){R.sit=-1;setSit(false)}R.seatTo=-1;P.dest={x:R.x+lx,z:R.z+lz};R.arrive=()=>{if(a!=null)P.a=a;if(f)f()}}
  function xGoSpot(R,id){const s=R.spots.find(q=>q.id===id);if(!s)return;if(R.act){caption('Bạn đang làm dở, làm xong hoặc bấm Dừng rồi chọn việc khác nhé.',3500);return}R.lastSpot=id;xCloseCard();capEl.classList.remove('on');/* 02/12: bắt đầu hoạt động thì cất lời chào của nhà cho thoáng chỗ xem trước */xWalk(R,s.ax,s.az,s.a,()=>R.start(id))}
  function xGoSeat(R,i){const s=R.seats[i];if(!s||R.act)return;xCloseCard();if(R.sit>=0){R.sit=-1;setSit(false)}P.dest={x:R.x+s.ax,z:R.z+s.az};R.seatTo=i;R.arrive=null}
  const xSitIn=(R,i)=>{R.sit=i;R.seatTo=-1;P.dest=null;setSit(true)};
  /* hơi thở dẫn dắt: n lần hít vào, thở ra (mỗi nửa 2,4 giây), chữ hiện trong bảng hoạt động; trả về hàm huỷ */
  function xBreath(n,el,step,done){let k=0,stop=false;const T=2400;const go=()=>{if(stop)return;if(k>=n*2){if(done)done();return}const inh=k%2===0;if(el){el.textContent=inh?'Hít vào…':'Thở ra…';el.className='xb '+(inh?'in':'out')}if(step)step(k);k++;setTimeout(go,T)};go();return ()=>{stop=true}}
  /* màn xem lại: món xoay chậm trong khung riêng, kéo ngang để xoay; nút cất vào Túi An Yên và các nút riêng của từng hoạt động */
  let xPv=null;function xStopPv(){if(!xPv)return;xPv.run=false;try{xPv.r.dispose();xPv.r.forceContextLoss()}catch(e){}xPv=null}
  function xReview(o){xCloseCard();const c=document.createElement('div');c.className='sn-choose sn-rev';c.setAttribute('role','dialog');c.setAttribute('aria-label',o.title);
    c.innerHTML='<b>'+xEsc(o.title)+'</b><canvas class="rv-cv" width="300" height="300" aria-label="'+xEsc(o.title)+' xoay chậm"></canvas><p class="rv-hint">Kéo ngang để xoay, ngắm trọn các phía</p><p class="rv-line">'+xEsc(o.line)+'</p><p class="rv-sub">'+xEsc(o.sub||'')+'</p>'
      +/* 05/12 (người dùng dặn): đủ năm lựa chọn như mọi nơi khác: tặng, trang trí tại chỗ, bỏ Túi An Yên, làm lại, buông bỏ */'<div class="rv-btns"><button type="button" data-rv="gift" class="sn-gold">🎁 Tặng kèm lời nhắn</button>'+(o.extra||[]).map((x,i)=>'<button type="button" data-rv="x'+i+'">'+xEsc(x.t)+'</button>').join('')+'<button type="button" data-rv="bag">🎒 Bỏ Túi An Yên</button></div><p class="rv-quote">'+xEsc(o.quote)+'</p><div class="rv-btns"><button type="button" data-rv="redo">🔁 Làm lại</button><button type="button" data-rv="done">🍃 Buông bỏ</button></div>';
    c.addEventListener('pointerdown',e=>e.stopPropagation());
    c.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rv]');if(!b||b.disabled)return;e.stopPropagation();const k=b.dataset.rv,sub=c.querySelector('.rv-sub'),kept=()=>{const d=c.querySelector('[data-rv="done"]');if(d)d.textContent='Xong'};
      if(k==='bag'||k==='gift'){/* 05/12 (người dùng dặn): xem trước xong chọn luôn cất túi hay tặng kèm lời nhắn; thẻ này đã là thẻ xem trước nên không hiện thêm thẻ sản phẩm chung */window.dispatchEvent(new CustomEvent('anyen-bag-add',{detail:Object.assign({own:true,src:'',noCard:k==='bag'},o.bag)}));for(const q of c.querySelectorAll('[data-rv="bag"],[data-rv="gift"]'))q.disabled=true;kept();if(o.taken)o.taken();
        if(k==='bag'){b.textContent='✓ Đã cất vào Túi';sub.textContent='Món này đã nằm trong 🎒 Túi An Yên của bạn.'}else{b.textContent='✓ Đang mở lời nhắn';setTimeout(()=>{const g=document.querySelector('#yenMadeCard .ymc-gift');if(g)g.click();else sub.textContent='Món đã vào Túi An Yên. Mở 🎒 Túi An Yên ở Trang chính, bấm 🎁 Tặng ở món này để gửi kèm lời nhắn.'},120)}return}
      if(k==='done'||k==='redo'){const R=RM,id=R&&R.lastSpot;xCloseCard();if(o.close)o.close();if(k==='redo'&&R&&id)setTimeout(()=>{if(RM===R&&!R.act)xGoSpot(R,id)},60);return}
      const x=(o.extra||[])[+k.slice(1)];if(x){const r=x.go();kept();b.disabled=true;b.textContent=x.done||'✓ Xong';if(typeof r==='string')sub.textContent=r}});
    box.appendChild(c);xCard=c;
    const cv=c.querySelector('.rv-cv');let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){cv.remove();return}
    r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(300,300,false);r.outputColorSpace=THREE.SRGBColorSpace;
    const s2=new THREE.Scene();s2.add(new THREE.HemisphereLight('#fff4dc','#3a2a20',2.2));const dl=new THREE.DirectionalLight('#ffe6c0',1.7);dl.position.set(1,2.2,1.6);s2.add(dl);
    const hold=new THREE.Group();s2.add(hold);hold.add(o.obj);const bb=new THREE.Box3().setFromObject(o.obj),ct=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3());o.obj.position.sub(ct);
    const rad=Math.max(sz.x,sz.y,sz.z)*.62,c2=new THREE.PerspectiveCamera(30,1,.01,20),el=o.tilt!=null?o.tilt:.35,dist=rad/Math.sin(15*Math.PI/180)*1.05;c2.position.set(0,Math.sin(el)*dist,Math.cos(el)*dist);c2.lookAt(0,0,0);
    xPv={r,run:true,yaw:o.yaw0||0,spin:true};const me2=xPv;let d=null;cv.style.touchAction='none';cv.style.cursor='grab';
    cv.addEventListener('pointerdown',e=>{d={x:e.clientX,y:me2.yaw};me2.spin=false;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
    cv.addEventListener('pointermove',e=>{if(d)me2.yaw=d.y+(e.clientX-d.x)*.012});const up=()=>{if(d){d=null;setTimeout(()=>{if(!d)me2.spin=true},2500)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    let last=performance.now();const loop=()=>{if(!me2.run||!run){if(xPv===me2)xStopPv();return}const now=performance.now();if(me2.spin)me2.yaw+=(now-last)/1000*.55;last=now;hold.rotation.y=me2.yaw;r.render(s2,c2);requestAnimationFrame(loop)};loop()}
  // 02/12 (người dùng dặn): ở trong nhà, nút 🏠 Trang chính trên hàng nút trên cùng thành 🚪 Ra cửa (bỏ nút Ra cửa riêng dưới đáy); ra ngoài thì trở lại Trang chính.
  // Bảng chọn của hoạt động (màu, hoa văn…) không che vật đang xem trước: dời khung hình để điểm camera nhìn (R.cam.l) nằm giữa vùng trống từ hàng nút trên tới mép trên bảng, thu nhỏ vừa đủ (setViewOffset, chạm chọn vẫn đúng chỗ).
  snActsB=box.querySelector('[data-sn="acts"]');
  const snHome=box.querySelector('[data-sn="home"]'),snBot=box.querySelector('.sn-bottom'),snTopEl=box.querySelector('.sn-top'),PO={s:1,x:0,y:0,r:0,bb:new THREE.Box3(),v:new THREE.Vector3(),w:new THREE.Vector3()};
  function snUiFrame(dt){const inR=P.mode==='kota',lb=inR?'🚪 Ra cửa':'🏠 Trang chính';{const has=inR&&!!xActsOf(RM);if(snActsB.hidden===has){snActsB.hidden=!has;box.classList.toggle('sn-kota',has)}if(!has&&xActsEl)xActsClose();else if(xActsEl&&!xActsEl.isConnected)xActsClose()}if(snHome.dataset.lb!==lb){snHome.dataset.lb=lb;{const m=lb.match(/^(\S+)\s+(.+)$/);snHome.innerHTML=m[1]+'<span class="sn-lb"> '+m[2]+'</span>';snHome.title=m[2]}/* 12/12: chữ Ra cửa / Trang chính là nhãn phụ (ẩn trên điện thoại), hàng 11 nút vừa màn hình */snHome.setAttribute('aria-label',inR?'Ra khỏi nhà':'Về trang chính Làng Yên')}
    if(inR&&!stopBtn.hidden)stopBtn.hidden=true;let nb=true;for(const b of snBot.children)if(!b.hidden){nb=false;break}if(box.classList.contains('sn-nobot')!==nb)box.classList.toggle('sn-nobot',nb);
    const W=box.clientWidth,Hh=box.clientHeight,pan=xUI&&!xUI.pan.hidden?xUI.pan:null;let s=1,ox=0,oy=0,on=false;
    if(pan&&inR&&RM&&RM.cam&&W&&Hh){const ob=RM.act&&RM.act.obj&&RM.act.obj.parent?RM.act.obj:null,l=RM.cam.l;
      let top=snTopEl.getBoundingClientRect().bottom;if(capEl.classList.contains('on'))top=Math.max(top,capEl.getBoundingClientRect().bottom);
      /* 12/12 (người dùng dặn): bảng hướng dẫn nay nằm trên cao (ngay dưới hàng nút): chỗ làm (bàn, món đang làm) đặt ở vùng trống từ mép dưới bảng tới đáy màn hình, không bị đẩy lên sau bảng */
      const pr=pan.getBoundingClientRect(),bx=box.getBoundingClientRect();let bot;if(pr.top+pr.height/2<bx.top+Hh/2){top=Math.max(top,pr.bottom-bx.top+8);bot=Hh-12;if(!box.classList.contains('sn-nobot'))for(const b of snBot.children)if(!b.hidden){const r=b.getBoundingClientRect();if(r.height&&r.top-bx.top>top+80)bot=Math.min(bot,r.top-bx.top-8)}}else bot=pr.top-bx.top-8;const fh=Math.max(80,bot-top),t=Math.tan(cam.fov*Math.PI/360);cam.updateMatrixWorld();
      if(ob){PO.bb.setFromObject(ob);PO.bb.getCenter(PO.v);PO.r=PO.bb.getSize(PO.w).length()/2}else{PO.v.set(RM.x+l[0],RM.y+l[1],RM.z+l[2]);PO.r=0}
      PO.v.applyMatrix4(cam.matrixWorldInverse);const dz=Math.max(.05,-PO.v.z),x0=W/2+PO.v.x/dz/(t*cam.aspect)*W/2,y0=Hh/2-PO.v.y/dz/t*Hh/2,rp=PO.r/dz/t*Hh/2;
      s=Math.min(1,Math.max(.4,rp?fh*.5/rp:fh/(Hh*.8)));ox=x0-(W/2)/s;oy=y0-((top+bot)/2)/s;on=true}/* vật xem trước (hoặc điểm nhìn) nằm giữa vùng trống, cao khoảng 80% vùng đó */
    if(!on){s=1;ox=0;oy=0}const f=1-Math.exp(-Math.min(dt,.1)*5);
    PO.s+=(s-PO.s)*f;PO.x+=(ox-PO.x)*f;PO.y+=(oy-PO.y)*f;
    if(!on&&Math.abs(PO.s-1)<.003&&Math.abs(PO.x)<.5&&Math.abs(PO.y)<.5){PO.s=1;PO.x=PO.y=0;if(cam.view&&cam.view.enabled)cam.clearViewOffset()}
    else cam.setViewOffset(W,Hh,PO.x,PO.y,W/PO.s,Hh/PO.s)}
  window.__xyArrive=()=>{if(P.dest){P.x=P.dest.x;P.z=P.dest.z}};window.__xyGo=(k,spot)=>{const R=Object.values(XHR).find(r=>r.k===k);if(!R)return false;roomEnter(R);setTimeout(()=>xGoSpot(R,spot),600);return true};window.__xyCam=c=>{if(RM)RM.cam=c};window.__xyRM=()=>RM;/* thử: tới nơi ngay (máy chạy thử chậm) */
  const xChips=(key,list,sel,lab)=>'<div class="xg">'+(lab?'<span class="xl">'+lab+'</span>':'')+'<div class="xc">'+list.map((t,i)=>'<button type="button" data-x="'+key+':'+i+'"'+(i===sel?' class="on"':'')+'>'+t+'</button>').join('')+'</div></div>';
  const xSw=(c1,c2)=>'<i class="xs" style="background:linear-gradient(90deg,'+c1+' 50%,'+(c2||c1)+' 50%)"></i>';
  // ---------- Nhà Gỗ Lò Sưởi: Đan trái tim giấy (julehjerter, Đan Mạch) ----------
  // 02/12 (người dùng dặn): đan như thật. Hai mảnh giấy gấp đôi, cắt khe từ mép gấp thành N dải (mỗi dải là một vòng hai lớp).
  // Đặt hai mảnh vuông góc; mỗi dải mảnh B lần lượt luồn vào giữa dải mảnh A rồi ôm ra ngoài dải kế tiếp, so le. Đan xong mở phồng thành giỏ trái tim.
  const HC=[['Đỏ · trắng','#c8323a','#f4eee4'],['Xanh thông · trắng','#2f6a45','#f4eee4'],['Vàng · đỏ','#e0b44a','#c8323a'],['Hồng · trắng','#e48aa0','#f7f0ea'],['Xanh biển · bạc','#3e6fa8','#d9dee6'],['Kraft · đỏ','#b98a5a','#b3262a']];
  const HN=[[2,'Đơn giản · 2 dải'],[3,'Cổ điển · 3 dải'],[4,'Khéo tay · 4 dải']],HH=[['Ruy băng đỏ','#b8262c'],['Dây vàng','#d9b26a'],['Dây gai','#b59a72']];
  const HA=Math.SQRT1_2;
  /* độ phồng: 1 ở giữa, về 0 ở mép trái tim (hình thoi giữa + hai nửa tròn) */
  const heartBul=(x,y)=>{const a=HA,d=Math.max((a-Math.abs(x)-Math.abs(y))*HA,.5-Math.hypot(Math.abs(x)-a/2,y-a/2)),c=Math.min(1,Math.max(0,d/.34));return 1-(1-c)*(1-c)};
  /* một trái tim giấy 3D (cao khoảng 0,3 m khi sc=.18). st={prog:[mức luồn từng dải B 0..1], sep: hai mảnh còn rời 0..1, puff: độ phồng 0..1}; null = đã xong, phồng. .redraw(st) để vẽ lại */
  function heartObj(ci,N,hi,st,sc0){const g=new THREE.Group(),a=HA,h=.011,GP=.045,NL=6*N,NS=3,NC=8,NR=12;
    const P2=(u,v)=>[-a*u+a*v,-a+a*u+a*v],sg=i=>i%2?-1:1,HW=x=>Math.sign(x)*Math.pow(Math.abs(x),.3);/* chuyển lớp dốc ở mép ô để hai mảnh không giẫm lên nhau */
    // mỗi mảnh: N dải (lưới NL×NS) và một nửa đĩa (NR×NC), hai lớp trước sau
    const mk=col=>{const vs=[],idx=[];const grid=(type,i,n1,n2)=>{for(const sd of [1,-1]){const b=vs.length;for(let p=0;p<=n1;p++)for(let q=0;q<=n2;q++)vs.push([type,i,p/n1,q/n2,sd]);for(let p=0;p<n1;p++)for(let q=0;q<n2;q++){const A0=b+p*(n2+1)+q,B0=A0+n2+1;idx.push(A0,B0,A0+1,B0,B0+1,A0+1)}}};
      for(let i=0;i<N;i++)grid('f',i,NL,NS);grid('l',0,NR,NC);const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(new Float32Array(vs.length*3),3));ge.setIndex(idx);
      const m=new THREE.Mesh(ge,new THREE.MeshLambertMaterial({color:col,side:THREE.DoubleSide}));m.userData.vs=vs;g.add(m);return m};
    const [,CA,CB]=HC[ci],mA=mk(CA),mB=mk(CB);
    const upd=s=>{const pr=s.prog,sep=s.sep||0,PA=.18*(s.puff||0),th=.95*(1-sep),N1=1-2*GP;
      // mảnh A: dải i chạy theo u (đầu dải ở u=0, gốc nối thùy trái ở u=1)
      let ar=mA.geometry.attributes.position.array,k=0;for(const [t,i,p,q,sd] of mA.userData.vs){let x,y,z;
        if(t==='f'){const u=p,v=(i+GP+q*N1)/N,j=Math.min(N-1,Math.floor(u*N)),m=Math.min(1,Math.max(0,(pr[j]||0)*N-(N-1-i))),w=sg(i)*HW(Math.sin(Math.PI*u*N))*m;[x,y]=P2(u,v);z=sd*(1.5*h+.5*h*w+PA*heartBul(x,y))}
        else{const s2=p*2-1,t2=q*Math.sqrt(Math.max(0,1-s2*s2))*.5;x=-a/2+s2*.5*HA+t2*-HA;y=a/2+s2*.5*HA+t2*HA;z=sd*(1.5*h+PA*heartBul(x,y))}
        ar[k++]=x-sep*.42;ar[k++]=y+sep*.08;ar[k++]=z-sep*.06}
      // mảnh B: dải j chạy theo v từ gốc (v=1, thùy phải) xuống đầu dải (v=0); phần chưa luồn vểnh lên khỏi mặt đan
      ar=mB.geometry.attributes.position.array;k=0;for(const [t,j,p,q,sd] of mB.userData.vs){let x,y,z;
        if(t==='f'){const u=(j+GP+q*N1)/N,kj=pr[j]||0,sl=p;if(sl<=kj){const v=1-sl,w=-sg(j)*HW(Math.sin(Math.PI*v*N));[x,y]=P2(u,v);z=sd*(1.5*h+.5*h*w+PA*heartBul(x,y))}
          else{const e=sl-kj,v0=1-kj,[x0,y0]=P2(u,v0);[x,y]=P2(u,v0-e*Math.cos(th));z=e*Math.sin(th)+sd*1.5*h+PA*heartBul(x0,y0)}}
        else{const s2=p*2-1,t2=q*Math.sqrt(Math.max(0,1-s2*s2))*.5;x=a/2-s2*.5*HA+t2*HA;y=a/2+s2*.5*HA+t2*HA;z=sd*(1.5*h+PA*heartBul(x,y))}
        ar[k++]=x+sep*.42;ar[k++]=y+sep*.08;ar[k++]=z+sep*.06}
      for(const m of [mA,mB]){m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere()}};
    upd(st||{prog:Array(N).fill(1),sep:0,puff:1});
    const hd=new THREE.Mesh(new THREE.TorusGeometry(.17,.022,6,24,Math.PI),xmat(HH[hi==null?0:hi][1]));hd.position.y=.72;hd.visible=hi!=null;g.add(hd);g.userData.handle=hd;
    g.scale.setScalar(sc0||.18);g.redraw=upd;g.userData.dyn=1;return g}
  const FIRE_ROOM=xRoom({k:'fire',x:570,W:7.1,D:7.1,WH:3.3,name:'Nhà Gỗ Lò Sưởi',icon:'🔥',camY:2.3,li:9,label:'🔥 Vào Nhà Gỗ Lò Sưởi',
    msg:'🔥 Nhà Gỗ Lò Sưởi · chạm giỏ giấy cạnh ghế bành để đan trái tim, chạm ghế bên phải để ngồi nghỉ · 🚪 Ra cửa để ra ngoài',sitMsg:'🔥 Ngồi bên lò sưởi. Củi tí tách, hơi ấm lan dần lên hai bàn tay.',
    q:'Ngồi xuống bên lửa. Bạn muốn làm gì?',how:['Chạm giỏ giấy cạnh ghế bành bên trái để đan trái tim giấy','Chạm ghế bành bên phải để ngồi nghỉ, nghe lửa','Đan xong có thể treo trái tim lên cây thông nhỏ trong phòng hoặc cất vào Túi An Yên'],
    build(R,g){const W=R.W,D=R.D,M=(...a)=>xM(g,...a),B=XG.box;
      xShell(R,g,{RH:2.2,floor:'#b07a4a',wall:'#c48c58',wain:'#7a4a2c',wainH:1,trim:'#5e3a22',planks:'#a87446',ceil:'#d2a46c',beam:'#6e4a30',frame:'#5e3a22',door:'#6e4a30',doorL:'#5a3a24',gable:'#c48c58',
        floorFx:M=>{for(let i=1;i<12;i++)M(B,'#9a6a40',-W/2+i*W/12,.002,0,.02,.006,D)},wins:[['f',-2.33,1.3,1.2,1.15],['f',2.33,1.3,1.2,1.15],['l',-1.65,1.3,.9,1.0],['l',1.65,1.3,.9,1.0],['r',-2.1,1.3,.9,1.0]]});
      // thảm tròn bện đỏ kem giữa phòng (phẳng, đi qua được)
      [[1.7,'#8e2a28'],[1.5,'#efe2c8'],[1.3,'#b8322c'],[1.08,'#efe2c8'],[.86,'#8e2a28'],[.6,'#d9b26a'],[.36,'#b8322c']].forEach(([r,c],i)=>M(XG.cyl,c,0,.005+i*.002,-.3,r,.01,r*.86));
      // lò sưởi đá giữa vách sau, bệ lửa, mặt kệ gỗ sồi, ống khói lên tận nóc
      const FZ=-D/2+.4;for(let r=0;r<6;r++)for(let i=0;i<6;i++){const c=['#8e8a84','#a29d94','#7d7973','#968f86'][(r*3+i)%4];M(B,c,-1.05+i*.42+(r%2)*.1,.12+r*.24,FZ+.02,.4,.22,.74)}
      M(B,'#2a1d16',0,.52,FZ+.25,1.2,.86,.36);M(B,'#3a2a20',0,.08,FZ+.42,1.3,.06,.5);M(B,'#a8a39a',0,.03,FZ+.95,3,.06,.85);
      M(B,'#8a5a34',0,1.5,FZ+.1,2.9,.14,.95);M(B,'#8e8a84',0,2.4+.9,FZ-.05,1.6,3.6,.6);
      for(const [lx,lz,ry] of [[-.25,0,.3],[.22,.05,-.4],[0,.1,1.4]])M(XG.cyl,'#5a3a22',lx,.2,FZ+.3+lz,.07,.7,.07,Math.PI/2,ry);
      R.fl=[];{const fg=new THREE.Group();fg.userData.dyn=1;g.add(fg);for(const [lx,h,c] of [[-.2,.42,'#ff9a3a'],[.05,.55,'#ffb85a'],[.25,.38,'#ff8a2a'],[0,.3,'#ffe08a']]){const f=xM(fg,XG.cone,c,lx,.3+h/2,FZ+.32,.12,h,.12,0,0,0,{basic:1});f.userData.h=h;R.fl.push(f)}}
      R.light=xLight(g,'#ffb060',9,9,0,.9,FZ+.9);xLight(g,'#ffd9a0',5,10,0,3.1,0);
      // trên mặt kệ: nến, dây lá thông quả đỏ, hai chiếc tất len
      for(const [lx,h] of [[-1.15,.26],[-.95,.18],[1.05,.22]]){M(XG.cyl,'#f4ece0',lx,1.57+h/2,FZ+.1,.05,h,.05);M(XG.sph,'#ffcf6a',lx,1.6+h+.03,FZ+.1,.025,.05,.025,0,0,0,{basic:1})}
      for(let i=0;i<19;i++){const t=i/18,lx=-1.4+t*2.8;M(XG.sph,'#2f5a3a',lx,1.48-Math.sin(t*Math.PI)*.2,FZ+.6,.08,.07,.08);if(i%3===1)M(XG.sph,'#c8323a',lx,1.44-Math.sin(t*Math.PI)*.2,FZ+.66,.035,.035,.035)}
      for(const sx of [-.55,.55]){M(B,sx<0?'#b8322c':'#f1e7d6',sx,1.2,FZ+.6,.2,.38,.06);M(B,sx<0?'#f1e7d6':'#b8322c',sx+.07,1.02,FZ+.6,.3,.14,.06);M(B,'#f1e7d6',sx,1.36,FZ+.6,.24,.08,.07)}
      // giỏ củi cạnh lò
      M(XG.cyl,'#8a6a3e',1.62,.24,-D/2+.55,.32,.48,.32);for(let i=0;i<5;i++)M(XG.cyl,'#7a4c2c',1.52+(i%3)*.1,.5+(i>2?.1:0),-D/2+.45+(i%2)*.18,.06,.5,.06,Math.PI/2,i*.7);
      // hai ghế bành quay về phía lửa; bên trái là chỗ đan trái tim (bàn nhỏ, giỏ giấy), bên phải để ngồi nghỉ (bàn nhỏ, ly cacao)
      const aL=Math.atan2(.94,-.34),aR=Math.atan2(-.94,-.34),sL=xArmchair(g,-2.15,-1.55,aL,'#8e3a32','#a8483e'),sR=xArmchair(g,2.15,-1.55,aR,'#3f5e4a','#4c6e58');
      for(const sx of [-1,1]){const tx=sx*3.05,tz=-.55;M(XG.cyl,'#6e4a30',tx,.6,tz,.36,.04,.36);M(XG.cyl,'#5a3a24',tx,.3,tz,.05,.58,.05);M(XG.cyl,'#5a3a24',tx,.02,tz,.22,.04,.22)}
      {const bx=-3.05,bz=-.55;M(XG.cyl,'#b08a56',bx,.75,bz,.2,.26,.2);M(XG.cyl,'#7a5a34',bx,.88,bz,.205,.02,.205);const SC=['#c8323a','#f4eee4','#2f6a45','#e0b44a','#e48aa0','#3e6fa8'];for(let i=0;i<9;i++){const an=i*.7;M(B,SC[i%6],bx+Math.cos(an)*.1,.98,bz+Math.sin(an)*.1,.03,.26,.012,.25*Math.sin(i),an,.25*Math.cos(i))}
        M(B,'#9aa0a8',bx+.18,.63,bz+.2,.16,.01,.03,0,.6);M(B,'#b8322c',bx+.1,.63,bz+.24,.05,.012,.05,0,.6)}
      {const tx=3.05,tz=-.55;M(XG.cyl,'#f1e7d6',tx-.05,.68,tz+.05,.06,.12,.06);M(XG.cyl,'#7a4a2c',tx-.05,.735,tz+.05,.052,.01,.052)}
      R.seats=[sR,sL];R.seats[0].hit=(()=>{const m=new THREE.Mesh(XG.box,new THREE.MeshBasicMaterial({visible:false}));m.position.set(2.3,.6,-1.5);m.scale.set(1.3,1.3,1.3);m.userData.dyn=1;g.add(m);return m})();
      xSpot(R,g,'heart',-2.55,.7,-1.05,1.9,1.4,2.1,sL.ax,sL.az,aL);
      // cây thông nhỏ góc phải trước: chỗ treo trái tim đã đan
      {const tx=2.65,tz=2.55;M(XG.cyl,'#8a5a34',tx,.2,tz,.3,.4,.3);M(XG.cyl,'#5a3a22',tx,.55,tz,.06,.4,.06);[[.62,.9,.75],[.5,.85,1.35],[.36,.7,1.85],[.2,.55,2.25]].forEach(([r,h,y])=>M(XG.cone,'#2f5a40',tx,y,tz,r,h,r));
        M(XG.sph,'#ffd76a',tx,2.58,tz,.07,.07,.07,0,0,0,{basic:1});for(let i=0;i<16;i++){const yy=.75+i*.1,an=i*2.4,rr=.62-(yy-.7)*.32;M(XG.sph,i%2?'#ffd99a':'#ffefc4',tx+Math.cos(an)*rr,yy,tz+Math.sin(an)*rr,.025,.025,.025,0,0,0,{basic:1})}
        const hg=new THREE.Group();hg.userData.dyn=1;g.add(hg);R.treeG=hg;R.treeAt=[tx,tz]}
      // kệ sách vách phải, ghế ngồi cửa sổ vách trước bên trái, đèn tường
      {const bx=3.35,bz=.65;M(B,'#6e4a30',bx,1,bz,.36,2,1.2);for(let r=0;r<4;r++){M(B,'#5a3a24',bx-.02,.25+r*.5,bz,.34,.04,1.16);let z0=bz-.52;while(z0<bz+.5){const wd=.06+((z0*97)%1+1)%1*.06,hh=.3+((z0*53)%1+1)%1*.12;M(B,['#8e2a28','#2f5a40','#d9b26a','#3e5a7a','#efe2c8'][Math.floor(Math.abs(z0*41))%5],bx-.05,.27+r*.5+hh/2,z0+wd/2,.24,hh,wd);z0+=wd+.01}}}
      {const wx=-2.33,wz=D/2-.32;M(B,'#6e4a30',wx,.22,wz,1.5,.44,.5);M(B,'#b8322c',wx,.48,wz,1.44,.08,.46);M(B,'#efe2c8',wx-.45,.62,wz+.1,.35,.25,.12,.2);M(B,'#2f5a40',wx+.45,.62,wz+.1,.35,.25,.12,-.2)}
      for(const [lx,lz] of [[-W/2+.1,0],[W/2-.1,-.8]]){M(B,'#2c2620',lx,2.25,lz,.12,.3,.2);M(XG.sph,'#ffd08a',lx+(lx<0?.1:-.1),2.25,lz,.07,.09,.07,0,0,0,{basic:1})}
      // vòng lá thông trên cửa, dây trái tim giấy trên cửa sổ trước
      M(XG.tor,'#2f5a40',0,2.65,D/2-.12,.32,.32,.9);M(XG.sph,'#c8323a',0,2.4,D/2-.14,.06,.06,.04);
      R.obs=[[-1.6,1.6,-3.6,-2.65],[1.25,2.0,-3.6,-2.75],[-2.8,-1.55,-2.25,-.95],[1.55,2.8,-2.25,-.95],[-3.55,-2.6,-1.0,-.1],[2.6,3.55,-1.0,-.1],[2.0,3.55,1.9,3.55],[-3.15,-1.5,2.95,3.55],[3.05,3.55,0,1.3]];
      xTreeHearts(R)},
    tick(R,dt,t){}});
  FIRE_ROOM.items=[{icon:'❤️',t:'Đan trái tim giấy',s:'Khoảng 1 phút · chọn màu giấy, số dải, quai treo',go:()=>xGoSpot(FIRE_ROOM,'heart')},{icon:'🪑',t:'Chỉ ngồi nghỉ bên lò sưởi',s:'Nghe củi tí tách, không cần làm gì',go:()=>xGoSeat(FIRE_ROOM,0)}];
  /* cây thông trong phòng giữ tối đa 12 trái tim đã treo (localStorage xyHearts) */
  function xTreeHearts(R){const g=R.treeG;if(!g)return;while(g.children.length)g.remove(g.children[0]);const L=xLS('xyHearts',[]).slice(-12),[tx,tz]=R.treeAt;
    L.forEach((h,i)=>{const yy=.95+(i%6)*.22,an=Math.atan2(-tz,-tx)+((i*1.7)%3-1)*.7,rr=.6-(yy-.7)*.32+.05,o=heartObj(h.c,h.n,h.h,null,.075);o.position.set(tx+Math.cos(an)*rr,yy,tz+Math.sin(an)*rr);o.lookAt(R.x+tx+Math.cos(an)*3,R.y+yy,R.z+tz+Math.sin(an)*3);g.add(o)})}
  FIRE_ROOM.start=function(id){const R=FIRE_ROOM;if(id!=='heart')return;xSitIn(R,1);const s=R.seats[1],f=[Math.sin(s.a),Math.cos(s.a)],wp=[s.px+f[0]*.62,1.12,s.pz+f[1]*.62];
    R.cam={p:[s.px-f[0]*.12,1.34,s.pz-f[1]*.12],l:[wp[0],wp[1]-.02,wp[2]]};me.visible=false;/* nhìn như chính mình đang ngồi đan: trái tim trước mặt, lửa và phòng phía sau */
    const A={ci:0,n:1,hi:0,step:'pick',j:0,prog:[],anim:0,obj:null};R.act=A;
    const pick=()=>xPan('<p class="xt">❤️ <b>Đan trái tim giấy</b> · chọn giấy rồi bắt đầu</p>'+xChips('c',HC.map(c=>xSw(c[1],c[2])+c[0]),A.ci,'Màu giấy')+xChips('n',HN.map(n=>n[1]),A.n,'Số dải')+xChips('h',HH.map(h=>xSw(h[1])+h[0]),A.hi,'Quai treo')+'<div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="go">Bắt đầu đan</button></div>');
    const ST=()=>({prog:A.prog,sep:A.sep,puff:A.puff});
    const show=()=>{if(A.obj)R.g.remove(A.obj);const N=HN[A.n][0];if(A.step==='pick'){A.prog=Array(N).fill(0);A.sep=1;A.puff=0}A.obj=heartObj(A.ci,N,A.step==='done'?A.hi:null,ST(),.17);A.obj.position.set(...wp);A.obj.rotation.y=s.a+Math.PI;A.obj.rotation.x=-.25;R.g.add(A.obj)};
    /* thứ tự dải B thứ j đi qua các dải mảnh A: so le luồn vào giữa dải và ôm ra ngoài dải */
    const patt=j=>{const N=HN[A.n][0],o=[];for(let i=N-1;i>=0;i--)o.push((i+j)%2?'ôm ngoài':'luồn vào');return o.join(' · ')};
    const weaveTxt=()=>{const N=HN[A.n][0],j=Math.min(A.j,N-1);xPan('<p class="xt">❤️ Dải thứ <b>'+(j+1)+'/'+N+'</b> của mảnh '+HC[A.ci][0].split(' · ')[1]+': '+patt(j)+'</p><p class="xb">Hít vào luồn vào, thở ra kéo nhẹ cho khít</p><div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="weave"'+(A.anim?' disabled':'')+'>Luồn dải</button></div>')};
    const run=(type,ms)=>{A.anim=type;A.ms=ms;A.t0=performance.now()};
    const weave=()=>{const N=HN[A.n][0];if(A.step!=='weave'||A.anim||A.j>=N)return;run('weave',3200);const pe=box.querySelector('.sn-pan .xb');if(pe){pe.textContent='Hít vào… mở vòng dải, luồn qua';pe.className='xb in'}const b=box.querySelector('[data-x="weave"]');if(b)b.disabled=true;
      setTimeout(()=>{const p2=box.querySelector('.sn-pan .xb');if(p2&&A.anim==='weave'){p2.textContent='Thở ra… kéo nhẹ cho khít';p2.className='xb out'}},1600)};
    const puff=()=>{if(A.step!=='puff'||A.anim)return;run('puff',2200);xPan('<p class="xt">❤️ Bóp nhẹ hai bên cho trái tim phồng lên</p><p class="xb out">Thở ra… trái tim mở thành chiếc giỏ nhỏ</p>')};
    A.tick=()=>{if(!A.anim||!A.obj)return;const N=HN[A.n][0],k0=Math.min(1,(performance.now()-A.t0)/A.ms),k=k0*k0*(3-2*k0);
      if(A.anim==='join')A.sep=1-k;else if(A.anim==='weave')A.prog[A.j]=k;else if(A.anim==='puff')A.puff=k;A.obj.redraw(ST());if(k0<1)return;
      const ty=A.anim;A.anim=0;
      if(ty==='join')weaveTxt();
      else if(ty==='weave'){A.j++;if(A.j>=N){A.step='puff';xPan('<p class="xt">❤️ Đan xong cả '+N+' dải. Trái tim còn dẹt, chạm để làm phồng lên</p><div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="puff">Làm phồng</button></div>')}else weaveTxt()}
      else if(ty==='puff'){A.step='handle';xPan('<p class="xt">❤️ Trái tim đã phồng, thành chiếc giỏ nhỏ. Chạm để gắn quai treo</p><div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="handle">Gắn quai treo</button></div>')}};
    const finish=()=>{A.step='done';const hd=A.obj.userData.handle;hd.material=xmat(HH[A.hi][1]);hd.visible=true;hd.scale.setScalar(.01);const t0=performance.now(),grow=()=>{const k=Math.min(1,(performance.now()-t0)/700);hd.scale.setScalar(.01+k*.99);if(k<1)requestAnimationFrame(grow)};grow();
      xPan('');caption('❤️ Trái tim giấy đã xong. Hơi ấm của lửa, sự kiên nhẫn của đôi tay.',4000);
      setTimeout(()=>{if(R.act!==A)return;const N=HN[A.n][0],nm=HC[A.ci][0];
        xReview({title:'❤️ Trái tim giấy của bạn',obj:heartObj(A.ci,N,A.hi,null,1),tilt:.1,line:'Giấy '+nm.toLowerCase()+' · '+HN[A.n][1].toLowerCase()+' · '+HH[A.hi][0].toLowerCase(),sub:'Ở Đan Mạch, mỗi nhà đan trái tim giấy rồi treo lên cây thông đêm Giáng sinh.',
          quote:'Mang Yên về: hôm nay, làm một việc nhỏ bằng tay, thật chậm.',bag:{kind:'paperheart',label:'Trái tim giấy '+nm.toLowerCase(),data:{c:A.ci,n:N,h:A.hi,where:'Nhà Gỗ Lò Sưởi'}},
          extra:[{t:'🎄 Treo lên cây thông trong phòng',done:'✓ Đã treo lên cây',go:()=>{const L=xLS('xyHearts',[]);L.push({c:A.ci,n:N,h:A.hi});xSave('xyHearts',L.slice(-12));xTreeHearts(R);return 'Trái tim đã treo trên cây thông góc phòng, lần sau vào vẫn còn.'}}],
          close:()=>A.end()})},1300)};
    A.end=cancel=>{if(A.obj){R.g.remove(A.obj);A.obj=null}xPan('');R.cam=null;me.visible=true;if(R.act===A)R.act=null;if(!cancel)caption(R.sitMsg,5000)};
    A.on=(k,b)=>{const [key,i]=k.split(':');if(key==='stop'){A.end(true);caption('Bạn dừng đan. Cứ ngồi nghỉ bên lửa, lúc nào muốn thì chạm giỏ giấy đan tiếp.',4500);return}
      if(A.step==='pick'&&i!=null){if(key==='c')A.ci=+i;if(key==='n')A.n=+i;if(key==='h')A.hi=+i;pick();show();return}
      if(key==='go'){A.step='weave';A.j=0;A.prog=Array(HN[A.n][0]).fill(0);A.sep=1;A.puff=0;show();run('join',1600);xPan('<p class="xt">❤️ Hai mảnh giấy gấp đôi, cắt khe thành '+HN[A.n][0]+' dải. Đặt hai mảnh vuông góc…</p><p class="xb in">Hít vào…</p>');return}
      if(key==='weave'){weave();return}if(key==='puff'){puff();return}if(key==='handle'&&A.step==='handle'&&!A.anim)finish()};
    A.tap=()=>{if(A.anim)return true;if(A.step==='weave')weave();else if(A.step==='puff')puff();else if(A.step==='handle')finish();return true};
    pick();show();caption('❤️ Ngồi xuống ghế bành, giỏ giấy màu bên cạnh. Chọn giấy rồi bắt đầu đan.',4500)};
  // ---------- Tiệm Bánh: Làm bánh gừng (pepparkakor, Thụy Điển) · chỉ làm bánh, không bẻ bánh ----------
  // Ấn khuôn trên tấm bột ở quầy (tối đa 5 chiếc), cho vào lò gạch chờ ba hơi thở, rồi trang trí đường và hạt kẹo; bày lên tủ kính hoặc cất vào Túi An Yên.
  const CK_S=[['man','🧑','Người bánh gừng'],['star','⭐','Ngôi sao'],['heart','❤️','Trái tim'],['tree','🎄','Cây thông'],['house','🏠','Nhà gỗ'],['bell','🔔','Chuông'],['flake','❄️','Bông tuyết'],['moon','🌙','Trăng non']];
  const CK_P=[['line','Viền'],['dots','Chấm bi'],['zig','Zigzag'],['lined','Viền và chấm'],['snow','Hoa văn tuyết'],['none','Để mộc']];
  const CK_C=[['Trắng','#fbf8f2'],['Hồng','#f3b6c4'],['Bạc hà','#bfe6d6'],['Vàng chanh','#f4e1a0']],CK_K=[['Không hạt',null],['Hạt đỏ','#c8323a'],['Hạt vàng','#e8c46a'],['Hạt xanh','#2f8a5a']];
  const CK_RAW=new THREE.Color('#dcae74'),CK_BAKE=new THREE.Color('#a1622f'),CKG={};
  function ckShape(id){const s=new THREE.Shape();const poly=pts=>{pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath()};
    if(id==='star'){const p=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.44:1;p.push([Math.cos(a)*r,Math.sin(a)*r-.08])}poly(p)}
    else if(id==='flake'){const p=[];for(let i=0;i<24;i++){const a=Math.PI/2+i*Math.PI/12,r=[1,.55,.42,.55][i%4];p.push([Math.cos(a)*r,Math.sin(a)*r])}poly(p)}
    else if(id==='heart'){s.moveTo(0,-.9);s.bezierCurveTo(-.35,-.55,-1,-.2,-.95,.3);s.bezierCurveTo(-.9,.8,-.25,.95,0,.5);s.bezierCurveTo(.25,.95,.9,.8,.95,.3);s.bezierCurveTo(1,-.2,.35,-.55,0,-.9)}
    else if(id==='tree')poly([[0,1],[.42,.48],[.25,.48],[.68,-.05],[.45,-.05],[.85,-.6],[.16,-.6],[.16,-.95],[-.16,-.95],[-.16,-.6],[-.85,-.6],[-.45,-.05],[-.68,-.05],[-.25,.48],[-.42,.48]]);
    else if(id==='house')poly([[-.75,-.85],[.75,-.85],[.75,.2],[.92,.2],[.55,.55],[.55,.85],[.35,.85],[.35,.72],[0,.98],[-.92,.2],[-.75,.2]]);
    else if(id==='bell'){s.moveTo(-.8,-.6);s.quadraticCurveTo(-.55,-.35,-.55,.2);s.quadraticCurveTo(-.5,.78,0,.82);s.quadraticCurveTo(.5,.78,.55,.2);s.quadraticCurveTo(.55,-.35,.8,-.6);s.lineTo(.2,-.6);s.quadraticCurveTo(0,-.95,-.2,-.6);s.closePath()}
    else if(id==='moon'){s.absarc(0,0,.95,Math.PI*.35,Math.PI*1.65,false);s.absarc(.42,0,.78,Math.PI*1.25,Math.PI*.75,true);s.closePath()}
    else{/* người bánh gừng */s.moveTo(.15,.36);s.lineTo(.62,.34);s.quadraticCurveTo(.92,.2,.62,.02);s.lineTo(.28,.04);s.lineTo(.32,-.3);s.lineTo(.54,-.82);s.quadraticCurveTo(.42,-1.08,.2,-.92);s.lineTo(0,-.5);
      s.lineTo(-.2,-.92);s.quadraticCurveTo(-.42,-1.08,-.54,-.82);s.lineTo(-.32,-.3);s.lineTo(-.28,.04);s.lineTo(-.62,.02);s.quadraticCurveTo(-.92,.2,-.62,.34);s.lineTo(-.15,.36);s.absarc(0,.62,.3,Math.PI*1.33,Math.PI*-.33,true);s.closePath()}
    return s}
  function ckGeo(id){if(CKG[id])return CKG[id];const sh=ckShape(id),body=new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:2,curveSegments:10}),top=new THREE.ShapeGeometry(sh,10),uv=top.attributes.uv,p=top.attributes.position;
    for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/2.3+.5,p.getY(i)/2.3+.5);return CKG[id]={body,top,pts:sh.getPoints(12)}}
  const inPoly=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c};
  /* vẽ lớp đường trang trí lên canvas 256: khung toạ độ [-1.15,1.15] */
  function ckIcing(cv,c){const g=cv.getContext('2d'),S=cv.width,X=x=>(x/2.3+.5)*S,Y=y=>(.5-y/2.3)*S,{pts}=ckGeo(c.s),pat=CK_P[c.p][0],col=CK_C[c.c][1];g.clearRect(0,0,S,S);if(pat==='none')return;
    g.strokeStyle=col;g.fillStyle=col;g.lineCap='round';g.lineJoin='round';g.shadowColor='rgba(80,40,10,.35)';g.shadowBlur=2;
    const inset=k=>pts.map(p=>[p.x*k,p.y*k+(c.s==='star'?-.03*(1-k):0)]),path=k=>{g.beginPath();inset(k).forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath()};
    const dot=(x,y,r)=>{g.beginPath();g.arc(X(x),Y(y),r*S/2.3,0,7);g.fill()};
    if(pat==='line'||pat==='lined'){g.lineWidth=S*.022;path(.8);g.stroke()}
    if(pat==='dots'||pat==='lined'){const L=inset(pat==='lined'?.55:.72);let acc=0;for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);acc+=d;if(acc>.24){acc=0;dot(a[0],a[1],.05)}}}
    if(pat==='zig'){g.save();path(.84);g.clip();g.lineWidth=S*.02;for(const y0 of [-.5,-.1,.3,.7]){g.beginPath();for(let k=0;k<=12;k++){const x=-1.1+k*.2,y=y0+(k%2?.09:-.09);k?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y))}g.stroke()}g.restore()}
    if(pat==='snow'){g.lineWidth=S*.014;path(.84);g.stroke();g.lineWidth=S*.018;const cy=c.s==='man'?-.2:0,R=c.s==='man'?.22:.38;for(let k=0;k<6;k++){const a=k*Math.PI/3,ex=Math.cos(a)*R,ey=cy+Math.sin(a)*R;g.beginPath();g.moveTo(X(0),Y(cy));g.lineTo(X(ex),Y(ey));
      for(const s2 of [-1,1]){const mx=Math.cos(a)*R*.6,my=cy+Math.sin(a)*R*.6,b=a+s2*.7;g.moveTo(X(mx),Y(my));g.lineTo(X(mx+Math.cos(b)*R*.3),Y(my+Math.sin(b)*R*.3))}g.stroke()}}
    if(c.s==='man'){for(const sx of [-.1,.1])dot(sx,.67,.045);g.lineWidth=S*.016;g.beginPath();g.arc(X(0),Y(.6),.12*S/2.3,.25*Math.PI,.75*Math.PI);g.stroke();if(pat!=='snow')for(const yy of [.2,0,-.2])dot(0,yy,.045);
      if(pat==='line'||pat==='lined'||pat==='zig'){g.lineWidth=S*.016;for(const sx of [-1,1]){g.beginPath();g.moveTo(X(sx*.5),Y(.28));g.lineTo(X(sx*.5),Y(.1));g.stroke();g.beginPath();g.moveTo(X(sx*.36),Y(-.72));g.lineTo(X(sx*.46),Y(-.84));g.stroke()}}}}
  /* một chiếc bánh gừng nằm phẳng (mặt trên quay lên), cỡ thật khoảng 14 cm */
  function cookieObj(c,bake){const G0=ckGeo(c.s),g=new THREE.Group();g.userData.dyn=1;const mt=new THREE.MeshLambertMaterial({color:CK_RAW.clone().lerp(CK_BAKE,bake)});const b=new THREE.Mesh(G0.body,mt);g.add(b);
    const cv=document.createElement('canvas');cv.width=cv.height=256;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const ic=new THREE.Mesh(G0.top,new THREE.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false}));ic.position.z=.262;g.add(ic);
    const cand=new THREE.Group();g.add(cand);g.rotation.x=-Math.PI/2;const w=new THREE.Group();w.add(g);w.scale.setScalar(.07);w.userData.dyn=1;w.userData.ck=c;
    w.setBake=k=>{mt.color.copy(CK_RAW).lerp(CK_BAKE,k)};
    w.setDeco=()=>{ckIcing(cv,c);tx.needsUpdate=true;while(cand.children.length)cand.remove(cand.children[0]);const col=CK_K[c.k][1];if(!col)return;
      const P=G0.pts,cands=c.s==='man'?[[-.38,-.45],[.38,-.45],[0,-.62],[.5,.18],[-.5,.18]]:[[.4,.25],[-.4,.25],[0,-.45],[.45,-.3],[-.45,-.3],[0,.5],[.2,0],[-.2,0]];let n=0;
      for(const [x,y] of cands){if(n>=5||!inPoly(x,y,P)||!inPoly(x*1.25,y*1.25,P))continue;xM(cand,XG.sph,col,x,y,.3,.075,.075,.06);n++}};
    if(c.p!=null)w.setDeco();return w}
  const BAKE_ROOM=xRoom({k:'bakery',x:640,W:8.1,D:7.6,WH:3.4,doorX:2.21,name:'Tiệm Bánh',icon:'🍪',camY:2.35,label:'🍪 Vào Tiệm Bánh',
    msg:'🍪 Tiệm Bánh · chạm quầy bột bên trái để làm bánh gừng, chạm ghế cạnh cửa sổ để ngồi nghỉ · 🚪 Ra cửa để ra ngoài',sitMsg:'🍪 Ngồi bên cửa sổ, ly cacao ấm trong tay. Ngoài kia tuyết rơi chậm.',
    q:'Tiệm Bánh thơm mùi quế. Bạn muốn làm gì?',how:['Chạm quầy bột bên trái để làm bánh gừng: chọn khuôn, ấn bánh, cho vào lò, trang trí','Chạm ghế cạnh cửa sổ bên phải để ngồi nghỉ','Làm xong có thể bày bánh lên tủ kính cạnh cửa hoặc cất vào Túi An Yên'],
    build(R,g){const W=R.W,D=R.D,M=(...a)=>xM(g,...a),B=XG.box;
      xShell(R,g,{RH:2.4,floor:'#efe2c8',wall:'#f3e6cf',wain:'#a8724a',wainH:1.05,trim:'#7a4a2c',ceil:'#e6cfa6',beam:'#8a5a36',frame:'#7a4a2c',door:'#8a5a36',doorL:'#6e4428',gable:'#f3e6cf',doorX:2.21,
        floorFx:M=>{for(let i=0;i<Math.ceil(W/.5);i++)for(let j=0;j<Math.ceil(D/.5);j++)if((i+j)%2)M(B,'#c47a56',-W/2+.25+i*.5,.003,-D/2+.25+j*.5,.5,.006,.5)},
        wins:[['f',-1.87,1.25,2.4,1.45],['r',-2,1.35,.9,1.0],['r',2,1.35,.9,1.0],['l',-1.0,1.85,1.0,.85]]});
      // lò gạch vòm ở vách sau bên phải: bệ gạch, vòm, miệng lò sáng ấm, ống khói, củi dưới bệ, xẻng gỗ dựng bên
      const OX=1.7,OZ=-D/2+.6;R.oven=[OX,OZ];M(B,'#a8543a',OX,.4,OZ,2.2,.8,1.1);for(let r=0;r<4;r++)for(let i=0;i<5;i++)M(B,(r+i)%2?'#b8644a':'#9a4a32',OX-.88+i*.44+(r%2)*.1,.1+r*.2,OZ+.56,.4,.17,.02);
      {const d=new THREE.Mesh(new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),xmat('#b0583e'));d.position.set(OX,.8,OZ-.05);d.scale.set(1.05,.85,.6);g.add(d)}
      M(B,'#8a4430',OX,1.05,OZ+.46,1.2,.5,.12);M(B,'#9a4a32',OX,.79,OZ+.75,1.4,.06,.45);M(XG.cyl,'#1e1410',OX,1.05,OZ+.5,.34,.08,.34,Math.PI/2);
      {const gl=xM(g,XG.cyl,new THREE.MeshBasicMaterial({color:'#ff8a3a',transparent:true,opacity:.55,fog:false}),OX,1.02,OZ+.52,.3,.02,.3,Math.PI/2);gl.userData.dyn=1;R.ovenGlow=gl}
      M(B,'#8e8a84',OX,2.6,OZ-.15,.6,3.4,.5);for(let i=0;i<4;i++)M(XG.cyl,'#7a4c2c',OX-.6+i*.4,.16,OZ+.45,.08,.5,.08,Math.PI/2,Math.PI/2);
      M(B,'#b08a56',OX+1.3,.9,OZ+.3,.12,1.8,.04,0,0,.12);M(B,'#b08a56',OX+1.42,.12,OZ+.3,.3,.02,.24,0,0,.12);
      R.ovenL=xLight(g,'#ff9a4a',1.5,5,OX,1.1,OZ+1.1);xLight(g,'#ffe2b0',5,11,0,3.1,0);xLight(g,'#ffd9a0',3,6,-3,2.6,-1);
      // kệ mở vách sau bên trái: lọ quế, gừng, đường, cân đồng, cây cán bột
      {const sx=-1.25,sz=-D/2+.2;for(const yy of [.9,1.5,2.1])M(B,'#8a5a36',sx,yy,sz,2.2,.05,.36);for(const s of [-1,1])M(B,'#7a4a2c',sx+s*1.1,1.3,sz,.06,1.9,.36);
        const JC=['#c48a4a','#e8d6b0','#a8532c','#d9b26a','#f4ece0','#8a5a34'];for(let r=0;r<3;r++)for(let i=0;i<5;i++){const jx=sx-.85+i*.42,jy=.93+r*.6;M(XG.cyl,'#e6eef2',jx,jy+.12,sz,.08,.24,.08);M(XG.cyl,JC[(i+r*2)%6],jx,jy+.09,sz,.07,.17,.07);M(XG.cyl,'#8a5a36',jx,jy+.25,sz,.085,.03,.085)}
        M(XG.cyl,'#c89a5a',sx+.6,.6,sz+.05,.04,.7,.04,0,0,Math.PI/2)}
      for(let i=0;i<3;i++)M(XG.cyl,'#e8dcc4',-2.9+i*.45,.3,-D/2+.42,.2,.6,.18);/* bao bột */
      // quầy bột dài sát vách trái: mặt gỗ sồi, tấm bột đã cán, cây cán, hộp khuôn, khay nướng, rây bột
      const CX=-W/2+.5,CZ0=-2.7,CZ1=1.0;R.cnt={x:CX,z0:CZ0,z1:CZ1,y:.95};M(B,'#8a5a36',CX,.45,(CZ0+CZ1)/2,.95,.9,CZ1-CZ0);M(B,'#c89a62',CX+.02,.93,(CZ0+CZ1)/2,1.02,.06,CZ1-CZ0+.06);
      for(let z=CZ0+.4;z<CZ1;z+=.9)M(B,'#7a4a2c',CX+.48,.45,z,.02,.7,.75);
      M(B,'#e2b57a',CX+.05,.97,-1.35,.62,.02,.78);R.dough=[CX+.05,-1.35];M(XG.cyl,'#c89a5a',CX+.25,.995,-.82,.035,.62,.035,0,0,Math.PI/2);
      {const bx=CX-.05,bz=-2.2;M(B,'#b8322c',bx,1.0,bz,.4,.1,.32);for(let i=0;i<6;i++)M(XG.tor,'#c8ccd2',bx-.12+(i%3)*.12,1.07,bz-.07+Math.floor(i/3)*.14,.05,.05,.3,Math.PI/2)}
      M(XG.cyl,'#d8d2c4',CX,1.02,-2.6,.12,.1,.12);
      {const tr=new THREE.Group();tr.userData.dyn=1;tr.position.set(CX+.05,.965,-.3);g.add(tr);xM(tr,B,'#4a4a50',0,0,0,.62,.02,.46);for(const s of [-1,1]){xM(tr,B,'#3a3a40',s*.31,.02,0,.02,.04,.46);xM(tr,B,'#3a3a40',0,.02,s*.23,.62,.04,.02)}R.tray=tr;R.trayHome=[CX+.05,.965,-.3]}
      // tủ kính bày bánh dưới cửa sổ trước: bánh quế cuộn, cupcake, ngôi nhà bánh gừng nhỏ; hàng trên cùng chừa chỗ bày bánh của bạn
      {const cx=-1.87,cz=D/2-.45;M(B,'#8a5a36',cx,.45,cz,2.7,.9,.62);M(B,'#c89a62',cx,.92,cz,2.8,.05,.7);const gm=new THREE.MeshLambertMaterial({color:'#dfeef4',transparent:true,opacity:.22,depthWrite:false});
        const gb=xM(g,B,gm,cx,1.22,cz,2.7,.55,.6);gb.userData.dyn=1;M(B,'#c89a62',cx,1.5,cz,2.75,.04,.65);
        for(let i=0;i<6;i++){const bx=cx-1.1+i*.44;M(XG.cyl,'#ffffff',bx,.955,cz,.13,.015,.13);if(i%2){M(XG.cyl,'#c88a4a',bx,1.0,cz,.08,.07,.08);M(XG.sph,'#f2c7d1',bx,1.06,cz,.085,.06,.085)}else{M(XG.cyl,'#b0703a',bx,.99,cz,.1,.05,.1);M(XG.tor,'#8a4a24',bx,1.02,cz,.06,.06,.25,Math.PI/2)}}
        const hx=cx+.95,hz=cz;M(B,'#a1622f',hx,1.64,hz,.28,.22,.22);M(B,'#fbf8f2',hx,1.78,hz-.06,.32,.05,.16,.6);M(B,'#fbf8f2',hx,1.78,hz+.06,.32,.05,.16,-.6);
        const cg=new THREE.Group();cg.userData.dyn=1;g.add(cg);R.caseG=cg;R.caseAt=[cx-.3,1.52,cz]}
      // bàn tròn nhỏ bên cửa sổ vách phải: ly cacao, bánh quế; một ghế để ngồi nghỉ
      {const tx=W/2-.75,tz=-.6;M(XG.cyl,'#8a5a36',tx,.72,tz,.42,.04,.42);M(XG.cyl,'#5a3a24',tx,.36,tz,.05,.7,.05);M(XG.cyl,'#5a3a24',tx,.02,tz,.25,.04,.25);
        M(XG.cyl,'#f1e7d6',tx-.08,.8,tz+.05,.06,.12,.06);M(XG.cyl,'#7a4a2c',tx-.08,.855,tz+.05,.052,.01,.052);M(XG.cyl,'#ffffff',tx+.14,.745,tz-.08,.1,.01,.1);M(XG.tor,'#b0703a',tx+.14,.77,tz-.08,.05,.05,.3,Math.PI/2)}
      const chair=(x,z,a)=>{const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=a;g.add(q);const C=(...p)=>xM(q,...p);C(B,'#8a5a36',0,.46,0,.46,.05,.44);C(B,'#b8322c',0,.5,0,.42,.04,.4);for(const s of [-1,1])for(const t of [-1,1])C(XG.cyl,'#6e4428',s*.19,.23,t*.18,.025,.46,.025);
        C(B,'#8a5a36',0,.88,-.2,.46,.05,.04);for(const s of [-1,1])C(B,'#8a5a36',s*.2,.68,-.2,.04,.4,.04);C(B,'#8a5a36',0,.75,-.2,.36,.03,.02)};
      chair(W/2-1.55,-.6,Math.PI/2);chair(W/2-.75,.25,Math.PI);
      R.seats=[{px:W/2-1.55,pz:-.6,ax:W/2-2.3,az:-.6,a:Math.PI/2,y:.3,hit:(()=>{const m=new THREE.Mesh(B,new THREE.MeshBasicMaterial({visible:false}));m.position.set(W/2-1.1,.6,-.4);m.scale.set(1.6,1.3,1.8);m.userData.dyn=1;g.add(m);return m})()}];
      xSpot(R,g,'bake',CX+.1,.9,-.85,1.5,1.3,3.4,CX+1.25,-1.0,-Math.PI/2);
      // bảng đen thực đơn, đèn thả, dây cờ, chậu thông nhỏ cạnh cửa
      {const c=document.createElement('canvas');c.width=512;c.height=320;const x=c.getContext('2d');x.fillStyle='#24302a';x.fillRect(0,0,512,320);x.strokeStyle='#c89a62';x.lineWidth=18;x.strokeRect(0,0,512,320);x.fillStyle='#f4ece0';x.textAlign='center';
        x.font='600 46px Georgia,serif';x.fillText('Tiệm Bánh',256,70);x.font='32px Georgia,serif';['Bánh gừng · Pepparkakor','Bánh quế cuộn','Cacao nóng'].forEach((t,i)=>x.fillText(t,256,140+i*52));const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
        const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.81),new THREE.MeshLambertMaterial({map:tx}));m.position.set(W/2-.07,1.95,.05+.0);m.rotation.y=-Math.PI/2;m.userData.dyn=1;g.add(m)}
      for(const [lx,lz] of [[-2.6,-1.0],[W/2-.75,-.6],[0,0]]){M(XG.cyl,'#2c2620',lx,R.WH-.2,lz,.008,.5,.008);const sh=xM(g,XG.cone,'#2f5a40',lx,R.WH-.5,lz,.2,.18,.2);sh.userData.dyn=0;M(XG.sph,'#ffe2a0',lx,R.WH-.6,lz,.07,.07,.07,0,0,0,{basic:1})}
      for(let i=0;i<14;i++){const t=i/13,lx=-W/2+.5+t*(W-1),ly=R.WH-.35-Math.sin(t*Math.PI)*.3;M(B,i%2?'#b8322c':'#f4ece0',lx,ly,-D/2+.12,.18,.2,.01,0,0,Math.PI/4)}
      {const px=W/2-.45,pz=D/2-.55;M(XG.cyl,'#8a5a34',px,.18,pz,.22,.36,.22);[[.42,.6,.6],[.32,.55,.98],[.2,.45,1.3]].forEach(([r,h,y])=>M(XG.cone,'#2f5a40',px,y,pz,r,h,r));M(XG.sph,'#ffd76a',px,1.55,pz,.05,.05,.05,0,0,0,{basic:1})}
      R.obs=[[-W/2,CX+.6,CZ0-.2,CZ1+.15],[-2.45,-.05,-D/2,-D/2+.7],[OX-1.25,OX+1.6,-D/2,OZ+1.0],[-3.35,-.4,D/2-.85,D/2],[W/2-2.0,W/2,-1.15,.65],[W/2-.8,W/2,D/2-.85,D/2]];
      xCaseCookies(R)},
    tick(R,dt,t){if(R.ovenGlow){const k=R.bakeK||0;R.ovenGlow.material.opacity=.35+k*.5+Math.sin(t*6)*.05;R.ovenL.intensity=1.5+k*5+Math.sin(t*9)*.3}}});
  BAKE_ROOM.items=[{icon:'🍪',t:'Làm bánh gừng',s:'Khoảng 2 phút · 8 khuôn, 6 kiểu đường, 4 màu, hạt kẹo',go:()=>xGoSpot(BAKE_ROOM,'bake')},{icon:'☕',t:'Chỉ ngồi nghỉ bên cửa sổ',s:'Ly cacao ấm, nhìn tuyết rơi',go:()=>xGoSeat(BAKE_ROOM,0)}];
  /* tủ kính bày tối đa 9 chiếc bánh của bạn (localStorage xyCookies), hàng trên cùng */
  function xCaseCookies(R){const g=R.caseG;if(!g)return;while(g.children.length)g.remove(g.children[0]);const L=xLS('xyCookies',[]).slice(-9),[cx,cy,cz]=R.caseAt;
    L.forEach((c,i)=>{const o=cookieObj(c,1);o.scale.setScalar(.06);o.position.set(cx-1.05+i*.27,cy+.03,cz+(i%2?.08:-.08));o.rotation.y=(i%3-1)*.3;g.add(o)})}
  BAKE_ROOM.start=function(id){const R=BAKE_ROOM;if(id!=='bake')return;const C=R.cnt,[dx,dz]=R.dough,tr=R.tray;
    const A={step:'smell',s:0,list:[],sel:0,stop:null};R.act=A;me.visible=false;
    const camCounter=()=>{R.cam={p:[C.x+1.25,2.05,-.88],l:[C.x+.3,.7,-.88],k:1.05}};camCounter();
    xPan('<p class="xt">🍪 <b>Làm bánh gừng</b></p><p class="xb in">Hít vào…</p><div class="xb2"><button type="button" data-x="stop">Dừng</button></div>');
    caption('🍪 Hít vào thật chậm: mùi quế, mùi gừng, mùi bột ấm…',4500);
    A.stop=xBreath(1,box.querySelector('.sn-pan .xb'),null,()=>{if(R.act===A)cut()});
    const cutPan=()=>xPan('<p class="xt">🍪 Chọn khuôn rồi chạm tấm bột để ấn · <b>'+A.list.length+'/5</b> chiếc</p>'+xChips('s',CK_S.map(s=>s[1]+' '+s[2]),A.s)+'<div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" data-x="press"'+(A.list.length>=5?' disabled':'')+'>Ấn khuôn</button><button type="button" class="sn-gold" data-x="oven"'+(A.list.length?'':' disabled')+'>Cho vào lò</button></div>');
    const cut=()=>{A.step='cut';cutPan()};
    const slot=i=>[[-.2,-.13],[.2,-.13],[0,0],[-.2,.13],[.2,.13]][i];/* 02/12 (người dùng dặn): tối đa 5 chiếc */
    const press=()=>{if(A.step!=='cut'||A.list.length>=5||A.busy)return;A.busy=1;const c={s:CK_S[A.s][0],p:null,c:0,k:0},cutter=new THREE.Mesh(new THREE.ExtrudeGeometry(ckShape(c.s),{depth:.6,bevelEnabled:false,curveSegments:8}),new THREE.MeshLambertMaterial({color:'#c8ccd2',transparent:true,opacity:.85}));
      cutter.rotation.x=-Math.PI/2;cutter.scale.setScalar(.07);cutter.position.set(dx,1.25,dz);cutter.userData.dyn=1;R.g.add(cutter);const t0=performance.now();
      const anim=()=>{const k=(performance.now()-t0)/900;cutter.position.y=1.25-Math.sin(Math.min(1,k)*Math.PI)*.27;if(k<1){requestAnimationFrame(anim);return}R.g.remove(cutter);
        const o=cookieObj(c,0);const [sx,sz]=slot(A.list.length);o.position.set(sx,.012,sz);tr.add(o);A.list.push({c,o});A.busy=0;if(R.act===A)cutPan()};anim()};
    const toOven=()=>{if(!A.list.length||A.step!=='cut')return;A.step='walk';xPan('<p class="xt">🍪 Mang khay bánh tới lò…</p>');R.cam=null;me.visible=true;tr.visible=false;const [OX,OZ]=R.oven;
      xWalk(R,OX,OZ+1.55,Math.PI,()=>{if(R.act!==A)return;me.visible=false;tr.visible=true;tr.position.set(OX,.83,OZ+.74);tr.scale.setScalar(.9);R.cam={p:[OX+.3,1.6,OZ+1.8],l:[OX,.92,OZ+.62]};A.step='bake';
        xPan('<p class="xt">🔥 Chờ bánh chín trong ba hơi thở</p><p class="xb in">Hít vào…</p><div class="xb2"><button type="button" data-x="stop">Dừng</button></div>');const t0=performance.now(),T=6*2400;
        A.tick=()=>{const k=Math.min(1,(performance.now()-t0)/T);R.bakeK=Math.sin(k*Math.PI)*.8+.2*k;for(const q of A.list)q.o.setBake(Math.min(1,k*1.15))};
        A.stop=xBreath(3,box.querySelector('.sn-pan .xb'),null,()=>{if(R.act!==A)return;A.tick=null;R.bakeK=0;for(const q of A.list)q.o.setBake(1);caption('🍪 Bánh chín vàng nâu, mùi gừng thơm lan khắp tiệm.',4000);back()})})};
    const back=()=>{A.step='walk';R.cam=null;me.visible=true;tr.visible=false;xPan('<p class="xt">🍪 Mang bánh về quầy để trang trí…</p>');const s=R.spots[0];
      xWalk(R,s.ax,s.az,s.a,()=>{if(R.act!==A)return;tr.visible=true;tr.position.set(...R.trayHome);tr.scale.setScalar(1);me.visible=false;const [x,y,z]=R.trayHome;R.cam={p:[x+.5,y+.72,z],l:[x+.14,y-.22,z]};A.step='decor';A.sel=0;for(const q of A.list){q.c.p=0;q.o.setDeco()}decPan()})};
    /* 02/12 (người dùng dặn): trang trí lần lượt từng chiếc, máy quay ghé sát chiếc đang làm, xong chiếc này mới sang chiếc sau */
    const decPan=()=>{const q=A.list[A.sel],n=A.list.length,last=A.sel>=n-1,em=CK_S.find(s=>s[0]===q.c.s);xPan('<p class="xt">✨ Trang trí '+(n>1?'bánh <b>'+(A.sel+1)+'/'+n+'</b> · ':'')+em[1]+' '+em[2]+'</p>'+xChips('p',CK_P.map(p=>p[1]),q.c.p,'Đường vẽ')+xChips('c',CK_C.map(c=>xSw(c[1])+c[0]),q.c.c,'Màu đường')+xChips('k',CK_K.map(k=>(k[1]?xSw(k[1]):'')+k[0]),q.c.k,'Hạt kẹo')+'<div class="xb2"><button type="button" data-x="stop">Dừng</button>'+(A.sel>0?'<button type="button" data-x="prev">← Bánh trước</button>':'')+(last?'<button type="button" class="sn-gold" data-x="fin">Xong, bày ra đĩa</button>':'<button type="button" class="sn-gold" data-x="next">Bánh tiếp theo →</button>')+'</div>');hilite()};
    const hilite=()=>{A.list.forEach((q,i)=>{q.o.position.y=.012+(i===A.sel&&A.list.length>1?.02:0)});const o=A.list[A.sel].o,v=R.g.worldToLocal(o.getWorldPosition(new THREE.Vector3()));R.cam={p:[v.x+.3,v.y+.4,v.z],l:[v.x+.1,v.y,v.z],k:.55}};
    const fin=()=>{A.step='done';xPan('');const cs=A.list.map(q=>Object.assign({},q.c)),names=cs.map(c=>CK_S.find(s=>s[0]===c.s)[2].toLowerCase());
      const plate=new THREE.Group();xM(plate,XG.cyl,'#ffffff',0,0,0,.2,.012,.2);xM(plate,XG.tor,'#d9c7a6',0,.008,0,.19,.19,.12,Math.PI/2);cs.forEach((c,i)=>{const o=cookieObj(c,1),an=i/cs.length*Math.PI*2;const rr=cs.length>3?.118:.095;o.scale.setScalar(cs.length>3?.058:.068);o.position.set(cs.length>1?Math.cos(an)*rr:0,.012+i*.004,cs.length>1?Math.sin(an)*rr*.93:0);o.rotation.y=an;plate.add(o)});
      xReview({title:'🍪 Mẻ bánh gừng của bạn',obj:plate,tilt:.75,line:cs.length===1?'Bánh gừng '+names[0]:cs.length+' bánh gừng: '+names.join(', '),sub:'Ở Thụy Điển, cả nhà cùng nướng pepparkakor trong những ngày trước Giáng sinh.',
        quote:'Mang Yên về: hôm nay, ăn một món thật chậm và để ý mùi vị của nó.',bag:{kind:'gingerbread',label:cs.length===1?'Bánh gừng '+names[0]:cs.length+' bánh gừng',data:{cookies:cs,where:'Tiệm Bánh'}},
        extra:[{t:'🧁 Bày lên tủ kính',done:'✓ Đã bày lên tủ kính',go:()=>{const L=xLS('xyCookies',[]);xSave('xyCookies',L.concat(cs).slice(-9));xCaseCookies(R);return 'Bánh của bạn nằm trên hàng trên cùng của tủ kính cạnh cửa sổ.'}}],close:()=>A.end()})};
    A.end=cancel=>{if(A.stop)A.stop();A.tick=null;R.bakeK=0;for(const q of A.list)tr.remove(q.o);A.list=[];tr.visible=true;tr.position.set(...R.trayHome);tr.scale.setScalar(1);xPan('');R.cam=null;me.visible=true;R.arrive=null;if(R.act===A)R.act=null;if(cancel)P.dest=null};
    A.on=(k)=>{const [key,i]=k.split(':');if(key==='stop'){A.end(true);caption('Bạn dừng làm bánh. Lúc nào muốn thì chạm quầy bột làm lại nhé.',4000);return}
      if(A.step==='cut'){if(key==='s'){A.s=+i;cutPan()}else if(key==='press')press();else if(key==='oven')toOven();return}
      if(A.step==='decor'){const q=A.list[A.sel];if(key==='next'){A.sel=Math.min(A.list.length-1,A.sel+1);decPan();return}if(key==='prev'){A.sel=Math.max(0,A.sel-1);decPan();return}if(key==='p')q.c.p=+i;else if(key==='c')q.c.c=+i;else if(key==='k')q.c.k=+i;else if(key==='fin'){fin();return}q.o.setDeco();decPan()}};
    A.tap=()=>{if(A.step==='cut'){const h=ray.intersectObject(R.spots[0].hit,false)[0];if(h)press();return true}
      if(A.step==='decor')return true;return true}};
  // ---------- Xưởng Quà Tặng: Kết ngôi sao rơm (halmstjärna, Thụy Điển) · Gói quà kèm câu thơ vui (julklappsrim) ----------
  // Bàn rơm vách trái, bàn gói quà vách phải, ghế cửa sổ vách sau; giữa phòng chỉ có tấm thảm phẳng để đi lại.
  const SS_T=[['Sao 8 cánh',4,0],['Sao 12 cánh',6,0],['Sao kép 16 cánh',8,1],['Bông tuyết rơm',6,2]];
  const SS_R=[['Rơm mộc',['#e3c272','#d6b35c','#ecd38c']],['Rơm sáng',['#f2e2a8','#e8d390','#f7edc4']],['Rơm xen đỏ',['#e3c272','#b8322c','#ecd38c']]];
  const SS_C=[['Chỉ đỏ','#c0262c'],['Chỉ trắng','#f4eee4'],['Chỉ vàng kim','#d9b26a'],['Chỉ xanh thông','#2f6a45']];
  const SS_E=[['Cắt nhọn','pt'],['Đuôi én','sw'],['Để thẳng','st']];
  /* một ngôi sao rơm phẳng, bán kính 1 (nhân scale), mặt quay về +z; st={n: số cọng đã đặt, tie: 0..1, cut: 0..1, loop} */
  function strawObj(c,sc0){const g=new THREE.Group(),T=SS_T[c.t],cols=SS_R[c.r][1],tc=SS_C[c.c][1],E=SS_E[c.e][1],B=XG.box,list=[];
    const n=T[1],mode=T[2],an=[];if(mode===1){for(let i=0;i<4;i++)an.push([i*Math.PI/4,2]);for(let i=0;i<4;i++)an.push([Math.PI/8+i*Math.PI/4,1.45])}else for(let i=0;i<n;i++)an.push([i*Math.PI/n,2]);
    an.forEach(([a,L],i)=>{const q=new THREE.Group();q.rotation.z=a;q.position.z=i*.022;g.add(q);const col=cols[i%3];const s=xM(q,B,col,0,0,0,L*1.08,.085,.02);
      for(const sd of [-1,1]){if(E==='pt')xM(q,XG.cone,col,sd*(L/2+.05),0,0,.0425,.1,.01,0,0,-sd*Math.PI/2);else if(E==='sw')for(const o of [-1,1])xM(q,B,col,sd*(L/2+.035),o*.026,0,.07,.03,.02,0,0,sd*o*.5)}
      for(let k=1;k<q.children.length;k++)q.children[k].visible=false;q.userData={s,L,a,tips:q.children.slice(1)};list.push(q)});
    const zt=an.length*.022+.01,tie=new THREE.Group();g.add(tie);xM(tie,XG.tor,tc,0,0,zt,.17,.17,.5);an.forEach(([a])=>{for(const sd of [-1,1])xM(tie,B,tc,Math.cos(a)*sd*.2,Math.sin(a)*sd*.2,zt,.03,.14,.012,0,0,a)});
    if(mode===2)for(let i=0;i<n*2;i++){const a0=i*Math.PI/n,a1=a0+Math.PI/n,r=.58,x0=Math.cos(a0)*r,y0=Math.sin(a0)*r,x1=Math.cos(a1)*r,y1=Math.sin(a1)*r;xM(tie,B,tc,(x0+x1)/2,(y0+y1)/2,zt,Math.hypot(x1-x0,y1-y0),.022,.012,0,0,Math.atan2(y1-y0,x1-x0))}
    if(mode===1)for(let i=0;i<8;i++){const a=i*Math.PI/4,r=.42;xM(tie,B,tc,Math.cos(a)*r,Math.sin(a)*r,zt,.02,.1,.012,0,0,a)}
    const loop=xM(g,XG.tor,tc,0,1.16,0,.14,.16,.3);loop.visible=false;
    g.set=st=>{list.forEach((q,i)=>{const on=i<st.n;q.visible=on;const k=st.cut||0;q.userData.s.scale.x=q.userData.L*(1.08-.08*k);for(const t of q.userData.tips)t.visible=k>=1;
        if(on&&st.anim!=null&&i===st.n-1){const u=st.anim;q.rotation.z=q.userData.a+(1-u)*.9;q.position.set((1-u)*.9,(1-u)*.5,i*.022+(1-u)*.3)}else{q.rotation.z=q.userData.a;q.position.set(0,0,i*.022)}});
      tie.visible=st.tie>0;tie.scale.setScalar(st.tie>0?.3+.7*st.tie:1);loop.visible=!!st.loop};
    g.userData.total=an.length;g.scale.setScalar(sc0||.12);g.userData.dyn=1;g.set({n:an.length,tie:1,cut:1,loop:true});return g}
  const GW_B=[['Hộp vuông',[.24,.22,.24]],['Hộp dẹt',[.36,.1,.26]],['Hộp tròn',[.13,.2,0]]];
  const GW_P=['Sọc kẹo đỏ trắng','Chấm bi xanh đêm','Kraft hoa tuyết','Đỏ sao vàng','Ô vuông xanh thông','Giấy báo cũ (tái chế)'];
  const GW_R=[['Ruy băng đỏ','#c0262c'],['Ruy băng vàng kim','#d9b26a'],['Dây gai, nhánh thông','#b59a72'],['Ruy băng xanh','#2f6a45']];
  /* 02/12 (người dùng dặn): viết lại thành lục bát, có vần, ấm áp, hài nhẹ */
  const GW_Q=[['Đừng lắc, đừng ngó qua khe,','mở ra từ tốn mà nghe tim cười.','Quà nhỏ mà ấm mười mươi,','gói thêm thương nhớ của người gửi trao.'],
    ['Ông Noel bận quá trời,','nhờ mình gói giúp mấy lời gửi theo.','Tuần lộc nghỉ phép đi chèo,','nên mình lội tuyết cheo leo tới nhà.'],
    ['Chẳng vàng, chẳng bạc, chẳng xe,','chỉ là hơi ấm để che mùa đông.','Gói thêm một chút ngóng trông,','mở ra là thấy bạn không một mình.'],
    ['Hít vào, tháo nơ thong dong,','thở ra, gỡ giấy, đừng hòng vội đâu.','Tới lớp giấy cuối nằm sâu','là nụ cười đó, bấy lâu chờ mình.'],
    ['Món quà chẳng biết nói năng,','cũng không biết hát, biết giăng đèn hoa.','Nhưng mỗi lần bạn ngắm qua','là thấy có người ở xa thương mình.'],
    ['Bên trong có chút bình an,','chút trà, chút nắng, chút ngàn lời thương.','Mở ra khe khẽ như sương,','để niềm vui được vấn vương thật lâu.']];
  const GWT={},GWS={},gwSw=i=>GWS[i]||(GWS[i]=gwPaper(i).map.image.toDataURL('image/jpeg',.7));
  function gwPaper(i){if(GWT[i])return GWT[i];const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d'),S=256;
    const star=(cx,cy,r,c)=>{x.fillStyle=c;x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fill()};
    const flake=(cx,cy,r)=>{x.strokeStyle='#fbf6ec';x.lineWidth=3;x.lineCap='round';for(let k=0;k<6;k++){const a=k*Math.PI/3;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);
      for(const s of [-1,1]){const mx=cx+Math.cos(a)*r*.6,my=cy+Math.sin(a)*r*.6;x.moveTo(mx,my);x.lineTo(mx+Math.cos(a+s*.7)*r*.3,my+Math.sin(a+s*.7)*r*.3)}x.stroke()}};
    if(i===0){x.fillStyle='#fbf6ec';x.fillRect(0,0,S,S);x.fillStyle='#c0262c';for(let k=-8;k<8;k++){x.beginPath();x.moveTo(k*64,0);x.lineTo(k*64+28,0);x.lineTo(k*64+28+S,S);x.lineTo(k*64+S,S);x.fill()}}
    else if(i===1){x.fillStyle='#24406e';x.fillRect(0,0,S,S);x.fillStyle='#f4eee4';for(let r=0;r<8;r++)for(let k=0;k<8;k++){x.beginPath();x.arc(k*32+(r%2)*16+8,r*32+16,6,0,7);x.fill()}}
    else if(i===2){x.fillStyle='#b98a5a';x.fillRect(0,0,S,S);for(const [cx,cy,r] of [[52,56,26],[180,40,18],[128,140,30],[40,200,18],[210,190,26],[230,110,12],[100,240,12]])flake(cx,cy,r)}
    else if(i===3){x.fillStyle='#b3262a';x.fillRect(0,0,S,S);for(let r=0;r<4;r++)for(let k=0;k<4;k++)star(k*64+(r%2)*32+16,r*64+32,14,'#e8c46a')}
    else if(i===4){x.fillStyle='#f4eee4';x.fillRect(0,0,S,S);x.fillStyle='rgba(47,106,69,.55)';for(let k=0;k<8;k+=2){x.fillRect(k*32,0,32,S);x.fillRect(0,k*32,S,32)}}
    else{x.fillStyle='#e8e2d4';x.fillRect(0,0,S,S);x.fillStyle='#3a3630';x.font='bold 30px Georgia,serif';x.fillText('TIN LÀNG YÊN',14,36);x.fillStyle='#8a8478';
      for(let col=0;col<3;col++)for(let r=0;r<18;r++)if(!(col===1&&r>4&&r<10))x.fillRect(12+col*82,52+r*11,70-((r*7+col*3)%5)*6,5);x.fillStyle='#c8c0b0';x.fillRect(96,104,66,52)}
    const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return GWT[i]=new THREE.MeshLambertMaterial({map:t})}
  /* thiệp nhỏ ghi câu thơ */
  function gwTagMat(lines){const cv=document.createElement('canvas');cv.width=256;cv.height=180;const x=cv.getContext('2d');x.fillStyle='#efe0c2';x.fillRect(0,0,256,180);x.strokeStyle='#b8322c';x.lineWidth=6;x.strokeRect(8,8,240,164);
    x.fillStyle='#4a3020';x.textAlign='center';x.font='italic 17px Georgia,serif';const L=(lines||[]).slice(0,4);L.forEach((t,i)=>x.fillText(t.length>30?t.slice(0,29)+'…':t,128,52+i*30));x.fillStyle='#b8322c';x.font='18px Georgia,serif';x.fillText('❤',128,168);
    const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide})}
  /* hộp quà: đáy ở y=0; st={wrap:0..1, rib:0..1, tag} */
  function giftObj(c){const g=new THREE.Group(),[w,h,d]=GW_B[c.b][1],cyl=c.b===2,rc=GW_R[c.r][1],B=XG.box,core=cyl?xM(g,XG.cyl,'#c9a06a',0,h/2,0,w,h,w):xM(g,B,'#c9a06a',0,h/2,0,w,h,d);
    const pm=gwPaper(c.p),pap=new THREE.Mesh(cyl?XG.cyl:B,pm);g.add(pap);const W2=cyl?w*2:w,D2=cyl?w*2:d;
    const rib=new THREE.Group();g.add(rib);const bx=xM(rib,B,rc,0,h/2,0,W2*1.04,h*1.04,.035),bz=xM(rib,B,rc,0,h/2,0,.035,h*1.04,D2*1.04);
    const bow=new THREE.Group();bow.position.y=h*1.02;rib.add(bow);for(const s of [-1,1]){xM(bow,XG.tor,rc,s*.04,.03,0,.04,.032,.35,0,0,s*.5);xM(bow,B,rc,s*.035,-.002,.03,.02,.006,.07,0,s*.5,0)}xM(bow,XG.sph,rc,0,.012,0,.018,.016,.018);
    if(c.r===2)for(const s of [-1,1])for(let k=0;k<4;k++)xM(bow,XG.cone,'#2f5a40',s*.03+k*.012*s,.012,-.02-k*.006,.008,.05,.008,Math.PI/2,0,s*1.1);
    const tag=new THREE.Group();tag.position.set(W2*.26,h*.72,D2*.52+.005);g.add(tag);if(c.q!=null){const tm=new THREE.Mesh(new THREE.PlaneGeometry(.1,.07),gwTagMat(c.lines||GW_Q[c.q]||[]));tm.rotation.z=-.12;tag.add(tm)}xM(tag,B,rc,-.04,.05,0,.006,.05,.004,0,0,.5);
    g.set=st=>{const k=st.wrap;if(cyl){pap.scale.set(w*(1.03+.8*(1-k)),h*1.02*Math.max(.03,k),w*(1.03+.8*(1-k)));pap.position.y=h*1.02*Math.max(.03,k)/2}else{pap.scale.set(w*(1.02+.6*(1-k)),h*1.02*Math.max(.03,k),d*(1.02+.6*(1-k)));pap.position.y=h*1.02*Math.max(.03,k)/2}
      core.visible=k<1;const r=st.rib||0;rib.visible=r>0;bx.scale.x=W2*1.04*Math.max(.02,r);bz.scale.z=D2*1.04*Math.max(.02,r);bow.scale.setScalar(Math.max(.02,(r-.4)/.6));tag.visible=!!st.tag&&c.q!=null};
    g.userData.dyn=1;g.set({wrap:1,rib:1,tag:true});return g}
  const WORK_ROOM=xRoom({k:'workshop',x:710,W:7.6,D:7.1,WH:3.3,doorW:2.4,name:'Xưởng Quà Tặng',icon:'🎁',camY:2.3,label:'🎁 Vào Xưởng Quà Tặng',
    msg:'🎁 Xưởng Quà Tặng · chạm bàn rơm bên trái để kết sao rơm, chạm bàn giấy bên phải để gói quà, chạm ghế cửa sổ để ngồi nghỉ · 🚪 Ra cửa để ra ngoài',sitMsg:'🎁 Ngồi bên cửa sổ xưởng. Mùi rơm khô, tiếng kéo cắt giấy, tuyết rơi ngoài kia.',
    q:'Xưởng thơm mùi rơm và giấy mới. Bạn muốn làm gì?',how:['Chạm bàn rơm bên trái để kết ngôi sao rơm','Chạm bàn giấy bên phải để gói một hộp quà kèm câu thơ vui','Chạm ghế dưới cửa sổ vách sau để ngồi nghỉ','Làm xong có thể treo sao lên cửa sổ, đặt quà lên xe trượt, hoặc cất vào Túi An Yên để tặng bạn bè'],
    build(R,g){const W=R.W,D=R.D,M=(...a)=>xM(g,...a),B=XG.box;
      xShell(R,g,{RH:2.3,floor:'#a87446',wall:'#efe6d0',wain:'#a8382c',wainH:.95,trim:'#7a2a22',ceil:'#d8b886',beam:'#7a5232',frame:'#6e4a30',door:'#9a6438',doorL:'#efe6d0',gable:'#efe6d0',doorW:2.4,
        floorFx:M=>{for(let i=1;i<14;i++)M(B,'#946238',-W/2+i*W/14,.002,0,.02,.006,D)},wins:[['b',0,1.6,2.0,1.25],['f',-2.65,1.45,.9,1.0],['f',2.65,1.45,.9,1.0],['l',1.7,1.5,.9,1.0],['r',1.7,1.5,.9,1.0]]});
      // thảm dệt sọc giữa phòng (phẳng, đi qua được)
      {const RC=['#2f5a4a','#efe2c8','#a8382c','#efe2c8','#d9b26a','#efe2c8','#a8382c','#efe2c8','#2f5a4a'];RC.forEach((c,i)=>M(B,c,0,.006,-1.3+i*.3,2.6,.008,.3))}
      // bàn rơm vách trái: bó rơm, ống chỉ, kéo; bảng gỗ treo sao mẫu
      {const bx=-W/2+.45,bz=-.9;M(B,'#8a5a36',bx,.45,bz,.82,.9,2.7);M(B,'#c89a62',bx+.02,.92,bz,.9,.05,2.8);for(const zz of [-1.2,0,1.2])M(B,'#6e4428',bx+.42,.45,bz+zz*.95,.02,.75,.7);
        for(let i=0;i<3;i++){const sz=bz-1.1+i*.22;M(XG.cyl,'#e3c272',bx-.1,1.0,sz,.07,.5,.07,0,0,Math.PI/2+.05*i);M(XG.cyl,'#b8322c',bx-.1,1.0,sz,.075,.03,.075,0,0,Math.PI/2)}
        SS_C.forEach((t,i)=>{M(XG.cyl,'#d9c7a6',bx-.2+i*.0,1.0,bz+.75+i*.16,.05,.1,.05);M(XG.cyl,t[1],bx-.2,1.0,bz+.75+i*.16,.055,.07,.055)});
        M(B,'#9aa0a8',bx+.1,.955,bz+1.15,.18,.01,.02,0,.5);M(B,'#9aa0a8',bx+.1,.955,bz+1.15,.18,.01,.02,0,-.3);M(XG.tor,'#b8322c',bx+.02,.955,bz+1.2,.03,.03,.3,Math.PI/2);
        M(B,'#c89a62',-W/2+.07,1.85,bz,.04,1.2,2.2);[[0,0],[1,1],[3,2]].forEach(([t,r],i)=>{const s=strawObj({t,r,c:i%4,e:i%3},.18);s.position.set(-W/2+.12,1.85+(i%2?.18:-.15),bz-.7+i*.7);s.rotation.y=Math.PI/2;g.add(s)})}
      // bàn gói quà vách phải: giá cuộn giấy (đúng 6 mẫu giấy), ống ruy băng, chồng hộp
      {const bx=W/2-.45,bz=-.9;M(B,'#8a5a36',bx,.45,bz,.82,.9,2.7);M(B,'#c89a62',bx-.02,.92,bz,.9,.05,2.8);for(const zz of [-1.2,0,1.2])M(B,'#6e4428',bx-.42,.45,bz+zz*.95,.02,.75,.7);
        M(B,'#6e4a30',W/2-.2,1.6,bz,.06,.06,2.4);M(B,'#6e4a30',W/2-.2,2.05,bz,.06,.06,2.4);for(const s of [-1,1])M(B,'#6e4a30',W/2-.12,1.8,bz+s*1.2,.18,.6,.06);
        for(let i=0;i<6;i++){const m=new THREE.Mesh(XG.cyl,gwPaper(i));m.position.set(W/2-.26,i<3?1.68:2.13,bz-.75+(i%3)*.75);m.scale.set(.07,.62,.07);m.rotation.x=Math.PI/2;g.add(m)}
        GW_R.forEach((t,i)=>{M(XG.cyl,t[1],bx+.15,1.03,bz+.55+i*.17,.06,.08,.06,Math.PI/2);M(XG.cyl,'#d9c7a6',bx+.15,1.03,bz+.55+i*.17,.025,.09,.025,Math.PI/2)});
        M(B,'#c9a06a',bx+.05,1.07,bz-1.15,.3,.26,.3,0,.2);M(B,'#c9a06a',bx+.05,1.28,bz-1.15,.22,.16,.22,0,-.2);M(B,'#9aa0a8',bx+.12,.955,bz+1.25,.18,.01,.02,0,.5);M(B,'#9aa0a8',bx+.12,.955,bz+1.25,.18,.01,.02,0,-.3)}
      // ghế dài dưới cửa sổ vách sau, gối đỏ; đèn treo
      {const sz=-D/2+.32;M(B,'#7a5232',0,.22,sz,1.9,.44,.55);M(B,'#a8382c',0,.48,sz,1.84,.08,.5);for(const s of [-1,1])M(XG.sph,s<0?'#efe2c8':'#2f5a4a',s*.62,.64,sz-.1,.2,.15,.07,.25)}
      R.seats=[{px:0,pz:-D/2+.45,ax:0,az:-D/2+1.25,a:Math.PI,y:.3,hit:(()=>{const m=new THREE.Mesh(B,new THREE.MeshBasicMaterial({visible:false}));m.position.set(0,.6,-D/2+.45);m.scale.set(2,1.2,.9);m.userData.dyn=1;g.add(m);return m})()}];
      // kệ đồ chơi gỗ góc sau trái: ngựa gỗ đỏ Dala, hộp quà nhỏ
      {const sx=-W/2+.7,sz=-D/2+.22;for(const yy of [.5,1.05,1.6])M(B,'#8a5a36',sx,yy,sz,1.2,.05,.36);for(const s of [-1,1])M(B,'#6e4428',sx+s*.6,.9,sz,.05,1.8,.36);
        const horse=(x,y,z,c,s)=>{M(B,c,x,y+.11*s,z,.16*s,.08*s,.06*s);M(B,c,x+.07*s,y+.18*s,z,.05*s,.12*s,.05*s,0,0,-.3);M(B,c,x+.1*s,y+.23*s,z,.08*s,.05*s,.045*s);for(const a of [-1,1])for(const b of [-1,1])M(B,c,x+a*.06*s,y+.04*s,z+b*.02*s,.025*s,.09*s,.02*s);M(B,'#e8c46a',x,y+.12*s,z+.031*s,.1*s,.03*s,.002)};
        horse(sx-.3,.52,sz,'#b8322c',1.4);horse(sx+.15,.52,sz,'#2f5a8a',1.1);horse(sx-.2,1.07,sz,'#b8322c',1);giftBoxX(M,sx+.3,1.07,sz,.18,'#2f6a45','#e8c46a');giftBoxX(M,sx+.25,1.62,sz,.2,'#b3262a','#efe2c8');horse(sx-.25,1.62,sz,'#efe2c8',1.1)}
      // dê rơm Giáng sinh (julbock) góc sau phải
      {const gx=W/2-.95,gz=-D/2+.75,SC='#e3c272',RB='#c0262c';M(XG.cyl,SC,gx,.62,gz,.2,.75,.2,0,0,Math.PI/2);for(const t of [-.25,0,.25])M(XG.cyl,RB,gx+t,.62,gz,.21,.05,.21,0,0,Math.PI/2);
        for(const a of [-1,1])for(const b of [-1,1])M(XG.cyl,SC,gx+a*.28,.25,gz+b*.1,.045,.5,.045,b*.12,0,0);M(XG.cyl,SC,gx-.42,.88,gz,.08,.38,.08,0,0,.6);M(XG.cyl,SC,gx-.56,1.02,gz,.07,.26,.07,0,0,Math.PI/2+.2);
        for(const b of [-1,1])M(XG.tor,SC,gx-.5,1.16,gz+b*.06,.08,.08,.6,0,Math.PI/2,0);M(XG.cyl,RB,gx-.42,.88,gz,.085,.04,.085,0,0,.6);M(XG.cyl,SC,gx+.42,.72,gz,.03,.22,.03,0,0,-.9)}
      // lò gang nhỏ góc trước trái: ấm, có ánh lửa
      {const fx=-W/2+.6,fz=D/2-.6;M(XG.cyl,'#2a2826',fx,.4,fz,.3,.7,.3);M(XG.cyl,'#3a3632',fx,.78,fz,.33,.06,.33);M(XG.cyl,'#2a2826',fx,2.1,fz,.07,2.6,.07);const gl=xM(g,B,'#ff8a3a',fx+.18,.35,fz-.18,.2,.16,.02,0,-Math.PI/4,0,{basic:1});R.stoveGlow=gl;gl.userData.dyn=1;
        M(B,'#5a4232',fx,.01,fz,.9,.02,.9);for(let i=0;i<4;i++)M(XG.cyl,'#7a4c2c',fx+.45,.08+i*.12,fz-.35+(i%2)*.1,.06,.5,.06,Math.PI/2,Math.PI/2)}
      // xe trượt đỏ chở quà góc trước phải; quà bạn gói được đặt cạnh xe
      {const sx=W/2-.9,sz=D/2-.75;for(const s of [-1,1]){M(B,'#d6b056',sx+s*.32,.05,sz,.05,.05,1.3);M(B,'#d6b056',sx+s*.32,.17,sz-.68,.05,.3,.05,.5)}M(B,'#a8382c',sx,.35,sz,.8,.32,1.1);M(B,'#a8382c',sx,.62,sz+.5,.8,.3,.08);
        giftBoxX(M,sx-.15,.51,sz-.1,.3,'#2f6a45','#e8c46a');giftBoxX(M,sx+.18,.51,sz+.15,.24,'#efe2c8','#c0262c');giftBoxX(M,sx,.81,sz,.2,'#b3262a','#e8c46a');
        const gg=new THREE.Group();gg.userData.dyn=1;g.add(gg);R.giftG=gg;R.giftAt=[sx,sz]}
      // dây sao rơm dưới xà, đèn treo trên hai bàn
      for(let i=0;i<7;i++){const t=i/6,lx=-2.4+t*4.8,ly=R.WH-.28-Math.sin(t*Math.PI)*.25;const s=strawObj({t:i%4,r:i%3===2?2:0,c:0,e:0},.09);s.position.set(lx,ly,-1.5);g.add(s);if(i<6){M(B,'#c0262c',lx+.4,ly+.02-Math.sin((t+.08)*Math.PI)*.02,-1.5,.8,.008,.008)}}
      for(const lx of [-W/2+.8,W/2-.8]){M(XG.cyl,'#2c2620',lx,R.WH-.25,-.9,.008,.5,.008);M(XG.cone,'#a8382c',lx,R.WH-.55,-.9,.22,.18,.22);M(XG.sph,'#ffe2a0',lx,R.WH-.65,-.9,.07,.07,.07,0,0,0,{basic:1});xLight(g,'#ffd9a0',3.2,5,lx,R.WH-.8,-.9)}
      xLight(g,'#ffe2b0',5,11,0,3.1,0);R.stoveL=xLight(g,'#ff9a4a',1.6,5,-W/2+1,.8,D/2-1);
      // cửa sổ vách sau: chỗ treo sao rơm bạn kết (localStorage xyStraw)
      {const sg=new THREE.Group();sg.userData.dyn=1;g.add(sg);R.starG=sg}
      xSpot(R,g,'straw',-W/2+.5,.7,-.9,1.2,1.4,2.9,-W/2+1.4,-.9,-Math.PI/2);
      xSpot(R,g,'gift',W/2-.5,.7,-.9,1.2,1.4,2.9,W/2-1.4,-.9,Math.PI/2);
      R.obs=[[-W/2,-W/2+.95,-2.35,.55],[W/2-.95,W/2,-2.35,.55],[-1.05,1.05,-D/2,-D/2+.65],[-W/2,-W/2+1.4,-D/2,-D/2+.5],[W/2-1.6,W/2,-D/2,-D/2+1.3],[-W/2,-W/2+1.2,D/2-1.15,D/2],[W/2-2.1,W/2,D/2-1.75,D/2]];
      xWinStars(R);xSledGifts(R)},
    tick(R,dt,t){if(R.stoveGlow){R.stoveL.intensity=1.6+Math.sin(t*7)*.25+Math.sin(t*13)*.12}}});
  function giftBoxX(M,x,y,z,s,col,rib){const B=XG.box;M(B,col,x,y+s/2,z,s,s*.9,s);M(B,rib,x,y+s/2,z,s*1.02,s*.92,s*.16);M(B,rib,x,y+s/2,z,s*.16,s*.92,s*1.02);M(B,rib,x,y+s*.95,z,s*.3,s*.12,s*.3,0,.6)}
  WORK_ROOM.items=[{icon:'⭐',t:'Kết ngôi sao rơm',s:'Khoảng 1 phút · 4 kiểu sao, 3 màu rơm, 4 màu chỉ, 3 kiểu cắt',go:()=>xGoSpot(WORK_ROOM,'straw')},
    {icon:'🎁',t:'Gói quà kèm câu thơ vui',s:'Khoảng 1 phút · 3 hộp, 6 mẫu giấy, 4 ruy băng, chọn thơ hoặc tự viết',go:()=>xGoSpot(WORK_ROOM,'gift')},
    {icon:'🪟',t:'Chỉ ngồi nghỉ bên cửa sổ',s:'Ngắm tuyết, không cần làm gì',go:()=>xGoSeat(WORK_ROOM,0)}];
  /* cửa sổ vách sau giữ tối đa 8 ngôi sao rơm bạn treo (localStorage xyStraw); xe trượt giữ tối đa 6 hộp quà bạn gói (xyGifts); chỉ mình bạn thấy */
  function xWinStars(R){const g=R.starG;if(!g)return;while(g.children.length)g.remove(g.children[0]);const L=xLS('xyStraw',[]).slice(-8),z=-R.D/2+.2;
    L.forEach((c,i)=>{const x=-.85+(i%4)*.57+(i>3?.28:0),y=i>3?1.4:1.85,s=strawObj(c,.13);s.position.set(x,y,z);g.add(s);const top=2.32,len=top-(y+.15);xM(g,XG.box,SS_C[c.c][1],x,(top+y+.15)/2,z,.006,len,.006)})}
  function xSledGifts(R){const g=R.giftG;if(!g)return;while(g.children.length)g.remove(g.children[0]);const L=xLS('xyGifts',[]).slice(-6),[sx,sz]=R.giftAt;
    L.forEach((c,i)=>{const o=giftObj(Object.assign({},c,{q:null}));const [px,pz]=[[-.75,-.45],[-.75,-.05],[-.75,.35],[-1.12,-.25],[-1.12,.15],[-.4,-.95]][i];o.position.set(sx+px,0,sz+pz);o.rotation.y=i*.7;g.add(o)})}
  WORK_ROOM.start=function(id){const R=WORK_ROOM;if(id==='straw')strawAct(R);else if(id==='gift')giftAct(R)};
  function strawAct(R){const W=R.W,bx=-W/2+.5,bz=-.9,pos=[bx+.05,1.15,bz];R.cam={p:[bx+.66,1.24,bz],l:[bx+.04,1.1,bz],k:.5};me.visible=false;
    /* 02/12 (người dùng dặn): dựng sao đứng trên giá gỗ nhỏ, mặt sao quay về phía mình */
    const stand=new THREE.Group();stand.userData.dyn=1;R.g.add(stand);xM(stand,XG.box,'#7a5234',bx+.03,.965,bz,.12,.02,.2);xM(stand,XG.cyl,'#8a5e3a',bx+.02,1.05,bz,.012,.17,.012);
    const A={t:0,r:0,c:0,e:0,step:'pick',n:0,tie:0,cut:0,anim:0,obj:null};R.act=A;
    const show=()=>{if(A.obj)R.g.remove(A.obj);A.obj=strawObj(A,.15);A.obj.rotation.y=Math.PI/2;A.obj.position.set(...pos);R.g.add(A.obj);sync()};
    const sync=()=>{if(!A.obj)return;const tot=A.obj.userData.total;A.obj.set(A.step==='pick'||A.step==='done'?{n:tot,tie:1,cut:1,loop:A.step==='done'}:{n:A.n,tie:A.tie,cut:A.cut,anim:A.anim?A.u:null})};
    const pick=()=>xPan('<p class="xt">⭐ <b>Kết ngôi sao rơm</b> · chọn rồi bắt đầu</p>'+xChips('t',SS_T.map(t=>t[0]),A.t,'Kiểu sao')+xChips('r',SS_R.map(r=>xSw(r[1][0],r[1][1])+r[0]),A.r,'Rơm')+xChips('c',SS_C.map(c=>xSw(c[1])+c[0]),A.c,'Chỉ buộc')+xChips('e',SS_E.map(e=>e[0]),A.e,'Đầu cánh')+'<div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="go">Bắt đầu kết</button></div>');
    const per=()=>Math.ceil(A.obj.userData.total/4),taps=()=>Math.ceil(A.obj.userData.total/per());
    const layTxt=()=>xPan('<p class="xt">⭐ Đặt rơm <b>'+Math.min(taps(),Math.round(A.n/per())+1)+'/'+taps()+'</b> · chạm ngôi sao (hoặc nút dưới)</p><p class="xb">Hít vào đặt cọng rơm, thở ra vuốt cho thẳng</p><div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="lay"'+(A.anim?' disabled':'')+'>Đặt rơm</button></div>');
    const anim=(dur,f,done)=>{A.anim=1;const t0=performance.now();A.tick=()=>{const k=Math.min(1,(performance.now()-t0)/dur);f(k);sync();if(k>=1){A.anim=0;A.tick=null;done()}}};
    const lay=()=>{if(A.step!=='lay'||A.anim||A.busy)return;A.busy=1;const pe=box.querySelector('.sn-pan .xb');if(pe){pe.textContent='Hít vào… đặt rơm';pe.className='xb in'}const b=box.querySelector('[data-x="lay"]');if(b)b.disabled=true;
      const from=A.n,to=Math.min(A.obj.userData.total,from+per());let j=from;
      const one=()=>{A.n=j+1;anim(Math.max(500,1800/per()),k=>{A.u=k},()=>{j++;if(j<to){one();return}setTimeout(()=>{const p2=box.querySelector('.sn-pan .xb');if(p2){p2.textContent='Thở ra… vuốt thẳng';p2.className='xb out'}},0);
        setTimeout(()=>{if(R.act!==A)return;A.busy=0;if(A.n>=A.obj.userData.total){A.step='tie';xPan('<p class="xt">⭐ Rơm đã xếp xong. Buộc chỉ ở giữa cho chắc</p><p class="xb">Luồn chỉ trên một cọng, dưới một cọng, vòng quanh</p><div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="tie">Buộc chỉ</button></div>')}else layTxt()},900)})};one()};
    const tie=()=>{if(A.step!=='tie'||A.anim)return;xPan('<p class="xt">⭐ Đang buộc chỉ…</p><p class="xb in">Hít vào…</p>');anim(2400,k=>{A.tie=k},()=>{A.step='cut';xPan('<p class="xt">⭐ Cắt đầu cánh: '+SS_E[A.e][0].toLowerCase()+'</p><p class="xb out">Thở ra… cắt thật gọn</p><div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="cut">Cắt đầu cánh</button></div>')})};
    const cut=()=>{if(A.step!=='cut'||A.anim)return;xPan('');anim(1200,k=>{A.cut=k},()=>{A.step='done';sync();caption('⭐ Ngôi sao rơm đã xong. Rơm của mùa gặt, ánh sáng của mùa đông.',4000);
      setTimeout(()=>{if(R.act!==A)return;const c={t:A.t,r:A.r,c:A.c,e:A.e},nm=SS_T[A.t][0];
        xReview({title:'⭐ Ngôi sao rơm của bạn',obj:strawObj(c,1),tilt:.12,line:nm+' · '+SS_R[A.r][0].toLowerCase()+' · '+SS_C[A.c][0].toLowerCase()+' · '+SS_E[A.e][0].toLowerCase(),sub:'Ở Thụy Điển, sao rơm (halmstjärna) treo trên cây thông và cửa sổ, nhắc mùa gặt đã qua.',
          quote:'Mang Yên về: hôm nay, nhìn thật kỹ một vật nhỏ bình thường quanh mình.',bag:{kind:'strawstar',label:nm+' · '+SS_R[A.r][0].toLowerCase(),data:Object.assign({where:'Xưởng Quà Tặng'},c)},
          extra:[{t:'🪟 Treo lên cửa sổ xưởng',done:'✓ Đã treo lên cửa sổ',go:()=>{const L=xLS('xyStraw',[]);L.push(c);xSave('xyStraw',L.slice(-8));xWinStars(R);return 'Ngôi sao treo ở cửa sổ vách sau, lần sau vào vẫn còn.'}}],close:()=>A.end()})},1100)})};
    A.end=cancel=>{if(A.obj){R.g.remove(A.obj);A.obj=null}R.g.remove(stand);A.tick=null;xPan('');R.cam=null;me.visible=true;if(R.act===A)R.act=null;if(cancel)P.dest=null};
    A.on=k=>{const [key,i]=k.split(':');if(key==='stop'){A.end(true);caption('Bạn dừng kết sao. Lúc nào muốn thì chạm bàn rơm làm lại nhé.',4000);return}
      if(A.step==='pick'&&i!=null){A[key]=+i;pick();show();return}
      if(key==='go'&&A.step==='pick'){A.step='lay';A.n=0;A.tie=0;A.cut=0;sync();layTxt();return}if(key==='lay')lay();else if(key==='tie')tie();else if(key==='cut')cut()};
    A.tap=()=>{if(A.step==='lay')lay();else if(A.step==='tie')tie();else if(A.step==='cut')cut();return true};
    pick();show();caption('⭐ Bàn rơm thơm mùi đồng lúa. Chọn kiểu sao rồi bắt đầu.',4500)}
  function giftAct(R){const W=R.W,bx=W/2-.5,bz=-.9,pos=[bx-.08,.945,bz];R.cam={p:[bx-1.0,1.58,bz],l:[bx-.15,.9,bz],k:.55};me.visible=false;
    const A={b:0,p:0,r:0,q:0,own:'',step:'pick',wrap:0,rib:0,anim:0,obj:null};R.act=A;
    const lines=()=>A.q<0?A.own.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,4):GW_Q[A.q];
    const show=()=>{if(A.obj)R.g.remove(A.obj);A.obj=giftObj({b:A.b,p:A.p,r:A.r,q:A.step==='done'?0:null,lines:A.step==='done'?lines():null});A.obj.position.set(...pos);A.obj.rotation.y=-Math.PI/2+.35;R.g.add(A.obj);sync()};
    const sync=()=>{if(A.obj)A.obj.set(A.step==='pick'?{wrap:0,rib:0}:{wrap:A.wrap,rib:A.rib,tag:A.step==='done'})};
    const pick=()=>xPan('<p class="xt">🎁 <b>Gói quà</b> · chọn hộp, giấy, ruy băng</p>'+xChips('b',GW_B.map(b=>b[0]),A.b,'Hộp')+xChips('p',GW_P.map((p,i)=>'<i class="xs" style="background:url('+gwSw(i)+') center/180%"></i>'+p),A.p,'Giấy gói')+xChips('r',GW_R.map(r=>xSw(r[1])+r[0]),A.r,'Ruy băng')+'<div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="go">Bắt đầu gói</button></div>');
    const anim=(dur,f,done)=>{A.anim=1;const t0=performance.now();A.tick=()=>{const k=Math.min(1,(performance.now()-t0)/dur);f(k);sync();if(k>=1){A.anim=0;A.tick=null;done()}}};
    const wrapP=()=>xPan('<p class="xt">🎁 Giấy đã trải. Gấp giấy quanh hộp</p><p class="xb">Hít vào gấp mép, thở ra miết cho phẳng</p><div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="wrap">Gấp giấy</button></div>');
    const wrap=()=>{if(A.step!=='wrap'||A.anim)return;xPan('<p class="xt">🎁 Đang gấp giấy…</p><p class="xb in">Hít vào… gấp mép</p>');setTimeout(()=>{const p=box.querySelector('.sn-pan .xb');if(p&&A.step==='wrap'){p.textContent='Thở ra… miết phẳng';p.className='xb out'}},1300);
      anim(2600,k=>{A.wrap=k*k*(3-2*k)},()=>{A.step='rib';xPan('<p class="xt">🎁 Thắt '+GW_R[A.r][0].toLowerCase()+'</p><div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="rib">Thắt nơ</button></div>')})};
    const rib=()=>{if(A.step!=='rib'||A.anim)return;xPan('');anim(1600,k=>{A.rib=k},()=>{A.step='poem';poemP()})};
    const poemP=()=>{const L=lines();xPan('<p class="xt">📜 Chọn câu thơ vui cho thiệp (người nhận đọc khi mở quà)</p>'+xChips('q',GW_Q.map(q=>q[0].replace(/[,.]$/,'')).concat(['✏️ Tự viết']),A.q<0?GW_Q.length:A.q)
      +(A.q<0?'<textarea class="xta" maxlength="160" rows="3" placeholder="Viết 2 đến 4 dòng, mỗi dòng xuống hàng">'+xEsc(A.own)+'</textarea>':'<p class="xq">'+L.map(xEsc).join('<br>')+'</p>')
      +'<div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="tag">Gắn thiệp</button></div>');const ta=box.querySelector('.sn-pan .xta');if(ta){ta.addEventListener('input',()=>{A.own=ta.value});ta.addEventListener('keydown',e=>e.stopPropagation());ta.focus()}};
    const fin=()=>{const L=lines();if(!L.length){caption('Thiệp còn trống. Viết vài chữ hoặc chọn một bài có sẵn nhé.',3500);return}A.step='done';xPan('');show();caption('🎁 Hộp quà đã gói xong, thiệp nhỏ đung đưa trên nơ.',3500);
      setTimeout(()=>{if(R.act!==A)return;const c={b:A.b,p:A.p,r:A.r},nm=GW_P[A.p];
        xReview({title:'🎁 Hộp quà của bạn',obj:giftObj(Object.assign({q:0,lines:L},c)),tilt:.45,yaw0:-.5,line:'“'+L.join(' / ')+'”',sub:'Ở Thụy Điển, quà Giáng sinh thường kèm một câu thơ vui (julklappsrim) gợi ý món quà bên trong. '+GW_B[A.b][0]+', giấy '+nm.toLowerCase()+', '+GW_R[A.r][0].toLowerCase()+'.',
          quote:'Mang Yên về: hôm nay, gửi một lời vui cho người bạn thương.',bag:{kind:'giftwrap',label:'Hộp quà giấy '+nm.toLowerCase().replace(/ \(.*\)/,''),data:Object.assign({poem:L,where:'Xưởng Quà Tặng'},c)},
          extra:[{t:'🛷 Đặt lên xe trượt của xưởng',done:'✓ Đã đặt lên xe trượt',go:()=>{const S=xLS('xyGifts',[]);S.push(c);xSave('xyGifts',S.slice(-6));xSledGifts(R);return 'Hộp quà nằm cạnh xe trượt đỏ góc phòng, lần sau vào vẫn còn.'}}],close:()=>A.end()})},1100)};
    A.end=cancel=>{if(A.obj){R.g.remove(A.obj);A.obj=null}A.tick=null;xPan('');R.cam=null;me.visible=true;if(R.act===A)R.act=null;if(cancel)P.dest=null};
    A.on=k=>{const [key,i]=k.split(':');if(key==='stop'){A.end(true);caption('Bạn dừng gói quà. Lúc nào muốn thì chạm bàn giấy làm lại nhé.',4000);return}
      if(A.step==='pick'&&i!=null){A[key]=+i;pick();show();return}
      if(A.step==='poem'&&key==='q'){A.q=+i>=GW_Q.length?-1:+i;poemP();return}
      if(key==='go'&&A.step==='pick'){A.step='wrap';A.wrap=0;A.rib=0;sync();wrapP();return}if(key==='wrap')wrap();else if(key==='rib')rib();else if(key==='tag'&&A.step==='poem')fin()};
    A.tap=()=>{if(A.step==='wrap')wrap();else if(A.step==='rib')rib();return true};
    pick();show();caption('🎁 Giấy gói, ruy băng, hộp các-tông đã sẵn trên bàn. Chọn rồi bắt đầu gói.',4500)}
  // ---------- Nhà Ông Già Noel: Treo ngôi sao giấy lên cửa kính (adventsstjärna, Thụy Điển) ----------
  // Chỉ dựng gian trước của nhà chính. Ông đi giao quà vắng nhà. Bàn sao giấy sát vách phải; lò sưởi vách trái; giữa phòng là thảm tròn để đi lại.
  // Sao treo ở ba ô kính mặt tiền (cửa sổ cạnh lò sưởi, ô kính trên cửa, cửa sổ cạnh bàn sao); từ quảng trường nhìn vào cũng thấy sao sáng. Chỉ người treo thấy (localStorage xyPStars).
  const PS_T=[['Sao 7 cánh',7,.3,1,.34],['Sao 5 cánh tròn',5,.44,.8,.44],['Sao 8 cánh nhọn',8,.2,1.12,.3]];
  const PS_C=[['Trắng ngà','#f0dfb4'],['Đỏ thắm','#b3161f'],['Vàng nghệ','#e09a14'],['Xanh đêm','#1f3f86'],['Xanh thông','#1f6b45'],['Tím mận','#7a2f7a']];/* 05/12 (người dùng dặn): 6 màu giấy, đậm hơn; thứ tự 4 màu đầu giữ nguyên để sao đã treo không đổi màu */
  const PS_P=[['Đục hoa văn','flower'],['Đục chấm','dots'],['Giấy trơn','plain']];
  const PS_L=[['Vàng ấm','#ffc46a'],['Trắng ấm','#fff0d0'],['Hồng nhạt','#ffb0b8']];
  const PS_W=[['Cửa sổ cạnh lò sưởi',-2.9,1.78,.21],['Ô kính trên cửa',0,2.72,.15],['Cửa sổ cạnh bàn sao',2.9,1.78,.21]];
  const PSX={};
  function psPat(p){if(PSX[p])return PSX[p];const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle=p==='plain'?'#8a8a8a':'#3c3c3c';x.fillRect(0,0,128,128);x.fillStyle='#ffffff';
    if(p==='flower')for(let r=0;r<4;r++)for(let k=0;k<4;k++){const cx=k*32+16+(r%2)*16,cy=r*32+16;for(let i=0;i<4;i++){x.beginPath();x.ellipse(cx+Math.cos(i*Math.PI/2)*5,cy+Math.sin(i*Math.PI/2)*5,4,2.4,i*Math.PI/2,0,7);x.fill()}x.beginPath();x.arc(cx,cy,2,0,7);x.fill()}
    else if(p==='dots')for(let r=0;r<8;r++)for(let k=0;k<8;k++){x.beginPath();x.arc(k*16+8+(r%2)*8,r*16+8,r%3?2.2:3.4,0,7);x.fill()}
    const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.5,1.5);return PSX[p]=t}
  /* đèn ngôi sao giấy: c={t,c,p,l}; g.setLit(0..1), g.setFold(0..1) */
  function pstarObj(c,sc0){const g=new THREE.Group(),[,n,rr,len,cr]=PS_T[c.t],lc=PS_L[c.l][1],MT={},mk=ci=>MT[ci]||(MT[ci]=new THREE.MeshLambertMaterial({color:PS_C[ci][1],emissive:new THREE.Color(PS_C[ci][1]).lerp(new THREE.Color(lc),.15)/* đèn sáng lên vẫn giữ màu giấy, không bạc thành trắng */,emissiveMap:psPat(PS_P[c.p][1]),emissiveIntensity:.15})),mt=mk(c.c),rc=i=>c.cs&&c.cs[i]!=null?c.cs[i]:c.c;/* 02/12: c.cs = màu riêng từng cánh */
    const cone=new THREE.ConeGeometry(1,1,4),rays=[];
    const core=new THREE.Mesh(XG.sph,mt);core.scale.set(cr,cr,cr*.8);g.add(core);
    for(let i=0;i<n;i++){const a=Math.PI/2+i*Math.PI*2/n,m=new THREE.Mesh(cone,mk(rc(i)));m.userData={a,d:cr*.55+len/2,s:[rr,len,rr*.7]};m.rotation.z=a-Math.PI/2;g.add(m);rays.push(m)}
    for(const s of [-1,1]){const m=new THREE.Mesh(cone,mt);m.userData={z:s,d:cr*.5+.2,s:[rr*.8,.45,rr*.8]};m.rotation.x=s*Math.PI/2;g.add(m);rays.push(m)}
    const glow=new THREE.Mesh(XG.sph,new THREE.MeshBasicMaterial({color:lc,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));glow.scale.setScalar(cr*1.7+len*.35);g.add(glow);
    const top=n%2?cr*.55+len:cr+.1;xM(g,XG.cyl,'#8a6a4a',0,top+.4,0,.015,.8,.015);
    const bot=-(n%2?(cr*.55+len)*Math.cos(Math.PI/n):cr*.55+len);xM(g,XG.cyl,lc,0,bot-.12,0,.05,.22,.05);xM(g,XG.cone,lc,0,bot-.32,0,.07,.2,.07,Math.PI);
    /* từng cánh: setRay(i,u) u=0 chưa gấp (ẩn), 1 xong; setColor(i,ci) đổi màu cánh i; g.n = số cánh quanh vòng (2 cánh trước sau đứng sau cùng) */
    g.setRay=(i,u)=>{const m=rays[i],q=m.userData;u=Math.max(0,Math.min(1,u));m.visible=u>0;const f=.05+.95*u,e=1-(1-u)*(1-u);m.scale.set(q.s[0]*f,q.s[1]*f,q.s[2]*f);
      if(q.z)m.position.set(0,0,q.z*(cr*.4+q.s[1]*f/2));else{const tw=(1-e)*.9;m.rotation.z=q.a-Math.PI/2+tw;m.position.set(Math.cos(q.a+tw*.3)*(cr*.55+q.s[1]*f/2),Math.sin(q.a+tw*.3)*(cr*.55+q.s[1]*f/2),0)}};
    g.setFold=k=>rays.forEach((m,i)=>g.setRay(i,k*rays.length-i));g.n=n;g.rays=rays.length;
    g.setColor=(i,ci)=>{rays[i].material=mk(ci);g.setLit(g.lit||0)};
    g.setLit=k=>{g.lit=k;for(const m of Object.values(MT))m.emissiveIntensity=.12+.4*k;glow.material.opacity=.2*k};
    g.setFold(1);g.scale.setScalar(sc0||.2);g.userData.dyn=1;return g}
  /* sao bạn đã treo, nhìn từ quảng trường (ngoài nhà chính) */
  let psOut=null;function xOutStars(){const v=VH.find(q=>q.k==='main');if(!v)return;if(!psOut){psOut=new THREE.Group();sc.add(psOut)}while(psOut.children.length)psOut.remove(psOut.children[0]);
    const L=xLS('xyPStars',{}),c=Math.cos(v.ry),s=Math.sin(v.ry),y0=H(v.x,v.z);
    for(const k of Object.keys(L)){const w=PS_W[+k];if(!w||!L[k])continue;const lx=w[1],lz=4.53+.2,ly=k==='1'?3.1:2.3+.15,o=pstarObj(L[k],k==='1'?.2:.27);o.position.set(v.x+lx*c+lz*s,y0+ly,v.z-lx*s+lz*c);o.rotation.y=v.ry;o.setLit(1);psOut.add(o)}}
  try{xOutStars()}catch(e){}
  const NOEL_ROOM=xRoom({k:'main',x:780,W:8.6,D:8.6,WH:3.4,doorW:1.6,name:'Nhà Ông Già Noel',icon:'🎅',camY:2.4,label:'🎅 Vào Nhà Ông Già Noel',
    msg:'🎅 Nhà Ông Già Noel · ông đi giao quà vắng nhà · chạm bàn sao giấy bên phải để treo sao lên cửa kính, chạm ghế bành đỏ để ngồi nghỉ · 🚪 Ra cửa để ra ngoài',sitMsg:'🎅 Ngồi ghế bành của Ông Già Noel. Êm thật, hèn gì ông hay ngủ quên.',
    q:'Hôm nay, bạn muốn thắp ánh sáng ở ô cửa nào?',how:['Chạm bàn sao giấy sát vách phải để làm một chiếc đèn ngôi sao giấy','Chọn ô kính để treo: cửa sổ cạnh lò sưởi, ô kính trên cửa hoặc cửa sổ cạnh bàn sao; từ quảng trường nhìn vào cũng thấy sao của bạn','Chạm ghế bành đỏ cạnh lò sưởi để ngồi nghỉ'],
    build(R,g){const W=R.W,D=R.D,M=(...a)=>xM(g,...a),B=XG.box;
      xShell(R,g,{RH:2.6,floor:'#8a5a36',wall:'#e9dcc2',wain:'#7a2e26',wainH:1.0,trim:'#5a1e1a',planks:null,ceil:'#c89a62',beam:'#6e4a30',frame:'#5a3a24',door:'#5a3c28',doorL:'#3b2a20',gable:'#e9dcc2',doorW:1.6,
        floorFx:M=>{for(let i=1;i<16;i++)M(B,'#7a4c2c',-W/2+i*W/16,.002,0,.02,.006,D)},wins:[['f',-2.9,1.5,1.1,1.3],['f',2.9,1.5,1.1,1.3],['f',0,2.78,1.3,.42]]});
      // giấy dán tường sọc mảnh phía trên ván ốp
      for(let i=0;i<20;i++){const x=-W/2+.2+i*(W-.4)/19;M(B,'#d8c8a8',x,2.2,-D/2+.06,.03,2.4,.01)}
      // thảm tròn đỏ xanh giữa phòng (phẳng)
      [[2,'#2f5a4a'],[1.8,'#a8262c'],[1.5,'#efe2c8'],[1.3,'#a8262c'],[.9,'#2f5a4a'],[.5,'#d9b26a']].forEach(([r,c],i)=>M(XG.cyl,c,0,.005+i*.002,.2,r,.01,r));
      // lò sưởi đá vách trái, lửa nhỏ, tất treo, mặt kệ có đồng hồ và nến
      {const fx=-W/2+.35,fz=-.6;M(B,'#9a948a',fx,.75,fz,.7,1.5,2.2);M(B,'#2a1d16',fx+.3,.5,fz,.12,.8,1.1);M(B,'#7a5434',fx+.25,1.55,fz,.95,.12,2.4);M(B,'#8e8a84',fx-.05,2.6,fz,.6,2.1,1.1);M(B,'#a8a39a',fx+.75,.03,fz,.9,.06,2.0);
        R.fl=[];for(const [lz,h,c] of [[-.2,.42,'#ff9a3a'],[.12,.52,'#ffb85a'],[0,.32,'#ffe08a']]){const f=xM(g,XG.cone,c,fx+.22,.25+h/2,fz+lz,.12,h,.12,0,0,0,{basic:1});f.userData.dyn=1;f.userData.h=h;R.fl.push(f)}
        R.fireL=xLight(g,'#ffb060',6,8,fx+1,.9,fz);for(const [lz,c] of [[-.7,'#b8322c'],[0,'#2f6a45'],[.7,'#b8322c']]){M(B,c,fx+.45,1.22,fz+lz,.06,.4,.2);M(B,'#f1e7d6',fx+.46,1.4,fz+lz,.07,.1,.22);M(B,c,fx+.45,1.04,fz+lz+.07,.06,.14,.3)}
        M(B,'#d6b878',fx+.2,1.78,fz,.12,.34,.26);M(XG.cyl,'#f4ecd8',fx+.2,1.8,fz,.08,.02,.08,0,0,Math.PI/2);for(const lz of [-.9,.9]){M(XG.cyl,'#f4ece0',fx+.2,1.72,fz+lz,.04,.2,.04);M(XG.sph,'#ffcf6a',fx+.2,1.86,fz+lz,.025,.05,.025,0,0,0,{basic:1})}}
      // ghế bành đỏ của Ông và bàn nhỏ có sữa, bánh quy
      const aC=Math.atan2(-1,-.35),sC=xArmchair(g,-2.55,1.25,aC,'#9a2a2a','#b8322c');M(B,'#d9c7a6',-2.6,.86,1.05,.5,.05,.42,-.15,aC);
      {const tx=-3.55,tz=1.95;M(XG.cyl,'#6e4a30',tx,.58,tz,.3,.04,.3);M(XG.cyl,'#5a3a24',tx,.29,tz,.05,.56,.05);M(XG.cyl,'#f4f4f4',tx-.06,.68,tz,.045,.16,.045);M(XG.cyl,'#ffffff',tx+.1,.605,tz,.11,.01,.11);for(let i=0;i<3;i++)M(XG.cyl,'#b0703a',tx+.1+(i-1)*.04,.62+i*.004,tz+(i%2)*.03,.035,.01,.035)}
      R.seats=[sC];sC.hit=(()=>{const m=new THREE.Mesh(B,new THREE.MeshBasicMaterial({visible:false}));m.position.set(-2.55,.6,1.25);m.scale.set(1.3,1.3,1.3);m.userData.dyn=1;g.add(m);return m})();
      // bàn thư vách sau: thư chất đống, quả địa cầu, sổ lớn, bút lông, mảnh giấy dặn; cuộn danh sách dài thòng xuống sàn
      {const dx=.9,dz=-D/2+.55;M(B,'#6e4428',dx,.74,dz,2.1,.06,.9);for(const s of [-1,1])M(B,'#5a3a24',dx+s*.95,.37,dz,.12,.72,.8);M(B,'#5a3a24',dx,.5,dz-.38,1.8,.4,.04);
        for(let i=0;i<14;i++)M(B,i%3?'#f4ecd8':'#e8d6b0',dx-.7+(i%4)*.07,.78+i*.012,dz+.1+(i%2)*.03,.2,.01,.14,0,i*.4,0);M(B,'#c0262c',dx-.55,.79,dz-.15,.06,.012,.04);
        M(XG.cyl,'#5a3a24',dx+.7,.8,dz-.1,.08,.06,.08);M(XG.cyl,'#b08a56',dx+.7,.9,dz-.1,.015,.16,.015);M(XG.sph,'#3e6fa8',dx+.7,1.08,dz-.1,.16,.16,.16);M(XG.tor,'#b08a56',dx+.7,1.08,dz-.1,.18,.18,.3,0,Math.PI/2,.3);
        M(B,'#7a2e26',dx+.15,.8,dz+.05,.5,.07,.36,0,.15,0);M(B,'#f4ecd8',dx+.15,.84,dz+.05,.46,.015,.32,0,.15,0);M(B,'#f4f4f4',dx+.4,.86,dz+.15,.02,.02,.3,.6,.6,0);
        {const c=document.createElement('canvas');c.width=256;c.height=192;const x=c.getContext('2d');x.fillStyle='#fbf4e2';x.fillRect(0,0,256,192);x.fillStyle='#6a3020';x.textAlign='center';x.font='italic 26px Georgia,serif';
          ['Đi giao quà,','về muộn.','Cứ tự nhiên nhé!'].forEach((t,i)=>x.fillText(t,128,50+i*40));x.font='22px Georgia,serif';x.fillText('— Ông Già Noel 🎅',150,176);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;
          const m=new THREE.Mesh(new THREE.PlaneGeometry(.32,.24),new THREE.MeshLambertMaterial({map:tx}));m.rotation.x=-Math.PI/2+.25;m.position.set(dx-.2,.79,dz+.28);m.userData.dyn=1;g.add(m)}
        M(B,'#f4ecd8',dx-.95,.4,dz+.5,.28,.74,.005,-.05,0,0);M(XG.cyl,'#e8d6b0',dx-.95,.76,dz+.48,.05,.3,.05,0,0,Math.PI/2);M(XG.cyl,'#e8d6b0',dx-.95,.05,dz+.62,.06,.3,.06,0,0,Math.PI/2);
        {const c=document.createElement('canvas');c.width=128;c.height=320;const x=c.getContext('2d');x.fillStyle='#f4ecd8';x.fillRect(0,0,128,320);x.fillStyle='#6a3020';x.font='bold 18px Georgia,serif';x.textAlign='center';x.fillText('Danh sách',64,30);x.fillStyle='#8a7a68';for(let i=0;i<16;i++)x.fillRect(16,48+i*16,60+((i*37)%40),4);x.fillStyle='#2f6a45';for(let i=0;i<16;i++)x.fillText('✓',112,54+i*16);
          const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(.27,.72),new THREE.MeshLambertMaterial({map:tx}));m.position.set(dx-.95,.4,dz+.505);m.rotation.x=-.05;m.userData.dyn=1;g.add(m)}
        M(B,'#7a2e26',dx,.48,dz-.95+.6,.5,.06,.46);M(B,'#7a2e26',dx,.78,dz-.95+.38,.5,.56,.06)}
      // tủ sách góc sau trái
      {const bx=-W/2+.9,bz=-D/2+.22;M(B,'#5a3a24',bx,1.1,bz,1.4,2.2,.36);for(let r=0;r<5;r++){M(B,'#4a2e1c',bx,.15+r*.45,bz+.02,1.36,.04,.34);let x0=bx-.62;while(x0<bx+.6){const wd=.06+((x0*97)%1+1)%1*.06,hh=.26+((x0*53)%1+1)%1*.1;M(B,['#8e2a28','#2f5a40','#d9b26a','#3e5a7a','#efe2c8'][Math.floor(Math.abs(x0*41+r))%5],x0+wd/2,.17+r*.45+hh/2,bz+.03,wd,hh,.24);x0+=wd+.01}}}
      // cây thông lớn góc sau phải, quà dưới gốc
      {const tx=W/2-.9,tz=-D/2+.9;M(XG.cyl,'#5a3a22',tx,.3,tz,.08,.6,.08);[[.95,1.1,.9],[.78,1,1.55],[.58,.9,2.15],[.36,.7,2.7]].forEach(([r,h,y])=>M(XG.cone,'#2a5a3e',tx,y,tz,r,h,r));M(XG.sph,'#ffd76a',tx,3.1,tz,.09,.09,.09,0,0,0,{basic:1});
        for(let i=0;i<26;i++){const yy=.75+i*.085,an=i*2.4,rr=.92-(yy-.6)*.33;M(XG.sph,['#c8323a','#e8c46a','#f4ecd8','#3e6fa8'][i%4],tx+Math.cos(an)*rr,yy,tz+Math.sin(an)*rr,.05,.05,.05,0,0,0,i%3?null:{basic:1})}
        giftBoxX(M,tx-.7,0,tz+.45,.32,'#b3262a','#e8c46a');giftBoxX(M,tx-.2,0,tz+.8,.26,'#2f6a45','#efe2c8');giftBoxX(M,tx+.35,0,tz+.7,.22,'#e8c46a','#b3262a')}
      // giá treo áo cạnh cửa: áo đỏ, mũ dự phòng, đôi ủng
      {const cx=-W/2+.55,cz=D/2-.55;M(XG.cyl,'#5a3a24',cx,.95,cz,.04,1.9,.04);M(XG.cyl,'#5a3a24',cx,.02,cz,.25,.04,.25);M(XG.cyl,'#a8262c',cx+.08,1.35,cz,.2,.75,.17);M(B,'#f4ecd8',cx+.08,1.0,cz,.42,.08,.36);M(B,'#1d1d22',cx+.08,1.22,cz,.42,.06,.36);
        M(XG.cone,'#a8262c',cx-.05,1.9,cz,.12,.32,.12,0,0,.5);M(XG.sph,'#f4ecd8',cx-.18,2.0,cz,.05,.05,.05);M(XG.cyl,'#f4ecd8',cx-.02,1.76,cz,.13,.05,.13,0,0,.5);for(const s of [-1,1]){M(B,'#1d1d22',cx+.35,.15,cz+s*.12,.14,.3,.1);M(B,'#1d1d22',cx+.42,.04,cz+s*.12,.24,.08,.11)}}
      // bàn sao giấy sát vách phải, gần cửa sổ phải: giấy màu, sao mẫu, kéo
      {const tx=W/2-.45,tz=1.55;M(B,'#6e4428',tx,.72,tz,.8,.06,1.7);for(const s of [-1,1])for(const t of [-1,1])M(XG.cyl,'#5a3a24',tx+s*.32,.36,tz+t*.75,.035,.72,.035);
        PS_C.forEach((c,i)=>M(B,c[1],tx-.05+i*.02,.76+i*.006,tz-.55,.32,.006,.24,0,i*.15,0));M(B,'#9aa0a8',tx-.15,.76,tz-.15,.18,.01,.02,0,.5);M(B,'#9aa0a8',tx-.15,.76,tz-.15,.18,.01,.02,0,-.3);
        [[0,0,0],[2,1,1]].forEach(([t,c,p],i)=>{const s=pstarObj({t,c,p,l:0},.1);s.position.set(tx+.12,.98+i*.02,tz+.45+i*.28);s.rotation.y=-Math.PI/2;s.setLit(.4);g.add(s)});
        R.tblAt=[tx,tz]}
      // vòng nến treo giữa trần (cao hơn đầu, không vướng camera), đèn tường
      {const cy=R.WH+.3;M(XG.tor,'#2f5a4a',0,cy,.2,.55,.55,.9,Math.PI/2);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;M(XG.cyl,'#c0262c',Math.cos(a)*.55,cy+.1,.2+Math.sin(a)*.55,.035,.18,.035);M(XG.sph,'#ffcf6a',Math.cos(a)*.55,cy+.22,.2+Math.sin(a)*.55,.025,.05,.025,0,0,0,{basic:1})}
        for(const s of [-1,1])M(XG.cyl,'#2c2620',s*.4,cy+.8,.2,.006,1.6,.006,0,0,s*.25)}
      xLight(g,'#ffe2b0',5,12,0,3.2,0);xLight(g,'#ffd9a0',2.5,6,W/2-1,2.2,1.5);
      // khung sáng viền ba ô kính (chỉ hiện lúc chọn ô để treo)
      R.winHi=PS_W.map(([,x,y],i)=>{const m=xM(g,XG.tor,'#ffd76a',x,i===1?2.78:1.5,D/2-.14,i===1?.75:.8,i===1?.32:.78,.3,0,0,0,{basic:1});m.userData.dyn=1;m.visible=false;return m});
      {const sg=new THREE.Group();sg.userData.dyn=1;g.add(sg);R.starG=sg}
      xSpot(R,g,'star',W/2-.5,.7,1.55,1.1,1.5,1.9,W/2-1.4,1.55,Math.PI/2);
      R.obs=[[-W/2,-W/2+1.05,-1.9,.7],[-3.1,-2.0,.6,1.85],[-W/2,-3.2,1.6,2.3],[-.3,2.1,-D/2,-D/2+1.25],[-W/2,-W/2+1.65,-D/2,-D/2+.5],[W/2-2.0,W/2,-D/2,-D/2+2.0],[-W/2,-W/2+1.1,D/2-1.0,D/2],[W/2-.9,W/2,.6,2.5]];
      xRoomStars(R)},
    tick(R,dt,t){if(R.fl)for(const f of R.fl){const s=1+Math.sin(t*9+f.userData.h*30)*.12;f.scale.y=f.userData.h*s}if(R.fireL)R.fireL.intensity=6+Math.sin(t*8)*.6+Math.sin(t*13)*.3;
      if(R.starG)R.starG.children.forEach((o,i)=>{o.rotation.z=Math.sin(t*.8+i)*.04})}});
  NOEL_ROOM.items=[{icon:'⭐',t:'Treo ngôi sao giấy lên cửa kính',s:'Khoảng 1 phút · 3 kiểu sao, 4 màu giấy, 3 kiểu đục, 3 ánh đèn',go:()=>xGoSpot(NOEL_ROOM,'star')},{icon:'🛋',t:'Chỉ ngồi nghỉ ghế bành của Ông',s:'Lửa ấm, không cần làm gì',go:()=>xGoSeat(NOEL_ROOM,0)}];
  function xRoomStars(R){const g=R.starG;if(!g)return;while(g.children.length)g.remove(g.children[0]);const L=xLS('xyPStars',{});
    for(const k of Object.keys(L)){const w=PS_W[+k];if(!w||!L[k])continue;const o=pstarObj(L[k],w[3]);o.position.set(w[1],w[2],R.D/2-.24);o.setLit(1);g.add(o)}}
  NOEL_ROOM.start=function(id){const R=NOEL_ROOM;if(id!=='star')return;const [tx,tz]=R.tblAt,hold=[tx-.3,1.2,tz];R.cam={p:[tx-1.35,1.55,tz],l:[tx-.25,1.12,tz],k:.55};me.visible=false;
    const A={t:0,c:0,p:0,l:0,w:0,step:'pick',obj:null,cs:[],i:0,ci:0};R.act=A;
    const show=()=>{if(A.obj)R.g.remove(A.obj);A.obj=pstarObj(A,.2);A.obj.position.set(...hold);A.obj.rotation.y=-Math.PI/2;A.obj.setLit(.35);R.g.add(A.obj)};
    const pick=()=>xPan('<p class="xt">⭐ <b>Đèn ngôi sao giấy</b> · chọn rồi gấp</p>'+xChips('t',PS_T.map(t=>t[0]),A.t,'Kiểu sao')+xChips('c',PS_C.map(c=>xSw(c[1])+c[0]),A.c,'Màu chính (lõi sao, mỗi cánh chọn riêng khi gấp)')+xChips('p',PS_P.map(p=>p[0]),A.p,'Hoa văn')+xChips('l',PS_L.map(l=>xSw(l[1])+l[0]),A.l,'Ánh đèn')+'<div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="go">Gấp sao</button></div>');
    const anim=(dur,f,done)=>{const t0=performance.now();A.busy=1;A.tick=()=>{const k=Math.min(1,(performance.now()-t0)/dur);f(k);if(k>=1){A.tick=null;A.busy=0;done()}}};
    /* 02/12 (người dùng dặn): gấp từng cánh một, chậm; mỗi cánh tự chọn màu giấy */
    const rayP=()=>{const n=A.obj.n;xPan('<p class="xt">⭐ Cánh <b>'+(A.i+1)+'/'+n+'</b> · chọn màu giấy cho cánh này rồi gấp</p>'+xChips('rc',PS_C.map(c=>xSw(c[1])+c[0]),A.ci)+'<div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="ray">Gấp cánh này</button></div>');A.obj.setColor(A.i,A.ci);A.obj.setRay(A.i,.22)};
    const fold=()=>{if(A.step!=='pick'||A.busy)return;A.step='fold';A.cs=[];A.i=0;A.ci=A.c;for(let i=0;i<A.obj.rays;i++)A.obj.setRay(i,0);rayP()};
    const foldRay=()=>{if(A.step!=='fold'||A.busy)return;const i=A.i,n=A.obj.n;A.cs[i]=A.ci;xPan('<p class="xt">⭐ Gấp cánh '+(i+1)+'/'+n+'</p><p class="xb in">Hít vào… gấp mép giấy</p>');
      setTimeout(()=>{const p=box.querySelector('.sn-pan .xb');if(p&&A.step==='fold'){p.textContent='Thở ra… vuốt cánh cho nhọn';p.className='xb out'}},1300);
      anim(2600,k=>A.obj.setRay(i,.22+.78*k),()=>{A.i++;if(A.i<n){rayP();return}
        xPan('<p class="xt">⭐ Gắn hai chóp trước sau cho sao phồng lên</p><p class="xb out">Thở ra…</p>');anim(1800,k=>{A.obj.setRay(n,k*2);A.obj.setRay(n+1,k*2-1)},()=>review())})};
    /* 05/12 (người dùng dặn): gấp xong không thở nữa, xem trước ngôi sao rồi chọn treo cửa sổ, cất Túi An Yên hoặc tặng kèm lời nhắn */
    const review=()=>{A.step='rev';xPan('');const c={t:A.t,c:A.c,p:A.p,l:A.l,cs:A.cs.slice()};xReview({title:'⭐ Ngôi sao giấy của bạn',obj:(()=>{const o=pstarObj(c,1);o.setLit(1);return o})(),tilt:.1,line:PS_T[c.t][0]+' · giấy '+PS_C[c.c][0].toLowerCase()+' · '+PS_P[c.p][0].toLowerCase()+' · đèn '+PS_L[c.l][0].toLowerCase(),
      sub:'Ở Thụy Điển, suốt tháng 12 nhà nào cũng treo đèn ngôi sao giấy (adventsstjärna) ở cửa sổ, để đêm dài có thêm ánh sáng cho người đi ngang.',quote:'Mang Yên về: tối nay, bật một ngọn đèn nhỏ ở cửa sổ nhà mình.',
      extra:[{t:'🪟 Treo lên cửa sổ',go:()=>{setTimeout(()=>{if(R.act!==A)return;xCloseCard();A.step='win';R.winHi.forEach(m=>m.visible=true);winP()},0)}}],taken:()=>{if(A.obj){R.g.remove(A.obj);A.obj=null}},
      bag:{kind:'paperstar',label:PS_T[c.t][0]+' · '+PS_C[c.c][0].toLowerCase(),data:Object.assign({where:'Nhà Ông Già Noel'},c)},close:()=>A.end()})};
    const winP=()=>xPan('<p class="xt">🪟 Treo sao lên ô kính nào? (ô sáng viền vàng)</p><div class="xb2" style="justify-content:center">'+PS_W.map((w,i)=>'<button type="button" data-x="w:'+i+'"'+(xLS('xyPStars',{})[i]?' title="Ô này đã có sao, treo sao mới sẽ thay sao cũ"':'')+'>'+w[0]+(xLS('xyPStars',{})[i]?' ✦':'')+'</button>').join('')+'</div><div class="xb2"><button type="button" data-x="stop">Dừng</button></div>');
    const hang=i=>{if(A.step!=='win'||A.busy)return;A.w=i;A.step='hang';R.winHi.forEach(m=>m.visible=false);xPan('<p class="xt">⭐ Mang sao tới '+PS_W[i][0].toLowerCase()+'…</p>');const w=PS_W[i],to=[w[1],w[2],R.D/2-.24],fr=A.obj.position.clone(),s0=.2,s1=w[3];
      R.cam={p:[w[1]*.55,1.7,R.D/2-2.6],l:[w[1],w[2]-.15,R.D/2-.2],k:.7};
      anim(1800,k=>{const e=k*k*(3-2*k);A.obj.position.set(fr.x+(to[0]-fr.x)*e,fr.y+(to[1]-fr.y)*e+Math.sin(e*Math.PI)*.35,fr.z+(to[2]-fr.z)*e);A.obj.scale.setScalar(s0+(s1-s0)*e);A.obj.rotation.y=-Math.PI/2*(1-e)+Math.PI*e;A.obj.rotation.z=Math.sin(e*12)*.08*(1-e)},()=>{A.obj.rotation.y=Math.PI;light()})};
    const light=()=>{A.obj.setLit(1);const L=xLS('xyPStars',{}),c={t:A.t,c:A.c,p:A.p,l:A.l,cs:A.cs.slice()},w=A.w;L[w]=c;xSave('xyPStars',L);R.g.remove(A.obj);A.obj=null;xRoomStars(R);try{xOutStars()}catch(e){}xPan('');caption('✨ Sao đã sáng ở '+PS_W[w][0].toLowerCase()+'. Từ quảng trường nhìn vào, ô cửa này có ánh sáng của bạn.',6000);setTimeout(()=>{if(R.act===A)A.end()},2600)};
    A.end=cancel=>{if(A.stop)A.stop();A.tick=null;if(A.obj){R.g.remove(A.obj);A.obj=null}R.winHi.forEach(m=>m.visible=false);xPan('');R.cam=null;me.visible=true;if(R.act===A)R.act=null;if(cancel)P.dest=null};
    A.on=k=>{const [key,i]=k.split(':');if(key==='stop'){A.end(true);caption('Bạn dừng làm sao. Lúc nào muốn thì chạm bàn sao giấy nhé.',4000);return}
      if(A.step==='pick'&&i!=null){A[key]=+i;pick();show();return}if(A.step==='fold'&&key==='rc'&&!A.busy){A.ci=+i;rayP();return}if(key==='ray'){foldRay();return}if(key==='go')fold();else if(key==='w')hang(+i)};
    A.tap=()=>{if(A.step==='fold')foldRay();return true};
    pick();show();caption('⭐ Ông đi giao quà rồi, bàn sao giấy vẫn bày sẵn. Chọn rồi gấp một chiếc nhé.',4500)};
  // ---------- Nhà chữ A: Bó lúa cho chim sẻ (julenek Na Uy, julkärve Thụy Điển) · không làm ra món gì ----------
  // Mặt trước là vách kính thật: nhìn ra hiên gỗ, cột treo lúa, Hồ Băng Lớn và trời đêm. Bệ ngồi dưới vách kính; càng ngồi yên, chim càng ở lâu.
  const WH_K=[['Lúa mạch','#e2bf6a','#c99a40'],['Yến mạch','#e8d8a0','#c8b070'],['Lúa nếp quê nhà','#e6c24a','#b8902a']];
  const WH_R=[['Dây đỏ','#c0262c'],['Dây vàng','#d9b26a'],['Dây xanh thông','#2f6a45']];
  const WH_X=[['Nơ đỏ'],['Nhánh thông'],['Quả thông'],['Để mộc']];
  function wheatObj(c,tie){const g=new THREE.Group(),[,c1,c2]=WH_K[c.k],B=XG.box;
    for(let i=0;i<26;i++){const a=i*2.4,r=.03+(i%5)*.012,tilt=.08+(i%4)*.05,x=Math.cos(a)*r,z=Math.sin(a)*r;xM(g,XG.cyl8,i%3?c1:c2,x,.25,z,.006,.62,.006,Math.sin(a)*tilt,0,-Math.cos(a)*tilt);
      const hx=x+.31*Math.cos(a)*tilt,hz=z-.31*Math.sin(a)*tilt;if(c.k===1){for(let k=0;k<3;k++)xM(g,XG.sph,c1,hx+Math.cos(a+k)*.03,-.08-k*.05,hz+Math.sin(a+k)*.03,.012,.024,.012)}else xM(g,XG.sph,c2,hx,-.1,hz,.016,.075,.016,Math.sin(a)*tilt*1.5,0,-Math.cos(a)*tilt*1.5)}
    const rope=new THREE.Group(),rings=[];g.add(rope);const rc=WH_R[c.r][1];for(const y of [.36,.42])rings.push(xM(g,XG.tor,rc,0,y,0,.06,.06,.5,Math.PI/2));xM(rope,XG.cyl,rc,0,.68,0,.006,.5,.006);
    if(c.x===0)for(const s of [-1,1])xM(rope,XG.tor,'#c0262c',s*.045,.4,.06,.04,.03,.4,0,0,s*.4);if(c.x===1)for(let k=0;k<5;k++)xM(rope,XG.cone,'#2f5a40',-.03+k*.015,.45,.06,.012,.12,.012,.4,0,-.6+k*.3);if(c.x===2)xM(rope,XG.sph,'#7a5232',.05,.36,.06,.035,.05,.035);
    /* buộc chậm: vòng dây thứ nhất, vòng thứ hai, rồi mới thắt nút, dây treo và điểm xuyết */const cl=v=>Math.max(0,Math.min(1,v));
    g.setTie=k=>{rings.forEach((m,i)=>{const u=cl((k-i*.4)/.4);m.visible=u>0;m.scale.set(.06*(1.6-.6*u),.06*(1.6-.6*u),.5)});const u=cl((k-.8)/.2);rope.visible=u>0;rope.scale.setScalar(Math.max(.01,u))};g.setTie(tie==null?1:tie);g.userData.dyn=1;return g}
  function birdObj(){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const M=(...a)=>xM(b,...a);
    M(XG.sph,'#8a6448',0,.07,0,.06,.055,.085);M(XG.sph,'#e0d2b8',0,.055,.02,.05,.042,.06);M(XG.box,'#5a3e2c',0,.09,-.09,.035,.012,.08,-.4);for(const s of [-1,1])M(XG.box,'#6e4c34',s*.055,.08,-.01,.012,.04,.09,.1);
    const h=new THREE.Group();h.position.set(0,.12,.06);b.add(h);xM(h,XG.sph,'#7a5a3e',0,0,0,.042,.04,.042);xM(h,XG.sph,'#d9ccb4',0,-.01,.02,.03,.025,.025);xM(h,XG.cone,'#3a3030',0,-.004,.05,.009,.03,.009,Math.PI/2);for(const s of [-1,1])xM(h,XG.sph,'#111111',s*.03,.01,.025,.007,.007,.007);
    for(const s of [-1,1])xM(b,XG.cyl8,'#a07a5a',s*.02,.02,0,.004,.04,.004);g.userData={h,b};g.scale.setScalar(1.5);g.userData.dyn=1;return g}
  const AF_ROOM=xRoom({k:'aframe',x:850,W:4.6,D:5.2,WH:1.0,doorX:-1.4,exitZ:6,entZ:-.9,name:'Nhà chữ A',icon:'🌾',camY:1.85,label:'🌾 Vào Nhà chữ A',
    msg:'🌾 Nhà chữ A · chạm giỏ lúa bên trái để treo bó lúa cho chim sẻ, chạm bệ dưới vách kính để ngồi ngắm hồ · 🚪 Ra cửa để ra ngoài',sitMsg:'🌾 Ngồi bệ kính. Hồ Băng Lớn lặng im, tuyết rơi chậm ngoài hiên.',
    q:'Ngoài kia có vài chú chim sẻ đang đói. Bạn muốn làm gì?',how:['Chạm giỏ lúa sát vách trái để buộc một bó lúa và treo lên cột ngoài hiên','Chạm bệ dưới vách kính để ngồi; có lúa treo hôm nay thì chim sẻ sẽ tới','Càng ngồi yên chim càng ở lâu; chạm vào cảnh là chim giật mình bay đi, chốc lát lại về'],
    build(R,g){const W=R.W,D=R.D,M=(...a)=>xM(g,...a),B=XG.box;
      xShell(R,g,{RH:3.6,floor:'#b08050',wall:'#c8996a',wain:'#8a5a36',wainH:.5,trim:'#5e3a22',planks:'#a87446',ceil:'#c8996a',beam:'#6e4a30',frame:'#4a3424',door:'#6e4a30',doorL:'#5a3a24',gable:'#c8996a',doorX:-1.4,doorW:1.0,glassFront:1,tieY:2.85,
        floorFx:M=>{for(let i=1;i<10;i++)M(B,'#9a6a40',-W/2+i*W/10,.002,0,.02,.006,D)},wins:[['b',0,2.9,.7,.7]]});
      // vách kính trước: kính thật trong suốt, song gỗ chia ô
      {const z=D/2,tri=new THREE.Shape();tri.moveTo(-W/2,0);tri.lineTo(W/2,0);tri.lineTo(W/2,1.0);tri.lineTo(0,4.6);tri.lineTo(-W/2,1.0);tri.closePath();const gl=new THREE.Mesh(new THREE.ShapeGeometry(tri),new THREE.MeshBasicMaterial({color:'#bcd4e6',transparent:true,opacity:.08,depthWrite:false,side:THREE.DoubleSide}));gl.position.set(0,0,z);gl.userData.dyn=1;g.add(gl);
        const a=Math.atan2(3.6,W/2),L0=Math.hypot(W/2,3.6);for(const s of [-1,1])M(B,'#4a3424',s*W/4,1+1.8,z,L0,.1,.1,0,0,-s*a);M(B,'#4a3424',0,.03,z,W,.08,.12);M(B,'#4a3424',0,.55,z,W,.06,.08);for(const x of [-.75,1.75])M(B,'#4a3424',x,1.6,z,.06,3.2*(1-Math.abs(x)/(W/2))+.4,.08);M(B,'#4a3424',0,2.6,z,2.2,.06,.08)}
      // ngoài hiên: sàn gỗ, lan can, cột treo lúa có cánh tay móc; dưới là tuyết, xa là hồ băng, rặng thông, trời đêm
      {const z=D/2;M(B,'#8a6440',0,-.06,z+1.2,W+1.2,.12,2.4);for(let i=-5;i<=5;i++)M(B,'#7a5434',i*.5,.45,z+2.35,.07,.9,.07);M(B,'#7a5434',0,.92,z+2.35,W+1.2,.07,.1);M(B,SNOW,0,.97,z+2.35,W+1.2,.04,.12);
        M(B,SNOW,0,-.6,z+14,60,.1,26);const ice=xM(g,B,'#a9c2d4',0,-.54,z+16,40,.02,12);ice.userData.dyn=0;
        for(let i=0;i<22;i++){const x=(i%2?1:-1)*(3+((i*37)%18)),zz=z+4+((i*53)%20),h=2+((i*29)%30)/10;if(Math.abs(x)<6&&zz<z+22&&zz>z+9)continue;M(XG.cone,'#24483a',x,-.55+h/2,zz,h*.3,h,h*.3);M(XG.cone,SNOW,x,-.55+h*.72,zz,h*.16,h*.3,h*.16)}
        const px=.55,pz=z+2.12;M(XG.cyl,'#6e4a30',px,1.1,pz,.06,2.3,.06);M(B,'#6e4a30',px+.22,2.1,pz,.46,.06,.06);M(XG.cyl,SNOW,px,2.26,pz,.065,.03,.065);M(XG.tor,'#3a3030',px+.4,2.02,pz,.04,.04,.3,0,Math.PI/2);R.post=[px+.4,2.02,pz];/* 02/12 (người dùng dặn): cột cao hơn, sát lan can, bông lúa rủ ngang mặt lan can để chim đậu lan can mổ */
        const cv=document.createElement('canvas');cv.width=512;cv.height=256;const x=cv.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#0a1630');gr.addColorStop(.6,'#1c3458');gr.addColorStop(1,'#3a5878');x.fillStyle=gr;x.fillRect(0,0,512,256);
        x.globalAlpha=.25;x.fillStyle='#6ee8b0';x.beginPath();x.moveTo(0,90);for(let i=0;i<=16;i++)x.lineTo(i*32,70+Math.sin(i*.8)*22);for(let i=16;i>=0;i--)x.lineTo(i*32,120+Math.sin(i*.6)*16);x.fill();x.globalAlpha=1;x.fillStyle='#ffffff';for(let i=0;i<120;i++){x.globalAlpha=.3+((i*13)%7)/10;x.fillRect((i*97)%512,(i*41)%150,1.6,1.6)}
        const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const sky=new THREE.Mesh(new THREE.PlaneGeometry(80,30),new THREE.MeshBasicMaterial({map:tx,fog:false}));sky.position.set(0,12,z+26);sky.rotation.y=Math.PI;sky.userData.dyn=1;g.add(sky);
        const lg=new THREE.Group();lg.userData.dyn=1;g.add(lg);R.lusG=lg;const bg=new THREE.Group();bg.userData.dyn=1;g.add(bg);R.birdG=bg;xLight(g,'#ffe2b0',1.6,5,px,2.2,z+.6)}
      // bệ ngồi dưới vách kính: nệm, chăn, gối
      {const bz=D/2-.38;M(B,'#7a5232',.55,.22,bz,1.9,.44,.6);M(B,'#efe2c8',.55,.48,bz,1.84,.08,.56);M(B,'#a8382c',.95,.54,bz-.05,.8,.04,.5,0,.2,0);M(XG.sph,'#2f5a4a',-.25,.62,bz+.05,.16,.12,.07,.2);M(XG.sph,'#d9b26a',1.35,.62,bz+.05,.16,.12,.07,-.2)}
      // giỏ lúa và cuộn dây sát vách trái; kệ thấp, đèn bão, tấm thảm
      {const bx=-W/2+.5,bz=-.3;M(XG.cyl,'#a07a48',bx,.22,bz,.28,.44,.28);M(XG.tor,'#8a6438',bx,.44,bz,.28,.28,.3,Math.PI/2);for(let i=0;i<14;i++){const a=i*2.4,r=.05+(i%4)*.04;M(XG.cyl8,i%2?'#e2bf6a':'#c99a40',bx+Math.cos(a)*r,.62,bz+Math.sin(a)*r,.008,.5,.008,Math.sin(a)*.25,0,-Math.cos(a)*.25)}
        WH_R.forEach((r,i)=>M(XG.cyl,r[1],bx+.1,.05,bz+.42+i*.13,.06,.1,.06));M(XG.cyl,'#d9c7a6',bx+.1,.11,bz+.42,.02,.02,.02)}
      {const sx=W/2-.45,sz=-.8;M(B,'#6e4a30',sx,.3,sz,.5,.6,1.4);M(B,'#5a3a24',sx,.62,sz,.56,.04,1.46);M(XG.cyl,'#2c2620',sx,.68,sz-.4,.1,.04,.1);M(XG.cyl,'#ffe2a0',sx,.8,sz-.4,.07,.18,.07,0,0,0,{basic:1});M(XG.cyl,'#2c2620',sx,.92,sz-.4,.1,.03,.1);xLight(g,'#ffd9a0',2.2,5,sx-.4,1.0,sz-.4);
        for(let i=0;i<4;i++)M(B,['#8e2a28','#2f5a40','#d9b26a','#3e5a7a'][i],sx,.71+i*.035,sz+.2,.3,.03,.22,0,i*.2,0);M(XG.cyl,'#f1e7d6',sx,.72,sz+.5,.05,.12,.05)}
      [[1.2,'#2f5a4a'],[1.05,'#efe2c8'],[.85,'#a8382c'],[.55,'#efe2c8']].forEach(([r,c],i)=>M(XG.cyl,c,0,.005+i*.002,-.3,r,.01,r*1.2));
      {const ly=R.WH+2.4;M(XG.cyl,'#2c2620',0,ly+.5,-.3,.006,1,.006);M(B,'#2c2620',0,ly,-.3,.2,.28,.2);M(XG.sph,'#ffe2a0',0,ly,-.3,.08,.11,.08,0,0,0,{basic:1})}
      xLight(g,'#ffe2b0',3.5,9,0,2.6,-.3);
      R.seats=[{px:.55,pz:D/2-.45,ax:.55,az:D/2-1.25,a:0,y:.3,hit:null}];
      xSpot(R,g,'wheat',-W/2+.5,.5,-.3,.9,1.2,1.0,-W/2+1.25,-.3,-Math.PI/2);
      xSpot(R,g,'bench',.55,.5,D/2-.4,2.0,1.0,.8,.55,D/2-1.25,0);
      R.obs=[[-W/2,-W/2+.85,-.75,.45],[W/2-.75,W/2,-1.55,-.05],[-.45,1.55,D/2-.75,D/2]];
      xLusHung(R)},
    tick(R,dt,t){if(R.birdG)R.birdG.children.forEach(b=>birdStep(R,b,dt,t))}});
  AF_ROOM.camClamp=(cx,cz)=>[Math.max(-1.1,Math.min(1.1,cx)),Math.max(-AF_ROOM.D/2+.35,Math.min(AF_ROOM.D/2-.35,cz))];AF_ROOM.camMaxY=2.7;
  AF_ROOM.items=[{icon:'🌾',t:'Bó lúa cho chim sẻ',s:'Khoảng 2 phút · 3 loại lúa, 3 màu dây, 4 kiểu điểm xuyết',go:()=>xGoSpot(AF_ROOM,'wheat')},{icon:'🪟',t:'Ngồi bệ kính ngắm hồ',s:'Có lúa treo hôm nay thì chim sẻ sẽ tới',go:()=>xGoSpot(AF_ROOM,'bench')}];
  const xToday=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
  function xLusHung(R){const g=R.lusG;if(!g)return;while(g.children.length)g.remove(g.children[0]);const L=xLS('xyWheat',null);if(!L||L.d!==xToday())return;const o=wheatObj(L.c,1);o.position.set(R.post[0],R.post[1]-.93,R.post[2]);g.add(o)}
  /* chim sẻ: bay tới chỗ đậu, nhảy, mổ lúa; giật mình thì bay đi */
  const BIRD_SP=[[.62,.99,2.35],[1.3,.99,2.35],[.36,.99,2.35],[1.56,.99,2.35],[1.82,.99,2.35]];/* đậu dọc thanh trên lan can hai bên bó lúa, quay mặt vào bó lúa */
  function birdStep(R,b,dt,t){const q=b.userData,[px,,pz]=R.post;if(q.st==='in'||q.st==='out'){q.k=Math.min(1,(performance.now()-q.ts)/(q.st==='in'?2200:1300));const e=q.k,f=q.from,o=q.to;b.position.set(f[0]+(o[0]-f[0])*e,f[1]+(o[1]-f[1])*e+Math.sin(e*Math.PI)*.8,f[2]+(o[2]-f[2])*e);
      q.b.rotation.z=Math.sin(t*40)*.25;b.lookAt(R.g.position.x+o[0],R.g.position.y+b.position.y,R.g.position.z+o[2]+.0001);if(q.k>=1){if(q.st==='out'){b.visible=false;q.st='gone'}else{q.st='sit';q.b.rotation.z=0;q.face=Math.atan2(px-b.position.x,pz-b.position.z);b.rotation.set(0,q.face+(Math.random()-.5)*.5,0)}}return}
    if(q.st==='sit'){q.c=(q.c||0)-dt;if(q.c<=0){q.c=.6+Math.random()*1.6;q.act=Math.random()<.55?'peck':'hop';q.t0=t;if(q.act==='hop'){b.rotation.y=(q.face||0)+(Math.random()-.5)*.8}}
      const u=t-(q.t0||0);if(q.act==='peck'&&u<.5)q.h.rotation.x=Math.sin(u/.5*Math.PI)*.9;else q.h.rotation.x=0;if(q.act==='hop'&&u<.3)q.b.position.y=Math.sin(u/.3*Math.PI)*.04;else q.b.position.y=0}}
  function birdFly(R,b,to){const q=b.userData,s=Math.random()<.5?-1:1;q.from=[s*(4+Math.random()*2),2.6+Math.random(),R.D/2+3+Math.random()*3];q.to=to;q.k=0;q.ts=performance.now();q.st='in';b.visible=true;b.position.set(...q.from)}
  function birdScare(R){for(const b of R.birdG.children){const q=b.userData;if(q.st==='sit'||q.st==='in'){q.from=b.position.toArray();const s=b.position.x>0?1:-1;q.to=[s*(5+Math.random()*2),3.2,R.D/2+4];q.k=0;q.ts=performance.now();q.st='out'}}}
  AF_ROOM.start=function(id){const R=AF_ROOM;if(id==='wheat')wheatAct(R);else if(id==='bench')watchAct(R,false)};
  function wheatAct(R){const bx=-R.W/2+.5,hold=[bx+.38,.95,-.3];R.cam={p:[bx+1.45,1.6,-.3],l:[bx+.3,.95,-.3],k:.62};me.visible=false;const A={k:0,r:0,x:0,step:'pick',obj:null};R.act=A;
    const show=()=>{if(A.obj)R.g.remove(A.obj);A.obj=wheatObj(A,A.step==='pick'?0:1);/* 02/12 (người dùng dặn): đặt bó lúa nằm ngang lúc chọn và buộc */A.obj.position.set(hold[0],hold[1]+.12,hold[2]-.4);A.obj.rotation.z=Math.PI/2;A.obj.rotation.y=Math.PI/2;R.g.add(A.obj)};
    const pick=()=>xPan('<p class="xt">🌾 <b>Bó lúa cho chim sẻ</b> · chọn rồi buộc</p>'+xChips('k',WH_K.map(k=>xSw(k[1],k[2])+k[0]),A.k,'Lúa')+xChips('r',WH_R.map(r=>xSw(r[1])+r[0]),A.r,'Dây buộc')+xChips('x',WH_X.map(x=>x[0]),A.x,'Điểm xuyết')+'<div class="xb2"><button type="button" data-x="stop">Dừng</button><button type="button" class="sn-gold" data-x="tie">Buộc dây</button></div>');
    const TT=['Hít vào… vòng dây thứ nhất quanh bó lúa','Thở ra… kéo dây cho bó lúa khít lại','Hít vào… vòng dây thứ hai','Thở ra… kéo nhẹ cho chặt','Hít vào… thắt nút, gài điểm xuyết','Thở ra… buộc xong'];
    const tie=()=>{if(A.step!=='pick')return;A.step='tie';xPan('<p class="xt">🌾 Buộc dây quanh bó lúa, thật chậm</p><p class="xb in">'+TT[0]+'</p>');let ph=0;
      const t0=performance.now(),T=TT.length*2400;A.tick=()=>{const el=performance.now()-t0,k=Math.min(1,el/T),f=Math.min(TT.length-1,Math.floor(el/2400));if(f!==ph){ph=f;const p=box.querySelector('.sn-pan .xb');if(p){p.textContent=TT[f];p.className='xb '+(f%2?'out':'in')}}
        A.obj.setTie(k);A.obj.rotation.x=Math.sin(el/2400*Math.PI)*.12;if(k>=1){A.tick=null;A.obj.rotation.x=0;hang()}}};
    const hang=()=>{A.step='hang';xPan('<p class="xt">🌾 Mang bó lúa ra hiên, treo lên cột…</p>');R.cam={p:[.2,1.6,R.D/2-1.6],l:[R.post[0],1.35,R.post[2]],k:.6};const fr=A.obj.position.clone(),to=[R.post[0],R.post[1]-.93,R.post[2]],t0=performance.now();
      A.tick=()=>{const k=Math.min(1,(performance.now()-t0)/2600),e=k*k*(3-2*k);A.obj.position.set(fr.x+(to[0]-fr.x)*e,fr.y+(to[1]-fr.y)*e+Math.sin(e*Math.PI)*.6,fr.z+(to[2]-fr.z)*e);A.obj.rotation.z=Math.PI/2*(1-e);A.obj.rotation.y=Math.PI/2*(1-e);
        if(k>=1){A.tick=null;xSave('xyWheat',{d:xToday(),c:{k:A.k,r:A.r,x:A.x}});R.g.remove(A.obj);A.obj=null;xLusHung(R);caption('🌾 Bó lúa đã treo ngoài hiên. Giờ ra bệ kính ngồi yên nhé.',3500);A.end(false,true);
          const s=R.spots.find(q=>q.id==='bench');xWalk(R,s.ax,s.az,s.a,()=>watchAct(R,true))}}};
    A.end=(cancel,keep)=>{A.tick=null;if(A.obj){R.g.remove(A.obj);A.obj=null}xPan('');R.cam=null;me.visible=true;if(R.act===A)R.act=null;if(cancel)P.dest=null};
    A.on=k=>{const [key,i]=k.split(':');if(key==='stop'){A.end(true);caption('Bạn dừng buộc lúa. Lúc nào muốn thì chạm giỏ lúa nhé.',4000);return}if(A.step==='pick'&&i!=null){A[key]=+i;pick();show();return}if(key==='tie')tie()};
    A.tap=()=>true;pick();show();caption('🌾 Giỏ lúa vàng thơm mùi nắng. Chọn lúa, dây buộc rồi buộc một bó.',4500)}
  function watchAct(R,fresh){xSitIn(R,0);const L=xLS('xyWheat',null),has=L&&L.d===xToday();me.visible=false;R.cam={p:[.55,1.35,R.D/2-1.0],l:[.75,1.12,R.D/2+1.6],k:.6};
    const A={t:0,t0:performance.now(),next:has?5:1e9,n:0,full:false,calm:0};R.act=A;
    const pan=()=>xPan('<p class="xt">'+(has?'🐦 Ngồi yên, thở chậm · chim sẻ: <b>'+A.n+'</b>':'🪟 Ngồi ngắm hồ. Hôm nay chưa treo lúa, chim sẻ chưa tới.')+'</p><p class="xb in">Hít vào…</p><div class="xb2"><button type="button" data-x="stop">Đứng dậy</button></div>');pan();
    A.tick=()=>{A.t=(performance.now()-A.t0)/1000;const el=box.querySelector('.sn-pan .xb');if(el){const inh=Math.floor(A.t/2.4)%2===0;el.textContent=inh?'Hít vào…':'Thở ra…';el.className='xb '+(inh?'in':'out')}
      if(!has)return;const bs=R.birdG.children,here=bs.filter(b=>b.visible&&b.userData.st!=='out').length;
      if(A.t>=A.next&&here<5){let b=bs.find(b=>!b.visible);if(!b){b=birdObj();R.birdG.add(b)}const used=bs.filter(x=>x.visible).map(x=>x.userData.sp),sp=BIRD_SP.findIndex((s,i)=>!used.includes(i));b.userData.sp=sp;const s=BIRD_SP[sp];birdFly(R,b,[s[0],s[1],R.D/2+s[2]]);A.next=A.t+8+Math.random()*4}
      if(here!==A.n){A.n=here;const e=box.querySelector('.sn-pan .xt b');if(e)e.textContent=here}
      if(!A.full&&A.t>110){A.full=true;caption('🐦 Chim đã no. Cảm ơn bạn đã ngồi yên cùng chúng.',6000)}};
    A.tap=()=>{if(has&&R.birdG.children.some(b=>b.visible&&b.userData.st==='sit')){birdScare(R);A.next=A.t+6;caption('🐦 Phạch phạch! Chim giật mình bay mất. Ngồi yên chốc lát, chúng sẽ quay lại.',3500)}return true};
    A.end=cancel=>{A.tick=null;birdScare(R);xPan('');R.cam=null;me.visible=true;if(R.sit>=0){R.sit=-1;setSit(false)}if(R.act===A)R.act=null};
    A.on=k=>{if(k==='stop'){A.end(true);caption('🌾 Bạn đứng dậy. Bó lúa vẫn treo ngoài hiên tới hết hôm nay.',4000)}};
    caption(has?(fresh?'🐦 Ngồi yên, thở chậm. Chim sẻ sẽ tới sau vài hơi thở.':'🐦 Bó lúa hôm nay vẫn còn. Ngồi yên, chim sẻ sẽ tới.'):R.sitMsg,4500)}
  // Mang Yên về: hôm nay, để ý một chú chim ngoài cửa sổ nhà mình.
  // ---------- Tư Gia Xứ Yên: nhà gỗ đỏ viền trắng mái cỏ kiểu nhà chài Bắc Âu (rorbu) trên bờ Hồ Băng Lớn ----------
  // ván dọc sơn đỏ, nẹp góc và khung cửa trắng, cửa sổ bốn ô, mái dốc hai mái lợp cỏ (mùa đông phủ tuyết, mép cỏ lộ ra), đầu hồi quay ra hồ, móng đá, hiên gỗ nhỏ có lan can nhìn ra hồ, thuyền gỗ kéo lên bờ
  const TGH={g:null,c:null,i:0,x:0,z:0,ry:0,W:7.2,D:5.2};
  // 30/11: gopKhoi(root, srcs, skip): gộp mọi mảnh đứng yên trong srcs (cùng vật liệu) thành một lưới, đặt trong root theo toạ độ của root
  // nên root di chuyển (du thuyền) thì khối gộp đi theo. Bản gốc ẩn (userData.gopAn) nhưng vẫn ở chỗ cũ để chạm; khối gộp không nhận chạm.
  // Bỏ qua: kính và vật trong suốt, vật đã ẩn, vật có hàm vẽ riêng, và mọi vật mà skip(vật hoặc cha của nó) trả true. Bản sao của hàm cùng tên trong js/world3d.js (Xứ Yên chạy riêng, không có hàm đó).
  function gopKhoi(root,srcs,skip){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),mm=new THREE.Matrix4(),nm=new THREE.Matrix3(),out=[],OBR=THREE.Object3D.prototype.onBeforeRender;
    for(const s of srcs)s.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||o.morphTargetInfluences||o.onBeforeRender!==OBR)return;const mt=o.material,a=o.geometry.attributes;if(!mt.visible||mt.transparent||!a.position||!a.normal||(mt.map&&!a.uv))return;
      for(let p=o;p&&p!==root;p=p.parent)if(!p.visible||(skip&&skip(p)))return;const k=mt.id+'|'+o.renderOrder+'|'+!!a.color;if(!by.has(k))by.set(k,[]);by.get(k).push(o)});
    for(const ms of by.values()){if(ms.length<2)continue;const mt=ms[0].material,col=!!ms[0].geometry.attributes.color,uv=!!mt.map;let nv=0,ni=0;for(const o of ms){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
      const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=col?new Float32Array(nv*3):null,U=uv?new Float32Array(nv*2):null,I=new (nv>65535?Uint32Array:Uint16Array)(ni);let v0=0,i0=0;
      for(const o of ms){const g=o.geometry,pa=g.attributes.position,na=g.attributes.normal,ca=g.attributes.color,ua=g.attributes.uv,n=pa.count;mm.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mm);const e=mm.elements,f=nm.elements,flip=mm.determinant()<0;
        for(let v=0;v<n;v++){const x=pa.getX(v),y=pa.getY(v),z=pa.getZ(v),q=(v0+v)*3;P[q]=e[0]*x+e[4]*y+e[8]*z+e[12];P[q+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[q+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
          const b0=na.getX(v),b1=na.getY(v),b2=na.getZ(v),nx=f[0]*b0+f[3]*b1+f[6]*b2,ny=f[1]*b0+f[4]*b1+f[7]*b2,nz=f[2]*b0+f[5]*b1+f[8]*b2,l=Math.hypot(nx,ny,nz)||1;N[q]=nx/l;N[q+1]=ny/l;N[q+2]=nz/l;
          if(C){C[q]=ca.getX(v);C[q+1]=ca.getY(v);C[q+2]=ca.getZ(v)}if(U){U[(v0+v)*2]=ua.getX(v);U[(v0+v)*2+1]=ua.getY(v)}}
        const ix=g.index,cnt=ix?ix.count:n;for(let i=0;i<cnt;i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;I[i0+i]=v0+a;I[i0+i+1]=v0+(flip?c:b);I[i0+i+2]=v0+(flip?b:c)}v0+=n;i0+=cnt}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));if(C)geo.setAttribute('color',new THREE.BufferAttribute(C,3));if(U)geo.setAttribute('uv',new THREE.BufferAttribute(U,2));geo.setIndex(new THREE.BufferAttribute(I,1));geo.computeBoundingSphere();
      const m=new THREE.Mesh(geo,mt);m.renderOrder=ms[0].renderOrder;m.raycast=()=>{};m.userData.gopKhoi=true;root.add(m);out.push(m);for(const o of ms){o.visible=false;o.userData.gopAn=true}}
    return out}
  function tgBuild(){const g=new THREE.Group(),tgMat=new Map()/* 30/11: cùng màu dùng chung một vật liệu để gộp được */,M=(geo,c,x,y,z,sx,sy,sz,rx,ry,rz,basic)=>{const k=(basic?'b':'l')+c;if(!tgMat.has(k))tgMat.set(k,basic?new THREE.MeshBasicMaterial({color:c}):lam(c));const m=new THREE.Mesh(geo,tgMat.get(k));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);return m},bx=new THREE.BoxGeometry(1,1,1),W=TGH.W,D=TGH.D,h=2.6,b0=.5,RED='#a3262a',WH='#f2efe8',rt=Math.atan(1.0),rh=Math.tan(rt)*(W/2+.35);
    // móng đá, thân nhà ván dọc đỏ (local: z+ là đầu hồi quay ra hồ, cửa ở mặt bên x+)
    M(bx,'#8c8a86',0,b0/2,0,W+.3,b0,D+.3);for(let i=0;i<10;i++)M(bx,i%2?'#7c7a76':'#9a9792',-W/2+.36+i*(W/9.2),b0*.5,D/2+.16,.62,b0*.7,.04);
    M(bx,RED,0,b0+h/2,0,W,h,D);for(let i=0;i<=24;i++){const xx=-W/2+i*W/24;M(bx,'#8e2024',xx,b0+h/2,D/2+.01,.05,h,.02);M(bx,'#8e2024',xx,b0+h/2,-D/2-.01,.05,h,.02)}for(let i=0;i<=17;i++){const zz=-D/2+i*D/17;for(const sx of [-1,1])M(bx,'#8e2024',sx*(W/2+.01),b0+h/2,zz,.02,h,.05)}
    for(const sx of [-1,1])for(const sz of [-1,1])M(bx,WH,sx*(W/2+.03),b0+h/2,sz*(D/2+.03),.14,h+.04,.14);/* nẹp góc trắng */
    // đầu hồi ván đỏ (tam giác) hai đầu
    for(const sz of [-1,1]){const tri=new THREE.Shape();tri.moveTo(-W/2,0);tri.lineTo(W/2,0);tri.lineTo(0,rh-.25);tri.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(tri),lam(RED));m.position.set(0,b0+h,sz*(D/2+.005));if(sz<0)m.rotation.y=Math.PI;g.add(m)}
    // mái cỏ hai mái: lớp cỏ nâu xanh dày, tuyết phủ phía trên, mép cỏ lộ; diềm mái trắng ở đầu hồi
    const Lr=(W/2+.45)/Math.cos(rt);for(const sd of [-1,1]){const cx=sd*(W/4+.12),cy=b0+h+rh/2-.12;M(bx,'#6f5f40',cx,cy,0,Lr,.34,D+.9,0,0,-sd*rt);M(bx,'#7e7a4a',cx+sd*.02,cy+.12,0,Lr-.1,.12,D+.85,0,0,-sd*rt);M(bx,SNOW,cx-sd*.05,cy+.26,0,Lr-.5,.16,D+.7,0,0,-sd*rt);
      for(const sz of [-1,1])M(bx,WH,cx,cy-.05,sz*(D/2+.46),Lr+.06,.2,.08,0,0,-sd*rt)}/* diềm trắng */
    M(bx,'#8c8a86',-W*.18,b0+h+rh*.62,-D*.18,.55,1.6,.55);M(bx,SNOW,-W*.18,b0+h+rh*.62+.84,-D*.18,.62,.1,.62);/* ống khói đá */
    // cửa sổ bốn ô khung trắng: đầu hồi quay ra hồ hai tầng, mặt bên
    const win=(x,y,z,ry2,w=.85,hh=1.0)=>{const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry2;const a=(geo,c,xx,yy,zz,sx,sy,sz,basic)=>{const m=new THREE.Mesh(geo,basic?new THREE.MeshBasicMaterial({color:c}):lam(c));m.position.set(xx,yy,zz);m.scale.set(sx,sy,sz);q.add(m);if(basic)xmasOnly.push(m)};a(bx,'#ffd79a',0,0,.02,w,hh,.02,1);a(bx,WH,0,hh/2+.06,.05,w+.24,.12,.06);a(bx,WH,0,-hh/2-.06,.05,w+.24,.12,.06);for(const sx of [-1,1])a(bx,WH,sx*(w/2+.06),0,.05,.12,hh+.24,.06);a(bx,WH,0,0,.05,.05,hh,.05);a(bx,WH,0,0,.05,w,.05,.05);g.add(q)};
    win(-1.5,b0+1.45,D/2,0);win(1.5,b0+1.45,D/2,0);win(0,b0+h+.95,D/2,0,.6,.75);win(-1.4,b0+1.45,-D/2,Math.PI);win(W/2,b0+1.45,-1.4,Math.PI/2);win(-W/2,b0+1.45,.6,-Math.PI/2);win(-W/2,b0+1.45,-1.6,-Math.PI/2);
    // cửa gỗ trắng ở mặt bên, bậc gỗ; hiên gỗ có lan can ở đầu hồi quay ra hồ
    M(bx,WH,W/2+.04,b0+1.05,1.2,.06,2.1,1.05);M(bx,'#d9d4ca',W/2+.08,b0+1.05,1.2,.02,1.8,.8);M(bx,"#c9a24a",W/2+.1,b0+1.0,.9,.04,.08,.08);M(bx,'#9a7a56',W/2+.75,.32,1.2,1.3,.12,1.3);M(bx,'#9a7a56',W/2+.75,.12,1.2,1.3,.12,1.3);
    M(bx,'#9a7a56',0,.42,D/2+1.3,W-.6,.12,2.4);for(const sx of [-1,1])M(bx,'#7a5a40',sx*(W/2-.4),.95,D/2+1.3,.08,.08,2.4);M(bx,'#7a5a40',0,.95,D/2+2.45,W-.7,.08,.08);for(let i=0;i<9;i++){const xx=-W/2+.4+i*(W-.8)/8;M(bx,'#7a5a40',xx,.68,D/2+2.45,.08,.55,.08)}M(bx,SNOW,0,.5,D/2+1.3,W-.7,.04,2.3);
    {const ch=(x)=>{M(bx,'#a07a56',x,.75,D/2+1.0,.5,.06,.5);M(bx,'#a07a56',x,1.0,D/2+.78,.5,.5,.06)};ch(-1.3);ch(1.3)}/* hai ghế gỗ trên hiên */
    // 28/11: bỏ thuyền gỗ trước cửa nhà theo yêu cầu
    TGH.light=new THREE.PointLight('#ffc27a',2.5,8,1.6);TGH.light.userData.i0=2.5;houseWarm.push(TGH.light);/* ban ngày tắt */TGH.light.position.set(0,b0+1.4,D/2+1.2);g.add(TGH.light);
    {const c=document.createElement('canvas');c.width=256;c.height=96;const g2=c.getContext('2d');g2.fillStyle='#f2efe8';g2.fillRect(0,0,256,96);g2.strokeStyle='#a3262a';g2.lineWidth=5;g2.strokeRect(5,5,246,86);g2.fillStyle='#7a1c20';g2.font='600 30px Cambria,Noto Serif,Georgia,serif';g2.textAlign='center';g2.fillText('Nhà Mái Cỏ Riêng',128,60,236);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.49),new THREE.MeshLambertMaterial({map:t}));m.position.set(W/2+.06,b0+1.75,-.2);m.rotation.y=Math.PI/2;g.add(m)}
    gopKhoi(g,g.children.slice(),p=>xmasOnly.includes(p));/* 30/11: Tư Gia Xứ Yên 140 mảnh (từng nẹp ván đỏ là một mảnh) vẽ thành khoảng chục khối; ô cửa sáng chỉ bật mùa Giáng sinh giữ riêng */
    sc.add(g);TGH.g=g}
  // đặt nhà cố định ở bờ đông, hiên quay ra hồ hướng về đồi chùa; va chạm thân nhà
  tgBuild();applyFx();/* áp lại ngày đêm cho đèn, cửa sổ Nhà Mái Cỏ vừa dựng */TGH.x=HOME.x;TGH.z=HOME.z;TGH.ry=HOME.ry;TGH.g.position.set(HOME.x,H(HOME.x,HOME.z)-.1,HOME.z);TGH.g.rotation.y=HOME.ry;TGH.c=[HOME.x,HOME.z,4.4];colliders.push(TGH.c);blockBox(HOME.x,HOME.z,HOME.ry,TGH.W/2+.15,TGH.D/2+.15);
  window.__homeView=()=>{const ux=Math.sin(TGH.ry),uz=Math.cos(TGH.ry),px=Math.cos(TGH.ry),pz=-Math.sin(TGH.ry),y=H(TGH.x,TGH.z);return {house:[TGH.x,TGH.z],cam:[TGH.x+ux*20+px*9,y+7,TGH.z+uz*20+pz*9],see:[TGH.x,y+2.5,TGH.z],door:[TGH.x+px*9-ux*2,y+3,TGH.z+pz*9-uz*2]}};
  // ---------- Bên trong Nhà Mái Cỏ Riêng: một gian ấm kiểu nhà gỗ Thuỵ Điển, dựng khi vào lần đầu, đặt riêng dưới mặt đất như chòi lửa.
  // Vách ván dọc sơn trắng ngà, sàn ván thông rộng, trần dốc theo mái có xà ngang; lò sưởi gang có lửa sau ô kính, ấm nước trên nóc lò;
  // bàn ăn gỗ với 6 ghế song (6 chỗ ngồi), thảm sọc đỏ trắng, đèn thả trên bàn, góc bếp nhỏ, ghế băng dưới cửa sổ nhìn ra hồ, ghế bành đọc sách ----------
  const HI={x:470,y:-80,z:420,g:null,floor:null,seats:[],fl:null,light:null,kettle:null,sit:-1,seatTo:-1,camY:2.25,li:7,hx:TGH.W/2-.15,hz:TGH.D/2-.15,tb:[-.4,0],st:[-2.95,-.5],
    msg:'🏡 Nhà Mái Cỏ Riêng · chạm sàn để đi, chạm ghế quanh bàn để ngồi · 🚪 Ra cửa để ra ngoài',sitMsg:'🏡 Ngồi bên bàn gỗ. Lửa lò sưởi tí tách, ngoài cửa sổ hồ băng lặng yên.'};
  HI.ent=[HI.hx-1.5,1.2,-Math.PI/2];HI.yaw=Math.PI/2+.6;/* camera chếch về góc phòng cạnh cửa cho rộng tầm nhìn */HI.kp=[HI.st[0]+.05,1.3,HI.st[1]+.2];HI.build=()=>homeBuild();
  HI.clamp=(lx,lz)=>{lx=Math.max(-HI.hx+.4,Math.min(HI.hx-.4,lx));lz=Math.max(-HI.hz+.4,Math.min(HI.hz-.7,lz));if(lz<-.15&&lx>HI.hx-1.0)lx=HI.hx-1.0;
    const ox=lx-HI.tb[0],oz=lz-HI.tb[1],tx=1.5,tz=1.2;if(Math.abs(ox)<tx&&Math.abs(oz)<tz){if(tx-Math.abs(ox)<tz-Math.abs(oz))lx=HI.tb[0]+(ox<0?-tx:tx);else lz=HI.tb[1]+(oz<0?-tz:tz)}
    const sx=lx-HI.st[0],sz=lz-HI.st[1],sr=Math.hypot(sx,sz);if(sr<1.1){lx=HI.st[0]+sx/(sr||1)*1.1;lz=HI.st[1]+sz/(sr||1)*1.1}
    const ax=lx+2.55,az=lz-1.75,ar=Math.hypot(ax,az);if(ar<.95){lx=-2.55+ax/(ar||1)*.95;lz=1.75+az/(ar||1)*.95}return [lx,lz]};
  HI.camClamp=(cx,cz)=>[Math.max(-HI.hx+.25,Math.min(HI.hx-.25,cx)),Math.max(-HI.hz+.25,Math.min(HI.hz-.25,cz))];
  HI.exit=()=>{const c=Math.cos(HOME.ry),sn=Math.sin(HOME.ry),lx=TGH.W/2+1.9,lz=1.2;P.x=HOME.x+lx*c+lz*sn;P.z=HOME.z-lx*sn+lz*c;P.a=Math.atan2(c,-sn);P.yaw=P.a};/* đứng cách bậc cửa 1 m, quay lưng về nhà */
  // ---------- Bên trong Rạp Xiếc (theo ảnh mẫu 28/11): dựng khi vào lần đầu, đặt riêng dưới mặt đất như chòi lửa. Trần bạt sọc đỏ kem, dây đèn bóng nhỏ chăng từ tâm ra,
  // vòng đèn tròn treo giữa; sân diễn tròn thấp màu đỏ có ngôi sao, viền bóng đèn; phía sau cổng sân khấu vòm đỏ viền đèn có biểu tượng lều xiếc và rèm nhung đỏ;
  // khán đài bậc cong hai bên có đệm đỏ, lan can; tường xanh đậm có sao vàng, đèn tường ấm, dây cờ tam giác đỏ kem; đạo cụ: hai vòng vàng, trống xiếc, bục sao, hộp quà, ngựa gỗ bập bênh.
  // Không có thú biểu diễn. Ngồi xuống khán đài: hai tay ôm ly cacao nóng (giữ hoạt động "Ly ấm" của Nhà Ấm cũ), bảng dưới màn hình cho chọn tiết mục.
  // 02/12 (người dùng chọn): thay "Ba quả bóng thở" bằng ba tiết mục, mỗi tiết mục có lựa chọn riêng, tất cả theo nhịp thở 10 giây (hít vào 4, thở ra 6):
  // 🤡 Chú hề tung bóng (3 hoặc 5 quả; hít vào bóng lên cao, thở ra bóng thấp; giữa chừng lỡ tay làm rơi một quả, gãi đầu, nhặt lên cười),
  // 🎩 Ảo thuật mũ hoa (trong mũ ra hoa, khăn lụa hoặc bông tuyết; lần đầu chỉ ra một món bé xíu), 🤸 Đi dây (cầm ô giấy hoặc sào; hít vào bước một bước, thở ra đứng yên; chao một chút rồi vững lại).
  // Nghệ sĩ chỉ ra sân khi có người ngồi xem và bấm Bắt đầu xem, đứng dậy thì vào sau rèm (không có nhân vật tự chạy làm cảnh). Nghệ sĩ diễn giữa sân diễn tròn, chỗ vốn không đi vào được, nên không vướng lối đi.
  // Lúc xem, máy quay đứng sau lưng chỗ ngồi, nhìn vào giữa sân (dưới mép mái bạt); hết tiết mục nghệ sĩ cúi chào, vào sau rèm, bảng chọn hiện lại.
  const CI={x:520,y:-80,z:420,g:null,floor:null,seats:[],fl:null,light:null,kettle:null,sit:-1,seatTo:-1,camY:2.7,camMaxY:3.6,li:0,kp:[0,0,0],RW:7.9,act:null,cam:null,
    msg:'🎪 Rạp Xiếc · chạm sàn để đi, chạm đệm đỏ trên khán đài để ngồi xem · 🚪 Ra cửa để ra ngoài',sitMsg:'🎪 Ngồi xuống đệm đỏ, hai tay ôm ly cacao nóng. Chọn một tiết mục ở bảng bên dưới.'};
  CI.ent=[0,CI.RW-1.3,Math.PI];CI.yaw=.35;CI.build=()=>circusBuild();
  const ciIn=(lx,lz)=>{const r=Math.hypot(lx,lz),th=Math.abs(Math.atan2(lx,lz));return r>4.85&&th>.66&&th<2.48};/* chỗ khán đài */
  CI.clamp=(lx,lz)=>{let r=Math.hypot(lx,lz);const mx=CI.RW-.6;if(r>mx){lx*=mx/r;lz*=mx/r;r=mx}if(ciIn(lx,lz)){lx*=4.85/r;lz*=4.85/r;r=4.85}if(r<3.45){const k=3.45/(r||1);lx*=k;lz*=k}
    for(const [cx,cz,rr] of CI.obs||[]){const ax=lx-cx,az=lz-cz,d=Math.hypot(ax,az);if(d<rr){lx=cx+ax/(d||1)*rr;lz=cz+az/(d||1)*rr}}return [lx,lz]};
  CI.camClamp=(cx,cz)=>{const rr=Math.hypot(cx,cz),mx=CI.RW-.6;return rr>mx?[cx/rr*mx,cz/rr*mx]:[cx,cz]};
  CI.exit=()=>{CI.showOff();const a=Math.atan2(FIRE2.x-RH.x,FIRE2.z-RH.z),dx=Math.sin(a),dz=Math.cos(a);P.x=RH.x+dx*10.6;P.z=RH.z+dz*10.6;P.a=a;P.yaw=a};
  CI.onSeat=i=>{const s=CI.seats[i];P.yaw=s.th;CI.show=null;cup.visible=true;setTimeout(()=>{if(RM===CI&&CI.sit===i&&!CI.show)ciPick()},50);return false};
  CI.showOff=()=>{CI.show=null;cup.visible=false;ciHide();CI.cam=null;me.visible=true;if(CI.act){CI.act=null;xPan('')}};
  /* ---- ba tiết mục: [mã, biểu tượng, tên, tên lựa chọn, các lựa chọn, tên ngắn trên nút chọn] ---- */
  const CACT=[['clown','🤡','Chú hề tung bóng','Số bóng',['3 quả','5 quả'],'Chú hề'],['hat','🎩','Ảo thuật mũ hoa','Trong mũ ra',['🌹 Hoa','🧣 Khăn lụa','❄️ Bông tuyết'],'Ảo thuật'],['rope','🤸','Đi dây','Cầm theo',['☂️ Ô giấy','🥢 Sào thăng bằng'],'Đi dây']],CSEL={a:0,o:[0,0,0]};
  const CCAP={clown:[[.5,'🎪 Đèn dịu xuống. Chú hề lạch bạch bước ra, cúi chào.'],[10,'🤡 Bóng lên cao, hít vào. Bóng xuống thấp, thở ra. Chỉ cần nhìn theo.'],[31.5,'😅 Ối, rơi mất một quả. Chú hề gãi đầu, nhặt lên, cười toe. Rơi thì nhặt lên thôi.'],[50,'☕ Một ngụm cacao ấm. Vai thả lỏng thêm chút nữa.'],[70,'Mang Yên về đời thực: hôm nay lỡ làm rơi điều gì, cứ nhặt lên, mỉm cười rồi làm tiếp.']],
    hat:[[.5,'🎪 Đèn dịu xuống. Ảo thuật gia ria cong bước ra, đứng sau chiếc bàn nhỏ có chiếc mũ.'],[10,'🎩 Hít vào, đũa phép giơ lên. Thở ra, gõ nhẹ vào mũ…'],[15.5,'🤏 Chỉ ra một chút xíu. Ảo thuật gia vuốt ria, hơi ngượng.'],[20,'✨ Thử lại nào. Hít vào thật sâu… thở ra thật chậm.'],[50,'☕ Một ngụm cacao ấm. Vai thả lỏng thêm chút nữa.'],[70,'Mang Yên về đời thực: hôm nay, tặng ai đó một điều nhỏ bất ngờ, một lời hỏi thăm cũng được.']],
    rope:[[.5,'🎪 Đèn dịu xuống. Cô nghệ sĩ đi dây bước ra, leo lên bục.'],[10,'🤸 Hít vào, bước một bước. Thở ra, đứng yên giữ thăng bằng.'],[34,'🌬 Chao một chút… rồi lại vững. Không cần hoàn hảo, chỉ cần thở.'],[50,'☕ Một ngụm cacao ấm. Vai thả lỏng thêm chút nữa.'],[60,'👏 Tới đầu dây rồi. Cô cúi chào, khán đài vỗ tay nhè nhẹ.'],[70,'Mang Yên về đời thực: hôm nay thấy chênh vênh thì dừng lại một nhịp thở, rồi bước tiếp từng bước nhỏ.']]};
  function ciPick(again){CI.act={on:ciOn};const A=CACT[CSEL.a];
    xPan('<p class="xt">🎪 <b>'+(again?'Xem tiếp một tiết mục?':'Chọn tiết mục')+'</b>'+(again?'':' · ngồi xem, thở theo nhịp')+'</p>'+xChips('a',CACT.map(a=>a[1]+' '+a[5]),CSEL.a)+xChips('o',A[4],CSEL.o[CSEL.a],A[3])
      +'<div class="xb2"><button type="button" data-x="up">Đứng dậy</button><button type="button" class="sn-gold" data-x="go">Bắt đầu xem</button></div>')}
  function ciOn(k){if(k==='up'){CI.sit=-1;setSit(false);return}if(k==='go'){ciStart();return}if(k==='stop'){ciEnd();return}
    const [a,i]=k.split(':');if(a==='a')CSEL.a=+i;else if(a==='o')CSEL.o[CSEL.a]=+i;else return;ciPick()}
  function ciStart(){const s=CI.seats[CI.sit];if(!s)return;ciBuild();ciHide();const A=CACT[CSEL.a],id=A[0],o=CSEL.o[CSEL.a],fa=s.th;
    CI.show={id,o,t:0,ci:0,fa,jt:0,ph:-1};CI.beam.visible=true;me.visible=false;cup.visible=false;/* máy quay ở sau chỗ ngồi: ẩn mình và ly cacao (hơi nước bay ngang ống kính thành mảng mờ) */
    CI.cam={p:[Math.sin(fa)*5.8,id==='rope'?2.1:1.9,Math.cos(fa)*5.8],l:[0,id==='rope'?1.8:1.15,0],k:.85};
    if(id==='hat'){const T=CA.hat.tbl,c=Math.cos(fa),sn=Math.sin(fa),lx=.46,lz=.36;T.position.set(lx*c+lz*sn,.26,-lx*sn+lz*c);T.rotation.y=fa;T.visible=true;CA.hat.fl.forEach(q=>q.scale.setScalar(.001));CA.hat.sc.forEach(q=>q.visible=false);CA.hat.sn.forEach(q=>{q.s.visible=false;q.t0=-9})}
    if(id==='rope'){const rr=fa+Math.PI/2-(cam.aspect<1?.95:.25),c=Math.cos(rr),sn=Math.sin(rr),wx=0,wz=-6.8;CI.show.rr=rr;CI.show.vf=fa-rr;CI.show.cb=[wx*c-wz*sn,wx*sn+wz*c];CA.rope.rig.rotation.y=rr;CA.rope.rig.visible=true}
    xPan('<p class="xt">'+A[1]+' <b>'+A[2]+'</b> · '+A[4][o]+'</p><p class="xb in">Đèn dịu xuống…</p><div class="xb2"><button type="button" data-x="stop">Chọn tiết mục khác</button><button type="button" data-x="up">Đứng dậy</button></div>')}
  function ciEnd(){CI.show=null;CI.cam=null;me.visible=true;cup.visible=true;ciHide();if(CI.beam)CI.beam.visible=false;ciPick(true)}
  CI.tick=(dt,t)=>{const R=CI;if(R.horse)R.horse.rotation.z=Math.sin(t*1.1)*.12;
    if(R.sit<0){if(R.show||R.act)R.showOff();return}
    const s=R.seats[R.sit];cup.position.set(R.x+s.px+Math.sin(s.a)*.3,R.y+s.y+.7,R.z+s.pz+Math.cos(s.a)*.3);cup.rotation.y=s.a;
    const S0=R.show;if(!S0)return;S0.t+=dt;const tt=S0.t,ph=tt%10,inh=ph<4,k=ph<4?(1-Math.cos(ph/4*Math.PI))/2:(1+Math.cos((ph-4)/6*Math.PI))/2;
    const lab=tt<10?'Đèn dịu xuống…':tt>=70?'Cúi chào 🎉':inh?'Hít vào…':'Thở ra…',xb=box.querySelector('.sn-pan .xb');if(xb&&xb.textContent!==lab){xb.textContent=lab;xb.className='xb '+(inh||tt<10?'in':'out')}
    const cl=CCAP[S0.id];while(S0.ci<cl.length&&tt>=cl[S0.ci][0]){caption(cl[S0.ci][1],cl[S0.ci][0]===70?9000:6500);S0.ci++}
    ({clown:clTick,hat:mgTick,rope:rpTick})[S0.id](S0,tt,k,dt,t);
    if(tt>=79)ciEnd()};
  /* ---- dựng ba nghệ sĩ (một lần, lúc xem tiết mục đầu tiên), đặt trong nhóm của rạp ---- */
  const CA={};const ces=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},_la=new THREE.Vector3(),_lb=new THREE.Vector3(),UPV=new THREE.Vector3(0,1,0);
  /* que nối hai điểm (tay, chân): khối trụ đơn vị đặt giữa a và b */
  function limb(m,a,b,r){_la.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=_la.length()||.001;m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.scale.set(r,L,r);m.quaternion.setFromUnitVectors(UPV,_la.divideScalar(L))}
  const CBK=[0,-6.8];/* sau rèm sân khấu */
  /* đi từ sau rèm ra chỗ diễn (0–3,5 giây) và đi vào (74–78 giây); ngoài lúc đó đứng ở dest, quay mặt về phía người xem */
  function ciWalk(o,tt,dest,fa,dt){let x=dest[0],z=dest[1],mv=0,ry=fa;
    if(tt<3.5){const u=ces(tt/3.5);x=CBK[0]+(dest[0]-CBK[0])*u;z=CBK[1]+(dest[1]-CBK[1])*u;mv=tt<3.3;ry=Math.atan2(dest[0]-CBK[0],dest[1]-CBK[1])}
    else if(tt>74){const u=ces((tt-74)/4);x=dest[0]+(CBK[0]-dest[0])*u;z=dest[1]+(CBK[1]-dest[1])*u;mv=tt<77.8;ry=Math.atan2(CBK[0]-dest[0],CBK[1]-dest[1])}
    o.position.set(x,(Math.hypot(x,z)<3.15?.26:0)+(mv?Math.abs(Math.sin(tt*7))*.04:0),z);
    if(tt<.1)o.rotation.y=ry;else{let d=ry-o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.rotation.y+=d*Math.min(1,dt*5)}return mv}
  function ciBuild(){if(CA.clown)return;const g=CI.g,S=XG.sph,Cy=XG.cyl;
    // chú hề: giày đỏ to, quần xanh, áo vàng chấm bi, cổ áo xếp nếp trắng, mặt trắng mũi đỏ, tóc cam hai bên, mũ chóp xanh
    {const c=new THREE.Group(),M=(...a)=>xM(c,...a),bd=new THREE.Group(),hd=new THREE.Group();
      for(const s of [-1,1]){M(S,'#c8323a',s*.13,.07,.07,.11,.08,.21);M(Cy,'#3a6fb0',s*.12,.32,0,.1,.48,.1)}
      bd.position.y=.55;c.add(bd);const B=(...a)=>xM(bd,...a);
      B(S,'#f2c14e',0,.26,0,.28,.34,.23);for(const [x,y,cc] of [[-.1,.36,'#e8463c'],[.11,.24,'#4aa3df'],[-.05,.14,'#6cc070'],[.06,.42,'#4aa3df'],[-.15,.2,'#e8463c'],[.16,.38,'#6cc070']])B(S,cc,x,y,Math.sqrt(Math.max(0,1-(x/.28)**2-((y-.26)/.34)**2))*.225,.035,.035,.015);
      B(new THREE.TorusGeometry(.16,.06,8,20),'#f7f2e8',0,.58,0,1,1,1,Math.PI/2);
      hd.position.set(0,.8,0);bd.add(hd);const Hh=(...a)=>xM(hd,...a);
      Hh(S,'#fbf1e6',0,0,0,.2,.2,.2);Hh(S,'#e0303a',0,-.01,.2,.055,.055,.055);
      for(const s of [-1,1]){Hh(S,'#2a2420',s*.07,.06,.175,.022,.032,.02);Hh(S,'#f4a6a6',s*.12,-.05,.15,.045,.03,.02);Hh(S,'#f08a3a',s*.18,.02,-.03,.09,.11,.11)}
      Hh(new THREE.TorusGeometry(.075,.014,6,16,Math.PI),'#c8323a',0,-.08,.175,1,1,1,0,0,Math.PI);
      Hh(XG.cone,'#3fa36b',.03,.31,-.02,.1,.26,.1,0,0,-.2);Hh(S,'#f7f2e8',.06,.45,-.02,.045,.045,.045);
      const arm=[],hand=[];for(let j=0;j<2;j++){arm.push(B(Cy,'#f2c14e',0,0,0,1,1,1));hand.push(B(S,'#ffffff',0,0,0,.06,.06,.06))}
      const balls=['#e8463c','#4aa3df','#6cc070','#f2c14e','#c86cd8'].map(cc=>M(S,cc,0,-5,0,.075,.075,.075));
      c.visible=false;g.add(c);CA.clown={g:c,bd,hd,arm,hand,balls,hs:[[-.3,.05,.12],[.3,.05,.12]]}}
    // ảo thuật gia: áo đuôi tôm xanh đậm, sơ mi trắng nơ đỏ, ria cong, mũ chóp đen; bàn tròn phủ khăn đỏ, mũ lật ngửa trên bàn
    {const c=new THREE.Group(),M=(...a)=>xM(c,...a),bd=new THREE.Group(),hd=new THREE.Group();
      for(const s of [-1,1]){M(Cy,'#22283a',s*.1,.3,0,.075,.56,.075);M(S,'#1a1a1a',s*.1,.04,.05,.08,.05,.14)}
      bd.position.y=.56;c.add(bd);const B=(...a)=>xM(bd,...a);
      B(Cy,'#26304f',0,.3,0,.21,.62,.17);B(XG.box,'#26304f',0,.02,-.14,.3,.42,.03,.15);B(XG.box,'#f4f0e6',0,.4,.16,.12,.32,.012);
      for(const s of [-1,1])B(S,'#c8262c',s*.035,.56,.172,.04,.025,.02);B(S,'#c8262c',0,.56,.178,.016,.016,.016);for(const y of [.2,.3])B(S,'#d9b26a',.13,y,.15,.018,.018,.012);
      hd.position.set(0,.78,0);bd.add(hd);const Hh=(...a)=>xM(hd,...a);
      Hh(S,'#f2d2b6',0,0,0,.17,.18,.17);Hh(S,'#e8b896',0,-.01,.17,.03,.035,.03);
      for(const s of [-1,1]){Hh(S,'#2a2420',s*.06,.04,.15,.02,.026,.02);Hh(S,'#2a2018',s*.05,-.055,.16,.055,.018,.02,0,0,-s*.25);Hh(S,'#2a2018',s*.1,-.035,.15,.022,.022,.02)}
      Hh(Cy,'#151515',0,.3,0,.14,.3,.14);Hh(Cy,'#151515',0,.16,0,.23,.02,.23);Hh(Cy,'#8e1c20',0,.19,0,.142,.05,.142);
      const arm=[],hand=[];for(let j=0;j<2;j++){arm.push(B(Cy,'#26304f',0,0,0,1,1,1));hand.push(B(S,'#ffffff',0,0,0,.055,.055,.055))}
      const wand=B(Cy,'#111111',0,0,0,1,1,1),tip=B(S,'#ffffff',0,0,0,.025,.025,.025);
      c.visible=false;g.add(c);
      const T=new THREE.Group(),TM=(...a)=>xM(T,...a);TM(Cy,'#8e1c20',0,.38,0,.3,.76,.3);TM(new THREE.TorusGeometry(.3,.02,6,28),'#d9b26a',0,.76,0,1,1,1,Math.PI/2);TM(Cy,'#d9b26a',0,.02,0,.34,.04,.34);
      TM(Cy,'#151515',0,.89,0,.14,.22,.14);TM(Cy,'#151515',0,.775,0,.23,.02,.23);TM(Cy,'#6e1a1e',0,1.0,0,.12,.004,.12);
      const spk=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2,m=TM(S,'#fff2b8',Math.cos(a)*.17,1.02,Math.sin(a)*.17,.022,.022,.022,0,0,0,{basic:1});spk.push(m)}
      const FC=['#e8465a','#f6a5c0','#fff4e6','#f2c14e','#e86a3a','#c86cd8','#ff8f6b'],fl=[];
      for(let j=0;j<7;j++){const q=new THREE.Group(),a=(j-1)/6*Math.PI*2,lean=j?.38:0,h=j?.3+(j%3)*.07:.42;q.position.set(0,.98,0);q.rotation.set(Math.cos(a)*lean,0,Math.sin(a)*lean);
        xM(q,Cy,'#3f7a3a',0,h/2,0,.012,h,.012);xM(q,S,'#4f9a48',.035,h*.45,0,.045,.012,.022,0,0,.5);for(let p=0;p<6;p++){const pa=p/6*Math.PI*2;xM(q,S,FC[j],Math.cos(pa)*.045,h,Math.sin(pa)*.045,.045,.026,.045)}xM(q,S,'#f6d36a',0,h+.012,0,.026,.026,.026);
        q.scale.setScalar(.001);T.add(q);fl.push(q)}
      const SCC=['#e8465a','#f2c14e','#4aa3df','#6cc070','#c86cd8','#ff8f6b','#f6a5c0','#5ad1c8','#fff4e6'],sc2=SCC.map(cc=>{const m=TM(XG.box,cc,0,1,0,.2,.2,.008,0,0,Math.PI/4);m.visible=false;return m});
      const ft=new THREE.CanvasTexture((()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.translate(32,32);x.strokeStyle='#ffffff';x.lineWidth=4;x.lineCap='round';
        for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-27);x.moveTo(0,-15);x.lineTo(-8,-22);x.moveTo(0,-15);x.lineTo(8,-22);x.stroke()}return cv})());
      const fm=new THREE.SpriteMaterial({map:ft,color:'#e6f4ff',transparent:true,depthWrite:false,fog:false}),sn=[];for(let i=0;i<26;i++){const sp=new THREE.Sprite(fm);sp.visible=false;T.add(sp);sn.push({s:sp,t0:-9,r:i*1.7})}
      T.scale.setScalar(.8);T.visible=false;g.add(T);CA.hat={g:c,bd,hd,arm,hand,wand,tip,tbl:T,spk,fl,sc:sc2,sn,hs:[[-.28,.05,.12],[.28,.05,.12]],ns:0}}
    // đi dây: hai cột đỏ có bục và thang, dây căng giữa; cô nghệ sĩ áo đỏ váy xoè, tóc búi, cầm ô giấy hoặc sào
    {const L=1.75,rig=new THREE.Group(),Mr=(...a)=>xM(rig,...a);rig.position.y=.26;
      for(const s of [-1,1]){Mr(Cy,'#b8262c',0,1.0,s*L,.05,2.0,.05);Mr(Cy,'#d9b26a',0,.03,s*L,.16,.06,.16);Mr(XG.box,'#8e1c20',0,1.99,s*(L+.06),.42,.05,.42);Mr(XG.box,'#d9b26a',0,2.02,s*(L+.06),.44,.012,.44);
        for(const x of [-.13,.13])Mr(Cy,'#d9b26a',x,1.0,s*(L+.3),.015,2.0,.015);for(let i=1;i<7;i++)Mr(XG.box,'#d9b26a',0,i*.28,s*(L+.3),.26,.025,.025)}
      Mr(Cy,'#efe8da',0,2.02,0,.011,2*L,.011,Math.PI/2);
      const a=new THREE.Group(),A=(...q)=>xM(a,...q),ub=new THREE.Group();rig.add(a);
      const lg=[-1,1].map(s=>{const q=new THREE.Group();q.position.set(s*.055,.5,0);a.add(q);xM(q,XG.cyl,'#f4e6d4',0,-.25,0,.035,.5,.035);xM(q,S,'#b8262c',0,-.49,.03,.04,.03,.07);return q});
      ub.position.y=.5;a.add(ub);const U=(...q)=>xM(ub,...q);
      U(XG.cone,'#e8465a',0,.03,0,.19,.16,.19);U(S,'#c8323a',0,.2,0,.11,.2,.085);U(new THREE.TorusGeometry(.1,.015,6,20),'#d9b26a',0,.1,0,1,.9,1,Math.PI/2);
      U(S,'#f2d2b6',0,.5,0,.1,.11,.1);U(S,'#3a2418',0,.53,-.025,.105,.1,.1);U(S,'#3a2418',0,.63,-.05,.055,.055,.055);U(S,'#e8465a',0,.6,-.02,.03,.03,.03,0,0,0,{basic:1});
      for(const s of [-1,1]){U(S,'#2a2420',s*.035,.5,.09,.015,.02,.015);U(S,'#f4a6a6',s*.06,.46,.08,.025,.016,.012)}
      const arm=[],hand=[];for(let j=0;j<2;j++){arm.push(U(XG.cyl,'#f2d2b6',0,0,0,1,1,1));hand.push(U(S,'#f2d2b6',0,0,0,.03,.03,.03))}
      const par=new THREE.Group();ub.add(par);xM(par,XG.cyl,'#5a3a24',0,.2,0,.01,.5,.01);xM(par,XG.cone,'#e8465a',0,.5,0,.34,.16,.34);xM(par,new THREE.TorusGeometry(.34,.012,6,28),'#d9b26a',0,.42,0,1,1,1,Math.PI/2);xM(par,S,'#d9b26a',0,.6,0,.025,.025,.025);
      const pole=new THREE.Group();ub.add(pole);xM(pole,XG.cyl,'#8a5a36',0,0,0,.013,1.7,.013,0,0,Math.PI/2);for(const s of [-1,1])xM(pole,S,'#d9b26a',s*.85,0,0,.03,.03,.03);
      a.scale.setScalar(1.15);rig.visible=false;g.add(rig);CA.rope={rig,a,ub,lg,arm,hand,par,pole,L}}}
  function ciHide(){for(const k of ['clown','hat'])if(CA[k])CA[k].g.visible=false;if(CA.hat)CA.hat.tbl.visible=false;if(CA.rope)CA.rope.rig.visible=false;if(CI.beam)CI.beam.visible=false}
  const _hv=new THREE.Vector3();
  /* tay: dời mượt tới chỗ cần, vẽ cánh tay từ vai */
  function ciArms(C,hp,sh,r,dt){for(let j=0;j<2;j++){const h=C.hs[j],q=hp[j],f=Math.min(1,dt*14);for(let i=0;i<3;i++)h[i]+=(q[i]-h[i])*f;limb(C.arm[j],sh[j],h,r);C.hand[j].position.set(h[0],h[1],h[2])}}
  function clTick(S,tt,k,dt,t){const C=CA.clown,g=C.g,n=S.o?5:3;g.visible=true;const mv=ciWalk(g,tt,[0,0],S.fa,dt);
    let bow=0,hx=0,hy=0,hz=Math.sin(t*1.3)*.06;const y0=.42,sh=[[-.26,.48,0],[.26,.48,0]],hp=[[-.28,.08,.12],[.28,.08,.12]];
    const B=C.balls;B.forEach((b,i)=>b.visible=i<n&&tt>3.5&&tt<74);
    if(mv){for(let j=0;j<2;j++){const s=j?1:-1;hp[j]=[s*.3,.06,.06+s*Math.sin(tt*7)*.12]}}
    if(tt>4.5&&tt<70&&!(tt>=31&&tt<37.5)){S.jt+=dt;const b0=n===5?.45:.62,H=(n===5?.6:.45)+(n===5?.65:.55)*k,jt=S.jt;
      for(let i=0;i<n;i++){const u=(jt+i*b0)/(n*b0),m=Math.floor(u),f=u-m,s=(i+m*n)%2?1:-1;let x,y;
        if(f<.8){const v=f/.8;x=s*(.12-.46*v);y=y0+4*H*v*(1-v)}else{const v=(f-.8)/.2;x=-s*(.34-.22*v);y=y0-.08*Math.sin(Math.PI*v);hp[s<0?1:0]=[x,y-.06,.3]}
        B[i].position.set(x,y+.55,.3)}
      for(let j=0;j<2;j++)if(hp[j][2]!==.3)hp[j]=[(j?1:-1)*.3,y0+.02,.3]}
    else if(tt>=31&&tt<37.5){const d=tt-31,b=B[0];if(!S.dp)S.dp=b.position.toArray();const p0=S.dp;
      if(d<.55){const v=d/.55;b.position.set(p0[0]+(.3-p0[0])*v,p0[1]+(.09-p0[1])*v*v,p0[2]+(.38-p0[2])*v)}
      else if(d<2){const v=d-.55;b.position.set(.3+.15*Math.min(1,v/1.2),.09+.28*Math.abs(Math.sin(v*Math.PI/.42))*Math.exp(-v*2.8),.38+.06*Math.min(1,v/1.2))}
      else if(d<4.3)b.position.set(.45,.09,.44);
      hp[0]=[-.3,y0-.05,.25];hp[1]=[.3,y0-.05,.25];
      if(d>.5&&d<4.6){hx=.5;hy=.45}
      if(d>2&&d<3.2)hp[1]=[.17,.74+Math.sin(d*18)*.03,.12];/* gãi đầu */
      if(d>=3.2&&d<5){bow=.75*Math.sin(Math.PI*Math.min(1,(d-3.2)/1.8));if(d<4.3)hp[1]=[.24,.05,.45]}
      if(d>=5.2&&d<6.4)bow=.25*Math.sin(Math.PI*(d-5.2)/1.2);
      for(let i=1;i<n;i++){if(i>2){B[i].visible=false;continue}const h=C.hs[i===1?0:1];B[i].position.set(h[0],h[1]+.55+.07,h[2])}
      if(d>=4.3){C.hand[1].getWorldPosition(_hv);g.worldToLocal(_hv);b.position.set(_hv.x,_hv.y+.07,_hv.z)}
      if(d>6.2)S.jt=0}
    else if(tt>=70){const q=tt-70;bow=q<4?.5*Math.abs(Math.sin(Math.PI*q/2)):0;hp[0]=[-.32,.15,.2];hp[1]=[.32,.15,.2];B.forEach((b,i)=>{if(i>1)b.visible=false})}
    if(tt>=70&&tt<74)for(let i=0;i<2;i++){C.hand[i].getWorldPosition(_hv);g.worldToLocal(_hv);B[i].position.set(_hv.x,_hv.y+.07,_hv.z)}
    if(tt>3.5&&tt<4.5){bow=.4*Math.sin(Math.PI*(tt-3.5));B.forEach(b=>b.visible=false)}
    C.bd.rotation.x=bow;C.hd.rotation.set(hx,hy,hz);ciArms(C,hp,sh,.055,dt)}
  function mgTick(S,tt,k,dt,t){const C=CA.hat,g=C.g;g.visible=true;const mv=ciWalk(g,tt,[0,0],S.fa,dt),o=S.o,T=C.tbl;
    let bow=0,hz=0;const sh=[[-.22,.5,0],[.22,.5,0]],hp=[[-.3,.08,.1],[.3,.08,.1]];let wd=[0,-.3,.6];
    if(mv)for(let j=0;j<2;j++){const s=j?1:-1;hp[j]=[s*.28,.08,.06+s*Math.sin(tt*7)*.1]}
    const cyc=Math.floor(tt/10),ph=tt%10;let glow=0;
    if(tt>=10&&tt<50){if(ph<4){const u=ces(ph/3.5);hp[1]=[.3-.05*u,.08+.65*u,.15+.15*u];wd=[.1,.8,.4];glow=u*.6}else if(ph<5){const u=ces((ph-4)/.5);hp[1]=[.25+.1*u,.73-.33*u,.3];wd=[.2,-.5,.15];glow=1-(ph-4)}
      if(ph>=4.6&&ph<7.5){const u=Math.sin(Math.PI*(ph-4.6)/2.9);hp[0]=[-.3-.08*u,.08+.42*u,.12+.18*u]}}
    if(tt>=15.5&&tt<19){hp[0]=[-.07,.7,.2];hz=Math.sin(tt*14)*.06}/* vuốt ria */
    if(tt>=50&&tt<70){hp[1]=[.3,.08,.15];hp[0]=[-.3+.05*Math.sin(t*1.2),.12,.15]}
    if(tt>=70&&tt<74){const q=tt-70;bow=.5*Math.abs(Math.sin(Math.PI*q/2));hp[1]=[.2,.12,.25]}
    if(tt>3.5&&tt<5)bow=.35*Math.sin(Math.PI*(tt-3.5)/1.5);
    C.bd.rotation.x=bow;C.hd.rotation.set(tt>10&&tt<70&&!mv?.18:0,0,hz);ciArms(C,hp,sh,.05,dt);
    {const h=C.hs[1],L=Math.hypot(...wd)||1,e=[h[0]+wd[0]/L*.34,h[1]+wd[1]/L*.34,h[2]+wd[2]/L*.34];limb(C.wand,h,e,.012);C.tip.position.set(e[0],e[1],e[2])}
    C.spk.forEach((m,i)=>{m.visible=glow>.05;m.scale.setScalar(.012+.02*glow*(.6+.4*Math.sin(t*12+i*2)))});
    T.visible=tt<78;const sw=Math.sin(t*.9)*.06;
    if(o===0){C.fl.forEach((q,j)=>{const T0=j===0?15:j<3?19.6+j*.6:j<5?29.6+(j-2)*.6:39.6+(j-4)*.6;let s=0;if(j===0){s=tt<15?0:tt<20?.32*ces((tt-15)/.5):.32+.68*ces((tt-20)/3.5)}else s=ces((tt-T0)/3.5);
      q.scale.setScalar(Math.max(.001,s*1.35));q.rotation.y=sw*(j%2?1:-1)})}
    else if(o===1){C.sc.forEach((m,j)=>{const T0=j===0?15:20+Math.floor((j-1)/3)*10+((j-1)%3)*1.2;const s=j===0?(tt<15?0:tt<20?.4*ces((tt-15)/.5):.4+.6*ces((tt-20)/2)):ces((tt-T0)/1.5);m.visible=s>.01;
      m.scale.set(.2*s,.2*s,.008);m.position.set(Math.sin(t*1.3+j*.7)*.035*j,1.08+j*.15*Math.max(s,.4),Math.cos(t*1.1+j*.9)*.02*j);m.rotation.set(Math.sin(t+j)*.25,Math.sin(t*.8+j)*.6,Math.PI/4)})}
    else{if(tt>=15&&tt<15.1&&C.sn[0].t0<0){C.sn[0].t0=tt;C.sn[0].tiny=1}
      if(tt>=20&&tt<70&&ph>=4&&tt-C.ns>.32){C.ns=tt;const f=C.sn.find(q=>q.t0<0||tt-q.t0>7);if(f){f.t0=tt;f.tiny=0}}
      C.sn.forEach(q=>{const a=tt-q.t0;if(q.t0<0||a>6.5||tt>=78){q.s.visible=false;if(a>6.5)q.t0=-9;return}q.s.visible=true;const sp=Math.min(1,a/2),sz=(q.tiny?.09:.24)*Math.min(1,a/.6)*(1-Math.max(0,(a-5)/1.5));
        q.s.position.set(Math.sin(a*1.1+q.r)*.3*sp,1.05+a*(q.tiny?.08:.3),Math.cos(a*.9+q.r)*.25*sp);q.s.scale.set(sz,sz,1)})}}
  function rpTick(S,tt,k,dt,t){const R=CA.rope,L=R.L,a=R.a,cb=S.cb,par=S.o===0;R.rig.visible=true;R.par.visible=par;R.pole.visible=!par;
    let x=0,y=2.02,z=-L,ry=0,mv=0,bow=0,sway=Math.sin(t*1.6)*.02,step=0,fl=0;
    if(tt<3){const u=ces(tt/3);x=cb[0]*(1-u);z=cb[1]+(-L-.42-cb[1])*u;y=0;ry=Math.atan2(-cb[0],-L-.42-cb[1]);mv=tt<2.9;sway=0}
    else if(tt<5.5){const u=ces((tt-3)/2.5);z=-L-.42+.42*Math.max(0,u*1.4-.4);y=2.02*u;ry=0;sway=0;step=Math.abs(Math.sin(tt*6))*.5}
    else if(tt<10){ry=S.vf;if(tt>6.5&&tt<9)bow=.35*Math.sin(Math.PI*(tt-6.5)/2.5)}
    else if(tt<60){const c=Math.floor((tt-10)/10),ph=(tt-10)%10;z=-L+.7*(c+(ph<4?ces(ph/4):1));ry=0;step=ph<4?Math.sin(ph/4*Math.PI):0;S.lg=c%2;
      if(c===2&&ph>=4){const q=ph-4;sway=.16*Math.sin(q*4.2)*Math.exp(-q*.5);fl=Math.abs(sway)/.16}}
    else if(tt<74){z=L;ry=S.vf;const q=tt<66?tt-61:tt<70?-1:tt-70.5;if(q>0&&q<3)bow=.4*Math.sin(Math.PI*q/3)}
    else if(tt<76){const u=ces((tt-74)/2);z=L+.42*Math.min(1,u*1.6);y=2.02*(1-u);ry=Math.PI;sway=0;step=Math.abs(Math.sin(tt*6))*.5}
    else{const u=ces((tt-76)/3);x=cb[0]*u;z=L+.42+(cb[1]-L-.42)*u;y=0;ry=Math.atan2(cb[0],cb[1]-L-.42);mv=tt<78.9;sway=0}
    if(y===0&&Math.hypot(x,z)>3.15)y=-.26;
    a.position.set(x,y+(mv?Math.abs(Math.sin(tt*7))*.03:0),z);if(tt<.1)a.rotation.y=ry;else{let d=ry-a.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));a.rotation.y+=d*Math.min(1,dt*5)}
    a.rotation.z=sway;R.ub.rotation.x=bow;
    R.lg.forEach((q,j)=>{q.rotation.x=mv?Math.sin(tt*7+j*Math.PI)*.4:(j===(S.lg||0)?-.55*step:0)});
    const ys=Math.sin(t*9)*.12*fl;let hp;
    if(par)hp=[[-.46,.3-sway*1.2+ys,0],[.16,.5,.06]];else hp=[[-.16,.26,.2],[.16,.26,.2]];
    if(mv)hp=[[-.18,.0,Math.sin(tt*7)*.1],[.18,.0,-Math.sin(tt*7)*.1]];
    if(bow>.05&&par)hp[0]=[-.3,.1,.15];
    const sh=[[-.11,.34,0],[.11,.34,0]];if(!R.hs)R.hs=hp.map(h=>h.slice());ciArms(R,hp,sh,.025,dt);
    if(par){const h=R.hs[1];R.par.position.set(h[0],h[1]-.18,h[2]);R.par.rotation.set(0,0,-sway*.8)}else{const h0=R.hs[0],h1=R.hs[1];R.pole.position.set((h0[0]+h1[0])/2,(h0[1]+h1[1])/2,(h0[2]+h1[2])/2);R.pole.rotation.set(0,0,-sway*1.4+ys*.5)}
    R.pole.visible=!par&&!mv;R.par.visible=par}
  function circusBuild(){if(CI.g)return;const g=new THREE.Group();g.position.set(CI.x,CI.y,CI.z);const RW=CI.RW,N=12,CR='#b8262c',CRD='#8e1c20',CREAM='#f3e8d4',GOLD='#d9b26a',NAVY='#1e2a48',WOOD='#7a4a32';
    const B=new Batch(),C=new Batch(),GL=new Batch();/* B: vật thể thường · C: bạt trần (hai mặt) · GL: bóng đèn luôn sáng trong rạp */
    const box=(c,x,y,z,sx,sy,sz,ry,rx,rz)=>B.b(c,x,y,z,sx,sy,sz,ry,rx,rz),bulbI=(x,y,z,s,c)=>GL.add(G.sphLo,c||'#ffe0a0',MX(x,y,z,s||.06));
    // sàn
    CI.floor=new THREE.Mesh(new THREE.CircleGeometry(RW,24).rotateX(-Math.PI/2),lam('#4a5266'));g.add(CI.floor);
    // tường 12 mặt xanh đậm, cột gỗ, sao vàng, đèn tường, dây cờ tam giác
    const ap=RW*Math.cos(Math.PI/N),cw=2*RW*Math.sin(Math.PI/N),WH=4.1;
    for(let i=0;i<N;i++){const am=(i+.5)/N*Math.PI*2,a0=i/N*Math.PI*2,px=Math.sin(am)*ap,pz=Math.cos(am)*ap,ia=am+Math.PI;box(NAVY,px,WH/2,pz,cw+.05,WH,.12,am);
      box(WOOD,Math.sin(a0)*(RW-.1),WH/2,Math.cos(a0)*(RW-.1),.22,WH,.22,a0);box(WOOD,px*.985,WH-.1,pz*.985,cw,.16,.1,am);box(WOOD,px*.985,1.55,pz*.985,cw,.08,.06,am);
      B.add(CIRC.starG,'#e8c25a',MX(px*.975,2.65,pz*.975,.3,.3,.3,0,ia,0));
      if(i%2===0){const lx=Math.sin(a0)*(RW-.28),lz=Math.cos(a0)*(RW-.28);box('#3a2a20',lx,2.95,lz,.08,.3,.08,a0);GL.add(G.sph,'#ffd28a',MX(lx*.99,3.2,lz*.99,.13))}
      for(let k=0;k<7;k++){const f=(k-3)/7*cw,x=px+Math.cos(am)*f-Math.sin(am)*.12,z=pz-Math.sin(am)*f-Math.cos(am)*.12,sag=Math.sin((k+.5)/7*Math.PI)*.18;B.add(CIRC.pen,k%2?CREAM:CR,MX(x*.985,3.85-sag,z*.985,.42,.42,1,0,ia,0))}}
    // trần bạt sọc đỏ kem 24 múi, cột giữa, vòng đèn treo, dây đèn bóng từ tâm ra mép trần
    {const NS=24,hh=3.8;for(let i=0;i<NS;i++)C.add(new THREE.CylinderGeometry(.06,RW+.05,hh,1,1,true,i/NS*Math.PI*2,Math.PI*2/NS).toNonIndexed(),i%2?CREAM:CR,MX(0,WH+hh/2-.02,0,1));
      const top=WH+hh-.15;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,ex=Math.sin(a)*(RW-.15),ez=Math.cos(a)*(RW-.15),n=LOW?7:11;for(let j=1;j<n;j++){const t=j/n,x=ex*t,z=ez*t,yy=top+(WH-.05-top)*t-Math.sin(t*Math.PI)*.45;bulbI(x,yy,z,.06,j%3?'#ffe0a0':'#fff4d8')}}
      B.add(new THREE.TorusGeometry(1.6,.05,5,32).rotateX(Math.PI/2).toNonIndexed(),GOLD,MX(0,5.3,0,1));for(let i=0;i<(LOW?16:28);i++){const a=i/(LOW?16:28)*Math.PI*2;bulbI(Math.cos(a)*1.6,5.24,Math.sin(a)*1.6,.075,'#fff0c4')}for(let i=0;i<4;i++){const a=i*Math.PI/2;box('#3a2a20',Math.cos(a)*.8,6.4,Math.sin(a)*.8,.02,2.3,.02,0,0,(i%2?1:-1)*0)}}
    // sân diễn tròn thấp màu đỏ, ngôi sao giữa, viền kem vàng có bóng đèn
    {const tx=CIRC.cv(256,256,(c,w,h)=>{c.fillStyle='#a8262c';c.fillRect(0,0,w,h);c.fillStyle='#c23a36';c.beginPath();c.arc(128,128,108,0,7);c.fill();for(let i=0;i<16;i++){c.fillStyle=i%2?'rgba(242,211,138,.18)':'rgba(255,255,255,0)';c.beginPath();c.moveTo(128,128);c.arc(128,128,124,i/16*Math.PI*2,(i+1)/16*Math.PI*2);c.fill()}CIRC.star(c,128,128,70,'#f2d38a');CIRC.star(c,128,128,40,'#e8b860')});
      const top=new THREE.Mesh(new THREE.CircleGeometry(3,32).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:tx}));top.position.y=.26;g.add(top);
      B.add(new THREE.CylinderGeometry(3.12,3.18,.26,32,1,true).toNonIndexed(),CREAM,MX(0,.13,0,1));B.add(new THREE.TorusGeometry(3.1,.06,4,40).rotateX(Math.PI/2).toNonIndexed(),GOLD,MX(0,.27,0,1));
      for(let i=0;i<(LOW?28:44);i++){const a=i/(LOW?28:44)*Math.PI*2;bulbI(Math.cos(a)*3.2,.14,Math.sin(a)*3.2,.07,'#fff0c4')}}
    // cổng sân khấu vòm đỏ viền đèn ở phía sau (đối diện cửa vào), rèm nhung đỏ, biểu tượng lều xiếc
    {const zb=-RW+.55,hw=1.7,ph=2.3;box('#4a0e12',0,1.8,zb-.25,2*hw,3.6,.06);
      for(let k=0;k<9;k++){const t=(k+.5)/9,x=-hw+.1+t*(2*hw-.2),fold=Math.sin(t*Math.PI*6)*.06;box(k%2?CR:'#a51f26',x,ph/2+.55,zb-.15+fold,(2*hw-.2)/9+.02,ph+1.1,.06)}
      for(const sx of [-1,1]){box(CR,sx*(hw+.2),ph/2,zb,.4,ph,.45);box(GOLD,sx*(hw+.2),.12,zb,.46,.24,.5);for(let j=0;j<7;j++)bulbI(sx*(hw+.2),.4+j*ph/7.5,zb+.24,.06)}
      for(let k=0;k<12;k++){const a=k/11*Math.PI,a2=(k+.5)/12*Math.PI;box(CR,Math.cos(a2)*(hw+.2),ph+Math.sin(a2)*(hw+.2),zb,.5,.4,.45,0,0,a2+Math.PI/2);bulbI(Math.cos(a)*(hw+.2),ph+Math.sin(a)*(hw+.2),zb+.24,.06)}
      const pl=new THREE.Mesh(new THREE.PlaneGeometry(1,.8),new THREE.MeshLambertMaterial({map:CIRC.cv(128,96,(c,w,h)=>{c.fillStyle='#8e1c20';c.fillRect(0,0,w,h);c.strokeStyle='#d9b26a';c.lineWidth=5;c.strokeRect(4,4,w-8,h-8);CIRC.tent(c,64,56,.62,'#c23a32','#f4e6c8')})}));pl.position.set(0,ph+hw+.25,zb+.25);g.add(pl);
      for(let i=0;i<5;i++)B.add(CIRC.starG,'#f2d38a',MX(Math.cos((i+.5)/5*Math.PI)*(hw+.62),ph+Math.sin((i+.5)/5*Math.PI)*(hw+.62),zb+.2,.1,.1,.1))}
    // cửa vào (phía +z): khung đỏ, rèm vén, khoảng cửa sáng
    {const zf=RW-.12;box('#ffd9a0',0,1.3,zf,1.9,2.6,.03);for(const sx of [-1,1]){box(CR,sx*1.15,1.5,zf-.06,.5,3,.1);box(GOLD,sx*1.05,1.3,zf-.1,.4,.08,.06)}box(CR,0,3.05,zf-.06,2.8,.3,.12)}
    // khán đài bậc cong hai bên: ba bậc, đệm đỏ, lan can, bậc lên ở hai đầu
    {const TIERS=3,R1=4.95,DEP=.85,RO=RW-.2,A0=.7,A1=2.44,NSEG=LOW?9:12;
      for(const sd of [-1,1]){for(let k=0;k<TIERS;k++){const ri=R1+k*DEP,hk=.45*(k+1);for(let j=0;j<NSEG;j++){const a=sd*(A0+(j+.5)/NSEG*(A1-A0)),da=(A1-A0)/NSEG,rm=(ri+RO)/2,w=2*RO*Math.sin(da/2)+.04;
          box(k%2?'#6e4230':WOOD,Math.sin(a)*rm,hk/2,Math.cos(a)*rm,w,hk,RO-ri,a);const rc=ri+.38,wc=2*rc*Math.sin(da/2)-.06;box(CR,Math.sin(a)*rc,hk+.05,Math.cos(a)*rc,wc,.1,.5,a);box(GOLD,Math.sin(a)*(ri+.02),hk-.03,Math.cos(a)*(ri+.02),2*ri*Math.sin(da/2)+.02,.05,.04,a)}}
        for(const ae of [A0,A1]){const a=sd*ae;for(let k=0;k<TIERS+1;k++){const r=R1+k*DEP-.1;box('#c9a46a',Math.sin(a)*r,.45*k+.55,Math.cos(a)*r,.05,1.1,.05,a)}const r0=R1-.1,r1=R1+TIERS*DEP-.1,L0=Math.hypot(r1-r0,.45*TIERS);box(GOLD,Math.sin(a)*(r0+r1)/2,1.1+.45*TIERS/2,Math.cos(a)*(r0+r1)/2,.06,.06,L0,a,-Math.atan2(.45*TIERS,r1-r0))}}
      CI.seats=[];for(const sd of [-1,1])for(const a0 of [.92,1.3,1.68,2.06]){const th=sd*a0,r=R1+.38,x=Math.sin(th)*r,z=Math.cos(th)*r,hit=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({visible:false}));hit.scale.set(.9,1.2,.9);hit.position.set(x,.6,z);hit.rotation.y=th;hit.userData.seat=1;g.add(hit);
        B.add(G.box,'#d23a3a',MX(x,.52,z,.55,.06,.42,0,th,0));CI.seats.push({th,px:x*.99,pz:z*.99,y:.2,a:th+Math.PI,ax:Math.sin(th)*4.55,az:Math.cos(th)*4.55,hit})}}
    // đạo cụ hai bên cổng sân khấu: hai vòng vàng trên giá, trống xiếc, bục sao, hộp quà, ngựa gỗ bập bênh
    CI.obs=[];{const P2=(x,z,r)=>CI.obs.push([x,z,r]);
      const rx=-2.7,rz=-5.4;box(WOOD,rx,.08,rz,.9,.16,.4);for(const [dx,s] of [[-.12,.62],[.14,.5]])B.add(new THREE.TorusGeometry(s,.04,5,24).toNonIndexed(),GOLD,MX(rx+dx,.16+s,rz+dx*.3,1,1,1,0,.4,0));P2(rx,rz,.8);
      g.add(CIRC.drumMesh(-1.75,.35,-6.0,.42,.7));P2(-1.75,-6,.6);for(const [gx,gz,c,s] of [[-3.4,-4.7,'#2f6a44',.42],[2.0,-6.25,CR,.36],[3.5,-4.4,'#2f6a44',.34]]){box(c,gx,s/2,gz,s,s,s,.4);box(GOLD,gx,s/2,gz,s+.02,s+.02,.07,.4);box(GOLD,gx,s+.04,gz,.16,.08,.16,.4);P2(gx,gz,.45)}
      box(CR,1.6,.35,-5.5,.8,.7,.8,.3);box(GOLD,1.6,.72,-5.5,.86,.06,.86,.3);B.add(CIRC.starG,'#f2d38a',MX(1.6,.95,-5.5,.25,.25,.6,0,.3,0));P2(1.6,-5.5,.7);
      const h=new THREE.Group();h.position.set(2.9,0,-5.2);h.rotation.y=-.5;const HM=(geo,c,x,y,z,sx,sy,sz,rx2,ry2,rz2)=>{const m=new THREE.Mesh(geo,lam(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx2||0,ry2||0,rz2||0);h.add(m)},bx=G.box;
      for(const sz of [-.18,.18])HM(new THREE.TorusGeometry(.75,.035,4,16,Math.PI*.7),'#8a5a36',0,.78,sz,1,1,1,0,0,Math.PI+Math.PI*.15);
      HM(bx,'#f4efe6',0,.75,0,.9,.32,.3);HM(bx,'#f4efe6',.5,1.05,0,.22,.5,.2,0,0,-.4);HM(bx,'#f4efe6',.68,1.28,0,.34,.2,.2,0,0,-.2);HM(bx,'#b8262c',.38,1.2,0,.12,.4,.22,0,0,-.4);HM(bx,'#b8262c',-.52,.86,0,.3,.08,.08,0,0,.5);
      HM(bx,'#d9b26a',0,.93,0,.36,.04,.32);for(const [lx,lz] of [[-.32,-.1],[-.32,.1],[.32,-.1],[.32,.1]])HM(bx,'#f4efe6',lx,.5,lz,.08,.36,.08,0,0,lx>0?-.25:.25);
      g.add(h);CI.horse=h;P2(2.9,-5.2,.9)}
    // chùm sáng dịu chiếu xuống sân diễn lúc có tiết mục
    CI.beam=new THREE.Mesh(new THREE.CylinderGeometry(.6,3,6.4,24,1,true),new THREE.MeshBasicMaterial({color:'#ffe8b0',transparent:true,opacity:.08,depthWrite:false,side:THREE.DoubleSide,fog:false}));CI.beam.position.y=3.4;CI.beam.visible=false;g.add(CI.beam);
    g.add(B.mesh(LAM));g.add(C.mesh(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));g.add(GL.mesh(GLOW));
    {const l=new THREE.PointLight('#ffcf90',16,16,1.3);l.position.set(0,5,0);g.add(l);const l2=new THREE.PointLight('#ffd9a8',7,10,1.5);l2.position.set(0,3,-4.5);g.add(l2);const l3=new THREE.PointLight('#ffd9a8',5,10,1.5);l3.position.set(0,3,5);g.add(l3)}
    sc.add(g);CI.g=g}
  // ---------- Chánh điện Chùa Tuyết Yên (29/11 theo bảng mẫu người dùng gửi): phòng tròn gỗ ấm, cột tròn chân đồng, cửa sổ nhìn rừng thông tuyết,
  // trần gỗ toả tia có hoa sen sáng ở giữa, vách sau có vầng hào quang tròn, bệ ba bậc tròn, tượng Phật ngồi vàng trên đài sen, 6 bồ đoàn đỏ nâu xếp vòng cung,
  // cờ trắng hoa sen, bình hoa trắng, lư hương nhỏ. Không đèn lồng (người dùng dặn). Ngồi lên bồ đoàn: nhịp thở hiện ra, một tiếng chuông, hương thắp lên. ----------
  const TI={x:620,y:-80,z:420,g:null,floor:null,seats:[],fl:null,light:null,kettle:null,sit:-1,seatTo:-1,camY:2.6,li:0,kp:[0,0,0],RW:7,DZ:-3.4,yaw:0,
    msg:'🪷 Chánh điện Chùa Tuyết Yên · chạm sàn để đi, chạm bồ đoàn để ngồi thiền, mở 🪷 Nghi thức để thỉnh chuông, dâng hương, dâng hoa sen, dâng đèn · 🚪 Ra cửa để ra ngoài',sitMsg:'🪷 Ngồi xuống bồ đoàn trước Phật. Lưng thẳng, vai thả lỏng. Hít vào, biết mình đang hít vào. Thở ra, mỉm cười nhẹ.'};
  TI.ent=[0,TI.RW-1.2,Math.PI];TI.build=()=>templeBuild();
  TI.clamp=(lx,lz)=>{let r=Math.hypot(lx,lz);const mx=TI.RW-.7;if(r>mx){lx*=mx/r;lz*=mx/r}{const ax=lx,az=lz-TI.DZ,d=Math.hypot(ax,az),rr=3.3;if(d<rr){lx=ax/(d||1)*rr;lz=TI.DZ+az/(d||1)*rr}}
    for(const [cx,cz,rr] of TI.obs||[]){const ax=lx-cx,az=lz-cz,d=Math.hypot(ax,az);if(d<rr){lx=cx+ax/(d||1)*rr;lz=cz+az/(d||1)*rr}}return [lx,lz]};
  TI.camClamp=(cx,cz)=>{const rr=Math.hypot(cx,cz),mx=TI.RW-.5;return rr>mx?[cx/rr*mx,cz/rr*mx]:[cx,cz]};
  TI.inc=on=>{TI.medit=on;breathEl.hidden=!on;if(TI.tips)TI.tips.forEach(t=>t.visible=on)};
  TI.exit=()=>{TI.inc(false);const c=tw(0,8.2);P.x=c[0];P.z=c[1];P.a=TRY;P.yaw=TRY};
  TI.onSeat=i=>{const s=TI.seats[i];P.yaw=s.a+Math.PI;if(TI.quiet){TI.quiet=0;return false}TI.inc(true);bell();return false};
  TI.tick=()=>{if(TI.sit<0&&TI.medit)TI.inc(false);if(TI.lamp&&TI.lamp.visible){const f=.85+Math.sin(performance.now()*.011)*.08+Math.sin(performance.now()*.027)*.05;TI.lampL.intensity=2.4*f;TI.flame.scale.set(.035,.07*f,.035)}};
  // 12/12 (người dùng dặn): Chùa Tuyết Yên có đủ 4 nghi thức như Nhà Thiền ở Đảo Yên: Thỉnh chuông, Dâng hương, Dâng hoa sen, Dâng đèn.
  // Gọi từ bảng 🪷 Nghi thức ở hàng nút trên cùng (window.__snowRit). Hoa sen và đèn đã dâng thì ở lại trên bệ Phật suốt lượt chơi.
  TI.ritBuild=()=>{if(TI.lotus||!TI.g)return;const g=TI.g,DZ=TI.DZ,M=(geo,c,x,y,z,sx,sy,sz,basic)=>{const m=new THREE.Mesh(geo,basic?new THREE.MeshBasicMaterial({color:c,fog:false}):lam(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m};
    // chuông gia trì bằng đồng trên gối đỏ, bên trái án hương
    {const b=new THREE.Group();b.position.set(-.85,0,-.05);g.add(b);const c=new THREE.Mesh(gCyl,lam('#8a3e36'));c.scale.set(.2,.08,.2);c.position.y=.04;b.add(c);
      const bw=new THREE.Mesh(new THREE.SphereGeometry(1,24,12,0,Math.PI*2,Math.PI/2,Math.PI/2),new THREE.MeshLambertMaterial({color:'#c9963e',side:THREE.DoubleSide}));bw.scale.set(.17,.15,.17);bw.position.y=.23;bw.rotation.x=Math.PI;b.add(bw);TI.bowl=b;TI.obs.push([-.85,-.05,.35])}
    // đoá sen hồng trên đĩa, đèn dầu đồng: đặt ở bậc trên của bệ, hai bên trước tượng
    {const L=new THREE.Group();L.position.set(-.75,.76,DZ+1.55);g.add(L);const pm=lam('#f3b6c8'),pi=lam('#fbe3ea');
      const dish=new THREE.Mesh(gCyl,lam('#e8d6b0'));dish.scale.set(.2,.02,.2);L.add(dish);
      for(const [n,r,t,mat,h] of [[8,.12,1.05,pm,.05],[6,.07,.6,pi,.08]])for(let k=0;k<n;k++){const a=k/n*Math.PI*2+(n===6?.3:0),q=new THREE.Mesh(gSph,mat);q.scale.set(.04,.09,.025);q.position.set(Math.sin(a)*r,h,Math.cos(a)*r);q.rotation.set(t*Math.cos(a)*.6,0,-t*Math.sin(a)*.6);q.lookAt(0,h+.4,0);q.rotateX(Math.PI/2-t*.7);L.add(q)}
      const ctr=new THREE.Mesh(gSph,new THREE.MeshBasicMaterial({color:'#f2c94c'}));ctr.scale.set(.035,.02,.035);ctr.position.y=.08;L.add(ctr);L.visible=false;TI.lotus=L}
    {const D=new THREE.Group();D.position.set(.75,.76,DZ+1.55);g.add(D);const br=lam('#c9963e');
      for(const [r,h,y] of [[.09,.03,.015],[.03,.12,.09],[.11,.04,.17]]){const m=new THREE.Mesh(gCyl,br);m.scale.set(r,h,r);m.position.y=y;D.add(m)}
      const f=new THREE.Mesh(gSph,new THREE.MeshBasicMaterial({color:'#ffb347',fog:false}));f.position.y=.26;f.scale.set(.035,.07,.035);D.add(f);TI.flame=f;
      const l=new THREE.PointLight('#ffb35a',2.4,4,1.6);l.position.y=.35;D.add(l);TI.lampL=l;D.visible=false;TI.lamp=D}};
  TI.rit=k=>{TI.ritBuild();const tx={
      chuong:'🥣 Thỉnh ba tiếng chuông. Mỗi tiếng chuông, dừng lại một hơi thở, lắng nghe tiếng ngân tan dần vào im lặng.',
      huong:'🪔 Thắp ba nén hương dâng Phật. Khói hương bay lên chậm, hơi thở cũng chậm lại theo. Nguyện cho mình và mọi người được bình an.',
      sen:'🪷 Dâng một đoá sen lên bệ Phật. Sen mọc lên từ bùn mà vẫn thơm: điều khó khăn hôm nay cũng có thể nở thành điều đẹp.',
      den:'🕯 Thắp một ngọn đèn dâng Phật. Ánh đèn nhỏ mà ấm, như chút sáng trong lòng mình. Mang ánh sáng ấy theo khi ra về nhé.'}[k];if(!tx)return false;
    if(k==='chuong'){const sw=()=>{bell();if(TI.bowl){const b=TI.bowl;let n=0;const t=setInterval(()=>{b.rotation.z=Math.sin(n*.9)*.08*(1-n/20);if(++n>20){clearInterval(t);b.rotation.z=0}},40)}};sw();clearTimeout(TI.bT1);clearTimeout(TI.bT2);TI.bT1=setTimeout(()=>{if(P.mode==='kota'&&RM===TI)sw()},4000);TI.bT2=setTimeout(()=>{if(P.mode==='kota'&&RM===TI)sw()},8000)}
    else if(k==='huong')TI.inc(true);else if(k==='sen'){if(TI.lotus)TI.lotus.visible=true}else if(k==='den'){if(TI.lamp)TI.lamp.visible=true}
    caption(tx,10000);return true};
  // 06/12 (người dùng dặn): ngồi bồ đoàn trước Phật thì camera lùi về phía cửa, trên đường thẳng từ tượng qua chỗ ngồi, để thấy trọn tượng Phật, hào quang và mình đang ngồi phía trước.
  // Tự chọn độ cao và góc cúi sao cho hào quang nằm dưới hàng nút và dòng nhắc trên cùng, người ngồi nằm trên vòng thở ở dưới; dùng cho mọi tỉ lệ màn hình (điện thoại, máy tính bảng dọc, laptop ngang).
  // Camera luôn trong vách tròn (cách vách 0,7 m) và tránh 4 cột; kết quả nhớ theo chỗ ngồi, hướng xoay và kích thước màn hình.
  let SV_CAM=null;TI.sitView=()=>{const s=TI.seats[TI.sit];if(!s)return null;const dy=P.yaw-(s.a+Math.PI),W=innerWidth,Hh=innerHeight,key=TI.sit+'|'+dy.toFixed(2)+'|'+W+'x'+Hh;if(TI.svK===key)return TI.sv;
    const bz=TI.DZ-.35,a0=Math.atan2(s.px,s.pz-bz)+dy,ux=Math.sin(a0),uz=Math.cos(a0),mx=TI.RW-.7,b2=bz*uz,t=-b2+Math.sqrt(b2*b2-(bz*bz-mx*mx));let cx=ux*t,cz=bz+uz*t;
    for(const [ox,oz,rr] of TI.obs||[]){const ax=cx-ox,az=cz-oz,d=Math.hypot(ax,az);if(d<rr+.25){cx=ox+ax/(d||1)*(rr+.25);cz=oz+az/(d||1)*(rr+.25)}}
    const sx=TI.RW-.62,pts=[[0,5.15,-sx],[-2.1,3.05,-sx],[2.1,3.05,-sx],[0,0,TI.DZ+3.1],[-3.1,.02,TI.DZ],[3.1,.02,TI.DZ],[s.px,1.45,s.pz],[s.px+ux*.42,0,s.pz+uz*.42],[s.px-uz*.4,0,s.pz+ux*.4],[s.px+uz*.4,0,s.pz-ux*.4]];
    const rTop=e=>e&&!e.hidden&&e.offsetParent!==null?e.getBoundingClientRect():null,cr=rTop(capEl),br=rTop(breathEl),topPx=Math.max(64,cr?cr.bottom+10:0),botPx=Math.max(Hh*.06,br?Hh-br.top+8:0),yT=1-2*topPx/Hh,yB=-1+2*botPx/Hh;
    const c2=SV_CAM||(SV_CAM=new THREE.PerspectiveCamera()),v=new THREE.Vector3();c2.fov=cam.fov;c2.aspect=W/Hh;c2.near=.1;c2.far=50;c2.updateProjectionMatrix();let best=null;
    for(let h=1.6;h<=4.21;h+=.15)for(let pd=-40;pd<=10;pd+=1){const p=pd*Math.PI/180,lx=cx-ux*Math.cos(p)*5,lz=cz-uz*Math.cos(p)*5,ly=h+Math.sin(p)*5;c2.position.set(cx,h,cz);c2.lookAt(lx,ly,lz);c2.updateMatrixWorld();
      let y0=9,y1=-9,xo=0;for(const q of pts){v.set(q[0],q[1],q[2]).project(c2);if(v.z>1)y0=-9;y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);xo=Math.max(xo,Math.abs(v.x)-.94)}
      const over=Math.max(0,y1-yT)+Math.max(0,yB-y0)+Math.max(0,xo),bal=Math.abs((yT-y1)-(y0-yB)),sc=over*10+bal*.3+Math.abs(h-2.6)*.02;if(!best||sc<best.sc)best={sc,p:[cx,h,cz],l:[lx,ly,lz]}}
    TI.svK=key;TI.sv=best;return best};
  function templeBuild(){if(TI.g)return;const g=new THREE.Group();g.position.set(TI.x,TI.y,TI.z);
    const M=(geo,c,x,y,z,sx,sy,sz,rx,ry,rz,basic)=>{const m=new THREE.Mesh(geo,basic?new THREE.MeshBasicMaterial({color:c,fog:false,side:THREE.DoubleSide}):lam(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);return m};
    const box=new THREE.BoxGeometry(1,1,1),C48=new THREE.CylinderGeometry(1,1,1,48),RW=TI.RW,WH=5.2,DZ=TI.DZ,DK='#6e4a2e',WD='#c08a54',GD='#d6a243',IV='#efe5d2',N=20,wpos=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r];
    // sàn gỗ, vòng sàn đá ngà trước bệ
    TI.floor=M(C48,'#c99a66',0,0,0,RW,.1,RW);for(let i=-8;i<=8;i++)M(box,'#b5864f',i*.85,.052,0,.02,.01,2*Math.sqrt(Math.max(0,RW*RW-(i*.85)**2))-.2);
    M(C48,'#eadcc0',0,.065,-1,4.4,.02,4.4);M(new THREE.TorusGeometry(4.4,.03,6,96),'#d9b46a',0,.08,-1,1,1,1,Math.PI/2);
    // vách gỗ tròn, trần gỗ dốc toả tia, ô hoa sen sáng giữa trần, dải sáng hắt quanh chân trần
    {const w=new THREE.Mesh(new THREE.CylinderGeometry(RW,RW,WH,64,1,true),new THREE.MeshLambertMaterial({color:WD,side:THREE.BackSide}));w.position.y=WH/2;g.add(w)}
    {const c=new THREE.Mesh(new THREE.CylinderGeometry(1.7,RW,1.3,64,1,true),new THREE.MeshLambertMaterial({color:'#d8aa72',side:THREE.BackSide}));c.position.y=WH+.65;g.add(c)}
    for(let k=0;k<N;k++){const f=k/N*Math.PI*2,mr=(RW+1.7)/2,dr=RW-1.7,len=Math.hypot(dr,1.3);M(box,'#a8743f',Math.sin(f)*mr,WH+.6,Math.cos(f)*mr,.14,len,.12).rotation.set(-Math.atan2(dr,1.3),f,0,'YXZ')}
    M(new THREE.CircleGeometry(1.7,48).rotateX(Math.PI/2),'#fbe9c4',0,WH+1.29,0,1,1,1,0,0,0,1);
    for(let k=0;k<8;k++){const f=k/8*Math.PI*2;M(gSph,'#f2c46a',Math.sin(f)*.82,WH+1.26,Math.cos(f)*.82,.26,.02,.72,0,f,0,1)}M(gSph,'#ffd98a',0,WH+1.25,0,.32,.02,.32,0,0,0,1);
    M(new THREE.TorusGeometry(RW-.25,.05,6,128),'#ffd9a0',0,WH-.08,0,1,1,1,Math.PI/2,0,0,1);M(new THREE.TorusGeometry(1.72,.04,6,64),'#ffd9a0',0,WH+1.28,0,1,1,1,Math.PI/2,0,0,1);
    // vòng vách: cửa ra vào phía trước, cửa sổ hai bên nhìn ra rừng thông tuyết, 4 cột tròn chân đồng, lam gỗ dọc, vách sau có hào quang và cờ hoa sen
    const winM=new THREE.MeshBasicMaterial({map:SNOW_WIN(),fog:false}),banM=new THREE.MeshLambertMaterial({map:LOTUS_BANNER(),transparent:true,alphaTest:.5,side:THREE.DoubleSide});TI.obs=[];
    for(let k=0;k<N;k++){const a=k/N*Math.PI*2,[x,z]=wpos(a,RW-.06),ry=a+Math.PI;
      if(k===0){M(box,'#2d4058',x,1.45,z,1.9,2.9,.04,0,ry,0,1);M(box,DK,x,2.98,z,2.2,.18,.2,0,ry);for(const s of [-1,1]){const [px,pz]=wpos(a+s*.15,RW-.08);M(box,DK,px,1.45,pz,.16,2.9,.2,0,ry)}continue}
      if([4,8,12,16].includes(k)){const [px,pz]=wpos(a,RW-.6);M(gCyl,'#b07a44',px,WH/2,pz,.38,WH,.38);M(C48,GD,px,.14,pz,.47,.28,.47);M(C48,GD,px,WH-.18,pz,.46,.22,.46);TI.obs.push([px,pz,.75]);continue}
      if([2,3,5,6,7,13,14,15,17,18].includes(k)){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.45,2.7),winM);m.position.set(x,2.35,z);m.rotation.y=ry;g.add(m);
        const [fx,fz]=wpos(a,RW-.1);M(box,DK,fx,.95,fz,1.7,.12,.14,0,ry);M(box,DK,fx,3.75,fz,1.7,.12,.14,0,ry);M(box,DK,fx,2.35,fz,.06,2.7,.1,0,ry);M(box,DK,fx,3.05,fz,1.5,.05,.1,0,ry);
        for(const s of [-1,1]){const [px,pz]=wpos(a+s*.115,RW-.1);M(box,DK,px,2.35,pz,.12,2.95,.14,0,ry)}M(box,'#d6a876',fx,4.4,fz,1.7,.9,.08,0,ry);continue}
      if(k===10){const [px,pz]=wpos(a,RW-.1);M(box,'#d9b07a',px,WH/2,pz,4.4,WH,.06,0,ry);M(new THREE.CircleGeometry(1.95,64),'#f7dca2',0,3.05,-(RW-.62),1,1,1,0,0,0,1);M(new THREE.RingGeometry(1.95,2.08,72),'#ffc760',0,3.05,-(RW-.61),1,1,1,0,0,0,1);continue}
      for(let i=-3;i<=3;i++){const [px,pz]=wpos(a+i*.042,RW-.12);M(box,DK,px,WH/2,pz,.09,WH-.3,.12,0,ry)}
      if(k===9||k===11){const [px,pz]=wpos(a+(k===9?-.1:.1),RW-.22);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.3),banM);m.position.set(px,3.3,pz);m.rotation.y=ry;g.add(m);M(gCyl,GD,px,4.5,pz,.03,1.3,.03,0,ry,Math.PI/2)}}
    // bệ ba bậc tròn, viền vàng mảnh; tượng Phật ngồi vàng trên đài sen
    for(const [r,yy] of [[3.1,.125],[2.55,.375],[2.0,.625]]){M(C48,IV,0,yy,DZ,r,.25,r);M(new THREE.TorusGeometry(r+.005,.022,6,96),'#e8c070',0,yy+.12,DZ,1,1,1,Math.PI/2)}
    {const b=seatedBuddha(bMats(GOLDB));b.scale.set(-1.32,1.32,1.32);/* soi gương: vai phải trần, y vắt vai trái */b.position.set(0,.75,DZ-.35);g.add(b)}
    // bình hoa trắng hai bên bệ: bình gốm ngà, cành hoa trắng
    for(const s of [-1,1]){const vx=s*3.55,vz=DZ-1.1;M(new THREE.LatheGeometry([[0,0],[.22,.02],[.34,.25],[.36,.45],[.26,.68],[.12,.8],[.14,.9],[0,.9]].map(([r,y])=>new THREE.Vector2(r,y)),24),'#eee4d0',vx,0,vz,1,1,1);
      for(let b=0;b<6;b++){const a=b*1.05+s,t=.35+(b%3)*.12,x1=vx+Math.cos(a)*t*1.4,z1=vz+Math.sin(a)*t,y1=1.7+(b%2)*.35,len=Math.hypot(x1-vx,y1-.85,z1-vz),st=M(gCyl,'#5a4030',(vx+x1)/2,(y1+.85)/2,(vz+z1)/2,.018,len,.018);st.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x1-vx,y1-.85,z1-vz).normalize());
        for(let j=0;j<7;j++){const q=.35+j*.1;M(gSph,j%3?'#fbf6ee':'#f4e6ec',vx+(x1-vx)*q+Math.sin(j*2.1)*.05,.85+(y1-.85)*q,vz+(z1-vz)*q+Math.cos(j*2.1)*.05,.055,.05,.055)}}TI.obs.push([vx,vz,.6])}
    // lư hương nhỏ trên án gỗ thấp trước bệ; hương chỉ cháy khi đang ngồi thiền
    {const tz=-.05;M(box,'#8a5a36',0,.16,tz,.55,.32,.4);M(box,'#6e4a2e',0,.33,tz,.62,.04,.46);M(gCyl,'#8a6a3e',0,.42,tz,.13,.14,.13);M(gCyl,'#d8cfbf',0,.495,tz,.11,.01,.11);
      TI.tips=[];for(const dx of [-.04,0,.04]){M(gCyl,'#9a4a32',dx,.66,tz,.008,.34,.008);const t=M(gSph,'#ff7a3a',dx,.835,tz,.014,.014,.014,0,0,0,1);t.visible=false;TI.tips.push(t)}TI.obs.push([0,tz,.45])}
    // 6 bồ đoàn đỏ nâu xếp vòng cung trước bệ, quay về tượng Phật
    TI.seats=[7,-7,21,-21,35,-35].map(d=>{const a=d*Math.PI/180,x=Math.sin(a)*4.5,z=DZ+Math.cos(a)*4.5;M(C48,'#8a3e36',x,.11,z,.37,.2,.37);M(C48,'#9c4c42',x,.215,z,.3,.015,.3);
      const hit=M(box,'#000',x,.4,z,.85,.8,.85);hit.material.visible=false;hit.userData.seat=1;const fa=Math.atan2(-x,DZ-.35-z),ax=x-Math.sin(fa)*.75,az=z-Math.cos(fa)*.75;return {x,z,px:x,pz:z,ax,az,a:fa,y:.2,hit}});
    // ánh sáng ấm dịu: đèn trần và ánh hắt lên tượng
    {const l1=new THREE.PointLight('#ffcf90',24,18,1.3);l1.position.set(0,4.4,-.5);g.add(l1);const l2=new THREE.PointLight('#ffe2b0',12,7,1.5);l2.position.set(0,2.8,DZ+2.3);g.add(l2)}
    sc.add(g);TI.g=g}
  // ---------- Bên trong Lều Đồi Tuyết (lều kính có bậc đá): chạm lều để vào hẳn trong vòm kính, đi lại quanh giường, ghế bành;
  // chạm giường để nằm ngắm cực quang: kéo để nhìn quanh cả bầu trời, kéo dọc để ngước lên cao hay nhìn xuống mặt hồ, chụm hoặc lăn chuột để phóng to thu nhỏ ----------
  const mkGI=k=>{const [x,z]=IGLOOS[k],ry=Math.atan2(LAKE.x-x,LAKE.z-z),c=Math.cos(ry),s=Math.sin(ry),w=(lx,lz)=>[lx*c+lz*s,-lx*s+lz*c],lo=(dx,dz)=>[dx*c-dz*s,dx*s+dz*c];
    const R={x,z,y:H(x,z)+.56,ry,w,lo,g:null,floor:null,seats:[],fl:null,light:null,kettle:null,sit:-1,seatTo:-1,camY:2.45,li:0,kp:[0,0,0],
      msg:'✨ Lều kính · chạm sàn để đi, chạm giường để nằm ngắm cực quang, chạm ghế bành để ngồi · 🚪 Ra cửa để ra ngoài',sitMsg:'✨ Ngồi trong ghế bành, nhìn qua vòm kính ra mặt hồ đêm.'};
    const e=w(0,1.7);R.ent=[e[0],e[1],ry+Math.PI];R.yaw=ry;
    R.clamp=(dx,dz)=>{let [lx,lz]=lo(dx,dz);const r=Math.hypot(lx,lz),mx=DR-.75;if(r>mx){lx*=mx/r;lz*=mx/r}
      const box=(x0,x1,z0,z1)=>{if(lx>x0&&lx<x1&&lz>z0&&lz<z1){const d=[lx-x0,x1-lx,lz-z0,z1-lz],m=Math.min(...d);if(m===d[0])lx=x0;else if(m===d[1])lx=x1;else if(m===d[2])lz=z0;else lz=z1}};
      box(-1.65,1.65,-3.2,-.05);box(1.0,2.4,.25,1.55);const cr=(cx,cz,rr)=>{const ax=lx-cx,az=lz-cz,d=Math.hypot(ax,az);if(d<rr){lx=cx+ax/(d||1)*rr;lz=cz+az/(d||1)*rr}};cr(.7,1.1,.75);return w(lx,lz)};
    R.camClamp=(cx,cz)=>{const r=Math.hypot(cx,cz),mx=DR-1.0;return r>mx?[cx/r*mx,cz/r*mx]:[cx,cz]};
    R.exit=()=>{const o=w(0,DR+3.6);P.x=x+o[0];P.z=z+o[1];P.a=ry;P.yaw=ry};
    R.build=()=>{if(R.g)return;const g=new THREE.Group();g.position.set(x,R.y,z);g.rotation.y=ry;const inv=new THREE.MeshBasicMaterial({visible:false});
      R.floor=new THREE.Mesh(new THREE.CircleGeometry(DR,24).rotateX(-Math.PI/2),inv);g.add(R.floor);
      const hit=(px,py,pz,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),inv);m.position.set(px,py,pz);g.add(m);return m};
      const sw=(lx,lz)=>w(lx,lz),dirA=(lx,lz)=>{const v=w(lx,lz);return Math.atan2(v[0],v[1])};
      {const [px,pz]=sw(0,-1.3),[ax,az]=sw(0,.35);R.seats.push({px,pz,ax,az,a:dirA(0,1),bed:true,hit:hit(0,.6,-1.3,2.7,1.2,2.4)})}
      {const [px,pz]=sw(1.65,.9),[ax,az]=sw(.95,.15);R.seats.push({px,pz,ax,az,a:dirA(-1,0),y:.3,hit:hit(1.75,.6,.9,1.0,1.2,1.0)})}
      sc.add(g);R.g=g};
    R.onSeat=i=>{if(!R.seats[i].bed)return false;auroraStart();return true};R.k=k;
    R.onEnter=()=>{if(GV.far){const e=w(0,.55);P.x=x+e[0];P.z=z+e[1]}};/* 02/12: góc Nhìn xa: vào lều đứng lùi vào giữa một chút để camera có chỗ lùi sau lưng, không sát kính cửa */
    return R};
  let GI=mkGI(1);
  const igSet=k=>{if(GI.k===k||P.mode==='kota'||P.mode==='aurora')return;if(GI.g)sc.remove(GI.g);GI=mkGI(k);const q=STATIONS.find(o=>o.id==='aurora'),[sx,sz]=toLake(IGLOOS[k],7.4);q.x=sx;q.z=sz};/* 28/11: cả ba lều kính đều chạm vào được, chọn lều vừa chạm */
  const AUR={on:false,far:false,fz:null,fov:0,zoom:1,lift:1,pos:new THREE.Vector3()};
  const WV={fov:50,zoom:1,lift:1};function auroraStart(o2){const R=GI,o=R.w(0,-1.05);AUR.on=true;AUR.fov=cam.fov;AUR.zoom=camZoom;AUR.lift=camLift;AUR.back=o2&&o2.back;if(o2)AUR.pos.set(...o2.pos);else AUR.pos.set(R.x+o[0],R.y+1.25,R.z+o[1]);
    domeGlow.visible=false;/* nằm trong lều: tắt quầng vàng phủ trong vòm để trời đêm thẫm */P.mode='aurora';P.ride=0;P.dest=null;P.yaw=o2?o2.yaw:R.ry;near=null;actBtn.hidden=true;camLift=1.15;camZoom=1.6;camZoomS=1.6;U.boost.value=1.5;me.visible=false;labels.forEach(l=>l.visible=false);if(o2&&o2.lift!=null)camLift=o2.lift;/* ngồi bậc đá: nhìn ngang ra mặt hồ, núi rừng */
    stopBtn.hidden=false;stopBtn.textContent=o2?'↩ Đứng dậy':'↩ Ngồi dậy';caption((o2?o2.msg:'✨ Nằm ngắm cực quang')+' · kéo để nhìn quanh',9000)/* 12/12 (người dùng dặn): bảng hướng dẫn gọn, không che nhân vật */;if(!o2&&GV.bed)auroraView(true)}
  // 02/12: camera trong vòm kính: từ điểm ngắm (tx,ty,tz) lùi theo hướng yaw, ngước pit, tối đa maxD, dừng trong quả cầu bán kính rad quanh tâm sàn lều (vòm kính bán kính DR=4) nên không chạm kính, khung
  const domeCam=(R,tx,ty,tz,yaw,pit,maxD,rad)=>{const cx=tx-R.x,cy=ty-R.y,cz=tz-R.z,dx=Math.sin(yaw)*Math.cos(pit),dy=Math.sin(pit),dz=Math.cos(yaw)*Math.cos(pit),b=cx*dx+cy*dy+cz*dz,c=cx*cx+cy*cy+cz*cz-rad*rad,t=Math.max(.6,Math.min(maxD,-b+Math.sqrt(Math.max(0,b*b-c))));return [tx+dx*t,ty+dy*t,tz+dz*t,t,pit]};
  const domeFar=(R,tx,ty,tz,yaw,pit,want,rad,turn)=>{let q=domeCam(R,tx,ty,tz,yaw,pit,want,rad),sc=q[3];if(sc>=want*.9)return q;
    for(const dy of turn?[0,.35,-.35,.7,-.7]:[0])for(let p2=pit;p2<=Math.max(pit,.95)+.01;p2+=.1){const q2=domeCam(R,tx,ty,tz,yaw+dy,p2,want,rad),s2=q2[3]-Math.abs(dy)*.9-(p2-pit)*.6;if(s2>sc){q=q2;sc=s2}}return q};/* vướng kính phía sau thì ngước cao dần, lệch sang bên một chút để vẫn lùi được xa */
  const thirdY=(t,pit)=>t*Math.tan(cam.fov*Math.PI/360)/2.7/Math.max(.35,Math.cos(pit));/* nhân vật ở giữa một phần ba dưới khung hình */
  const bedPose=()=>{const R=GI,[fx,fz]=R.w(0,-.28);me.position.set(R.x+fx,R.y+1.0,R.z+fz);me.rotation.order='YXZ';me.rotation.set(-Math.PI/2,R.ry,0)};/* nằm ngửa, đầu về phía gối */
  function auroraView(on){if(!AUR.on||AUR.back)return;const R=GI;GV.bed=on;
    if(on){GV.sky=[P.yaw,camLift,camZoom];P.yaw=R.ry+.6;camLift=.75;camZoom=1;camZoomS=1;setSit(false);me.visible=true;bedPose();first=true;caption('👤 Bạn đang nằm trên giường lều kính, trời cực quang phía trên · kéo để đổi góc nhìn, chụm hai ngón hoặc lăn chuột để lại gần hay lùi xa',7000)}
    else{if(GV.sky){[P.yaw,camLift,camZoom]=GV.sky}else{P.yaw=R.ry;camLift=1.15;camZoom=1.6}camZoomS=camZoom;me.visible=false;me.rotation.order='XYZ';me.rotation.set(0,P.a,0);caption('✨ Nhìn trời từ chỗ nằm · kéo để nhìn quanh, chụm hai ngón hoặc lăn chuột để phóng to',5000)}}
  /* 12/12 (người dùng dặn): ngắm cực quang có thêm góc Ngắm từ xa: camera lùi ra xa, lều kính (hay người đang ngồi giữa hồ) ở giữa, một phần ba dưới khung, trời cực quang phía trên; kéo để xoay quanh, chụm hai ngón để lại gần hay lùi xa */
  const aurT=()=>{if(AUR.back){const q=ISEATS[isleSel];return [q.x,q.y+.5,q.z]}return [GI.x,GI.y+1.6,GI.z]};
  const islePose=()=>{const q=ISEATS[isleSel];setSit(true);me.rotation.order='XYZ';me.position.set(q.x,q.y,q.z);me.rotation.set(0,q.a,0)};
  function auroraFar(on){if(!AUR.on||AUR.far===on)return;AUR.far=on;first=true;
    if(on){AUR.fz=[P.yaw,camLift,camZoom,GV.bed];if(GV.bed&&!AUR.back)GV.bed=false;const [tx,,tz]=aurT();P.yaw=Math.atan2(tx-LAKE.x,tz-LAKE.z);if(AUR.back){const q=ISEATS[isleSel];P.yaw=q.a}camLift=1.15;camZoom=1.6;camZoomS=1.6;me.visible=true;if(AUR.back)islePose();else{setSit(false);bedPose()}
      caption('🔭 Ngắm từ xa · kéo để xoay quanh, chụm hai ngón để lại gần',5000)}
    else{const f=AUR.fz||[P.yaw,1.15,1.6,false];[P.yaw,camLift,camZoom]=f;camZoomS=camZoom;if(AUR.back){setSit(false);me.visible=false}else if(f[3]){GV.bed=false;auroraView(true);return}else{me.visible=false;me.rotation.order='XYZ';me.rotation.set(0,P.a,0)}caption(AUR.back?'✨ Ngồi giữa hồ ngắm cực quang · kéo để nhìn quanh':'✨ Nhìn trời từ chỗ nằm',4000)}}
  function auroraEnd(){if(AUR.far){AUR.far=false;setSit(false)}AUR.on=false;me.rotation.order='XYZ';domeGlow.visible=true;cam.fov=AUR.fov;cam.updateProjectionMatrix();camZoom=AUR.zoom;camZoomS=camZoom;camLift=AUR.lift;U.boost.value=1;me.visible=true;labels.forEach(l=>l.visible=true);
    if(AUR.back){const [bx,bz,ba]=AUR.back;AUR.back=null;P.mode='walk';P.x=bx;P.z=bz;P.a=ba+Math.PI;P.yaw=ba;first=true;stopBtn.hidden=true;caption('Mang Yên về đời thực: tối nay, trước khi ngủ, thử ngước nhìn bầu trời một phút.',7000);return}
    const R=GI,s=R.seats[0];RM=R;P.mode='kota';R.sit=-1;R.seatTo=-1;P.x=R.x+s.ax;P.z=R.z+s.az;P.a=R.ry;P.yaw=R.ry+Math.PI;first=true;stopBtn.hidden=false;stopBtn.textContent='🚪 Ra cửa';
    caption('Mang Yên về đời thực: tối nay, trước khi ngủ, thử ngước nhìn bầu trời một phút.',7000)}
  function homeBuild(){if(HI.g)return;const g=new THREE.Group();g.position.set(HI.x,HI.y,HI.z);const M=(geo,c,x,y,z,sx,sy,sz,rx,ry,rz,basic)=>{const m=new THREE.Mesh(geo,basic?new THREE.MeshBasicMaterial({color:c,fog:false}):lam(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx||0,ry||0,rz||0);g.add(m);return m},
      box=new THREE.BoxGeometry(1,1,1),W=HI.hx*2,D=HI.hz*2,h=2.6,rt=Math.atan(1.0),rh=Math.tan(rt)*W/2,WALL='#eee6d8',WD='#dcd2c2',WH='#f6f2ea',WOOD='#b88a56';
    // sàn ván thông rộng, vách ván dọc sơn trắng ngà, chân tường gỗ
    HI.floor=M(box,'#c9a06a',0,-.05,0,W,.1,D);for(let i=1;i<9;i++)M(box,'#b08656',0,.002,-D/2+i*D/9,W,.006,.025);
    for(const sz of [-1,1]){M(box,WALL,0,h/2,sz*D/2,W,h,.08);for(let i=1;i<20;i++)M(box,WD,-W/2+i*W/20,h/2,sz*(D/2-.045),.02,h,.01);M(box,'#a8865c',0,.08,sz*(D/2-.05),W,.16,.03)}
    for(const sx of [-1,1]){M(box,WALL,sx*W/2,h/2,0,.08,h,D);for(let i=1;i<14;i++)M(box,WD,sx*(W/2-.045),h/2,-D/2+i*D/14,.01,h,.02);M(box,'#a8865c',sx*(W/2-.05),.08,0,.03,.16,D)}
    // đầu hồi trong, trần dốc ván gỗ sáng theo mái, xà ngang và xà nóc
    for(const sz of [-1,1]){const tri=new THREE.Shape();tri.moveTo(-W/2,0);tri.lineTo(W/2,0);tri.lineTo(0,rh);tri.closePath();const m=new THREE.Mesh(new THREE.ShapeGeometry(tri),lam(WALL));m.position.set(0,h,sz*(D/2-.04));if(sz>0)m.rotation.y=Math.PI;g.add(m)}
    {const Lr=(W/2+.1)/Math.cos(rt);for(const sd of [-1,1]){M(box,'#d8bf94',sd*W/4,h+rh/2,0,Lr,.06,D,0,0,-sd*rt);for(let i=0;i<5;i++)M(box,'#a8804e',sd*W/4,h+rh/2-.07,-D/2+.25+i*(D-.5)/4,Lr,.1,.12,0,0,-sd*rt)}}
    for(let i=1;i<=3;i++)M(box,'#a8804e',0,h+.8,-D/2+i*D/4,W-1.5,.16,.14);M(box,'#a8804e',0,h+rh-.14,0,.18,.18,D);
    // cửa sổ bốn ô khung trắng, ngoài trời đêm tuyết xanh nhạt; cùng chỗ với cửa sổ ngoài nhà
    const win=(x,y,z,ry,w=.85,hh=1.0)=>{const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;const a=(c,xx,yy,zz,sx,sy,sz,basic)=>{const m=new THREE.Mesh(box,basic?new THREE.MeshBasicMaterial({color:c,fog:false}):lam(c));m.position.set(xx,yy,zz);m.scale.set(sx,sy,sz);q.add(m)};
      a('#8fbcd6',0,0,0,w,hh,.02,1);for(const s2 of [-1,1]){a(WH,0,s2*(hh/2+.05),.03,w+.2,.1,.06);a(WH,s2*(w/2+.05),0,.03,.1,hh+.2,.06)}a(WH,0,0,.03,.05,hh,.04);a(WH,0,0,.03,w,.05,.04);a(WH,0,-hh/2-.1,.1,w+.3,.05,.2);
      for(const s2 of [-1,1])a('#c8423a',s2*(w/2+.2),.05,.07,.18,hh+.25,.03);g.add(q)};/* rèm vải đỏ hai bên */
    win(-1.5,1.45,D/2-.05,Math.PI);win(1.5,1.45,D/2-.05,Math.PI);win(0,h+.95,D/2-.05,Math.PI,.6,.75);win(-1.4,1.45,-D/2+.05,0);win(W/2-.05,1.55,-1.4,-Math.PI/2);win(-W/2+.05,1.45,.75,Math.PI/2);win(-W/2+.05,1.45,-1.75,Math.PI/2);
    // cửa ra vào gỗ trắng ở vách phải, móc áo treo khăn đỏ và mũ len
    M(box,WH,W/2-.05,1.05,1.2,.06,2.1,1.0);M(box,'#e3ddd2',W/2-.09,1.05,1.2,.02,1.8,.76);M(gSph,'#c9a24a',W/2-.12,1.0,.85,.04,.04,.04);M(box,'#ffcf8a',W/2-.1,2.2,1.2,.02,.1,.7,0,0,0,1);
    M(box,'#9a7048',W/2-.06,1.62,2.0,.04,.08,.6);M(box,'#b8322c',W/2-.1,1.3,1.9,.04,.6,.16);M(gSph,'#3d6fb0',W/2-.14,1.55,2.15,.12,.1,.12);
    // lò sưởi gang ở vách trái: tấm đá lót, ô kính thấy lửa, ống khói lên mái, ấm nước, giỏ củi
    {const [sx0,sz0]=HI.st;M(box,'#9a9792',sx0+.15,.03,sz0,1.1,.06,1.3);M(box,'#26282b',sx0,.55,sz0,.62,.8,.7);M(box,'#2e3034',sx0,.98,sz0,.7,.08,.78);M(box,'#26282b',sx0,.1,sz0,.5,.2,.55);
      M(box,'#ff7a2a',sx0+.2,.5,sz0,.01,.36,.44,0,0,0,1);for(const s2 of [-1,1]){M(box,'#16171a',sx0+.32,.5,sz0+s2*.24,.03,.46,.05);M(box,'#16171a',sx0+.32,.5+s2*.21,sz0,.03,.05,.5)}
      HI.fl=[0,1,2].map(i=>{const hh=.26-i*.05,m=M(gCone,i?'#ffcf5a':'#ff8a3a',sx0+.26,.33+hh/2,sz0+(i-1)*.11,.08-i*.012,hh,.08-i*.012,0,0,0,1);m.userData.h=hh;return m});
      M(gCyl,'#26282b',sx0,2.15,sz0,.08,2.3,.08);
      HI.kettle=new THREE.Group();{const k=HI.kettle,mt=lam('#3a3f46'),b=new THREE.Mesh(gSph,mt);b.scale.set(.15,.12,.15);k.add(b);const sp=new THREE.Mesh(gCyl,mt);sp.scale.set(.025,.14,.025);sp.position.set(.14,.03,0);sp.rotation.z=-1;k.add(sp);const hd=new THREE.Mesh(new THREE.TorusGeometry(.1,.01,5,12,Math.PI),mt);hd.position.y=.09;k.add(hd)}HI.kettle.position.set(sx0-.05,1.13,sz0+.2);HI.kettle.rotation.y=Math.PI/2;g.add(HI.kettle);
      M(gCyl,'#8a6a48',sx0+.15,.2,sz0+.95,.25,.4,.25);for(let i=0;i<4;i++)M(gCyl,['#a87a4e','#9a6c44','#b3845a','#a87a4e'][i],sx0+.1+(i%2)*.12,.45,sz0+.88+(i>>1)*.12,.05,.5,.05,Math.PI/2,i*.4,0)}
    // thảm sọc đỏ trắng, bàn ăn gỗ, khăn trải giữa bàn, nến, chén trà; 6 ghế song quanh bàn (6 chỗ ngồi)
    {const [tx,tz]=HI.tb;M(box,'#f2ece2',tx,.006,tz,3.0,.01,2.2);for(let i=0;i<7;i++)M(box,'#b8322c',tx,.012,tz-.9+i*.3,3.0,.004,.08);
      M(box,WOOD,tx,.74,tz,1.9,.06,.9);for(const a of [-1,1])for(const b of [-1,1])M(box,'#9a7048',tx+a*.85,.37,tz+b*.37,.07,.72,.07);M(box,'#f2ece2',tx,.775,tz,1.5,.006,.34);
      for(const a of [-.35,.35]){M(gCyl,'#f4efe4',tx+a,.86,tz,.035,.16,.035);M(gCone,'#ffd27a',tx+a,.97,tz,.02,.06,.02,0,0,0,1)}M(gSph,'#7a9a5a',tx,.82,tz,.1,.06,.1);
      for(const [a,b,c] of [[-.62,.25,'#c46a4a'],[0,.25,'#efe6d6'],[.62,.25,'#6f8fb0'],[-.62,-.25,'#efe6d6'],[0,-.25,'#d6b878'],[.62,-.25,'#c46a4a']])M(gCyl,c,tx+a,.81,tz+b,.045,.09,.045);
      HI.seats=[];[-1,1].forEach(sd=>[-.62,0,.62].forEach((k,ki)=>{const x=tx+k,z=tz+sd*.78,col=(ki+(sd>0?1:0))%2?'#c9a56e':'#7d9aa8',bz=z+sd*.2;
        M(box,col,x,.45,z,.44,.05,.42);for(const a of [-1,1])for(const b of [-1,1])M(box,col,x+a*.18,.22,z+b*.17,.04,.44,.04);for(const a of [-1,1])M(box,col,x+a*.18,.72,bz,.045,.55,.045);M(box,col,x,.97,bz,.44,.07,.05);for(const a of [-.08,0,.08])M(box,col,x+a,.74,bz,.025,.45,.025);
        M(box,'#efe6d6',x,.485,z,.36,.03,.34);const hit=M(box,'#000',x,.6,z,.62,1.2,.62);hit.material.visible=false;hit.userData.seat=1;HI.seats.push({px:x,pz:z,a:sd>0?Math.PI:0,ax:x,az:tz+sd*1.32,hit})}));
      // đèn thả trên bàn
      M(gCyl,'#222326',tx,2.65,tz,.01,1.5,.01);M(gCone,'#f2efe8',tx,1.86,tz,.3,.22,.3);M(gSph,'#ffe2a8',tx,1.74,tz,.08,.08,.08,0,0,0,1);{const l=new THREE.PointLight('#ffd9a8',7,9,1.4);l.position.set(tx,1.6,tz);g.add(l)}}
    // góc bếp nhỏ ở vách phải: tủ trắng, mặt gỗ, hũ và chén, kệ đĩa
    {const kx=W/2-.31,kz=-1.33;M(box,WH,kx,.43,kz,.6,.86,2.0);M(box,WOOD,kx-.02,.89,kz,.66,.05,2.06);for(const i of [-1,0,1]){M(box,'#e6dfd2',kx-.305,.45,kz+i*.64,.01,.7,.58);M(gSph,'#9a7a56',kx-.32,.62,kz+i*.64+.2,.025,.025,.025)}
      for(let i=0;i<4;i++)M(gCyl,['#3d6fb0','#efe6d6','#c46a4a','#d6b878'][i],kx,.98+i%2*.02,kz+.45+i*.15,.06,.14+i%2*.04,.06);M(box,'#9a7048',kx-.05,.93,kz-.6,.35,.03,.45);
      M(box,WOOD,W/2-.13,1.85,-.25,.24,.04,.6);for(let i=0;i<3;i++)M(gCyl,i%2?'#3d6fb0':'#efe6d6',W/2-.1,2.0,-.45+i*.2,.09,.01,.09,0,0,Math.PI/2)}
    // ghế băng dưới cửa sổ nhìn ra hồ: đệm đỏ trắng, gối
    {const bz=D/2-.27;M(box,WOOD,0,.42,bz,3.9,.06,.5);M(box,'#9a7048',0,.2,bz,3.8,.4,.42);for(const [x,c] of [[-1.3,'#b8322c'],[0,'#efe6d6'],[1.3,'#b8322c']])M(box,c,x,.5,bz,1.25,.1,.46);for(const [x,c] of [[-1.7,'#efe6d6'],[1.6,'#7d9aa8']])M(box,c,x,.66,bz+.12,.42,.3,.12,-.2,0,0)}
    // ghế bành đọc sách ở góc, chăn len, bàn nhỏ có sách và ly
    {const ax=-2.55,az=1.75;M(box,'#8a5e3a',ax,.25,az,.8,.4,.75);M(box,'#5f7a6a',ax,.5,az,.72,.14,.68);M(box,'#5f7a6a',ax-.05,.85,az+.32,.72,.65,.14,-.15,0,0);for(const s2 of [-1,1])M(box,'#5f7a6a',ax+s2*.38,.65,az,.12,.35,.7);M(box,'#b8322c',ax+.1,.62,az-.1,.5,.04,.5,0,.3,0);
      M(gCyl,WOOD,ax+.75,.3,az-.1,.2,.6,.2);M(box,'#3d5f8a',ax+.75,.63,az-.1,.22,.05,.16,0,.4,0);M(gCyl,'#efe6d6',ax+.82,.66,az-.2,.04,.08,.04)}
    HI.light=new THREE.PointLight('#ff9a50',HI.li,7,1.5);HI.light.position.set(HI.st[0]+.7,.7,HI.st[1]);g.add(HI.light);{const l2=new THREE.PointLight('#ffd9a8',3,9,1.6);l2.position.set(0,3.4,0);g.add(l2)}
    sc.add(g);HI.g=g}
  // ---------- Hoạt động ở gian Bạn đồng hành (khoảng 1 phút) ----------
  // Ann Candle · Thắp một ngọn nến bình an: chọn nến hoa sen, chạm để thắp, nhìn lửa qua 3 hơi thở, viết lời nguyện bình an (lưu Nhật ký).
  // MsSlim · Một miếng cơm chánh niệm: cầm bát cơm tím, nhìn màu cơm, thở một hơi, nhai chậm 30 nhịp, nói lời cảm ơn bữa ăn.
  // Không có lời hứa công dụng (giảm cân, chữa bệnh, vận may), chỉ thực hành chánh niệm. Quà cảm ơn sẽ nối khi kho quà mở.
  const baEl=document.createElement('div');baEl.className='sn-wish sn-ba';baEl.hidden=true;box.appendChild(baEl);baEl.addEventListener('pointerdown',e=>e.stopPropagation());baEl.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.tagName==='INPUT'){const ok=baEl.querySelector('[data-bpok],[data-btok],[data-pl].go');if(ok){e.preventDefault();ok.click()}}});
  let baT=[];const baClear=()=>{baT.forEach(clearTimeout);baT.forEach(clearInterval);baT=[]};
  const baEsc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const baShow=(h)=>{baEl.innerHTML=h+'<button type="button" class="ba-x" data-bax aria-label="Đóng">✕</button>';baEl.hidden=false;
    /* 29/11 (người dùng dặn): chơi bằng chạm lên gian hàng, không bấm chọn trên bảng. Bảng ở phía trên chỉ để đọc; nút hành động ẩn đi, chạm quầy (hoặc chiếc lá, ngọn nến) thay cho nút */
    const go=baEl.querySelector('.go')||baEl.querySelector('[data-bthanks]');let ht='';
    if(baEl.querySelector('[data-bc]'))ht='Chạm một ngọn nến hoa sen trên quầy để chọn';
    else if(baEl.querySelector('.wr [data-bp]'))ht='Chạm một lời ở trên là gửi luôn, hoặc tự viết rồi bấm Enter';/* 29/11: lời nguyện, lời cảm ơn không có đồ vật để chạm: chọn trên bảng, chọn xong bảng tự chuyển sang lời cảm ơn */
    else if(baEl.querySelector('[data-pl].go'))ht='Viết vài chữ rồi chạm lại chiếc lá (hoặc bấm Enter) để gửi';
    else if(baEl.querySelector('[data-plo]'))ht='Chạm một chiếc lá khác trên kệ';
    else if(baEl.querySelector('[data-oc].go'))ht='Chạm lại xấp thẻ để ghi vào Nhật ký';
    else if(baEl.querySelector('[data-oco]'))ht='Chạm một xấp thẻ khác trên kệ';
    else if(go&&go.dataset.bax==null)ht='Chạm vào quầy để '+go.textContent.trim().toLowerCase();
    else if(go)ht='Bấm ✕ hoặc đi tiếp để dạo hội chợ';
    if(ht)baEl.insertAdjacentHTML('beforeend','<p class="ba-tap">👆 '+ht+'</p>');
    /* 29/11: lời nguyện, lời cảm ơn: 6 giây chưa chọn (và chưa viết) thì tự chọn một lời */
    if(window.yenAuto6)window.yenAuto6(baEl,baEl.querySelector('.wr [data-bp]')?()=>{const L=[...baEl.querySelectorAll('.wr [data-bp]')];if(L.length)L[Math.floor(Math.random()*L.length)].click()}:null)};
  const baBreath=(n,cb,label)=>{let i=0;const step=()=>{if(i>=n){cb();return}i++;baShow('<b>'+label+'</b><div class="ba-orb in"></div><p class="bp ba-c">Hít vào… ('+i+'/'+n+')</p>');baT.push(setTimeout(()=>{const c=baEl.querySelector('.ba-c'),o=baEl.querySelector('.ba-orb');if(c)c.textContent='Thở ra… ('+i+'/'+n+')';if(o)o.className='ba-orb out'},4000));baT.push(setTimeout(step,8500))};step()};
  const CANDLES=[['#bfe3d6','Sen ngọc bích'],['#d9c7e6','Sen oải hương'],['#f3e6c4','Sen kem'],['#f2c9d2','Sen hồng phấn']];
  // PINES · Chín chiếc lá: chạm một lá trên kệ, đọc một câu hỏi về khía cạnh đó, thở một hơi, trả lời trong lòng hoặc viết vài chữ (lưu Nhật ký), nhận một việc nhỏ mang về đời thực.
  // Không chấm điểm, không bắt làm bài đánh giá; chạm lá nào tuỳ bạn, đủ 9 lá thì gợi ý hành trình đầy đủ ở pines.one.
  const pinesSeen=()=>{try{return JSON.parse(localStorage.getItem('xuyen-pines-la')||'[]')}catch(e){return []}};
  const leafI=c=>'<i style="display:block;width:38px;height:38px;margin:8px auto 4px;border-radius:0 100% 0 100%;transform:rotate(45deg);background:'+c+';box-shadow:0 0 18px '+c+'"></i>';
  /* 29/11 (người dùng dặn): viết đủ 3 chiếc lá thì nhận quà của PINES; 3 câu được gửi về trang cá nhân của nhà tài trợ PINES (chỉ kèm tên hiển thị, không email). Không tự chọn sau 6 giây, chờ người chơi viết xong */
  const PINESN=3,pinesWrote=()=>{try{return JSON.parse(localStorage.getItem('xuyen-pines-viet')||'[]')}catch(e){return []}};
  const pinesOpen=i=>{const L=PINES9[i],w=pinesWrote().length;baShow('<b>🍃 Lá '+(i+1)+' · '+L[0]+'</b>'+leafI(L[1])+'<p class="bp">'+L[2]+'</p><p class="bp">Thở một hơi chậm, rồi viết vài chữ thật lòng.</p><input maxlength="120" placeholder="Vài chữ của bạn">'+(w<PINESN?'<p class="bp" style="font-size:13px">🎁 Viết đủ '+PINESN+' chiếc lá để nhận quà của PINES'+(w?' (đã viết '+w+'/'+PINESN+')':'')+'.</p>':'')+'<p class="bp" style="font-size:12px;opacity:.75">Lời bạn viết sẽ được gửi tới PINES kèm tên hiển thị của bạn, không kèm email.</p><div class="rw"><button type="button" class="go" data-pl="'+i+'">Ghi vào Nhật ký</button><button type="button" data-pl="'+i+'" data-plq>Chỉ nghĩ thôi</button></div>')};
  const pinesDone=(i,t)=>{const L=PINES9[i],seen=pinesSeen();if(!seen.includes(i))seen.push(i);try{localStorage.setItem('xuyen-pines-la',JSON.stringify(seen))}catch(e){}
    if(t&&window.__xuyenJournal)window.__xuyenJournal('Chiếc lá '+L[0]+' ở gian PINES, Hội Chợ Giáng Sinh Xứ Yên. '+L[2]+' '+t,'🍃 PINES · '+L[0]);
    const all=seen.length>=9;baShow('<b>🍃 '+L[0]+'</b>'+leafI(L[1])+'<p class="bp"><b>Mang Yên về đời thực:</b> '+L[3]+'</p><p class="bp">Bạn đã chạm '+Math.min(9,seen.length)+'/9 chiếc lá'+(t?', lời của bạn đã vào Nhật ký':'')+'.</p>'+(all?'<p class="bp">Bạn đã đi qua đủ chín chiếc lá.'+(window.ANYEN_APP_3MAP?'':' Muốn đi sâu hơn, PINES có hành trình khám phá bản thân đầy đủ tại <a href="https://www.pines.one/" target="_blank" rel="noopener" style="color:#e8cf96">pines.one</a>.')+'</p>':'')+'<p class="bp ba-gift" style="font-size:13px"></p><div class="rw"><button type="button" class="go" data-plo>Chạm lá khác</button><button type="button" data-bax>Về hội chợ</button></div>');pinesSend(i,t)};
  const pinesSend=(i,t)=>{const put=h=>{const n=baEl.querySelector('.ba-gift');if(n)n.innerHTML=h},left=n=>'Viết thêm '+(PINESN-n)+' chiếc lá nữa để nhận quà của PINES.';
    const mark=()=>{const w=pinesWrote();if(!w.includes(i))w.push(i);try{localStorage.setItem('xuyen-pines-viet',JSON.stringify(w))}catch(e){}return w.length};
    if(!t){const n=pinesWrote().length;if(n<PINESN)put('<span style="opacity:.85">Lá này bạn giữ trong lòng. '+left(n)+'</span>');return}
    if(!window.anyenGifts||!window.anyenGifts.boothAnswer){put('<span style="opacity:.85">Lời của bạn đã vào Nhật ký.</span>');return}
    window.anyenGifts.boothAnswer('pines',i,PINES9[i][2],t).then(r=>{const st=r&&r.status;
      if(st==='saved'){mark();const n=+r.count||0;if(n>=PINESN){put('🍃 Đã gửi tới PINES.');baGift('pines')}else put('🍃 Đã gửi tới PINES. Bạn đã viết '+n+'/'+PINESN+' lá. '+left(n))}
      else if(st==='login')put('<span style="opacity:.85">Lời của bạn đã vào Nhật ký. Đăng nhập bằng email để gửi tới PINES và nhận quà.</span>');
      else if(st==='missing'){const n=mark();if(n>=PINESN)baGift('pines');else put(left(n))}/* máy chủ chưa chạy supabase_booth_answers.sql: đếm trên máy */
      else put('<span style="opacity:.85">Chưa gửi được tới PINES, bạn chạm lại chiếc lá này sau nhé. Lời của bạn vẫn ở Nhật ký.</span>')})};
  // Ốc đảo cảm xúc · Rút một lá thẻ: chạm xấp thẻ của phần bạn thấy cần hôm nay, đọc lời giới thiệu phần đó và lá thẻ mẫu, viết vài chữ nếu muốn, chạm lại để ghi vào Nhật ký.
  // Không chấm điểm, không bắt làm bài; chạm phần nào tuỳ bạn. Hoàn thành thì ghi nhận đã ghé gian (như Ann Candle, MsSlim) để nhà tài trợ có thể gửi quà cảm ơn.
  const ocSeen=()=>{try{return JSON.parse(localStorage.getItem('xuyen-ocdao')||'[]')}catch(e){return []}};
  const ocCardH=C=>'<div class="ba-ocard'+(C[8]===1?' lo':'')+'" style="--c:'+C[6]+';--f:'+C[7]+'"><i></i><b>'+C[3]+'</b><small>'+C[4]+'</small><span>'+C[5]+'</span><em>'+C[0]+'</em></div>';
  const ocOpen=i=>{const C=OCDAO5[i];baShow('<b>'+C[1]+' '+C[0]+'</b>'+ocCardH(C)+'<input maxlength="120" placeholder="Vài chữ của bạn (không bắt buộc)"><div class="rw"><button type="button" class="go" data-oc="'+i+'">Ghi vào Nhật ký</button></div>')};
  const ocDone=(i,t)=>{const C=OCDAO5[i],seen=ocSeen();if(!seen.includes(i))seen.push(i);try{localStorage.setItem('xuyen-ocdao',JSON.stringify(seen))}catch(e){}
    if(window.__xuyenJournal)window.__xuyenJournal('Lá thẻ '+C[3]+' ('+C[0]+') ở gian Ốc đảo cảm xúc, Hội Chợ Giáng Sinh Xứ Yên: '+C[5]+(t?' Lời của bạn: '+t:''),C[1]+' Ốc đảo cảm xúc · '+C[3]);
    
    baShow('<b>'+C[1]+' '+C[3]+' · đã vào Nhật ký</b><p class="bp"><b>'+C[0]+':</b> '+C[2]+'</p><p class="bp">Mang lá thẻ này về đời thực, bắt đầu ngay hôm nay. Bạn đã ghé '+Math.min(5,seen.length)+'/5 phần của Ốc đảo.</p><p class="bp ba-gift" style="font-size:13px"></p><div class="rw"><button type="button" class="go" data-oco>Rút phần khác</button><button type="button" data-bax>Về hội chợ</button></div>');baGift('ocdao')};
  /* 29/11 (người dùng dặn): tới trước cửa gian hàng nhà tài trợ thì đọc giới thiệu sản phẩm trước, rồi mới tham gia hoạt động. Nội dung chỉ lấy từ những gì gian hàng đang bày; nhà tài trợ gửi lời giới thiệu chính thức thì thay vào đây */
  const BINTRO={
    candle:{name:'Ann Candle',logo:'<img src="img/dong-hanh/nho/logo-ann-candle.webp" alt="Ann Candle">',rd:1,p:'<i>Một chút ánh nến, một chút hương thơm và một khoảng lặng dành cho chính mình.</i></p><p class="bp"><b>Bộ nến Thiền Định.</b> Lấy cảm hứng từ những khoảnh khắc tĩnh tại, bộ nến Thiền Định được tạo nên dành cho những ai yêu thích không gian nhẹ nhàng, ấm áp và muốn có một khoảng thời gian riêng để thư giãn sau những bộn bề thường nhật.</p><p class="bp"><b>Bộ nến Bình An.</b> Một món quà mang thông điệp yêu thương và bình an. Bộ nến Bình An được ANN CANDLE thiết kế với mong muốn gửi gắm lời chúc tốt đẹp đến người nhận: mong mỗi ngày đều có những phút giây nhẹ nhàng, an yên và đủ đầy yêu thương.</p><p class="bp" style="font-size:13px">Liên hệ: An Nguyễn · 0903 36 39 07 · Fanpage Ann Candle · TikTok @anncandle.studio',a:'<em>Thắp một ngọn nến bình an</em>Chọn một ngọn nến hoa sen, thắp lên, nhìn lửa qua ba hơi thở rồi gửi một lời nguyện. Khoảng một phút. Làm trọn hoạt động, bạn nhận một e-voucher của Ann Candle vào Túi An Yên (khi đăng nhập bằng email, còn voucher).',go:'Thắp nến'},/* 29/11: nội dung và logo Ann Candle gửi, giữ nguyên lời */
    pottery:{name:'Halan Cham Pottery',logo:'<img src="img/dong-hanh/nho/logo-halan-cham.svg" alt="Halan Cham">',p:'Gốm Chăm làng Bàu Trúc nặn bằng tay, không bàn xoay: người thợ đi lùi quanh khối đất rồi nung lộ thiên. Trên quầy là chum, bình khắc hoạ tiết sóng nước, bình thon đen khói, bát, đĩa và tượng dê nhỏ.',a:'<em>Nặn gốm ở Nhà Chạm</em>Sang xưởng gốm trong rừng thông, chạm vào đất và nặn một món gốm của riêng mình. Xong bấm Về hội chợ để quay lại đây.',go:'Sang Nhà Chạm'},
    rice:{name:'MsSlim',logo:'<img src="img/dong-hanh/nho/logo-msslim.svg" alt="MsSlim">',p:'MsSlim · cơm độ dưỡng. Gian hàng mời bạn một bát cơm gạo lứt tím còn ấm.',a:'<em>Một miếng cơm chánh niệm</em>Nâng bát, nhìn màu cơm, thở một hơi, nhai chậm 30 nhịp và nói một lời cảm ơn bữa ăn. Khoảng một phút.',go:'Nâng bát cơm'},
    ocdao:{name:'Ốc đảo cảm xúc',logo:'<span style="color:#4f6c86;font-size:17px">ỐC ĐẢO CẢM XÚC</span>',p:'“Nơi bạn tìm về và kết nối với chính mình.” Giữa nhịp sống hối hả, mỗi người đều xứng đáng có một ốc đảo riêng, nơi ta được thở, được lắng nghe cảm xúc và sống trọn vẹn từng khoảnh khắc. Bộ thẻ có 69 lá chia thành 5 chủ đề, như tấm bản đồ nhỏ dẫn bạn về ốc đảo ấy: mỗi ngày rút một lá, làm một việc nhỏ. Khi bạn rút một lá thẻ, nghĩa là bạn vừa trao cho chính mình cơ hội được yêu thương hơn.',a:'<em>Rút một lá thẻ</em>Hôm nay bạn cần gì? Chạm vào xấp thẻ của phần đó trên kệ, đọc lá thẻ và mang một việc nhỏ về đời thực.',go:'Rút thẻ'},
    pines:{name:'PINES',logo:'<img src="img/dong-hanh/nho/logo-pines-icon.svg" alt=""><img src="img/dong-hanh/nho/logo-pines-chu.svg" alt="PINES">',dk:1,p:'PINES · seeds of happiness, cùng chỉ số H.A.P.P.I.N.E.S.S. Chín chiếc lá trên kệ là chín khía cạnh của hạnh phúc.',a:'<em>Hành trình khám phá bản thân</em>Chạm chiếc lá bạn thấy gần mình nhất hôm nay, đọc một câu hỏi nhỏ, viết vài chữ và mang một việc nhỏ về đời thực. Viết đủ 3 chiếc lá, bạn nhận quà của PINES vào Túi An Yên (khi đăng nhập bằng email, còn quà). Lời bạn viết được gửi tới PINES kèm tên hiển thị, không kèm email.',more:'<a class="ba-more" href="https://www.pines.one" target="_blank" rel="noopener noreferrer">Tìm hiểu PINES ↗</a>',go:'Chạm lá'}};
  let baBusy=false;/* 05/12 (người dùng dặn): đang làm dở hoạt động ở gian hàng thì đứng yên, làm xong hoặc bấm ✕ mới đi chỗ khác được */
  function boothIntro(th){if(/^g0\d$/.test(th)){/* 08/12: gian mẫu: chạm vào thì mở trò chơi 2D đè lên cảnh (js/gian-tro-choi.js), đóng thì về hội chợ */baBusy=false;baClear();capEl.classList.remove('on');
      const f=()=>{boothView=null;window.removeEventListener('anyen-gian-close',f)};window.addEventListener('anyen-gian-close',f);if(window.anyenGianOpen)window.anyenGianOpen(th);else f();return}
    const I=BINTRO[th];if(!I){boothAct(th);return}baBusy=false;baClear();capEl.classList.remove('on');
    baShow('<div class="ba-logo'+(I.dk?' dk':'')+(I.rd?' rd':'')+'" role="img" aria-label="'+I.name+'">'+I.logo+'</div><b>Gian '+I.name+'</b><p class="bp">'+I.p+'</p><p class="bp ba-act">'+I.a+'</p>'+(I.more?'<p class="bp">'+I.more+'</p>':'')+'<div class="rw"><button type="button" class="go" data-bgo="'+th+'">'+I.go+'</button><button type="button" data-bax>Dạo hội chợ</button></div>')}
  function boothAct(th){baBusy=true;baClear();capEl.classList.remove('on');
    if(th==='candle'){baShow('<b>🕯 Ann Candle · Thắp một ngọn nến bình an</b><p class="bp">Chọn một ngọn nến hoa sen bạn thích.</p><div class="wr">'+CANDLES.map((c,i)=>'<button type="button" data-bc="'+i+'"><i class="ba-dot" style="background:'+c[0]+'"></i>'+c[1]+'</button>').join('')+'</div>');return}
    if(th==='ocdao'){if(ocPick==null){baShow('<b>🏝 Ốc đảo cảm xúc · Rút một lá thẻ</b><p class="bp">Năm xấp thẻ trên kệ là năm phần của Ốc đảo, từ trái sang phải: ✨ Khoảnh khắc an yên, 💧 Khoảng lặng cảm xúc, 🔥 Kích hoạt năng lượng, 🌱 Khơi nguồn phát triển, 🌸 Sống đời thư giãn.</p><p class="bp">Chạm vào xấp bạn thấy cần nhất hôm nay.</p>');return}ocOpen(ocPick);ocPick=null;return}
    if(th==='pines'){if(pinesLeaf==null){baShow('<b>🌿 PINES · Hành trình khám phá bản thân</b><p class="bp">Chín chiếc lá trên kệ là chín khía cạnh của hạnh phúc. Chạm vào chiếc lá bạn thấy gần mình nhất hôm nay.</p>');return}pinesOpen(pinesLeaf);pinesLeaf=null;return}
    if(th==='pottery'){baShow('<b>🏺 Halan Cham Pottery · Gốm từ những câu chuyện</b><p class="bp">Gốm Chăm làng Bàu Trúc nặn bằng tay, không bàn xoay, người thợ đi lùi quanh khối đất rồi nung lộ thiên.</p><p class="bp">Mời bạn sang Nhà Chạm trong rừng thông, chạm vào đất và nặn một món gốm của riêng mình.</p><div class="rw"><button type="button" class="go" data-bgom>Sang Nhà Chạm</button><button type="button" data-bax>Ở lại hội chợ</button></div>');return}
    baShow('<b>🍚 MsSlim · Một miếng cơm chánh niệm</b><p class="bp">Một bát cơm gạo lứt tím còn ấm. Mời bạn nâng bát lên bằng cả hai tay.</p><div class="rw"><button type="button" class="go" data-br="1">Nâng bát lên</button></div>')}
  const candleLit=(i)=>{const c=CANDLES[i];baShow('<b>🕯 '+c[1]+'</b><div class="ba-candle" style="--c:'+c[0]+'"><span></span></div><p class="bp">Ngọn nến đã sẵn sàng. Chạm để thắp.</p><div class="rw"><button type="button" class="go" data-blit="'+i+'">Thắp nến</button></div>')};
  const candleBreath=(i)=>{const c=CANDLES[i];baShow('<b>🕯 '+c[1]+'</b><div class="ba-candle on" style="--c:'+c[0]+'"><span></span></div><p class="bp">Nhìn ngọn lửa. Để hơi thở tự chậm lại.</p>');baT.push(setTimeout(()=>baBreath(3,()=>candleWish(i),'🕯 Nhìn ngọn lửa, thở cùng ngọn lửa'),3000))};
  const PRAY=['Mong mình bình an','Mong gia đình mạnh khoẻ','Mong người thương luôn vui','Mong mọi người bớt khổ'];
  const candleWish=(i)=>{baShow('<b>🕯 Một lời nguyện bình an</b><p class="bp">Cho mình, hoặc cho một người bạn thương.</p><div class="wr">'+PRAY.map(t=>'<button type="button" data-bp="'+baEsc(t)+'">'+t+'</button>').join('')+'</div><input maxlength="120" placeholder="Viết lời nguyện bằng lời của bạn"><div class="rw"><button type="button" class="go" data-bpok="'+i+'">Gửi lời nguyện</button></div>')};
  const riceLook=()=>{baShow('<b>🍚 Nhìn bát cơm</b><div class="ba-bowl"></div><p class="bp">Màu tím sẫm của gạo lứt, hạt cơm mềm, hơi ấm toả lên. Chỉ nhìn thôi, chưa vội ăn.</p>');baT.push(setTimeout(()=>baBreath(1,riceChew,'🍚 Thở một hơi trước khi ăn'),6000))};
  const riceChew=()=>{let n=0;baShow('<b>🍚 Một miếng cơm, nhai thật chậm</b><div class="ba-bowl"></div><p class="bp">Nhai theo nhịp số. Để vị ngọt của hạt gạo hiện ra từ từ.</p><div class="ba-n">0</div><div class="rw"><button type="button" data-bthanks>Xong rồi</button></div>');const iv=setInterval(()=>{n++;const e=baEl.querySelector('.ba-n');if(e)e.textContent=n;if(n>=30){clearInterval(iv);riceThanks()}},1000);baT.push(iv)};
  const THANKS=['Cảm ơn người nông dân đã trồng lúa','Cảm ơn người đã nấu bữa ăn này','Cảm ơn cơ thể mình','Cảm ơn bữa ăn hôm nay'];
  const riceThanks=()=>{baClear();baShow('<b>🍚 Một lời cảm ơn bữa ăn</b><div class="wr">'+THANKS.map(t=>'<button type="button" data-bp="'+baEsc(t)+'">'+t+'</button>').join('')+'</div><input maxlength="120" placeholder="Hoặc viết lời cảm ơn của bạn"><div class="rw"><button type="button" class="go" data-btok>Gửi lời cảm ơn</button></div>')};
  /* th: gian của nhà tài trợ (candle, rice). Người đăng nhập email được ghi nhận đã tham gia, để nhà tài trợ gửi quà cảm ơn vào Túi An Yên (js/qua-giang-sinh.js) */
  /* làm trọn hoạt động ở gian nhà tài trợ: máy chủ ghi nhận và tự trao một món còn trong kho của gian đó vào Túi An Yên, nếu email chưa giữ món quà nào (js/qua-giang-sinh.js, supabase_gifts.sql) */
  const baGift=th=>{const put=h=>{const n=baEl.querySelector('.ba-gift');if(n)n.innerHTML=h};
    if(!window.anyenGifts){return}
    window.anyenGifts.boothComplete(th).then(r=>{const st=r&&r.status;
      if(st==='awarded'){put('🎁 <b>'+baEsc(r.giver)+'</b> gửi bạn <b>'+baEsc((r.emoji||'')+' '+r.name)+'</b>. Bạn đã có phần quà từ nhà tài trợ trong Túi An Yên, theo dõi thông tin để nhận quà nhé.<br><button type="button" class="go" data-bgift style="margin-top:8px">Nhận quà</button>')}
      else if(st==='login')put('<span style="opacity:.85">Đăng nhập bằng email để nhận quà cảm ơn từ gian hàng vào Túi An Yên.</span>');
      else if(st==='has_gift')put('<span style="opacity:.85">🎁 Mùa này bạn đã nhận quà của gian này rồi. Cảm ơn bạn đã ghé lại.</span>');
      else if(st==='no_stock')put('<span style="opacity:.85">Quà của gian đang tạm hết. Cảm ơn bạn đã dành một chút thời gian ở đây.</span>');
      else if(st==='closed')put('<span style="opacity:.85">Cảm ơn bạn đã dành một chút thời gian ở gian.</span>');/* 29/11: báo nhẹ mọi trường hợp sau khi làm trọn hoạt động (MsSlim: gửi lời cảm ơn xong) */
      else if(st==='need_more')put('Viết thêm '+Math.max(1,3-(+r.count||0))+' chiếc lá nữa để nhận quà của PINES.');/* gian PINES: máy chủ đếm đủ 3 lá mới trao quà */
    },()=>{})};
  const baDone=(title,line,quote,th)=>{baBusy=false;if(window.__xuyenJournal)window.__xuyenJournal(quote,title);baShow('<b>'+title+'</b><p class="bp">'+line+'</p>'+(th?'<p class="bp ba-gift" style="font-size:13px"></p>':'')+'<div class="rw"><button type="button" class="go" data-bax>Về hội chợ</button></div>');if(th)baGift(th)};
  baEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.bgift!=null){if(window.anyenGifts)window.anyenGifts.showPending();return}
    if(d.bax!=null){baBusy=false;baClear();baEl.hidden=true;if(boothView)boothView.keep=0;boothView=null;return}
    if(d.pl!=null){const inp=baEl.querySelector('input'),t=d.plq!=null?'':(inp&&inp.value.trim()||'').slice(0,120);if(!t&&d.plq==null&&!baEl.querySelector('.ba-plw')){if(inp){inp.insertAdjacentHTML('afterend','<p class="bp ba-plw" style="font-size:13px;color:#f2dca8">Bạn viết vài chữ vào ô trên rồi chạm lại chiếc lá nhé. Chỉ muốn nghĩ trong lòng thì chạm chiếc lá thêm lần nữa.</p>');inp.focus()}return}pinesDone(+d.pl,t);return}/* ô trống: nhắc nhẹ một lần, không tự chọn */
    if(d.oc!=null){const inp=baEl.querySelector('input'),t=(inp&&inp.value.trim()||'').slice(0,120);ocDone(+d.oc,t);return}
    if(d.oco!=null){baEl.hidden=true;if(boothView)boothView.keep=1;caption('🏝 Chạm một xấp thẻ khác trên kệ',3500);return}
    if(d.plo!=null){baEl.hidden=true;if(boothView)boothView.keep=1;caption('🍃 Chạm một chiếc lá khác trên kệ',3500);return}
    if(d.bgo!=null&&d.bgo!=='pottery'){boothAct(d.bgo);return}
    if(d.bgom!=null||d.bgo==='pottery'){baClear();baEl.hidden=true;window.anyenFairReturn='pottery';close();setTimeout(()=>{if(typeof window.anyenGoTo==='function')window.anyenGoTo('nha-cham');else location.href='index.html?vao=nha-cham'},80);return}/* gian Halan Cham Pottery: rời Xứ Yên, vào Nhà Chạm (xưởng gốm) trong rừng thông để nặn gốm */
    if(d.bc!=null){candleLit(+d.bc);return}
    if(d.blit!=null){candleBreath(+d.blit);return}
    if(d.bp!=null){const inp=baEl.querySelector('input');if(inp)inp.value=d.bp;const ok=baEl.querySelector('[data-bpok],[data-btok]');if(ok)ok.click();return}
    if(d.bpok!=null){const t=(baEl.querySelector('input').value.trim()||PRAY[0]).slice(0,120);baDone('🕯 Thắp một ngọn nến bình an','Ngọn nến '+CANDLES[+d.bpok][1].toLowerCase()+' đã thắp cùng lời nguyện của bạn, và được ghi vào Nhật ký. Cảm ơn bạn đã ghé gian Ann Candle.','Thắp một ngọn nến bình an ('+CANDLES[+d.bpok][1]+') ở gian Ann Candle, Hội Chợ Giáng Sinh Xứ Yên. Lời nguyện: '+t,'candle');return}
    if(d.br!=null){riceLook();return}
    if(d.bthanks!=null){riceThanks();return}
    if(d.btok!=null){const t=(baEl.querySelector('input').value.trim()||THANKS[3]).slice(0,120);baDone('🍚 Một miếng cơm chánh niệm','Lời cảm ơn của bạn đã được ghi vào Nhật ký. Bữa ăn tới, thử nhai chậm thêm một chút nhé. Cảm ơn bạn đã ghé gian MsSlim.','Một miếng cơm chánh niệm ở gian MsSlim, Hội Chợ Giáng Sinh Xứ Yên: nhìn, thở, nhai chậm 30 nhịp. Lời cảm ơn: '+t,'rice');return}});
  const PROX=[],proxM=new THREE.MeshBasicMaterial({visible:false});

  for(const [id,x,z,r,h,y0] of [['tree',TREE.x,TREE.z,6.5,27,1],['wtree',SNOWMAN.x,SNOWMAN.z,4.8,.75,-.05],['snowman',SMB.x,SMB.z,1.8,1.6,0],['carousel',CAR.x,CAR.z,6.4,8,0],['fire',FIREC.x,FIREC.z,1.6,2.4,0],['bell',...tw(SBX,SBZ),2.2,7.5,.6],['sit',...tw(0,CZ0),6.6,13,0],['kota',KOTA.x,KOTA.z,KOTA.R+.6,6,0],['home',HOME.x,HOME.z,4.8,7,0],['gondola',LIFT[0][0],LIFT[0][1],4,6,0],['gondola_dn',LIFT[1][0],LIFT[1][1],3.4,7,0]]){const m=new THREE.Mesh(gCyl,proxM);m.scale.set(r,h,r);m.position.set(x,H(x,z)+y0+h/2,z);m.userData.st=id;sc.add(m);PROX.push(m)}
  for(const k of ['fire','bakery','workshop','main','aframe']){const v=VHA.find(q=>q.k===k),m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(v.w+.6,6,v.d+.6);m.position.set(v.x,H(v.x,v.z)+3,v.z);m.rotation.y=v.ry;m.userData.st='h_'+k;sc.add(m);PROX.push(m)}/* 02/12: chạm nhà Lò Sưởi, Tiệm Bánh: tới trước cửa, chạm lần nữa để vào */
  {const [x,z]=LP(-2.75,1.7),m=new THREE.Mesh(gCyl,proxM);m.scale.set(1.3*SMMS,4.7*SMMS,1.3*SMMS);m.position.set(x,H(x,z)+4.7*SMMS/2,z);m.userData.st='snowman';m.userData.smm=1;sc.add(m);PROX.push(m)}/* 29/11 (người dùng dặn): chạm người tuyết mẫu là đi tới khu đắp, chạm lần nữa bắt đầu đắp */
  {const X=SNOWMAN.x,Z=SNOWMAN.z,m=new THREE.Mesh(gCone,proxM);m.scale.set(3.5,WT.h+.2,3.5);m.position.set(X,H(X,Z)+.7+(WT.h+.2)/2,Z);m.userData.st='wtree_body';sc.add(m);PROX.push(m)}/* 29/11 (người dùng dặn): Cây thông ước nguyện chỉ đi tới khi chạm vào đế (bệ trắng bậc thang, vùng chạm ở trên); chạm thân, dây xoắn, thẻ giấy thì đứng yên, nhắc nhẹ chạm vào đế */
  {const GA=RGA,R0=RINK.rx+1,x=RINK.x+Math.cos(GA)*R0,z=RINK.z+Math.sin(GA)*R0,m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(4.4,3.9,1.2);m.position.set(x,H(x,z)+1.95,z);m.rotation.y=Math.atan2(Math.cos(GA),Math.sin(GA));m.userData.st='skate';sc.add(m);PROX.push(m)}/* 29/11: chạm cổng gỗ sân trượt băng: tới trước cổng, chạm lần nữa thì xỏ giày rồi vào sân */
  {const y=H(WHEEL.x,WHEEL.z),hb=WY+WR+1.6,b=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM),m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);b.scale.set(WR*2+1.6,hb,3.8);b.position.set(WHEEL.x,y+hb/2,WHEEL.z);b.userData.st='wheel_body';m.scale.set(4,1.7,3.6);m.position.set(WHEEL.x,y+.7,WHEEL.z+4.2);m.userData.st='wheel';sc.add(b,m);PROX.push(b,m)}/* 29/11 (người dùng dặn): đu quay chỉ đi tới khi chạm vào bục gỗ lên cabin (cả bậc đá); chạm khung, chân, cabin thì đứng yên, nhắc nhẹ chạm vào bục */
  IGLOOS.forEach(([x,z],k)=>{const m=new THREE.Mesh(gCyl,proxM);m.scale.set(DR+2.2,6.5,DR+2.2);m.position.set(x,H(x,z)-.5+3.25,z);m.userData.st='aurora';m.userData.ig=k;sc.add(m);PROX.push(m)});/* 28/11: vùng chạm phủ cả vòm kính, sàn gỗ và bậc thềm của cả ba lều */
  {const a=Math.atan2(FIRE2.x-RH.x,FIRE2.z-RH.z),x=RH.x+Math.sin(a)*8.3,z=RH.z+Math.cos(a)*8.3,m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(2.6,3.2,1.4);m.position.set(x,H(x,z)+1.6,z);m.rotation.y=a;m.userData.st='circus';sc.add(m);PROX.push(m)}/* chạm cửa Rạp Xiếc để vào */
  {const a=WARM_BENCH.a,x=WARM_BENCH.x,z=WARM_BENCH.z,m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(2.6,1.6,1.8);m.position.set(x,H(x,z)+.6,z);m.rotation.y=a;m.userData.st='cocoa';sc.add(m);PROX.push(m)}/* 29/11 (người dùng dặn): chạm ghế đá trước Nhà Ấm để ngồi uống ly ấm (vùng chạm rộng hơn ghế một chút cho dễ bấm trên điện thoại) */
  {const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(1.8,1.6,1.5);m.position.set(MOSSBIN.x,H(MOSSBIN.x,MOSSBIN.z)+.6,MOSSBIN.z);m.userData.st='deer';sc.add(m);PROX.push(m)}/* thùng rêu */
  const DEERHIT=DEERS.map((d,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(1.4,d.lie?1.3:2.2,2.4);m.position.set(d.x,H(d.x,d.z)+(d.lie?.6:1.1),d.z);m.rotation.y=d.ry;m.userData.deer=i;sc.add(m);return m});
  ISEATS.forEach((q,i)=>{const [x,y,z,sx,sy,sz,ry]=q.hit,m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.y=ry;m.userData.st='isle';m.userData.seat=i;sc.add(m);PROX.push(m)});
  {const B=BRG,n=Math.ceil(B.len/1.5),L=B.len/n,bx=(q,sl,y0,y1,w,o,pit)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(sl,y1-y0,w);m.position.set(B.ax+B.dx*q+Math.sin(B.ry)*(o||0),(y0+y1)/2,B.az+B.dz*q+Math.cos(B.ry)*(o||0));m.rotation.set(0,B.ry,pit||0);m.userData.st='bridge';sc.add(m);PROX.push(m)};for(let i=0;i<n;i++){const q=(i+.5)*L,y=B.yAt(q),pit=Math.atan2(B.yAt(Math.min(B.len,q+L/2))-B.yAt(Math.max(0,q-L/2)),L);bx(q,L+.08,y-.6,y+.15,2.9,0,pit);for(const sd of [-1.3,1.3]){bx(q,L+.08,y+.83,y+1.07,.3,sd,pit);bx(q,L+.08,y+.4,y+.6,.26,sd,pit)}}/* mặt ván và hai lan can riêng: chạm xa dọc cầu không bị đoạn gần chặn */for(const q of [0,B.len,Math.max(1,B.sc-4.2),Math.min(B.len-1,B.sc+4.2)])if(B.yAt(q)-.5-ICE_Y>.3)bx(q,1.5,ICE_Y,B.yAt(q)-.5,2.8)}/* 29/11 (người dùng dặn): chạm chỗ nào trên cầu (ván, lan can, mố) cũng đi tới đúng chỗ đó; vùng chạm từng đoạn bám theo vòm cầu */
  {const m=new THREE.Mesh(new THREE.CylinderGeometry(IPL.R[2],IPL.R[2],1,24),proxM),y=H(ISLE.x,ISLE.z);m.scale.y=IPL.T[1]+.3;m.position.set(IPL.x,y+(IPL.T[1]-.3)/2+.02,IPL.z);m.userData.st='isteps';sc.add(m);PROX.push(m)}/* vùng chạm hai vòng bậc đá quanh bệ */
  let pinesLeaf=null;const BOOTHPROX={};const LEAFHIT=PINESLV.map((p,i)=>{const b=BOOTHS.find(o=>o.th==='pines'),m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(.3*b.s,.42*b.s,.5*b.s);m.position.set(...p);m.rotation.y=b.ry;m.userData.leaf=i;sc.add(m);return m});/* vùng chạm từng chiếc lá PINES */
  let ocPick=null;OCLV.forEach((p,i)=>{const b=BOOTHS.find(o=>o.th==='ocdao'),m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(.56*b.s,.74*b.s,.5*b.s);m.position.set(...p);m.rotation.y=b.ry;m.userData.oc=i;sc.add(m);LEAFHIT.push(m)});/* vùng chạm từng xấp thẻ Ốc đảo */
  for(const b of BOOTHS)if(b.th){const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(4*b.s,3.6*b.s,3.2*b.s);m.position.set(b.x,H(b.x,b.z)+1.8*b.s,b.z);m.rotation.y=b.ry;m.userData.st='booth_'+b.th;sc.add(m);PROX.push(m);BOOTHPROX[b.th]=m}/* chạm gian hàng nhà tài trợ: tới trước quầy, chạm lần nữa thì bắt đầu */
  {const [x0,z0,a]=skiAt(1.2),m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),proxM);m.scale.set(SKIW*2+.4,3.9,1.6);m.position.set(x0,H(x0,z0)+1.95,z0);m.rotation.y=a;m.userData.st='ski';sc.add(m);PROX.push(m)}/* 29/11 (người dùng dặn): chạm cổng xuất phát đỏ trắng trên đỉnh: tới trước cổng, chạm lần nữa thì trượt */
  const ONE_TAP=['gift','husky','sled','bridge','isle','isteps'],ARRIVE_R=3.2,tapObj=id=>id==='gift'||id==='husky'||PROX.some(m=>m.userData.st===id);/* 29/11 (người dùng dặn): nhà, gian hàng, công trình: chạm trúng mới đi tới trước, chạm lần nữa mới bắt đầu; có vật để chạm thì không hiện nút bắt đầu ở dưới */
  function boothTap(pt,leaf){const b=boothView,th=b.th;
    if(th==='ocdao'){const oc=ocPick;ocPick=null;if(oc!=null){const g=baEl.querySelector('[data-oc].go');if(!baEl.hidden&&g&&+g.dataset.oc===oc){g.click();return}baClear();b.keep=0;ocOpen(oc);return}
      if(!baEl.hidden&&baEl.querySelector('[data-bgo]')){boothAct('ocdao');return}caption('🏝 Chạm vào một xấp thẻ trên kệ',3000);return}
    if(th==='pines'){if(leaf!=null){const g=baEl.querySelector('[data-pl].go');if(!baEl.hidden&&g&&+g.dataset.pl===leaf){g.click();return}baClear();b.keep=0;pinesOpen(leaf);return}
      if(!baEl.hidden&&baEl.querySelector('[data-bgo]')){boothAct('pines');return}caption('🍃 Chạm vào một chiếc lá trên kệ',3000);return}
    if(baEl.hidden){boothIntro(th);return}
    if(baEl.querySelector('[data-bc]')){let i=0;if(pt){const dx=pt.x-b.x,dz=pt.z-b.z,lat=dx*Math.cos(b.ry)-dz*Math.sin(b.ry);i=Math.max(0,Math.min(CANDLES.length-1,Math.floor((lat/(3.4*b.s)+.5)*CANDLES.length)))}candleLit(i);return}
    const go=baEl.querySelector('.go')||baEl.querySelector('[data-bthanks]');if(go&&go.dataset.bax==null){go.click();return}
    caption('Bấm ✕ hoặc đi tiếp để dạo hội chợ',2500)}
  const bridgeQ=pt=>Math.max(.4,Math.min(BRG.len-.4,(pt.x-BRG.ax)*BRG.dx+(pt.z-BRG.az)*BRG.dz));
  const bridgeSet=pt=>{const B=BRG,st=STATIONS.find(o=>o.id==='bridge'),e0=[B.ax-B.dx*.9,B.az-B.dz*.9],e1=[B.ax+B.dx*(B.len+1.2),B.az+B.dz*(B.len+1.2)],near0=Math.hypot(e0[0]-P.x,e0[1]-P.z)<Math.hypot(e1[0]-P.x,e1[1]-P.z);B.dir=near0?1:-1;B.qT=pt?bridgeQ(pt):near0?B.len+1.2:-.9;[st.x,st.z]=near0?e0:e1};/* 29/11 (người dùng dặn): bấm chỗ nào trên cầu thì tới đầu cầu gần mình rồi đi trên mặt cầu tới đúng chỗ đó */
  const ISTEP={};const istepSet=pt=>{const a=Math.atan2(pt.z-IPL.z,pt.x-IPL.x),r=(IPL.R[0]+IPL.R[1])/2,st=STATIONS.find(o=>o.id==='isteps');ISTEP.a=a;ISTEP.x=IPL.x+Math.cos(a)*r;ISTEP.z=IPL.z+Math.sin(a)*r;st.x=IPL.x+Math.cos(a)*(IPL.R[2]-.3);st.z=IPL.z+Math.sin(a)*(IPL.R[2]-.3)};/* chạm bậc đá: tới bậc dưới ngay chỗ chạm rồi ngồi lên bậc trên, quay mặt ra hồ */
  const isleSet=i=>{isleSel=i;const q=ISEATS[i],st=STATIONS.find(o=>o.id==='isle');st.x=q.ax;st.z=q.az};
  function act(){const s=near;if(!s)return;P.dest=null;if(CUNG.gate(s))return;/* sân băng, khu trượt tuyết: xin chỗ, đủ người thì chờ ở cổng */
    if(s.id==='bridge'){const B=BRG;P.mode='bridge';P.dest=null;P.pend=null;P.bq=B.dir>0?-.9:B.len+1.2;P.bqT=B.qT;P.a=Math.atan2(B.dx*B.dir,B.dz*B.dir);P.camAim=null;actBtn.hidden=true;stopBtn.hidden=true;near=null;caption('🌉 Lên cầu · chạm chỗ khác trên cầu để đi tới đó, chạm bờ hay đảo để rời cầu',4000);return}/* 29/11: giữ hướng camera, không xoay ra sau lưng */
    if(s.id==='isteps'){const a=ISTEP.a,y=iplY(ISTEP.x,ISTEP.z),bx=IPL.x+Math.cos(a)*(IPL.R[2]-.3),bz=IPL.z+Math.sin(a)*(IPL.R[2]-.3),ya=Math.atan2(Math.cos(a),Math.sin(a));P.x=bx;P.z=bz;auroraStart({pos:[ISTEP.x+Math.cos(a)*.15,y+1.05,ISTEP.z+Math.sin(a)*.15],yaw:ya,lift:.4,back:[bx,bz,ya],msg:'🪨 Ngồi trên bậc đá giữa hồ ngắm cảnh'});return}
    if(s.id==='isle'){const q=ISEATS[isleSel];P.x=q.ax;P.z=q.az;auroraStart({pos:[q.x,q.y+1.05,q.z],yaw:q.a,back:[q.ax,q.az,q.a],msg:'✨ Ngồi giữa hồ ngắm cực quang · hít vào khi trời sáng lên, thở ra khi trời dịu xuống'});return}
    if(s.id==='aurora'){roomEnter(GI);actBtn.hidden=true;stopBtn.hidden=false;stopBtn.textContent='🚪 Ra cửa';return}
    else if(s.id==='gift'){if(SR.ret){caption('🎅 Xe tuần lộc đang bay về trại, đợi xe đỗ rồi lên nhé.',3500);return}santaStart()}
    else if(s.id==='husky'){if(HK.run){caption('🐕 Đàn husky đang chạy về trại, đợi chúng về rồi lên xe nhé.',3500);return}P.mode='husky';P.ride=0;HK.d=0;HK.run=true;setSit(true);caption('🐕 Đàn husky kéo bạn một vòng qua rừng thông rồi về trại. Cứ ngồi yên, thở chậm, ngắm rừng. Muốn xuống ở đâu thì bấm Xuống xe.',7000)}
    else if(s.id==='sled'){const o=sleds.filter(q=>q.st==='park'&&!q.rider).sort((a,b)=>Math.hypot(a.g.position.x-P.x,a.g.position.z-P.z)-Math.hypot(b.g.position.x-P.x,b.g.position.z-P.z))[0];if(!o){caption('🛷 Xe đang về bến, đợi một chút nhé.',4000);return}sledBoard(o,true);return}
    else if(s.id==='sit'){roomEnter(TI);TI.sit=0;setSit(true);TI.onSeat(0);caption(TI.sitMsg,9000)}/* 29/11: vào Chánh điện, ngồi ngay lên bồ đoàn trước Phật */
    else if(s.id==='fire'){setSit(true);P.mode='sit';P.sitAt={x:FIREC.x,z:FIREC.z+2.1,y:H(FIREC.x,FIREC.z+2.1)+.5,a:Math.PI,fire:1};P.yaw=.75;first=true;caption('🔥 Hơ tay bên lửa. Nếu muốn, viết ra một điều bạn muốn buông và thả vào lửa.',7000);setTimeout(()=>{if(P.mode==='sit'&&P.sitAt&&P.sitAt.fire)letOpen()/* 05/12: nhận bếp lửa bằng cờ, không theo toạ độ */},1200)}
    else if(s.id==='circus'){roomEnter(CI)}
    else if(s.id==='stage'){const c=Math.cos(STG.ry),sn=Math.sin(STG.ry),bx=STG.x+sn*8,bz=STG.z+c*8;setSit(true);P.mode='sit';P.sitAt={x:bx,z:bz,y:H(bx,bz)+.5,a:STG.ry+Math.PI,stage:1};P.yaw=STG.ry;first=true;stageShow(true);caption('🎵 Ngồi xuống ghế băng. Sân khấu hát nhẹ nhàng, hết một câu lại lặp lại. Chạm một bảng tên bài trước sân khấu để đổi bài, hoặc cứ ngồi nghe bài đang hát. Thả lỏng vai, gõ nhẹ ngón tay theo nhịp. Muốn đi thì bấm Đứng dậy.',8000)}/* 29/11 (người dùng dặn): ngồi ghế sân khấu thì nghe biểu diễn */
    else if(s.id==='cocoa'){setSit(true);P.mode='sit';P.sitAt={x:WARM_BENCH.x,z:WARM_BENCH.z,y:H(WARM_BENCH.x,WARM_BENCH.z)+.5,a:s.a,cup:1};P.yaw=s.a+Math.PI;first=true;cup.visible=true;caption('☕ Ngồi trên ghế đá trước Nhà Ấm, hai tay ôm ly cacao nóng. Hít mùi thơm, thở ra làn hơi ấm, nhìn xuống cả Xứ Yên. Uống từng ngụm nhỏ.',8000)}/* 28/11 tối: Nhà Ấm tròn thành Rạp Xiếc; ly cacao ấm giữ lại, cầm khi ngồi xem trên khán đài */
    else if(s.id==='stars'){const y=H(s.x,s.z);auroraStart({pos:[s.x,y+.7,s.z],yaw:Math.PI,back:[s.x,s.z,Math.PI],msg:'🌌 Nằm ngửa trên tuyết ngắm trời sao và cực quang. Đếm mười hơi thở chậm'});camLift=1.6;return}/* như các chỗ ngắm khác: kéo xoay nhìn cả bầu trời */
    else if(s.id==='bell'){bell();caption('🪷 Chắp tay trước tượng Phật giữa rừng thông tuyết. Một tiếng chuông nhỏ, rồi lắng nghe sự tĩnh lặng.',7000);return}
    else if(s.id==='deer'){feedTake();return}
    else if(s.id==='carousel'){P.mode='carousel';P.ride=0;setSit(true);first=true;CARV.zoom=camZoom;CARV.lift=camLift;CARV.yaw=P.yaw;camZoom=camZoomS=1;camLift=1;{const h0=horses[1],w=h0.userData.q-carousel.rotation.y;P.yaw=Math.atan2(Math.cos(w),Math.sin(w))-.7}/* camera đứng phía mình đang ngồi, lệch nhẹ để thấy mình đi tới */carShow(true);caption('🎠 Ngồi lên lưng ngựa gỗ. Vòng quay thật chậm, nhạc hộp nhẹ nhàng. Thả lỏng vai, nhìn đèn lướt qua. Vuốt để đổi góc nhìn, chụm hai ngón để phóng to.',6000)}
    else if(s.id==='kota'){kotaEnter()}
    else if(s.id==='home'){roomEnter(HI)}else if(XHR[s.id]){roomEnter(XHR[s.id])}
    else if(s.id==='snowman'){const m=snowmanBuild();P.mode='build';P.x=m.me[0];P.z=m.me[1];P.a=Math.atan2(m.sp.x-P.x,m.sp.z-P.z);P.yaw=m.yaw;P.camAim=null;near=null}/* camera lướt êm sang góc đắp, không giật */
    else if(s.id.startsWith('booth_')){const b=BOOTHS.find(o=>'booth_'+o.th===s.id);P.dest=null;P.a=Math.atan2(b.x-P.x,b.z-P.z);P.yaw=P.a+Math.PI;P.camAim=null;actBtn.hidden=true;b.keep=0;boothView=b;if(b.th==='pines'&&pinesLeaf!=null||b.th==='ocdao'&&ocPick!=null)boothAct(b.th);else boothIntro(b.th);return}
    else if(s.id==='tree'){P.dest=null;P.x=TREE_SPOT[0];P.z=TREE_SPOT[1];P.a=Math.atan2(TREE.x-P.x,TREE.z-P.z);P.yaw=P.a+Math.PI;P.camAim=null;treeView='greet';actBtn.hidden=true;wishOpen('greet');wishEl.classList.add('tv');return}
    else if(s.id==='wtree'){P.dest=null;P.x=WT_SPOT[0];P.z=WT_SPOT[1];P.a=Math.atan2(SNOWMAN.x-P.x,SNOWMAN.z-P.z);P.yaw=P.a+Math.PI;P.camAim=null;treeView='wish';actBtn.hidden=true;wishOpen('wish');wishEl.classList.add('tv');return}/* Cây thông ước nguyện: đứng trước cây phía cổng chào, camera lùi về sau cổng nhìn trọn cây *//* treo điều ước: đứng ở góc trước cây, camera lùi xa nhìn trọn cây từ gốc tới ngôi sao */
    else if(s.id==='skate'){P.mode='skate';SK.vx=SK.vz=0;SK.gate=Math.atan2(s.z-RINK.z,s.x-RINK.x);P.x=s.x;P.z=s.z;P.a=Math.atan2(RINK.x-P.x,RINK.z-P.z);me.rotation.y=P.a;me.add(SKB);SK.lace=performance.now()+2800;laceEl.hidden=false;laceEl.style.animation='none';void laceEl.offsetWidth;laceEl.style.animation='';for(const e of laceEl.querySelectorAll('.ln')){e.style.animation='none';void e.getBoundingClientRect();e.style.animation=''}}/* 29/11: đứng trước cổng xỏ giày trượt chừng 3 giây rồi mới bước vào sân */
    else if(s.id==='gondola'||s.id==='gondola_dn'){const up=s.id==='gondola';if(up)tripStart();const uk=k=>((GOND.off+k/3)%2+2)%2,dk=k=>{const u=uk(k);return up?Math.min(u,2-u):Math.abs(u-1)},i=[0,1,2,3,4,5].sort((p2,q2)=>dk(p2)-dk(q2))[0];GOND.ride={i,up,t:0,T:56,o0:GOND.off};P.mode='gondola';P.ride=0;setSit(true,1);WV.fov=cam.fov;WV.zoom=camZoom;WV.lift=camLift;P.yaw=(up?GOND.ry+Math.PI:GOND.ry)+.45;camLift=1.1;camZoom=1.6;camZoomS=1.6;farView=true;farBtn.textContent='🪟 Nhìn từ trong cabin';if(window.YenInfo)YenInfo.hint(null);farBtn.hidden=false;first=true;me.visible=true;caption(up?'🚡 Cabin kính lên núi thật chậm. Kéo ngang để nhìn quanh.':'🚡 Cabin kính xuống núi thong thả.',5000)}
    else if(s.id==='ski'){tripStart();P.mode='skirun';SKR.s=0;SKR.v=0;me.add(SKR.g);SKR.g.visible=true;P.dest=null;first=true;caption('⛷ Hai ván trượt dưới chân. Thả lỏng đầu gối, để dốc tuyết đưa mình xuống thật êm. Thở ra mỗi khúc cua.',8000)}
    else if(s.id==='wheel'){P.mode='wheel';P.ride=0;setSit(true,1);WV.fov=cam.fov;WV.zoom=camZoom;WV.lift=camLift;P.yaw=-.2;camLift=1.1;camZoom=1.6;camZoomS=1.6;/* 29/11: hai góc nhìn như cáp treo, mặc định ngắm cabin từ xa, bấm nút để vào ngồi trong cabin nhìn ra làng */farView=true;farBtn.textContent='🪟 Nhìn từ trong cabin';farBtn.hidden=false;first=true;me.visible=true;caption('🎡 Vòng quay lên rất chậm. Kéo ngang để ngắm quanh, chụm hai ngón hoặc lăn chuột để lại gần. Mở 🎥 Góc nhìn, chọn “Nhìn từ trong cabin” để ngồi ngắm làng.',8000)}
    actBtn.hidden=true;stopBtn.hidden=false;stopBtn.textContent=P.mode==='kota'?'🚪 Ra cửa':P.mode==='stars'?'↩ Ngồi dậy':P.mode==='skate'?'⛸ Rời sân băng':P.mode==='build'?'↩ Dừng đắp':P.mode==='gondola'?'⏩ Tới ga luôn':P.mode==='skirun'?'⏩ Tới chân núi':['husky','sled','carousel','wheel','santa'].includes(P.mode)?'⏹ Xuống xe':'↩ Đứng dậy'}
  function sledBoard(o,fromAct){for(const q of sleds)if(q!==o&&q.rider==='npc'){q.home=true;const d=SDOCK[q.k];if(q.st!=='leave'&&Math.hypot(q.g.position.x-d.p[0],q.g.position.z-d.p[1])<16){q.st='leave';q.exit={dock:true};q.to=d.p;q.v=Math.min(q.v,2)}}/* vừa rời bến thì quay đầu về luôn *//* 29/11 (người dùng dặn): người chơi lên xe thì xe mẫu đang tự chạy chạy thẳng về bến, đỗ lại và không chạy nữa cho tới khi người chơi xuống xe */mySled=o;sledPick=null;sledStart(o,'me');P.mode='sled';P.ride=0;P.dest=null;setSit(true);near=null;actBtn.hidden=true;stopBtn.hidden=false;stopBtn.textContent='⏹ Xuống xe';caption('🛷 Xe chạy vòng sát bờ hồ. Muốn lên bờ thì bấm vào bờ chỗ bạn thích.',6000)}
  const HK={d:0,run:false,len:(()=>{let t=0;for(let i=0;i+1<HL.length;i++)t+=Math.hypot(HL[i+1][0]-HL[i][0],HL[i+1][1]-HL[i][1]);return t})()};
  function stand(fin){if(P.mode==='bridge')return;/* đang trên cầu: không rớt xuống băng */if(FEED.on&&P.mode==='walk'){feedEnd('🦌 Bạn dừng cho ăn. Tuần lộc nhìn theo, khẽ lắc sừng.');return}if(P.mode==='santa'&&SR.on&&!fin){santaEnd(true);setSit(false);P.mode='walk';me.visible=true;const hq=STATIONS.find(o=>o.id==='home');P.x=hq.x;P.z=hq.z;P.dest=null;P.a=Math.atan2(HOME.x-P.x,HOME.z-P.z);P.yaw=P.a+Math.PI;me.rotation.set(0,P.a,0);P.camAim=null;near=null;if(camZoom<1.3)setZoom(1.3);first=true;stopBtn.hidden=true;actBtn.hidden=true;caption('🏡 Bạn đã xuống xe, đang đứng trước cửa Nhà Mái Cỏ. Chạm vào nhà lần nữa để vào. Xe tuần lộc đã về chuồng.',6000);return}/* bấm xuống xe: thoát hoạt động ngay, đứng ở tư gia */if(P.mode==='sled'&&mySled){const o=mySled;if(o.st==='park'||o.st==='merge'&&o.to===SDOCK[o.k].m&&Math.hypot(o.g.position.x-SDOCK[o.k].p[0],o.g.position.z-SDOCK[o.k].p[1])<1.5){o.st='park';o.rider=null;mySled=null}else{const [x,z]=sAt(o.s+12);sledLand(...lakeShore(sAt(o.s+12)[3],3));return}}const m=P.mode;if(m==='build'){wishEl.hidden=true;buildEnd()}/* rời bãi đắp: cất đồ còn bày trên tuyết */if(m==='aurora'&&AUR.on){auroraEnd();return}if(m==='skirun'){const [ex,ez,ea]=skiAt(SKIL);SKR.g.visible=false;me.remove(SKR.g);P.mode='walk';P.x=ex+Math.sin(ea)*3.6;P.z=ez+Math.cos(ea)*3.6;P.a=ea;P.yaw=ea+Math.PI;me.rotation.set(0,ea,0);P.dest=null;first=true;stopBtn.hidden=true;actBtn.hidden=true;near=null;caption('⛷ Bạn đã xuống tới chân núi. Ga cáp treo ở ngay bên trái nếu muốn lên lại. Mang Yên về đời thực: hôm nay, mỗi khi vội, thử thả lỏng đầu gối và thở ra một hơi dài.',8000);return}if(m==='gondola'){const r=GOND.ride;GOND.ride=null;if(r)GOND.off=r.o0+1;GOND.place();const [ax,az]=LIFT[0],dn=STATIONS.find(o=>o.id==='gondola_dn'),upq=STATIONS.find(o=>o.id==='gondola');cam.fov=WV.fov;cam.updateProjectionMatrix();camZoom=WV.zoom;camZoomS=camZoom;camLift=WV.lift;setSit(false);P.mode='walk';me.visible=true;me.rotation.set(0,0,0);stopBtn.hidden=true;actBtn.hidden=true;near=null;P.dest=null;first=true;
      if(!r||r.up){/* 29/11: bước ra trên đỉnh: quay về phía cổng xuất phát (Nhà Ấm bên trái, cabin bên phải), camera sau lưng */const [gx,gz]=SKIRUN[0],ga=Math.atan2(gx-dn.x,gz-dn.z);P.x=dn.x+Math.sin(ga)*TOPSTEP;P.z=dn.z+Math.cos(ga)*TOPSTEP;P.a=Math.atan2(gx-P.x,gz-P.z)+TOPTURN;P.yaw=P.a+Math.PI;me.rotation.y=P.a;caption('🏔 Lên tới đỉnh. Cổng trượt tuyết ở phía trước.',5000)}else{P.x=upq.x;P.z=upq.z;P.a=Math.atan2(upq.x-ax,upq.z-az);P.yaw=P.a+Math.PI;caption('🚡 Bạn bước ra ở ga chân núi. Mang Yên về đời thực: hôm nay thử đi chậm lại một quãng ngắn, nhìn xa một chút.',7000)}return}if(m==='wheel'){wheelMark.visible=false;cam.fov=WV.fov;cam.updateProjectionMatrix();camZoom=WV.zoom;camZoomS=camZoom;camLift=WV.lift;me.visible=true;first=true;P.yaw=Math.PI/2}if(m==='carousel'){carShow(false);setZoom(CARV.zoom);camZoomS=camZoom;setCamLift(CARV.lift);P.yaw=CARV.yaw;first=true}/* xuống xe: camera về như lúc đi bộ trước khi lên */if(m==='kota'){P.mode='walk';kotaExit();actBtn.hidden=true;stopBtn.hidden=true;near=null;return}/* dừng giữa chừng: giữ đúng phần mình đã đắp */if(m==='skate'||m==='stars'){me.rotation.x=me.rotation.z=0}if(m==='skate'){SK.lace=0;laceEl.hidden=true;SKB.visible=false}if(m==='sit'&&P.sitAt&&P.sitAt.stage)stageShow(false);/* rời ghế sân khấu: tắt đoạn biểu diễn */cup.visible=false;/* 29/11: bỏ lệnh tắt lư hương còn sót (lư hương đã gỡ khi vẽ lại chùa), trước đây làm lỗi khi xuống xe, rời hoạt động */wishEl.hidden=true;P.mode='walk';breathEl.hidden=true;U.boost.value=1;me.visible=true;labels.forEach(l=>l.visible=true);me.rotation.set(0,me.rotation.y,0);stopBtn.hidden=true;
    setSit(false);const st=id=>{const q=STATIONS.find(s=>s.id===id);return [q.x,q.z]},back={stars:st('stars'),skate:st('skate'),build:null/* đắp xong: đứng yên tại chỗ, giữ nguyên hướng camera */,santa:st('gift'),aurora:st('aurora'),husky:fin?st('husky'):null,sled:st('sled'),carousel:st('carousel'),wheel:st('wheel'),sit:P.sitAt&&P.sitAt.stage?st('stage'):P.sitAt&&P.sitAt.cup?st('cocoa'):P.sitAt&&P.sitAt.z<-50?st('sit'):st('fire')}[m];if(back){P.x=back[0];P.z=back[1]}if(m==='husky'&&!fin){P.x+=Math.cos(huskyG.rotation.y)*3;P.z-=Math.sin(huskyG.rotation.y)*3;caption('🐕 Bạn xuống xe ngay tại đây. Đàn husky tự chạy về trại.',4000)}/* xuống xe husky: ở lại đúng chỗ, đứng cạnh xe */P.sitAt=null;
    if(m==='aurora')caption('Mang Yên về đời thực: tối nay, trước khi ngủ, thử ngước nhìn bầu trời một phút.',7000)}
  // 29/11 (người dùng dặn): trượt tuyết là một hành trình liền mạch: vào cổng ga dưới chân núi → lên cabin → cáp treo lên đỉnh → (ghé Nhà Ấm nếu muốn) → trượt xuống.
  // Suốt hành trình luôn có nút Rời khu trượt tuyết: bấm lúc nào cũng được, dừng việc đang làm và đứng lại trước ga dưới chân núi.
  // Hành trình tự kết thúc khi xuống tới chân núi (trượt xong hay đi cáp treo xuống) hoặc đi bộ ra khỏi núi.
  const TRIP={on:false};
  function tripStart(){TRIP.on=true}
  const tripFoot=()=>{const q=STATIONS.find(o=>o.id==='gondola'),[ax,az]=LIFT[0];const a=Math.atan2(q.x-ax,q.z-az);return [q.x+Math.sin(a)*5,q.z+Math.cos(a)*5,a]};
  function tripLeave(){if(!TRIP.on)return;if(P.mode!=='walk')stand();TRIP.on=false;const [x,z,a]=tripFoot();P.mode='walk';P.x=x;P.z=z;P.a=a+Math.PI;P.yaw=a;P.dest=null;P.autoAct=null;me.visible=true;me.rotation.set(0,a+Math.PI,0);/* quay mặt về ga và núi, camera phía làng nhìn thấy cả núi */first=true;near=null;actBtn.hidden=true;stopBtn.hidden=true;
    caption('🚡 Bạn đã rời khu trượt tuyết, đứng trước ga cáp treo dưới chân núi. Mang Yên về đời thực: hôm nay thử đi chậm lại một quãng ngắn, nhìn xa một chút.',7000)}
  const tripTick=()=>{if(TRIP.on&&P.mode==='walk'&&!P.dest&&Math.hypot(P.x-SKI.x,P.z-SKI.z)>SKI.r+2)TRIP.on=false;if(tripBtn.hidden===TRIP.on)tripBtn.hidden=!TRIP.on};
  tripBtn.onclick=tripLeave;
  actBtn.onclick=act;stopBtn.onclick=()=>stand(P.mode!=='santa');/* 29/11: trước đây sự kiện bấm bị coi là fin, nút Xuống xe trên xe Noel không kết thúc chuyến; các xe khác giữ nguyên cách cũ */

  // ---------- bản đồ ----------
  const mc=box.querySelector('.sn-mc'),mx=mc.getContext('2d'),MS=720,MW=250,toM=(x,z)=>[(x+10+MW/2)/MW*MS,(z+8+MW/2)/MW*MS],fromM=(u,v)=>[u/MS*MW-MW/2,v/MS*MW-MW/2+10];
  function drawMap(){const c=mx;c.fillStyle='#e8eef6';c.fillRect(0,0,MS,MS);
    c.fillStyle='#cfdbe9';c.beginPath();const [lx,lz]=toM(LAKE.x,LAKE.z);c.ellipse(lx,lz,LAKE.rx/MW*MS,LAKE.rz/MW*MS,0,0,7);c.fill();c.strokeStyle='#9fb6cf';c.lineWidth=2;c.stroke();
    c.fillStyle='rgba(42,82,66,.18)';for(let i=0;i<500;i++){const x=(hh(i,1)-.5)*300,z=(hh(i,2)-.5)*300;if(!((x<-40&&z<46&&z>-150)||(x>36&&x<124&&z<2&&z>-70))||!keep(x,z))continue;const [u,v]=toM(x,z);c.beginPath();c.moveTo(u,v-7);c.lineTo(u-5,v+4);c.lineTo(u+5,v+4);c.fill()}
    c.strokeStyle='#aeb6c0';c.lineWidth=7;c.lineCap=c.lineJoin='round';for(const p of PATHS){c.beginPath();p.forEach((q,i)=>{const [u,v]=toM(...q);i?c.lineTo(u,v):c.moveTo(u,v)});c.stroke()}
    c.strokeStyle='#a9b3c4';c.lineWidth=4;c.setLineDash([8,6]);c.beginPath();const [hx,hz]=toM(HUSKY.x,HUSKY.z);c.ellipse(hx,hz,HUSKY.rx/MW*MS,HUSKY.rz/MW*MS,0,0,7);c.stroke();c.setLineDash([]);
    c.strokeStyle='#8a6f56';c.lineWidth=2;c.beginPath();const [fx,fz]=toM(FARM.x,FARM.z);c.arc(fx,fz,FARM.r/MW*MS,0,7);c.stroke();
    {const [hx2,hz2]=toM(HILL.x,HILL.z);for(const [k,col] of [[1,'#d6dbe4'],[.7,'#c3cad6'],[.38,'#e9e3d6']]){c.fillStyle=col;c.beginPath();c.arc(hx2,hz2,HILL.r*k/MW*MS,0,7);c.fill()}c.fillStyle='#8f9aac';c.font='14px system-ui';c.textAlign='center';c.fillText('▲ núi',hx2,hz2-HILL.r*.72/MW*MS)}
    c.textAlign='center';for(const zn of ZONES){const [u,v]=toM(zn.x,zn.z);c.fillStyle='#0e1b2c';c.beginPath();c.arc(u,v,19,0,7);c.fill();c.font='22px system-ui';c.fillText(zn.icon,u,v+8);c.font='600 17px system-ui';c.fillStyle='#0e1b2c';const ml=zn.ml||[0,0];c.fillText((zn.n?zn.n+' · ':'')+zn.name,u+ml[0],v+38+ml[1])}
    const [mu,mv]=toM(P.x,P.z);c.fillStyle='#c8a96a';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(mu,mv,9,0,7);c.fill();c.stroke();
    c.fillStyle='#5c6c84';c.font='15px system-ui';c.textAlign='left';c.fillText('▲ Bắc · cực quang',14,24)}
  const goZone=zn=>{if(P.mode!=='walk')stand();P.x=zn.x;P.z=zn.z;P.dest=null;P.yaw=Math.atan2(zn.cam[0],zn.cam[1])+Math.PI;P.a=P.yaw+Math.PI;mapEl.hidden=true;first=true;caption(zn.icon+' '+(zn.n?zn.n+' · ':'')+zn.name+' · '+zn.note,6500)};
  box.querySelector('.sn-list').innerHTML=ZONES.map((z,i)=>'<button type="button" data-z="'+i+'">'+z.icon+' '+(z.n?z.n+' · ':'')+z.name+'</button>').join('');
  box.querySelector('.sn-list').addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(b)goZone(ZONES[+b.dataset.z])});
  /* 12/12: hàng nút trên cùng (js/mot-hang.js): chọn nơi rồi ✨ Đến ngay (goZone) hoặc 🚶 Đi tới (đi bộ tới đó) */window.__snowGoc={get far(){return GV.far},far:v=>{if(P.mode==='aurora')return;GV.far=!!v;first=true;gvSave();/* 12/12 (người dùng báo): đang ngồi xe, cáp treo thì góc nhìn trong bảng máy quay đổi đúng góc ngắm xe từ xa */if(!farBtn.hidden&&farView!==!!v)farBtn.click()}};window.__snowWhere=()=>{if(P.mode==='kota')return '';let b=null,bd=1e9;for(const z of ZONES){const dd=Math.hypot(P.x-z.x,P.z-z.z);if(dd<bd){bd=dd;b=z}}return b&&bd<40?b.icon+' '+b.name:''};/* 12/12: tên khu đang đứng, dòng nhỏ dưới chữ Xứ Yên */window.__snowZones={list:()=>ZONES.map(z=>[z.icon,(z.n?z.n+' · ':'')+z.name]),go:(i,tp)=>{const zn=ZONES[i];if(!zn)return;if(tp){goZone(zn);return}if(P.mode!=='walk')stand();P.dest={x:zn.x,z:zn.z};mapEl.hidden=true;caption('🚶 Đang đi tới '+zn.icon+' '+zn.name,4000)},open:()=>{mapEl.hidden=false},cv:()=>{drawMap();return box.querySelector('.sn-mc')},tap:(u,v)=>{const [x0,z0]=fromM(u*MS,v*MS);let at=null;for(let r=0;r<=24&&!at;r+=1.5)for(let k=0;k<(r?16:1);k++){const a=k/16*Math.PI*2,x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r;if(!blocked(x,z)){at=[x,z];break}}if(!at){caption('Chỗ đó chưa đến được, bạn chạm chỗ khác nhé',3000);return}if(P.mode!=='walk')stand();P.x=at[0];P.z=at[1];P.dest=null;mapEl.hidden=true;first=true;caption('✨ Đã đến chỗ bạn chọn trên bản đồ',3500)}};
  // ---------- Xem trước trang phục (28/11): dáng đứng và dáng ngồi ngay trong bảng chọn, đổi kiểu hay màu là thấy liền.
  // Dùng chung renderer của cảnh, không mở thêm WebGL: ngay trước khi vẽ cảnh, vẽ nhân vật vào một góc khung hình rồi chép sang khung xem trước. Chỉ vẽ lại khi đổi kiểu hoặc màu ----------
  const PV={dirty:false,cv:document.createElement('canvas'),W:300,H:150,sc:new THREE.Scene(),cam:new THREE.PerspectiveCamera(30,1,.1,30),sz:new THREE.Vector2()};
  PV.cv.width=PV.W*2;PV.cv.height=PV.H*2;PV.cv.className='sn-pv';PV.cv.setAttribute('role','img');PV.cv.setAttribute('aria-label','Xem trước trang phục: dáng đứng và dáng ngồi');
  {const q=PV.sc;q.background=new THREE.Color('#15243b');q.add(new THREE.HemisphereLight('#fff4e6','#4a5a78',1.9));const d=new THREE.DirectionalLight('#fff0dc',1.5);d.position.set(1.5,4,4);q.add(d);const rim=new THREE.DirectionalLight('#cfe0ff',.7);rim.position.set(-3,2,-3);q.add(rim);
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(.8,.85,.06,40),new THREE.MeshLambertMaterial({color:'#e9eef6'}));disc.position.y=-.03;q.add(disc)}
  function pvRender(){PV.dirty=false;const W=PV.W,H=PV.H,pr=R.getPixelRatio();R.getSize(PV.sz);if(PV.sz.x<W||PV.sz.y<H)return;
    const par=me.parent,p0=me.position.clone(),r0=me.rotation.clone(),v0=me.visible,s0=!!WEAR.sit;
    PV.sc.add(me);me.position.set(0,0,0);me.visible=true;PV.cam.aspect=W/2/H;PV.cam.updateProjectionMatrix();PV.cam.position.set(0,1.45,4.5);PV.cam.lookAt(0,.86,0);R.setScissorTest(true);
    for(const sit of [false,true]){setSit(sit);me.rotation.set(0,sit?-.45:.45,0);const x=sit?W/2:0;R.setViewport(x,0,W/2,H);R.setScissor(x,0,W/2,H);R.render(PV.sc,PV.cam)}
    R.setScissorTest(false);R.setViewport(0,0,PV.sz.x,PV.sz.y);
    try{PV.cv.getContext('2d').drawImage(cv,0,cv.height-H*pr,W*pr,H*pr,0,0,PV.cv.width,PV.cv.height)}catch(e){}
    setSit(s0);par.add(me);me.position.copy(p0);me.rotation.copy(r0);me.visible=v0}
  let doGesture=()=>{};
  // ---------- hàng nút đứng bên phải: Hoạt động · Trang phục · Âm nhạc · Nhật ký ----------
  {const rail=document.createElement('div');rail.className='sn-rail';rail.innerHTML=[['act','🧭','Hoạt động'],['fair','🎪','Hội chợ'],['gest','🙏','Tương tác'],['outfit','🧥','Trang phục'],['journal','📔','Nhật ký'],['bag','🎒','Túi An Yên']].map(([k,i,t])=>'<button type="button" data-rl="'+k+'" aria-label="'+t+'"><span>'+i+'</span><small>'+t+'</small></button>').join('');
    const sheet=document.createElement('div');sheet.className='sn-sheet';sheet.hidden=true;box.append(rail,sheet);let cur=null;
    const close=()=>{sheet.hidden=true;cur=null;rail.querySelectorAll('button').forEach(b=>b.classList.remove('on'))};
    const head=t=>'<div class="sn-sh"><b>'+t+'</b><button type="button" data-rl="x">✕</button></div>';
    // Hoạt động: chia theo "Hôm nay, bạn cần gì?"; hoạt động đã có thì tới nơi và bắt đầu luôn, hoạt động đang dựng thì đưa tới nơi và báo sắp mở
    const ACTS=[['🕊 Tìm bình an',[['incense','🪷','Lên núi dâng hương Phật','sit'],['aurora','✨','Ngồi giữa hồ ngắm cực quang, thở theo nhịp sáng','isle'],['fire','🔥','Ngồi bên đống lửa','fire'],['glass','🛖','Nghỉ trong lều kính','aurora'],['cocoa','☕','Ly ấm ở Nhà Ấm trên đỉnh núi','cocoa'],['circus','🎪','Rạp Xiếc: chú hề, ảo thuật, đi dây','circus'],['stars','🌌','Nằm tuyết ngắm sao','stars'],['home','🏡','Về Nhà Mái Cỏ Riêng','home'],['h_fire','❤️','Đan trái tim giấy bên lò sưởi','h_fire',null,'heart']]],
      ['🎿 Dạo chơi',[['fair','🎪','Dạo hội chợ Giáng sinh','fair'],['husky','🐕','Dạo xe chó husky','husky'],['sled','🛷','Xe trượt trên Hồ Băng Lớn','sled'],['skate','⛸','Trượt băng','skate'],['gondola','🚡','Đi cáp treo lên đỉnh núi','gondola'],['ski','⛷','Trượt tuyết từ đỉnh núi','ski'],['wheel','🎡','Vòng quay ngắm làng','wheel'],['carousel','🎠','Vòng ngựa gỗ','carousel'],['h_bakery','🍪','Làm bánh gừng ở Tiệm Bánh','h_bakery',null,'bake'],['h_straw','⭐','Kết ngôi sao rơm ở Xưởng Quà Tặng','h_workshop',null,'straw'],['h_gift','🎁','Gói quà kèm câu thơ vui','h_workshop',null,'gift'],['h_pstar','✨','Treo ngôi sao giấy ở Nhà Ông Già Noel','h_main',null,'star'],['h_wheat','🌾','Bó lúa cho chim sẻ ở Nhà chữ A','h_aframe',null,'wheat']]],
      ['💝 Kết nối',[['wtree','🌟','Gửi ước nguyện ở Cây thông ước nguyện','wtree'],['tree','🎄','Gửi lời chúc tới người mình thương','tree'],['gift','🎁','Chuyến xe trao Yên cùng ông già Noel','gift'],['snowman','⛄','Đắp người tuyết','snowman'],['deer','🦌','Cho tuần lộc ăn','deer']]]];
    const goAct=(st,pos,label)=>{close();if(P.mode!=='walk')stand();let x,z;if(st){const s=STATIONS.find(o=>o.id===st);x=s.x;z=s.z}else[x,z]=pos;
      for(let k=0;k<12&&blocked(x,z);k++){x+=Math.cos(k)*1.2;z+=Math.sin(k)*1.2}P.x=x;P.z=z;P.dest=null;first=true;
      if(st==='home'){P.a=Math.atan2(HOME.x-x,HOME.z-z);P.yaw=P.a+Math.PI;P.camAim=null;near=null;if(camZoom<1.3)setZoom(1.3);caption('👆 Đã tới trước cửa Nhà Mái Cỏ. Chạm vào nhà lần nữa để vào',5000)}/* 29/11 (người dùng dặn): về nhà thì dừng trước cửa, quay mặt về nhà, chạm nhà lần nữa mới vào */else if(st){near=STATIONS.find(o=>o.id===st);setTimeout(()=>{near=STATIONS.find(o=>o.id===st);act()},350)}else caption(label+' · bạn cứ dạo quanh đây nhé.',6000)};
    // 09/12 (người dùng dặn): Tương tác như ở Rừng Yên. Chào, bắt tay, chắp tay thì quay về người gần nhất (trong 6 m), không có ai thì quay về phía mình đang nhìn
    const GEST_NAMES={hello:['👋','Xin chào'],handshake:['🤝','Bắt tay'],namaste:['🙏','Chắp tay chào'],jump:['✨','Nhảy lên'],spin:['🌀','Xoay một vòng']};
    /* 12/12: nghi thức ở Chùa Tuyết Yên từ hàng nút trên cùng: đang ở Chánh điện thì ngồi xuống bồ đoàn và làm luôn, ở ngoài thì vào chùa trước */
    window.__snowRit=k=>{const inT=()=>P.mode==='kota'&&RM===TI;if(inT()){if(TI.sit<0){P.dest=null;TI.sit=0;setSit(true);P.yaw=TI.seats[0].a+Math.PI}TI.rit(k);return true}TI.quiet=1;goAct('sit');let n=0;const t=setInterval(()=>{if(++n>20){clearInterval(t);TI.quiet=0}else if(inT()&&TI.sit>=0){clearInterval(t);TI.quiet=0;TI.rit(k)}},150);return true};
    const renderGest=()=>head('🙏 Tương tác')+'<div class="sn-grid">'+Object.entries(GEST_NAMES).map(([k,[i,n]])=>'<button type="button" data-gs="'+k+'"><span>'+i+'</span>'+n+'</button>').join('')+'</div><p class="sn-note">Đứng gần một người rồi chào hay bắt tay, nhân vật sẽ quay về phía họ. Mọi người đang dạo quanh đều thấy.</p>';
    doGesture=kind=>{if(!GEST_NAMES[kind])return;if(P.mode!=='walk'&&P.mode!=='bridge'){caption('🙏 Mình đứng dậy, dạo bước rồi chào nhau nhé',3500);return}P.dest=null;
      if(kind!=='spin'&&kind!=='jump'){const q=XUYEN.nearest(P.x,P.z,6);P.a=q?Math.atan2(q[0]-P.x,q[1]-P.z):Math.atan2(cam.position.x-P.x,cam.position.z-P.z)}
      AR.G={kind,start:performance.now()};caption(GEST_NAMES[kind][0]+' '+GEST_NAMES[kind][1],2500);XUYEN.gesture(kind)};window.__snowGest=(k,hold)=>{doGesture(k);if(AR.G&&hold!=null)AR.G.hold=hold}/* thử: __snowGest('hello', 1) giữ ở giây thứ 1 */
    const renderAct=()=>head('Hôm nay, bạn cần gì?')+ACTS.map(([g,list],gi)=>'<div class="sn-gr">'+g+'</div><div class="sn-grid">'+list.map((a,ai)=>a[3]?'<button type="button" data-ac="'+gi+','+ai+'"><span>'+a[1]+'</span>'+a[2]+'</button>':'').join('')/* 12/12/2026: hoạt động chưa dựng xong thì ẩn hẳn, không hiện "sắp mở" */+'</div>').join('');
    // Trang phục mùa đông: chọn kiểu (Thiền phục, 4 bộ mùa đông và bộ Giản Dị) và 1 trong 8 màu chung; lưu trên máy
    const OUT_KEY='xuyen-outfit';
    let outfit={style:'robe',color:WEAR_COLORS.some(c=>c[1]===prof.color)?prof.color:'#687b48'};try{const o=JSON.parse(localStorage.getItem(OUT_KEY)||'{}');if(WEAR_STYLES.some(w=>w[0]===o.style))outfit.style=o.style;if(WEAR_COLORS.some(c=>c[1]===o.color))outfit.color=o.color}catch(e){}
    const applyOutfit=()=>{wearApply(outfit.style,outfit.color);try{localStorage.setItem(OUT_KEY,JSON.stringify({style:outfit.style,color:outfit.color,hat:'#efe6d6',scarf:outfit.color}))}catch(e){}};applyOutfit();
    const renderOut=()=>head('🧥 Trang phục mùa đông')+'<div class="sn-pvw"><div class="sn-pvc" aria-hidden="true"><span>Đứng</span><span>Ngồi</span></div></div><div class="sn-gr">Màu sắc</div><div class="sn-sw">'+WEAR_COLORS.map(([n,c])=>'<button type="button" data-ot="color" data-c="'+c+'" style="background:'+c+'"'+(outfit.color===c?' class="on"':'')+' aria-label="Màu '+n+'" title="'+n+'"></button>').join('')+'</div>'+
      '<div class="sn-gr">Kiểu trang phục</div><div class="sn-grid wear">'+WEAR_STYLES.map(([id,ic,n,d])=>'<button type="button" data-ot="style" data-c="'+id+'"'+(outfit.style===id?' class="on"':'')+'><span>'+ic+'</span>'+n+'<em>'+d+'</em></button>').join('')+'</div>'+'<p class="sn-note">Trang phục lưu trên máy này, chỉ dùng trong Xứ Yên.</p>';
    // Âm nhạc: hộp nhạc tổng hợp ngay trong trình duyệt (giai điệu dân gian, đã hết bản quyền), không dùng bản thu của ai
    /* 08/12 (người dùng dặn): âm thanh Xứ Yên là một nút tròn ở hàng trên, chạm là đổi: 🌬 Tuyết tơi (gió tuyết nhẹ, mặc định) → 🔔 Jingle Bells → 🕯 Silent Night → 🔇 Im lặng hoàn toàn.
       Tuyết tơi tạo bằng Web Audio (window.anyenAmbient, forest-sound.js). Im lặng hoàn toàn dùng chung ba vùng (window.anyenQuiet). Bỏ nút 🎵 Âm nhạc ở hàng bên phải. */
    const MUS_KEY='xuyen-music';let music='snow';try{const m=localStorage.getItem(MUS_KEY);if(m)music=m}catch(e){}
    const MUS_ORDER=['snow','jingle','silent','off'],MUS_INFO={snow:['🌬','Tuyết tơi','🌬 Tuyết tơi: gió tuyết nhẹ thổi qua rừng thông'],jingle:['🔔','Jingle Bells','🔔 Jingle Bells · hộp nhạc vui'],silent:['🕯','Silent Night','🕯 Silent Night · hộp nhạc sâu lắng'],off:['🔇','Im lặng hoàn toàn','🔇 Im lặng hoàn toàn: tắt mọi âm thanh ở cả ba vùng']};
    const musEff=()=>window.anyenQuiet&&window.anyenQuiet.on?'off':(MUS_INFO[music]?music:'snow');
    const musDraw=()=>{const b=box.querySelector('[data-sn="am"]');if(!b)return;const [ic,lb]=MUS_INFO[musEff()];if(b.firstChild.nodeValue!==ic)b.firstChild.nodeValue=ic;b.title='Âm thanh: '+lb+'. Chạm để đổi (Tuyết tơi · Jingle Bells · Silent Night · Im lặng hoàn toàn)';b.setAttribute('aria-label',b.title)};
    const N={'F#3':185,'F#4':369.99,C3:130.81,D3:146.83,E3:164.81,F3:174.61,G3:196,A3:220,B3:246.94,C4:261.63,D4:293.66,E4:329.63,F4:349.23,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25,F5:698.46,G5:783.99};
    const SONGS={
      jingle:{name:'Jingle Bells · vui',beat:.3,gap:1.2,mel:'E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 E4 1 D4 1 D4 1 E4 1 D4 2 G4 2 E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 G4 1 G4 1 F4 1 D4 1 C4 4',bass:'C3 4 C3 4 C3 4 C3 4 F3 4 C3 4 G3 4 G3 4 C3 4 C3 4 C3 4 C3 4 F3 4 C3 4 G3 4 C3 4',soft:0},
      silent:{name:'Silent Night · sâu lắng',beat:.3,gap:2.4,mel:'G4 3 A4 1 G4 2 E4 6 G4 3 A4 1 G4 2 E4 6 D5 4 D5 2 B4 6 C5 4 C5 2 G4 6 A4 4 A4 2 C5 3 B4 1 A4 2 G4 3 A4 1 G4 2 E4 6 A4 4 A4 2 C5 3 B4 1 A4 2 G4 3 A4 1 G4 2 E4 6 D5 4 D5 2 F5 3 D5 1 B4 2 C5 6 E5 6 C5 3 G4 1 E4 2 G4 3 F4 1 D4 2 C4 12',bass:'C3 12 C3 12 G3 12 C3 12 F3 12 C3 12 F3 12 C3 12 G3 12 C3 12 C3 6 G3 6 C3 12',soft:1}};
    const STAGE_SONGS=[/* 29/11 (người dùng dặn): 5 bài Giáng sinh dân gian, đã hết bản quyền; mỗi bài hát trọn một câu rồi lặp lại */
      ['st1','🔔','Jingle Bells',{beat:.28,mel:'E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 E4 1 D4 1 D4 1 E4 1 D4 2 G4 2',bass:'C3 4 C3 4 C3 4 C3 4 F3 4 C3 4 G3 4 G3 4'}],
      ['st2','🎁','We Wish You a Merry Christmas',{beat:.32,mel:'D4 1 G4 1 G4 .5 A4 .5 G4 .5 F#4 .5 E4 1 E4 1 E4 1 A4 1 A4 .5 B4 .5 A4 .5 G4 .5 F#4 1 D4 1 D4 1 B4 1 B4 .5 C5 .5 B4 .5 A4 .5 G4 1 E4 1 D4 .5 D4 .5 E4 1 A4 1 F#4 1 G4 3',bass:'D3 1 G3 3 C3 3 A3 3 D3 3 B3 3 C3 3 D3 3 G3 3'}],
      ['st3','🎀','Deck the Halls',{beat:.32,mel:'G4 1.5 F4 .5 E4 1 D4 1 C4 1 D4 1 E4 1 C4 1 D4 .5 E4 .5 F4 .5 D4 .5 E4 1.5 D4 .5 C4 1 B3 1 C4 2',bass:'C3 4 C3 4 G3 4 C3 4'}],
      ['st4','🎄','O Christmas Tree',{beat:.36,mel:'D4 1 G4 1.5 G4 .5 G4 1.5 A4 .5 B4 1.5 B4 .5 B4 1.5 B4 .5 A4 1 B4 1 C5 1.5 F#4 .5 A4 1 G4 2',bass:'G3 4 G3 4 D3 4 G3 4'}],
      ['st5','🕯','Silent Night',{beat:.22,soft:1,mel:'G4 3 A4 1 G4 2 E4 6 G4 3 A4 1 G4 2 E4 6 D5 4 D5 2 B4 6 C5 4 C5 2 G4 6',bass:'C3 12 C3 12 G3 12 C3 12'}]];
    SONGS.kid={name:'Twinkle Twinkle Little Star',beat:.34,gap:1.4,vol:.3,soft:1,mel:'C4 1 C4 1 G4 1 G4 1 A4 1 A4 1 G4 2 F4 1 F4 1 E4 1 E4 1 D4 1 D4 1 C4 2 G4 1 G4 1 F4 1 F4 1 E4 1 E4 1 D4 2 G4 1 G4 1 F4 1 F4 1 E4 1 E4 1 D4 2 C4 1 C4 1 G4 1 G4 1 A4 1 A4 1 G4 2 F4 1 F4 1 E4 1 E4 1 D4 1 D4 1 C4 2',bass:'C3 4 F3 2 C3 2 F3 2 C3 2 G3 2 C3 2 C3 2 F3 2 C3 2 G3 2 C3 2 F3 2 C3 2 G3 2 C3 4 F3 2 C3 2 F3 2 C3 2 G3 2 C3 2'};/* vòng ngựa gỗ: giai điệu thiếu nhi dân gian Pháp thế kỷ 18 (Ah vous dirai-je, maman), đã hết bản quyền, tiếng hộp nhạc êm */
    for(const [k,,name,o] of STAGE_SONGS)SONGS[k]=Object.assign({name,gap:.9,vol:.32,soft:0},o);/* đoạn điệp khúc Jingle Bells chừng 5 giây cho sân khấu */
    const parse=s=>{const a=s.trim().split(/\s+/),r=[];for(let i=0;i<a.length;i+=2)r.push([N[a[i]],+a[i+1]]);return r};
    let mus=null;const stopMusic=()=>{if(window.anyenAmbient)window.anyenAmbient.stop('snow');if(mus){clearInterval(mus.iv);try{mus.g.gain.setTargetAtTime(0,ac.currentTime,.3);const g=mus.g;setTimeout(()=>g.disconnect(),1500)}catch(e){}mus=null}};
    const tone=(g,f,t,d,soft,vol)=>{for(const [m,a] of soft?[[1,1],[2,.18]]:[[1,1],[2,.32],[3.01,.12]]){const o=ac.createOscillator(),e=ac.createGain();o.type=soft&&m===1?'triangle':'sine';o.frequency.value=f*m;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(vol*a,t+(soft?.06:.008));e.gain.exponentialRampToValueAtTime(.0004,t+Math.max(d,soft?1.6:1.1));o.connect(e).connect(g);o.start(t);o.stop(t+Math.max(d,1.8)+.1)}};
    const playMusic=id=>{stopMusic();if(id==='off')return;if(id==='snow'){if(window.anyenAmbient)window.anyenAmbient.play('snow',1);return}try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){return}
      const S0=SONGS[id],mel=parse(S0.mel),bas=parse(S0.bass),g=ac.createGain();g.gain.value=S0.vol||.5;g.connect(ac.destination);const len=mel.reduce((s,n)=>s+n[1],0)*S0.beat+S0.gap;
      const evs=[];{let t=0;for(const [f,b] of mel){evs.push([t,f,b*S0.beat,0,.11]);t+=b*S0.beat}t=0;for(const [f,b] of bas){evs.push([t,f,b*S0.beat,1,.05]);t+=b*S0.beat}}evs.sort((a,b)=>a[0]-b[0]);
      const m={g,t0:ac.currentTime+.15,i:0,loop:0};m.iv=setInterval(()=>{const now=ac.currentTime;while(true){const e=evs[m.i];const at=m.t0+m.loop*len+e[0];if(at>now+.6)break;if(at>now-.05)tone(g,e[1],at,e[2],S0.soft||e[3],e[4]);m.i++;if(m.i>=evs.length){m.i=0;m.loop++}}},150);mus=m};
    stageMusic=(on,k)=>{if(on)playMusic(SONGS[k]?k:'st1');else{stopMusic();playMusic(musEff())}};stageList=STAGE_SONGS;carMusic=on=>{stopMusic();if(on){if(!carMuted())playMusic('kid')}else playMusic(musEff())};/* ngồi ngựa gỗ: tạm thay nhạc nền bằng bài thiếu nhi (hoặc im lặng nếu đã tắt), xuống xe thì trả lại nhạc khách đã chọn *//* sân khấu: phát đoạn nhạc khi ngồi, đứng dậy thì trả lại nhạc khách đã chọn */
    const setMusic=id=>{music=id;try{localStorage.setItem(MUS_KEY,id)}catch(e){}if(window.anyenQuiet)window.anyenQuiet.set(id==='off');playMusic(id);musDraw()};
    window.__xuyenSound=()=>{const i=MUS_ORDER.indexOf(musEff());setMusic(MUS_ORDER[(i+1)%MUS_ORDER.length]);caption(MUS_INFO[music][2],3500)};musDraw();
    const onQuiet=()=>{musDraw();if(document.body.classList.contains('snow-open'))playMusic(musEff())};window.addEventListener('anyen-quiet',onQuiet);snowCleanup.push(()=>window.removeEventListener('anyen-quiet',onQuiet));
    if(musEff()!=='off'){const kick=()=>{if(!mus&&!(window.anyenAmbient&&window.anyenAmbient.playing.length))playMusic(musEff());box.removeEventListener('pointerdown',kick)};box.addEventListener('pointerdown',kick)}
    const renderMus=()=>head('🎵 Âm nhạc')+'<div class="sn-grid one">'+[['jingle','🔔',SONGS.jingle.name],['silent','🕯',SONGS.silent.name],['off','🔇','Im lặng']].map(([k,i,t])=>'<button type="button" data-mu="'+k+'"'+(music===k?' class="on"':'')+'><span>'+i+'</span>'+t+'</button>').join('')+'</div><p class="sn-note">Giai điệu Giáng sinh dân gian đã hết bản quyền, phát bằng tiếng hộp nhạc tổng hợp ngay trên máy.</p>';
    // Nhật ký: dùng chung Nhật ký An Yên (lưu trên máy)
    const JK='anyen_wish_journal_v1',readJ=()=>{try{const v=JSON.parse(localStorage.getItem(JK)||'[]');return Array.isArray(v)?v:[]}catch(e){return []}};
    const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const renderJ=()=>{const j=readJ().slice(-40).reverse();return head('📔 Nhật ký An Yên')+'<textarea class="sn-ta" maxlength="400" placeholder="Hôm nay ở Xứ Yên, bạn thấy gì, nghĩ gì?"></textarea><div class="sn-row"><button type="button" data-jn="save" class="sn-gold">✍ Ghi vào nhật ký</button></div>'+(j.length?j.map(e=>'<article><b>'+esc(e.title||('🪷 '+e.lake))+'</b><small>'+new Date(e.at).toLocaleString('vi-VN')+'</small><p>'+esc(e.quote)+'</p></article>').join(''):'<p class="sn-note">Chưa có dòng nào. Viết dòng đầu tiên nhé.</p>')+'<p class="sn-note">Lưu riêng trên máy này, chung với Nhật ký An Yên của Làng Yên.</p>'};
    window.__xuyenJournal=(quote,title)=>{const e={lake:'Xứ Yên',quote:String(quote).slice(0,400),at:Date.now(),title:(title||'❄ Xứ Yên').slice(0,40)};window.dispatchEvent(new CustomEvent('anyen-journal-add',{detail:e}));setTimeout(()=>{const j=readJ();if(!j.some(x=>x.at===e.at&&x.quote===e.quote)){j.push(e);try{localStorage.setItem(JK,JSON.stringify(j.slice(-500)))}catch(err){}}if(cur==='journal')open('journal',1)},60)};
    const open=(k,force)=>{if(cur===k&&!force){close();return}cur=k;rail.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.rl===k));sheet.innerHTML=k==='act'?renderAct():k==='gest'?renderGest():k==='outfit'?renderOut():k==='music'?renderMus():renderJ();if(k==='outfit'){const w=sheet.querySelector('.sn-pvw');if(w){w.prepend(PV.cv);PV.dirty=true}}sheet.hidden=false;mapEl.hidden=true};
    rail.addEventListener('click',e=>{const b=e.target.closest('[data-rl]');if(!b)return;if(b.dataset.rl==='bag'){close();mapEl.hidden=true;if(typeof window.anyenOpenBag==='function')window.anyenOpenBag();else caption('🎒 Túi An Yên chưa sẵn sàng, bạn thử lại sau giây lát nhé',4000);return}/* 06/12 (người dùng dặn): mở Túi An Yên (quà chờ nhận, món đã làm) ngay trong Xứ Yên */if(b.dataset.rl==='fair'){close();if(P.mode!=='walk')stand();P.x=SNOWMAN.x+FGD[0]*17;P.z=SNOWMAN.z+FGD[1]*17;P.dest=null;P.a=Math.atan2(-FGD[0],-FGD[1]);/* 05/12: tới trước cổng chào duy nhất */P.yaw=P.a+Math.PI;P.camAim=null;mapEl.hidden=true;first=true;caption('🎪 Hội Chợ Giáng Sinh Xứ Yên · đi vào từ phía nào cũng được, chạm một gian hàng để ghé, hoặc chạm đế Cây thông ước nguyện ở giữa để gửi ước nguyện',7000);return}open(b.dataset.rl)});/* nút Hội chợ: tới mép hội chợ, nhìn vào người tuyết và các gian */
    sheet.addEventListener('pointerdown',e=>e.stopPropagation());sheet.addEventListener('keydown',e=>e.stopPropagation());
    sheet.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.rl==='x'){close();return}if(t.dataset.gs){close();doGesture(t.dataset.gs);return}
      if(t.dataset.ac){const [gi,ai]=t.dataset.ac.split(',').map(Number),a=ACTS[gi][1][ai];if(a[3]==='fair'){const fb=rail.querySelector('[data-rl="fair"]');if(fb)fb.click();return}/* Dạo hội chợ: dùng đúng đường của nút Hội chợ, tới trước cổng chào */xPend=a[5]?{r:a[3],s:a[5]}:null;goAct(a[3],a[4],a[1]+' '+a[2]);return}
      if(t.dataset.ot){outfit[t.dataset.ot]=t.dataset.c;applyOutfit();open('outfit',1);return}
      if(t.dataset.mu){setMusic(t.dataset.mu);close();return}/* 29/11: chọn nhạc xong bảng tự ẩn */
      if(t.dataset.jn==='save'){const ta=sheet.querySelector('.sn-ta'),v=ta&&ta.value.trim();if(!v)return;window.__xuyenJournal(v);caption('📔 Đã ghi vào Nhật ký An Yên.',3000)}});
    window.__snowRail=k=>k?open(k,1):close();snowCleanup.push(()=>stopMusic(),()=>{if(typeof window.anyenCloseBag==='function')window.anyenCloseBag()})}
  mc.addEventListener('click',e=>{const r=mc.getBoundingClientRect(),u=(e.clientX-r.left)/r.width*MS,v=(e.clientY-r.top)/r.height*MS;let best=null,bd=40;for(const z of ZONES){const [a,b]=toM(z.x,z.z),d=Math.hypot(a-u,b-v);if(d<bd){bd=d;best=z}}if(best)goZone(best)});
  box.addEventListener('click',e=>{const a=e.target.closest('[data-sn]')?.dataset.sn;if(a==='xmas'||a==='snow'){FX[a]=!FX[a];applyFx()}else if(a==='hq'){HQ=!HQ;U.hq.value=HQ?1:0;R.setPixelRatio(PR());try{localStorage.setItem('xuyen-dohoa',HQ?'dep':'nhe')}catch(e){}shadowOff(HQ&&POST.lvl<1);applyFx();caption(HQ?'✨ Đồ họa đẹp: đèn tỏa sáng, bóng đổ, tuyết lấp lánh':'Đồ họa nhẹ: như bản trước, chạy nhẹ hơn',3500)}else if(a==='am'){if(window.__xuyenSound)window.__xuyenSound()}else if(a==='map'){drawMap();mapEl.hidden=false}else if(a==='mapx')mapEl.hidden=true;else if(a==='home'){xActsClose();if(P.mode==='kota')stand(true);else close()}else if(a==='acts')xActsOpen()});/* 02/12: trong nhà nút này là 🚪 Ra cửa */
  mapEl.addEventListener('click',e=>{if(e.target===mapEl)mapEl.hidden=true});

  // ---------- vòng lặp ----------
  const resize=()=>{const w=box.clientWidth||innerWidth,h=box.clientHeight||innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=cam.fov0||(w<h?66:56);cam.updateProjectionMatrix()};resize();addEventListener('resize',resize);
  let run=true,tl=performance.now(),camFix=null;const tgt=new THREE.Vector3(),cpos=new THREE.Vector3(),XLK=new THREE.Vector3(),XLT=new THREE.Vector3();
  // ---------- 29/11 (người dùng dặn): Cùng khách khác trên Sân trượt băng và Đỉnh Tuyết Yên ----------
  // Dùng lại cơ chế không gian chung có sẵn (space-chat.js: giữ chỗ anyen_space_enter, kênh anyen:sp:<id>, Presence + Broadcast), thêm hàng chờ công bằng
  // anyen_queue_enter (supabase_cung_truot.sql). Sân trượt băng (san_bang) tối đa 9 người cùng trượt; khu trượt tuyết (dinh_tuyet: cáp treo, đỉnh núi,
  // đường trượt) tối đa 6 khách, ứng với 6 cabin. Đủ người thì người đến sau đứng chờ ở cổng (ga dưới), vẫn nhìn thấy mọi người đang trượt, có chỗ là tự vào.
  // Người trượt băng làm cảnh không tính vào 9 chỗ: có khách thật thì họ lặng lẽ nhường sân (mờ dần), sân không bao giờ quá đông.
  // Trên sân mỗi người tự lướt tránh nhau (lực đẩy êm khi lại gần dưới 1,7 m, trượt vòng sang bên), không chặn cứng nên không giật.
  // Trượt tuyết lần lượt: ở cổng xuất phát, ai chờ trước trượt trước; đường trượt chỉ có một người, người trượt làm cảnh cũng nhường đường.
  // Chưa đăng nhập thành viên hoặc chưa chạy SQL: vẫn trượt riêng như trước, không báo lỗi.
  // 29/11 (người dùng dặn): tạm thời lên cabin và trượt tuyết là trải nghiệm riêng từng người. Đổi thành true để bật lại 6 khách thấy nhau, chờ ở ga dưới, trượt lần lượt.
  const SKI_SHARED=false;const TOPSTEP=4,TOPTURN=0;
  const CUNG=(()=>{
    const VEN={san_bang:{cap:9},dinh_tuyet:{cap:6}},VOF={skate:'san_bang',gondola:'dinh_tuyet',ski:'dinh_tuyet'};
    const S={v:null,st:'off',me:null,people:[],remote:new Map(),watch:null,pollT:0,cb:null,station:null,bypass:false,lastSend:0,lastKey:'',px:0,pz:0,pt:0,outKey:'',outT:0,skiQ:0,skiRun:0,skiReady:0,greeted:false,noted:{},busy:false};
    const chat=()=>window.anyenSpaceChat,emit=(n,d)=>window.dispatchEvent(new CustomEvent(n,{detail:d}));
    const client=async()=>{try{return typeof window.anyenAuthClient==='function'?await window.anyenAuthClient():null}catch(e){return null}};
    const clean=n=>String(n||'Khách Làng Yên').replace(/[<>]/g,'').slice(0,24)||'Khách Làng Yên';
    // bảng chờ nhẹ nhàng (ở cổng sân băng, ga dưới cáp treo, cổng xuất phát trượt tuyết)
    const stl=document.createElement('style');stl.textContent='#snowBox .sn-wait{position:absolute;left:50%;bottom:calc(86px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(440px,90vw);box-sizing:border-box;background:#0b1424e6;border:1px solid #c8a96a88;border-radius:16px;padding:12px 16px;text-align:center;font-size:14px;line-height:1.45;pointer-events:auto;box-shadow:0 8px 24px #0006}#snowBox .sn-wait[hidden]{display:none}#snowBox .sn-wait p{margin:0 0 9px}#snowBox .sn-wait b{color:#f1d9a4;font-weight:600}@media (max-width:600px){#snowBox .sn-wait{left:10px;right:74px;width:auto;transform:none;font-size:13.5px}}#snowBox .sn-wait button{background:#19304a;color:#f3ead8;border:1px solid #c8a96a88;border-radius:999px;padding:8px 16px;font:inherit;cursor:pointer}';
    box.appendChild(stl);const wEl=document.createElement('div');wEl.className='sn-wait';wEl.hidden=true;wEl.setAttribute('aria-live','polite');wEl.innerHTML='<p></p><button type="button">Thôi, để lúc khác</button>';box.appendChild(wEl);
    const wTxt=wEl.querySelector('p');wEl.querySelector('button').onclick=()=>{if(S.skiQ)skiCancel(true);else cancelWait(true)};
    const panel=html=>{wTxt.innerHTML=html;wEl.hidden=false},unpanel=()=>{wEl.hidden=true};
    const outfit=()=>{try{const o=JSON.parse(localStorage.getItem('xuyen-outfit')||'{}');return {sty:WEAR_STYLES.some(w=>w[0]===o.style)?o.style:'robe',col:/^#[0-9a-f]{6}$/i.test(o.color||'')?o.color:'#687b48'}}catch(e){return {sty:'robe',col:'#687b48'}}};
    const others=()=>S.people.filter(p=>p.id!==S.me);

    // ---- khách khác: dựng nhân vật đúng trang phục mùa đông họ đang mặc, có bảng tên nhỏ
    function nameTag(n){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='600 28px system-ui,sans-serif';const w=Math.min(244,x.measureText(n).width+30);x.fillStyle='rgba(11,20,36,.72)';x.beginPath();if(x.roundRect)x.roundRect(128-w/2,9,w,46,23);else x.rect(128-w/2,9,w,46);x.fill();x.fillStyle='#f3ead8';x.textAlign='center';x.textBaseline='middle';x.fillText(n,128,33);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));sp.scale.set(2.4,.6,1);return sp}
    function build(r,p){if(r.g){sc.remove(r.g);r.g.traverse(o=>{if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}
      const g=new THREE.Group(),L=c=>new THREE.MeshLambertMaterial({color:c}),col=p.col||'#687b48';
      const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.8,4,10),L(col));body.position.y=1.05;g.add(body);const coat=new THREE.Mesh(new THREE.CylinderGeometry(.36,.48,.9,12),L(col));coat.position.y=.72;g.add(coat);
      const head=new THREE.Mesh(new THREE.SphereGeometry(.25,14,10),L('#e7c9a8'));head.position.y=1.85;g.add(head);const hat=new THREE.Mesh(new THREE.SphereGeometry(.27,14,8,0,Math.PI*2,0,Math.PI/2),L('#efe6d6'));hat.position.y=1.9;g.add(hat);const pom=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),hat.material);pom.position.y=2.2;g.add(pom);
      const sty=WEAR_STYLES.some(w=>w[0]===p.sty)?p.sty:'robe',st={};wearBuild(g,sty,st);const s=st[sty];s.up.visible=s.low.visible=true;body.material.color.set(s.body(col));coat.material.color.set(s.lap(col));coat.visible=hat.visible=pom.visible=!!s.base;
      for(const [m,k] of s.main){const c=new THREE.Color(col);if(k>0)c.lerp(new THREE.Color('#ffffff'),k);else if(k<0)c.multiplyScalar(1+k);m.color.copy(c)}const arms=makeArms(g);armsDress(arms,s,body.material.color);armsSit(arms,s,false);coat.userData.bx=coat.userData.bz=1;/* 09/12: đôi tay */
      const skis=SKR.g.clone();skis.traverse(o=>{if(o.material)o.material=o.material.clone()});skis.visible=false;g.add(skis);const tag=nameTag(clean(p.name));tag.position.y=2.8;g.add(tag);g.scale.setScalar(.85);g.visible=false;sc.add(g);
      const lap=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),L(s.lap(col)));lap.scale.set(.5,.16,.42);lap.position.set(0,.16,.12);lap.visible=false;g.add(lap);const legs=seatLegs(g),cv0=coat.visible;
      const sit=on=>{if(r.seated===on)return;r.seated=on;const k=on?-.55:0;body.position.y=1.05+k*.8;body.scale.y=on?.7:1;head.position.y=1.85+k;hat.position.y=1.9+k;pom.position.y=2.2+k;tag.position.y=2.8+k;s.up.position.y=k;s.low.visible=!on;coat.visible=on?false:cv0;lap.visible=legs.visible=on;armsSit(arms,s,on)};/* 29/11: khách khác đi cáp treo cũng ngồi ghế trong cabin */
      Object.assign(r,{g,skis,sit,seated:false,arms,coat,gs:null,key:sty+col+p.name})}
    function setPeople(list,me){if(me)S.me=me;S.people=list;const keep=new Set();
      for(const p of list){if(p.id===S.me)continue;keep.add(p.id);let r=S.remote.get(p.id);if(!r){r={x:NaN,tx:NaN,m:'w',t:0};S.remote.set(p.id,r)}r.p=p;if(r.key!==(p.sty||'robe')+(p.col||'#687b48')+p.name)build(r,p)}
      for(const [id,r] of S.remote)if(!keep.has(id))drop(id,r)}
    function drop(id,r){S.remote.delete(id);if(r.g){sc.remove(r.g);r.g.traverse(o=>{if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}}
    function clearRemotes(){for(const [id,r] of [...S.remote])drop(id,r);S.people=[]}
    const num=(v,a,b)=>{v=Number(v);return Number.isFinite(v)&&v>=a&&v<=b?v:null};
    function onXY(from,m){if(!from||from===S.me)return;const x=num(m.x,-260,260),z=num(m.z,-260,260);if(x==null||z==null)return;let r=S.remote.get(from);if(!r){r={x:NaN,tx:NaN,m:'w',t:0};S.remote.set(from,r)}
      r.tx=x;r.tz=z;r.ty=num(m.y,-20,140);r.ta=num(m.a,-20,20)||0;r.vx=num(m.vx,-12,12)||0;r.vz=num(m.vz,-12,12)||0;r.m=['w','k','s','g','sit'].includes(m.m)?m.m:'w';r.i=num(m.i,-1,5);r.o=num(m.o,-1e4,1e4);r.t=performance.now()}
    window.addEventListener('anyen-space-room',e=>{const m=e.detail||{};if(S.st==='in'&&m.k==='xy')onXY(String(m.from||''),m)});
    window.addEventListener('anyen-space-people',e=>{const d=e.detail||{};if(S.st!=='in'||d.id!==S.v)return;setPeople((d.list||[]).map(p=>Object.assign({},p,{name:clean(p.name)})),d.me);
      if(!S.greeted){S.greeted=true;const n=d.n||1;caption(S.v==='san_bang'?(n>1?'⛸ Trên sân đang có '+n+' người (gồm bạn). Mọi người tự lướt tránh nhau, cứ thong thả.':'⛸ Sân đang vắng, chỉ có bạn. Ai vào sau sẽ thấy bạn.'):(n>1?'⛷ Khu trượt tuyết đang có '+n+' khách (gồm bạn), tối đa 6. Mọi người thấy nhau và trượt lần lượt.':'⛷ Khu trượt tuyết đang chỉ có bạn. Khách khác lên sau sẽ thấy bạn, và trượt lần lượt.'),6500)}});
    window.addEventListener('anyen-space-result',e=>{const d=e.detail||{};if(d.id!==S.v||S.st!=='in')return;if(d.ok){S.me=d.me||S.me;return}
      if(d.reason==='full'){S.st='off';const v=S.v;setTimeout(()=>{if(!S.v||S.v===v)request(v,null)},2500)}else{S.st='solo';clearRemotes()}});

    // ---- xin chỗ / hàng chờ
    async function request(v,cb){if(S.v&&S.v!==v)leave(true);S.v=v;if(cb)S.cb=cb;clearTimeout(S.pollT);if(S.busy)return;S.busy=true;
      const c=await client();let r=null;if(c){try{r=await c.rpc('anyen_queue_enter',{p_venue:v,p_tab:window.anyenActivityLock?.tab||null})}catch(e){r={error:e}}}S.busy=false;
      if(S.v!==v)return;if(!c)return solo('guest');if(r.error)return solo(/anyen_queue_enter|schema cache|does not exist|PGRST202|42883/i.test(String(r.error.message||r.error.code||''))?'nosql':'error');
      const d=r.data||{};if(d.ok)return granted();if(d.reason==='wait')return waiting(d);solo(d.reason||'error')}
    function run(){const cb=S.cb;S.cb=null;if(cb)cb()}
    function solo(reason){S.st='solo';stopWatch();unpanel();if(reason==='guest'&&!S.noted.guest){S.noted.guest=1;setTimeout(()=>caption('Bạn đang trượt riêng · đăng nhập thành viên để thấy và trượt cùng những khách khác',5500),2200)}run()}
    function granted(){stopWatch();unpanel();S.st='in';S.greeted=false;emit('anyen-space',{space:'space:'+S.v});const o=outfit();S.outKey=o.sty+o.col;if(chat())chat().meta(o);run()}
    function waiting(d){S.st='wait';const pos=Math.max(1,d.pos|0),cap=d.capacity||VEN[S.v].cap;
      panel(S.v==='san_bang'?'⛸ Sân băng đang đủ <b>'+cap+' người</b> trượt. Bạn đứng <b>thứ '+pos+'</b> trong hàng chờ.<br>Đứng đây ngắm mọi người lướt, thở chậm theo nhịp trượt. Có chỗ là bạn tự vào sân.'
        :'⛷ Khu trượt tuyết đang đủ <b>'+cap+' khách</b> (6 cabin). Bạn đứng <b>thứ '+pos+'</b> trong hàng chờ ở ga dưới.<br>Ngắm cabin chậm rãi lên núi. Có cabin trống là bạn tự lên.');
      if(S.station){P.a=S.v==='san_bang'?Math.atan2(RINK.x-P.x,RINK.z-P.z):Math.atan2(LIFT[1][0]-P.x,LIFT[1][1]-P.z)}
      startWatch(S.v);S.pollT=setTimeout(()=>{if(S.st==='wait')request(S.v,null)},4000)}
    async function cancelWait(byUser){if(S.st!=='wait')return;clearTimeout(S.pollT);S.st='off';S.v=null;S.cb=null;stopWatch();clearRemotes();unpanel();
      if(byUser)caption('Không sao, lúc khác ghé lại nhé. Trong lúc này, thử hít một hơi thật sâu rồi thở ra chậm.',5000);const c=await client();if(c){try{await c.rpc('anyen_queue_leave')}catch(e){}}}
    function leave(quiet){clearTimeout(S.pollT);if(S.st==='wait'){cancelWait(false);return}if(S.st==='in'){if(S.skiRun||S.skiQ)meta({run:-1,q:-1});emit('anyen-space',{space:'xuyen'})}
      S.st='off';S.v=null;S.cb=null;S.skiQ=S.skiRun=S.skiReady=0;stopWatch();clearRemotes();unpanel()}
    const meta=o=>{if(chat())chat().meta(o)};
    // người đang chờ được nghe kênh của sân (không gửi gì) để thấy mọi người đang trượt
    async function startWatch(v){if(S.watch&&S.watch.v===v)return;stopWatch();const c=await client();if(!c||S.st!=='wait'||S.v!==v)return;
      const ch=c.channel('anyen:sp:'+v,{config:{private:true}}),w={v,ch,c};S.watch=w;
      ch.on('broadcast',{event:'room'},({payload:m})=>{if(S.watch===w&&m&&m.k==='xy')onXY(String(m.from||''),m)});
      ch.on('presence',{event:'sync'},()=>{if(S.watch!==w)return;const st=ch.presenceState()||{},list=[];for(const [k,a] of Object.entries(st)){const p=a&&a[0];if(!p)continue;
        list.push({id:k,name:clean(p.name),col:/^#[0-9a-f]{6}$/i.test(p.col||'')?p.col:null,sty:typeof p.sty==='string'?p.sty:null,q:+p.q||null,run:+p.run||null})}setPeople(list,null)});
      ch.subscribe()}
    function stopWatch(){const w=S.watch;S.watch=null;if(w){try{w.c.removeChannel(w.ch)}catch(e){}}}

    // ---- cổng: act() gọi trước khi bắt đầu trượt băng, lên cáp treo, trượt tuyết
    function gate(s){const v=VOF[s.id];if(!v||(v==='dinh_tuyet'&&!SKI_SHARED))return false;if(S.bypass){S.bypass=false;return false}
      if(S.v===v&&(S.st==='in'||S.st==='solo'))return s.id==='ski'&&S.st==='in'?skiGate(s):false;
      if(S.v===v&&S.st==='wait')return true;
      S.station=s;request(v,()=>{if(P.mode!=='walk'||Math.hypot(P.x-s.x,P.z-s.z)>6)return;near=s;act()});return true}
    // ---- trượt tuyết lần lượt: ai chờ ở cổng xuất phát trước thì trượt trước
    const runners=()=>others().filter(p=>p.run>0),order=()=>{const w=others().filter(p=>p.q>0).map(p=>[p.q,p.id]);if(S.skiQ)w.push([S.skiQ,S.me||'~']);return w.sort((a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:1))};
    function skiGate(s){if(!runners().length&&!others().some(p=>p.q>0)){S.skiRun=Date.now();meta({run:S.skiRun,q:-1});return false}
      S.station=s;S.skiQ=Date.now();S.skiReady=0;meta({q:S.skiQ});skiPanel();return true}
    function skiPanel(){const r=runners()[0],pos=order().findIndex(x=>x[0]===S.skiQ)+1;panel('⛷ Đường trượt mỗi lần một người.'+(r?' <b>'+clean(r.name)+'</b> đang trượt xuống.':'')+'<br>Bạn là người <b>thứ '+Math.max(1,pos)+'</b> chờ lượt, tới lượt bạn tự xuất phát. Trong lúc chờ, ngắm người trượt và thở ra thật chậm.')}
    function skiCancel(byUser){S.skiQ=0;S.skiReady=0;meta({q:-1});unpanel();if(byUser)caption('Bạn rời hàng chờ trượt tuyết. Nhà Ấm ngay bên cạnh nếu muốn ngồi uống một ly ấm.',5000)}
    function skiTickTurn(now){if(S.skiQ){const s=S.station;if(P.mode!=='walk'||P.dest||!s||Math.hypot(P.x-s.x,P.z-s.z)>6){skiCancel(false);return}
        const o=order();if(!runners().length&&o.length&&o[0][0]===S.skiQ){if(!S.skiReady)S.skiReady=now;else if(now-S.skiReady>900){S.skiQ=0;S.skiReady=0;S.skiRun=Date.now();meta({run:S.skiRun,q:-1});unpanel();caption('⛷ Tới lượt bạn. Thả lỏng đầu gối, thở ra và lướt xuống.',4000);S.bypass=true;near=s;act()}}else{S.skiReady=0;skiPanel()}}
      if(S.skiRun){if(P.mode!=='skirun'){S.skiRun=0;meta({run:-1});return}
        // hai người bấm xuất phát cùng một lúc: người bắt đầu sau quay lại đầu hàng chờ (chỉ xảy ra trong vài giây đầu)
        if(Date.now()-S.skiRun<4000){const c=runners().find(p=>p.run<S.skiRun||(p.run===S.skiRun&&p.id<S.me));if(c){const q=S.skiRun;S.skiRun=0;SKR.g.visible=false;me.remove(SKR.g);const s=STATIONS.find(o=>o.id==='ski');P.mode='walk';P.x=s.x;P.z=s.z;me.rotation.set(0,P.a,0);first=true;stopBtn.hidden=true;S.station=s;S.skiQ=q-1;S.skiReady=0;meta({run:-1,q:S.skiQ});skiPanel();caption('⛷ '+clean(c.name)+' vừa xuất phát trước bạn một chút. Bạn đứng đầu hàng, đợi một lát nhé.',5000)}}}}

    // ---- trên sân băng: tự lướt tránh nhau
    function avoid(x,z){let ax=0,az=0;const R=1.7;const push=(ox,oz)=>{const dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz);if(d>=R||d<1e-3)return;const k=(R-d)/R,ux=dx/d,uz=dz/d;ax+=ux*k*k*10;az+=uz*k*k*10;
        const tx=-uz,tz=ux,sg=Math.sign(SK.vx*tx+SK.vz*tz)||1;ax+=tx*sg*k*3;az+=tz*sg*k*3};
      for(const r of S.remote.values())if(r.m==='k'&&Number.isFinite(r.x))push(r.x,r.z);for(const g of SKATERS)if(g.visible&&(g.userData.k??1)>.5)push(g.position.x,g.position.z);return [ax,az]}
    function freeSpot(x,z){const taken=[...S.remote.values()].filter(r=>r.m==='k'&&Number.isFinite(r.x));if(!taken.length)return [x,z];const a0=Math.atan2(z-RINK.z,x-RINK.x),R=Math.hypot(x-RINK.x,z-RINK.z);
      for(let i=0;i<12;i++){const a=a0+(i%2?1:-1)*Math.ceil(i/2)*.28,px=RINK.x+Math.cos(a)*R,pz=RINK.z+Math.sin(a)*R;if(taken.every(r=>Math.hypot(r.x-px,r.z-pz)>2))return [px,pz]}return [x,z]}
    const realSkaters=()=>{let n=0;for(const r of S.remote.values())if(r.m==='k'&&Number.isFinite(r.x)&&r.g)n++;return n};
    function fade(g,want,dt){const u=g.userData;if(u.k==null)u.k=1;const k=u.k+(want-u.k)*Math.min(1,dt*1.6);if(Math.abs(k-u.k)<1e-4&&k===want)return;u.k=Math.abs(k-want)<.01?want:k;
      if(!u.mats){u.mats=[];g.traverse(o=>{if(o.material){o.material.transparent=true;u.mats.push(o.material)}})}for(const m of u.mats)m.opacity=u.k;g.visible=u.k>.02}

    // ---- mỗi khung hình
    let lastT=0;function tick(dt,t){const now=performance.now();
      if(S.st==='wait'){const s=S.station;if(P.mode!=='walk'||P.dest||(s&&Math.hypot(P.x-s.x,P.z-s.z)>6))cancelWait(false)}
      if(S.st==='in'){if(S.v==='san_bang'&&P.mode!=='skate')leave();else if(S.v==='dinh_tuyet'&&!TRIP.on)leave()}
      if(S.st==='solo'&&((S.v==='san_bang'&&P.mode!=='skate')||(S.v==='dinh_tuyet'&&!TRIP.on))){S.st='off';S.v=null}
      if(S.st==='in'&&S.v==='dinh_tuyet')skiTickTurn(now);
      // gửi vị trí của mình: 4 lần/giây khi đang chuyển động, 2,5 giây/lần khi đứng yên
      if(S.st==='in'&&chat()){const m=P.mode==='skate'?'k':P.mode==='skirun'?'s':P.mode==='gondola'?'g':P.mode==='sit'?'sit':'w',key=m+(P.x).toFixed(1)+(P.z).toFixed(1)+me.rotation.y.toFixed(1);
        if(now-S.lastSend>(key!==S.lastKey?240:2500)){const sdt=Math.max(.05,(now-S.pt)/1000),vx=S.pt?(P.x-S.px)/sdt:0,vz=S.pt?(P.z-S.pz)/sdt:0;S.lastSend=now;S.lastKey=key;S.px=P.x;S.pz=P.z;S.pt=now;const r=GOND.ride;
          chat().send({k:'xy',x:+P.x.toFixed(2),z:+P.z.toFixed(2),y:+me.position.y.toFixed(2),a:+me.rotation.y.toFixed(2),m,vx:+Math.max(-12,Math.min(12,vx)).toFixed(2),vz:+Math.max(-12,Math.min(12,vz)).toFixed(2),i:r?r.i:-1,o:+GOND.off.toFixed(4)})}
        if(now-S.outT>3000){S.outT=now;const o=outfit();if(o.sty+o.col!==S.outKey){S.outKey=o.sty+o.col;meta(o)}}}
      // khách khác: trượt mượt tới vị trí mới nhất (dự đoán theo vận tốc), không nhảy cóc
      let gondFollow=null;for(const r of S.remote.values()){const g=r.g;if(!g)continue;if(!Number.isFinite(r.tx)||now-r.t>30000){g.visible=false;continue}
        const age=Math.min(.5,(now-r.t)/1000);let px=r.tx+r.vx*age,pz=r.tz+r.vz*age;if(r.m==='k'){const d=Math.hypot(px-RINK.x,pz-RINK.z),R=RINK.rx-.9;if(d>R){px=RINK.x+(px-RINK.x)/d*R;pz=RINK.z+(pz-RINK.z)/d*R}}
        if(!Number.isFinite(r.x)){r.x=px;r.z=pz;r.a=r.ta}const k=1-Math.exp(-dt*7);r.x+=(px-r.x)*k;r.z+=(pz-r.z)*k;let da=r.ta-r.a;da=Math.atan2(Math.sin(da),Math.cos(da));r.a+=da*Math.min(1,dt*6);
        let y=r.m==='g'&&r.ty!=null?r.ty:groundY(r.x,r.z)+(r.m==='k'||r.m==='s'?.06:0);
        if(r.m==='g'&&r.i>=0&&r.o!=null&&P.mode!=='gondola'){gondFollow=r;const c=GOND.cabs[r.i];if(c){const cr=c.rotation.y;r.x=c.position.x+Math.sin(cr)*.36;r.z=c.position.z+Math.cos(cr)*.36;y=c.position.y+GOND.Y0+.45;r.a=cr+Math.PI;r.ta=r.a}}/* ngồi băng ghế đối diện chỗ mình, quay mặt vào trong */
         if(r.sit)r.sit(r.m==='g');
        const sp=Math.hypot(r.vx,r.vz);g.position.set(r.x,y,r.z);g.rotation.set(r.m==='k'?.12*Math.min(1,sp/2):r.m==='s'?-.06:0,r.a,r.m==='k'?Math.sin(t*2.2+r.tx)*.09*Math.min(1,sp/2):0);r.skis.visible=r.m==='s';g.visible=true}
      // ai đó đang đi cáp treo mà mình không đi: cáp chạy theo cabin của họ, thấy họ ngồi đúng trong cabin
      if(gondFollow){GOND.off+=(gondFollow.o-GOND.off)*Math.min(1,dt*4);GOND.place()}}
    let decT=0;function decor(){const nw=performance.now(),dt=decT?Math.min(.5,(nw-decT)/1000):0;decT=nw;/* đo theo giờ thật để máy chậm vẫn mờ dần đúng 1–2 giây */const free=Math.max(0,SKATERS.length-realSkaters());SKATERS.forEach((g,i)=>fade(g,i<free?1:0,dt));}
    return {walkers:()=>{const o=[];if(S.st==='in'||S.st==='wait')for(const r of S.remote.values())if(r.m==='w'&&r.g&&r.g.visible&&Number.isFinite(r.x))o.push([r.x,r.z]);return o},inVenue:()=>S.st==='in',remoteIds:()=>new Set(S.st==='in'||S.st==='wait'?S.remote.keys():[]),buildAvatar:build,waiting:()=>S.st==='wait'||!!S.skiQ,gate,tick,avoid,freeSpot,decor,leave,state:()=>({v:S.v,st:S.st,me:S.me,people:S.people.length,remote:[...S.remote.keys()],skiQ:S.skiQ,skiRun:S.skiRun,decor:SKATERS.map(g=>+(g.userData.k??1).toFixed(2))})};
  })();
  snowCleanup.push(()=>CUNG.leave(true));window.__cung=CUNG.state;
  // ---------- 29/11 (người dùng dặn): Trong Xứ Yên mọi người đều nhìn thấy nhau, trừ khi đang tham gia hoạt động ----------
  // Một kênh chung cho cả Xứ Yên (anyen:room:xuyen, Presence + Broadcast) như Sảnh chung của Rừng Yên; khách chưa đăng nhập cũng vào (phiên ẩn danh của multiplayer.js).
  // Đang đi bộ thì hiện với mọi người và thấy mọi người. Vào một hoạt động (ngồi, đi xe, trượt, đắp người tuyết, vào nhà…) thì tạm vắng: không hiện với người
  // đi bộ và không thấy họ; xong hoạt động thì hiện lại. Sân trượt băng và khu trượt tuyết giữ kênh riêng (9 người, 6 khách); ai đã ở đó thì không vẽ hai lần.
  // Không giới hạn số người vào kênh, nhưng chỉ vẽ tối đa 24 người gần mình nhất trong bán kính 110 m (dựng dần từng người) để điện thoại yếu vẫn mượt.
  // Nhân vật đặt thẳng vào cảnh, không thuộc ô bản đồ nào nên không ảnh hưởng cơ chế tải bản đồ theo từng khu. Chưa chạy SQL thì kênh chưa mở được: thử lại vài lần rồi thôi, không báo lỗi.
  const XUYEN=(()=>{const TOPIC='anyen:room:xuyen',MAXDRAW=24,NEAR=110;
    const S={c:null,ch:null,me:null,peers:new Map(),joined:false,fails:0,retry:0,lastSend:0,lastKey:'',px:0,pz:0,pt:0,away:null,outKey:'',beat:0,builds:0,lx:NaN,lz:NaN};
    const clean=n=>String(n||'Khách Làng Yên').replace(/[<>]/g,'').slice(0,24)||'Khách Làng Yên';
    const myName=()=>{try{return clean((JSON.parse(localStorage.getItem('yenGuestProfile17')||'{}')||{}).name)}catch(e){return 'Khách Làng Yên'}};
    const outfit=()=>{try{const o=JSON.parse(localStorage.getItem('xuyen-outfit')||'{}');return {sty:WEAR_STYLES.some(w=>w[0]===o.style)?o.style:'robe',col:/^#[0-9a-f]{6}$/i.test(o.color||'')?o.color:'#687b48'}}catch(e){return {sty:'robe',col:'#687b48'}}};
    const isAway=()=>P.mode!=='walk'||CUNG.inVenue()||(TRIP.on&&!SKI_SHARED)/* hành trình trượt tuyết đang là hoạt động riêng */;
    const num=(v,a,b)=>{v=Number(v);return Number.isFinite(v)&&v>=a&&v<=b?v:null};
    function payload(){const o=outfit();return {name:myName(),col:o.col,sty:o.sty,away:isAway()?1:0,x:+P.x.toFixed(1),z:+P.z.toFixed(1),a:+me.rotation.y.toFixed(2)}}
    function track(){if(!S.ch||!S.joined)return;const p=payload();S.away=!!p.away;S.outKey=p.sty+p.col+p.name;S.beat=performance.now();S.ch.track(p).catch(()=>{})}
    async function join(){if(S.ch||!run)return;let c=null;try{c=typeof window.anyenAuthClient==='function'?await window.anyenAuthClient():null}catch(e){}if(!c||!run||S.ch)return;
      let uid=null;try{const {data}=await c.auth.getSession();uid=data&&data.session&&data.session.user&&data.session.user.id}catch(e){}if(!uid||!run||S.ch)return;
      S.c=c;S.me=uid;const ch=c.channel(TOPIC,{config:{private:true,presence:{key:uid},broadcast:{self:false}}});S.ch=ch;
      ch.on('presence',{event:'sync'},()=>{if(S.ch===ch)sync(ch.presenceState()||{})});
      ch.on('broadcast',{event:'mv'},({payload:m})=>{if(S.ch===ch&&m)onMove(m)});
      ch.on('broadcast',{event:'gs'},({payload:m})=>{if(S.ch!==ch||!m)return;const r=S.peers.get(String(m.id||''));if(r&&GEST_T[m.k])r.gs={kind:m.k,start:performance.now()}});/* 09/12: cử chỉ của người khác */
      ch.subscribe(st=>{if(S.ch!==ch)return;if(st==='SUBSCRIBED'){S.joined=true;S.fails=0;track()}
        else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){S.joined=false;if(++S.fails<=4){clearTimeout(S.retry);S.retry=setTimeout(()=>{leave();join()},4000*S.fails)}}})}
    function leave(){clearTimeout(S.retry);const ch=S.ch,c=S.c;S.ch=null;S.joined=false;if(ch){try{ch.untrack()}catch(e){}try{c.removeChannel(ch)}catch(e){}}for(const id of [...S.peers.keys()])drop(id)}
    function sync(st){const seen=new Set();for(const [k,arr] of Object.entries(st)){if(k===S.me)continue;const p=arr&&arr[0];if(!p)continue;seen.add(k);let r=S.peers.get(k);if(!r){r={x:NaN,tx:NaN,t:0,vx:0,vz:0};S.peers.set(k,r)}
        r.p={id:k,name:clean(p.name),col:/^#[0-9a-f]{6}$/i.test(p.col||'')?p.col:'#687b48',sty:WEAR_STYLES.some(w=>w[0]===p.sty)?p.sty:'robe'};r.away=p.away===1;
        const x=num(p.x,-260,260),z=num(p.z,-260,260);if(x!=null&&z!=null&&(!r.t||performance.now()-r.t>8000)){r.tx=x;r.tz=z;r.ta=num(p.a,-20,20)||0;r.vx=r.vz=0;r.t=performance.now()}}
      for(const id of [...S.peers.keys()])if(!seen.has(id))drop(id)}
    function onMove(m){const r=S.peers.get(String(m.id||''));if(!r)return;const x=num(m.x,-260,260),z=num(m.z,-260,260);if(x==null||z==null)return;r.tx=x;r.tz=z;r.ta=num(m.a,-20,20)||0;r.vx=num(m.vx,-12,12)||0;r.vz=num(m.vz,-12,12)||0;r.t=performance.now()}
    function drop(id){const r=S.peers.get(id);S.peers.delete(id);if(r&&r.g){sc.remove(r.g);r.g.traverse(o=>{if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}})}}
    // 29/11 (người dùng dặn): không để người đè lên nhau. Đi bộ tới gần người khác thì tự lướt tránh êm (đẩy nhẹ khi dưới 1,5 m, vòng sang bên, không bao giờ sát dưới 0,9 m),
    // và mỗi khi được đưa tới một chỗ (trước gian hàng, nút Hội chợ, Bản đồ, rời hoạt động, xuống xe…) mà chỗ đó đã có người thì tự đứng sang chỗ trống gần nhất.
    function others(){const o=[];if(!isAway())for(const [id,r] of S.peers)if(!r.away&&r.g&&r.g.visible)o.push([r.x,r.z]);for(const q of CUNG.walkers())o.push(q);return o}
    const freeAt=(x,z,o)=>o.every(q=>Math.hypot(q[0]-x,q[1]-z)>1.05)&&!blocked(x,z)&&!onSki(x,z,.3);
    function freeNear(x,z){const o=others();if(!o.length||o.every(q=>Math.hypot(q[0]-x,q[1]-z)>1.05))return null;
      for(const r of [1.3,1.9,2.5,3.2,4])for(let i=0;i<12;i++){const a=i/12*Math.PI*2+r,cx=x+Math.cos(a)*r,cz=z+Math.sin(a)*r;if(freeAt(cx,cz,o))return [cx,cz]}return null}
    function personal(dt){if(P.mode!=='walk'){S.lx=NaN;return}const jump=Math.hypot(P.x-S.lx,P.z-S.lz);
      if(!(jump<1.2)){const f=freeNear(P.x,P.z);if(f){P.x=f[0];P.z=f[1]}}/* vừa được đưa tới chỗ mới */
      else{const o=others();let ax=0,az=0;const R=1.5,mx=P.x-S.lx,mz=P.z-S.lz;for(const q of o){const dx=P.x-q[0],dz=P.z-q[1],d=Math.hypot(dx,dz);if(d>=R||d<1e-3)continue;const k=(R-d)/R,ux=dx/d,uz=dz/d;ax+=ux*k*5;az+=uz*k*5;const tx=-uz,tz=ux,sg=Math.sign(mx*tx+mz*tz)||(dx*tz-dz*tx>0?1:-1);ax+=tx*sg*k*3.2;az+=tz*sg*k*3.2;if(d<.9){const push=(.9-d)*.5;if(!blocked(P.x+ux*push,P.z+uz*push)){P.x+=ux*push;P.z+=uz*push}}}
        if(ax||az){const nx=P.x+ax*dt,nz=P.z+az*dt;if(!blocked(nx,nz)&&!onSki(nx,nz,.3)){P.x=nx;P.z=nz}}}
      S.lx=P.x;S.lz=P.z}
    function tick(dt,t){personal(dt);if(!S.ch)return;const now=performance.now(),away=isAway();
      if(S.joined){const o=outfit();if(away!==S.away||o.sty+o.col+myName()!==S.outKey||now-S.beat>20000)track();
        // đi bộ: gửi vị trí 4 lần/giây khi đang đi, 3 giây/lần khi đứng yên
        if(!away){const key=P.x.toFixed(1)+P.z.toFixed(1)+me.rotation.y.toFixed(1);if(now-S.lastSend>(key!==S.lastKey?250:3000)){const sdt=Math.max(.05,(now-S.pt)/1000),vx=S.pt?(P.x-S.px)/sdt:0,vz=S.pt?(P.z-S.pz)/sdt:0;S.lastSend=now;S.lastKey=key;S.px=P.x;S.pz=P.z;S.pt=now;
          S.ch.send({type:'broadcast',event:'mv',payload:{id:S.me,x:+P.x.toFixed(2),z:+P.z.toFixed(2),a:+me.rotation.y.toFixed(2),vx:+Math.max(-12,Math.min(12,vx)).toFixed(2),vz:+Math.max(-12,Math.min(12,vz)).toFixed(2)}}).catch(()=>{})}}}
      // chọn người để vẽ: đang đi bộ, chưa có ở sân băng / khu trượt tuyết, gần nhất trong 110 m, tối đa 24
      const skip=CUNG.remoteIds(),list=[];if(!away)for(const [id,r] of S.peers){if(r.away||skip.has(id)||!Number.isFinite(r.tx))continue;const d=Math.hypot(r.tx-P.x,r.tz-P.z);if(d<NEAR)list.push([d,id,r])}
      list.sort((a,b)=>a[0]-b[0]);const show=new Set(list.slice(0,MAXDRAW).map(x=>x[1]));let built=0;
      for(const [id,r] of S.peers){if(!show.has(id)){if(r.g)r.g.visible=false;continue}
        if(!r.g||r.key!==r.p.sty+r.p.col+r.p.name){if(built>=1)continue;built++;CUNG.buildAvatar(r,r.p)}/* dựng mỗi khung một người cho khỏi khựng */
        const age=Math.min(.5,(now-r.t)/1000),px=r.tx+r.vx*age,pz=r.tz+r.vz*age;if(!Number.isFinite(r.x)||Math.hypot(px-r.x,pz-r.z)>25){r.x=px;r.z=pz;r.a=r.ta}
        const k=1-Math.exp(-dt*7);r.x+=(px-r.x)*k;r.z+=(pz-r.z)*k;let da=r.ta-r.a;da=Math.atan2(Math.sin(da),Math.cos(da));r.a+=da*Math.min(1,dt*6);
        const sp=Math.hypot(r.vx,r.vz),mv=sp>.3&&now-r.t<1500;r.g.position.set(r.x,groundY(r.x,r.z)+(mv?Math.abs(Math.sin(t*8+r.tx))*.04:0),r.z);r.g.rotation.set(0,r.a,0);if(r.skis)r.skis.visible=false;r.g.visible=true;if(r.arms&&!r.seated&&!poseArms(r.arms,r.g,dt,now,mv?sp:0,null,r.gs,r.coat))r.gs=null}}
    const onPause=()=>leave(),onResume=()=>{if(run)join()};window.addEventListener('anyen-lock-paused',onPause);window.addEventListener('anyen-lock-resumed',onResume);snowCleanup.push(()=>{window.removeEventListener('anyen-lock-paused',onPause);window.removeEventListener('anyen-lock-resumed',onResume)});
    join();
    function nearest(x,z,R){let best=null,bd=R;for(const r of S.peers.values()){if(!r.g||!r.g.visible)continue;const d=Math.hypot(r.x-x,r.z-z);if(d<bd&&d>.3){bd=d;best=[r.x,r.z]}}if(!best)for(const q of CUNG.walkers()){const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd&&d>.3){bd=d;best=q}}return best}
    function gesture(k){if(S.ch&&S.joined&&!isAway())S.ch.send({type:'broadcast',event:'gs',payload:{id:S.me,k}}).catch(()=>{})}
    return {tick,leave,nearest,gesture,state:()=>({joined:S.joined,me:S.me,away:S.away,peers:S.peers.size,drawn:[...S.peers.values()].filter(r=>r.g&&r.g.visible).length})};
  })();
  snowCleanup.push(()=>XUYEN.leave());window.__xuyen=XUYEN.state;window.__snowMode=()=>P.mode;snowCleanup.push(()=>{window.__snowMode=null});
  /* 05/12 (người dùng dặn): bảng chữ i chỉ ra việc làm được ngay lúc này ở Xứ Yên, theo việc đang làm và những nơi gần chỗ đang đứng (js/yen-info.js đọc window.YenNow.snow) */
  {const Y=window.YenNow=window.YenNow||{},vis=el=>el&&!el.hidden&&el.offsetParent?el.textContent.trim().replace(/\s+/g,' '):'';
    const nearList=()=>{const L=[];for(const q of STATIONS){if(/^(isle|bridge|isteps|ski|gondola_dn)$/.test(q.id))continue;L.push([q.id,q.label,q.x,q.z])}
      for(const b of BOOTHS)if(b.th)L.push(['booth_'+b.th,'🎪 Ghé gian '+((BINTRO[b.th]||{}).name||'hàng'),b.x,b.z]);
      if(!SR.on&&!SR.ret)L.push(['gift','🎅 Lên xe ông già Noel đi trao quà',santaG.position.x,santaG.position.z]);
      return L.map(q=>[...q,Math.hypot(q[2]-P.x,q[3]-P.z)]).filter(q=>q[4]<70).sort((a,b)=>a[4]-b[4]).slice(0,4)};
    Y.snow=()=>{const m=P.mode,g=[],ex=vis(stopBtn),far=vis(farBtn);let t='Xứ Yên';
      if(m==='walk'){
        if(FEED.on){t='🦌 Cho tuần lộc ăn';g.push(FEED.hold?'Chạm một chú tuần lộc để đưa nắm rêu trên tay':'Chạm thùng rêu để lấy thêm một nắm')}
        else if(treeView&&!wishEl.hidden){t=treeView==='greet'?'🎄 Cây thông lời chúc':'🌟 Cây thông ước nguyện';g.push('Viết vài chữ vào ô nếu muốn, không vội','Chạm một lời ở bảng để treo lên cây','Bấm Thôi nếu chưa muốn treo')}
        else if(boothView&&(!baEl.hidden||boothView.keep)){t='🎪 Gian '+((BINTRO[boothView.th]||{}).name||'hàng');const h=baEl.hidden?null:baEl.querySelector('.ba-tap');g.push(h?h.textContent.replace(/^👆\s*/,''):'Chạm vào quầy, chiếc lá hay xấp thẻ để làm tiếp','Bấm ✕ trên bảng hoặc chạm mặt tuyết để dạo tiếp')}
        else{const a=vis(actBtn);if(a)g.push('Bấm nút «'+a+'» ở phía dưới để bắt đầu');
          for(const [id,label,,,d] of nearList()){if(near&&near.id===id&&a)continue;g.push(label+' · cách chừng '+Math.max(1,Math.round(d))+' m: chạm vào đó để đi tới'+(d<ARRIVE_R+2?', chạm lần nữa để bắt đầu':ONE_TAP.includes(id)?'':', tới nơi chạm lần nữa để bắt đầu'))}
          g.push('Chạm mặt tuyết để đi tới chỗ đó','Bấm 🧭 Hoạt động hoặc 🗺 Bản đồ để tới nơi xa hơn');if(TRIP.on)g.push('Bấm 🏔 Rời khu trượt tuyết để về làng')}}
      else if(m==='sit'){const S=P.sitAt||{};
        if(S.stage){t='🎵 Sân khấu';g.push(stEl.hidden?'Bấm 🎼 Đổi bài để chọn bài khác':'Chạm một bài ở bảng phía dưới','Ngồi nghe, thả lỏng vai, gõ nhẹ ngón tay theo nhịp')}
        else if(S.cup){t='☕ Ly ấm trên đỉnh núi';g.push('Uống từng ngụm nhỏ, nhìn xuống cả Xứ Yên','Kéo để nhìn quanh')}
        else{t='🔥 Bên bếp lửa';g.push(wishEl.hidden?'Hơ tay bên lửa, thở ra thật dài':'Viết điều muốn buông nếu muốn, rồi chạm một điều ở bảng để thả vào lửa')}}
      else if(m==='build'&&myMan){t='⛄ Đắp người tuyết';const n=myMan.stack.length;if(myMan.fin!=null)g.push('Người tuyết đã xong, ngắm thành quả một chút');else{if(n<BSTEP.length)g.push('Bước '+(n+1)+'/8: chạm chọn '+BSTEP[n][1]+' trên bãi');if(n)g.push('Bấm ↶ Chọn lại để đổi món vừa chọn');if(n>=3)g.push('Bấm ✓ Xong khi bạn ưng ý')}}
      else if(m==='santa'){t='🎅 Xe ông già Noel';g.push(SR.wait?'Chạm một lời chúc ở bảng, hoặc chạm ống khói để thả quà (6 giây chưa chọn thì ông chọn giúp)':'Ngồi yên ngắm làng, xe tự bay tới nhà kế tiếp')}
      else if(m==='husky'){t='🐕 Xe husky';g.push('Ngồi yên, thở chậm, ngắm rừng thông','Kéo để nhìn quanh')}
      else if(m==='sled'){t='🛷 Xe trượt trên hồ băng';g.push('Xe chạy vòng sát bờ hồ, cứ ngồi ngắm','Chạm vào bờ chỗ bạn thích để xe ghé vào')}
      else if(m==='skate'){t='⛸ Sân băng';g.push('Chạm mặt băng để lướt tới đó','Lướt dài, thở dài, để cơ thể tự cân bằng')}
      else if(m==='carousel'){t='🎠 Vòng ngựa gỗ';g.push('Ngồi yên nghe nhạc hộp, nhìn đèn lướt qua','Vuốt để đổi góc nhìn')}
      else if(m==='wheel'||m==='gondola'){t=m==='wheel'?'🎡 Vòng quay':'🚡 Cáp treo';g.push('Kéo ngang để ngắm quanh')}
      else if(m==='skirun'){t='⛷ Trượt tuyết';g.push('Thả lỏng đầu gối, để dốc tuyết đưa mình xuống','Thở ra ở mỗi khúc cua')}
      else if(m==='bridge'){t='🌉 Trên cầu';g.push('Chạm chỗ khác trên cầu để đi tới đó','Chạm bờ hay đảo để rời cầu')}
      else if(m==='aurora'||m==='stars'){t='✨ Ngắm trời đêm';g.push('Kéo để nhìn quanh bầu trời','Đếm mười hơi thở chậm')}
      else if(m==='kota'){t='🏡 Trong nhà';const R=RM||{};g.push(R.sit>=0?'Đang ngồi: thả lỏng, nghe tiếng lửa và nhìn quanh':'Chạm ghế, bồ đoàn hay đệm để ngồi xuống','Chạm đồ vật trong nhà để xem hoặc dùng','Chạm sàn để đi tới chỗ đó');const pk=[...box.querySelectorAll('.sn-wish')].find(e=>!e.hidden&&e.querySelector('.wr button'));if(pk)g.unshift('Chạm một lựa chọn ở bảng phía dưới')}
      if(far)g.push('Bấm «'+far+'» để đổi góc nhìn');if(ex&&m!=='walk')g.push('Bấm «'+ex+'» ở phía dưới khi muốn rời');else if(ex)g.push('Bấm «'+ex+'» khi muốn thôi');
      return {t,g}};
    snowCleanup.push(()=>{Y.snow=null})}
  let auroraT=0,carT=0,wheelT=0;/* đồng hồ riêng: ngựa gỗ, đu quay, cực quang chỉ chạy khi có người chơi */
  const loop=()=>{if(!run)return;requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.05,(now-tl)/1000),wdt=Math.min(.1,(now-tl)/1000)/* 01/12: thời gian thật cho việc đi bộ, điện thoại ít khung hình (dưới 20 hình/giây) vẫn đi đúng tốc độ thay vì chậm lại */;tl=now;const t=now/1000;if(AR.off){const o=AR.off;me.rotation.x-=o.x;me.rotation.y-=o.y;me.rotation.z-=o.z;me.position.x-=o.px;me.position.y-=o.py;me.position.z-=o.pz;AR.off=null}me.rotation.order='XYZ';/* 09/12: gỡ phần cử chỉ của khung trước rồi mới tính tiếp */if((P.mode==='kota'&&RM===GI)||P.mode==='aurora')auroraT+=dt;U.time.value=auroraT;/* 29/11 tối (người dùng dặn): cực quang đứng yên, chỉ chuyển động khi ngồi trong lều kính ngắm trời */U.camP.value.copy(cam.position);
    // đàn husky và xe trượt chạy vòng (kể cả khi không ngồi trên xe)
    if(P.mode==='husky'||HK.run){HK.d+=dt*6.5;if(HK.d>=HK.len){HK.d=0;HK.run=false;if(P.mode==='husky'){stand(true)}}}const [hx,hz,hr]=along(HL,false,HK.d/HK.len);huskyG.position.set(hx,H(hx,hz),hz);{let dr=hr-huskyG.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));huskyG.rotation.y+=dr*Math.min(1,dt*3)}/* xe chạy hết vòng thì về trại; khách xuống giữa đường thì đàn chó tự chạy tiếp về trại */
    dogs.forEach((d,i)=>{d.position.y=P.mode==='husky'?Math.abs(Math.sin(t*9+i))*.08:0});
    sledTick(dt);santaTick(dt);if(santaGlow)santaGlow.visible=santaG.position.y-H(santaG.position.x,santaG.position.z)<.6;/* ánh ấm dưới xe chỉ khi xe đỗ trên tuyết */feedTick(dt);fxTick(dt);fxClock+=dt;if(fxClock>.22){fxClock=0;if(cup.visible)puff(cup.position.x+(Math.random()-.5)*.05,cup.position.y+.1,cup.position.z+(Math.random()-.5)*.05,{r:.05,vy:.3,life:2,g:1.7});if(TI.medit&&P.mode==='kota'&&RM===TI)puff(TI.x+(Math.random()-.5)*.04,TI.y+.86,TI.z-.05,{r:.015,vy:.4,vx:Math.sin(t*.7)*.06,life:2.6,g:1.25})}
    skatersTick(t);singerTick(t);tripTick();CUNG.tick(dt,t);CUNG.decor(dt);XUYEN.tick(dt,t);if(P.mode==='carousel')carT+=dt;carousel.rotation.y=-carT*.18;/* 29/11 tối (người dùng dặn): ngựa gỗ, đu quay đứng yên khi trống, chỉ quay khi khách lên chơi */if(carOn&&P.mode!=='carousel')carShow(false);/* rời vòng ngựa gỗ bằng bất cứ đường nào: tắt nhạc thiếu nhi, cất nút *//* 29/11: quay theo hướng đầu ngựa, ngựa đi tới chứ không đi lùi */for(const h of horses)h.position.y=1.7+Math.sin(carT*1.6+h.userData.ph)*.35;if(P.mode==='wheel')wheelT+=dt;wheel.rotation.z=-wheelT*.08;for(const g of gondolas){const a=g.userData.a;g.position.set(Math.cos(a)*WR,Math.sin(a)*WR,0);g.rotation.z=wheelT*.08}gondSync(P.mode==='wheel'&&!farView);if(fireFl&&Math.hypot(P.x-FIRE2.x,P.z-FIRE2.z)<10){/* lửa trại chỉ bập bùng khi nhân vật trong 10 m */fireFl.scale.set(1+Math.sin(t*13)*.08,1+Math.sin(t*7.3)*.18,1+Math.cos(t*11)*.08);fireLight.intensity=12+Math.sin(t*9)*2+Math.sin(t*23)*1.2}
    if(P.mode==='walk'){let mvx=0,mvz=0;if(keys.size){const f=(keys.has('f')?1:0)-(keys.has('b')?1:0),s=(keys.has('r')?1:0)-(keys.has('l')?1:0),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);mvx=-sy*f+cy*s;mvz=-cy*f-sy*s;P.pfFor=null}
      else if(P.dest){if(P.pfFor!==P.dest){P.pfFor=P.dest;const r=xyRoute(P.x,P.z,P.dest.x,P.dest.z);P.wp=r?r.wp:[];P.wpEnd=!!(r&&r.end)}/* điểm rẽ của đường vòng, hết điểm rẽ mà đích nằm trong vật cản thì dừng ở chỗ trống gần nhất */
        let gx=P.dest.x,gz=P.dest.z,last=true;while(P.wp.length){const w=P.wp[0];if(Math.hypot(w[0]-P.x,w[1]-P.z)<(P.wp.length>1||!P.wpEnd?.35:.15)){P.wp.shift();continue}gx=w[0];gz=w[1];last=false;break}
        if(last&&P.wpEnd){P.wpEnd=false;P.dest=null}else{const dx=gx-P.x,dz=gz-P.z,d=Math.hypot(dx,dz);if(P.pfG!==gx+gz*1e3){P.pfG=gx+gz*1e3;P.pfD=d;P.pfT=0}else if(d<P.pfD-.08){P.pfD=d;P.pfT=0}else if((P.pfT+=wdt)>1.2){P.pfT=0;P.pfG=null;if(last){if(d<1.5)P.dest=null}else P.wp.shift()}/* 1,2 giây không lại gần hơn (bị xe, chó, người chắn): bỏ qua điểm rẽ đó; đã sát đích thì coi như tới */
          if(P.dest&&d<.15){if(last)P.dest=null}else if(P.dest){mvx=dx/d;mvz=dz/d}}}
      if(mvx||mvz){const l=Math.hypot(mvx,mvz),spd=(P.dest&&Math.hypot(P.dest.x-P.x,P.dest.z-P.z)>30?6.5:3.5)*wdt;/* 01/12 (người dùng báo đi hơi chậm): gần 2.6 → 3.5, xa hơn 30 m 6 → 6.5 m/giây */mvx/=l;mvz/=l;let nx=P.x+mvx*spd,nz=P.z+mvz*spd;
        const c0=hitC(nx,nz),esc=c0&&Math.hypot(P.x-c0[0],P.z-c0[1])<c0[2]&&Math.hypot(nx-c0[0],nz-c0[1])>Math.hypot(P.x-c0[0],P.z-c0[1]);/* đang kẹt trong vật cản thì cho bước ra */
        if(c0&&!esc){const c=c0;const ox=P.x-c[0],oz=P.z-c[1],ol=Math.hypot(ox,oz)||1,tx=-oz/ol,tz=ox/ol,sg=Math.sign(tx*mvx+tz*mvz)||1;nx=P.x+tx*sg*spd;nz=P.z+tz*sg*spd;if(blocked(nx,nz)){nx=P.x;nz=P.z;P.dest=null;if(P.autoAct==='isle'){P.autoAct=null;near=STATIONS.find(o=>o.id==='isle');act()}}}/* ụ đá sau gốc thông trên đảo: vướng cây thì ngồi luôn */
        if(P.autoAct==='isle'&&P.dest){P.stk=Math.hypot(nx-P.x,nz-P.z)<spd*.35?(P.stk||0)+dt:0;if(P.stk>.7){P.stk=0;P.dest=null;P.autoAct=null;near=STATIONS.find(o=>o.id==='isle');act()}}/* bị gốc thông chắn quanh ụ đá: đứng khựng một lúc thì ngồi luôn */if(P.mode==='walk'&&Math.hypot(nx,nz)<230){P.x=nx;P.z=nz}P.a=Math.atan2(mvx,mvz);/* camera không tự xoay theo lúc đi; chỉ đặt lại một lần về sau lưng khi bấm điểm đến mới (P.camAim), vẫn trượt theo để giữ nhân vật giữa, 1/3 dưới */me.position.y=groundY(P.x,P.z)+Math.abs(Math.sin(t*8))*.04}else me.position.y=groundY(P.x,P.z);
      me.position.x=P.x;me.position.z=P.z;let da=P.a-me.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));me.rotation.y+=da*Math.min(1,dt*10);
      if(P.camAim!=null){follow(P.camAim,dt,3);let d=P.camAim+Math.PI-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<.03||pts.size)P.camAim=null}
      near=null;for(const s of STATIONS)if(!s.tapOnly&&Math.hypot(s.x-P.x,s.z-P.z)<4.2){near=s;break}actBtn.hidden=!near||tapObj(near.id)||treeView||!baEl.hidden||CUNG.waiting();if(near)actBtn.textContent=near.label;
      if(P.arrive&&!P.dest){const so=STATIONS.find(o=>o.id===P.arrive),pm=PROX.find(m=>m.userData.st===P.arrive&&(P.arrive!=='aurora'||m.userData.ig===GI.k));/* ba lều kính cùng mã 'aurora': quay mặt về đúng lều vừa chạm */P.arrive=null;if(so&&Math.hypot(so.x-P.x,so.z-P.z)<ARRIVE_R){if(pm)P.a=Math.atan2(pm.position.x-P.x,pm.position.z-P.z);caption('👆 Chạm lần nữa vào '+(so.id.startsWith('booth_')?'gian hàng':so.id==='skate'?'cổng sân băng':so.id==='wtree'?'đế cây':so.id==='ski'?'cổng xuất phát':'đây')+' để bắt đầu · '+so.label,5000)}}/* 29/11 (người dùng dặn): tới trước cửa, trước gian thì dừng, chờ chạm lần nữa */
      if(P.autoAct&&!P.dest){const id=P.autoAct;P.autoAct=null;if(id==='deerfeed'){if(FEED.hold&&atBin())feedGive(FEED.tgt)}else if(id==='sledpick'){const so=sledPick;if(so&&so.st==='park'&&!so.rider&&Math.hypot(so.g.position.x-P.x,so.g.position.z-P.z)<4.5)sledBoard(so)}else{const so=STATIONS.find(o=>o.id===id);if(so&&so.tapOnly&&Math.hypot(so.x-P.x,so.z-P.z)<1.5){near=so;act()}else if(near&&near.id===id)act()}}/* đã bấm vào đồ vật: tới nơi là bắt đầu luôn */
      tgt.set(P.x,me.position.y+1.5,P.z)}
    else if(P.mode==='husky'){/* 29/11 (người dùng dặn): ngồi trên đệm ghế đỏ của xe, không đứng */me.position.copy(huskyG.position).add(_v.set(0,.38,-.38).applyAxisAngle(_v2.set(0,1,0),huskyG.rotation.y));me.rotation.set(0,huskyG.rotation.y,0);tgt.set(me.position.x,me.position.y+1.4,me.position.z);P.x=me.position.x;P.z=me.position.z}
    else if(P.mode==='santa'){me.position.copy(santaG.position).add(_v.set(.45,1.05,-.2).applyEuler(santaG.rotation));me.rotation.set(santaG.rotation.x,santaG.rotation.y,0);tgt.set(me.position.x,me.position.y+1.4,me.position.z);if(SR.wait){const c=SR.stops[SR.leg-1];if(c)tgt.set(c.x*.75+me.position.x*.25,c.y+.4,c.z*.75+me.position.z*.25)}P.x=me.position.x;P.z=me.position.z}
    else if(P.mode==='sled'&&mySled){const g=mySled.g;me.position.copy(g.position).add(_v.set(0,.5,mySled.seatZ).applyAxisAngle(_v2.set(0,1,0),g.rotation.y));me.rotation.set(0,g.rotation.y,0);tgt.set(me.position.x,me.position.y+1.4,me.position.z);P.x=me.position.x;P.z=me.position.z}
    else if(P.mode==='carousel'){P.ride+=dt;const h0=horses[1],w=h0.userData.q-carousel.rotation.y;me.position.set(CAR.x+Math.cos(w)*h0.userData.r,carousel.position.y+h0.position.y+CAR_SEAT,CAR.z+Math.sin(w)*h0.userData.r);me.rotation.set(0,-w,0);tgt.set(me.position.x,me.position.y+1,me.position.z);P.x=me.position.x;P.z=me.position.z;if(P.ride>60)stand()}/* 29/11: ngồi trên yên con ngựa vòng ngoài, quay mặt theo đầu ngựa */
    else if(P.mode==='bridge'){const B=BRG;if(keys.size){const f=(keys.has('f')?1:0)-(keys.has('b')?1:0),dd=-(Math.sin(P.yaw)*B.dx+Math.cos(P.yaw)*B.dz)>=0?1:-1;if(f){P.pend=null;P.bqT=P.bq+f*dd*3}}/* phím mũi tên: đi tới, lùi dọc cầu theo hướng camera */
      const dq=P.bqT-P.bq,mv=Math.abs(dq)>1e-3,sp=2.6*dt;if(mv){const sg=Math.sign(dq);P.bq=Math.abs(dq)>sp?P.bq+sg*sp:P.bqT;P.a=Math.atan2(B.dx*sg,B.dz*sg)}const q=Math.max(0,Math.min(B.len,P.bq));P.x=B.ax+B.dx*P.bq;P.z=B.az+B.dz*P.bq;const gy=P.bq<0||P.bq>B.len?groundY(P.x,P.z):B.yAt(q)+.1;me.position.set(P.x,Math.max(gy,groundY(P.x,P.z))+(mv?Math.abs(Math.sin(t*8))*.04:0),P.z);let da=P.a-me.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));me.rotation.y+=da*Math.min(1,dt*10);tgt.set(P.x,me.position.y+1.5,P.z);
      if(!mv&&(P.bq<0||P.bq>B.len)){P.mode='walk';P.dest=null;if(P.pend){P.dest=P.pend.dest;P.autoAct=P.pend.autoAct;P.arrive=P.pend.arrive;P.pend=null}}}/* 29/11 (người dùng dặn): đi trên mặt cầu theo độ cong vòm tới đúng chỗ đã chạm rồi đứng đó; chạm chỗ khác ngoài cầu thì đi về đầu cầu gần chỗ đó, xuống cầu rồi đi tiếp */
    else if(P.mode==='skirun'){const vm=6.5,left=SKIL-SKR.s;SKR.v=Math.min(vm,SKR.v+dt*1.6);if(left<14)SKR.v=Math.max(1,Math.min(SKR.v,left*.48));SKR.s+=SKR.v*dt;const [x,z,a]=skiAt(SKR.s),[,,a2]=skiAt(SKR.s+3),k=Math.atan2(Math.sin(a2-a),Math.cos(a2-a)),lat=Math.sin(SKR.s*.17)*1.4;P.x=x+Math.cos(a)*lat;P.z=z-Math.sin(a)*lat;P.a=a;me.position.set(P.x,H(P.x,P.z)+.08,P.z);me.rotation.set(-.06,a,Math.max(-.22,Math.min(.22,-k*.8)));tgt.set(P.x,me.position.y+1.4,P.z);follow(a,dt,2);if(SKR.s>=SKIL-.3)stand()}/* trượt tuyết: êm, tối đa 6,5 m/s (29/11: nhanh hơn chút), chậm dần cuối dốc, tới chân núi tự dừng */
    else if(P.mode==='gondola'){const r=GOND.ride;if(r){r.t+=dt;const k=Math.min(1,r.t/r.T),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;GOND.off=r.o0+e;GOND.place();const c=GOND.cabs[r.i],cr=c.rotation.y;me.position.set(c.position.x-Math.sin(cr)*.36,c.position.y+GOND.Y0+.45,c.position.z-Math.cos(cr)*.36);me.rotation.set(0,cr,0);me.visible=farView;tgt.set(me.position.x,me.position.y+.8,me.position.z);P.x=c.position.x;P.z=c.position.z;if(k>=1)stand()}}/* đi cáp treo: cáp chỉ chạy khi có khách, tới ga tự bước ra */
    else if(P.mode==='wheel'){P.ride+=dt;const a=gondolas[0].userData.a+wheel.rotation.z;me.position.set(WHEEL.x+Math.cos(a)*WR,wheel.position.y+Math.sin(a)*WR+WF+.42,WHEEL.z-.34);me.rotation.set(0,0,0);me.visible=farView;wheelMark.visible=farView;wheelMark.position.set(me.position.x,me.position.y+2.15,WHEEL.z);wheelMark.scale.setScalar(1+Math.sin(t*2.2)*.12);tgt.set(me.position.x,me.position.y+1.2,me.position.z);if(P.ride>78)stand()}/* ngồi cabin: tự do kéo xoay nhìn mọi hướng, không kéo camera về */
    else if(P.mode==='kota')kotaTick(dt,t);
    else if(P.mode==='skate')skateTick(dt,t);
    SKB.visible=P.mode==='skate'&&!SK.lace;if(P.mode!=='skate'&&SK.lace){SK.lace=0;laceEl.hidden=true}
    else if(P.mode==='stars'){P.ride+=dt;const s2=STATIONS.find(o=>o.id==='stars');me.position.set(s2.x,groundY(s2.x,s2.z)+.25,s2.z);me.rotation.set(-Math.PI/2,0,0);tgt.set(s2.x,me.position.y+1,s2.z)}
    else if(P.mode==='build'){buildTick(dt);if(P.mode==='build'){me.position.set(P.x,groundY(P.x,P.z)-Math.abs(Math.sin(t*3))*.12,P.z);me.rotation.set(0,P.a,0);if(P.camAim!=null){follow(P.camAim,dt,3)}tgt.set(P.x,me.position.y+1.5,P.z)}}
    else if(P.mode==='sit'){const s=P.sitAt;if(s.cup){cup.position.set(s.x+Math.sin(s.a)*.32,s.y+.62,s.z+Math.cos(s.a)*.32);cup.rotation.y=s.a}follow(s.a,dt);me.position.set(s.x,s.y,s.z);me.rotation.set(0,s.a,0);tgt.set(s.x,me.position.y+1.2,s.z)}
    {/* 09/12 (người dùng dặn): đi bộ thì tay đánh nhẹ theo bước; cử chỉ chào, bắt tay, chắp tay, nhảy, xoay một vòng mềm và tự nhiên (như Rừng Yên) */const walkish=P.mode==='walk'||P.mode==='bridge',dx=me.position.x-AR.lx,dz=me.position.z-AR.lz,dd=Math.hypot(dx,dz);AR.lx=me.position.x;AR.lz=me.position.z;if(AR.G&&!walkish)AR.G=null;
      if(meArms.R.sh.visible&&me.visible){const rx=me.rotation.x,ry=me.rotation.y,rz=me.rotation.z,px=me.position.x,py=me.position.y,pz=me.position.z;if(!poseArms(meArms,me,dt,now,walkish&&dd<1&&dt>0?Math.min(6,dd/dt):0,null,AR.G,meParts.coat))AR.G=null;
        AR.off={x:me.rotation.x-rx,y:me.rotation.y-ry,z:me.rotation.z-rz,px:me.position.x-px,py:me.position.y-py,pz:me.position.z-pz}}}
    {const bd=P.mode==='build'&&!!myMan&&myMan.fin==null;if(bd!==box.classList.contains('sn-building'))box.classList.toggle('sn-building',bd)}/* 29/11 (người dùng dặn): đang xếp người tuyết thì ẩn các nút bên phải, xếp xong (Xong hoặc Dừng đắp) thì hiện lại */
    // camera
    {const gv=P.mode==='aurora'&&AUR.on||P.mode==='kota'&&RM===GI&&!GI.cam;if(viewBtn.hidden===gv)viewBtn.hidden=!gv;if(gv){const t=P.mode==='aurora'?(AUR.far?'✨ Nhìn trời':AUR.back||GV.bed?'🔭 Ngắm từ xa':'👤 Thấy mình nằm'):(GV.far?'🔍 Nhìn gần':'🔭 Nhìn xa');if(viewBtn.textContent!==t)viewBtn.textContent=t}}{const fo=P.mode==='kota'&&RM===GI&&!GI.cam&&GV.far;if(fo){const f=cam.aspect<1?80:62;if(Math.abs(cam.fov-f)>.01){if(!GV.f0)GV.f0=cam.fov;cam.fov=f;cam.updateProjectionMatrix()}}else if(GV.f0&&P.mode!=='aurora'){cam.fov=GV.f0;GV.f0=0;cam.updateProjectionMatrix()}}/* góc Nhìn xa trong lều kính: mở rộng góc nhìn (màn dọc rộng hơn) để thấy trọn nhân vật giữa vòm nhỏ; rời góc này thì trả lại *//* 02/12: nút đổi góc nhìn ở lều kính */
    {const rf=P.mode==='husky'||P.mode==='santa'||P.mode==='sled'&&!!mySled||P.mode==='gondola'||P.mode==='wheel';if(farBtn.hidden===rf)farBtn.hidden=!rf;if(!rf&&farView){farView=false;farBtn.textContent='🔭 Ngắm xe từ xa'}}
    if(boothView&&baBusy&&!baEl.hidden&&keys.size)keys.clear();if(boothView&&(P.mode!=='walk'||P.dest||keys.size||baEl.hidden&&!boothView.keep))boothView=null;if(!baEl.hidden&&(P.mode!=='walk'||!BOOTHS.some(o=>Math.hypot(o.x-P.x,o.z-P.z)<16))){baClear();baEl.hidden=true}/* 29/11 rà lỗi: rời gian hàng (đi xa hoặc sang hoạt động khác) thì cất bảng gian hàng, không để nó đè lên bảng của hoạt động sau */if(boothWas&&!boothView&&P.mode==='walk')postB={t:0};boothWas=!!boothView;if(postB){postB.t+=dt;if(P.mode!=='walk'||P.dest||keys.size)postB=null}walkFar+=((postB?1.3:1)-walkFar)*Math.min(1,dt*2.2);/* 29/11 (người dùng dặn): chơi xong gian hàng, đứng trước gian, camera lùi xa thêm một chút và chuyển cảnh êm; đi tiếp thì từ từ về khoảng cách thường */if(me.visible===!!boothView&&P.mode==='walk')me.visible=!boothView;/* đứng ở gian: ẩn nhân vật cho khỏi che quầy */
    if(treeView&&(wishEl.hidden&&performance.now()>treeHold||P.mode!=='walk'||P.dest||keys.size||Math.hypot(P.x-(treeView==='wish'?WT_SPOT:TREE_SPOT)[0],P.z-(treeView==='wish'?WT_SPOT:TREE_SPOT)[1])>3)){/* 29/11 rà lỗi: chuyển đi nơi khác (bảng Hoạt động, bản đồ) thì cất bảng cây thông, trả camera về sau lưng */treeView=false;wishEl.hidden=true;wishEl.classList.remove('tv')}
    if(P.mode==='aurora'&&AUR.back){const c=(now/1000)%10,b=c<4?.5-.5*Math.cos(c/4*Math.PI):.5+.5*Math.cos((c-4)/6*Math.PI);U.boost.value=1.1+.8*b}/* 12/12: ngồi giữa hồ: cực quang sáng lên 4 giây (hít vào), dịu xuống 6 giây (thở ra) */
    U.fadeR.value=0;if(camFix){cam.position.set(...camFix[0]);cam.lookAt(...camFix[1])}
    else if(treeView==='wish'){const gy=H(SNOWMAN.x,SNOWMAN.z);cpos.set(SNOWMAN.x+FD[0]*25,gy+9.6,SNOWMAN.z+FD[1]*25);cam.position.lerp(cpos,1-Math.exp(-dt*2.2));cam.lookAt(SNOWMAN.x,gy+3.5,SNOWMAN.z);U.meP.value.set(P.x,me.position.y+1.4,P.z);U.fadeR.value=0}
    else if(treeView){const gy=H(TREE.x,TREE.z);cpos.set(TREE.x-3,gy+21,TREE.z+60);cam.position.lerp(cpos,1-Math.exp(-dt*2.2));cam.lookAt(TREE.x,gy+6.5,TREE.z);U.meP.value.set(P.x,me.position.y+1.4,P.z);U.fadeR.value=0}/* treo điều ước: nhìn trọn cây thông, bảng điều ước nằm thấp phía dưới */
    else if(boothView){const b=boothView,fx=Math.sin(b.ry),fz=Math.cos(b.ry),gy=H(b.x,b.z),t=Math.tan(cam.fov*Math.PI/360),k=b.s/1.2,D=Math.max(6.6*k/(1.1*t),3.4*k/(t*cam.aspect)),yc=gy+2.55*k;cpos.set(b.x+fx*D,gy+3.2*k,b.z+fz*D);cam.position.lerp(cpos,1-Math.exp(-dt*3));cam.lookAt(b.x,yc+.34*t*D,b.z);/* 29/11: gian ở nửa dưới màn hình, bảng ở trên */U.meP.value.set(P.x,me.position.y+1.4,P.z);U.fadeR.value=0}/* hoạt động ở gian hàng: lùi camera vừa đủ thấy trọn gian (cả trên điện thoại dọc), gian nằm ở nửa trên màn hình, bảng hoạt động ở dưới không che */
    else if(P.mode==='kota'){const R=RM;if(R.cam){/* 02/12: góc máy cận cảnh lúc làm hoạt động trong nhà; màn dọc thì lùi xa hơn cho đủ khung; luôn dưới chân mái, trong vách */const q=R.cam,k=Math.max(1,(q.k||.75)/Math.max(.3,cam.aspect)),[lx,ly,lz]=q.l;let [px,pz]=R.camClamp(lx+(q.p[0]-lx)*k,lz+(q.p[2]-lz)*k);const py=Math.min(ly+(q.p[1]-ly)*k,R.camMaxY||(R.WH||3)-.3);cpos.set(R.x+px,R.y+py,R.z+pz);XLT.set(R.x+lx,R.y+ly-(cam.aspect<1?.06:0),R.z+lz);if(first){cam.position.copy(cpos);XLK.copy(XLT);first=false}else{cam.position.lerp(cpos,1-Math.exp(-dt*4));XLK.lerp(XLT,1-Math.exp(-dt*4))}cam.lookAt(XLK);U.fadeR.value=0}else if(R.sitView&&R.sit>=0&&!R.act&&(R.svQ=R.sitView())){/* 06/12: ngồi trước tượng Phật: khung toàn cảnh tượng, hào quang và mình */const q=R.svQ;cpos.set(R.x+q.p[0],R.y+q.p[1],R.z+q.p[2]);XLT.set(R.x+q.l[0],R.y+q.l[1],R.z+q.l[2]);if(first){cam.position.copy(cpos);XLK.copy(XLT);first=false}else{cam.position.lerp(cpos,1-Math.exp(-dt*2.5));XLK.lerp(XLT,1-Math.exp(-dt*2.5))}cam.lookAt(XLK);U.fadeR.value=0}else if(R===GI&&GV.far){camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);const ty=me.position.y+.85,[px,py,pz,t,pit]=domeFar(R,me.position.x,ty,me.position.z,P.yaw,Math.max(.25,Math.min(1.1,(cam.aspect<1?.9:.5)+(camLift-1)*.35)),2.8+1.4*camZoomS,3.55,1);/* màn dọc: camera cao hơn để lùi được xa trong vòm */cpos.set(px,py,pz);XLT.set(me.position.x,ty+thirdY(t,pit),me.position.z);if(first){cam.position.copy(cpos);XLK.copy(XLT);first=false}else{cam.position.lerp(cpos,1-Math.exp(-dt*6));XLK.lerp(XLT,1-Math.exp(-dt*8))}cam.lookAt(XLK);U.fadeR.value=0}/* 02/12 (người dùng dặn): lều kính nhìn xa hơn, camera cao trong vòm, nhân vật giữa một phần ba dưới khung */else{camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);const d=Math.min(3.4,3.0*camZoomS);const [cx,cz]=R.camClamp(tgt.x+Math.sin(P.yaw)*d-R.x,tgt.z+Math.cos(P.yaw)*d-R.z);cpos.set(R.x+cx,R.y+R.camY,R.z+cz);XLT.set(R.x*.35+tgt.x*.65,R.y+1.05,R.z*.35+tgt.z*.65);if(first){cam.position.copy(cpos);XLK.copy(XLT);first=false}else{cam.position.lerp(cpos,1-Math.exp(-dt*8));XLK.lerp(XLT,1-Math.exp(-dt*(R.k&&XHR['h_'+R.k]===R?5:60)))}cam.lookAt(XLK);U.fadeR.value=0}}
    else if(P.mode==='stars'){const s2=STATIONS.find(o=>o.id==='stars'),y=groundY(s2.x,s2.z)+.6;cam.position.set(s2.x,y,s2.z-.2);cam.lookAt(s2.x+Math.sin(P.ride*.04)*6,y+12,s2.z-9+Math.cos(P.ride*.05)*2)}
    else if(P.mode==='build'&&myMan){const m=myMan,hf=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),D=Math.max(9.5,4.1/Math.tan(hf)+2,5.4/Math.tan(cam.fov*Math.PI/360))/* 29/11: màn ngang thấp cũng lùi đủ xa để thấy trọn đầu và nón người tuyết mẫu */,k=D/9.5,lx=m.sp.x+m.dx*1.2,lz=m.sp.z+m.dz*1.2,gy=H(m.sp.x,m.sp.z);cpos.set(m.sp.x+m.dx*D,gy+3.3*k,m.sp.z+m.dz*D);/* lùi đủ xa để thấy trọn người tuyết mẫu, chỗ đắp, kệ nón khăn và hàng khay */if(first){cam.position.copy(cpos);first=false}else cam.position.lerp(cpos,1-Math.exp(-dt*4));cam.lookAt(lx,gy+(cam.aspect>1.2?2.1:1.5)/* màn ngang: nhìn cao hơn chút cho trọn nón người tuyết mẫu */,lz);U.meP.value.set(m.sp.x,gy+1.4,m.sp.z);U.fadeR.value=3.2}/* đắp người tuyết: nhìn từ phía bãi trống, thấy người tuyết phía sau và đồ bày trên tuyết phía trước để chạm chọn */
    else if(P.mode==='aurora'&&AUR.far){P.ride+=dt;camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);const f=cam.aspect<1?60:48;if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}const [tx,ty,tz]=aurT(),D=(AUR.back?13:18)*Math.max(.45,Math.min(2,camZoomS/1.6))*(cam.aspect<1?1.25:1),el=Math.max(.04,Math.min(.75,.16+(camLift-1.15)*.3)),dx=Math.sin(P.yaw),dz=Math.cos(P.yaw);let px=tx-dx*Math.cos(el)*D,pz=tz-dz*Math.cos(el)*D,py=ty+Math.sin(el)*D;py=Math.max(py,groundY(px,pz)+1.4);cpos.set(px,py,pz);XLT.set(tx,ty+thirdY(D,el),tz);if(first){cam.position.copy(cpos);XLK.copy(XLT);first=false}else{cam.position.lerp(cpos,1-Math.exp(-dt*5));XLK.lerp(XLT,1-Math.exp(-dt*6))}cam.lookAt(XLK);if(AUR.back)islePose();else bedPose()}/* 12/12: ngắm từ xa (lều kính hay người ngồi giữa hồ ở giữa, một phần ba dưới khung, trời cực quang phía trên) */
    else if(P.mode==='aurora'&&GV.bed&&!AUR.back){P.ride+=dt;camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);{const f=cam.aspect<1?70:GV.fov;if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}}bedPose();const R=GI,[fx,fz]=R.w(0,-1.1),tx=R.x+fx,tz=R.z+fz,ty=R.y+1,[px,py,pz,t,pit]=domeFar(R,tx,ty,tz,P.yaw,Math.max(.12,Math.min(1.05,.12+(camLift-.35)*.42)),2.2+1.4*camZoomS,3.35);cpos.set(px,py,pz);XLT.set(tx,ty+thirdY(t,pit),tz);if(first){cam.position.copy(cpos);XLK.copy(XLT);first=false}else{cam.position.lerp(cpos,1-Math.exp(-dt*6));XLK.lerp(XLT,1-Math.exp(-dt*6))}cam.lookAt(XLK)}/* 02/12: thấy mình nằm trên giường, vòm kính và trời cực quang phía trên; kéo ngang đi vòng quanh giường, kéo dọc lên cao thấp */
    else if(P.mode==='aurora'){P.ride+=dt;camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);const pit=.12+(camLift-.35)/2.25*1.38,fv=25+(camZoomS-.45)/2.55*55;if(Math.abs(cam.fov-fv)>.01){cam.fov=fv;cam.updateProjectionMatrix()}cam.position.copy(AUR.pos);cam.lookAt(AUR.pos.x+Math.sin(P.yaw)*Math.cos(pit)*10,AUR.pos.y+Math.sin(pit)*10,AUR.pos.z+Math.cos(P.yaw)*Math.cos(pit)*10)}/* nằm trên giường lều kính: kéo ngang xoay nhìn quanh, kéo dọc ngước lên, chụm hoặc lăn chuột đổi góc nhìn rộng hẹp */
    else if(P.mode==='gondola'&&farView){/* 29/11: ngắm cabin từ xa (mặc định khi đi cáp treo): camera ngang tầm cabin, lùi chếch một bên ~13–30 m, cao hơn cabin vừa phải; kéo ngang để vòng quanh, chụm để lại gần */
      camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);if(Math.abs(cam.fov-WV.fov)>.01){cam.fov=WV.fov;cam.updateProjectionMatrix()}const c=GOND.cabs[GOND.ride?GOND.ride.i:0],cy=c.position.y-2.4,k=Math.max(.5,Math.min(2,camZoomS/1.6)),D=12*k,cx=c.position.x+Math.sin(P.yaw)*D,ccz=c.position.z+Math.cos(P.yaw)*D;
      cpos.set(cx,Math.max(groundY(cx,ccz)+3,cy+2.6*k),ccz);if(first){cam.position.copy(cpos);first=false}else cam.position.lerp(cpos,1-Math.exp(-dt*4));cam.lookAt(c.position.x,cy,c.position.z);U.meP.value.set(c.position.x,cy,c.position.z);U.fadeR.value=4}
    else if(P.mode==='wheel'&&farView){/* 29/11: ngắm cabin đu quay từ xa (mặc định): camera đứng trước vòng quay, thấy trọn vành và cabin mình đang ngồi (có đèn vàng nhỏ trên nóc); kéo ngang để vòng quanh, chụm để lại gần hay lùi xa */
      camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);if(Math.abs(cam.fov-WV.fov)>.01){cam.fov=WV.fov;cam.updateProjectionMatrix()}const hf=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),k=Math.max(.45,Math.min(1.7,camZoomS/1.6)),D=Math.max(34,11/Math.tan(hf))*k,mx=WHEEL.x+(me.position.x-WHEEL.x)*.45,my=wheel.position.y+(me.position.y-wheel.position.y)*.45,cx=mx+Math.sin(P.yaw)*D,ccz=WHEEL.z+Math.cos(P.yaw)*D;
      cpos.set(cx,Math.max(groundY(cx,ccz)+2.5,wheel.position.y-3+3*k),ccz);if(first){cam.position.copy(cpos);first=false}else cam.position.lerp(cpos,1-Math.exp(-dt*3));cam.lookAt(mx,my,WHEEL.z);U.meP.value.set(me.position.x,me.position.y+.6,me.position.z);U.fadeR.value=0}
    else if(P.mode==='wheel'||P.mode==='gondola'){camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);const pit=-.55+(camLift-.35)/2.25*1.45,fv=25+(camZoomS-.45)/2.55*55;if(Math.abs(cam.fov-fv)>.01){cam.fov=fv;cam.updateProjectionMatrix()}cam.position.set(me.position.x+Math.sin(P.yaw)*.25,me.position.y+1.08,me.position.z+Math.cos(P.yaw)*.25);cam.lookAt(cam.position.x+Math.sin(P.yaw)*Math.cos(pit)*10,cam.position.y+Math.sin(pit)*10,cam.position.z+Math.cos(P.yaw)*Math.cos(pit)*10);U.fadeR.value=0}/* ngồi trong cabin đu quay: nhìn từ chỗ ngồi, kéo ngang quay mọi hướng, kéo dọc ngước lên hay nhìn xuống, chụm hoặc lăn chuột phóng to */
    else if(P.mode==='carousel'){/* 29/11 (người dùng dặn): camera đứng yên ngoài vòng ngựa gỗ, không quay theo vòng, lùi đủ xa thấy mình đang chuyển động trên ngựa; vuốt ngang xoay góc nhìn quanh vòng, vuốt dọc nâng hạ, chụm hoặc lăn chuột để phóng to thu nhỏ */
      camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);const k=Math.max(.45,Math.min(2.4,camZoomS)),hf=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect),D=Math.max(10,4.8/Math.tan(hf))*k,gy=carousel.position.y,cx=CAR.x+Math.sin(P.yaw)*D,ccz=CAR.z+Math.cos(P.yaw)*D;cpos.set(cx,Math.max(groundY(cx,ccz)+1.2,gy+2.6+(camLift-1)*6*Math.max(.7,k)),ccz);if(first){cam.position.copy(cpos);first=false}else cam.position.lerp(cpos,1-Math.exp(-dt*6));cam.lookAt(CAR.x,gy+2.4,CAR.z);U.meP.value.set(tgt.x,tgt.y,tgt.z);U.fadeR.value=0}
    else if(farView){camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);const k=Math.max(.6,Math.min(2.2,camZoomS)),a=P.yaw+.7,d=34*k*camClear(tgt,a,34*k,20*k),cx=tgt.x+Math.sin(a)*d,ccz=tgt.z+Math.cos(a)*d;/* ngắm xe từ xa: lùi xa, lên cao, chếch một bên, như góc Toàn cảnh của du thuyền */cpos.set(cx,Math.max(groundY(cx,ccz)+4,tgt.y+20*k),ccz);cam.position.lerp(cpos,1-Math.exp(-dt*2.5));U.meP.value.set(tgt.x,tgt.y,tgt.z);U.fadeR.value=6;/* cây, nhà giữa camera và xe tự mờ đi */cam.lookAt(tgt.x,tgt.y-.6,tgt.z)}
    else{camZoomS+=(camZoom-camZoomS)*Math.min(1,dt*7);const cz=camZoomS,ride=!['walk','skate','build','bridge'].includes(P.mode),gy=P.mode==='bridge'?me.position.y:ride?tgt.y-1.05:groundY(P.x,P.z),behind0=(ride?(P.mode==='sit'?.55:.7):1)*14*cz*(ride?1:1+(walkFar-1)*.4),fly=P.mode==='santa'||P.mode==='husky'||P.mode==='sled',bk=fly?camBKs(camClear(tgt,P.yaw,behind0,(5.6*cz*camLift*.7+Math.max(0,cz-1.5)*7+1.05),P.mode!=='santa'),dt):1,behind=behind0*bk,cx=tgt.x+Math.sin(P.yaw)*behind,ccz=tgt.z+Math.cos(P.yaw)*behind;
      const cy=Math.max((5.6*cz*camLift*(ride?.7:1+(walkFar-1)*1.7)+Math.max(0,cz-1.5)*7)*(fly?Math.max(.55,bk):1)+gy,groundY(cx,ccz)+2.2);/* như Rừng Yên: thu nhỏ quá 1,5 thì camera lên cao dần để thấy toàn cảnh */
      cpos.set(cx,cy,ccz);if(first){cam.position.copy(cpos);first=false}else cam.position.lerp(cpos,1-Math.exp(-dt*(postB&&postB.t<1.6?2.6:9)));U.meP.value.set(tgt.x,gy+1.05,tgt.z);U.fadeR.value=1.8+Math.min(camZoomS,2)*.9;cam.lookAt(tgt.x,gy+1.05,tgt.z);cam.rotateX(Math.atan(Math.tan(cam.fov*Math.PI/360)/3));/* 29/11: bỏ ngước nhìn trời khi vuốt dọc lúc đi bộ (người dùng: không tự chuyển cảnh lên bầu trời); ngắm trời chỉ khi chọn lều kính, nằm ngắm sao, đu quay, cáp treo *//* nhân vật ở giữa, trên đường một phần ba dưới */
      sc.fog.density=fogK/(1+Math.max(0,cz-1.2)*.7)}
    // tuyết bay quanh camera
    const A=snowG.attributes.position.array;for(let i=0;i<SNN;i++){let y=A[i*3+1]-dt*(.8+(i%7)*.12);A[i*3]+=Math.sin(t*.6+i)*dt*.25;if(y<0)y+=30;A[i*3+1]=y}snowG.attributes.position.needsUpdate=true;snow.position.set(cam.position.x,cam.position.y-12,cam.position.z);
    gridUpdate(dt,P.x,P.z);if(PV.dirty)pvRender();snUiFrame(dt);shadowFollow();if(HQ)POST.guard(dt,()=>shadowOff(false));POST.render(sc,cam)};
  /* 12/12: chế độ chụp ảnh của hàng nút trên cùng (js/mot-hang.js): vẽ lại một khung rồi lấy ảnh ngay, không cần giữ bộ đệm */window.__snowShot=()=>{try{POST.render(sc,cam);return cv.toDataURL('image/jpeg',.92)}catch(e){return null}};
  const _v2=new THREE.Vector3();let lastDrag=0;cv.addEventListener('pointermove',()=>{if(pts.size)lastDrag=performance.now()});
  /* 28/11 (2): mọi hoạt động di chuyển (đi bộ, trượt băng, xe husky, xe trượt, xe ông già Noel, đu quay): camera không tự xoay, chỉ đi theo giữ người ở giữa một phần ba dưới; muốn xoay thì kéo màn hình. Có nút ngắm xe từ xa */
  function follow(h,dt,k=3){if(pts.size||performance.now()-lastDrag<1200)return;let d=h+Math.PI-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));P.yaw+=d*Math.min(1,dt*k)}/* camera về sau lưng, bám theo cả khi xe đổi hướng; vuốt xoay thì tạm dừng 1,2 giây */
  requestAnimationFrame(loop);
  /* 06/12 (máy tính bảng: cảnh Xứ Yên đen thui, mặt đất và núi đen kịt): card đồ hoạ hết chỗ thì ảnh mặt tuyết không nạp được (vẽ ra màu đen) hoặc mất cả cảnh.
     Mất cảnh thì chờ trình duyệt trả lại; 4 giây chưa có, hoặc card báo hết bộ nhớ, thì tự mở lại Xứ Yên ở bản nhẹ (ảnh nhỏ, độ nét 1×). */
  {let lostT=0;const gl=R.getContext(),reopen=()=>{if(!run)return;close();setTimeout(()=>{if(typeof window.anyenOpenXuYen==='function')window.anyenOpenXuYen({safe:1})},250)};
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!run)return;caption('❄ Cảnh đang được dựng lại, bạn thở chậm một hơi nhé…',6000);clearTimeout(lostT);lostT=setTimeout(()=>{if(gl.isContextLost())reopen()},4000)});
    cv.addEventListener('webglcontextrestored',()=>{clearTimeout(lostT)});
    const oom=()=>{if(!run||gl.isContextLost())return;let e,n=0,o=false;while((e=gl.getError())&&n++<8)if(e===gl.OUT_OF_MEMORY)o=true;if(!o)return;if(!SAFE)reopen();else caption('❄ Máy đang thiếu bộ nhớ đồ hoạ. Bạn đóng bớt các thẻ đang mở Làng Yên rồi vào lại nhé.',9000)};
    const t1=setTimeout(oom,1500),t2=setTimeout(oom,6000);snowCleanup.push(()=>{clearTimeout(lostT);clearTimeout(t1);clearTimeout(t2)});
    window.__snowGL=()=>({lost:gl.isContextLost(),safe:SAFE,tex:TX,pr:R.getPixelRatio(),mem:{...R.info.memory}})}
  caption('❄ Xứ Yên · Hít một hơi lạnh trong lành, thở ra thật chậm. Chạm mặt tuyết để đi, vuốt ngang để nhìn quanh, vuốt lên để ngước nhìn cực quang.',7000);

  function close(){if(!run)return;run=false;removeEventListener('resize',resize);document.removeEventListener('keydown',onKey);document.removeEventListener('keyup',onKey);
    sc.traverse(o=>{try{if(o.geometry)o.geometry.dispose();for(const m of [].concat(o.material||[])){if(m.map&&typeof m.map.dispose==='function')m.map.dispose();if(typeof m.dispose==='function')m.dispose()}}catch(e){}})/* 29/11: một vật liệu có map không phải texture làm close() dừng giữa chừng, bấm Trang chính không rời được Xứ Yên */;R.dispose();try{R.forceContextLoss()}catch(e){}
    snowCleanup.forEach(f=>{try{f()}catch(e){}});box.remove();css.remove();document.body.classList.remove('snow-open');window.__snowOpen=null;window.__snowCam=null;window.__snowGo=null;if(opts.onClose)opts.onClose()}
  // Chụp thử: __snowCam([x,y,z],[tx,ty,tz]) đặt camera cố định, __snowCam(null) để trả lại; __snowGo('leukinh') tới một khu; __snowAct('aurora') mở hoạt động
  cullCollect();snowCleanup.push(()=>{for(const g of GLO.values())g.dispose()});
  window.__snowStream=()=>{const cs=[...GRID.cells.values()];return {cells:cs.filter(c=>c.g).length,of:cs.length,shown:cs.filter(c=>c.g&&c.g.visible).length,pending:GRID.todo?GRID.todo.length:-1,culled:CULL.L.filter(e=>e.hid).length,tracked:CULL.L.length,calls:R.info.render.calls,tris:R.info.render.triangles}};
  window.__snowPos=(x,z,yaw)=>{P.x=x;P.z=z;P.dest=null;if(yaw!=null)P.yaw=yaw;first=true};window.__snowCam=(p,q)=>{camFix=p?[p,q]:null};window.__snowFog=d=>{sc.fog.density=d};window.__snowH=(x,z)=>groundY(x,z);window.__sleds=()=>sleds.map(o=>[o.st,o.rider,+o.s.toFixed(1),+o.v.toFixed(1)]);window.__sledLand=(x,z)=>sledLand(x,z);window.__snowMe=()=>{const p=me.position.clone().setY(groundY(P.x,P.z)+1.05).project(cam);return {x:+((p.x+1)/2).toFixed(3),y:+((1-p.y)/2).toFixed(3),px:+P.x.toFixed(1),pz:+P.z.toFixed(1),mode:P.mode,yaw:+P.yaw.toFixed(2),a:+P.a.toFixed(2),zoom:camZoom,lift:camLift}};window.__snowProject=v=>{const p=new THREE.Vector3(...v).project(cam);return [(p.x+1)/2,(1-p.y)/2]};window.__snowExp=e=>{R.toneMappingExposure=e};window.__snowFov=f=>{cam.fov=f;cam.updateProjectionMatrix();cam.fov0=f};window.__snowGo=id=>{const z=ZONES.find(z=>z.id===id);if(z)goZone(z)};
  window.__snowBuildT=x=>{if(myMan)myMan.t=x};window.__snowLP=(r,f)=>LP(r,f)/* thử: toạ độ khu đắp người tuyết */;window.__snowBuildPick=k=>buildPick(k);window.__snowFree=(x,z,r)=>colliders.filter(c=>c!==TGH.c&&Math.hypot(x-c[0],z-c[1])<r+c[2]).length;window.__lakeShore=(a,o)=>lakeShore(a,o);window.__snowAct=id=>{const s=STATIONS.find(s=>s.id===id);if(s){if(P.mode!=='walk')stand();P.x=s.x;P.z=s.z;near=s;act()}};window.__snowMap=()=>{drawMap();mapEl.hidden=false};window.__rideT=t=>{if(GOND.ride)GOND.ride.t=t;if(P.mode==='skirun')SKR.s=t};window.__circusSit=(i,t0)=>{const s=CI.seats[i||0];CI.seatTo=-1;CI.sit=i||0;setSit(true);CI.onSeat(i||0);P.dest=null};window.__circusShow=(a,o,t0)=>{if(CI.sit<0)return;CSEL.a=a||0;CSEL.o[CSEL.a]=o||0;ciStart();if(t0&&CI.show){CI.show.t=t0;CI.show.jt=t0}};/* thử: ngồi ghế i; xem tiết mục a (lựa chọn o), tua tới giây t0 */window.__snowMeP=()=>me.position.toArray();window.__snowStand=()=>{if(P.mode!=='walk')stand()};window.__snowGlass=()=>({cam:cam.position.toArray().map(v=>+v.toFixed(2)),fov:cam.fov,asp:cam.aspect,ry:GI.ry,yaw:P.yaw,lift:camLift,bed:GV.bed,far:GV.far});window.__snowBed=()=>{window.__snowAct('aurora');auroraStart()};window.__snowLook=(v,yaw)=>{camLift=v;if(yaw!=null)P.yaw=yaw};
  /* 29/11: bấm logo nhà tài trợ ở trang chính → mở Xứ Yên đứng ngay trước gian hàng đó (khu quanh đó được dựng ngay vì đứng gần), đọc giới thiệu rồi tham gia hoạt động */
  if(opts.go){const s=STATIONS.find(o=>o.id===opts.go);if(s){P.x=s.x;P.z=s.z;P.dest=null;first=true;setTimeout(()=>{if(!run||P.mode!=='walk')return;near=s;act()},350)}}/* 29/11: nút Viết ước nguyện, Gửi lời chúc ở trang chính → tới thẳng cây thông */
  if(opts.booth){const s=STATIONS.find(o=>o.id==='booth_'+opts.booth),b=BOOTHS.find(o=>o.th===opts.booth);if(s&&b){P.x=s.x;P.z=s.z;P.dest=null;P.a=Math.atan2(b.x-P.x,b.z-P.z);P.yaw=P.a+Math.PI;first=true;setTimeout(()=>{if(!run||P.mode!=='walk')return;if(opts.back){caption('🎪 Đã về hội chợ, trước gian '+((BINTRO[opts.booth]||{}).name||'hàng')+'. Chạm một gian khác để ghé tiếp',6000);return}near=s;act()},350)}}/* back: vừa từ Nhà Chạm về, chỉ đứng trước gian, không mở lại lời giới thiệu */
  (async()=>{try{for(let i=0;i<20&&!window.anyenAuthClient;i++)await new Promise(r=>setTimeout(r,300));if(!window.anyenAuthClient)return;const c=await window.anyenAuthClient();const {data,error}=await c.rpc('anyen_booths_public');if(error||!Array.isArray(data))return;
    data.forEach(r=>{const b=BOOTHS.find(o=>o.th===r.slot);if(b&&b.resign&&r.name)b.resign(String(r.name).toUpperCase().slice(0,22))})}catch(e){}})();/* 08/12 gianSigns: gian mẫu có nhà tài trợ thì biển ghi tên nhà tài trợ */
  const api={close};window.__snowOpen=api;return api}
