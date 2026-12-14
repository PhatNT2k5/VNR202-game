# Về Dinh Độc Lập

Game 3D trên trình duyệt cho phần thuyết trình VNR202, nhóm 9: kháng chiến chống Mỹ, cứu nước 1954–1975 và Đại thắng mùa Xuân 1975. Game có ba chặng:

1. **Đường Trường Sơn (1969–1972).** Lái xe ZIL‑157 trên đường 4 làn, né bom, nhặt vật phẩm.
2. **Hà Nội 12 ngày đêm (12/1972).** Phóng SAM‑2 bắn hạ B‑52.
3. **Tiến về Sài Gòn (1–4/1975).** Lái xe tăng 390 từ Tây Nguyên, qua Huế, Đà Nẵng về Sài Gòn. Xe tăng địch hiện kèm vòng ngắm co lại, bắn khi vòng chuyển xanh. Cảnh cuối là xe tăng húc đổ cổng Dinh Độc Lập rồi kéo cờ.

**Combo:** né sát vật cản, bắn trúng, trả lời đúng liên tiếp thì chuỗi tăng. Chuỗi 5 nhân điểm x2, chuỗi 10 nhân x3. Trúng đòn, bắn trượt, trả lời sai hoặc lỡ sự kiện thì mất chuỗi. Hệ số combo hiện trên bảng xếp hạng trực tiếp ở trang `/host`.

**Sự kiện bất ngờ:** còi báo động, màn hình đỏ, có khoảng 4 giây để xử lý. Mỗi sự kiện gắn một mốc trong kịch bản thuyết trình: ném bom chặn đường Trường Sơn, Đường 9 – Nam Lào 1971, B‑52 tập kích Hà Nội 12 ngày đêm, Buôn Ma Thuột 10/3/1975, truy kích trên đường số 7, Đà Nẵng 29/3/1975. Trong lúc làm sự kiện, màn chơi tạm dừng (vật cản, địch, xe đứng yên) nên không lo bị trúng đòn. Mỗi sự kiện một thao tác hợp với tình huống: bấm liên tục để san lấp hố bom hay truy kích, bấm đúng chuỗi phím mũi tên để đài radar khoá mục tiêu hay chọn đường vòng, giữ phím cho đầy thanh để pháo binh bắn chuẩn bị hay bám sát B‑52. Trên điện thoại có nút chạm tương ứng. Làm xong trong nửa thời gian đầu được thêm điểm "thần tốc".

Cả lượt chơi có tối đa 10 câu hỏi (chặng 1: 3, chặng 2: 3, chặng 3: 4), chọn từ bộ đề ôn tập VNR202, chỉ lấy phần nhóm 9 thuyết trình (tiến trình 1954–1975, ý nghĩa đối với Việt Nam, kinh nghiệm lãnh đạo và hạn chế của Đảng). Một lượt chơi khoảng 10 phút, nhịp thư thả: xe chạy chậm vừa phải, chặng 1 dài 2.300 m, chặng 2 hạ 20 chiếc B‑52, chặng 3 dài 3.000 m. Model, texture và âm thanh đều dựng bằng mã, theo tư liệu ghi trong [docs/tu-lieu-model.md](docs/tu-lieu-model.md).

## Hai cách chơi

- **Chơi một mình:** mở trang chủ `/`, nhập họ tên và MSSV rồi bấm Bắt đầu.
- **Phòng chơi cả lớp, kiểu Kahoot:**
  1. Người dẫn mở `/host` trên máy nối máy chiếu, chọn thời gian (6, 8 hoặc 10 phút, mặc định 10 phút), rồi bấm **Tạo phòng**.
  2. Màn hình hiện mã QR và mã phòng 6 số. Cả lớp quét mã, nhập họ tên và MSSV. Tên từng người hiện lên màn hình chiếu.
  3. Người dẫn bấm **Bắt đầu**. Game trên mọi máy tự chạy, đồng hồ đếm ngược trên màn hình chiếu và trên máy từng người.
  4. Trong lúc chơi, bảng xếp hạng top 10 trên màn hình chiếu cập nhật khoảng 2 giây một lần. Điểm từ máy người chơi gửi lên 3 giây một lần.
  5. Hết giờ (hoặc người dẫn bấm **Kết thúc sớm**), game trên mọi máy bị khoá và điểm được chốt. Màn hình chiếu công bố lần lượt hạng ba, hạng nhì rồi hạng nhất. Mỗi lần công bố có trống dồn và đèn rọi, sau đó bục dâng lên. Người hạng nhất có pháo giấy, kèn và tiếng vỗ tay. Tiếp theo là bảng điểm đầy đủ. Bấm **Tải bảng điểm (CSV)** để mở bằng Excel, hoặc **Công bố lại** để chiếu lại.

