# ECOTOUR ALPHA — mobile Android / iOS

Current screen/API status and Google Maps setup: [2026-09-15 screen batch](SCREEN-BATCH-2026-09-15.md).
Checkout, confirmation, sample Host credential and supplied Google Maps embed:
[2026-09-16 screen batch](SCREEN-BATCH-2026-09-16.md).
The older baseline inventory below is historical where it conflicts with that report.

Ứng dụng React Native độc lập trong `mobile/`; không phụ thuộc runtime/component Next.js. Expo SDK 57, React 19.2.3, React Native 0.86.3 và TypeScript strict. Dùng development build, không dùng Expo Go làm môi trường bàn giao.

## Cài đặt và chạy

Yêu cầu Node **22.13+** (đã chọn 22.22.0 trong `.nvmrc`), npm, JDK 21 và Android Studio/SDK cho Android. iOS local cần macOS + Xcode theo SDK 57. `package-lock.json` khóa dependency; không chạy nâng cấp hàng loạt lên `latest`.

```powershell
cd mobile
npm.cmd ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
# Sửa EXPO_PUBLIC_API_URL trong .env.local theo thiết bị.
npm.cmd run android
```

`android` tạo native project bằng Expo Prebuild, build development client, cài app và chạy Metro. Các thư mục native được sinh lại từ app config, không commit. Cần `ANDROID_HOME` trỏ SDK, platform/build-tools 36 và emulator đang chạy hoặc điện thoại bật USB debugging. Trên macOS dùng `npm run ios` (cần Xcode/CocoaPods). Sau khi development client đã cài:

```powershell
npm.cmd start
```

Mở development client và kết nối Metro. Nếu thay native dependency/plugin/permission, chạy lại development build; reload JS không đủ. PowerShell có thể chặn `npm.ps1`, vì vậy ví dụ Windows dùng `npm.cmd`. macOS/Linux dùng `npm`.

### Development build qua EAS

`eas.json` có profile `development` và `development-simulator` cho iOS simulator. Đăng nhập tài khoản Expo, liên kết project EAS và cấu hình signing bằng tài khoản của nhóm trước khi chạy:

```sh
npx eas-cli build --profile development --platform android
npx eas-cli build --profile development-simulator --platform ios
```

Build cho iPhone thật dùng profile `development`, cần Apple signing và đăng ký thiết bị. Repository chưa có EAS project ID/signing. Chưa chạy remote build, chưa phát hành store. `com.ecotour.alpha.dev` là identifier phát triển, cần xác nhận quyền sở hữu trước cấu hình Google/signing chính thức.

## Backend và địa chỉ mạng

Backend giữ nguyên trong `src/`, Java 21, Spring Boot; PostgreSQL theo Docker Compose. Từ root, dùng hai terminal:

```powershell
docker compose up -d postgres
.\gradlew.bat bootRun
```

API mặc định cổng 8080; kiểm tra `http://localhost:8080/actuator/health` và OpenAPI tại `/v3/api-docs`.

| Môi trường | `EXPO_PUBLIC_API_URL` |
| --- | --- |
| Android emulator tiêu chuẩn | `http://10.0.2.2:8080` |
| iOS simulator trên máy Mac chạy backend | `http://localhost:8080` |
| Điện thoại Android/iPhone thật | `http://<IP-LAN-máy-chạy-backend>:8080` |
| Android qua USB với `adb reverse tcp:8080 tcp:8080` | `http://127.0.0.1:8080` |
| Backend từ xa | Origin HTTPS của API |

Điện thoại và máy backend cần cùng mạng, server phải nghe interface phù hợp, firewall phải cho phép cổng 8080. `localhost` trên điện thoại là chính điện thoại. Địa chỉ Metro và địa chỉ API là hai cấu hình khác nhau; Metro tunnel không tunnel backend. React Native native không bị browser CORS, nhưng vẫn chịu firewall, TLS và permission local network của hệ điều hành.

Chỉ đặt **origin**, không thêm `/api/v1`; client thêm path theo contract. Thay biến môi trường rồi khởi động lại Metro; build release cần đóng gói lại. Mọi `EXPO_PUBLIC_*` đều công khai trong app: không đặt JWT signing key, mật khẩu DB, password người dùng hay OAuth client secret. Bản development cho phép HTTP nội bộ; `APP_VARIANT=production` tắt ngoại lệ native và bundle release bắt buộc API HTTPS. Không chia sẻ development build như bản production.

## Cấu trúc

