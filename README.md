# LÀNG YÊN · bản 0.9

## Các bản phát hành trên anyen.space
- **0.9** (29/11/2026): bản hiện tại, đưa lên anyen.space qua PR #19 của koikoi369/anyenspace (Xứ Yên, quà Giáng sinh, nhà tài trợ). Ứng với commit `b8095e1` trên repo cheetah. Góc trái dưới trang hiện `bản 0.9 · <mã bản>`.
- **0.6** (27/11/2026): ứng với commit `fb7d01e` trên repo cheetah.
- **0.3** (21/11/2026): bản đưa lên anyen.space qua PR #17 của koikoi369/anyenspace. Ứng với commit `9b22009` trên repo cheetah.

## Cập nhật GitHub → Netlify

1. Sao lưu commit hiện tại của nhánh `main`.
2. Thay `index.html`, `multiplayer.js`, `activity-lock.js`, `space-chat.js`, thư mục **`js/`** (`world3d.js`: Rừng Yên và lõi 3D; `bay3d.js`: Vịnh Yên và `rooms3d.js`: không gian trong các nhà, hai tệp này được tải lười khi cần hoặc lúc trình duyệt rảnh; từ nay sửa trực tiếp trong hai tệp đó, nhớ đổi số `?v=` khi sửa: chạy `python3 tools/bump_versions.py` để tự cập nhật. Vịnh Yên (`bay3d.js` và `data/world-halong_bay.json`) được lưu trên máy người dùng, chỉ tải lần đầu và tải lại khi số `?v=` đổi) và thư mục **`css/`** (`langyen.css`: toàn bộ CSS), cùng `data/` trong repository `koikoi369/anyenspace`. Từ bản tách mô-đun, `index.html` chỉ còn khung trang (~92 KB); thiếu `js/` hoặc `css/` thì trang hỏng giao diện hoặc không vào được 3D.
3. **Giữ nguyên** `config.js`, SQL Supabase, hai mã QR và các file khác.
4. Commit và đợi Netlify triển khai, sau đó thử trên iPhone (Safari) và laptop.

## Tải nhanh trang chính (29/11)
- Trang chính không tải 3D: three.js, `world3d.js`, `snow3d.js`, `bay3d.js`, `rooms3d.js` chỉ tải khi bấm vào Rừng Yên, Vịnh Yên hoặc Xứ Yên (rê chuột hoặc chạm vào ô thì tải trước thư viện 3D, chưa dựng cảnh).
- Dùng `vendor/three.module.min.js` (bản nén r170, nhẹ gần một nửa). `vendor/three.module.js` giữ lại chỉ để tham khảo, không trang nào tải.
- `vendor/supabase.js` nạp `defer` để không chặn trang. Logo Bạn đồng hành ở trang chính dùng bản nhỏ trong `img/dong-hanh/nho/`, trong Xứ Yên dùng `img/dong-hanh/vua/*.webp`; ảnh PNG gốc giữ nguyên để làm lại khi cần.
- **Bản nén cảnh 3D:** trang tải `js/min/world3d.js`, `js/min/snow3d.js` (và `js/min/bay3d.js`, `js/min/rooms3d.js` khi cần), nhẹ hơn khoảng 20%. Vẫn sửa trong `js/*.js` như cũ rồi chạy `python3 tools/bump_versions.py`: lệnh này tự nén lại vào `js/min/` (gọi `tools/nen_3d.py`, cần esbuild qua `npx`; thiếu esbuild thì chép bản gốc sang, trang vẫn đúng). Đừng sửa tay trong `js/min/`.
- Logo Halan Cham, MsSlim, PINES ở trang chính và bảng gian hàng là SVG dò nét từ logo gốc (`img/dong-hanh/nho/*.svg`, mỗi tệp 1 đến 5 KB khi nén). Ann Candle nhiều chi tiết nên giữ WebP nhỏ; Ốc đảo cảm xúc là chữ.
- Lần đầu tải 3D lâu hơn 0,3 giây thì hiện màn chờ thở (`#anyenVeil`, gọi `anyenVeil.show(chữ)` / `anyenVeil.hide()`).

## Tính năng
- Thanh công cụ iPhone chỉ có: **Ngồi thiền · Thiền hành · Gõ chuông · Menu**.
- Menu mở các tương tác và đường dẫn chọn phòng. Các bảng khác được ẩn trong chế độ 3D trên mobile.
- **Chạm mặt đất** để đi theo đường thẳng tới điểm được chọn, dừng trước hồ và khu điện chính. Chưa có thuật toán tìm đường vòng chướng ngại.
- **Chạm tọa cụ** để ngồi thiền; **chạm nhân vật khác** để gửi lời chào cho phòng đang kết nối.
- 3 kiểu trang phục có silhouette khác nhau: áo thiền dài, linen có áo khoác ngắn, thường ngày có quần riêng; màu cá nhân vẫn được đồng bộ qua Supabase.
- Giữ ngồi thiền/thiền hành khi gõ chuông.

## Xứ Yên · Arctic Wonderland (vùng tuyết Lapland, Giáng sinh) · bản xem trước 27/11

- Ô **Khám phá Xứ Yên** ở trang chính (cạnh Rừng Yên, Vịnh Yên) mở `js/snow3d.js`: mô-đun ES riêng, tải khi bấm, tự dựng một lớp 3D toàn màn hình (canvas, cảnh, camera, nhân vật riêng), không đụng tới Rừng Yên hay Vịnh Yên. 🏠 Trang chính để ra.
- Bố cục theo bản đồ minh hoạ Xứ Yên: cổng gỗ Xứ Yên phía trước, **2 Làng Lapland** ở giữa quanh cây thông lớn và chợ Giáng sinh; **1 Rừng Kính** (lều kính vòm trắc địa trên sàn gỗ, bờ bắc hồ, vào lều để nằm ngắm cực quang, có vòng thở); **3 Rừng Thông & Husky** (phía tây, xe husky chạy một vòng rừng); **4 Khu Vui Chơi Giáng Sinh** (vòng quay, ngựa gỗ quay chậm, bếp lửa kota, người tuyết); **5 Trang Trại Tuần Lộc** (bãi rào, lều lavvu, nhà gỗ); **6 Hồ Băng & Xe Trượt** (hồ phẳng phản chiếu cực quang, xe trượt tuyết chạy chậm một vòng); **Chùa Tuyết Yên** trên núi góc trên bên trái (bậc đá, đèn đá, gác chuông, ngồi thiền trước Phật, thỉnh chuông).
- Bầu trời đêm có cực quang dựng bằng shader (dải lục toả tia, viền tím hồng), mặt hồ băng phản chiếu bầu trời; tuyết rơi nhẹ. Mọi vật thể gộp thành vài lưới nên chạy nhẹ trên điện thoại (máy cảm ứng dùng ít cây, ít tuyết, vân đất nhỏ hơn).
- Chạm mặt tuyết để đi, vuốt để nhìn quanh, chụm hai ngón để lại gần; nút vàng hiện khi tới gần một hoạt động. 🗺 Bản đồ để tới ngay từng khu.
- Chụp thử: `__snowGo('rungkinh')`, `__snowAct('aurora')`, `__snowCam([x,y,z],[tx,ty,tz])` / `__snowCam(null)`, `__snowMap()`.

