# Running EcoTour

EcoTour has three local processes:

- Spring Boot API from the repository root on `http://localhost:8080`
- Next.js web app from `web/` on `http://localhost:3000`
- Expo development build from `mobile/` with Metro on `http://localhost:8081`

## Prerequisites

- Docker Desktop
- Java 21
- Node.js 20.9+ for `web/`
- Node.js 22.13+ for `mobile/`
- Android Studio/SDK for Android device builds
- USB debugging enabled on the Android phone

Run install commands once, or whenever dependencies change:

```powershell
cd web
npm.cmd ci

cd ..\mobile
npm.cmd ci
```

## Backend API

From the repository root:

```powershell
docker compose up -d postgres
.\gradlew.bat bootRun
```

Verify the API:

```powershell
Invoke-RestMethod http://localhost:8080/actuator/health
```

Expected result: `status` is `UP`.

After backend code changes, stop the existing `bootRun` process and start it
again. Compiling or running tests does not reload the running API. Health `UP`
only confirms the process is alive; confirm that `/v3/api-docs` lists
`/api/v1/host/workspace` before testing the Host web pages. An older backend
without this route can return `403` through its error handler even when `/me`
correctly reports `HOST`.

## Web App

In a second terminal:

```powershell
cd web
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

Integrated auth, registration, and QR features expect the backend to be running at `http://localhost:8080`.

## Mobile App On A USB Android Device

Check that ADB can see the phone:

```powershell
adb devices
```

The device should be listed as `device`, not `unauthorized`.

Forward the phone's localhost port 8080 to the computer's backend port 8080:

```powershell
adb reverse tcp:8080 tcp:8080
```

Set `mobile/.env.local` for the USB-forwarded backend:

```text
EXPO_PUBLIC_API_URL=http://127.0.0.1:8080
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=<web-client-id>
```

Then run the Android development build:

```powershell
cd mobile
$env:ECOTOUR_ANDROID_CXX_DIR='D:\ecxx'
npm.cmd run android
```

`npm.cmd run android` builds the development client, installs it on the connected phone, starts Metro, and opens the app. Keep this terminal open while using the app.

The `ECOTOUR_ANDROID_CXX_DIR` value is a Windows workaround for native React Native builds from this deep checkout path. Without a short CMake staging directory, Ninja can fail with `Filename longer than 260 characters`.

After the development client is already installed, use:

```powershell
cd mobile
npm.cmd start
```

Open the EcoTour development client on the phone and connect to Metro.

## Mobile Network Alternatives

For a physical phone without `adb reverse`, put the computer and phone on the same Wi-Fi network and set:

```text
EXPO_PUBLIC_API_URL=http://<computer-lan-ip>:8080
```

Allow the backend port through the firewall. Do not use `localhost` for this mode because `localhost` on a phone means the phone itself.

For the Android emulator, use:

```text
EXPO_PUBLIC_API_URL=http://10.0.2.2:8080
```

## Current Verified Run

Verified on Windows with a USB Android device:

- PostgreSQL container `ecotour-postgres`: running
- API health: `UP`
- Web app: ready at `http://localhost:3000`
- Android debug APK: built successfully and installed on the connected device
- Metro: running on `http://localhost:8081`
