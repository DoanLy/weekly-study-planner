# Handoff — Weekly Study Planner

Ghi lại bối cảnh phiên làm việc gần nhất để phiên sau (người hoặc AI) có đủ thông tin tiếp tục, không phải dò lại từ đầu.

**Quy tắc chuẩn cho project này: luôn cập nhật file này TRƯỚC MỖI LẦN `git push`.**

**Quy tắc thứ hai (BẮT BUỘC, nhắc lại lần 2 ngày 2026-10-17): làm xong là PUSH NGAY — không chờ người dùng hỏi "push chưa", không hỏi xin phép push.**
- Xong mỗi yêu cầu (đã build + verify xong) → cập nhật file này → `git add` **tất cả** file đã thay đổi → `git commit` → `git push origin main`, ngay trong cùng lượt trả lời.
- Áp dụng cho mọi thay đổi, kể cả nhỏ. Chỉ không push khi việc còn dở dang hoặc đang chờ người dùng xác nhận một điểm chưa rõ.
- Báo lại cho người dùng mã commit đã push ở cuối câu trả lời.

## Thông tin project

- Local source: `C:\Users\lenovo\Documents\Codex\2026-06-02\b-n-c-n-nh-app\work\weekly-study-planner`
- GitHub: https://github.com/DoanLy/weekly-study-planner.git (branch `main`)
- Vercel project: `files-mentioned-by-the-user-weeklyplanner` (org `doanlys-projects`), production tại https://files-mentioned-by-the-user-weeklyp.vercel.app/
- Toàn bộ UI nằm trong 1 file: `src/App.jsx` (~4980 dòng, React + Vite + Tailwind + lucide-react)
- **Data lưu trong Postgres (Neon, qua Vercel Marketplace integration)**, không còn dùng Google Sheets. Local state vẫn cache trong `localStorage` (key `weekly-study-planner-data`) để mở app offline được, đồng bộ 2 chiều với API `/api/data` (`api/data.js`, serverless function dùng `@neondatabase/serverless`).
  - Bảng Postgres: `app_data(id text primary key, data jsonb, updated_at timestamptz)` — chỉ 1 row cố định `id = 'planner'` chứa toàn bộ state.
  - Env var cần thiết: `DATABASE_URL` (Vercel tự inject vào Production/Preview/Development; local dev cần chạy `npx vercel env pull .env.local` để có file này — đã có sẵn, không cần chạy lại trừ khi bị mất).
  - Chạy dev đầy đủ (kèm API) bằng `npx vercel dev` chứ không phải `npm run dev` thuần (Vite thuần không chạy được `/api/*`). `.claude/launch.json` đã cấu hình sẵn preview tool dùng `vercel dev`.

## ⚠️ Lưu ý vận hành quan trọng (đọc trước khi test local)

1. **`DATABASE_URL` local trỏ THẲNG vào DB thật của production** — không có DB riêng cho dev/preview. Mọi thao tác test qua `vercel dev` đều đọc/ghi dữ liệu thật.
2. **Sự cố đã xảy ra (2026-07-08)**: một tiến trình `vercel dev` không chết hẳn dù đã gọi lệnh dừng (Windows không kill sạch process con), để lại state cũ trong bộ nhớ và tự động ghi đè dữ liệu thật vài phút sau đó (mất 1 topic Speaking của người dùng — đã khôi phục lại đúng nguyên bản 2 lần). Đã sửa code (`hasLoadedRemote` giờ chỉ set ở nhánh success/failure riêng của từng request, không dùng `.finally()` chung; thêm `Cache-Control: no-store`), nhưng nguyên nhân gốc là **process con bị mồ côi**, không chỉ do code.
3. **Quy trình test local an toàn**: trước khi `preview_start`, kiểm tra không còn process node nào đang chạy (`Get-Process node`). Sau khi `preview_stop`, PHẢI xác nhận lại bằng `Get-Process node` / `Get-NetTCPConnection -LocalPort 5173` rằng nó thực sự đã chết — đừng tin thông báo "stopped" của tool. Nếu nghi ngờ dữ liệu bị ảnh hưởng, so sánh ngay với snapshot đã biết là đúng và khôi phục lập tức.

## Các việc đã hoàn thành (các phiên gần đây, mới nhất ở trên)

### Automation: bài Character và bản tiếng Anh (2026-12-24)
- Bài mới `public/automation/java-character.html`, menu Java Basic ngay dưới String.
- Bản tiếng Anh: `public/automation/en/*.html` là **file sinh ra**, không sửa tay. Bản gốc là trang tiếng Việt; bản dịch ở `scripts/i18n/en/*.json` (đoạn tiếng Việt → English).
- Sửa hoặc thêm bài: `python scripts/i18n/build.py --missing <thư mục>` để lấy đoạn chưa dịch, thêm bản dịch vào JSON, rồi `python scripts/i18n/build.py`. Đoạn chưa dịch sẽ hiện tiếng Việt ở bản Anh. Tên menu tiếng Anh: `titleEn` trong `lessons.js`.
- Nút Tiếng Việt / English nằm trong `lesson-nav.js`, lựa chọn lưu ở localStorage `automation-lang`.

### Automation: thêm trang "Bài tập Locator" (2026-12-23)

- File mới `public/automation/locator-exercises.html`, menu nằm ngay dưới "Cách locator". 30 bài: 1–10 tình huống phỏng vấn, 11–20 cú pháp CSS, 21–30 cú pháp XPath.
- Mỗi bài tự chấm trong trình duyệt: element cần tìm đánh dấu `data-t` trong `<script class="src">`; `<script class="alt">` là giao diện đã đổi để bắt locator dễ gãy; `data-kind`/`data-need` buộc dùng đúng cú pháp đang luyện. Số câu đúng không lưu, tải lại là về 0.
- Verify: đáp án mẫu của 30 bài đều chấm đúng trên preview UI-only, không chạy bằng Selenium.

### Automation: giải thích chi tiết CSS 2.8–2.11 và toàn bộ XPath (2026-12-23)

- `locator-syntax.html`: viết lại mục 2.8–2.11 và 3.1–3.20 theo mẫu của mục 2.7: đoạn giải thích, ý gạch đầu dòng, HTML minh họa, ví dụ có chú thích số kết quả (kể cả trường hợp 0 kết quả). Mục mới viết theo mẫu này.
- Verify: chạy selector CSS/XPath trên HTML minh họa trong trình duyệt, khớp chú thích. Ví dụ Java (3.20) chưa chạy bằng Selenium.

### Automation: thêm HTML minh họa cho "Cách locator" (2026-12-23)

- `locator-syntax.html`: các mục CSS, XPath, Relative Locator có thêm khung "HTML minh họa" trước ví dụ. Mục mới thêm cũng theo thứ tự Cú pháp → HTML → Ví dụ.
- Viết lại mục 2.5 (dấu phẩy) và 2.7 (con, con cháu); thêm vào 1.3 By.className cách tìm theo hai class.
- Verify: chạy selector CSS/XPath trên chính HTML minh họa trong trình duyệt. Code Java và Relative Locator chưa chạy bằng Selenium.

### Automation: đồng bộ style tiêu đề các bài (2026-12-23)

- File chung `public/automation/lesson-titles.css` (h2 khối xanh, h3 vàng, h4 đỏ), được link ở cuối `<head>` của cả 10 bài. Bài mới chép từ bài cũ phải giữ thẻ `<link>` này.
- `locator-syntax.html`: bỏ màu tiêu đề riêng. `locator-concepts.html`: bỏ mục "nth-of-type và nth-child".
- Verify: preview UI-only, kiểm tra màu tiêu đề và không tràn ngang ở khung rộng 1000px.

### Automation: gộp 4 bài thành "Kiến thức nền về Locator" (2026-12-23)

- File mới `public/automation/locator-concepts.html`, đứng ngay trên "Cách locator" trong menu. Gộp từ `locator-basic`, `xpath-text`, `css-selector`, `locator-tips` (sau khi đã chỉnh theo review: bỏ bài tập, bảng tra cứu, SelectorsHub; viết lại mục attribute/property và element khó bắt).
- 4 file cũ đã **xoá khỏi repo** theo yêu cầu (khôi phục được từ commit `471d1b8`). Sửa nội dung thì sửa ở `locator-concepts.html`.
- Cũng đã xoá `xpath-axes.html` và `xpath-conditions.html` (đã gỡ menu trước đó); khôi phục được từ commit `94d8ac6`.
- Verify: preview UI-only; các bước DevTools ở mục "Element khó bắt" chưa chạy thử trên DevTools thật.

### Automation: chỉnh 3 bài XPath theo review trên preview (2026-12-23)

- `locator-basic.html`: bỏ mục XPath tuyệt đối/tương đối, Trang mẫu, DevTools, Bốn điều kiện chọn locator, Dùng locator trong test script, Lỗi hay gặp; viết lại mục "Khi developer đổi giao diện"; bài tập tự kèm HTML cần dùng.
- `xpath-text.html`: viết lại "Thuộc tính và hàm", "Chữ hiển thị và giá trị thuộc tính", "Lỗi hay gặp" bằng ví dụ cụ thể; bỏ phần "Cách dùng" và "Ứng dụng trong Automation".
- `xpath-conditions.html`: bỏ mục "and, or, not" và "not", viết lại "Index trong XPath" có ví dụ. Bài này đã **gỡ khỏi menu** (`lessons.js`), file vẫn giữ.
- `xpath-axes.html`: cũng đã **gỡ khỏi menu**, file vẫn giữ.
- Verify: xem trên preview UI-only (port 5174).

### Automation: bỏ nội dung trùng với "Cách locator" ở 5 bài (2026-12-23)

- `locator-basic`, `xpath-text`, `xpath-conditions`, `xpath-axes`, `css-selector`: bỏ mục và ví dụ cú pháp đã có trong `locator-syntax.html` (người dùng đã duyệt danh sách), giữ lưu ý, so sánh, ứng dụng, lỗi hay gặp, bài tập; đánh số lại.

### Automation: chỉnh bài "Cách locator" theo review (2026-12-22)

- `locator-syntax.html`: thêm màu cho tiêu đề, đề mục con, code (khung code giữ màu xám như các bài khác); bỏ in đậm trong đoạn lý thuyết; bỏ mục "Cú pháp chung và trang mẫu" (cả HTML mẫu), còn 5 mục.
- Bổ sung 12 mục cú pháp còn thiếu (XPath, CSS, Relative) sau khi đối chiếu 5 bài Locator/XPath/CSS. Đã kiểm tra cú pháp selector trên trình duyệt; chưa chạy code Java.

### Automation: bài "Cách locator" (2026-12-22)

- File mới `public/automation/locator-syntax.html`, đứng thứ hai trong menu "Locator/ XPath/ Css Selector" (`lessons.js`). Tổng hợp cú pháp By, CSS, XPath, Relative Locator, mỗi cách có ví dụ.
- Verify: selector CSS và XPath khớp đúng element trên HTML mẫu (chạy trong trình duyệt). Chưa chạy code Java và Relative Locator.

### Automation: sửa 5 bài XPath Text, Điều kiện, Axes, CSS Selector, Mẹo DevTools (2026-12-22)

- Thêm HTML mẫu (Text bài tập 2, loading icon, Customer ID, bảng giá, ancestor), sửa vài tiêu đề và diễn đạt, cảnh báo click bằng JavaScript, Force state `:hover`.
- Verify: XPath trên HTML mới của Text, Điều kiện, Axes đúng kết quả. Chưa chạy code Java.
- Chưa làm: chuyển bài tập XPath Diner sang bài XPath.

### Automation: sửa bài "Locator và XPath cơ bản" (2026-12-22)

- Sửa: lý do không dùng `*` (ví dụ `label` khớp `@id` là sai), HTML trùng `id`, ghi chú Copy XPath / Copy full XPath, code 3.1 dùng `By.id`.
- Thêm trang đăng nhập mẫu dùng chung ở mục 2.1, bảng số node ở 2.3, HTML `success-msg` ở 2.5; bài tập 2 đổi thành phân biệt hai nút.
- Verify: số node XPath đúng trên trang mẫu; xem mục 2.1 bằng ui-only. Chưa chạy code Java.
- Chưa làm (góp ý review): ví dụ cho 8 loại locator, điều kiện "ổn định", `NoSuchElementException`.

### Automation: bài "WebDriver, Driver và findElement" (2026-12-22)

- File mới `public/automation/webdriver-findelement.html`, đứng đầu menu "Locator/ XPath/ Css Selector" trong `lessons.js`.
- Nguồn: `D:\CODE\LY THUYET JAVA\WebDriver, Driver và findElement.html`. Giữ nguyên nội dung và sơ đồ vàng, dùng khung chung, màu theo nền tối; CSS của bài lồng trong `article{}`.
- Verify (ui-only): menu, 1024px và 375px không tràn ngang, console sạch.

### Automation: 6 bài trong menu "Locator/ XPath/ Css Selector" (2026-12-22)

- Nguồn: phụ đề 6 video YouTube người dùng dán vào. File trong `public/automation`: `locator-basic.html`, `xpath-text.html`, `xpath-conditions.html`, `xpath-axes.html`, `css-selector.html`, `locator-tips.html`; khung lấy từ các bài Java (cùng style bài String).
- Mỗi bài: Khái niệm, Cách dùng, Ứng dụng trong Automation, Lỗi hay gặp, Bảng tra cứu, Bài tập.
- Code ví dụ phần lớn dựng lại từ lời giảng (phụ đề không có mã trên màn hình); HTML, id, class là minh họa, chưa thử trên trang demo thật.
- Chỗ giảng viên nói chưa đúng đã sửa trong bài (vd `findElement` luôn lấy node đầu, XPath vẫn click được bằng JS trong Console). Phần ngoài lề (sách, chứng chỉ, domain) đã bỏ.
- Verify (ui-only): cú pháp XPath/CSS trong khung code hợp lệ, menu, tìm kiếm, 375px không tràn ngang, console sạch. Chưa thử nút Sao chép.

### Automation: menu trái thu gọn mặc định (2026-12-22)

- Người dùng báo lỗi: vừa mở là mọi menu bung ra. Giờ chỉ nhóm chứa bài đang xem được mở (`lesson-nav.js`); mũi tên thêm `shrink-0` để không bị bóp ở tên dài.

### Automation: thứ tự menu và 3 menu chờ bài (2026-12-22)

- Thứ tự: HTML → Locator/ XPath/ Css Selector → Selenium WebDriver version 4.x → TestNG testing framework → Java Basic (theo thứ tự dòng trong `lessons.js`).
- Ba menu giữa chưa có bài: dòng chỉ có `{ group }`, `lesson-nav.js` hiện "Chưa có bài" và bỏ qua khi tìm kiếm. Thêm bài thì thay dòng đó bằng dòng đủ `title`, `file`.
- App vẫn mở mặc định bài String.

### Automation: menu mới "HTML" (2026-12-22)

- Nhóm `HTML` ngang cấp `Java Basic` trong `lessons.js`, bài `public/automation/html-selenium.html`.
- Nguồn: `D:\CODE\LY THUYET JAVA\HTML và Web Element trong Selenium.html`. Giữ nguyên bài viết và demo, bỏ header + mục lục riêng, dùng khung chung; CSS của bài được lồng trong `article{}`.
- Verify (ui-only): menu, demo CSS/JS, 14 khung kết quả, tìm kiếm, 375px không tràn ngang, console sạch. Chưa thử nút Sao chép.

