# Tư liệu tham khảo cho model 3D – game "Về Dinh Độc Lập"

Mọi model trong game đều tự dựng bằng khối hình học Three.js (không dùng asset của người khác). Mỗi model dựng theo các chi tiết dưới đây.

**Bản 2 (11/12/2026):** dựng lại theo cách của img2threejs: mỗi model ghép từ nhiều khối (tiện tròn, đùn mặt cắt, khối méo cho tán lá), tô màu từng mặt theo tư liệu (vệt bùn, ngụy trang, gạch), có bóng đổ, bầu trời, địa hình, cây cối dùng chung. Không dùng fal-3d vì cần tài khoản fal.ai trả phí và sinh model bằng AI khó kiểm soát độ đúng lịch sử.

## 1. Xe tải ZIL-157 (chặng 1, Đường Trường Sơn)
- Kích thước dựng theo thông số: dài 6,93 m, rộng 2,32 m, cao 2,74 m. Xe 6×6, động cơ đặt trước. Mũi xe dài, lưới tản nhiệt đặc trưng (biệt danh "cá sấu"). Hai cầu sau đặt sát nhau (chiều dài cơ sở 3.665 + 1.120 mm).
- Thùng hàng phủ bạt. Trên nóc cabin và bạt có cành lá ngụy trang.
- Đèn gầm chiếu xuống mặt đường (mô phỏng "đèn rùa" của lái xe Trường Sơn), có pháo sáng dù treo trên trời.
- Bản 2 thêm: chắn bùn trước tròn lớn, cabin bo tròn, kính chắn gió 2 tấm, thùng gỗ 3 ván có cọc, khung bạt, thùng hàng và bao gạo trong thùng, lốp có gai, thùng nhiên liệu bên sườn.
- Đường Trường Sơn: đường đất đỏ 4 làn có vệt bánh xe, cọc tiêu sơn trắng hai bên dẫn đường ban đêm, bom nổ chậm được cắm cờ đỏ đánh dấu, binh trạm Đoàn 559 bên đường, hố bom có gờ đất hắt lên và đọng nước. Máy bay F-4 của Mỹ bay qua thả bom (vòng đỏ báo chỗ bom rơi).
- Nguồn:
  - https://en.wikipedia.org/wiki/ZIL-157 (thông số)
  - https://baophapluat.vn/ky-vat-tu-con-duong-huyen-thoai-post39613.html (đèn rùa, pháo sáng dù, triển lãm "Huyền thoại Đường Trường Sơn" ở Bảo tàng Lịch sử Quân sự Việt Nam)
  - https://vtcnews.vn/dan-phuong-tien-vu-khi-gop-phan-lam-nen-chien-thang-tai-nga-ba-dong-loc-ar769506.html

## 2. Tên lửa SAM-2 (đạn V-750, bệ phóng SM-63) (chặng 2)
- Đạn có 2 tầng: tầng đẩy dùng nhiên liệu rắn, có 4 cánh lớn; tầng hành trình dùng nhiên liệu lỏng, có cánh giữa thân và cánh lái ở mũi. Mô phỏng cảnh tầng đẩy tách ra sau khoảng 1 giây.
- Ngòi nổ vô tuyến cận đích, kích nổ khi cách mục tiêu khoảng 60 m. Bán kính sát thương khoảng 65 m.
- Bệ phóng đơn trên chân chữ thập, có xe ra-đa điều khiển đặt gần trận địa.
- Bản 2: bệ phóng đặt trong ụ đất đắp có bao cát, trên các ngọn đồi ven thành phố; đài điều khiển SNR-75 có cụm ăng-ten máng ngang và máng đứng.
- Nguồn:
  - https://tienphong.vn/hanh-trang-nguoi-linh/598585/SAM-2-khac-tinh-cua-%E2%80%98sieu-phao-dai-bay%E2%80%9D-B-52-tpol.html
  - https://nhandan.vn/sam-2-quat-do-phao-dai-bay-b-52-post564988.html

