/* ================= CÂU HỎI =================
   Lấy từ bộ đề ôn tập VNR202 nhóm cung cấp (main.json, mã câu ghi cuối mỗi dòng), chỉ chọn câu đúng phạm vi nhóm 9 thuyết trình:
   tiến trình 1954–1975, ý nghĩa thắng lợi đối với Việt Nam, kinh nghiệm lãnh đạo và hạn chế của Đảng.
   Bỏ các câu về bối cảnh lịch sử và ý nghĩa quốc tế. Đáp án đúng đặt đầu, khi hiện sẽ xáo.
   Mỗi lượt chơi tối đa 10 câu: chặng 1 hỏi 3 câu, chặng 2 hỏi 3 câu, chặng 3 hỏi 4 câu (mỗi nhóm bốc ngẫu nhiên 1 câu). */
const QB={
// Chặng 1: 1954–1965 (mỗi nhóm một mốc, theo thứ tự thời gian)
1:[
 [["Hội nghị Trung ương nào của Đảng đề ra nghị quyết mở đường cho sự bùng nổ của phong trào Đồng khởi ở miền Nam đầu năm 1960?",["Hội nghị Trung ương lần thứ 15 (1/1959)","Hội nghị Trung ương lần thứ 12 (3/1957)","Hội nghị Trung ương lần thứ 13 (12/1957)","Hội nghị Trung ương lần thứ 14 (11/1958)"]], /* qfed27a1 */
  ["Ý nghĩa quan trọng của phong trào Đồng khởi là gì?",["Chuyển cách mạng miền Nam từ thế giữ gìn lực lượng sang thế tiến công","Lật đổ chính quyền Mỹ – Diệm","Buộc Mỹ phải ngồi vào bàn đàm phán","Buộc Mỹ phải ký Hiệp định Paris"]]], /* q8ecc089 */
 [["Đại hội III (9/1960) khẳng định nhiệm vụ cách mạng nào giữ vai trò quyết định nhất đối với sự phát triển của cách mạng cả nước?",["Cách mạng xã hội chủ nghĩa ở miền Bắc","Cách mạng dân tộc dân chủ nhân dân ở miền Nam","Cách mạng hai miền đều quyết định như nhau","Các phương án trả lời đều sai"]], /* qa82c04e */
  ["Đại hội III (9/1960) của Đảng đã thông qua đường lối nào?",["Cách mạng xã hội chủ nghĩa ở miền Bắc và cách mạng dân tộc dân chủ nhân dân ở miền Nam","Đánh đuổi thực dân Pháp và can thiệp Mỹ, giành độc lập và thống nhất thật sự cho dân tộc","Cả nước quá độ đi lên chủ nghĩa xã hội","Phát triển chế độ dân chủ nhân dân, gây cơ sở cho chủ nghĩa xã hội"]]], /* q6737012 */
 [["Từ năm 1961 đến 1965, Mỹ thực hiện chiến lược chiến tranh nào ở miền Nam Việt Nam?",["Chiến tranh đặc biệt","Chiến tranh đơn phương","Chiến tranh cục bộ","Việt Nam hóa chiến tranh"]], /* qa8526f1 */
  ["Âm mưu của Mỹ trong chiến lược “Chiến tranh đặc biệt” là gì?",["Dùng người Việt đánh người Việt","Dùng người Mỹ đánh người Việt","Dùng người Đông Dương đánh người Đông Dương","Dùng người Việt đánh người Việt và người Đông Dương đánh người Đông Dương"]], /* q2c4bb0f */
  ["Sau khi Mỹ tiến hành “Chiến tranh cục bộ”, Đảng xác định nhiệm vụ và mối quan hệ giữa hai miền như thế nào?",["Miền Nam là tiền tuyến lớn, miền Bắc là hậu phương lớn; bảo vệ miền Bắc là nhiệm vụ của cả nước","Miền Nam là hậu phương lớn, miền Bắc là tiền tuyến lớn; bảo vệ miền Bắc là nhiệm vụ của cả nước","Miền Nam là tiền tuyến lớn, miền Bắc là hậu phương lớn; bảo vệ miền Bắc là nhiệm vụ của miền Bắc","Miền Nam là tiền tuyến lớn, miền Bắc là hậu phương lớn; bảo vệ miền Bắc là nhiệm vụ của miền Nam"]]] /* q02479b1 */
],
// Chặng 2: 1965–1973
2:[
 [["Sau thất bại của “Chiến tranh đặc biệt”, Mỹ chuyển sang chiến lược chiến tranh nào?",["Chiến tranh cục bộ","Chiến tranh đơn phương","Việt Nam hóa chiến tranh","Đông Dương hóa chiến tranh"]], /* q226f6b5 */
  ["Thành quả quan trọng nhất của cuộc Tổng tiến công và nổi dậy Tết Mậu Thân 1968 là gì?",["Đánh bại ý chí xâm lược của Mỹ","Đánh bại quân đội Mỹ trên chiến trường","Đánh bại quân đội Sài Gòn","Đánh đổ chính quyền Sài Gòn"]], /* q7430af2 */
  ["Đâu là hạn chế của Đảng trong lãnh đạo, chỉ đạo các hoạt động quân sự năm 1968?",["Có biểu hiện chủ quan trong đánh giá tình hình, đề ra yêu cầu chưa sát thực tế","Thiếu tính sáng tạo, bất ngờ, táo bạo","Các trận đánh không có ý nghĩa chiến lược","Không buộc được địch phải xuống thang chiến tranh"]]], /* q630a60f */
 [["Sau khi lên cầm quyền (1969), Tổng thống Mỹ Nixon thay chiến lược “Chiến tranh cục bộ” bằng chiến lược nào?",["Việt Nam hóa chiến tranh","Chiến tranh tổng lực","Chiến tranh đơn phương","Chiến tranh đặc biệt"]]], /* q97500e4 */
 [["Hiệp định Paris (1/1973) đánh dấu hoàn thành nhiệm vụ nào của cách mạng miền Nam?",["Buộc quân đội Mỹ rút khỏi miền Nam","Thống nhất đất nước","Giải phóng miền Nam","Kết thúc chiến tranh"]], /* q276c8e7 */
  ["Hội nghị Trung ương 13 (1/1967) chủ trương mở mặt trận nào để tiến công địch?",["Mặt trận ngoại giao","Mặt trận chính trị","Mặt trận quân sự","Mặt trận binh vận"]]] /* q2a74d20 */
],
// Chặng 3: tên thành phố, ngày giải phóng, rồi các câu có thể hỏi ở đó (không có câu thì không hỏi)
3:[
 ["Phước Long","6-1-1975",["Chiến thắng Phước Long (1/1975) có ý nghĩa gì đối với quyết tâm giải phóng miền Nam trong hai năm 1975 – 1976?",["Đòn thăm dò chiến lược","Đòn đánh quan trọng","Đòn đánh quyết định","Đòn đánh mở màn"]], /* qd4c0807 */
  ["Cuối 1974 – đầu 1975, khi hạ quyết tâm giải phóng miền Nam trong hai năm 1975 – 1976, Bộ Chính trị đề ra mấy kế hoạch?",["2","1","3","4"]]], /* qa8ac51a */
 ["Buôn Ma Thuột","10-3-1975",["Ngày 18-3-1975, Bộ Chính trị quyết định vấn đề gì?",["Giải phóng miền Nam trong năm 1975","Giải phóng miền Nam trong hai năm 1975 – 1976","Giải phóng miền Nam trong tháng 4 năm 1975","Giải phóng miền Nam trước mùa mưa năm 1975"]], /* q88fa26e */
  ["Cuộc Tổng tiến công và nổi dậy mùa Xuân 1975 bắt đầu bằng chiến dịch nào?",["Chiến dịch Tây Nguyên (3/1975)","Tổng tiến công Mậu Thân (1968)","Chiến dịch Huế – Đà Nẵng (3/1975)","Chiến dịch Hồ Chí Minh (4/1975)"]]], /* qaee49e7 */
 ["Huế","26-3-1975"],
 ["Đà Nẵng","29-3-1975",["Ngày 25-3-1975, Bộ Chính trị bổ sung quyết tâm chiến lược: giải phóng miền Nam khi nào?",["Trước mùa mưa năm 1975","Trong năm 1975","Cuối năm 1975","Tháng 4 năm 1975"]], /* q1b5995c */
  ["Ai ra mệnh lệnh “Thần tốc, thần tốc hơn nữa, táo bạo, táo bạo hơn nữa, tranh thủ từng phút, từng giờ, xốc tới mặt trận, giải phóng miền Nam”?",["Võ Nguyên Giáp","Văn Tiến Dũng","Trần Văn Trà","Hoàng Văn Thái"]]], /* qfa8d03a */
 ["Cửa ngõ Sài Gòn","26-4-1975",["So với Điện Biên Phủ 1954, Chiến dịch Hồ Chí Minh 1975 khác ở kết quả và ý nghĩa nào?",["Kết thúc cuộc chiến tranh giải phóng dân tộc, chấm dứt ách thống trị của thực dân, đế quốc","Đập tan kế hoạch quân sự của địch, buộc địch ký hiệp định và rút quân","Giải phóng hoàn toàn miền Bắc, tạo tiền đề hoàn thành cách mạng dân chủ nhân dân","Làm xoay chuyển cục diện, tạo điều kiện giành thắng lợi cuối cùng"]], /* q95a64dd */
  ["Nhân tố hàng đầu bảo đảm thắng lợi của kháng chiến chống Mỹ (1954 – 1975) là sự lãnh đạo của Đảng, vì Đảng:",["Có đường lối cách mạng đúng đắn, sáng tạo, độc lập tự chủ","Tranh thủ được sự giúp đỡ của các nước xã hội chủ nghĩa","Lãnh đạo xây dựng miền Bắc thành hậu phương vững mạnh","Kết hợp sức mạnh dân tộc với sức mạnh thời đại"]], /* q3a180da */
  ["Cuộc kháng chiến chống Mỹ, cứu nước (1954 – 1975) kết thúc bằng thắng lợi của chiến dịch nào?",["Chiến dịch Hồ Chí Minh","Chiến dịch Tây Nguyên","Chiến dịch Huế – Đà Nẵng","Chiến dịch Đường 14 – Phước Long"]]] /* q5b3ba39 */
]};