### Automation: thêm bài "While - Do-While", "Array" và dọn nội dung theo menu (2026-12-22)

- Menu Java Basic: Biến → Câu lệnh điều kiện → Vòng lặp For → Vòng lặp While - Do-While → Array (Mảng) → String.
- File mới `java-while.html`, `java-array.html` (trong `public/automation`). Phần String của sub bỏ qua theo yêu cầu.
- Mục "3. Ứng dụng trong Automation" của hai bài mới để trống vì sub không có nội dung này.
- Chuyển chỗ: `while`/`do-while` và "Mảng và List" rời bài For (bài For thêm "Vòng lặp lồng nhau"); ví dụ click checkbox bằng `if` bỏ khỏi bài Biến (bài Câu lệnh điều kiện đã có). Bài String giữ nguyên.
- Số liệu ví dụ/bài tập do sub nhận dạng không rõ nên đã tự chọn. Class `Student` chỉ 2 sinh viên mẫu.
- Verify: 11 code mẫu bài tập biên dịch và chạy đúng; 6 bài không tràn ngang ở 375px, menu đúng, console sạch.

### Automation: bài "Vòng lặp" (2026-12-22)

- File mới `public/automation/java-loops.html`, thêm vào `lessons.js` giữa bài Câu lệnh điều kiện và String.
- Nội dung từ sub buổi "vòng lặp"; `while`/`do-while`, `continue`, bảng lỗi và bảng tra cứu là phần bổ sung (bài tập 5 cũng vậy).
- Phần đầu sub (chữa bài tập switch, `nextInt()`/`nextLine()`) thuộc bài Câu lệnh điều kiện, chưa thêm.
- Verify: 5 code mẫu biên dịch và chạy đúng; ví dụ Selenium chưa biên dịch. Desktop, 375px, menu, tìm kiếm, console ổn.

### Automation: bài "Câu lệnh điều kiện" (2026-12-22)

- File mới `public/automation/java-conditions.html`, thêm vào `lessons.js` giữa bài Biến và bài String.
- Nội dung từ sub buổi "biểu thức điều kiện" cộng phần lý thuyết bổ sung (switch, so sánh `==`/`equals`). Ngưỡng điểm chữ A/B/C/D lấy theo sub nghe được, chờ người dùng xác nhận.
- Người dùng đã preview và đồng ý push (cả bài Biến).

### Automation: bài "Biến, Kiểu dữ liệu & Toán tử" (2026-12-22)
- `public/automation/java-variables.html` (mới) dùng lại khung của `java-string.html`; thêm vào đầu nhóm Java Basic trong `lessons.js` (menu + tìm kiếm tự nhận). Nội dung biên tập từ sub YouTube người dùng gửi, có bổ sung lý thuyết.
- Bài tập 5 chưa có code mẫu (sub không có). Bài 1 dùng 7.5 × 3.8 vì sub nghe không rõ, chờ người dùng xác nhận.
- **Verify** (ui-only): desktop + 375px, menu, tìm kiếm cả 2 bài, console sạch. Chưa biên dịch thử code Java.

### Automation: tìm kiếm mọi bài (mới nhất, 2026-12-22)
- Danh sách bài ở `public/automation/lessons.js`; menu trái và tìm kiếm ở `public/automation/lesson-nav.js` (thay cho script nằm trong HTML mô tả ở mục dưới).
- **Thêm bài mới**: chép `java-string.html`, đổi `<title>` và `<article>`, thêm một dòng vào `lessons.js`. Tìm kiếm chỉ đọc chữ trong `<article>`.
- Bấm kết quả ở bài khác mở `file.html?q=...&hit=n`. App vẫn nhúng iframe vào `java-string.html`.

### Automation: ô tìm chữ trong bài (2026-12-22)
- `#searchBar` trong `java-string.html`: góc phải, dính trên cùng (mobile nằm trong header). Tô sáng bằng CSS Custom Highlight API nên không sửa DOM bài viết; gõ không dấu khớp cả chữ có dấu; tự mở `<details>` chứa kết quả. Enter / Shift+Enter / Esc.

### Automation: bổ sung bài String (2026-12-22)
- Thêm vào `public/automation/java-string.html`: mục 1.2 String Pool/Heap (mục chỉ mục thành 1.3); `concat()`, `toCharArray()`, `parseFloat/parseDouble`, `String.format()`; 7 ứng dụng automation; thêm dòng ở "Lỗi hay gặp" và bảng tra cứu; Bài tập 3 và 4.
- Người dùng đã yêu cầu **bỏ** đoạn định nghĩa "chuỗi ký tự nối tiếp nhau" ở 1.1 và mọi ghi chú về XPath `ends-with` — đừng thêm lại.
- Bảng `#mistakes` dùng `table-layout: fixed` để code dài không làm tràn ngang.

### Automation: trình bày lại lý thuyết các phương thức (2026-12-22)
- 18 phương thức ở mục 2.1–2.4: câu giới thiệu + `<dl class="method-info">` (Trả về / Lưu ý / Cách hoạt động / Dùng khi / Cách gọi / Tham số) + ví dụ.
- Người dùng muốn **giữ nguyên nội dung, chỉ đổi cách trình bày**; không thích khung viền quanh lý thuyết và không thích kiểu thẻ có thanh tiêu đề.

### Automation: menu bài học sát mép trái (2026-12-22)
- `public/automation/java-string.html`: bỏ `max-w-7xl mx-auto` của khung ngoài (nguyên nhân chừa trống bên trái menu trên màn rộng). Sidebar rộng 15rem; bài viết `max-w-4xl`, căn giữa phần còn lại.

### Automation: bỏ header "Selenium.info" (2026-12-22)
- `public/automation/java-string.html`: bỏ logo + nhãn "Java → Selenium". Header chỉ còn nút ☰ cho mobile (`lg:hidden`); sidebar desktop dính `top-0`, cao `h-screen`.

### Automation: menu trái 2 cấp, thu gọn được (2026-12-22)
- Sửa `public/automation/java-string.html` (**không còn là bản sao nguyên văn**, chép đè file gốc ở `D:` sẽ mất phần này).
- Menu trái và drawer mobile chỉ còn 2 cấp `Java Basic` → `String` (bỏ mục lục theo heading + scroll spy, người dùng yêu cầu). Thêm bài mới: thêm link trong `.course-group` ở cả 2 nơi.
- Desktop có nút thu gọn/mở rộng (lưu `localStorage` key `automation-sidebar-collapsed`); nhóm Java Basic gập được. `color-scheme: dark` để hết thanh cuộn trắng.
- **Verify** (ui-only 5174): 1280px thu/mở/nhớ trạng thái, 375px drawer đúng 2 cấp.

### Sửa menu bị rớt Settings xuống hàng riêng (2026-12-22)
- Thêm Automation thành 10 mục nên một hàng bị tràn. Bố cục mới: mobile cuộn ngang; 768–1023px lưới 5×2; 1024–1279px logo một hàng, menu một hàng; từ 1280px tất cả một hàng. Icon ẩn ở 1024–1439px; ngày + số mục hoàn thành ở header chỉ hiện dưới 1280px hoặc từ 1800px.
- Thêm mục menu mới thì phải đo lại các mốc trên.
- **Verify** (ui-only 5174, đo DOM): 375/768/1024/1280/1366/1440/1800/1920 đúng số hàng, không tràn.

### Menu mới "Automation" sau Tasks (2026-12-22)
- **Nội dung**: `public/automation/java-string.html` là bản sao nguyên văn file `D:\CODE\LY THUYET JAVA\String trong Java & Selenium — Lộ trình từ gốc đến thực chiến.html`. Người dùng muốn giữ đúng UI của file, nên `App.jsx` nhúng bằng `<iframe>` (main bỏ padding ở view này), không viết lại thành React. Cập nhật bài = chép đè file.
- File tải Tailwind CDN + Google Fonts nên cần mạng. Chuyển menu rồi quay lại thì bài về đầu trang. Chưa gắn tra từ.
- Menu mobile đổi sang cuộn tức thời (`behavior: 'auto'`) vì cuộn mượt không chạy khi mở Automation.
- **Verify** (ui-only 5174): 1440px và 375px, mục lục/drawer trong bài chạy, không tràn ngang; `vite build` pass.

### Menu chuyển từ sidebar sang thanh ngang phía trên (2026-12-22)
- **`src/App.jsx`**: thay `<aside>` bằng `<header>`; bỏ nút thu gọn sidebar, nút hamburger và state `mobileMenuOpen`/`sidebarCollapsed`. Khung ngoài là cột cao `100dvh`, `main` tự cuộn.
- **Responsive**: ≥1280px một hàng (từ 1536px có thêm ngày + số mục hoàn thành); 768–1279px menu xuống dòng riêng, tự wrap; mobile cuộn ngang, mục đang chọn tự vào giữa, chỉ hiện số mục hoàn thành (ẩn ngày).
- **Verify** (ui-only 5174): 375/768/1280/1440/1920, bấm đủ 9 mục ở 375px không tràn ngang; `vite build` pass. Chưa thử trên điện thoại thật.

### Dán vào Documents giữ nguyên định dạng, không thêm dòng trống (2026-12-17)
- **Nguyên nhân**: ô soạn (`.rich-note-cell`) và khung xem (`.study-note-preview`) dùng `white-space: pre-wrap`, nên ký tự xuống dòng "ẩn" giữa các thẻ trong HTML copy từ web/ChatGPT/Google Docs/Word (trình duyệt vốn bỏ qua) hiện thành dòng trống.
- **`src/pasteCleanup.js`**: `cleanPastedHtml` chỉ (1) bỏ script/style/meta/comment, (2) bỏ attribute `on*` và URL `javascript:`, (3) gộp khoảng trắng/xuống dòng trong text node như `white-space: normal` và bỏ khoảng trắng sát ranh giới khối. Không đụng thẻ, style, cỡ chữ, màu hay đoạn trống thật (`<p><br></p>`); bỏ qua `pre`, `code`, `textarea` và phần tử có inline `white-space: pre*`. Thay `sanitizePastedHtml` cũ (đã xoá). Dán chữ thường vẫn `insertText` nguyên văn.
- **Người dùng KHÔNG muốn** nút "Dọn dòng trống thừa" hay việc tự gộp/bỏ đoạn trống: bản đầu có làm (commit f125826) rồi đã gỡ. Đừng thêm lại.
- **Verify**: build pass; ui-only 5174 giả lập paste HTML có h3/strong/em/span màu + cỡ chữ/ul/`<p><br></p>`/pre → giữ nguyên hết, không còn `\n` thừa giữa thẻ.

### Ghim lên đầu + nút Copy cho Notes/Documents/Daily Vlog (2026-12-17)
- **`src/cardActions.jsx` (mới)**: `sortPinnedFirst` (mục ghim lên trước, ghim sau cùng nằm trên cùng, còn lại giữ thứ tự cũ), `PinButton`, `CopyButton` (icon hoặc có nhãn; hiện "Đã copy" 1.6s), `copyToClipboard(text, html)` (ghi cả `text/html` + `text/plain` để dán vào Word giữ định dạng; fallback `execCommand('copy')`), `htmlToCopyText`, `PINNED_CARD_CLASS` (viền vàng).
- **Dữ liệu**: Notes lưu `task.notePinnedAt`, Documents và Daily Vlog lưu `pinnedAt` (ISO hoặc `null`) ngay trong JSON blob, không cần migrate. Ghim/bỏ ghim không đổi `updatedAt`/`noteUpdatedAt`.
- **UI**: mỗi thẻ có nút Copy + Ghim ở góc phải trên; modal Xem của Note/Document có nút "Copy"; modal Luyện của Vlog có "Copy song ngữ" (Tab giữa 2 cột → dán vào Excel/Word thành bảng), "Copy English", và nút copy từng câu cạnh nút loa. Từ ở cột English giờ `select-text`, và đang bôi đen thì không bật popup tra từ.
- **Verify**: `vite build` pass; ui-only 5174 với dữ liệu giả trong localStorage: ghim đưa thẻ lên đầu ở cả 3 trang, nội dung copy đúng (chặn `navigator.clipboard` để đọc). Chưa thử với dữ liệu thật.
- `.claude/launch.json` có thay đổi sẵn (thêm `lyly-commerce-dev`) không thuộc việc này nên không commit.

### Bấm từ tiếng Anh để nghe phát âm + xem nghĩa ở Notes/Documents/Daily Vlog/Speaking/Testing (2026-12-10)
- **`src/wordLookup.jsx` (mới)**: `useWordLookup()` (trả `open`, `popup`, `clickProps`, `dblClickProps`) và `<WordLookup>` (bọc nội dung HTML chỉ đọc). Bấm từ → tự đọc (`speakOnce` trong `speech.jsx`) + popup gồm từ, nút loa nghe lại, nghĩa tiếng Việt. Nghĩa: `TESTING_GLOSSARY` trước, rồi Google Translate (cache trong module). Tìm từ dưới con trỏ bằng `caretRangeFromPoint`/`caretPositionFromPoint`; bỏ qua chữ có dấu tiếng Việt, số, `a/button/input/img`.
- **Gắn vào**: 5 chỗ `study-note-preview` trong `App.jsx` (Notes, Tasks, NoteViewModal, Documents, DocumentViewModal) đổi `div` → `WordLookup`; Speaking: câu hỏi bấm 1 lần, ô trả lời (contentEditable) bấm ĐÚP; Testing: bỏ tooltip riêng, dùng hook chung; Daily Vlog: bấm từ giờ vừa đọc vừa hiện nghĩa.
- **Highlight vàng**: popup kèm 1 overlay `fixed` (`z-[69]`, nền vàng 70% + `mix-blend-mode: multiply`, `pointer-events-none`) phủ đúng rect của từ vừa bấm, dùng được cho cả HTML innerHTML lẫn span/nút. Đã verify ở Testing.
- **Verify**: `vite build` pass; Testing (ui-only 5174) popup "principle" → "nguyên tắc". **Chưa thử** Notes/Documents/Vlog/Speaking với dữ liệu thật (ui-only không có data).

### Daily Vlog: bấm từ ở cột English để nghe phát âm (mới nhất, 2026-11-05)
- **Lưu ý repo**: user dán thông tin project `flashlearn`, nhưng trang Daily Vlog chỉ có ở repo này (`flashlearn` không có code vlog ở nhánh nào), nên sửa và push ở đây.
- **`src/DailyVlogView.jsx`**: trong modal Luyện, mỗi từ (cả chữ lẫn phiên âm) là một nút; bấm thì đọc từ đó, đang đọc thì tô nền `teal-200`. `spokenWord` bỏ dấu câu hai đầu từ trước khi đọc. Token chỉ có dấu câu (`—`) vẫn là chữ thường. Thêm 1 dòng gợi ý trên đầu nội dung modal.
- **`src/speech.jsx`**: thêm `speech.speak(key, text)`: bấm lại đúng từ thì đọc lại chứ không dừng (khác `toggle` của nút loa). `onend/onerror` giờ so theo đúng utterance đang phát (`currentUtterance`), vì lượt bị `cancel` vẫn bắn `onerror` muộn và trước đây có thể xoá trạng thái của lượt mới.
- **Verify** (ui-only 5174, không chạm DB): spy `speechSynthesis.speak` thấy đúng từ đã bỏ dấu câu, `en-US`; bấm lại đúng từ thì đọc lại; loa cả câu và bấm từ thay nhau không kẹt trạng thái; đọc xong hết tô nền; `vite build` pass. **Chưa nghe tiếng thật, chưa thử trên iPhone/iPad.** Bôi đen để copy chữ trong cột English có thể khó hơn vì từ giờ là nút.