## Vịnh Hạ Long – Lan Hạ – Bái Tử Long · Du thuyền Yên (beta)

- Bản đồ chia vùng: Toàn cảnh · Vịnh Hạ Long · Vịnh Lan Hạ · Vịnh Bái Tử Long; danh sách điểm theo vùng, mỗi điểm có nút 📸 check-in (đưa tàu tới góc chụp đẹp và mở máy ảnh, danh thắng phía sau lưng).
- Điểm bổ sung (theo bản đồ du lịch vịnh Hạ Long của vietnamtourism.com và các hành trình vịnh Bái Tử Long do UBND Quảng Ninh công bố): Động Mê Cung, Đảo Soi Sim, Hang Thiên Cảnh Sơn, Làng chài Vung Viêng, Đảo Cống Đỏ, Hồ Ba Hầm, Làng Việt Hải, Hòn Rùa, Bãi Vạn Bội, Đảo Nam Cát, Hòn Đũa, Đảo Thắng Lợi, Đảo Ngọc Vừng, Bãi Quan Lạn, Bãi Minh Châu, Đảo Bản Sen · Hang Nhà Trò, Hòn Mèo Lười, Vườn quốc gia Bái Tử Long. Toạ độ các điểm mới là gần đúng.
- Dáng mới: `cove` (áng nước kín vách dựng kiểu Lan Hạ), `island_beach` (đảo đồi thấp bãi cát dài kiểu Bái Tử Long); Ti Tốp có ki-ốt, ô dù, bậc lên đỉnh; làng chài là dãy nhà bè san sát. Màu nước đổi theo vùng (Lan Hạ xanh ngọc).

Bản đồ gồm vịnh Hạ Long (Quảng Ninh) và vịnh Lan Hạ (Hải Phòng, phía đông đảo Cát Bà): Hang Sáng Tối, Hòn Ba Trái Đào, Đảo Khỉ · Cát Dứa, Làng chài Cái Bèo; tour "Tuyến Lan Hạ". Toạ độ các điểm Lan Hạ là gần đúng.

Nút **⏸️ Ngắm cảnh** trên hàng trên: thuyền dừng giữa hành trình (giữ nguyên tour/điểm đến), hiện hàng điều khiển xoay trái/phải (giữ nút), tự xoay 360°, nhìn về mũi tàu, chụp ảnh, ▶ đi tiếp hoặc ⏹ neo lại.
- Bấm **Khám phá Vịnh Yên**: bạn đứng ở mũi một du thuyền 5 sao, xuất phát từ cảng Tuần Châu.
- **Trang phục ở vịnh:** lần đầu vào vịnh mở bảng "Lên Du thuyền Yên" có xem trước dáng đứng và ngồi thiền. Năm kiểu: Thiền phục · Áo thun · quần jean · Vest lịch sự · Đầm maxi đi chơi · Áo dài truyền thống; màu như bảng màu cũ; tích chọn thêm Nón, Kính, Khăn. Chỉ dùng ở vịnh, mở lại bằng Menu → Trang phục.
- **Gom nút (26/11):** hàng trên chỉ còn chip trạng thái kèm "Hành trình ▾" (mở bảng bốn thẻ Tour · Dạo vịnh · Điểm đến · Góc nhìn), ⏸ Ngắm cảnh, ⏩ Nhanh, 📷 Chụp ảnh, ⛶ Toàn cảnh, 🌊 Âm thanh. Không còn nút trùng chức năng; hàng dừng ngắm không lặp nút chụp ảnh; Menu ở vịnh ẩn ba mục chỉ chạy ở rừng (bản đồ rừng, dâng hoa, dâng y).
- **Hàng trên (tàu):** chip trạng thái tàu (đang neo · đang đi tới, còn bao xa · tour điểm 2/5 · dừng ngắm, đi tiếp sau … giây · đang ở danh thắng), nút ⏹ khi tàu chạy, rồi bốn tùy chọn:
  - **🧭 Tour trải nghiệm:** chọn tour và đoạn "Từ … Đến …"; mỗi chặng ghi khoảng cách, thời gian trên web và thời gian ngoài đời (ước tính tàu du lịch 15 km/giờ).
  - **⛵ Dạo ngắm vịnh:** chọn điểm đến tiếp theo (gần đến xa) với khoảng cách và hai mốc thời gian, tàu tự chạy tới.
  - **📍 Điểm đến:** bản đồ vịnh, chạm một điểm hoặc tên danh thắng để đến ngay lập tức.
  - **🎥 Góc nhìn:** Mũi tàu · Boong thượng · Ngắm tàu từ xa · Tự xoay 360°.
  - Tốc độ Thong thả/Nhanh và tiếng sóng ở chân bảng tùy chọn.
  - **📷 Chụp ảnh:** nhân vật quay lưng về phía biển, nhìn vào máy; chọn dáng (Nhìn thẳng, Ngắm vịnh, Nghiêng đầu, Dáng nghiêng) và đổi góc; đếm ngược 3-2-1 rồi chụp. Ảnh có dải tên Làng Yên, địa danh và ngày; tải về hoặc chia sẻ.
