const searchForm = document.querySelector("#service-search");
const searchInput = document.querySelector("#search-input");
const toast = document.querySelector("#search-toast");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

searchForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    searchInput.focus();
    showToast("찾고 싶은 서비스나 키워드를 입력해 주세요.");
    return;
  }
  window.location.href = `html/services.html?q=${encodeURIComponent(query)}`;
});

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "메뉴 열기" : "메뉴 닫기");
  primaryNav?.classList.toggle("open", !isOpen);
});

primaryNav?.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "메뉴 열기");
    primaryNav.classList.remove("open");
  }
});
