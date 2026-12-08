# NZILA frontend

React Native + Expo + NativeWind v4 starter. Copy files into your existing Expo project.

Install:

```sh
npm install nativewind@4 tailwindcss@^3.4.17 @react-navigation/native @react-navigation/native-stack
npx expo install react-native-safe-area-context react-native-screens react-native-reanimated react-native-svg
npx expo start -c
```

Note: Babel and Reanimated configuration varies by Expo SDK version. If using Expo SDK 54+ with Reanimated 4, follow its current Expo Babel setup rather than adding the legacy Reanimated Babel plugin.

The app reads and creates notes through `nzila-backend`. From the project root, copy `.env.example` to `.env` and set your backend API key:

```env
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:5000
EXPO_PUBLIC_API_KEY=your_backend_api_key
```

Use `http://10.0.2.2:5000` for the Android emulator. For a physical phone, use your computer's LAN IP (for example, `http://192.168.1.20:5000`) and allow port 5000 through the Windows firewall. Restart Expo after changing `.env`.

The backend's shared API key is only for local development. `EXPO_PUBLIC_*` values are embedded in the app and are not secret; do not distribute this configuration or expose the backend publicly. Use HTTPS and real per-user authentication before deployment. Android may block local HTTP traffic in a native build; use an HTTPS development tunnel or allow cleartext traffic only in a development build.