- **🔊 Âm thanh** (nút cuối hàng trên): Sóng biển · Nhạc thư giãn (tạo ngay trên máy) · Im lặng; nhớ lựa chọn trên máy.
- **Chỉ một cảnh chạy một lúc:** khi ở vịnh, rừng thông được ẩn và ngừng cập nhật. Mỗi cảnh lưu trạng thái trên máy (rừng: vị trí, hướng nhìn; vịnh: vị trí, hướng tàu, điểm đang đến, tour và điểm dừng) để quay lại đúng chỗ, kể cả sau khi tải lại trang.
- **Các thiên nhiên không đi thẳng sang nhau:** từ vịnh bấm **✕ Về Làng Yên** để ra trang chính, rồi mới chọn Khám phá Rừng Yên hoặc Khám phá Vịnh Yên (và ngược lại).
- **🧭 Hành trình** (hoặc chạm chip trạng thái): một bảng ba thẻ — **Lịch trình** (3 tuyến dạo vịnh, tàu tự đi và dừng ngắm), **Chọn đảo** (mỗi nơi có “✨ Đến ngay” để dịch chuyển tức thì và “⛵ Đi tới” để tàu tự chạy), **Bản đồ** (chạm mặt nước để đi tới, bấm tên danh thắng để đến ngay).
- **Chạm mặt nước** trong cảnh để tàu tự tìm đường vòng qua các đảo và đi tới. **Vuốt trái/phải** chỉ xoay góc nhìn, không đổi hướng tàu.
- **Hàng dưới (người):** thanh Toạ thiền · Thỉnh chuông · Nghi thức · Tương tác · Menu (sẽ thiết kế lại cho vịnh).

### Bản đồ và du thuyền (bản 24/11)
- **333 đảo đá lớn nhất** (xếp theo mặt đứng nhìn từ tàu: bề ngang × chiều cao) cộng toàn bộ danh thắng, đảo check-in 📸 và đảo trên các tour (dựng riêng, luôn giữ).
- **Tải theo vùng:** lúc vào vịnh chỉ dựng đảo trong vòng khoảng 1,7 km quanh tàu (ô 600 × 600), tàu đi tới đâu dựng tới đó (vài mili giây mỗi khung hình), vùng đã xa trên 2,4 km thì giải phóng. Điện thoại dùng vân đá 256 điểm ảnh; lưới dò đường tô bờ đất theo hàng. Máy thử: thời gian mở vịnh từ khoảng 14 giây còn khoảng 5 giây.
- **Đường đi ngắn nhất cho mũi tàu:** A* trên lưới 24 đơn vị đã nới khoảng an toàn quanh đảo và bờ, kéo thẳng các đoạn không vướng đảo; đường đi vẽ bằng vạch sáng trên mặt nước và trên bản đồ.
- **Lái tàu kiểu mũi dẫn:** mũi tàu nhắm một điểm phía trước trên đường, xoay từ từ (giới hạn tốc độ xoay); tâm tàu luôn đi theo mũi nên thân tàu xoay dần theo. Tàu chậm lại trước khúc rẽ gắt, khi mũi còn lệch nhiều, khi sắp tới đích và khi thấy chân đá ngay trên hướng đi trong quãng hãm (lưới `NAV.hard`), qua rồi tăng tốc dần.
- **Cập Đảo Yên:** tàu chạy tới điểm chờ ngoài khơi thẳng trục cầu tàu rồi đi thẳng chặng cuối, mũi tàu chạm đúng đầu cầu tàu; thân tàu nằm hướng nào cũng được (không còn dịch chuyển tàu vào chỗ neo).
- **Tạm lưu trạng thái tàu khi xuống đảo:** lúc bước xuống Đảo Yên, vị trí, hướng tàu, tốc độ ×1/×5, góc nhìn, độ zoom, hướng nhìn và chuyến đang đi (tour và điểm dừng, hoặc điểm đến) được lưu trên máy (`yen_bay_island_snap`). Bấm **⛵ Về tàu** thì nạp lại; nếu đang dở chuyến thì tàu chờ ở cầu tàu (⏸), bấm ▶ để đi tiếp. Rời vịnh khi đang trên đảo thì lần sau vào lại cũng như vậy. Trên đảo ẩn thanh điều khiển tàu, tên không gian đổi thành Làng Yên - Đảo Yên. Rời cầu tàu mà mũi đang quay vào đảo thì tàu lùi ra rồi mới tiến.
- **Xuống Đảo Yên là sang không gian riêng:** vùng đảo của vịnh ẩn đi (có lớp mờ chuyển cảnh), chỉ còn Đảo Yên, du thuyền neo ở cầu tàu, thuyền gỗ và thuyền nan đậu quanh đảo, vòng núi đá xa và hai hòn gần nhất (Trống Mái, Đỉnh Hương). Về tàu thì vịnh hiện lại.

### Hang xuyên thủy và danh thắng vẽ lại (bản 26/11)
- **Hang xuyên thủy vẽ theo mô tả thật** (showcaves.com, vietnamtourism.com, localvietnam.com, orientalsails.com): hồ nước kín, bốn phía vách đá vôi dựng đứng phủ cây, lối vào duy nhất là đường hang thấp sát mặt nước; tàu lớn neo ngoài, khách sang đò hoặc kayak ở bến phao trước cửa hang.
  - **Hang Luồn:** hang dài, hẹp (~4 m), trần thấp (2,5–4 m).
  - **Hang Sáng Tối:** hang Sáng rộng, thoáng (lối chính) và hang Tối hẹp, thấp, tối hơn ở một bên.
  - **Hồ Ba Hầm:** ba hồ tròn nối nhau: hang vào dài và tối, hang thứ hai ngắn, hang thứ ba hẹp nhất (bán kính danh thắng tăng 36 → 60 để đủ chỗ cho ba hồ).
  - Khách **bơi hoặc chèo kayak xuyên hang vào hồ** (`archLayout`: hồ, đường hang, vùng núi; `archBlocked`: vật cản; `archRoute`: chạm mặt hồ phía sau thì tự đi đúng các đường hang).
- **Hòn Chó Đá:** dáng chó ngồi (chân sau, ngực, đầu có mõm, hai tai). **Hòn Rùa:** mai rùa tròn thấp, đầu rùa nhô ra.
- **Đảo có hang (Thiên Cung, Sửng Sốt, Mê Cung…):** cửa hang vòm đáy bằng có gờ đá, bến nổi và bậc đá từ mặt nước lên cửa hang.
- Đò gỗ mới: thân thon hai đầu cong, mui cói, người chèo đội nón lá (dùng chung cho làng chài).
- Chụp thử: `window.__bayCam([x,y,z],[tx,ty,tz])` đặt camera cố định (toạ độ vịnh), `window.__bayCam(null)` để trả lại.