Âm thanh của màn hình chủ phòng bật khi bấm nút đầu tiên trên trang. Hãy nối loa máy chiếu trước khi bấm **Tạo phòng**.

Một số quy tắc của phòng chơi:

- Mỗi MSSV chỉ vào phòng trên một máy, để không ai vào thay tên người khác.
- Nếu lỡ tải lại trang, người chơi vào lại bằng đúng máy đó và chơi tiếp từ đầu chặng đang dở. Điểm tính lại từ mức lúc bắt đầu chặng đó.
- Khi hết giờ hoặc người dẫn bấm **Kết thúc sớm**, máy chủ vẫn nhận lần gửi chốt điểm của người chơi trong 6 giây. Màn hình chiếu chờ đủ khoảng đó rồi mới công bố top 3, nên không ai bị mất mấy điểm cuối.
- Mỗi lần gửi điểm có số thứ tự. Nếu mạng chậm làm gói cũ đến sau gói mới, máy chủ bỏ gói cũ, nên điểm không bị kéo lùi. Mỗi người chơi được lưu ở một ô riêng trong Redis, nên điểm của người này không thể ghi đè lên người khác.
- Bảng top 10 trên màn hình chiếu tự co chiều cao dòng để cả 10 dòng vừa màn hình (kể cả máy chiếu 1366×768).
- Người vào muộn vẫn chơi được, nhưng chỉ còn thời gian còn lại của phòng.
- Phòng tự xoá sau 6 giờ.

## Deploy lên Vercel

Phần game chỉ là file tĩnh. Phòng chơi cần thêm một hàm API (`api/room.js`, chạy dạng Vercel Function) và một cơ sở dữ liệu **Upstash Redis** để lưu điểm. Gói miễn phí của cả hai là đủ.

### Bước 1. Đưa repo lên Vercel

