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
| Jest/jest-expo + React Native Testing Library | **37/37 tests**, 6 suites |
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
- Android development APK: đang kiểm tra, kết quả cuối sẽ được bổ sung trước bàn giao.
- **Chưa kiểm tra iOS simulator hoặc iPhone thật**: môi trường hiện tại là Windows, không có Xcode/Apple signing.
- Camera vật lý chưa được kiểm thử; unit/component tests không thay thế kiểm tra camera trên thiết bị thật.

## Dependency audit và cấu hình còn thiếu

- npm audit: **13 moderate**, **0 high**, **0 critical**. Nguyên nhân gốc được báo ở `decode-uri-component` (chuỗi Expo Router/query-string) và `uuid` (chuỗi Expo/xcode). Không áp dụng `audit fix --force` vì npm đề xuất đổi major Expo/Router về các dòng cũ không tương thích SDK 57. Cần theo dõi bản vá upstream trước release.
- Google mobile chưa được kích hoạt: thiếu xác nhận Android/iOS OAuth client, app identifier và signing fingerprint. Backend có contract, nhưng chưa có đăng nhập Google native thành công để xác nhận.
- Chưa có EAS project ID/Apple signing; không chạy cloud build hoặc phát hành store.
- Refresh/revoke token chưa có contract backend; app không tự phát minh endpoint.

## Artifact và tác động local

- Bundle local: `dist/` (ignored). Log native build và audit: `artifacts/` (ignored).
- `scripts/smoke-api.mjs` có thể chạy lại với `SMOKE_API_URL`, `SMOKE_EMAIL`, `SMOKE_PASSWORD`; không in token/password. `--create-test-user` chỉ được phép với localhost/127.0.0.1, tạo một traveler dev và giữ trong DB. Hai lần smoke đã tạo hai tài khoản traveler kiểm thử; không xóa dữ liệu hoặc đổi quyền user có sẵn.
- `.env.local` local dùng Android emulator origin `http://10.0.2.2:8080`; `.env.example` không chứa secret và được Git theo dõi.
- Chỉ thêm thư mục `mobile/`. Web và các thay đổi chưa commit có sẵn ở root/backend được giữ nguyên.

## Cách dùng Node portable trên máy hiện tại

Từ `mobile/`, nếu chưa nâng Node hệ thống:

```powershell
.\.tools\node_modules\node\bin\node.exe node_modules/expo/bin/cli start --dev-client
.\.tools\node_modules\node\bin\node.exe node_modules/jest/bin/jest.js --runInBand
.\.tools\node_modules\node\bin\node.exe node_modules/typescript/bin/tsc --noEmit
```

Node portable chỉ là tiện ích kiểm thử local, không được bundle vào app. Với `expo run:android`/Gradle, thêm thư mục Node portable vào PATH của terminal hoặc dùng Node đã cài theo `.nvmrc`.