### Dữ liệu dùng chung của vịnh
- Tệp tĩnh `data/world-halong_bay.json` (không gọi Supabase), cùng cấu trúc 4 lớp với `data/world-pine_forest.json`: `map` (Lớp 1, kèm `time_slots` buổi sáng / bình minh-hoàng hôn / buổi tối; hiện bật buổi sáng), `nature` (biển, bờ đất, 333 đảo đá lớn nhất theo 8 dáng (cộng các danh thắng, đảo check-in và đảo trên tour dựng riêng), luồng tàu; khi dựng tự rải thêm mỏm đá phụ ven các đảo lớn ngoài luồng tàu), `buildings` + `rooms` (Lớp 2: du thuyền và các phòng chờ dựng nội thất), `props` (Lớp 3: danh thắng, thuyền gỗ, phao, lịch trình `kind: "tour"` với các điểm dừng `landmark` · `dwell` giây · `note`), `npcs` (Lớp 4: chưa bật).
- Toạ độ chiếu từ vĩ độ/kinh độ thật quanh cảng Tuần Châu, 1 đơn vị = 4 m; kích thước đảo được phóng đại. Mỗi danh thắng ghi rõ `precision` (`source` có nguồn công bố, `approx` ước lượng) và `source`.
- Phông tranh 360° (`nature` kind `backdrop`) và chất liệu đá vôi, tán cây đều được vẽ bằng code khi mở cảnh, không cần tải ảnh.
- Sửa dữ liệu trong `tools/build_halong_bay.py` rồi chạy `python3 tools/build_halong_bay.py` để sinh lại tệp JSON.

## Rừng Yên 3.8 · Bản đồ mở rộng (beta)

