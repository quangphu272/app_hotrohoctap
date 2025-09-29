# Hệ thống hỗ trợ học tập trẻ em

## Tổng quan

Hệ thống hỗ trợ học tập trẻ em là một ứng dụng di động được thiết kế đặc biệt cho trẻ em mầm non, phụ huynh và quản trị viên. Hệ thống cung cấp các tính năng học tập tương tác, trò chơi giáo dục và theo dõi tiến độ học tập.

## Tính năng chính

### 🎓 Học sinh (Trẻ em)
- **Học tập tương tác**: Chữ cái, số đếm, màu sắc, nhận diện hành động
- **Trò chơi giáo dục**: Ghép hình, tô màu, nối hình-chữ/số
- **Theo dõi tiến độ**: Lưu kết quả học tập và trò chơi
- **Thông báo**: Nhận nhắc nhở học tập từ phụ huynh

### 👨‍👩‍👧‍👦 Phụ huynh
- **Quản lý tài khoản**: Đăng ký, đăng nhập, quên mật khẩu
- **Quản lý hồ sơ**: Thông tin cá nhân và trẻ em
- **Theo dõi tiến độ**: Thống kê học tập theo ngày/tuần/tháng
- **Báo cáo AI**: Xuất báo cáo với gợi ý nhận xét
- **Lịch học**: Cài đặt thời gian học tập
- **Thông báo**: Nhận báo cáo tổng hợp

### 🔧 Admin
- **Quản lý hệ thống**: Người dùng, nội dung, dữ liệu
- **Quản lý người dùng**: Thêm/sửa/xóa tài khoản
- **Quản lý nội dung**: Bài học, trò chơi, hình ảnh
- **Thống kê**: Báo cáo tổng quan hệ thống
- **Phân quyền**: Quản lý vai trò người dùng
- **Thông báo**: Gửi thông báo toàn hệ thống

## Công nghệ sử dụng

### Backend
- **Node.js** với Express.js
- **MongoDB** với Mongoose
- **JWT** cho xác thực
- **Joi** cho validation
- **Swagger** cho API documentation

### Frontend (Mobile)
- **React Native** với Expo
- **TypeScript** cho type safety
- **Expo Router** cho navigation
- **AsyncStorage** cho lưu trữ local
- **Expo Linear Gradient** cho UI đẹp

## Cài đặt và chạy

### Backend API

```bash
cd backendAPI
npm install
npm run dev
```

### Mobile App

```bash
cd hotrohoctap_mobile
npm install
npm start
```

## Cấu trúc dự án

```
├── backendAPI/
│   ├── src/
│   │   ├── controllers/     # Logic xử lý API
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── middleware/      # Authentication & validation
│   │   └── docs/          # API documentation
│   └── package.json
├── hotrohoctap_mobile/
│   ├── app/               # App screens
│   ├── components/       # Reusable components
│   ├── context/          # React context
│   ├── lib/             # API client
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /auth/register` - Đăng ký tài khoản
- `POST /auth/login` - Đăng nhập
- `POST /auth/logout` - Đăng xuất
- `POST /auth/forgot-password` - Quên mật khẩu
- `GET /auth/profile` - Lấy thông tin profile

### Children Management
- `GET /children` - Danh sách trẻ em
- `POST /children` - Thêm trẻ em
- `PUT /children/:id` - Cập nhật thông tin trẻ
- `DELETE /children/:id` - Xóa trẻ em
- `GET /children/:id/stats` - Thống kê tiến độ

### Lessons & Games
- `GET /lessons` - Danh sách bài học
- `GET /lessons/:id` - Chi tiết bài học
- `GET /games` - Danh sách trò chơi
- `GET /games/:id` - Chi tiết trò chơi

### Progress Tracking
- `GET /progress/child/:childId` - Tiến độ học tập
- `PUT /progress/child/:childId` - Cập nhật tiến độ
- `GET /progress/child/:childId/stats` - Thống kê tiến độ

### Reports
- `POST /reports/generate` - Tạo báo cáo
- `GET /reports` - Danh sách báo cáo
- `GET /reports/:id` - Chi tiết báo cáo

### Notifications
- `GET /notifications` - Danh sách thông báo
- `PUT /notifications/:id/read` - Đánh dấu đã đọc
- `PUT /notifications/read-all` - Đánh dấu tất cả đã đọc

## Giao diện người dùng

### Dashboard Học sinh
- Giao diện trẻ em với màu sắc tươi sáng
- Các chủ đề học tập: chữ cái, số, màu sắc, hành động
- Trò chơi tương tác với hình ảnh sinh động
- Thành tích và tiến độ học tập

### Dashboard Phụ huynh
- Quản lý hồ sơ trẻ em
- Theo dõi tiến độ học tập chi tiết
- Báo cáo AI với gợi ý học tập
- Cài đặt lịch học và thông báo

### Dashboard Admin
- Quản lý toàn bộ hệ thống
- Thống kê và báo cáo tổng quan
- Quản lý nội dung học tập
- Gửi thông báo hệ thống

## Tính năng nổi bật

### 🎨 Giao diện thân thiện
- Thiết kế đặc biệt cho trẻ em
- Màu sắc tươi sáng và sinh động
- Icons và hình ảnh dễ hiểu
- Âm thanh và hiệu ứng tương tác

### 📊 Theo dõi tiến độ
- Lưu trữ chi tiết kết quả học tập
- Thống kê theo thời gian
- Báo cáo AI thông minh
- Gợi ý kế hoạch học tập

### 🔔 Hệ thống thông báo
- Nhắc nhở học tập
- Báo cáo tiến độ
- Thông báo thành tích
- Cập nhật hệ thống

### 🎮 Trò chơi giáo dục
- Ghép hình chữ cái
- Tô màu số đếm
- Nối hình - chữ/số
- Trò chơi trí nhớ
- Câu hỏi tương tác

## Bảo mật

- Xác thực JWT cho tất cả API
- Mã hóa mật khẩu với bcrypt
- Phân quyền theo vai trò người dùng
- Validation dữ liệu đầu vào
- CORS và security headers

## Phát triển

### Thêm tính năng mới
1. Tạo model trong `backendAPI/src/models/`
2. Tạo controller trong `backendAPI/src/controllers/`
3. Tạo routes trong `backendAPI/src/routes/modules/`
4. Cập nhật API client trong `hotrohoctap_mobile/lib/api.ts`
5. Tạo UI components trong `hotrohoctap_mobile/app/`

### Testing
```bash
# Backend
cd backendAPI
npm test

# Mobile
cd hotrohoctap_mobile
npm test
```

## Đóng góp

1. Fork dự án
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.

## Liên hệ

- Email: support@hotrohoctap.com
- Website: https://hotrohoctap.com
- GitHub: https://github.com/hotrohoctap

---

**Lưu ý**: Đây là phiên bản demo. Một số tính năng có thể cần được triển khai đầy đủ trong môi trường production.
