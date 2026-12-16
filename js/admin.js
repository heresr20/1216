import { firebaseConfig, firebaseConfigured } from "./firebase-config.js";

const version = "13.5.1";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const demoBookings = [
  { id: "TR-2026-0148", service: "제주 오름 트레킹", customer: "김서연", email: "seoyeon@example.com", startAt: "2026-12-16T09:30:00+09:00", people: 2, priceMinor: 240000, status: "confirmed" },
  { id: "TR-2026-0145", service: "부산 바다마을 투어", customer: "박민준", email: "minjun@example.com", startAt: "2026-12-16T11:00:00+09:00", people: 3, priceMinor: 390000, status: "pending" },
  { id: "TR-2026-0142", service: "서울 미식 산책", customer: "이하늘", email: "haneul@example.com", startAt: "2026-12-16T14:00:00+09:00", people: 2, priceMinor: 180000, status: "confirmed" },
  { id: "TR-2026-0139", service: "경주 한옥 스테이", customer: "최유진", email: "yujin@example.com", startAt: "2026-12-16T16:30:00+09:00", people: 2, priceMinor: 560000, status: "pending" },
  { id: "TR-2026-0135", service: "제주 자연 한 바퀴", customer: "정도윤", email: "doyun@example.com", startAt: "2026-12-17T08:00:00+09:00", people: 4, priceMinor: 760000, status: "confirmed" },
  { id: "TR-2026-0131", service: "강릉 바다 열차 여행", customer: "윤지수", email: "jisu@example.com", startAt: "2026-12-17T10:00:00+09:00", people: 2, priceMinor: 280000, status: "cancelled" },
];
const demoServices = [
  { id: "jeju-nature", name: "제주 자연 한 바퀴", category: "제주 · 자연", priceMinor: 138000, durationMinutes: 480, active: true, count: 42, cover: "cover-jeju", coverText: "JEJU ISLAND" },
  { id: "seoul-food", name: "서울 미식 산책", category: "서울 · 미식", priceMinor: 99000, durationMinutes: 180, active: true, count: 31, cover: "cover-city", coverText: "SEOUL WALK" },
  { id: "gyeongju-stay", name: "경주 한옥 스테이", category: "경주 · 숙박", priceMinor: 210000, durationMinutes: 1440, active: true, count: 24, cover: "cover-stay", coverText: "GYEONGJU" },
];
const demoResources = [
  { name: "제주 로컬 가이드", type: "여행 제공자", place: "제주시 · 4개 상품 연결", count: "예약 가능", icon: "⌖" },
  { name: "부산 바다마을 협력사", type: "현지 파트너", place: "부산광역시 · 2개 상품 연결", count: "예약 가능", icon: "⌂" },
  { name: "경주 한옥 스테이", type: "숙박 자원", place: "경상북도 경주시 · 12실", count: "잔여 4실", icon: "◇" },
];
let bookings = [...demoBookings];
let services = [...demoServices];
let resources = [...demoResources];
let customers = [];
let liveMode = false;

const won = (minor = 0) => new Intl.NumberFormat("ko-KR", { style: "currency", currency: "KRW", maximumFractionDigits: 0 }).format(Number(minor) || 0);
const safe = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const statusLabel = (status) => ({ confirmed: "확정", pending: "대기", cancelled: "취소", completed: "완료", no_show: "미방문" })[status] || "확인 필요";
const dateText = (date) => new Intl.DateTimeFormat("ko-KR", { month: "12-digit", day: "2-digit", weekday: "short" }).format(date);

function toast(text) {
  const node = $("#admin-toast");
  node.textContent = text;
  node.classList.add("show");
  window.setTimeout(() => node.classList.remove("show"), 2600);
}

function updateMode(connected) {
  const pill = $("#mode-pill");
  const notice = $("#data-notice");
  pill.textContent = connected ? "Firebase 연결" : "미리보기 데이터";
  pill.classList.toggle("connected", connected);
  notice.classList.toggle("connected", connected);
  notice.innerHTML = connected
    ? "<span>✓</span><p><strong>실시간 연결</strong> · 관리자 권한으로 Realtime Database 예약 데이터를 조회하고 있습니다.</p>"
    : "<span>ⓘ</span><p><strong>화면 미리보기</strong> · 아래 수치는 예시 데이터입니다. Firebase 연결 및 관리자 권한 설정 후 실제 데이터가 표시됩니다.</p>";
}