- Bản đồ rộng khoảng 120 m, dài khoảng 140 m: **Cổng Yên** (phía nam) → **Sân đón** → lối đá giữa hai cánh **hồ sen** → **cầu vòm** bắc qua lạch → **Sân chân đồi** → **bậc đá zíc zắc** lên **đồi tượng Phật** (đỉnh cao 8 m, z = -62).
- **Hồ sen hai cánh** (hồ Niệm mở rộng): hai cánh 30 × 26 m nối bằng lạch nước dưới cầu. **Ba thuyền ngắm cảnh** neo ở **Bến sen** (cầu gỗ bờ nam, phía tây cầu vòm). Chạm thuyền để lên; thuyền tự đi một vòng số 8 nhỏ (khoảng 130 m, 60 giây) giữa hai cánh hồ sen, chui gầm cầu hai lần, rồi về chỗ neo. Có ⏸ Dừng ngắm / ▶ Đi tiếp và ⏹ Về bến; vuốt để nhìn quanh. Mỗi thuyền một người, thuyền đang có người thì khách khác chọn chiếc còn lại. Thuyền của khách khác hiện trên hồ theo thời gian thực; hai thuyền sắp đụng nhau thì thuyền phía sau (hoặc thuyền số lớn hơn khi gặp nhau dưới cầu) dừng chờ. Bờ hồ có viền cỏ thấp điểm hoa nhỏ và hai cây liễu rũ.
- **Vòng Ngũ quan** quanh chân đồi: năm hồ giác quan đường kính 11 m, mỗi hồ có một kiến trúc 11 × 11 m (bằng đường kính hồ) cách mép hồ 9 m, cửa quay ra hồ: Sắc · **Nhà hoa lan** (mở cảnh Viverse), Thanh · **Nhà chuông gió** (chạm để nghe chuông), Hương · **Haromy · Ngôi nhà của mùi thơm Hạnh phúc**, Vị · **Nhà Vị** (sàn gỗ, bàn trà cho hai người), Chạm · **Nhà gốm** (đôn gỗ, kệ gốm, bãi nung lộ thiên bên hông nhà). Không gian bên trong của bốn nhà sau sẽ mở sau.
- **Bên trong bốn nhà** (chạm nhà để vào, ← Trở về Rừng Yên để ra; rừng tạm dừng vẽ khi đang ở trong): Nhà chuông gió (chạm chuông xoay, chiêng, chuông gió; thiền âm thanh 3 phút), Haromy (xem mục dưới), Nhà Vị (pha trà 6 bước, mời trà nhận lời nhắn), Nhà gốm (xem mục dưới).
- **Vườn hoa và dâng hoa** (bắt đầu từ **Nghi thức → 💐 Dâng hoa tượng Phật** hoặc Menu): bảng hướng dẫn 3 bước, mỗi vườn có Đi bộ / Đến ngay. năm vườn ở năm ngã rẽ đường Ngũ quan (hồng · cẩm tú cầu · huệ tây trắng · cúc vàng · oải hương; hoa vẽ lại bằng cánh cong chuyển màu, vườn dùng mức chi tiết thấp, bó hoa dùng mức chi tiết cao) và hái sen ở Bến sen. Chạm biển hoa trên vườn để đến và hái (tối đa 9 bông, hái được ở nhiều vườn). Bấm **Xong** để xem trước bó hoa, chọn kiểu bó (Tròn · Tháp · Quạt), chạm hai bông để đổi chỗ, ✕ để bỏ bớt; **Chọn lại** để làm lại từ đầu. **Ưng ý** thì nhân vật cầm bó hoa; bấm **💐 Đi dâng hoa** để lên đồi đặt trước tượng Phật. Bệ có 9 chỗ, bó mới nhất thay bó cũ nhất; hoa lưu trong bảng Supabase `anyen_flower_offerings` (chạy `supabase_flowers.sql`) nên mọi khách đều thấy và hoa không tự mất.
- **Haromy · Ngôi nhà của mùi thơm Hạnh phúc** (theo bản mô tả Haromy): tủ 18 thảo mộc khô bên trái và tủ 18 lọ tinh dầu bên phải khớp 1–1 theo 3 tầng hương (đầu · giữa · nền), chọn mùi thì cả hai tủ sáng viền; bàn thấp nhìn ra cửa sổ Hồ Hương với đèn xông tinh dầu (pipette nhỏ từng giọt, tối đa 5) và lư đất nung viền đồng (đặt thảo mộc lên than); 4 tọa cụ. Quy trình: chọn 1 trong 6 tâm trạng (công thức sẵn) hoặc tự chọn 1–3 mùi (tỷ lệ vàng 2·2·1, 3:2, 3 giọt; nhắc cân bằng khi toàn mùi cay nóng / toàn hương đầu) → nhỏ tinh dầu hoặc đốt thảo mộc (sương/khói đổi màu theo bài hương) → thở 6 nhịp hoặc 3 phút theo nhịp của bài hương → Lọ Ước nhiều tầng màu hoặc Túi thơm phối màu, đặt tên và lời ước → vào Túi An Yên, Kệ Lưu Hương 3×3 (chung, 9 món; kho 69, `supabase_aroma.sql`) và Nhật ký An Yên, kèm cách dùng tại nhà. Phần trị liệu 1:1 làm sau.
- **Nhà gốm** theo gốm Chăm Bàu Trúc ("bốn không": không bàn xoay, không khuôn, không men, nung lộ thiên): nhào đất 5 lần → rắc cát trắng lên đôn → chọn dáng (Lu nước · Hũ · Bình cổ cao · Đèn gốm) → **đi lùi quanh đôn 6 vòng** theo hơi thở, mỗi vòng thân gốm cao thêm → chuốt vải ướt, làm bóng bằng cật tre → khắc hoa văn (que tre · răng lược · vỏ sò) → phơi nắng 10 giây (thực tế 4–6 giờ) → đội gốm ra **bãi nung** bên trái nhà (phía rộng hơn) → nung lộ thiên 1 phút (thực tế 4–6 giờ) → **💧 Phun nước tạo màu** rồi đội gốm lên kệ: hỏa biến ngẫu nhiên (đỏ hồng, vàng đỏ, vệt đen xám), mỗi chiếc một độc bản. Trong phút nung mọi khách thấy lửa khói; xong gốm lên kệ cạnh bãi nung và kệ trong nhà, kệ 6 × 6 = 36 chỗ, giữ 36 chiếc gần nhất (bảng `anyen_pottery`, chạy `supabase_pottery.sql`).
- **Nghi thức Dâng y** (Nghi thức → 🟧 Dâng y, mở quanh năm), trong **Tịnh thất may y** (góc đông bắc, có nhánh đường đá): nhuộm vải (vàng nghệ · củ nghệ, vàng cam · lõi mít, nâu đất · củ nâu, nâu đỏ · đất son; mảnh vải nhúng chậu nhuộm), chọn 5/7/9 điều (có giải thích An-đà-hội, Uất-đa-la-tăng, Tăng-già-lê), khâu từng mảnh (đường chỉ hiện dần quanh mép, tiếng kéo chỉ, mỗi dải xong có một câu chánh niệm), mỗi mảnh một màu tùy ý; lời hồi hướng không bắt buộc → đội y nhiễu Phật 3 vòng (Niệm Phật · Niệm Pháp · Niệm Tăng, nhắc hơi thở, chuông khi sang vòng, cánh hoa rơi nhẹ quanh sân thiền) → hạ khay từ đầu xuống ngực, đặt dưới chân tượng, lạy 3 lạy (mỗi lạy một tiếng chuông) → ngồi niệm *Namo tassa…* 5 phút → hồi hướng → **người dẫn đầu đội y về kho** trong Tịnh thất. Khách khác thấy đoàn rước y thì bấm **"Cùng nhiễu Phật"** để đi theo sau, mỗi người một chỗ cách nhau 1,7 m, không đè lên nhau; hết 3 vòng người dẫn đầu làm lễ, những người đi cùng lần lượt ngồi tọa thiền. Bảng `anyen_kathina_robes` (cột `pieces`, `wish`; `supabase_kathina.sql`).
- **Kho vật phẩm và Túi An Yên** (áp dụng cho tấm y, bó hoa dâng, món gốm): áp dụng chung cho 4 kho (May Y, Hoa Dâng Phật, Bình Gốm, Lọ Hương & Túi Thơm), mỗi kho giữ 69 món theo Quy hoạch v3.3: **9 món trưng bày** = 6 món được chọn nhiều nhất + 3 món mới nhất; **60 món trong kho** = 6 món mới nhất + 54 món được chọn nhiều nhất; món nằm ngoài tỷ lệ này rời kho trước (`supabase_store_v33.sql`, cột `picks` = số lượt mang về túi, hàm `anyen_take`). Trong sổ kho, chạm **🎒 Mang về túi** để cất một bản vào Túi An Yên. Đồ tự làm tự vào túi. Túi giữ tối đa 36 vật phẩm (gồm cả vật phẩm thỉnh và quà tặng), có nút 🗑 Bỏ; đầy thì món cũ nhất tự rời túi. Túi lưu theo tài khoản trên máy chủ (bảng `anyen_bag_items`, `supabase_bag.sql`; tài khoản ẩn danh theo trình duyệt, đăng nhập thì theo tài khoản) và một bản trên máy; mọi vật phẩm đều tặng được cho người cùng phòng (hàm `anyen_gift_item` chuyển hẳn vật phẩm sang túi người nhận).
- **Sổ lưu niệm**: bệ hoa (9 bó), kho y (9 tấm), kệ gốm (9 chiếc) và kệ Lọ Ước & Túi thơm (9 món) bày theo quy tắc 6 được chọn nhiều nhất + 3 mới nhất; chạm vào bệ hoa, y dưới chân tượng, kệ gốm, kệ kho y (hoặc nút 📜) để mở danh sách đầy đủ (tên, ngày, chi tiết). Mỗi sổ trên Supabase giữ 69 món theo quy tắc kho 69/9 ở trên.
- Lối đi lát đá phiến lún vào nền đất, không có đèn. **Đường Ngũ quan**: vòng đá quanh chân đồi, nhánh tới từng nhà. Nhân vật ưu tiên đi trên đường đá (cỏ tính chi phí gấp 3), chỉ bước lên cỏ đoạn cuối.
- Máy quay: chụm hai ngón, cuộn chuột hoặc nút ＋/－ để thu phóng; tới nơi nào thì máy quay tự quay nhìn vào mặt tiền nơi đó. Giữa Sân đón và Sân chân đồi có **đài phun nước nhỏ ba tầng** (bồn đá tròn, nước tràn qua mép từng tầng).
- **Rừng thông kiểu Đà Lạt**: khoảng 600 cây cao thấp ngẫu nhiên (thân cao, tán xếp tầng ở ngọn; thông non hình nón), sinh từ hạt giống cố định nên mọi khách thấy cùng một khu rừng. Dưới gốc là thảm lá thông, trảng trống là thảm cỏ xanh lốm đốm vàng, điểm vài cụm hoa dại nhỏ nhiều màu (cúc, chuông, chùm sao), khóm dã quỳ và đá rêu.
- Mỗi loại cây/hoa/đá là một InstancedMesh (một lần vẽ). Không dùng bóng đổ. Cây, cổng, Nhà hoa lan và cây bồ đề che tầm nhìn thì **mờ đi** (không xoá).
- **🗺 Bản đồ** (nút bên phải hoặc Menu → Bản đồ & điểm đến): chạm bản đồ để đi bộ tới, chạm vào một nhà để đi tới trước cửa; chỗ đến luôn tránh khách khác (đến ngay mà chỗ đã có người thì đứng sang ô trống bên cạnh, cách 1,3 m); khi đi bộ, nhân vật vòng qua khách đang đứng trên đường, lối hẹp như cầu thì lách qua sát bên; 14 điểm đến nhanh, mỗi điểm có 🚶 Đi bộ và ✨ Đến ngay.
- Cao độ địa hình nằm trong `terrainHeight()`; dữ liệu bố cục ghi trong `data/world-pine_forest.json` (`nature` kind `pine_forest`, `buildings`, `props`).

