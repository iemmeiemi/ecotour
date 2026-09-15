# Kết quả kiểm tra mobile — 2026-09-12

## Môi trường

- Windows/PowerShell; JDK 21, Android SDK platform 36, NDK 27.1.
- Node hệ thống 22.12.0 thấp hơn yêu cầu SDK. Đã dùng Node **22.22.0 portable** tại `.tools/node_modules/node/bin/node.exe` cho kiểm tra; không thay Node hệ thống. `.tools/` không commit. Trên máy khác cài Node theo `.nvmrc` rồi dùng npm như README.
- Expo SDK 57.0.22, React 19.2.3, React Native 0.86.3.
- Backend Spring Boot 3.5.16 + PostgreSQL 16.15, schema V16 có sẵn; không chỉnh Java/config/migration backend.

## Đã đạt

| Kiểm tra | Kết quả |
| --- | --- |
| ESLint, không cho warning | Qua |
| TypeScript strict, `tsc --noEmit` | Qua |
| Jest/jest-expo + React Native Testing Library | **50/50 tests**, 7 suites (45 qua `check`, 5 kiểm tra Google native chạy riêng) |
| Expo dependency compatibility (`expo install --check`) | Dependencies are up to date |
| Android Hermes bundle | Qua |
| iOS Hermes bundle | Qua |
| Android Expo Prebuild | Qua; camera permission, SecureStore backup exclusion và dev cleartext được sinh |
| API thật: catalog | Danh sách trả 1 Mission, chi tiết theo UUID khớp |
| API thật: credentials | Đăng ký tài khoản dev, login và `/me` với bearer đều qua |
| API thật: phiên không hợp lệ | `/me` trả 401 |
| API thật: QR không hợp lệ có bearer | `INVALID`, không ghi verification/completion |

Các test session kiểm tra token lưu phải xác minh với backend, expired token, offline restore, logout xóa cache riêng, response đến muộn không hồi sinh phiên, 401 cũ không logout phiên mới và lỗi xóa SecureStore có thể thử lại. Tests scanner kiểm tra quyền chỉ xin sau thao tác người dùng, mã lỗi không gọi API, retry dùng cùng key và không suy diễn hoàn thành từ SUCCESS.

## Native/device

- AVD `Medium_Phone_API_34` có sẵn bị thiếu `kernel-ranchu`; không sửa AVD này.
- AVD `Pixel_5_API_33` (Android 13/API 33, x86_64) đã boot thành công ở chế độ headless.
- Android development APK arm64: build thành công, cài và chạy trên Redmi `23106RN0DA`. Dùng ổ ảo `T:` trỏ tới root dự án và thư mục CMake `T:/build/mobile-cxx` để xử lý giới hạn đường dẫn Windows của Ninja 1.10.2. Các thay đổi native là local trong `android/` (ignored).
- Google Sign-In Android: người dùng đã xác nhận đăng nhập thành công trên Redmi. Kiểm tra UI thấy màn hình tài khoản và nút đăng xuất, không còn lỗi đăng nhập. Backend health `UP`; app xác minh `/me` trước khi công bố phiên authenticated.
- **Chưa kiểm tra iOS simulator hoặc iPhone thật**: môi trường hiện tại là Windows, không có Xcode/Apple signing.
- Camera vật lý chưa được kiểm thử; unit/component tests không thay thế kiểm tra camera trên thiết bị thật.

## Dependency audit và cấu hình còn thiếu

- Audit trước tích hợp Google: **13 moderate**, **0 high**, **0 critical**; lần cài Google Sign-In 16.1.5 báo **14 moderate**. Báo cáo trước đó liên quan `decode-uri-component` và `uuid`; chưa phân tích lại từng advisory sau khi cài. Không chạy `audit fix --force` hoặc đổi major dependency.
- Google Android đã tích hợp với Web Client ID hiện có và Android OAuth client do người dùng đăng ký. Google iOS vẫn chưa bật vì chưa có iOS OAuth client/URL scheme. Thư viện Android dùng API Google Sign-In cũ đã deprecated nhưng đăng nhập thực tế vẫn hoạt động; cần đánh giá Credential Manager trước production.
- Chưa có EAS project ID/Apple signing; không chạy cloud build hoặc phát hành store.
- Refresh/revoke token chưa có contract backend; app không tự phát minh endpoint.

## Artifact và tác động local

- Bundle local: `dist/` (ignored). Log native build và audit: `artifacts/` (ignored).
- `scripts/smoke-api.mjs` có thể chạy lại với `SMOKE_API_URL`, `SMOKE_EMAIL`, `SMOKE_PASSWORD`; không in token/password. `--create-test-user` chỉ được phép với localhost/127.0.0.1, tạo một traveler dev và giữ trong DB. Hai lần smoke đã tạo hai tài khoản traveler kiểm thử; không xóa dữ liệu hoặc đổi quyền user có sẵn.
- `.env.local` local dùng `http://127.0.0.1:8080` qua `adb reverse` cho Redmi và chứa Web Client ID công khai dùng chung với website. Reverse cả cổng 8080 và 8081; Metro chạy với `NODE_OPTIONS=--dns-result-order=ipv4first` để lắng nghe IPv4 khi dùng `--localhost`.
- Chỉ thêm thư mục `mobile/`. Web và các thay đổi chưa commit có sẵn ở root/backend được giữ nguyên.

## Cách dùng Node portable trên máy hiện tại

Từ `mobile/`, nếu chưa nâng Node hệ thống:

```powershell
.\.tools\node_modules\node\bin\node.exe node_modules/expo/bin/cli start --dev-client
.\.tools\node_modules\node\bin\node.exe node_modules/jest/bin/jest.js --runInBand
.\.tools\node_modules\node\bin\node.exe node_modules/typescript/bin/tsc --noEmit
```

Node portable chỉ là tiện ích kiểm thử local, không được bundle vào app. Với `expo run:android`/Gradle, thêm thư mục Node portable vào PATH của terminal hoặc dùng Node đã cài theo `.nvmrc`.
