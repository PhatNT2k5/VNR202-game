# Về Dinh Độc Lập

Game 3D trên trình duyệt cho phần thuyết trình VNR202, nhóm 9: kháng chiến chống Mỹ, cứu nước 1954–1975 và Đại thắng mùa Xuân 1975. Game có ba chặng:

1. **Đường Trường Sơn (1969–1972).** Lái xe ZIL‑157 trên đường 4 làn, né bom, nhặt vật phẩm.
2. **Hà Nội 12 ngày đêm (12/1972).** Phóng SAM‑2 bắn hạ B‑52.
3. **Tiến về Sài Gòn (1–4/1975).** Lái xe tăng 390 từ Tây Nguyên, qua Huế, Đà Nẵng về Sài Gòn. Cảnh cuối là xe tăng húc đổ cổng Dinh Độc Lập rồi kéo cờ.

Mỗi chặng có 5 câu hỏi lấy từ giáo trình. Model, texture và âm thanh đều dựng bằng mã, theo tư liệu ghi trong [docs/tu-lieu-model.md](docs/tu-lieu-model.md).

## Hai cách chơi

- **Chơi một mình:** mở trang chủ `/`, nhập họ tên và MSSV rồi bấm Bắt đầu.
- **Phòng chơi cả lớp, kiểu Kahoot:**
  1. Người dẫn mở `/host` trên máy nối máy chiếu, chọn thời gian (mặc định 15 phút), rồi bấm **Tạo phòng**.
  2. Màn hình hiện mã QR và mã phòng 6 số. Cả lớp quét mã, nhập họ tên và MSSV. Tên từng người hiện lên màn hình chiếu.
  3. Người dẫn bấm **Bắt đầu**. Game trên mọi máy tự chạy, đồng hồ đếm ngược trên màn hình chiếu và trên máy từng người.
  4. Trong lúc chơi, bảng xếp hạng top 10 trên màn hình chiếu cập nhật khoảng 2 giây một lần. Điểm từ máy người chơi gửi lên 3 giây một lần.
  5. Hết giờ (hoặc người dẫn bấm **Kết thúc sớm**), game trên mọi máy bị khoá và điểm được chốt. Màn hình chiếu hiện bục vinh danh top 3 và bảng điểm đầy đủ. Bấm **Tải bảng điểm (CSV)** để mở bằng Excel.

Một số quy tắc của phòng chơi:

- Mỗi MSSV chỉ vào phòng trên một máy, để không ai vào thay tên người khác.
- Nếu lỡ tải lại trang, người chơi vào lại bằng đúng máy đó và chơi tiếp từ đầu chặng đang dở. Điểm tính lại từ mức lúc bắt đầu chặng đó.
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

## Chạy thử trên máy cá nhân

Cần Node.js 18 trở lên. Không cần Upstash, vì máy chủ chạy thử giả lập Redis trong bộ nhớ.

```bash
node dev/server.js
```

- Màn hình chủ phòng: http://localhost:3000/host
- Chơi một mình: http://localhost:3000/

Để điện thoại trong cùng mạng Wi‑Fi quét được QR, mở trang host bằng địa chỉ IP của máy (ví dụ `http://192.168.1.5:3000/host`) thay cho `localhost`.

## Cấu trúc thư mục

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Trang game, gồm cả chế độ một mình và người chơi trong phòng (`/?room=MÃ`) |
| `game.js` | Toàn bộ mã game, được ghép từ `src/` |
| `host.html` | Màn hình chủ phòng: mã QR, sảnh chờ, đồng hồ, bảng xếp hạng, bục vinh danh, xuất CSV |
| `api/room.js` | API phòng chơi (Vercel Function), lưu dữ liệu vào Upstash Redis |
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