## 3. Máy bay B-52 (chặng 2)
- B-52D bụng sơn đen, lưng sơn ngụy trang. Cánh gắn cao trên thân, xuôi sau và võng xuống ở đầu cánh. Có 8 động cơ chia thành 4 cụm đôi, thùng dầu phụ gần mút cánh, cánh đuôi đứng cao.
- Bay thành tốp 3 chiếc theo đội hình tam giác, độ cao ném bom 9–11 km (theo Nhân Dân). Trong game, máy bay xuất hiện riêng lẻ hoặc thành cặp giãn cách xa (để không dính chùm), ở khoảng cách 170–540 m, độ cao góc 13–34°, tốc độ khác nhau; khoảng cách và độ cao đã thu nhỏ để chơi được.
- Rải thảm: mỗi B-52 thả một dải 16 quả bom, nổ nối tiếp nhau trên thành phố, để lại đám cháy.
- Bối cảnh Hà Nội: thành phố trong đêm, sông Hồng, cầu Long Biên (các nhịp giàn thép, nhịp hẫng nhô cao trên trụ), đèn pha, đạn pháo cao xạ.
- Số liệu trong game lấy theo giáo trình: 12 ngày đêm (18 đến 30/12/1972), bắn rơi 84 máy bay, trong đó có 34 B-52.
- Nguồn:
  - https://nhandan.vn/sam-2-quat-do-phao-dai-bay-b-52-post564988.html
  - https://special.nhandan.vn/HaNoi12ngaydem/index.html

## 4. Xe tăng 390 (Type 59) và 843 (T-54) (chặng 3 và cảnh cuối)
- Xe 390 là xe tăng T-59 hạng trung do Trung Quốc sản xuất. Xe 843 là T-54 hạng trung do Liên Xô sản xuất. Cả hai xe thuộc Lữ đoàn xe tăng 203.
- Hình dáng dựng theo họ T-54: tháp pháo hình vòm đặt lệch về phía trước, pháo 100 mm nòng dài, 5 bánh chịu lực lớn mỗi bên (khoảng cách giữa bánh 1 và bánh 2 rộng hơn), không có bánh đỡ xích, thùng dầu phụ ở đuôi, súng máy phòng không trên nắp tháp pháo. Số hiệu sơn trắng trên tháp pháo. Xe cắm cờ Mặt trận Dân tộc Giải phóng miền Nam Việt Nam.
- Diễn biến cảnh cuối: xe 843 (Đại đội trưởng Bùi Quang Thận) tới trước nhưng húc vào cổng phụ bên trái và bị kẹt lại. Xe 390 húc đổ cổng chính, theo lệnh của Chính trị viên Vũ Đăng Toàn. Báo Giáo dục ghi thời điểm là 10 giờ 45. Theo giáo trình, lá cờ được cắm trên nóc Dinh lúc 11 giờ 30 phút ngày 30-4-1975.
- Bản 2: thân xe đùn theo mặt cắt dọc, tháp pháo tiện tròn, xích từng mắt chuyển động theo bánh, bánh sao chủ động ở sau, 3 thùng dầu ngoài bên phải, 2 thùng phuy ở đuôi, súng DShK, đèn hồng ngoại ở xe 843 (T-54), vệt bùn ở thân dưới.
- Bản gốc xe 390 hiện ở Bảo tàng Tăng thiết giáp, bản gốc xe 843 ở Bảo tàng Lịch sử Quân sự Việt Nam. Hai xe trưng bày tại Dinh Độc Lập là xe cùng loại.
- Nguồn:
  - https://giaoduc.net.vn/tieu-diem/anh-can-canh-2-chien-xa-huyen-thoai-tro-thanh-bao-vat-quoc-gia-post99479.gd
  - https://daibieunhandan.vn/thoi-khac-lich-su-xe-tang-huc-do-cong-dinh-doc-lap-10371074.html
  - https://news.laodong.vn/du-lich/tin-tuc/muc-so-thi-xe-tang-843-huc-do-cong-phu-dinh-doc-lap-ngay-3041975-1499562.html
  - https://tienphong.vn/hanh-trang-nguoi-linh/603959/Hanh-trinh-tro-thanh-bao-vat-quoc-gia-cua-xe-tang-390-tpp.html