## Nhà Niệm · nội thất và 4 hoạt động (House of Mindfulness · Đ1)

- Đi tới cửa Nhà Niệm (hoặc bấm **Vào phiên** của Lịch trị liệu) là mở gian bên trong 11 × 11 × 6,2 m: gỗ trầm `#4A3C2E`, cột `#261C14`, đá bazan `#4C4A43`, chiếu cói `#9E8969`. Cửa vòm Trăng (R 1,8 m) nhìn ra Hồ Niệm và sen trắng, giếng trời Oculus (R 1,8 m) rọi cột nắng xuống Đèn Thở. Vòng tọa cụ 1 Healer (vàng đồng) + 5 khách (xanh thông), bệ Chuông Đồng dưới bậu cửa.
- Giới hạn kỹ thuật: **1 PointLight** duy nhất (Đèn Thở), nội thất **1.588 tam giác** (< 1.750; kiểm bằng `window.__niem.tris()` khi phòng đang mở), 108 hạt là 1 InstancedMesh, ván/lam/chiếu vẽ bằng texture canvas thay vì thêm lưới. Điện thoại dọc tự mở rộng góc nhìn.
- **00 · Gột bụi**: chạm bồn đá (tiếng nước + chuông gió tre), rồi chọn **Solo** (không vào kênh nào, không ai thấy) hoặc **Phiên 1+5**. Phiên 1+5 dùng lại phần Lịch trị liệu: `anyen_space_enter` xếp vào kênh riêng `anyen:sp:nha_niem__s<phiên>`; không có phiên đang diễn ra thì báo nhẹ và ở lại Solo. Phiên hết giờ thì tự về Solo. Không cần chạy thêm SQL.
- **01 · Thở cùng Đèn Thở** 4–4–6 hoặc 4–7–8, 3 · 6 · 10 phút: quả cầu, ánh đèn và cột nắng co giãn theo nhịp. Trong phiên, Healer có nút **Thỉnh chuông đồng** và bắt đầu nhịp thở cho cả phòng (khách vào trễ được đồng bộ lại).
- **02 · Khoảng Lặng 18 phút**: ánh sáng dịu xuống tông ấm, chữ và nút tự ẩn sau 3 giây (chạm màn hình để hiện lại), chỉ còn gió thông và nước; chuông ở phút 0 · 9 · 18. Đọc trạng thái bài test AnSense (`anyen-ansense-v1`) nếu có; kết thúc gợi ý Khoảng Lặng sáu chặng của AnSense hoặc ghi Nhật ký An Yên.
- **03 · Lần chuỗi 108 hạt** (tường trái): chạm bảng hạt hoặc phím Space, tiếng gỗ gõ; mốc 18 · 54 · 108 vòng sáng đồng bừng lên và ghi nhẹ một dòng vào Nhật ký An Yên trên máy. Không streak.
- **04 · Bát Buông Bỏ & Kệ 9 thẻ** (tường phải): nỗi lo ≤ 80 ký tự được vẽ lên mặt nước rồi tan trong khoảng 5 giây; chữ chỉ nằm trong bộ nhớ tạm của trang, **không lưu, không gửi Supabase, không gửi vào kênh phiên**. Kệ thẻ rút 1 thẻ mỗi ngày (lưu số thẻ và ngày trên máy), ưu tiên thẻ khớp trạng thái AnSense.
- **Ngồi tọa thiền**: mỗi người hiện thành một nhân vật ngồi kiết già trên tọa cụ, mặt hướng Đèn Thở (68 tam giác/người; đủ 6 người là 1.692 tam giác). Solo chỉ thấy mình (mặc định K3, chạm tọa cụ khác để đổi). Trong Phiên 1+5, Healer luôn ngồi tọa cụ vàng đồng; khách vào sau tự ngồi vào chỗ trống đầu tiên hoặc chạm một tọa cụ trống để ngồi. Chỗ ngồi đi qua presence của kênh phiên (`anyenSpaceChat.meta({c})`), kèm màu áo mỗi người tự chọn (`col`), nên chỉ người trong cùng phiên thấy nhau; hai người chọn trùng chỗ thì ai vào trước giữ chỗ.
- Không tạo kho vật phẩm mới. Giai đoạn 2 (3 phong cách trong nhà) chưa làm.

## Phiên chung 6 người trong các nhà (27/11, đợt 1: Nhà Vị, Nhà Thanh)

- Dùng chung `roomShare(venue)` và `roomSeats(st,sh,seats,opt)` trong `js/rooms3d.js`: vào nhà là vào kênh chung của nhà qua `space-chat.js` (tối đa 6 người, thành viên đã đăng nhập; trong giờ phiên Healer thì người đã khớp lịch vào kênh phiên riêng). Ngoài kênh vẫn trải nghiệm riêng như cũ.
- **Thấy nhau ngồi**: người đang ngồi trên bồ đoàn hiện thành nhân vật ngồi đúng màu áo, kiểu áo, có tên (presence `c` = chỗ ngồi, `col`, `sty`; `c:-1` là đứng lên). Ai giữ chỗ trước được chỗ, người sau tự sang chỗ trống.
- **Nhà Vị · phiên trà**: vào phiên là tự tới ngồi; bồ đoàn đầu bàn cạnh ấm và bếp dành cho Healer. Healer bấm từng bước pha trà, cả phòng cùng thấy (`{k:'tea',s,inv}`, người vào trễ được gửi lại trạng thái); mỗi bước có một câu lời dẫn, Healer chạm **💬 Gửi lời dẫn** để gửi vào khung chat (`anyenSpaceChat.say`). Bước cuối **🙏 Mời trà cả phòng**: chén trước mặt mỗi người đầy trà, khách bấm **Nâng chén nhận trà** để nhận một lời nhắn, cả phòng thấy chén nâng lên (`{k:'cup'}`). Trước khi Healer bắt đầu, khách vẫn tự pha được.
- **Nhà Thanh**: mỗi người tự chạm chuông, chiêng, chuông gió; người cùng ở trong nhà nghe cùng tiếng đó (`{k:'cg',a}`), nhiều người chạm cùng lúc thì các tiếng ngân chồng lên nhau. Thiền âm thanh 3 phút vẫn là của riêng mỗi người.
- Nhà Sắc giữ ngắm hoa riêng từng người. Bản full và bản lite chạy cùng code. Không cần chạy thêm SQL.