```text
src/
  app/                 Expo Router: layout và route mỏng duy nhất
  features/catalog/    Danh sách/chi tiết Mission, DTO -> view model
  features/auth/       Form đăng nhập và tài khoản
  features/qr/         Camera, parse mã, hiển thị verification
  components/ui/       Safe area, text, button, input, card, feedback
  providers/           Query lifecycle và session state machine
  services/api/        Fetch, decoder DTO, endpoint adapter, lỗi
  storage/             SecureStore, tuần tự hóa ghi/xóa credential
  config/              Kiểm tra API origin
  theme/               Màu EcoTour, typography, spacing, radius
  utils/               Helper thuần cho kiểm thử async
  fixtures/            Dữ liệu kiểm thử; không import từ màn hình thật
```

TanStack Query là nơi duy nhất giữ dữ liệu server. Context chỉ chứa API client và trạng thái phiên; user không được sao chép sang global store. Query `public/*` không gửi JWT, vì backend cho phép tài khoản authenticated đọc cả catalog chưa xuất bản. Query `private/*` và mutation cache bị xóa khi logout. Cache chỉ nằm trong RAM, không có offline persistence hay hàng đợi giao dịch.

## Màn hình và API đã nối

| Màn hình | Route mobile | Contract backend |
| --- | --- | --- |
| Khám phá Mission công khai | `/` | `GET /api/v1/missions` → array `MissionApi.Response` |
| Chi tiết Mission | `/missions/[id]` | `GET /api/v1/missions/{UUID}` |
| Đăng nhập credentials | `/login` | `POST /api/v1/auth/login` với `{email,password}` |
| Tài khoản | `/account` | `GET /api/v1/me` với bearer JWT |
| Scanner | `/scan` | `POST /api/v1/qr-codes/scans` với bearer + `{token,idempotencyKey}` |
| Không tìm thấy | `+not-found` | Không gọi API |

Đối chiếu trực tiếp `MissionController`, `MissionApi`, `AuthController`, `LoginRequest`, `AuthResponse`, `MeController`, `UserResponse`, `QrCodeController`, `QrApi`, `QrService`, `SecurityConfig`, `ApiExceptionHandler`. Tài liệu trạng thái cũ thiếu `/v1`; implementation theo Java hiện có. Chi tiết Mission dùng UUID, không dùng slug. Chưa tạo checkout/Tour/Buddy/payment/Passport/admin.

## Session, offline và navigation

Ứng dụng có trạng thái `restoring`, `guest`, `authenticated`, `unverified`. Khởi động kiểm tra token bằng `/me`; offline hoặc lỗi server khi khôi phục chỉ cho khám phá công khai, có nút thử lại/đăng xuất phiên đã lưu. Không tự coi SecureStore là chứng minh phiên còn hiệu lực. Credentials login xác minh `/me` trước khi lưu access token; không lưu password.

`401` trên request bearer kết thúc phiên; `401` của form đăng nhập không làm logout phiên khác. Backend hiện chỉ cấp access token, không có refresh/revoke/logout API. App yêu cầu đăng nhập lại khi hết hạn; logout xóa token local, không vô hiệu hóa JWT đã cấp ở backend. Nếu SecureStore không xóa được, app ẩn dữ liệu riêng và hiển thị nút thử xóa lại, không giả báo đã xóa thành công.

Expo Router native stack giữ back Android/iOS; chưa chọn bottom tabs. Protected routes loại phần tài khoản/scanner khỏi lịch sử khi mất phiên. Foreground revalidation không reset navigation nếu phiên vẫn hợp lệ. Form có keyboard avoidance, scrolling, font scaling, accessibility label và vùng bấm tối thiểu 48. Catalog dùng FlatList, pull-to-refresh, loading/empty/error/retry và thời điểm dữ liệu được tải. Cache được ghi rõ khi stale hoặc đang cập nhật; mất mạng không đổi thành dữ liệu demo. Queries đọc chỉ retry giới hạn với network/timeout/server; mọi mutation đều không retry tự động và không bị xếp chờ offline.

### Google login — Android

Android dùng `@react-native-google-signin/google-signin` trong development build. Đặt `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` trong `.env.local` bằng Web Client ID đang dùng trên website, trùng `GOOGLE_CLIENT_ID` của backend. Trong cùng Google Cloud project, tạo Android OAuth client với package `com.ecotour.alpha.dev` và SHA-1 của chứng thư ký APK. Không cần đưa Android Client ID vào JavaScript. Khi đổi chứng thư ký (release/EAS/Play), đăng ký thêm SHA-1 tương ứng.

App mở bộ chọn tài khoản Google, gửi `{idToken}` đến `POST /api/v1/auth/google`, xác minh JWT EcoTour qua `/me`, rồi mới lưu JWT EcoTour vào SecureStore. Không lưu Google ID token hoặc client secret. Hủy bộ chọn không báo đăng nhập thành công; các lần bấm trùng bị chặn; kết quả trả về sau logout không khôi phục phiên. Mỗi lần đăng nhập Google cho phép chọn lại tài khoản, không dùng đăng nhập Google ngầm.