function openView(view) {
  $$(".admin-view").forEach((panel) => panel.classList.toggle("active", panel.dataset.panel === view));
  $$(".admin-nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  const label = $(".admin-nav-item.active")?.textContent.trim() || "대시보드";
  $("#current-section").textContent = label;
  $("#sidebar").classList.remove("open");
  $("#sidebar-toggle").setAttribute("aria-expanded", "false");
  window.history.replaceState(null, "", `#${view}`);
}

function renderBookingTables() {
  const todayRows = bookings.slice(0, 4).map((booking) => {
    const time = new Intl.DateTimeFormat("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(booking.startAt));
    return `<tr><td><b>${safe(booking.service)}</b><small>${safe(booking.id)} · ${Number(booking.people) || 1}명</small></td><td>${safe(booking.customer || booking.customerSnapshot?.displayName || "여행자")}</td><td>${time}</td><td><span class="status ${safe(booking.status)}">${statusLabel(booking.status)}</span></td><td><button class="row-menu" aria-label="예약 옵션">···</button></td></tr>`;
  }).join("");
  $("#today-bookings").innerHTML = todayRows || `<tr><td colspan="5">오늘 등록된 예약이 없습니다.</td></tr>`;
  $("#today-booking-count").textContent = `조회된 예약 ${bookings.length}건`;
  $("#metric-total").textContent = bookings.length;
  $("#metric-confirmed").textContent = bookings.filter((booking) => booking.status === "confirmed").length;
  $("#metric-pending").textContent = bookings.filter((booking) => booking.status === "pending").length;
  $("#pending-count").textContent = bookings.filter((booking) => booking.status === "pending").length;
  const total = bookings.reduce((sum, booking) => sum + (Number(booking.priceMinor) || 0), 0);
  $("#metric-revenue").textContent = won(total);
  const filtered = filterBookings();
  $("#booking-rows").innerHTML = filtered.map((booking) => `<tr><td>${safe(booking.id)}</td><td>${safe(booking.service || booking.serviceName || "여행 상품")}</td><td>${safe(booking.customer || booking.customerSnapshot?.displayName || "여행자")}</td><td>${dateText(new Date(booking.startAt))}</td><td>${Number(booking.people) || 1}명</td><td>${won(booking.priceMinor)}</td><td><span class="status ${safe(booking.status)}">${statusLabel(booking.status)}</span></td></tr>`).join("");
  $("#booking-empty").hidden = filtered.length > 0;
  renderCustomers();
}

function filterBookings() {
  const query = ($("#booking-search")?.value || "").trim().toLowerCase();
  const status = $("#status-filter")?.value || "all";
  return bookings.filter((booking) => {
    const searchable = `${booking.id} ${booking.service} ${booking.customer} ${booking.customerSnapshot?.displayName || ""}`.toLowerCase();
    return (!query || searchable.includes(query)) && (status === "all" || booking.status === status);
  });
}

function renderServices() {
  $("#service-cards").innerHTML = services.map((service, index) => `<article class="inventory-card"><div class="inventory-cover ${["cover-jeju", "cover-city", "cover-stay"][index % 3]}">${safe(service.coverText || service.category || "TRAVEL")}</div><h2>${safe(service.name)}</h2><p>${safe(service.category || "여행 상품")} · ${Number(service.durationMinutes) ? `${Math.round(service.durationMinutes / 60)}시간` : "소요 시간 안내"}</p><div class="inventory-meta"><span>${won(service.priceMinor)}부터</span><span>${Number(service.count) || 0}건 예약</span><b class="inventory-active">${service.active === false ? "판매 중지" : "판매 중"}</b></div></article>`).join("");
}

function renderResources() {
  $("#resource-cards").innerHTML = resources.map((resource) => `<article class="resource-card"><span class="setting-icon">${safe(resource.icon || "⌖")}</span><h2>${safe(resource.name)}</h2><p>${safe(resource.type || resource.locationId || "여행 자원")}</p><div class="resource-stat"><span>${safe(resource.place || resource.timezone || "연결 자원")}</span><b>${safe(resource.count || (resource.active === false ? "중지" : "운영 중"))}</b></div></article>`).join("") || '<div class="panel empty-card">등록된 여행 자원이 없습니다.</div>';
}

function renderCustomers() {
  const groups = new Map(customers.map((customer) => [customer.email || customer.uid, {
    name: customer.displayName || "여행자",
    email: customer.email || "정보 없음",
    count: 0,
    total: 0,
    last: "",
  }]));
  for (const booking of bookings) {
    const name = booking.customer || booking.customerSnapshot?.displayName || "여행자";
    const email = booking.email || booking.customerSnapshot?.email || "정보 없음";
    const item = groups.get(email) || { name, email, count: 0, total: 0, last: booking.startAt };
    item.count += 1;
    item.total += Number(booking.priceMinor) || 0;
    if (!item.last || new Date(booking.startAt) > new Date(item.last)) item.last = booking.startAt;
    groups.set(email, item);
  }
  const query = ($("#customer-search")?.value || "").toLowerCase().trim();
  const rows = [...groups.values()].filter((customer) => `${customer.name} ${customer.email}`.toLowerCase().includes(query));
  $("#customer-rows").innerHTML = rows.map((customer) => `<tr><td><b>${safe(customer.name)}</b></td><td>${safe(customer.email)}</td><td>${customer.count}건</td><td>${won(customer.total)}</td><td>${customer.last ? dateText(new Date(customer.last)) : "예약 없음"}</td></tr>`).join("") || '<tr><td colspan="5">표시할 고객이 없습니다.</td></tr>';
}

function renderAll() {
  renderBookingTables();
  renderServices();
  renderResources();
}

async function connectAdminData() {
  if (!firebaseConfigured) {
    updateMode(false);
    renderAll();
    return;
  }
  $("#admin-main").setAttribute("aria-busy", "true");
  try {
    const [appModule, authModule, dbModule] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${version}/firebase-database.js`),
    ]);
    const app = appModule.initializeApp(firebaseConfig, "admin-console");
    const auth = authModule.getAuth(app);
    const database = dbModule.getDatabase(app);
    authModule.onAuthStateChanged(auth, async (user) => {
      if (!user) {
        showAccessBlock("관리자 로그인이 필요합니다.", "관리자로 승인된 계정으로 로그인해 주세요.");
        return;
      }
      $("#signout-button").hidden = false;
      try {
        const token = await authModule.getIdTokenResult(user, true);
        if (token.claims.admin !== true) {
          showAccessBlock("관리자 권한이 없습니다.", "Firebase에서 admin custom claim이 설정된 계정만 접근할 수 있습니다.");
          return;
        }
        $("#admin-name").textContent = user.displayName || "관리자";
        $("#admin-email").textContent = user.email || "관리자 계정";
        $("#admin-avatar").textContent = (user.displayName || "관").slice(0, 1);
        $("#signout-button").hidden = false;
        const [bookingsSnapshot, servicesSnapshot, resourcesSnapshot, customersSnapshot] = await Promise.all([
          dbModule.get(dbModule.ref(database, "bookings")),
          dbModule.get(dbModule.ref(database, "services")),
          dbModule.get(dbModule.ref(database, "resources")),
          dbModule.get(dbModule.ref(database, "users")),
        ]);
        const rows = (snapshot) => Object.entries(snapshot.val() || {}).map(([id, value]) => ({ id, ...value }));
        bookings = rows(bookingsSnapshot);
        services = rows(servicesSnapshot);
        resources = rows(resourcesSnapshot);
        customers = rows(customersSnapshot);
        liveMode = true;
        updateMode(true);
        renderAll();
      } catch (error) {
        showAccessBlock("관리자 데이터를 불러오지 못했습니다.", "Realtime Database Rules와 관리자 권한을 확인해 주세요.");
      }
    });
    $("#signout-button").addEventListener("click", () => authModule.signOut(auth));
  } catch {
    showAccessBlock("Firebase에 연결할 수 없습니다.", "웹 앱 설정과 네트워크 연결을 확인한 뒤 다시 시도해 주세요.");
  } finally {
    $("#admin-main").removeAttribute("aria-busy");
  }
}

function showAccessBlock(title, description) {
  $("#data-notice").hidden = true;
  $$(".admin-view").forEach((panel) => panel.classList.remove("active"));
  const block = $("#access-block");
  block.hidden = false;
  $("#access-title").textContent = title;
  $("#access-message").textContent = description;
  $("#mode-pill").textContent = "접근 제한";
}

$$(".admin-nav-item").forEach((button) => button.addEventListener("click", () => openView(button.dataset.view)));
$$("[data-jump]").forEach((button) => button.addEventListener("click", (event) => {
  event.preventDefault();
  openView(button.dataset.jump);
}));
$("#sidebar-toggle").addEventListener("click", (event) => {
  const open = $("#sidebar").classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});
$("#booking-search").addEventListener("input", renderBookingTables);
$("#status-filter").addEventListener("change", renderBookingTables);
$("#customer-search").addEventListener("input", renderCustomers);
$("#today-label").textContent = new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "short" }).format(new Date());
$$('[data-action="export"]').forEach((button) => button.addEventListener("click", () => {
  if (liveMode) return toast("내보내기 기능은 서버 권한 연동 후 활성화됩니다.");
  toast("미리보기 데이터에서는 내보내기를 사용할 수 없습니다.");
}));
$$('[data-action="add-service"], [data-action="add-resource"], [data-action="edit-schedule"], [data-action="save-settings"]').forEach((button) => button.addEventListener("click", () => toast(liveMode ? "변경 작업은 관리자 서버 기능 연동 후 사용할 수 있습니다." : "미리보기 화면입니다. 실제 변경은 저장되지 않습니다.")));

const today = new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date()).toLowerCase();
$(".page-heading .eyebrow").textContent = `${today.toUpperCase()}, YOUR BUSINESS AT A GLANCE`;
openView(location.hash.slice(1) || "overview");
renderAll();
connectAdminData();