## 5. Dinh Độc Lập (cảnh cuối)
- Theo trang chính thức của Dinh Độc Lập: nhà chính cao 26 m, mặt bằng hình chữ T. Có 3 tầng chính, 2 tầng lửng, sân thượng, tầng trệt và tầng hầm. Mặt bằng tổng thể theo hình chữ CÁT (吉).
- Mặt tiền: ban công tầng 2, tầng 3 và mái hiên tạo thành chữ HƯNG (興). Các mái hiên và ban công xếp thành 3 nét ngang của chữ TAM (三).
- Tầng 2 có rèm hoa đá cách điệu đốt trúc bao quanh, lấy ý từ cửa "bàn khoa" của cung điện Huế.
- Sân thượng có lầu Tứ Phương Vô Sự hình chữ KHẨU (口). Kết hợp với cột cờ chính giữa tạo thành chữ TRUNG (中).
- Phía trước có bãi cỏ hình bầu dục đường kính 102 m và hồ bán nguyệt trồng sen trước sảnh.
- Kiến trúc sư: Ngô Viết Thụ.
- Nguồn:
  - https://dinhdoclap.gov.vn/en/?p=409
  - https://znews.vn/chuyen-dinh-doc-lap-bang-khuang-kien-truc-su-ngo-viet-thu-post533517.html

## 6. Máy bay F-4 Phantom II (chặng 1, chặng 2)
- Cường kích hai động cơ của Mỹ: thân thon, buồng lái 2 chỗ, cánh có mút vểnh lên, đuôi ngang chúc xuống, sơn ngụy trang Đông Nam Á (nâu vàng, 2 tông xanh), bụng xám nhạt.
- Nguồn: https://en.wikipedia.org/wiki/McDonnell_Douglas_F-4_Phantom_II

## 7. Xe tăng địch (chặng 3)
- Dựng theo kiểu M48 mà quân đội Sài Gòn sử dụng: tháp pháo đúc hình trứng dài, pháo 90 mm có hãm nòng chữ T, 6 bánh chịu nặng và bánh đỡ xích mỗi bên. Không vẽ phù hiệu.
- Nguồn: https://en.wikipedia.org/wiki/M48_Patton

## 8. Bối cảnh chặng 3
- Đường quốc lộ quanh co, đổi cảnh theo vùng: rừng và rừng cao su (Phước Long), cao nguyên đất đỏ bazan với cà phê, thông (Buôn Ma Thuột), đồng bằng lúa nước, tre, nhà mái ngói (Huế), bờ biển, dừa, núi đá vôi Ngũ Hành Sơn (Đà Nẵng), phố nhà ống, cây sao dầu (cửa ngõ Sài Gòn).
- Kỳ Đài Huế: 3 tầng thành gạch thu nhỏ dần, có lỗ châu mai, cột cờ trên đỉnh. Ngày 26-3-1975 cờ Giải phóng tung bay trên Kỳ Đài. Nguồn: https://vi.wikipedia.org/wiki/K%E1%BB%B3_%C4%91%C3%A0i_Hu%E1%BA%BF
- Ngũ Hành Sơn: cụm 5 núi đá vôi ven biển Đà Nẵng. Nguồn: https://vi.wikipedia.org/wiki/Ng%C5%A9_H%C3%A0nh_S%C6%A1n

## 8b. Nâng cấp chặng 3 (góp ý lần 2)
- Bộ texture chung tự vẽ: ngói, tường vôi ố chân, ván gỗ, mái tranh, cửa chớp, cửa pa-nô, mặt tiền tiệm tạp hóa, biển hiệu sơn tay, gạch, vỏ cây, ruộng lúa, mái tôn, cột cây số QL1.
- Nhà ngói ba gian (Huế, ven biển): nền gạch, hiên 4 cột gỗ, 3 cửa, mái ngói 4 mái, bờ nóc cong, chum nước, đống rơm, bàn thờ thiên.
- Nhà sàn Tây Nguyên: cột gỗ, sàn cao, vách ván, mái tranh dốc, cầu thang.
- Nhà ống phố Sài Gòn: mặt tiền hẹp, tầng trệt bán hàng, mái hiên tôn, biển hiệu, cửa chớp, ban công lan can sắt, bồn nước trên mái; xếp liền dãy hai bên đường.
- Địa hình đồi theo vùng (Tây Nguyên cao nhất, đồng bằng phẳng, bờ biển có bãi cát và nước), ruộng lúa hai bên đường ở đồng bằng, cỏ ven đường, rừng cao su trồng thành hàng, thuyền thúng trên bãi biển, xác xe M113 bỏ lại ven đường còn cháy, người dân đội nón lá đứng hai bên đường, có người cầm cờ.
- Xe tăng: thêm tấm chắn sóng chữ V và mắt xích dự phòng trên giáp trước, đèn có lồng bảo vệ, cáp kéo, ống xả bên trái, kính tiềm vọng, khối quan sát quanh tháp chỉ huy, vết bẩn trên thân, cành lá ngụy trang, 3 chiến sĩ đội mũ cối ngồi trên thân xe (chặng 3). Xe tăng địch M48A3 thêm đèn pha lớn trên nòng, giỏ đồ sau tháp, bánh đỡ xích.

