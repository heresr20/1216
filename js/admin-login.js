import { firebaseConfig, firebaseConfigured } from "./firebase-config.js";

const version = "13.5.1";
const form = document.querySelector("#admin-login-form");
const message = document.querySelector("#form-message");
const showMessage = (text, kind = "error") => {
  message.textContent = text;
  message.dataset.kind = kind;
};

document.querySelector(".password-toggle")?.addEventListener("click", (event) => {
  const button = event.currentTarget;
  const password = document.querySelector("#password");
  const visible = password.type === "password";
  password.type = visible ? "text" : "password";
  button.textContent = visible ? "숨기기" : "보기";
  button.setAttribute("aria-label", visible ? "비밀번호 숨기기" : "비밀번호 표시");
  button.setAttribute("aria-pressed", String(visible));
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  if (!email || !password) {
    showMessage("이메일과 비밀번호를 입력해 주세요.");
    return;
  }
  if (!firebaseConfigured) {
    showMessage("Firebase 웹 앱 설정이 완료되지 않았습니다.");
    return;
  }
  const button = form.querySelector(".submit-button");
  button.disabled = true;
  showMessage("Firebase 계정과 관리자 권한을 확인하고 있습니다…", "info");
  let auth;
  let authModule;
  try {
    const [appModule, loadedAuth] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-auth.js`),
    ]);
    authModule = loadedAuth;
    const app = appModule.initializeApp(firebaseConfig);
    auth = authModule.getAuth(app);
    const credential = await authModule.signInWithEmailAndPassword(auth, email, password);
    const token = await authModule.getIdTokenResult(credential.user, true);
    if (token.claims.admin !== true) {
      await authModule.signOut(auth);
      showMessage("이 계정은 관리자로 승인되지 않았습니다. 관리자 권한이 있는 계정으로 로그인해 주세요.");
      button.disabled = false;
      return;
    }
    window.location.assign("admin-dashboard.html");
  } catch (error) {
    if (auth && authModule?.signOut) await authModule.signOut(auth).catch(() => {});
    const messages = {
      "auth/invalid-email": "이메일 주소 형식을 확인해 주세요.",
      "auth/invalid-credential": "로그인 정보를 확인해 주세요.",
      "auth/user-not-found": "로그인 정보를 확인해 주세요.",
      "auth/wrong-password": "로그인 정보를 확인해 주세요.",
      "auth/too-many-requests": "요청이 잠시 제한되었습니다. 잠시 후 다시 시도해 주세요.",
      "auth/operation-not-allowed": "Firebase Console에서 이메일/비밀번호 로그인을 활성화해 주세요.",
    };
    showMessage(messages[error.code] || "로그인에 실패했습니다. Firebase 설정과 연결 상태를 확인해 주세요.");
    button.disabled = false;
  }
});