### Menu mới "Daily Vlog" — bản UI đầu tiên, người dùng sẽ xem rồi yêu cầu sửa tiếp (2026-11-05)
- **File**: `src/DailyVlogView.jsx` (danh sách thẻ + modal import + modal luyện), `src/ipa.js` (phiên âm), `src/speech.jsx` (`useSpeech`/`SpeakButton` tách từ App.jsx để Speaking và Daily Vlog dùng chung).
- **Dữ liệu**: field mới `dailyVlogs` trong state chung (đồng bộ Postgres như Documents): `[{id, title, lines: [{id, section, vi, en, done}], createdAt, updatedAt}]`. Sửa bài thì dòng nào giữ nguyên nội dung vẫn giữ dấu tích.
- **Import** (`parseBilingualText`): bảng copy từ Word/Docs (Tab), bảng Markdown (`|`), hoặc 2 dòng liền nhau Việt/Anh; tự nhận cột tiếng Việt theo dấu; "1. Mở đầu" hoặc `# ...` thành tiêu đề mục; dòng không ghép được cặp thì cảnh báo ở phần xem trước. File chỉ nhận text (.txt/.md/.tsv), chưa nhận .docx.
- **Phiên âm**: từ điển CMU (`cmu-pronouncing-dictionary`, giọng Mỹ) đổi ARPAbet → IPA ở client, không lưu DB. Chunk ~4.7 MB chỉ tải khi mở modal luyện. Từ không có trong từ điển (vlog, số...) hiện `—`; chưa có cách sửa tay. Từ đa cách đọc chỉ lấy cách đầu tiên.
- **Verify** (ui-only 5174, không chạm DB): import 6 dòng mẫu, tích + tiến độ lưu qua reload, loa gọi `speechSynthesis` đúng câu/en-US (spy, chưa nghe tiếng thật), 3 định dạng import, mobile 375px không tràn ngang, `vite build` pass.

### Gỡ menu "FinalTest Pre-Foundation" (2026-10-29)
- Xoá `src/FinalTestView.jsx`, toàn bộ `src/final-test/*.json`, và `src/ChartFigure.jsx` (chỉ còn FinalTest dùng). Trong `src/App.jsx` bỏ nav item `final-test`, khối render và import `Suspense`/`lazy`. `vite build` pass. Muốn khôi phục: `git show 6ba3714` (commit thêm menu).

### Gỡ menu "Writing Task 1" + "Playbook"; thêm menu "FinalTest Pre-Foundation" (ĐÃ GỠ FinalTest, xem mục trên; 2026-10-26)
- **Gỡ**: xoá `src/WritingTask1View.jsx`, `src/writing-task1.md`; xoá toàn bộ code Playbook trong `src/App.jsx` (PLAYBOOK_* , PlaybookView/StageCard/TemplateModal, toggle/reset checklist, field `playbookChecklist` trong EMPTY_DATA/normalize) + các icon lucide không còn dùng. `src/ChartFigure.jsx` GIỮ LẠI (menu mới dùng để vẽ biểu đồ Writing). Field `playbookChecklist` cũ trong DB sẽ tự rơi ở lần lưu kế tiếp (không ảnh hưởng gì).
- **Nguồn đề**: PDF `D:\ENGLISH\ĐỀ PRE IELTS\Ôn tập 3\TONG HOP DE PRE IELTS (merged).pdf` (113 trang, trang 1–18 và 80–84 là bản scan). Chia thành 8 đề:
  `md01` (tr.1–8 + bài làm học sinh tr.19–24, có trường `student` = đáp án HS sai), `md01b` (tr.9–18), `pf-a` (tr.25–43), `pf-b` (tr.44–61), `dc-1` (tr.63–70), `dc-2` (tr.71–78), `fd-md02` (tr.80–84, chỉ Listening), `fd-final` (tr.86–113, không có Writing).
- **Dữ liệu**: mỗi đề 1 file `src/final-test/<id>.json` (sections → passage{paragraphs en/vi} / groups → questions{no, prompt, prompt_vi, options, answer, confidence, explanation, evidence, evidence_vi, student} / tasks{prompt, chart (cú pháp ChartFigure), answer band 5.0, answer_vi, notes, vocab}). Thứ tự đề: `TEST_ORDER` trong `src/FinalTestView.jsx`. Sửa nội dung → sửa JSON, không cần đụng code.
- **Listening không có audio**: đáp án đối chiếu nguồn gốc tra trên mạng (Cambridge 3/10/13/14/15, Official Cambridge Guide, Recent Actual Tests, IELTS Trainer 2, ieltsmaterial…) — nguồn ghi trong `note` từng section. `confidence`: high = khớp key/transcript; medium = chỉ có key hoặc nguồn phụ. Còn 1 câu chưa xác định: dc-2 Q15 (UI hiện kiểu "cần nghe audio", regex `UNKNOWN_ANSWER`). Map md01 Q18–20 lấy theo key gốc nhưng bản đồ trong đề là bản vẽ lại → nên đối chiếu.
- **UI** (`src/FinalTestView.jsx`, lazy-load từ App.jsx nên ~590 kB dữ liệu chỉ tải khi mở menu): lưới 8 thẻ đề, lọc Listening/Reading/Writing, nút "Hiện bản dịch" và "Tự làm trước (ẩn đáp án)", bài đọc song ngữ gập/mở, câu trắc nghiệm tô xanh phương án đúng, nhãn độ tin cậy cho Listening.
- **Verify** (ui-only 5174, không chạm DB): 8 đề render, không lọt `**`/undefined/NaN, mọi câu có options đều tô được đáp án, mobile 375px không tràn ngang, `vite build` pass. Lưu ý: sửa nhiều Edit liên tiếp khi HMR đang chạy có thể kẹt module cũ trong tab → `touch` file + navigate URL mới.

### Writing Task 1: thêm hình minh hoạ biểu đồ (ĐÃ GỠ cùng menu, xem mục trên)
- **Yêu cầu**: thêm hình minh hoạ từng loại biểu đồ ở tab Tổng quan và cho từng đề ví dụ.
- **Cách làm**: khối ```chart (JSON) trong [src/writing-task1.md](src/writing-task1.md) → `parseBlocks` tạo block `chart` → component mới [src/ChartFigure.jsx](src/ChartFigure.jsx) vẽ bằng SVG thuần (không thêm thư viện). Hỗ trợ `line`, `bar` (cột nhóm), `pie` (1 hoặc nhiều hình tròn, legend dùng chung màu), `gallery` (lưới thẻ thu nhỏ). Cú pháp JSON ghi ở đầu ChartFigure.jsx.
- **Vị trí**: Tổng quan có gallery 5 thẻ (Line, Bar ①, Bar ②, Pie ①, Pie ②) dữ liệu minh hoạ; 5 đề ví dụ ở PHẦN 4 có hình vẽ đúng số liệu trong bảng đề, đặt ngay sau bảng số liệu.
- **Verify**: 12 SVG render (6 gallery + 6 đề), toạ độ khớp số liệu; `vite build` pass. Lưu ý: công cụ screenshot của browser pane bị phóng to khi pane hẹp (DPR 2, innerWidth 400) → kiểm tra bằng DOM.

### Writing Task 1: gộp "Hiểu đề" + "Cấu trúc 4 đoạn" thành tab "Tổng quan"
- **Yêu cầu (người dùng đã xác nhận)**: xoá nội dung PHẦN 1 (Hiểu đề) và PHẦN 2 (Cấu trúc 4 đoạn + Quy trình 20 phút), thay bằng 1 tab **Tổng quan** chứa câu "Ba loại biểu đồ có tất cả **5 dạng phổ biến**" + bảng Loại/Dạng/Đặc điểm (Line 1 dạng, Bar 2 dạng, Pie 2 dạng). Chọn phương án **đánh số lại**: Tổng quan = PHẦN 1, Paraphrase = 2, Từ vựng = 3, 5 dạng biểu đồ = 4, Công thức tổng = 5.
- **Sửa**: [src/writing-task1.md](src/writing-task1.md) (nội dung + số PHẦN) và `SECTION_TAB_LABELS` trong [src/WritingTask1View.jsx](src/WritingTask1View.jsx). Bảng dùng ô đầu trống cho dòng thứ 2 của Bar/Pie.
- **Verify** (ui-only cổng 5174): tab "Tổng quan" hiện đúng bảng 5 dòng; `vite build` pass.

### Menu mới "Writing Task 1" — tài liệu IELTS Writing Task 1 band 5.0
- **Yêu cầu**: người dùng dán nguyên tài liệu Markdown "Hướng dẫn IELTS Writing Task 1 (biểu đồ cột, đường, tròn) cho band 5.0" (6 PHẦN, có công thức viết nhanh cho 5 dạng + bài mẫu) và yêu cầu tạo **1 menu mới tên "Writing Task 1"** để xem và học.
- **Nội dung giữ nguyên văn** trong [src/writing-task1.md](src/writing-task1.md) (import bằng `?raw` của Vite). Muốn sửa nội dung → sửa file .md này, không cần đụng code.
- **Giao diện** ở file riêng [src/WritingTask1View.jsx](src/WritingTask1View.jsx) (không nhồi thêm vào App.jsx): bộ đọc Markdown tối giản tự viết (tiêu đề ###/####/#####, bảng, khối ``` , trích dẫn >, danh sách lồng, `**đậm**`, `*nghiêng*` kể cả nghiêng chứa đậm, `code`) — không thêm thư viện. Chia tab theo PHẦN 1–6 (+ "Tất cả"), mỗi PHẦN 1 `.card`. Khối công thức nền tối, chỗ cần điền `[ ... ]` tô vàng, nhãn INTRO/OVERVIEW/BODY tô xanh. Bài mẫu (blockquote) nền teal-50, cụm in đậm màu teal-800. Bảng cuộn ngang riêng trên mobile.
- **Nav**: `{ id: 'writing-task1', label: 'Writing Task 1', icon: PenLine }` đặt sau Speaking. Nội dung tĩnh, không lưu gì vào DB.
- **Verify** (`weekly-study-planner-ui-only`, cổng 5174, không chạm DB): 6 PHẦN, 14 bảng, 7 khối công thức, 11 khối trích dẫn — khớp số trong file .md; không còn dấu `*` hay `|---` lọt ra chữ; tab "5 dạng biểu đồ" chỉ hiện 1 PHẦN; mobile 375px không tràn ngang; console chỉ có 404 `/api/data` (bình thường với Vite thuần); `vite build` pass.

### Nút nghe phát âm (🔊) cho câu hỏi + câu trả lời Speaking
- **Yêu cầu / lựa chọn người dùng đã xác nhận**: dùng giọng có sẵn của trình duyệt (Web Speech API `speechSynthesis`, miễn phí, không API key); 2 nút riêng (1 cạnh câu hỏi, 1 trên toolbar ô "Câu trả lời" cạnh nút B/tô màu); không có tuỳ chọn giọng/tốc độ (en-US, 1x).
- **Code** ([src/App.jsx](src/App.jsx), ngay trên `SPEAKING_PARTS`): hook `useSpeech()` (chỉ 1 câu đọc tại 1 thời điểm, bấm lại = dừng, `cancel()` khi unmount), `pickEnglishVoice()` ưu tiên giọng en-US có chữ Natural/Online/Google, `htmlToPlainText()` bỏ thẻ in đậm/tô màu trước khi đọc, component `SpeakButton` (đang đọc → icon `Square` + class `icon-btn-on`). Câu trả lời đọc từ DOM của ô contentEditable (`answerRefs`) nên đọc được cả nội dung vừa gõ chưa lưu. Đổi chủ đề/Part → tự dừng.
- **Verify**: chạy `weekly-study-planner-ui-only` (cổng 5174, không chạm DB), tạo topic test cục bộ; `speechSynthesis.speaking === true` sau khi bấm, text gửi đi là plain text, nút dừng làm `speaking` về false. Máy người dùng chỉ có giọng Microsoft David/Mark/Zira (hơi robot) — cài thêm giọng Natural hoặc dùng Chrome sẽ hay hơn.

### Thay toàn bộ câu trả lời Speaking Part 1 theo văn phong ebook "IELTS Speaking Part 1 - Bài mẫu cho 20 chủ đề" (Nguyễn Huyền)
- **Yêu cầu**: giữ nguyên câu hỏi, viết lại câu trả lời của cả 224 câu hỏi Part 1 (41 chủ đề) theo đúng văn phong/level của ebook PDF (`D:\ENGLISH\HUYỀN NGUYỄN\...pdf`): level beginner, từ vựng đơn giản, 2–3 câu ngắn (12–35 từ, TB ~20), mở bằng câu trả lời thẳng rồi 1–2 lý do/ví dụ.
- **Lựa chọn người dùng đã xác nhận**: KHÔNG thêm dòng "Keywords"; CÓ tô vàng 1–2 cụm từ hay mỗi câu (`<span style="background-color:#fbd95f">`, đúng màu nút highlight hiện tại của editor); câu hỏi trùng/gần trùng với ebook thì dùng nguyên văn bài mẫu trong PDF (vd Shopping, Reading, Food, Hometown, Work or studies...); ghi đè toàn bộ 224 câu.
- **Cách làm**: dữ liệu câu trả lời ở [scripts/data/speaking-part1-answers.mjs](scripts/data/speaking-part1-answers.mjs), nạp bằng `node --env-file=.env.local scripts/fill-speaking-answers.mjs scripts/data/speaking-part1-answers.mjs --force` (khớp theo text câu hỏi; câu "What do you think is the most important at the moment?" xuất hiện ở 2 chủ đề nên dùng chung 1 câu trả lời).
- **Backup** câu trả lời cũ: `backups/speaking-part1-backup-2026-10-06.json` (chỉ ở máy local, đã thêm `backups/` vào `.gitignore`).
- **Đã verify**: matched=224 filled=224 unmatched=0; id/text câu hỏi và trạng thái `completed` không đổi; Part 2 (62) / Part 3 (62) không bị đụng; `GET /api/data` trên production trả về câu trả lời mới.
- **Lưu ý**: tab web nào đang mở từ trước khi cập nhật cần reload, tránh state cũ trong tab tự lưu đè lên.

### Menu mới "Playbook" — Cẩm nang quy trình QC dự án (Shift-Left)

Người dùng dán nguyên một file HTML độc lập ("Cẩm Nang Quy Trình QC Dự Án - Shift-Left Testing Playbook", Tailwind CDN + lucide + dark mode) và yêu cầu: **lấy y nguyên nội dung, còn UI thì làm cho hợp với web hiện tại**. Tất cả nằm trong `src/App.jsx`.