## 9. Cảnh cuối: hạ cờ, kéo cờ
- Theo góp ý của nhóm: sau khi xe 390 húc đổ cổng chính, camera lên nóc Dinh; lá cờ của chính quyền Sài Gòn (nền vàng 3 sọc đỏ) trên cột cờ được hạ xuống, sau đó lá cờ Mặt trận Dân tộc Giải phóng miền Nam (nửa đỏ nửa xanh, sao vàng) được kéo lên, kèm chú thích 11 giờ 30 phút ngày 30-4-1975 theo giáo trình.

## Nội dung kiến thức
Toàn bộ câu hỏi và số liệu lấy từ giáo trình Lịch sử Đảng Cộng sản Việt Nam, Chương 2, mục II.2.c và II.3 (bản PDF trong project, trang in 108–116). Bản chép lại ở `nhom9/trich-doan-giao-trinh-nhom9.md`.

## 10. Cảnh cuối làm lại (bản 4, 11/12/2026)

- **Sân Dinh:** bãi cỏ hình bầu dục đường kính 102 m, có đường xe chạy vòng quanh. Hồ nước bán nguyệt trồng sen và súng chạy dọc mặt tiền sảnh chính. Quanh khuôn viên là vườn cây cổ thụ. Góc trái, phía đường Nguyễn Thị Minh Khai, có một nhà bát giác mái ngói cong. Khuôn viên rộng 120.000 m², mặt trước nhìn ra đường Nam Kỳ Khởi Nghĩa. Nguồn: [VinWonders – Dinh Độc Lập Sài Gòn](https://vinwonders.com/vi/wonderpedia/news/dinh-doc-lap-sai-gon/), [Dinh Độc Lập – Kiến trúc](https://dinhdoclap.gov.vn/en/?p=409).
- **Diễn biến:** xe 843 húc cổng phụ bên trái và bị kẹt. Chính trị viên Vũ Đăng Toàn ra lệnh "Lập tức đâm thẳng vào", xe 390 húc đổ cổng chính để mở đường cho bộ đội theo sau. Đại đội trưởng Bùi Quang Thận cắm cờ trên nóc Dinh, có Vũ Đăng Toàn yểm trợ. Người dân Sài Gòn đổ ra đường khi cờ được kéo lên. Nguồn: [Nhân Dân – Chuyện về kíp xe tăng 390](https://special.nhandan.vn/chuyen-ve-kip-xe-tang-390/index.html), [Đại biểu Nhân dân – Thời khắc xe tăng húc đổ cổng Dinh](https://daibieunhandan.vn/print/10371074.html).
- **Phần dựng thêm để cảnh sinh động, không lấy từ một bức ảnh cụ thể:** đoàn xe tăng theo sau (không ghi số hiệu), bộ binh chạy vào sân, dân chúng hai bên đại lộ vẫy cờ, đàn chim bay lên khi cổng đổ.
- **Âm thanh:** mọi tiếng động và nhạc nền được tổng hợp bằng WebAudio, gồm động cơ, xích xe, tiếng húc kim loại, trống, kèn, tiếng hò reo. Giai điệu do nhóm tự sáng tác, không dùng bản nhạc có sẵn.

## 11. Bộ đội có khớp xương (bản 5, 11/12/2026)
- Mỗi người gồm hông, thân, đầu, hai cánh tay, hai cẳng tay, hai đùi, hai cẳng chân, nối theo chuỗi khớp. Chạy có vung tay, co gối, nghiêng người, nhún theo bước; tới nơi thì giơ súng, nhảy mừng, vẫy cờ.
- Trang bị theo hình ảnh quen thuộc của Quân Giải phóng năm 1975: mũ cối có sao đỏ, quân phục xanh lá, áo đạn (túi băng đạn) trước ngực, ba lô con cóc, dép cao su, súng AK báng gỗ; vài chiến sĩ cầm cờ Mặt trận Dân tộc Giải phóng (nửa đỏ, nửa xanh, sao vàng). Đây là dựng minh hoạ, không mô phỏng một người cụ thể.