### Đợt 2: Tư Gia, nhà chính Đảo Yên (27/11)

- Trong buổi hẹn (Chủ nhà + tối đa 5 bạn đã khớp), mọi người **thấy nhau đi lại, đứng ngồi tự do** (`roomSeats` với `walkers`: gửi `{k:'pos',x,z,a}` khi di chuyển, tối đa 5 lần/giây) và trò chuyện qua khung chat. **Chủ nhà pha trà, mời trà** như Healer ở Nhà Vị (`roomTea`, người dẫn là Chủ nhà: `space-chat.js` chuyển thêm `host`, `home`); khách không tự pha mà chờ Chủ nhà. Ngoài giờ hẹn hai nhà vẫn là không gian riêng, không hiện bảng trà.
- Tư Gia: 6 chén trên bàn trà tròn, chén thứ k ở trước bồ đoàn thứ k. Nhà chính Đảo Yên: bộ ấm chén trên bàn ăn, mỗi ghế ăn một chén (14 chỗ ngồi: 8 sofa, 6 ghế; presence `c` nay nhận 0–15).
- **Nối buổi hẹn Đảo Yên**: vào nhà chính là vào kênh `tu_dao_me__h<buổi>` (trước đây nhà chính không vào kênh nào). Nút **Vào phiên** của buổi hẹn Đảo Yên đưa tàu cập cầu tàu rồi tự đi lên trước cửa nhà chính; chạm cửa là vào gặp mọi người. Bản lite chỉ mời tới Tư Gia.

### Đợt 3: Nhà Hương, Nhà Chạm · lượt làm (27/11)

- Trong phiên Healer, Healer có hàng **Lượt làm**: 🙋 Healer làm mẫu · tên từng khách · 🌿 Mọi người tự làm (`roomTurns`, `{k:'turn',id}`). Người đang tới lượt làm như bình thường và gửi trạng thái sau mỗi bước (`{k:'snap',s}`); người khác thấy cảnh và bảng theo người đó, không bấm được, chờ tới lượt mình. Người vào trễ được gửi lại lượt và trạng thái.
- **Nhà Chạm**: thấy khối đất được nhào, dáng gốm, thân gốm cao dần theo từng vòng đi lùi, hoa văn; thấy người đang làm đi lùi quanh đôn (vị trí qua `roomSeats` walkers). Tới bước đội gốm ra bãi nung thì người làm tự đi ra như cũ.
- **Nhà Hương**: thấy mùi đang chọn sáng trên hai tủ, giọt tinh dầu rơi vào đèn xông, thảo mộc trên than, sương khói đổi màu theo bài hương; tới bước ngồi thở thì người xem được nhắc thở theo.
- Mỗi bước có một câu lời dẫn, Healer chạm **💬 Gửi lời dẫn bước này** để gửi vào khung chat. Ngoài phiên, hoặc khi chọn "Mọi người tự làm", ai cũng làm của mình như cũ.

## Nhà Văn Hóa · 36 người · Ca Múa Nhạc và 5 hoạt động tập thể

- Đi tới cửa Nhà Văn Hóa (hoặc mở `index.html?vao=nha_van_hoa`) là vào gian 16 × 11 × 6,8 m gỗ trầm `#42362A`, 6 cột `#2A1F15`, mái hai dốc có khe sáng cổ diêm dọc nóc. Sân khấu gỗ 6,4 × 2,8 m phía Nam, màn chiếu 16:9, 6 cụm bàn × 6 ghế = 36 chỗ, Tường Tây triển lãm 9 ô, Tường Đông 18 lời chúc và Quầy trà.
- Giới hạn kỹ thuật: **1 PointLight**, nội thất **1.374 tam giác** (1.404 khi 3 NPC đang múa và đủ 36 đèn; < 2.250, kiểm bằng `window.__vanhoa.tris()` khi phòng đang mở). 36 ghế là 1 InstancedMesh, **36 đèn hoa là 1 InstancedMesh**, sóng sáng trên sàn là 1 InstancedMesh, cổ vũ là 1 `Points`; chữ trên màn chiếu, tường chúc và triển lãm vẽ bằng texture canvas.
- **Đồng bộ 36 người**: dùng lại kênh cộng đồng sẵn có `anyen:sp:nha_van_hoa` (space-chat.js, `anyen_space_enter` tầng community, tối đa 36) và khung chat ẩn/hiện chung. Không cần chạy thêm SQL. Khách chưa đăng nhập vẫn chơi được một mình.
- **Người dẫn chương trình**: Healer/Admin có mặt sớm nhất (vai trò lấy từ `anyen_my_role`); vắng Healer/Admin thì người vào phòng sớm nhất dẫn tạm. Mọi máy chỉ nhận lệnh sân khấu, câu đố, thả đèn đồng loạt, hái lộc từ người dẫn.
- **Chỗ ngồi**: mỗi người có mặt hiện thành một nhân vật ngồi xếp bằng tọa thiền trên bục, màu áo theo màu trang phục đã chọn, quay mặt về sân khấu (2 InstancedMesh, 22 tam giác/người; đủ 36 người + 36 đèn + 3 NPC đang múa là **2.166 tam giác**). Người vào sau tự ngồi vào bục còn trống (xếp lần lượt theo giờ vào, vòng qua 6 cụm); chạm một bục trống để ngồi đúng chỗ đó, chạm bàn để chuyển sang bục trống đầu tiên của cụm. Bục có người thì báo tên người đang ngồi.
- **01 · Sân khấu Ca Múa Nhạc**: Múa Sen · Múa Quạt Lụa · Hòa tấu Đàn Tranh, Sáo Trúc, Đàn Bầu do 3 NPC low-poly diễn, nhạc ngũ cung tạo ngay trên máy theo mốc giây `sync_ts` (mỗi máy tự trừ độ lệch đồng hồ so với người dẫn, khách vào trễ được đồng bộ lại); hoặc người dẫn dán đường dẫn video https (mp4/webm cho phép CORS) để chiếu VideoTexture 16:9. Khán giả bấm 🌸 Cánh sen · 🎗️ Lụa vàng · 👏 Vỗ tay êm, hạt sáng bay từ cụm bàn quanh sân khấu.
- **02 · Hòa tấu 36 nhịp gõ ngũ cung**: phím 1–5 (C–D–E–G–A) hoặc 5 nút lớn; cụm C1/C4 Đàn Tranh, C2 Chuông Xoay, C5 Mõ & Chuông, C3 Sáo Trúc, C6 Đàn T'rưng. Chạm một bàn để đổi cụm (còn chỗ thì vào đúng cụm đó). Mỗi nốt tạo sóng ánh sáng trên sàn; nốt gửi theo lô 200 ms (`{k:'n',n:[[nốt,ms]]}`, vài byte mỗi nốt, tối đa 5 gói/giây/người).
- **03 · Thả 36 đèn hoa An Yên**: viết lời chúc ≤ 60 ký tự, bấm Thả đèn hoa; người dẫn có nút “Cả phòng cùng thả sau 10 giây” (đếm ngược trên màn chiếu). Đèn bay từ cụm bàn lên lơ lửng dưới vòm mái; chạm đèn để đọc lời chúc. Lời chúc chỉ gửi cho người đang trong phòng, không lưu.
- **04 · Đố vui văn hóa · Ghép câu đối · Đàm đạo**: người dẫn mở câu, cả phòng bấm chọn, tỷ lệ chọn hiện trực tiếp trên màn chiếu (người dẫn đếm phiếu), không chấm điểm; Hiện đáp án kèm một dòng giải thích. 🧧 Hái lộc: mỗi người nhận một lá lộc riêng, ghi vào Nhật ký An Yên.
- **05 · Tiệc trà**: rót trà ở Quầy Đông (cả phòng thấy), treo lời chúc lên Tường 18 thẻ, ngắm 9 tác phẩm đọc từ 4 kho 69/9 sẵn có (3 gốm · 2 hoa · 2 y · 2 Lọ Ước/Túi thơm, chỉ đọc, **không tạo kho thứ 5**), 🎁 Tặng quà mở Túi An Yên để tặng người cùng phòng.