**Nội dung giữ nguyên 100% từ file gốc**: 3 giai đoạn (Khởi tạo ý tưởng / Định hình thiết kế / Chi tiết hóa tính năng) với 13 nhiệm vụ checklist (4 + 4 + 5), phần "aside" của từng giai đoạn (Mẹo phản biện / Điểm mù Storyboard / Tỷ lệ phân bổ Test Case 60-20-20), 4 Nguyên Tắc Vàng, và 4 mẫu tài liệu (DoR & DoD, Test Plan, Test Case, Q&A Storyboard) copy được ra clipboard.
- **Lưu ý số liệu**: file gốc ghi cứng "0/15 mục" trong HTML nhưng JS của nó đếm số checkbox thật = **13**. Bản này hiển thị 13 (đúng), không phải 15.

**UI viết lại hoàn toàn theo design system của app** (không dùng Tailwind CDN/lucide script/dark mode của file gốc):
- Bảng màu gốc → bảng màu app: amber → `sun`, blue → `sky`, emerald/indigo → `teal`, slate → `ink`. Map trong hằng `PLAYBOOK_TONES`.
- Dùng lại class có sẵn trong [src/index.css](src/index.css): `.card`, `.card-dashed`, `.btn`/`.btn-sm`/`.btn-primary`/`.btn-sun`/`.btn-soft`/`.btn-outline`, `.pill`, `.progress-track`/`.progress-fill`, `.icon-btn`, `.marker` — không thêm CSS mới, không sửa `index.css`.
- Bỏ nút dark mode (app không có dark mode). Bỏ header/footer riêng của file gốc, gộp vào layout `main` sẵn có.
- Checkbox: `<input class="sr-only">` bên trong `<label>`, vẽ ô tick tròn `border-[1.5px] border-ink-800` + `bg-teal-500` khi bật, dòng chữ gạch ngang khi xong — hợp phong cách "sticker" của app.
- Khối "4 Nguyên Tắc Vàng" (gốc là gradient indigo→slate) → nền đặc `bg-ink-800` + chữ trắng + số thứ tự `text-sun-300`, các thẻ con `bg-white/10 border-white/25`.

**Các thành phần mới thêm vào `src/App.jsx`** (đặt ngay trước `SettingsView`):
- Dữ liệu: `PLAYBOOK_TONES`, `PLAYBOOK_STAGES`, `PLAYBOOK_PRINCIPLES`, `PLAYBOOK_TEMPLATE_TABS`, `PLAYBOOK_TEMPLATES`, `PLAYBOOK_TOTAL_TASKS`.
- `renderPlaybookText()` — cho phép in nghiêng bằng cú pháp `*...*` ngay trong chuỗi dữ liệu (dùng cho `*Empty State*`, `*Loading State*`... và câu hỏi trong tab Mẹo), khỏi phải nhét JSX vào mảng data.
- `PlaybookView` (bộ lọc tab: Tất cả / GĐ1 / GĐ2 / GĐ3 / 4 Nguyên Tắc Vàng + thẻ tiến độ + nút "Mẫu tài liệu" và "In / Xuất PDF").
- `PlaybookStageCard` (1 giai đoạn: header + danh sách nhiệm vụ + cột aside 3 kiểu `tips`/`notes`/`ratio`).
- `PlaybookTemplateModal` (4 tab mẫu, nút Sao chép dùng `navigator.clipboard` và fallback `execCommand`, đóng bằng nút X / click nền / phím Escape).

**Trạng thái checklist lưu vào data đồng bộ, KHÔNG dùng localStorage riêng** (file gốc dùng key `qc_playbook_checklist_state`):
- Thêm field `playbookChecklist: []` (mảng id nhiệm vụ đã tick) vào `EMPTY_DATA` và cả 2 nhánh của `normalizeData()` → đi chung đường `/api/data` + `localStorage` như mọi dữ liệu khác, nên tick ở máy này thì máy khác cũng thấy. Dữ liệu cũ trong DB không có field này vẫn chạy bình thường (normalize về `[]`).
- Handler trong `App()`: `togglePlaybookTask(taskId)` và `resetPlaybookChecklist()`.

**Nav**: thêm `{ id: 'playbook', label: 'Playbook', icon: ShieldCheck }` vào `navItems`, đặt giữa `testing` và `settings`; thêm nhánh render `activeView === 'playbook'`.

**Icon lucide-react thêm vào import**: `Award, ClipboardList, Copy, Eye, FileText, Gem, Layers, Lightbulb, Package, PieChart, Printer, RotateCcw, ShieldCheck, Sparkles, Table2`.

**Đã verify** trên `weekly-study-planner-ui-only` (cổng 5174, Vite thuần — **KHÔNG chạm DB thật**), thao tác thật bằng `.click()` trên DOM:
- Vào menu Playbook: hiện đủ 3 giai đoạn + 4 nguyên tắc, `0/13 mục hoàn thành`, 3 dòng "Output:", 3 nút "Xem ... mẫu".
- Tick 1 nhiệm vụ ⇒ `1/13`, `playbookChecklist: ["s1_t1"]` trong localStorage. Bấm "Đặt lại" ⇒ về `0/13`, mảng rỗng.
- Lọc tab "Định hình (GĐ2)" ⇒ chỉ còn 4 checkbox, ẩn GĐ1/GĐ3 và phần Nguyên tắc. Về "Tất cả các bước" ⇒ 13 checkbox.
- Modal mẫu tài liệu: mở đúng tab mặc định DoR & DoD (1058 ký tự), chuyển sang tab "Cấu trúc Test Case" ⇒ nội dung đổi đúng, giữ nguyên cả backtick `` `TC_AUTH_LOGIN_001` ``. Đóng bằng nút X OK.
- `*...*` render thành 5 thẻ `<em>` đúng chỗ, **không còn dấu `*` nào lọt ra text**.
- Mobile 375px: `scrollWidth === clientWidth === 375`, **không tràn ngang**, không phần tử nào vượt mép phải.
- Console không có lỗi JS (chỉ 2 lỗi 404 của `/api/data` — đúng như mong đợi vì chạy Vite thuần không có serverless function).
- `npm run build` pass (717 kB JS / 31 kB CSS).
- **Chưa chụp được ảnh màn hình** (Browser pane không hiển thị nên tool screenshot timeout) — mọi kết luận đo bằng DOM, không phải nhìn ảnh. Số đo layout ở cỡ desktop trong pane ẩn cũng không tin được (aside chiếm hết bề ngang, `main` bị đẩy ra ngoài) nhưng **màn Dashboard cũ đo ra y hệt**, tức là artifact của pane ẩn chứ không phải lỗi mới.
- Sau `preview_stop` đã xác nhận không còn listener cổng 5173/5174 và không còn process `node.exe` nào.

### Documents: modal Sửa to bằng modal Xem + sửa bảng (thêm/xóa hàng cột) + highlight nút đang bật
Người dùng gửi ảnh modal "Sửa tài liệu" (khung nhỏ, toolbar không cho biết đang ở kiểu chữ nào) và yêu cầu 3 việc: (1) modal Sửa to ra như modal Xem, (2) bảng cho phép thêm/xóa hàng cột, (3) bấm chế độ nào thì sáng icon đó.

Tất cả nằm trong `DocumentModal` ([src/App.jsx:3366](src/App.jsx:3366)) và [src/index.css](src/index.css):

1. **Phóng to khung Sửa**: `h-[82vh] w-full max-w-2xl` → `h-[95vh] w-[96vw] max-w-[100rem]`, overlay `p-4` → `p-2 sm:p-4`, vùng soạn `p-5` → `p-6 md:p-8` — khớp đúng thông số `DocumentViewModal` đã đổi phiên trước. Đo thực tế ở 1280×720: khung 1229×684 (96% × 95% viewport).
2. **Sửa bảng**: thêm thanh công cụ thứ hai (nền `bg-teal-50`, nhãn "BẢNG") **chỉ hiện khi con trỏ đang nằm trong một ô `<td>/<th>`** — 7 nút: Hàng trên / Hàng dưới / Cột trái / Cột phải / Xóa hàng / Xóa cột / Xóa bảng (class `.table-tool-btn`, `.table-tool-btn-danger`).
   - Hàm mới: `getSelectedCell()` (module scope), `currentTableParts()`, `commitTableChange()`, `addTableRow()`, `addTableColumn()`, `deleteTableRow()`, `deleteTableColumn()`, `deleteTable()`.
   - Chi tiết đáng nhớ: cột mới ở hàng tiêu đề tự sinh `<th>`, ở hàng thường sinh `<td>` (đọc thẻ của ô cùng cột trong chính hàng đó); thêm hàng thì con trỏ giữ nguyên **cột** đang đứng; xóa hết hàng hoặc hết cột thì **xóa luôn bảng rỗng**; `commitTableChange()` luôn đặt lại con trỏ vào một vị trí hợp lệ trong editor trước khi lưu — nếu không, vùng chọn trỏ vào node vừa bị xóa và toolbar đọc sai trạng thái (thanh công cụ bảng không chịu ẩn đi).
   - `insertTable()` giờ đặt con trỏ vào **ô đầu tiên** của bảng vừa chèn (trước đây nhảy xuống đoạn trống bên dưới) để gõ được ngay và thanh công cụ bảng hiện lên luôn.
3. **Highlight nút đang bật**: state `activeFormats` + `insideTable`, cập nhật qua `readToolbarState()` gắn vào sự kiện `document.selectionchange` (và gọi lại sau mỗi lần bấm nút). Dùng `document.queryCommandState` cho 8 lệnh trong `TOGGLE_COMMANDS` (đậm/nghiêng/gạch chân, 3 kiểu căn lề, 2 kiểu danh sách); 2 nút màu so bằng `queryCommandValue` + `normalizeColor()` (đưa `rgb(251, 217, 95)` và `#FBD95F` về cùng dạng `fbd95f`). Nút sáng = class `.icon-btn-on` (`bg-teal-200`), gắn qua helper `toolbarBtnClass()`. Nút "Chèn bảng" cũng sáng khi con trỏ đang ở trong bảng.
   - Lưu ý khi test: `readToolbarState()` **bỏ qua** khi con trỏ ra ngoài editor (bấm sang ô tiêu đề) để toolbar không tắt hết đèn; và nút "Căn trái" luôn sáng với văn bản thường vì `queryCommandState('justifyLeft')` mặc định `true` — đúng như Word.
- Đã verify bằng thao tác thật trên `weekly-study-planner-ui-only` (cổng 5174, Vite thuần, KHÔNG chạm DB thật), **không bấm "Lưu tài liệu"** nên không tạo dữ liệu rác: bôi đen → Đậm ⇒ `<b>` + nút sáng; Tô nền ⇒ `background-color: rgb(251, 217, 95)` + nút sáng; danh sách ⇒ nút bullet sáng, nút số không sáng; chèn bảng ⇒ 3×3, con trỏ ở ô đầu, thanh bảng hiện; Cột phải ⇒ 4 cột, hàng tiêu đề nhận `<th>`; Hàng trên/dưới ⇒ đúng vị trí, giữ cột; Xóa cột/Xóa hàng ⇒ đúng ô; Xóa bảng ⇒ bảng biến mất, thanh công cụ bảng ẩn, nút Chèn bảng hết sáng. Console không có lỗi. `npx vite build` pass.
- **Chưa chụp được ảnh màn hình** (Browser pane không hiển thị nên tool screenshot timeout) — mọi kết luận ở trên đo bằng DOM/`getBoundingClientRect`, không phải nhìn ảnh.
- Modal "Ghi chú" (`NoteModal`) **không đổi** — người dùng chỉ yêu cầu cho Documents.

### Documents: mở rộng modal "Xem tài liệu" gần full màn hình
Người dùng gửi ảnh modal `DocumentViewModal` (tài liệu "Link video học tiếng anh" — toàn link Google Drive dài) và yêu cầu "chỉnh chế độ xem tài liệu to hơn, gần full màn hình cũng được".

- `DocumentViewModal` ([src/App.jsx:3733](src/App.jsx:3733)): khung đổi `h-[82vh] w-full max-w-2xl` → `h-[95vh] w-[96vw] max-w-[100rem]`; lớp overlay `p-4` → `p-2 sm:p-4` (mobile lấy thêm chỗ); vùng nội dung `p-6` → `p-6 md:p-8`. Đặt `max-w-[100rem]` (1600px) để trên màn hình rất rộng không bị kéo dòng chữ dài quá khó đọc.
- **Việc phát sinh phát hiện lúc test**: link dài không có dấu cách (link Google Drive) **tràn ngang** ra ngoài khung nội dung trên màn hình hẹp (`scrollWidth > clientWidth`) — lỗi có sẵn từ trước, không phải do lần đổi này (khung cũ hẹp hơn nên còn tệ hơn). Sửa trong [src/index.css](src/index.css): thêm `overflow-wrap: break-word` vào rule dùng chung `.rich-note-cell, .study-note-preview` — áp cho cả editor và mọi chỗ preview (Documents, Notes, Tasks, Speaking).
- **Chỉ đổi modal Xem** theo đúng yêu cầu; modal `DocumentModal` (Sửa) vẫn giữ `max-w-2xl` (672×590) như cũ — chưa đổi vì người dùng chỉ nói "chế độ xem".
- Đã verify bằng click thật (`weekly-study-planner-ui-only` cổng 5174, Vite thuần nên KHÔNG chạm DB thật), dùng 1 tài liệu test dựng đúng kiểu nội dung trong ảnh (nhãn + 5 link Drive dài):
  - 1280×720: khung 1229×684 = **96% × 95%** viewport; cả 5 link nằm gọn **1 dòng** (23px/dòng) và toàn bộ nội dung **không cần scroll** nữa (ảnh người dùng gửi thì có scrollbar).
  - 1920×1080: khung 1600×1026 = 83% × 95% (bị chặn bởi `max-w-[100rem]`, đúng ý định).
  - 375×812 (mobile): khung 359×771, footer vẫn thấy, **không tràn ngang** cả ở cấp trang lẫn trong khung nội dung; link dài tự ngắt thành 2 dòng (46px) thay vì tràn ra ngoài — trước khi thêm `overflow-wrap` thì `contentOverflowX = true`.
  - Nút "Sửa" trong footer vẫn mở đúng modal Sửa; editor cũng nhận `overflow-wrap: break-word`, không tràn ngang.
- **Lưu ý**: console có 2 warning React `Encountered two children with the same key, s1q10` — do `src/testing-data.json` có **2 câu hỏi trùng id `s1q10`** (lỗi dữ liệu có sẵn, không liên quan thay đổi này, thuộc menu Testing). Đã tách ra thành việc riêng, chưa sửa trong phiên này.
- Đã xoá tài liệu test khỏi `localStorage` cổng 5174, dừng server, xác nhận không còn process `node`; `npm run build` pass.

### Documents: bỏ dropdown tiêu đề H1/H2/H3, đổi thành 2 nút tăng/giảm cỡ chữ
Ngay sau khi sửa CSS ở phần dưới, người dùng gửi ảnh dropdown "Cỡ chữ" (đã hiện ra menu H1/H2/H3/Văn bản thường) và yêu cầu **bỏ hẳn tính năng tiêu đề lớn/vừa/nhỏ, đổi thành tăng/giảm font size**.