Android không dùng Firebase nên thư viện được autolink; config plugin không-Firebase của thư viện chỉ cấu hình URL scheme cho iOS. iOS vẫn chưa bật Google login vì chưa có iOS OAuth client và URL scheme. Sau khi thêm thư viện native cần build/cài lại APK. Thư viện đang dùng API Google Sign-In Android cũ còn hoạt động nhưng đã deprecated; cần đánh giá chuyển sang Credential Manager trước production.

### Scanner

Camera chỉ xin quyền khi bấm Mở camera; có đường nhập tay và mở Cài đặt nếu đã từ chối vĩnh viễn. Camera unmount khi rời màn hình, background hoặc bắt đầu gửi mã. Khóa đồng bộ ngăn callback scan trùng trong khi xử lý.

Chấp nhận token 32 ký tự hex do `QrService.newPublicToken()` phát hành hoặc payload `/scan?t=...`; chỉ trích token, **không gọi URL trong QR**. Scanner trong luồng mẫu yêu cầu đăng nhập để gửi đúng danh tính, dù backend cho phép scan ẩn danh. Không tạo participation/booking ngầm. Retry thủ công dùng cùng idempotency key; Quét mã khác tạo lượt mới. Backend có thể trả `SUCCESS` mà `verificationRecorded=false` hoặc `completionChanged=false`; UI phản ánh riêng từng trường, không suy diễn hoàn thành từ kết quả quét.

## Kiểm tra

```powershell
npm.cmd run check
npm.cmd run doctor
npm.cmd run bundle
```

`check`: ESLint, TypeScript, Jest/jest-expo + React Native Testing Library. Tests bao phủ API contract/error/timeout/bearer, khôi phục/hết phiên/logout/race, trạng thái catalog, và ý nghĩa QR. Fixture chỉ dùng trong tests. `bundle` xuất bundle Android/iOS; **không tương đương native build hoặc kiểm thử thiết bị**. Kết quả môi trường thực tế được ghi trong `VERIFICATION.md`.

Kiểm thử thủ công với API thật:

1. Khởi động backend, xác nhận danh sách Mission công khai và mở chi tiết.
2. Tạo tài khoản traveler bằng trang `/register` của web hoặc API `/api/v1/auth/register` (`email`, `password` 8–72 ký tự, `displayName`). Seed host trong V14 có password NULL, không phải tài khoản credentials kiểm thử.
3. Đăng nhập mobile, kiểm tra tên/email/role từ `/me`, background/foreground và restart app.
4. Tắt mạng: xem banner/cache; khôi phục phiên khi offline phải chờ xác minh. Bật lại và thử lại.
5. Dùng token không hợp lệ/hết hạn trong môi trường test để kiểm tra 401; không sửa JWT signing key hoặc migration.
6. Đăng xuất; tài khoản/scanner không còn trong back history, không hiện user cũ. Đăng nhập tài khoản khác để kiểm tra tách dữ liệu.
7. Trên thiết bị thật: kiểm tra quyền camera, từ chối/cấp lại, QR invalid/expired/pending, scan liên tiếp, background và nút back; kiểm tra font lớn, màn nhỏ và bàn phím.

## Giới hạn nghiệp vụ

Chưa có trường vị trí/media/giá trong Mission DTO nên không tự thêm giá, bản đồ, rating, thành tích. Spot là địa điểm, Experience là dịch vụ có thể đặt, Mission có thể self-guided. Booking sau này phải dùng occurrence đã tồn tại; giá/sức chứa/quyền/completion thuộc backend. History/Passport/Impact không được đồng nhất. Location ownership, dữ liệu tổng hợp cộng đồng, refresh/revoke session và Google mobile configuration vẫn là quyết định cần xác nhận.

## Tài liệu chính thức đã đối chiếu

- [Expo SDK 57 và phiên bản tương thích](https://docs.expo.dev/versions/v57.0.0/)
- [Expo Router installation](https://docs.expo.dev/router/installation/)
- [TanStack Query React Native](https://tanstack.com/query/latest/docs/framework/react/react-native)
- [Jest với Expo](https://docs.expo.dev/develop/unit-testing/)
- [SecureStore](https://docs.expo.dev/versions/v57.0.0/sdk/securestore/)
- [Camera](https://docs.expo.dev/versions/v57.0.0/sdk/camera/)
- [Google authentication](https://docs.expo.dev/guides/google-authentication/)