## Lịch trị liệu · Healer tự mở lịch (Quy hoạch v3.3, Phần V)

- Trang `lich.html` (nút **🗓 Lịch trị liệu** trên thanh trên cùng và trong trang Tài khoản). Cần đăng nhập thành viên.
- **Healer** (tài khoản nhà trị liệu đã được Admin xác minh) mở khung 30 phút ở sáu Nhà của Rừng Yên (Hương, Sắc, Chạm, Vị, Thanh, Niệm), chọn một hoặc nhiều thứ trong tuần, lặp lại mỗi tuần. Lịch có hiệu lực ngay, không cần Admin duyệt. Các ô liền nhau ghép thành một phiên 60–180 phút. Hủy khung thì lịch khách đã đặt cho các ngày tới hủy theo.
- **Đặt lịch hai chiều**: thành viên xin tham gia một phiên (kèm lời nhắn), Healer bấm Đồng ý; hoặc Healer mời bằng email, khách bấm Đồng ý. Mỗi phiên tối đa 5 khách (khóa cứng trên máy chủ).
- **Phiên song song**: nhiều Healer có thể dẫn phiên cùng giờ ở cùng một Nhà. Mỗi phiên có `session_instance_id` và kênh trò chuyện riêng (`anyen:sp:<nhà>__s<phiên>`), tối đa 6 người. Người không có lịch vào Nhà đang có phiên thì trải nghiệm riêng.
- **Vào đúng ca**: từ 15 phút trước giờ phiên, trang chính hiện nút **Vào phiên** (`lich-nhac.js`); bấm là vào Rừng Yên và tới thẳng cửa Nhà đã đăng ký. Liên kết `index.html?vao=<id Nhà>` làm việc tương tự.
- **Nguyên tắc v3.9 (đợt 1, `supabase_phase1d.sql`)**: đã khớp một phiên thì không khớp thêm phiên chồng giờ (kể cả giờ mình đang dẫn phiên), muốn đổi phải hủy lịch cũ trước; mỗi khung giờ chỉ tự xin tối đa 1 phiên, lời mời thì nhận thoải mái; lời mời / lời xin chưa khớp tự **Hết hạn** khi phiên bắt đầu; hủy được bất cứ lúc nào trước giờ phiên; Đảo trị liệu tạm chưa nhận lịch. Lịch của tôi hiện cả lịch Đã hủy / Đã từ chối / Hết hạn.
- **Mời bạn tới Tư Gia / Đảo Yên (đợt 2, `supabase_phase1e.sql`)**: tab **Mời bạn** trong trang Lịch hẹn. Thành viên tạo một buổi hẹn đơn lẻ (Tư Gia ở Rừng Yên hoặc Đảo Yên ở Vịnh Yên, ngày trong 1 năm tới, 30 phút – 2 giờ), mời bạn bằng email; bạn bấm Đồng ý / Từ chối ở **Lịch của tôi**. Tối đa Chủ nhà + 5 bạn đã khớp; rà soát trùng giờ chung với lịch trị liệu; lời mời chưa khớp tự hết hạn khi buổi hẹn bắt đầu. Đến giờ, nút **Vào phiên** đưa tới Tư Gia / Đảo Yên; Chủ nhà và bạn đã khớp vào nhà của mình là cùng một kênh trò chuyện (`anyen:sp:tu_gia_me__h<buổi>`). Ngoài giờ hẹn Tư Gia vẫn là không gian riêng.
- **Đợt 3 (`supabase_phase1f.sql`)**: xin tham gia một phiên kèm **Lặp lại** 4 / 8 / 12 / 26 / 52 tuần (trong 1 năm). Tuần hiện tại là lời xin chờ Healer nhận; các tuần sau giữ **Lịch đăng ký**, đầu mỗi tuần tự mở để Healer duyệt và khớp. **Thông báo hủy**: Healer / Chủ nhà hủy thì người chơi được báo, người chơi hủy lịch đã khớp thì chủ phiên được báo (bảng `anyen_notices`, hiện ở trang Lịch hẹn và một dòng 🔔 ở trang chính; không gửi email). Healer đến giờ ca mở trang chính thì được đưa thẳng vào đúng Nhà (mỗi ca một lần).
- Supabase chính: dán một lần `supabase_lich_chinh.sql` (gộp sẵn phase1 → 1b → 1c → 1d → 1e → 1f, tạo lại bằng `tools/gop_sql_lich.sh`). Chưa chạy thì trang Lịch báo "Máy chủ chưa có Lịch hẹn", các trang khác không bị ảnh hưởng.

## Lưu ý
- Đây là bản beta; chưa được kiểm thử trực tiếp trên iPhone và nhiều thiết bị thật.
- Thiền đường cộng hưởng vẫn sử dụng SQL của phiên bản 3.4. Không chạy lại SQL nếu đã cấu hình.
- Không đưa `service_role` hoặc secret key vào GitHub.