- [src/App.jsx](src/App.jsx) — `DocumentModal`:
  - Xoá hẳn dropdown: state `sizeMenuOpen`, ref `sizeMenuRef`, `useEffect` bắt `mousedown` để đóng menu, hàm `applyBlock()`, và toàn bộ JSX menu 4 mục. Thay bằng **2 nút** `AArrowUp` / `AArrowDown` (lucide) — tiêu đề "Tăng cỡ chữ" / "Giảm cỡ chữ" — đặt đúng vị trí cũ ở đầu toolbar.
  - Hàm mới `changeFontSize(step)` + 2 hằng module-level: `FONT_SIZE_STEPS = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48]` (px, cỡ mặc định của editor là 14px) và `FONT_SIZE_MARKER = '7'`.
  - **Cách hoạt động**: `execCommand('fontSize')` chỉ nhận giá trị 1-7 (cỡ cố định kiểu HTML cổ) nên không dùng trực tiếp được. Cách làm: gọi `execCommand('fontSize', false, '7')` để Chrome tự bọc **đúng** các đoạn đang chọn trong `<font size="7">` (kể cả selection cắt ngang nhiều thẻ), rồi tự tay thay từng `<font size="7">` thành `<span style="font-size: Npx">`. Đây là cách chuẩn để có cỡ chữ px tuỳ ý mà vẫn nhờ được Chrome xử lý phần chia selection.
  - Sau khi bọc, **strip mọi `font-size` inline nằm bên trong** span mới (`span.querySelectorAll('[style*="font-size"]')`) — nếu không, cỡ cũ ở thẻ con sẽ đè lên cỡ mới và nút trông như không có tác dụng (vd khi bôi đen vùng có nhiều cỡ khác nhau).
  - Sau đó **set lại vùng bôi đen** trùm các span vừa tạo, để bấm tăng/giảm liên tiếp vẫn tác dụng lên cùng đoạn (không phải bôi đen lại mỗi lần).
  - **Không bôi đen gì** (chỉ có con trỏ) thì tự mở rộng vùng chọn ra **cả dòng** (block là con trực tiếp của editor) rồi mới áp — để bấm nút lúc nào cũng thấy kết quả, giống hành vi cũ của dropdown tiêu đề.
  - Chạm bậc nhỏ nhất/lớn nhất thì `changeFontSize` return sớm, không sinh thẻ rác.
- **Bug đã gặp và sửa ngay trong lúc verify**: lần bấm đầu đúng (14→16) nhưng bấm lần 2, lần 3 **không đổi gì** (kẹt ở 16px). Nguyên nhân: sau lần bấm đầu, vùng chọn được set bằng `setStartBefore(span)`/`setEndAfter(span)` nên `range.startContainer` là **thẻ cha `<p>`** (element node), không phải text node — `getComputedStyle(startContainer)` trả về 14px của `<p>` thay vì 16px của span, nên nó tính "bậc tiếp theo sau 14" = 16 và áp lại y cỡ cũ. Sửa: nếu `startContainer` là element thì đi xuống `startContainer.childNodes[range.startOffset]` trước khi đọc computed style.
- [src/index.css](src/index.css): **giữ nguyên** CSS cho `h1-h3` (chỉ sửa comment) — toolbar không còn nút tiêu đề nhưng tài liệu cũ và nội dung dán từ Word/web vẫn có thể chứa `<h1>/<h2>/<h3>`, bỏ CSS đi thì các tài liệu đó vỡ định dạng.
- **Đã verify bằng click thật** (`computer` tool, `weekly-study-planner-ui-only` cổng 5174, Vite thuần nên KHÔNG chạm DB thật):
  - Tăng liên tiếp: 14 → 16 → 18 → 20 → 24, HTML luôn sạch (`<p><span style="font-size: 24px;">…</span></p>`), **0 span lồng nhau, 0 thẻ `<font>` sót lại**, vùng bôi đen được giữ sau mỗi lần bấm.
  - Giảm liên tiếp: 24 → 20 → 18. Bấm giảm quá 4 lần từ 16 → dừng đúng ở 12px (bậc nhỏ nhất), không crash, không sinh markup rác.
  - Không bôi đen, chỉ đặt con trỏ giữa dòng → cả dòng đó tăng 14 → 16 và dòng được select lại để bấm tiếp.
  - Bôi đen vùng có 2 cỡ khác nhau (18px + 12px) → cả 2 về cùng 20px (1 bậc trên cỡ ở đầu vùng chọn), không còn span lồng.
  - Lưu tài liệu → `content` trong localStorage đúng `font-size: 20px`, card preview render đúng 20px; mở lại "Sửa" seed đúng 20px và bấm tăng tiếp ra 24px.
  - Kết hợp với nút khác: In đậm trên đoạn 24px → `<span style="font-size:24px"><b>…</b></span>` (giữ cả 2); "Xóa định dạng" reset về 14px sạch; nút danh sách trên đoạn 20px vẫn ra `<ul><li>` có bullet teal và giữ cỡ 20px.
  - Không lỗi console; `npm run build` pass; `grep` xác nhận không còn sót tham chiếu `sizeMenu`/`applyBlock`/text menu cũ.
- Đã xoá tài liệu test khỏi `localStorage` cổng 5174, dừng server, xác nhận không còn process `node`.

### Sửa thật 3 nút toolbar Documents "không dùng được": thiếu CSS cho h1-h3 và ul/ol
Người dùng gửi lại đúng ảnh khoanh đỏ 3 nút như phiên trước (dropdown "Cỡ chữ", danh sách dấu đầu dòng, danh sách đánh số) và báo vẫn "bị lỗi không sử dụng được". Phiên trước kết luận sai rằng dropdown "Cỡ chữ" không có bug và đã sửa xong 2 nút danh sách — vì lúc đó chỉ verify bằng cách **đọc `innerHTML`** (thấy thẻ đúng thì cho là xong), không đo xem nó **hiển thị** ra sao.

**Nguyên nhân gốc (chung cho cả 3 nút): Tailwind preflight.** `@tailwind base` reset:
- `h1..h6 { font-size: inherit; font-weight: inherit; }` → bấm H1/H2/H3 áp đúng thẻ nhưng render **y hệt** `<p>`.
- `ul, ol { list-style: none; margin: 0; padding: 0; }` → `<ul>/<ol>` sinh ra **không có dấu đầu dòng, không có số, không thụt lề**.

Trong [src/index.css](src/index.css) trước đây **không có** rule nào khai lại font-size/weight cho `h1-h3` hay `list-style/padding` cho `ul/ol` trong `.rich-note-cell` / `.study-note-preview` (chỉ có rule cho `table`, `strong`, `code`, `mark`). Nên `execCommand` chạy đúng, HTML lưu đúng, mà mắt người dùng thấy **không có gì thay đổi** → đúng nghĩa "nút bị lỗi".

Đã đo tận tay để chứng minh (trước khi sửa, click thật qua `computer` tool): bấm H1 lên 1 `<p>` → ra `<h1>` nhưng `fontSize` vẫn `14px`, `fontWeight` vẫn `500`, chiều cao vẫn `23px` — **giống hệt** `<p>` bên dưới. Bấm nút danh sách → ra `<div><ul><li>...</li></ul></div>` (fix `<div>` của phiên trước hoạt động tốt) nhưng `listStyleType: "none"`, `paddingLeft: "0px"`, `li` nằm ở đúng x = 318px, **bằng chính x của đoạn văn thường**.

- **Sửa** ([src/index.css](src/index.css), khối CSS mới ngay trước phần `table`): khai lại cho cả `.rich-note-cell` (lúc soạn) và `.study-note-preview` (lúc xem/preview card):
  - `h1/h2/h3` → font `Baloo 2` (font `display` của app), `font-weight: 700`, màu `#122123`, cỡ `1.5rem / 1.25rem / 1.0625rem`, `margin: 0.9rem 0 0.4rem`; thêm `> :first-child { margin-top: 0 }` để dòng đầu không bị thụt xuống.
  - `ul/ol` → `padding-left: 1.65rem`, `list-style-position: outside`, `disc` / `decimal`; danh sách lồng nhau: `ul ul` → `circle`, `ul ul ul` → `square`, `ol ol` → `lower-alpha`, `ol ol ol` → `lower-roman`; `li { margin: 0.15rem 0 }`; `li::marker` màu teal `#2f978f` + `font-weight: 800` cho khớp style app.
- **Đã verify bằng click thật** (`computer` tool, `weekly-study-planner-ui-only` cổng 5174, Vite thuần nên KHÔNG chạm DB thật) sau khi reload full trang:
  - H1 = 24px/700/Baloo 2 (cao 31px) vs `<p>` = 14px/500 (cao 23px) → khác biệt rõ mắt thường.
  - H1 → H2 (20px) → H3 (17px) → "Văn bản thường" (`<p>` 14px/500) round-trip đúng, HTML về lại `<p>` sạch.
  - Nút dấu đầu dòng: `listStyleType: disc`, `paddingLeft: 26.4px`, `li` thụt 27px so với đoạn thường, `::marker` màu `rgb(47, 151, 143)`. Nút đánh số: `decimal`, cùng thụt lề.
  - Lưu tài liệu → card preview (`.study-note-preview`) và modal "Xem" đều render đúng H1 24px + `disc`/`decimal` + marker teal. Không lỗi console. `npm run build` pass.
- **Ảnh hưởng phụ (lành tính, đã kiểm)**: note cũ dạng markdown render qua `formatNoteHtml()` ra `<ul class="list-disc pl-5 space-y-1">` — rule mới `.study-note-preview ul` (2 class) thắng `.pl-5` (1 class) nên thụt lề đổi `20px → 26.4px`, cho đồng bộ với list của editor; `space-y-1` vẫn thắng cho khoảng cách giữa `li` (4px), không vỡ gì.
- Đã xoá tài liệu test tự tạo khỏi `localStorage` của cổng 5174, dừng server và xác nhận không còn process `node` nào.
- **Bài học quan trọng**: trong project này (Tailwind có preflight), verify tính năng định dạng **không được chỉ đọc `innerHTML`** — phải đo `getComputedStyle` / `getBoundingClientRect` để chắc là nó thật sự **hiển thị khác đi**. Thẻ đúng ≠ nhìn thấy đúng.

### Sửa 2 nút danh sách trong toolbar Documents + nút "Tạo tài liệu mới" bị xuống hàng
Người dùng gửi ảnh khoanh đỏ 3 nút trong toolbar `DocumentModal` (dropdown "Cỡ chữ", danh sách dấu đầu dòng, danh sách đánh số) báo "bị lỗi không sử dụng được". Kiểm tra qua `weekly-study-planner-ui-only` (cổng 5174, Vite thuần, không chạm DB thật):

- **Dropdown "Cỡ chữ" thực ra vẫn hoạt động đúng** — không có bug. Chỉ là lúc đầu tôi test bằng `button.click()` qua JS (không kích hoạt được React onClick trong môi trường Browser pane này), test lại bằng click thật (`computer` tool / người dùng) thì áp H1/H2/H3/Văn bản thường đúng như mong đợi.
- **2 nút danh sách (`insertUnorderedList`/`insertOrderedList`) có bug thật**: đúng như quirk Chrome đã ghi nhận trước đây khi làm `insertTable()` — khi áp lên nội dung đang nằm trong `<p>` (trường hợp phổ biến nhất, mọi tài liệu nhiều dòng), Chrome lồng `<ul>`/`<ol>` **bên trong** `<p>` (`<p><ul>...</ul></p>`, HTML invalid). Lúc soạn thì trông vẫn có vẻ ra danh sách nên dễ tưởng là "không phản ứng gì cả" nếu người dùng test bằng cách lưu rồi mở lại — sau khi lưu (`innerHTML` lưu thành chuỗi) rồi tải lại (reparse), trình duyệt tự "sửa" thành `<p></p><ul>...</ul><p></p>` (2 đoạn rỗng thừa bao quanh), nhìn như định dạng bị vỡ / mất tác dụng.
  - **Sửa** ở `applyFormatting()` trong `DocumentModal` ([src/App.jsx:3372](src/App.jsx:3372)): trước khi gọi `execCommand('insertUnorderedList'|'insertOrderedList')`, gọi thêm `execCommand('formatBlock', false, 'div')` để chuyển block đang chọn từ `<p>` sang `<div>` trước — `<div>` chứa `<ul>/<ol>` là HTML hợp lệ nên Chrome không còn lồng sai nữa.
  - Đã verify: chọn 1 `<p>` hoặc nhiều `<p>` liền nhau rồi bấm nút → ra đúng `<ul>/<ol>` sạch (không còn bọc trong thẻ khác); reparse lại (mô phỏng lưu/tải lại) HTML giữ nguyên y hệt, không sinh `<p>` rỗng thừa; bấm lại nút để tắt danh sách (toggle-off) vẫn hoạt động như cũ (Chrome tự chuyển về `<span style="font-size...">` + `<br>` — quirk có sẵn từ trước, không phải do thay đổi lần này, không phải lỗi mới); test cả trường hợp không có `<p>` bao ngoài (gõ trực tiếp/toggle nhiều lần) không bị ảnh hưởng.
- **Việc phát sinh thêm trong lúc test**: người dùng báo icon + chữ trên nút "Tạo tài liệu mới" (trang Documents) bị xấu, tự xuống hàng. Nguyên nhân: hàng chứa ô tìm kiếm (`w-64` cố định) + nút này dùng `justify-between` với phần tiêu đề/mô tả bên trái — khi mô tả dài chiếm nhiều chỗ, hàng bên phải bị co lại, nút (flex item mặc định `flex-shrink: 1`, không có `white-space: nowrap`) bị ép nhỏ hơn nội dung text nên chữ "Tạo tài liệu mới" tự ngắt xuống 2 dòng.
  - **Sửa** ở class `.btn` dùng chung trong [src/index.css](src/index.css): thêm `shrink-0 whitespace-nowrap` — áp dụng cho **mọi** nút `.btn` trong app (không riêng nút này) để tránh cả lớp lỗi tương tự với nút có label dài khác.
  - Đã verify: đo `getBoundingClientRect()` trước/sau — trước cao 62.67px (2 dòng), sau chỉ còn 42.67px (1 dòng đúng như các nút khác); `npm run build` pass.
- Đã dừng server + xác nhận không còn process `node` nào chạy (`tasklist | findstr node` rỗng).

### Documents: bổ sung toolbar soạn thảo đầy đủ
Người dùng gửi ảnh mô tả 1 toolbar rich-text đầy đủ (dropdown cỡ chữ/tiêu đề, in đậm/nghiêng/gạch chân, tô màu nền/chữ, căn lề, danh sách, chèn bảng, xóa định dạng) và yêu cầu bổ sung vào editor "Tạo tài liệu mới" — trước đó `DocumentModal` chỉ có 2 nút (Bold + Highlighter).

