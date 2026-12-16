// Firebase Console > Project settings > Your apps에서 웹 앱 설정을 복사하세요.
// 웹 설정값은 브라우저에 노출되므로 접근 제어는 Authentication과 Database Rules로 구성해야 합니다.
export const firebaseConfig = {
  apiKey: "AIzaSyBkjx-dfj4uX4g3_FtFyQsxcOU2WEMGc2U",
  authDomain: "travel-88707.firebaseapp.com",
  databaseURL: "https://travel-88707-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "travel-88707",
  storageBucket: "travel-88707.firebasestorage.app",
  messagingSenderId: "954451879942",
  appId: "1:954451879942:web:8622cb5fdc1829f150bb87",
};

export const firebaseConfigured = Object.values(firebaseConfig).every(
  (value) => typeof value === "string" && value.length > 0 && !value.startsWith("YOUR_")
);
