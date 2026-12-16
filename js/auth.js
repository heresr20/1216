import { firebaseConfig, firebaseConfigured } from "./firebase-config.js";

const firebaseVersion = "13.5.1";
const message = document.querySelector("#form-message");
const setMessage = (text = "", kind = "error") => {
  if (!message) return;
  message.textContent = text;
  message.dataset.kind = kind;
};

document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const field = button.parentElement.querySelector("input");
    const visible = field.type === "password";
    field.type = visible ? "text" : "password";
    button.textContent = visible ? "숨기기" : "보기";
    button.setAttribute("aria-label", visible ? "비밀번호 숨기기" : "비밀번호 표시");
    button.setAttribute("aria-pressed", String(visible));
  });
});

function firebaseMessage(error) {
  const known = {
    "auth/invalid-email": "이메일 주소 형식을 확인해 주세요.",
    "auth/user-not-found": "이메일 또는 비밀번호를 확인해 주세요.",
    "auth/wrong-password": "이메일 또는 비밀번호를 확인해 주세요.",
    "auth/invalid-credential": "이메일 또는 비밀번호를 확인해 주세요.",
    "auth/email-already-in-use": "이미 가입된 이메일입니다. 로그인해 주세요.",
    "auth/weak-password": "비밀번호를 8자 이상으로 설정해 주세요.",
    "auth/too-many-requests": "요청이 잠시 제한되었습니다. 잠시 후 다시 시도해 주세요.",
    "auth/network-request-failed": "네트워크 연결을 확인한 뒤 다시 시도해 주세요.",
    "auth/operation-not-allowed": "Firebase Console에서 이메일/비밀번호 로그인을 활성화해 주세요.",
  };
  return known[error?.code] || "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

async function loadFirebase() {
  if (!firebaseConfigured) {
    throw new Error("Firebase 설정이 아직 완료되지 않았습니다. js/firebase-config.js에 웹 앱 설정을 입력해 주세요.");
  }
  const [appModule, authModule, databaseModule] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${firebaseVersion}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${firebaseVersion}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${firebaseVersion}/firebase-database.js`),
  ]);
  const app = appModule.initializeApp(firebaseConfig);
  return {
    auth: authModule.getAuth(app),
    database: databaseModule.getDatabase(app),
    authModule,
    databaseModule,
  };
}

function formValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

document.querySelector("#login-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = formValues(form);
  if (!validateEmail(values.email)) return setMessage("올바른 이메일 주소를 입력해 주세요.");
  if (!values.password) return setMessage("비밀번호를 입력해 주세요.");
  const submit = form.querySelector(".submit-button");
  submit.disabled = true;
  setMessage("로그인 중입니다…", "info");
  try {
    const { auth, authModule } = await loadFirebase();
    await authModule.signInWithEmailAndPassword(auth, values.email.trim(), values.password);
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.assign(next === "admin-dashboard.html" ? "admin-dashboard.html" : "../index.html");
  } catch (error) {
    setMessage(error.message.startsWith("Firebase 설정") ? error.message : firebaseMessage(error));
    submit.disabled = false;
  }
});

document.querySelector("#signup-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = formValues(form);
  const displayName = values.displayName?.trim();
  if (!displayName) return setMessage("이름을 입력해 주세요.");
  if (!validateEmail(values.email)) return setMessage("올바른 이메일 주소를 입력해 주세요.");
  if ((values.password || "").length < 8) return setMessage("비밀번호를 8자 이상 입력해 주세요.");
  if (!form.querySelector('[name="terms"]').checked) return setMessage("이용약관과 개인정보 처리방침에 동의해 주세요.");
  const submit = form.querySelector(".submit-button");
  submit.disabled = true;
  setMessage("계정을 만들고 있습니다…", "info");
  try {
    const { auth, database, authModule, databaseModule } = await loadFirebase();
    const credential = await authModule.createUserWithEmailAndPassword(auth, values.email.trim(), values.password);
    try {
      await authModule.updateProfile(credential.user, { displayName });
      await databaseModule.set(databaseModule.ref(database, `users/${credential.user.uid}`), {
        displayName,
        email: credential.user.email,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        status: "active",
        termsAcceptedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch {
      setMessage("계정은 생성됐지만 프로필 저장에 실패했습니다. Firebase Database 규칙을 확인한 뒤 로그인해 주세요.");
      submit.disabled = false;
      return;
    }
    window.location.assign("../index.html");
  } catch (error) {
    setMessage(error.message.startsWith("Firebase 설정") ? error.message : firebaseMessage(error));
    submit.disabled = false;
  }
});

document.querySelector("#reset-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const email = formValues(form).email?.trim();
  if (!validateEmail(email || "")) return setMessage("올바른 이메일 주소를 입력해 주세요.");
  const submit = form.querySelector(".submit-button");
  submit.disabled = true;
  setMessage("재설정 링크를 보내고 있습니다…", "info");
  try {
    const { auth, authModule } = await loadFirebase();
    await authModule.sendPasswordResetEmail(auth, email);
    setMessage("계정이 있다면 비밀번호 재설정 이메일을 보냈습니다. 받은 편지함을 확인해 주세요.", "success");
    form.reset();
  } catch (error) {
    setMessage(error.message.startsWith("Firebase 설정") ? error.message : firebaseMessage(error));
  } finally {
    submit.disabled = false;
  }
});