- `DocumentModal` ([src/App.jsx:3346](src/App.jsx:3346)): toolbar giờ có 13 nút, tất cả vẫn dùng `document.execCommand` (đúng pattern cũ), cách nhau bằng divider dọc:
  1. Dropdown "Cỡ chữ" (2 chữ "A" + `ChevronDown`, state `sizeMenuOpen` + `sizeMenuRef`, đóng khi click ra ngoài qua `useEffect`/`mousedown` listener) → `applyBlock('H1'|'H2'|'H3'|'P')` dùng `execCommand('formatBlock', ...)`.
  2. Bold/Italic/Underline (`execCommand('bold'|'italic'|'underline')`).
  3. Highlight nền (giữ nguyên, `#fbd95f`) + tô màu chữ mới (`Baseline` icon, `execCommand('foreColor', '#CE4F46')` — 1 màu cố định, không có color picker, theo đúng pattern đơn giản có sẵn của nút highlight).
  4. Căn trái/giữa/phải (`justifyLeft/Center/Right`).
  5. Danh sách dấu đầu dòng/đánh số (`insertUnorderedList`/`insertOrderedList`).
  6. Chèn bảng (`insertTable()`, hàm mới) + Xóa định dạng (`clearFormatting()`, hàm mới, đẩy `ml-auto` sang phải cuối thanh).
- **Bug đã sửa lúc verify**: `insertTable()` ban đầu dùng `execCommand('insertHTML', ...)` — nếu con trỏ đang ở trong `<h1>`/list, bảng bị chèn **lồng bên trong** thẻ đó (HTML invalid, vd `<h1><table>...</table></h1>`). Sửa bằng cách tự thao tác DOM (`Range`/`Selection`) để tìm block-level con trực tiếp của editor chứa con trỏ, rồi chèn `<table>` + `<div><br></div>` (placeholder để gõ tiếp) làm **sibling** ngay sau block đó — không bao giờ lồng vào heading/list nữa. Chọn `<div>` thay vì `<p>` cho placeholder vì đã phát hiện thêm 1 quirk khác của Chrome: `execCommand('insertUnorderedList')` áp lên nội dung trong `<p>` đôi khi lồng `<ul>` **bên trong** `<p>` (HTML invalid, tự "sửa" thành 2 `<p>` rỗng khi parse lại) — dùng `<div>` thì Chrome thay thế sạch thành `<ul>`, không lồng.
- CSS mới trong [src/index.css](src/index.css): style viền/padding cho `table/td/th` trong cả `.rich-note-cell` (đang soạn) và `.study-note-preview` (xem/preview), header row có nền teal nhạt.
- Thêm import icon mới từ `lucide-react`: `AlignCenter, AlignLeft, AlignRight, Baseline, Eraser, Italic, List, ListOrdered, Table, Underline` (giữ alphabet như các import cũ).
- Đã verify qua `weekly-study-planner-ui-only` (cổng 5174, Vite thuần, KHÔNG chạm DB thật — trang hiện rõ "Mất kết nối, đang dùng dữ liệu trên máy"): test từng nút qua click thật + đọc `innerHTML` sau mỗi thao tác — Bold/Italic/Underline/Align/Highlight/Text color/Clear formatting đều ra đúng HTML mong đợi; dropdown H1/H2/H3/Văn bản thường áp đúng thẻ và tự đóng; chèn bảng khi con trỏ trong H1 giờ ra đúng `<h1>text</h1><table>...</table><div><br></div>` (không còn lồng); lưu tài liệu + mở lại "Sửa" load đúng lại nội dung đã lưu; không có lỗi console. Đã dừng server + xác nhận (không xóa được tài liệu test do `window.confirm` bị chặn trong môi trường headless — vô hại vì đây là localStorage riêng của server ui-only, tách biệt hoàn toàn khỏi DB thật).
- **Lưu ý cho lần sau**: nếu thêm nút toolbar mới dùng `execCommand`, cẩn thận với quirk lồng thẻ khi cursor đang trong 1 block "đặc biệt" (heading/list/table) — nên test cụ thể case này thay vì chỉ test trên văn bản thường.

### Tasks: thiết kế lại UI cho gọn
Người dùng gửi ảnh trang Tasks và nói UI "nhìn rối và chiếm diện tích", yêu cầu làm lại UI nhưng **giữ nguyên toàn bộ tính năng**.

- **Header gộp 3 thẻ thành 1** ([src/App.jsx:1517](src/App.jsx:1517), `TasksView`): trước đó là 3 card riêng (thanh "Quay lại Dashboard" + dòng ngày; hero tên thứ + số ngày watermark + "3 mục" + nút thêm; card tiến độ). Giờ chỉ còn 1 card: nút back thu về `icon-btn` tròn 36px, tiêu đề `Thứ Năm 30/07/2026` (`text-2xl`), dòng phụ gộp `THURSDAY · N mục · đã xong X/Y`, nút "Thêm mục mới" (`btn-sm`), và thanh tiến độ mảnh (`h-2`) + `%` ở hàng dưới. Gap section `6` → `3`, gap list card `4` → `2.5`. Empty-state cũng nén lại (`p-12` → `p-8`, icon 64 → 48px).
- **TaskCard 1 hàng + ghi chú thu gọn** ([src/App.jsx:1610](src/App.jsx:1610)): checkbox hoàn thành (28px) chuyển sang **bên trái**, kế đó là icon môn + tiêu đề (`text-base`, `truncate`) và dòng meta nhỏ `giờ · lĩnh vực`; bên phải là 3 nút: pill "Ghi chú" (có chevron + chấm teal nếu đã có nội dung), `Mở rộng` (icon `Expand`), `Xóa`.
- Vùng ghi chú **mặc định đóng** — đây là chỗ tiết kiệm diện tích nhiều nhất. State cục bộ `expanded` trong `TaskCard`; `noteOpen = expanded || editing` nên khi parent bật `editingNotes[task.id]` thì vùng note vẫn tự mở. Khi đóng mà task có note thì hiện **1 dòng preview text thuần** (`truncate`), click vào là mở.
- Thêm helper `noteToPlainText()` ([src/App.jsx:524](src/App.jsx:524)) để rút note (cả dạng HTML lẫn markdown) về 1 dòng cho preview. Thêm import `ChevronDown`.
- **Tính năng giữ nguyên đủ**: tick hoàn thành, xóa, `Sửa`/`Xem` (toggle textarea inline), `Mở rộng` (modal soạn ghi chú), click ô trống để bắt đầu soạn, tiến độ ngày, thêm mục, quay lại Dashboard. **Chỉ bỏ 1 thứ hiển thị dư**: badge "Chờ hoàn tất / Đã hoàn tất" ở footer card — trạng thái này đã thể hiện bằng checkbox (teal + dấu check) và tiêu đề mờ đi.
- Số đo thực tế (desktop 1280×720, `weekly-study-planner-ui-only-c` cổng 5177, Vite thuần nên KHÔNG chạm DB thật): header 98px (trước là 3 card ~330px), mỗi card 64px khi đóng note / 88px khi có preview 1 dòng / 176px khi mở note / 230px khi đang sửa. Cả ngày 3 mục cao 321px, không phải scroll (trước đó 1 card đã cao hơn 300px).
- Đã verify từng tính năng bằng JS click + đọc DOM: mở/đóng note, click ô trống → textarea, gõ note → collapse thấy đúng 1 dòng preview + chấm teal, `Mở rộng` mở modal "Soạn ghi chú" đúng nội dung rồi đóng, tick hoàn thành → checkbox `rgb(69,175,166)` + tiêu đề `rgb(114,137,140)` + header đổi thành "đã xong 1/3 · 33%", modal "Thêm nhiệm vụ" mở/đóng OK, nút back về Dashboard OK, mobile 375px không tràn ngang. Không lỗi console; `npm run build` pass. Đã hoàn tác dữ liệu test trong localStorage về nguyên trạng (3 task `completed:false`, `note:""`).
- **Lưu ý môi trường (gặp lại)**: (1) Không chụp được screenshot — Browser pane không hiển thị. (2) Sau khi HMR, CSS Tailwind có thể **thiếu utility mới** (lúc đầu `md:w-64` không có → sidebar chiếm hết chiều rộng, mọi số đo layout sai bét); phải `navigate` reload full trang trước khi tin số đo. (3) `getComputedStyle` đọc ngay sau click cho ra **màu giữa transition** (checkbox teal đọc ra trắng) vì tab hidden nên transition không chạy tiếp — verify màu bằng cách reload rồi đo trên render đầu. (4) Đọc DOM phải ở lần gọi `javascript_tool` **sau** cú click, không cùng lần (React chưa re-render).
- [.claude/launch.json](.claude/launch.json): thêm cấu hình thứ 4 `weekly-study-planner-ui-only-c` (cổng 5177) vì các cổng cũ có thể bị phiên chat khác chiếm.

### Documents: thêm ô tìm kiếm theo tiêu đề
Người dùng muốn ở menu Documents có thể search tài liệu theo tiêu đề (trước đó chỉ có danh sách card, không lọc được).

- `DocumentsView` ([src/App.jsx:1886](src/App.jsx:1886)): thêm state `searchQuery` + `filteredDocuments` (`useMemo`, lọc `doc.title` theo `includes()` không phân biệt hoa/thường). Ô input đặt cạnh nút "Tạo tài liệu mới", cùng pattern UI với ô search ở Testing/Speaking (`field-input rounded-full`, icon `Search` lucide).
- Thêm empty-state riêng khi search không ra kết quả ("Không tìm thấy tài liệu nào") — khác với empty-state gốc khi chưa có tài liệu nào.
- Đã verify qua `weekly-study-planner-ui-only-b` (cổng 5176, Vite thuần, không chạm DB thật): tạo 2 tài liệu test ("Speaking Part 1 Questions", "Vocabulary List Unit 5"), gõ "vocab" chỉ lọc đúng 1 kết quả, gõ từ khoá không khớp ra đúng empty-state "Không tìm thấy tài liệu nào". Không lỗi console.
- **Lưu ý gặp lại**: gõ phím `Delete`/`ctrl+a` qua Browser pane vào input React-controlled không đáng tin (giống bug đã ghi nhận trước đây) — phải dùng `form_input` để set giá trị trực tiếp mới verify được logic chính xác.

### Tasks: task hoàn thành chỉ làm mờ tiêu đề, bỏ gạch ngang
Người dùng không thích tiêu đề bị gạch ngang (`line-through`) khi tick hoàn thành — chỉ cần làm mờ chữ.

- [src/App.jsx:1644](src/App.jsx:1644) (`TaskCard`): class khi `task.completed` đổi từ `'text-ink-400 line-through'` → `'text-ink-400'`. Đây là chỗ duy nhất trong `src/App.jsx` dùng `line-through`.
- Đã verify qua `weekly-study-planner-ui-only-b` (cổng 5176, không chạm DB thật): tick hoàn thành → `textDecorationLine: "none"`, màu chữ chuyển sang xám mờ `rgb(114, 137, 140)`, badge footer đổi thành "Đã hoàn tất"; bỏ tick thì trở lại "Chờ hoàn tất". Không lỗi console, `npm run build` pass.

### Tasks: gộp icon + tiêu đề thành 1 hàng, dời giờ học xuống footer card
Tiếp theo thay đổi bên dưới, người dùng gửi thêm 1 ảnh mockup: icon tròn nằm bên trái, tiêu đề nằm ngay cạnh trên cùng 1 hàng, không còn pill giờ ở đầu card. Hỏi lại thì người dùng chọn phương án **đưa giờ học xuống dòng "Lĩnh vực" ở cuối card**.

- [src/App.jsx:1637](src/App.jsx:1637) (`TaskCard`): khối header giờ là 1 `div` flex chứa icon tròn (`h-9 w-9`, icon `size={16}`, có `shrink-0`) + `<h3>` tiêu đề. Bỏ hẳn hàng badge giờ ở đầu card.
- Footer card: `Lĩnh vực: ...` và giờ học (icon `Clock` + `task.time`) nằm cùng 1 span flex-wrap (`gap-x-2.5 gap-y-1`); giờ chỉ render khi `task.time` có giá trị.
- Thêm import `Clock` từ `lucide-react`. `THEME_STYLES[...].badge` **vẫn còn dùng** ở chỗ khác ([src/App.jsx:3013](src/App.jsx:3013), card rule trong Settings) nên không xoá key này.
- Đã verify qua `weekly-study-planner-ui-only-b` (cổng 5176, Vite thuần, không chạm DB thật): cả 3 card đều có icon nằm trái tiêu đề trên cùng 1 hàng (tâm lệch < 6px, icon 36×36), footer hiển thị đúng `Lĩnh vực: ... | <giờ>` (vd `Lĩnh vực: Chuyên môn 10:00 - 12:00`), không lỗi console; `npm run build` pass. **Vẫn không chụp được ảnh màn hình** (Browser pane không hiển thị trong phiên này).

### Tasks: đưa tiêu đề nhiệm vụ lên trên hàng badge giờ/icon
Người dùng gửi ảnh chụp 1 card trong menu Tasks, khoanh đỏ tiêu đề ("Học listening theo sách Collin") và yêu cầu chỉnh tiêu đề lên trên — trước đó hàng badge (giờ học + icon môn) nằm ở dòng đầu, tiêu đề nằm dưới.

- [src/App.jsx:1637](src/App.jsx:1637) (`TaskCard`): đảo thứ tự trong khối `.min-w-0` — `<h3>` tiêu đề lên đầu, khối badge giờ + icon xuống dưới; class của khối badge đổi `mb-3` → `mt-3` để khoảng cách vẫn 12px. Không đụng logic, không đổi gì khác.
- Đã verify bằng `weekly-study-planner-ui-only-b` (Vite thuần, cổng 5176, KHÔNG có `/api/*` nên không chạm DB thật): thứ tự DOM trong card là `H3` → `DIV` badge, vị trí h3 top 907.5 / badge top 975.5 (cách 12px), không có lỗi console. **Không chụp được ảnh màn hình** vì Browser pane không hiển thị trong phiên này (viewport 0x0, không compositing frame) — hạn chế môi trường đã gặp ở phiên trước.
- [.claude/launch.json](.claude/launch.json): thêm cấu hình thứ 3 `weekly-study-planner-ui-only-b` (cổng 5176) để chạy được preview khi cổng 5174 đang bị phiên chat khác chiếm.

### Thay toàn bộ UI style sang phong cách "sticker" teal/vàng/coral
Người dùng gửi 1 ảnh mockup app học tiếng Anh và yêu cầu: **giữ nguyên 100% tính năng, chỉ đổi UI style theo ảnh**; giữ nguyên layout desktop hiện tại (không bóp về mobile); làm hết một lượt rồi mới review.

Đặc điểm style mới: nền kem, thẻ bo góc lớn + **viền mảnh 1.5px màu đậm** kiểu sticker + bóng mềm, nút dạng viên thuốc (chính = teal đặc, phụ = viền nét đứt), chấm/đường phân cách nét đứt, nhãn pill viền đậm, gạch highlight vàng dưới từ khóa tiêu đề, font bo tròn.