1. Đăng nhập [vercel.com](https://vercel.com) bằng tài khoản GitHub.
2. Bấm **Add New… → Project**, chọn repo `vnr202-game`, bấm **Import**.
3. Ở **Framework Preset** chọn **Other**. Để trống Build Command và Output Directory.
4. Bấm **Deploy**. Lúc này chế độ chơi một mình đã chạy được.

### Bước 2. Thêm Upstash Redis (bắt buộc cho phòng chơi)

1. Trong project trên Vercel, mở tab **Storage**, bấm **Create Database** (hoặc **Browse Marketplace**). Cũng có thể mở thẳng trang [Upstash trên Vercel Marketplace](https://vercel.com/marketplace/upstash).
2. Chọn **Upstash**, rồi **Upstash for Redis**, bấm **Install**. Có thể Vercel hỏi tạo tài khoản Upstash: chọn tạo mới qua Vercel cho nhanh.
3. Chọn gói **Free** và region gần Việt Nam nhất (ví dụ Singapore, `ap-southeast-1`). Đặt tên tùy ý rồi tạo.
4. Bấm **Connect Project**, chọn project `vnr202-game`, đánh dấu cả Production, Preview và Development.
5. Vercel tự thêm biến môi trường `KV_REST_API_URL` và `KV_REST_API_TOKEN`. Bạn không phải chép khoá nào vào code.
6. Mở tab **Deployments**, bấm **⋯ → Redeploy** ở bản mới nhất. Biến môi trường chỉ có tác dụng sau khi deploy lại.

Sau đó mở `https://<tên-project>.vercel.app/host` để tạo phòng. Nếu màn hình báo "Máy chủ chưa được kết nối Upstash Redis", hãy kiểm tra lại mục 4 và 6.

**Tạo Upstash riêng thay vì qua Vercel:** tạo database Redis trên [console.upstash.com](https://console.upstash.com). Sau đó vào **Settings → Environment Variables** của project trên Vercel, thêm `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN` (lấy ở mục REST API của database), rồi Redeploy.

> Đừng commit khoá Redis vào repo. Khoá chỉ nằm trong Environment Variables trên Vercel.

### Gói miễn phí có đủ không?

Gói Free của Upstash cho 500.000 lệnh mỗi tháng (theo trang giá của Upstash, tháng 12/2026). Một buổi 40 người chơi 15 phút dùng khoảng 50.000 lệnh, vậy đủ cho khoảng 10 buổi như thế mỗi tháng. Lớp đông hơn thì tốn nhiều lệnh hơn theo tỉ lệ.

## Chế độ admin (chỉ chủ game)

Admin mode dùng để test nhanh đồ họa, hoạt ảnh và lối chơi mà không phải chơi lại từ đầu như người chơi thường. Khoá admin đặt trên Vercel, không nằm trong code, nên người khác xem mã nguồn cũng không biết khoá.

**Đặt khoá (làm một lần):**

1. Trên Vercel, mở project, vào **Settings → Environment Variables**.
2. Thêm biến tên `ADMIN_KEY`. Giá trị là một mật khẩu dài, tự đặt, đừng dùng lại mật khẩu khác. Chọn cả Production và Preview rồi bấm **Save**.
3. Vào **Deployments**, bấm **⋯ → Redeploy**.

**Dùng:** mở `https://<tên-project>.vercel.app/?admin` rồi nhập khoá. Trình duyệt sẽ nhớ khoá, nên lần sau mở lại `/?admin` là vào thẳng. Bấm **Thoát admin** để xoá khoá khỏi máy.

Bảng admin ở góc phải màn hình có các chức năng sau:

- **Nhảy tới:** Menu, Chặng 1, Chặng 2, Chặng 3, Cảnh cuối.
- **Tua:** +10 giây, +30 giây, hoặc Gần cuối chặng. Ở cảnh cuối, nút này nhảy tới lúc húc cổng.
- **Tốc độ:** 0,25× (xem chậm hiệu ứng), 0,5×, 1×, 2×, 4×.
- **Bất tử:** không bị trừ điểm khi va chạm.
- **Bỏ qua câu hỏi:** bỏ qua cả thẻ giới thiệu chặng.
- **Camera tự do:** kéo chuột để nhìn, W A S D để đi, Q E để xuống và lên, Shift để đi nhanh, lăn chuột để đổi tốc độ.
- **Thông số:** FPS, số lệnh vẽ, số tam giác, số hạt hiệu ứng.
- **Ẩn giao diện:** phím H, dùng khi chụp ảnh màn hình.
- **Xem thử công bố top 3:** mở màn hình chủ phòng với dữ liệu giả. Không ghi gì vào máy chủ.

Khi đang ở admin mode, điểm không được lưu và không vào được phòng chơi. Nhập sai khoá quá 8 lần trong 15 phút thì bị khoá tạm.

## Chạy thử trên máy cá nhân

Cần Node.js 18 trở lên. Không cần Upstash, vì máy chủ chạy thử giả lập Redis trong bộ nhớ.

```bash
node dev/server.js
```

- Màn hình chủ phòng: http://localhost:3000/host
- Chơi một mình: http://localhost:3000/
- Admin: http://localhost:3000/?admin (khoá mặc định khi chạy thử là `admin`)
- Thử mạng chậm: `DEV_LAG=200 node dev/server.js` làm mỗi lệnh Redis trễ ngẫu nhiên tới 200 ms, để xem bảng xếp hạng khi nhiều người gửi điểm cùng lúc.

Để điện thoại trong cùng mạng Wi‑Fi quét được QR, mở trang host bằng địa chỉ IP của máy (ví dụ `http://192.168.1.5:3000/host`) thay cho `localhost`.

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Trang game, gồm cả chế độ một mình và người chơi trong phòng (`/?room=MÃ`) |
| `game.js` | Toàn bộ mã game, được ghép từ `src/` |
| `host.html` | Màn hình chủ phòng: mã QR, sảnh chờ, đồng hồ, bảng xếp hạng, bục vinh danh, xuất CSV |
| `api/room.js` | API phòng chơi (Vercel Function), lưu dữ liệu vào Upstash Redis |
| `api/admin.js` | Kiểm tra khoá admin (so với biến `ADMIN_KEY`) |
| `api/_lib.js` | Hàm dùng chung cho các API |
| `src/` | Mã nguồn game chia theo phần: lõi, model, từng chặng, cảnh cuối, phòng chơi |
| `build.js` | Ghép `src/*.js` thành `game.js` |
| `dev/server.js` | Máy chủ chạy thử trên máy cá nhân |
| `vendor/qrcode.js` | Thư viện tạo mã QR của Kazuhiko Arase (giấy phép MIT) |
| `docs/tu-lieu-model.md` | Tư liệu lịch sử dùng để dựng từng model |

## Sửa game

Sửa các file trong `src/`, rồi chạy lệnh sau để tạo lại `game.js`:

```bash
node build.js        # hoặc: npm run build:game
```

Commit cả `src/` và `game.js`. Vercel phục vụ `game.js` trực tiếp, không có bước build. Đừng thêm script tên `build` vào `package.json`: Vercel sẽ chạy nó rồi đòi thư mục `public` và báo lỗi `STATIC_BUILD_NO_OUT_DIR`.

Three.js r128 được tải từ cdnjs, và phông chữ được tải từ Google Fonts.
