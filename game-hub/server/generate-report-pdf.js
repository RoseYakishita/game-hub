const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const outputPath = path.resolve(__dirname, '..', 'Report_GameHub.pdf');
const doc = new PDFDocument({ size: 'A4', margin: 50 });

const regularFont = 'C:/Windows/Fonts/arial.ttf';
const boldFont = 'C:/Windows/Fonts/arialbd.ttf';

if (fs.existsSync(regularFont)) doc.registerFont('Regular', regularFont);
if (fs.existsSync(boldFont)) doc.registerFont('Bold', boldFont);

const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

doc.font('Bold').fontSize(18).text('BÁO CÁO GIỮA KỲ - GAME HUB', { align: 'center' });
doc.moveDown(0.5);
doc.font('Regular').fontSize(11).text('Dự án: Website tổng hợp mini game có tài khoản người dùng, lưu điểm và bảng xếp hạng', { align: 'center' });
doc.moveDown(1);

doc.font('Regular').fontSize(11);
doc.text('Thời điểm báo cáo: 01/04/2026');
doc.text('Nhóm môn học: Giữa kỳ');
doc.moveDown();

function section(title) {
  doc.moveDown(0.6);
  doc.font('Bold').fontSize(13).text(title);
  doc.moveDown(0.3);
  doc.font('Regular').fontSize(11);
}

function bullet(text) {
  doc.text(`• ${text}`, { indent: 10, paragraphGap: 3 });
}

section('1) MÔ TẢ SẢN PHẨM');
bullet('Game Hub là ứng dụng web cho phép người dùng đăng ký/đăng nhập, chơi nhiều mini game trên cùng một nền tảng.');
bullet('Hệ thống ghi nhận điểm số, hiển thị bảng xếp hạng theo từng game, lưu lịch sử chơi và quản lý danh sách game yêu thích.');
bullet('Danh sách game hiện có: 2048, Snake, Pacman, Sudoku, Minesweeper.');
bullet('Mục tiêu: xây dựng sản phẩm giải trí trực quan, dễ mở rộng thêm game mới và có backend quản lý dữ liệu người dùng.');

section('2) CÔNG NGHỆ SỬ DỤNG');
bullet('Frontend: React + Vite, React Router, Zustand (lưu trạng thái đăng nhập), Axios (gọi API), Tailwind CSS (giao diện), Framer Motion (animation).');
bullet('Backend: NestJS (Node.js), JWT Authentication, Mongoose.');
bullet('Cơ sở dữ liệu: MongoDB.');
bullet('Triển khai: Docker Compose gồm 3 service chính (client, server, mongodb).');

section('3) CÁCH THỰC HIỆN');
bullet('Bước 1 - Phân tích yêu cầu: xác định các chức năng chính gồm tài khoản, chơi game, lưu điểm, leaderboard, lịch sử, game yêu thích.');
bullet('Bước 2 - Thiết kế backend theo module: auth, users, games.');
bullet('Bước 3 - Thiết kế schema dữ liệu: User (username, email, passwordHash, favoriteGames), GameScore (userId, gameName, score, timestamps).');
bullet('Bước 4 - Xây dựng API: /auth/login, /auth/register, /users/me, /users/favorites, /games/score, /games/leaderboard/:gameName, /games/history.');
bullet('Bước 5 - Xây dựng frontend: trang Home, Login, Register, Profile, router tới từng game, tích hợp gọi API và tự động gắn JWT vào header.');
bullet('Bước 6 - Tích hợp logic game: mỗi game có component riêng, cập nhật điểm theo tiến trình chơi, lưu điểm khi kết thúc ván.');
bullet('Bước 7 - Hoàn thiện UI/UX: dark mode, hiệu ứng chuyển động, card game, modal game yêu thích, leaderboard theo game.');
bullet('Bước 8 - Đóng gói triển khai bằng Docker Compose để chạy đồng thời client/server/database.');

section('4) KẾT QUẢ ĐẠT ĐƯỢC');
bullet('Đã hoàn thành luồng đăng ký/đăng nhập bằng JWT và lưu trạng thái người dùng ở frontend.');
bullet('Đã hoàn thành 5 mini game hoạt động trên web: 2048, Snake, Pacman, Sudoku, Minesweeper.');
bullet('Đã hoàn thành cơ chế lưu điểm vào MongoDB và hiển thị bảng xếp hạng Top 10 theo từng game.');
bullet('Đã hoàn thành trang Profile hiển thị thông tin cá nhân, thống kê số lần chơi và điểm cao nhất từng game.');
bullet('Đã hoàn thành chức năng thêm/xóa game yêu thích và đồng bộ với backend.');
bullet('Kiểm tra build thành công:');
bullet('  - Frontend (client): npm run build thành công với Vite.');
bullet('  - Backend (server): npm run build thành công với NestJS.');

section('5) ĐÁNH GIÁ VÀ HƯỚNG PHÁT TRIỂN');
bullet('Ưu điểm: kiến trúc rõ ràng (frontend/backend tách riêng), dễ mở rộng thêm game hoặc tính năng xã hội.');
bullet('Hạn chế hiện tại: README chưa cập nhật theo đúng dự án, một số cấu hình/biến môi trường còn hard-code để demo.');
bullet('Hướng phát triển: thêm realtime multiplayer, chat trong game, phân quyền admin, thống kê nâng cao, CI/CD tự động deploy.');

section('6) KẾT LUẬN');
bullet('Dự án Game Hub đã đáp ứng yêu cầu cốt lõi của một nền tảng mini game có tài khoản người dùng và quản lý kết quả chơi.');
bullet('Sản phẩm đã chạy được full-stack, build thành công cả client và server, sẵn sàng cho giai đoạn tối ưu và mở rộng.');

doc.end();

stream.on('finish', () => {
  console.log(`PDF generated at: ${outputPath}`);
});