- [tailwind.config.js](tailwind.config.js): thêm bảng màu mới `ink` (đen-xanh làm màu viền/chữ), `teal` (ghi đè teal mặc định), `sun`, `coral`, `sky`, `cream`, `paper`; thêm `fontFamily.sans = Nunito`, `fontFamily.display = Baloo 2`; `borderRadius.card = 1.375rem`; shadow `card`/`pop`/`chip`.
- [index.html](index.html): thêm link Google Fonts (Nunito + Baloo 2, có subset tiếng Việt).
- [src/index.css](src/index.css): thêm `@layer components` gồm `.card`, `.card-soft`, `.card-dashed`, `.btn` + biến thể (`.btn-primary/.btn-outline/.btn-sun/.btn-soft/.btn-coral/.btn-sm`), `.icon-btn`, `.icon-btn-coral`, `.pill`, `.progress-track`, `.progress-fill`; class `.marker` (gradient vàng kiểu bút dạ quang); đổi `.field-input` + `.study-note-preview` sang bảng màu mới.
- [src/App.jsx](src/App.jsx): rewrite className toàn bộ các view/modal (sidebar, Dashboard, Calendar, Tasks, TaskCard, Notes, Documents, Speaking, Testing, Settings, RuleCard, 5 modal, MiniCalendar, MonthControls, LegendDot, Field). `THEME_STYLES` **giữ nguyên key** (`orange/purple/blue/teal/slate` — đây là giá trị lưu trong DB) nhưng đổi class bên trong sang bảng màu mới (orange→sun, purple→coral, blue→sky, teal→teal, slate→ink). Màu highlight của nút "tô màu" trong editor đổi `#fef08a` → `#fbd95f`.
- **Không đụng tới logic**: không sửa state, hàm xử lý, `localStorage`, `/api/data`, cấu trúc dữ liệu. `grep` xác nhận không còn class màu cũ (`slate-/blue-/indigo-/rose-/amber-/emerald-/purple-/orange-`) trong `src/App.jsx`.
- [.claude/launch.json](.claude/launch.json): thêm cấu hình thứ 2 `weekly-study-planner-ui-only` (`npm run dev`, port 5174) — **chạy Vite thuần, không có `/api/*` nên không kết nối DB thật**, dùng cho các lần chỉ cần kiểm tra giao diện. Cấu hình `vercel dev` cũ (port 5173, có DB thật) vẫn giữ nguyên.
- Đã verify: `npm run build` pass; chạy `weekly-study-planner-ui-only` và click qua đủ 8 tab (Dashboard/Calendar/Tasks/Notes/Documents/Speaking/Testing/Settings) — không có lỗi console, app không unmount; mở + đóng modal "Thêm mục mới" OK; computed style xác nhận nền `#F4F2EE`, font Nunito đã load, nút chính bo tròn 9999px nền `#2F978F`, thẻ bo 22px viền `#1B2E31`, thanh tiến độ viền nét đứt + fill vàng `#FBD95F`, `.marker` có gradient vàng. **Chưa chụp được ảnh màn hình** do Browser pane không hiển thị trong phiên này.

### Master Notes: sắp xếp ghi chú mới thêm/sửa lên đầu
Người dùng muốn ở trang Master Notes (`NotesView`), note nào mới được thêm/sửa gần nhất thì hiển thị đầu tiên — trước đó danh sách chỉ sort theo ngày của task tăng dần (`allStoredTasks`), nên note thêm sau nhưng gắn ngày cũ hơn vẫn bị chìm xuống dưới.

- Thêm field mới `noteUpdatedAt` (ISO timestamp) trên task, set ở 3 chỗ ghi note: `createTask()` ([src/App.jsx:213](src/App.jsx:213), khi tạo task mới kèm note luôn), `updateTask()` ([src/App.jsx:758](src/App.jsx:758), khi patch có key `note` — dùng cho ô textarea sửa nhanh inline trong `TaskCard`), `saveFullNote()` ([src/App.jsx:904](src/App.jsx:904), khi lưu từ modal "Soạn ghi chú").
- `allNotes` ([src/App.jsx:643](src/App.jsx:643)) đổi từ `.filter()` đơn giản sang `useMemo` có `.sort()` giảm dần theo `noteUpdatedAt`, fallback về `task.date` cho note cũ chưa có timestamp (không cần migrate dữ liệu cũ).
- Đã verify qua `vercel dev`: 4 note thật hiện có (không có `noteUpdatedAt`, fallback theo date) hiển thị đúng thứ tự ngày giảm dần (07-23 → 07-16 → 07-14 → 07-14). Chỉ xem tab Notes, không sửa/lưu note nào nên dữ liệu thật không đổi.

### Giữ định dạng gốc khi dán (paste) vào editor Documents
Người dùng muốn khi dán nội dung có định dạng (từ Word, web, ...) vào ô soạn tài liệu thì giữ nguyên định dạng, thay vì bị ép về plain text như trước.

- `handlePaste` trong `DocumentModal` ([src/App.jsx:3244](src/App.jsx:3244)): nếu clipboard có `text/html` thì chèn bằng `execCommand('insertHTML', false, sanitizePastedHtml(html))`; nếu không có thì vẫn fallback về `text/plain` như cũ.
- Hàm mới `sanitizePastedHtml()` ([src/App.jsx:524](src/App.jsx:524)): dựng 1 `<div>` tạm, xóa hẳn các thẻ nguy hiểm (`script,style,link,meta,object,embed,iframe`) và strip mọi thuộc tính `on*` (onerror, onclick...) + `href`/`src` dạng `javascript:` — cần thiết vì nội dung dán được lưu thẳng vào `content` rồi hiển thị lại qua `dangerouslySetInnerHTML` ở danh sách/preview, nên phải chặn trước nguy cơ tự-XSS khi dán nội dung từ nguồn lạ.
- **Chỉ áp dụng cho Documents** — `FullNoteModal` (Notes) và Speaking vẫn cố ý ép plain text khi dán như quyết định trước đó, không đổi.
- Đã verify qua `vercel dev`: mô phỏng dán HTML có `<b>`, `<span style="color:red">` cùng `<script>` và `<img onerror>` độc hại — kết quả giữ đúng in đậm/màu chữ, `<script>` bị loại bỏ hoàn toàn, `onerror` bị strip khỏi `<img>`, không có mã nào chạy được (`window.__xssFired` vẫn `false`). Test trên tài liệu mới (chưa lưu) nên không ảnh hưởng dữ liệu thật.

### Sửa lỗi crash trắng trang khi xóa text trong editor "Sửa tài liệu"
Người dùng báo crash (trắng trang) khi bôi đen rồi xóa text trong modal Sửa tài liệu (Documents) vừa đổi sang WYSIWYG ở phiên trước.

**Nguyên nhân gốc**: `onInput` của `DocumentModal` đọc `event.currentTarget.innerHTML` **bên trong** hàm updater dạng function của `setDraft` — `setDraft((current) => ({ ...current, content: event.currentTarget.innerHTML }))`. React chủ động null hóa `event.currentTarget` sau khi handler đồng bộ chạy xong; nếu React xử lý hàm updater này trễ hơn 1 nhịp (dễ xảy ra khi thao tác xóa phức tạp — vd bôi đen xuyên ranh giới 2 đoạn `<p>` rồi xóa khiến `execCommand('delete')` merge DOM — kích hoạt nhiều lượt re-render dồn dập), `event.currentTarget` đã là `null` lúc updater thực thi → `TypeError: Cannot read properties of null (reading 'innerHTML')` → React unmount toàn bộ app (trắng trang, `#root` rỗng). `FullNoteModal`/Speaking không dính lỗi này vì đọc `event.currentTarget.innerHTML` **ngay lập tức** ở dạng giá trị (`setDraft(event.currentTarget.innerHTML)`), không bọc trong hàm updater.

**Sửa**: [src/App.jsx:3291](src/App.jsx:3291) — lấy `event.currentTarget.innerHTML` ra biến `html` ngay khi handler chạy, rồi mới truyền `html` (không phải `event`) vào hàm updater của `setDraft`.

**Cách tái hiện + verify**: dùng `document.execCommand('delete')` qua `javascript_tool` để chọn vùng xuyên ranh giới 2 thẻ `<p>`/`<li>` rồi xóa liên tục nhiều lần (lặp 8 lần) — trước khi sửa: crash ngay ở lần thứ 2; sau khi sửa: chạy đủ 8 lần không lỗi (`window.__errors` rỗng). Test qua `vercel dev` (DB thật) nhưng **không bấm "Lưu tài liệu"** trong lúc test, chỉ thao tác trong DOM rồi đóng modal — đã xác nhận nội dung tài liệu thật không đổi sau khi test.
**Lưu ý cho lần sau**: khi viết `onInput`/event handler nào đó dùng dạng `setX((current) => ...)` (functional updater), KHÔNG được đọc `event.currentTarget`/`event.target` bên trong thân hàm updater — luôn đọc ra biến local trước, ngoài hàm updater.

### Đổi editor "Sửa tài liệu" trong Documents sang WYSIWYG bôi-đen-để-format (mới nhất)
Người dùng muốn thêm editor cho phần Documents (trước đó vẫn là `<textarea>` markdown thô sau lần đơn giản hóa tách Xem/Sửa trước).

- `DocumentModal` ([src/App.jsx:3215](src/App.jsx:3215)): đổi `<textarea>` sang `<div contentEditable>` + 2 nút toolbar In đậm/Tô màu (`execCommand`), copy đúng pattern đã dùng cho `FullNoteModal`/Speaking (seed nội dung 1 lần qua `dataset.seeded`, paste ép plain text, `onMouseDown preventDefault` trên nút toolbar để không mất vùng bôi đen).
- Card danh sách tài liệu ([src/App.jsx:1894](src/App.jsx:1894)) và `DocumentViewModal` đổi từ `formatNoteHtml(doc.content)` sang `renderNoteHtml(doc.content)` để tương thích ngược: tài liệu cũ lưu markdown thô (`**bold**`, `- list`...) vẫn hiển thị đúng qua `formatNoteHtml`, tài liệu mới lưu HTML thật (từ editor mới) render thẳng.
- Đã verify qua `vercel dev`: modal Sửa mở đúng, nội dung tài liệu cũ ("Tình huống giao tiếp") seed đúng vào editor, toolbar hiện diện, tài liệu cũ vẫn hiển thị đúng ở danh sách/view modal sau khi đổi sang `renderNoteHtml`. **Chưa verify được** thao tác bôi đen + bấm nút trên UI thật do `vercel dev` local crash liên tục sau ~30-40s (lỗi native Windows không liên quan code: `Assertion failed: !(handle->flags & UV_HANDLE_CLOSING), file src\win\async.c` — môi trường flaky đã biết, không phải do thay đổi lần này). Đã xác nhận dọn sạch process node sau mỗi lần crash, không ảnh hưởng dữ liệu production.

### Notes: xem/sửa ghi chú trực tiếp từ Master Notes + đổi editor ghi chú task sang WYSIWYG
Người dùng yêu cầu 2 việc:
1. Ở trang Master Notes (`NotesView`), bấm vào note phải xem được chi tiết + sửa được ngay, không cần bấm "Xem chi tiết ngày này" để nhảy sang trang Tasks của ngày đó.
2. Modal "Soạn ghi chú" (`FullNoteModal`, mở qua nút "Mở rộng" ở Tasks) nên dùng editor giống bên Speaking (bôi đen để format ngay, không phải gõ markdown rồi xem preview).

**Thay đổi:**
- Thêm 2 nút "Xem" / "Sửa" trực tiếp trên mỗi card ở `NotesView` (giữ lại link nhỏ "Đi tới ngày này" để vẫn nhảy sang Tasks nếu cần). "Xem" mở modal mới `NoteViewModal` (đọc-only, cùng pattern với `DocumentViewModal`), có nút "Sửa" ở footer để chuyển thẳng sang edit.
- `FullNoteModal` đổi từ `<textarea>` + panel Preview markdown sang `<div contentEditable>` + 2 nút toolbar (Bold, Highlighter) dùng `execCommand`, giống hệt pattern đã làm cho Speaking — bỏ hẳn panel Preview chia đôi, seed nội dung 1 lần qua `dataset.seeded` để không mất con trỏ khi gõ.
- **Lưu ý quan trọng đã sửa 1 bug tiềm ẩn**: `updateTask()` (dùng bởi hầu hết nơi khác) chỉ thao tác trên `getTasksForDate(data, selectedDate)` — tức là ngầm định note đang sửa thuộc `selectedDate` hiện tại. Điều này đúng ở Tasks (task luôn thuộc ngày đang chọn) nhưng SAI khi mở sửa note từ Master Notes (note có thể thuộc ngày bất kỳ, khác `selectedDate`). Đã thêm state `fullNoteTaskDate` (chốt ngày của note lúc `openFullNote(task, dateKey)` được gọi) và `saveFullNote()` giờ tự lấy đúng `dailyTasks[fullNoteTaskDate]` để lưu, không phụ thuộc `selectedDate` nữa. Đã verify qua `vercel dev` + đọc thẳng DB: sửa note ngày 2026-07-16 trong khi `selectedDate` đang là hôm nay (2026-07-21) lưu đúng vào đúng ngày 07-16, không đụng tới dữ liệu ngày 07-21.
- **Tương thích ngược dữ liệu cũ**: `task.note` trước đây lưu dạng markdown thô (`**bold**`, `==mark==`, `` `code` ``, `- list`) hiển thị qua `formatNoteHtml()`; giờ editor mới lưu thẳng HTML thật (giống Speaking). Thêm helper `renderNoteHtml(text)`: nếu nội dung đã chứa thẻ HTML thật thì render thẳng, nếu không (note cũ dạng markdown/plain text) thì vẫn chạy qua `formatNoteHtml()` như cũ — không có note cũ nào bị vỡ định dạng. Đã kiểm tra trực tiếp DB thật: chỉ có 3 task có note, 1 cái dùng markdown (`**Listen**`) — đã verify vẫn hiển thị đậm đúng sau khi đổi code.
- Thêm CSS `white-space: pre-wrap` cho `.rich-note-cell` và `.study-note-preview` để giữ đúng xuống dòng (`\n`) của note cũ khi hiển thị dạng raw HTML.
- **Lưu ý**: chỉ đổi modal "Soạn ghi chú" (mở rộng) sang editor mới; ô textarea sửa nhanh ngay trong `TaskCard` (nút "Sửa" inline, không phải "Mở rộng") VẪN giữ nguyên dạng markdown thô — người dùng chỉ yêu cầu đổi modal, chưa đổi ô inline này.

### Cải thiện câu trả lời Testing Q&A — Section 9 Q1
Viết lại câu trả lời cho câu hỏi "Deadline is urgent, only 50% tested" (id: s10q2) trong `src/testing-data.json`.
Câu trả lời mới có cấu trúc rõ hơn: opening ngắn gọn, 4 bước hành động, go/no-go condition, communication script, post-release note.
Từ vựng dùng IT quen thuộc (backlog, smoke test, hotfix, sign-off, go/no-go, defect tracker, regression) thay vì jargon phức tạp.

### Thêm menu Testing Q&A
Thêm section Testing vào sidebar nav với 268 câu hỏi phỏng vấn Senior Tester từ file `D:\ENGLISH\VOCAB TESTING\Senior_Tester_Interview_QA.docx`.

**Files mới/thay đổi:**
- `src/testing-data.json` — toàn bộ 268 Q&A (20 sections) được parse từ docx, lưu dạng JSON tĩnh (không cần DB)
- `src/testing-glossary.js` — từ điển ~130 thuật ngữ testing/software với giải thích tiếng Việt theo ngữ cảnh
- `src/App.jsx` — thêm import, navItem `testing` (icon `FlaskConical`), component `TestingView` + `TestingAnswerRenderer`

**UI (view-only, không edit):**
- Panel trái: accordion 20 sections; bấm section để mở/đóng danh sách câu hỏi; có badge đếm số câu mỗi section
- Panel phải: hiển thị Q&A đầy đủ khi chọn câu hỏi; breadcrumb section ở trên cùng
- Search: filter real-time theo nội dung câu hỏi + câu trả lời, tự expand các section có kết quả
- Tooltip: các từ kỹ thuật trong phần trả lời được gạch chân (màu xanh); bấm vào → popup nổi hiện nghĩa tiếng Việt trong ngữ cảnh phần mềm/testing; bấm ra ngoài để đóng

**Module-level constant `GLOSSARY_REGEX`**: dùng `\b(term1|term2|...)\b` (case-insensitive), các terms sort theo độ dài giảm dần để ưu tiên match dài nhất trước (vd: "Boundary Value Analysis" trước "BVA").

### Tách "Xem" và "Sửa" tài liệu thành 2 luồng riêng
Người dùng không muốn UI chung kiểu chia đôi màn hình (bên trái nhập raw, bên phải Preview) cho tài liệu trong mục Documents. Đã tách:
- Card tài liệu giờ có 3 nút riêng: **Xóa** / **Xem** / **Sửa** (trước là 1 nút "Xem / Sửa" gộp).
- **Xem** mở `DocumentViewModal` (component mới) — chỉ hiển thị nội dung đã format đẹp (read-only), không có ô nhập; có nút "Sửa" ở footer để chuyển thẳng sang chế độ chỉnh sửa.
- **Sửa** mở `DocumentModal` đã đơn giản hóa — bỏ hẳn panel Preview `md:grid-cols-2`, giờ chỉ còn 1 cột: form nhập tiêu đề + textarea nội dung raw. Đổi width `max-w-5xl` → `max-w-2xl`.
- State mới `viewingDocumentId` + `openViewDocument`/`closeViewDocument`; `deleteDocument` cũng đóng view modal nếu tài liệu đang xem bị xóa; `openEditDocument` reset `viewingDocumentId` để không mở chồng 2 modal.
- **Lưu ý**: `FullNoteModal` (Soạn ghi chú của Tasks) VẪN giữ layout chia đôi Preview — chỉ đổi riêng phần Documents theo yêu cầu.

### Sửa lỗi Dashboard tự động focus sai ngày
Người dùng báo hôm nay là 13/7 nhưng lịch trên Dashboard lại bôi xanh (focus) ngày 8. Nguyên nhân: hằng số `INITIAL_DATE` (dùng làm `currentDate`/`selectedDate` mặc định khi mở app) bị hardcode cứng `new Date(2026, 6, 8)` — chắc là sót lại từ lúc test tính năng trước đó — thay vì lấy ngày thực tế. Đã sửa thành `new Date()` ở [src/App.jsx:42](src/App.jsx:42). Đã verify qua preview (`vercel dev`): reload lại thấy ngày 13 được bôi xanh đúng, và xác nhận process `vercel dev` chết hẳn sau `preview_stop` (`Get-NetTCPConnection -LocalPort 5173` không còn ai ở trạng thái Listen).

### Đổi khung "Câu trả lời" Speaking thành editor bôi-đen-để-format trực tiếp
Người dùng không muốn kiểu "gõ markdown rồi bấm Xem để thấy định dạng" — muốn kiểu bôi đen chữ là format ngay lập tức (giống Google Docs/Notion), bỏ hẳn nút Xem/Sửa vừa thêm trước đó.

Đã đổi từ `<textarea>` (lưu markdown text) sang `<div contentEditable>` (lưu HTML trực tiếp trong `userNote`):
- 2 nút toolbar (Bold, Highlighter) gọi `document.execCommand('bold')` / `document.execCommand('hiliteColor', false, '#fef08a')` trên phần đang bôi đen — thao tác tức thời, thấy kết quả ngay, không cần chế độ xem riêng.
- Nút toolbar dùng `onMouseDown={(e) => e.preventDefault()}` để không bị mất vùng bôi đen (selection) khi click chuyển focus ra khỏi ô đang soạn — nếu thiếu dòng này thì bấm nút sẽ không có tác dụng.
- Paste vào ô luôn ép thành plain text (`handleAnswerPaste`, chặn định dạng lạ từ nguồn dán vào).
- Ref callback set `innerHTML` đúng 1 lần khi phần tử DOM mới mount (đánh dấu qua `el.dataset.seeded`), không set lại mỗi lần render — nếu thiếu bước này sẽ bị mất vị trí con trỏ / nội dung gõ dở mỗi lần gõ phím.
- Đã kiểm tra dữ liệu `userNote` hiện có không chứa ký tự `<`, `>`, `&` nên chuyển sang lưu HTML an toàn, không cần escape thêm.
- Bỏ hẳn state `editingAnswers` và effect seed mặc định Xem/Sửa (không cần nữa).

### Sự cố khi verify + khôi phục dữ liệu thật bị hỏng do test (chỉ sửa data, không đổi code)
Sau khi deploy tính năng in đậm/tô màu, lúc verify production đã phát hiện câu trả lời thật của người dùng cho "Do you wear a watch?" (topic Watch, Part 1) bị hỏng dòng đầu tiên: `"1. ==Do ==you **wear **a ==watch==?"` thay vì `"1. Do you wear a watch?"`. Nguyên nhân: lúc test tính năng format trước khi push, đã dùng `document.querySelector('button[title="In đậm"]')` KHÔNG giới hạn phạm vi (scope) đúng textarea/question đang test, nên có lúc bấm nhầm vào nút của câu hỏi khác (kể cả câu hỏi thật chứa data người dùng) — chèn `**`/`==` sai vị trí. Đã phát hiện qua kiểm tra production sau deploy và khôi phục lại đúng nguyên văn dòng đầu (phần còn lại của câu trả lời không bị ảnh hưởng). **Bài học**: khi test bằng script trên nhiều câu hỏi giống nhau (nhiều nút cùng title), LUÔN giới hạn `querySelector` trong đúng card/phần tử cha của câu hỏi đang test (`.closest(...)` rồi mới `querySelector` bên trong), không dùng query toàn trang.

### Thêm định dạng văn bản (in đậm, tô màu) cho khung "Câu trả lời" Speaking
Người dùng muốn format câu trả lời cho đẹp (in đậm, tô màu) thay vì chỉ gõ text thường. Đã thêm:
- Cú pháp `==text==` → tô vàng (`<mark>`), bổ sung cạnh `**text**` (in đậm, đã có sẵn) trong `parseInlineMarkdown`/`formatNoteHtml`. CSS `mark` thêm trong `index.css`.
- 2 nút toolbar (icon `Bold`, `Highlighter` từ lucide-react) phía trên textarea: bấm khi đã bôi đen 1 đoạn text sẽ tự bọc `**...**` hoặc `==...==` quanh đoạn đó (không cần tự gõ cú pháp); nếu chưa chọn gì thì chèn placeholder "văn bản" để người dùng gõ đè.
- Thêm chế độ Xem/Sửa cho từng câu trả lời (giống pattern "Ghi chú bài học" ở Tasks): câu đã có nội dung mặc định hiện dạng đã định dạng đẹp (không editable, bấm "Sửa" để chỉnh); câu chưa có nội dung mặc định vào thẳng chế độ soạn (không mất công bấm mới gõ được).
- **Lưu ý code**: trạng thái Xem/Sửa mặc định ban đầu tính dựa theo `!q.userNote` nhưng phải "chốt" 1 lần qua `useEffect` khi chọn topic (seed vào state `editingAnswers`), KHÔNG được tính lại mỗi lần render — nếu tính lại trực tiếp theo nội dung hiện tại thì textarea sẽ tự đóng lại thành view-mode ngay khi người dùng gõ ký tự đầu tiên (đã gặp bug này khi test, đã sửa).

### Sửa mất dữ liệu khi đóng tab ngay sau khi sửa/xoá + xoá "chủ đề 1" hẳn
Người dùng xoá "chủ đề 1" (topic test cũ) nhiều lần nhưng nó "cứ hiện lại". Nguyên nhân thật: app chỉ lưu lên server sau debounce 700ms; nếu đóng/tải lại tab trong lúc đó, thay đổi (bao gồm xoá) không kịp lưu, mở lại app fetch lại data cũ trên server → trông như "xoá không được". **Đính chính lại phần "Sự cố" bên dưới**: 2 lần đầu "chủ đề 1" biến mất đúng là do process `vercel dev` mồ côi (đã xác minh qua `Get-Process`), nhưng rất có thể người dùng cũng đang tự xoá topic này qua UI thật song song lúc đó — nghĩa là ít nhất 1 trong 2 lần "khôi phục" của tôi thực ra là khôi phục lại thứ người dùng đã chủ động xoá. Lần này đã xoá hẳn "chủ đề 1" qua script trực tiếp theo đúng ý người dùng.

Đã sửa tận gốc race điều kiện đóng tab: thêm listener `visibilitychange` (khi ẩn tab) + `pagehide`, dùng `navigator.sendBeacon` để flush lưu ngay lập tức thay vì chờ debounce — hoạt động kể cả khi trang đang unload (fetch thường có thể bị huỷ giữa chừng lúc unload, sendBeacon thì không).

### Cải thiện UI khung "Câu trả lời" trong Speaking
Textarea giờ tự giãn chiều cao theo nội dung (không cần scroll để xem hết câu trả lời) — dùng `ref` + `onInput` set `style.height = scrollHeight`. Khung câu trả lời cũng được bọc riêng trong 1 khối có nền xám nhạt + border rõ ràng (`bg-slate-50/70 border border-slate-200 rounded-xl`) để tách biệt trực quan với câu hỏi và với câu hỏi/trả lời kế tiếp; thêm `shadow-sm` cho card câu hỏi để phân định rõ hơn giữa các câu hỏi.

### Dọn dữ liệu rác trong Calendar/dailyTasks (chỉ sửa data, không đổi code)
Người dùng báo vẫn thấy "dữ liệu rác" trong Lịch. Kiểm tra `dailyTasks` trong Postgres thấy 4 ngày (`2026-07-10`, `2026-09-02`, `2026-09-04`, `2026-09-07`) có task list bị "đóng băng" (baked) từ trước khi refactor sang dynamic rules: vẫn còn task của các rule đã bị xoá từ lâu ("Học clip thầy Tùng", "Dịch Anh-Việt & Việt-Anh"), và cả 1 task lạ tên "MÚA" với timestamp tạo giống hệt nhau trên cả 3 ngày (rõ ràng là data test/rác, không phải người dùng tự gõ). Cả 4 ngày này đều `completed:false`, `note:""` — không có customization thật nào bị mất. Đã xoá 4 override này khỏi `dailyTasks` (giữ nguyên `2026-07-08` vì có dữ liệu thật: task đã hoàn thành + note + task tự thêm). Sau khi xoá, các ngày này tự tính lại đúng theo `scheduleRules` hiện tại (đã verify qua preview: hiển thị khớp với các ngày Mon/Wed/Fri hoặc Tue/Thu/Sat lân cận, không còn task rác).

### Sửa tiếp bug search Speaking: chủ đề đang chọn không khớp query vẫn hiển thị
Sau khi sửa `filterSpeakingTopicByQuery` (session trước), vẫn còn 1 kẽ hở: nếu chủ đề ĐANG ĐƯỢC CHỌN (selectedTopicId) không khớp cả tên lẫn câu hỏi với search query mới, `selectedTopic` vẫn tra theo ID cũ và hiển thị chủ đề đó với "Chưa có câu hỏi nào" (gây hiểu lầm là lỗi). Đã thêm `useEffect` trong `SpeakingView`: khi query thay đổi và chủ đề đang chọn không còn nằm trong `activeTopicsList` (danh sách đã lọc), tự động chuyển sang chủ đề đầu tiên khớp kết quả.

### Cải thiện UI ô "Câu trả lời" trong Speaking
Layout câu hỏi/câu trả lời cũ dùng grid 12 cột (câu hỏi 7 cột, câu trả lời 5 cột) với textarea chỉ 2 dòng, chữ `text-xs` — khó đọc lại câu trả lời khi ôn tập. Đã đổi sang layout xếp dọc: câu hỏi trên cùng, câu trả lời full-width bên dưới, textarea 4 dòng (`min-h-[7rem]`, `resize-y`, `text-sm leading-relaxed`) để dễ đọc và có thể kéo giãn thêm nếu cần.

### Seed nội dung Speaking Part 1/2/3
Đã nạp 41 chủ đề Part 1 (mỗi câu hỏi riêng), 62 thẻ cue-card Part 2 (4-5 gạch đầu dòng gộp thành 1 câu hỏi, nối bằng " • "), 62 "Topic N" Part 3 (mỗi câu hỏi riêng) — tổng 596 câu hỏi — qua script `scripts/seed-speaking-content.mjs`, giữ nguyên topic "chủ đề 1" người dùng đã tự tạo trước đó.

### Sidebar thu gọn/mở rộng + sửa bug search Speaking
Sidebar trái giờ có nút thu gọn còn icon-only (desktop only, nút chevron cạnh logo). Sửa bug: tìm kiếm theo tên chủ đề (vd "chủ đề") trước đó lọc luôn cả câu hỏi bên trong theo text câu hỏi, làm mất câu hỏi thật sự thuộc chủ đề khớp tên — giờ nếu query khớp tên chủ đề thì hiện toàn bộ câu hỏi, chỉ lọc câu hỏi khi query không khớp tên chủ đề (hàm `filterSpeakingTopicByQuery`).

### Menu Speaking (Part 1/2/3, chủ đề/câu hỏi, tick hoàn thành, tự lưu câu trả lời)
Thêm hẳn view "Speaking" mới trong `src/App.jsx` (component `SpeakingView`), lưu trong `data.speakingTopics.{part1,part2,part3}`.

### Chuyển từ Google Sheets sang Postgres (Neon)
- `api/data.js`: serverless function GET/POST cho bảng `app_data`.
- Migration một lần từ Google Sheets cũ: `scripts/migrate-from-sheets.mjs` (đã chạy, đã verify khớp dữ liệu).
- Google Apps Script endpoint cũ vẫn còn tồn tại nhưng app không còn đọc/ghi vào đó nữa.

## Việc cần làm tiếp (nếu người dùng đồng ý)

1. Cân nhắc xoá hẳn Google Apps Script project cũ (không còn dùng).
2. Cân nhắc cập nhật `README.md` (dòng 18-20 nhắc tính năng "pin tuần" cũ, không còn khớp UI "StudyFlow" hiện tại).
3. Nếu muốn tách biệt dữ liệu dev/production an toàn hơn, tạo riêng 1 Neon branch cho Development/Preview qua Neon dashboard rồi gán `DATABASE_URL` riêng cho từng environment trong Vercel.
