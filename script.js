// Basic constants
const AUTH_KEY = "careervista_auth";
const FEEDBACK_KEY = "careervista_feedback";
const CONTACT_KEY = "careervista_contacts";

function isLoggedIn() {
  try {
    const auth = JSON.parse(localStorage.getItem(AUTH_KEY) || "null");
    return auth && auth.email === "admin@gmail.com" && auth.role === "admin";
  } catch {
    return false;
  }
}

function setLoggedIn() {
  localStorage.setItem(
    AUTH_KEY,
    JSON.stringify({ email: "admin@gmail.com", role: "admin", loggedInAt: new Date().toISOString() })
  );
}

function clearAuth() {
  localStorage.removeItem(AUTH_KEY);
}

function saveFeedback(entry) {
  const existing = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || "[]");
  existing.push({ ...entry, createdAt: new Date().toISOString() });
  localStorage.setItem(FEEDBACK_KEY, JSON.stringify(existing));
}

function saveContact(entry) {
  const existing = JSON.parse(localStorage.getItem(CONTACT_KEY) || "[]");
  existing.push({ ...entry, createdAt: new Date().toISOString() });
  localStorage.setItem(CONTACT_KEY, JSON.stringify(existing));
}

function $(selector) {
  return document.querySelector(selector);
}

function $all(selector) {
  return Array.from(document.querySelectorAll(selector));
}

function setupGlobalUI() {
  const yearEl = $("#currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }

  const profileBtn = $("#profileBtn");
  const profileLabel = $("#profileBtnLabel");
  const profileTab = $("#profileTab");

  const authBackdrop = $("#authModalBackdrop");
  const authClose = $("#authModalClose");

  const loginPanel = $("#loginPanel");
  const signupPanel = $("#signupPanel");
  const profilePanel = $("#profilePanel");
  const loginForm = $("#loginForm");
  const loginError = $("#loginError");
  const signupForm = $("#signupForm");
  const signupStatus = $("#signupStatus");
  const logoutBtn = $("#logoutBtn");

  const applyBackdrop = $("#applyFeedbackBackdrop");
  const applyClose = $("#applyFeedbackClose");
  const jobDetailsBackdrop = $("#jobDetailsBackdrop");
  const jobDetailsClose = $("#jobDetailsClose");

  function updateProfileButton() {
    if (!profileBtn || !profileLabel || !profileTab) return;
    const loginTab = document.querySelector('.modal-tab[data-auth-tab="login"]');
    const signupTab = document.querySelector('.modal-tab[data-auth-tab="signup"]');

    if (isLoggedIn()) {
      profileLabel.textContent = "View Profile";
      profileTab.style.display = "inline-flex";
      if (loginTab) loginTab.style.display = "none";
      if (signupTab) signupTab.style.display = "none";
    } else {
      profileLabel.textContent = "Login / Sign Up";
      profileTab.style.display = "none";
      if (loginTab) loginTab.style.display = "inline-flex";
      if (signupTab) signupTab.style.display = "inline-flex";
    }
  }

  function openAuthModal(initialTab) {
    if (!authBackdrop) return;
    authBackdrop.classList.add("visible");
    switchAuthTab(initialTab || (isLoggedIn() ? "profile" : "login"));
  }

  function closeAuthModal() {
    if (!authBackdrop) return;
    authBackdrop.classList.remove("visible");
  }

  function openApplyModal(jobId, label) {
    if (!applyBackdrop) return;
    const idInput = $("#appliedJobId");
    const labelEl = $("#appliedJobLabel");
    if (idInput) idInput.value = jobId || "";
    if (labelEl) labelEl.textContent = label || "";
    const status = $("#applyFeedbackStatus");
    if (status) status.textContent = "";
    const text = $("#applyFeedbackText");
    const rating = $("#applyFeedbackRating");
    if (text) text.value = "";
    if (rating) rating.value = "";
    applyBackdrop.classList.add("visible");
  }

  function closeApplyModal() {
    if (!applyBackdrop) return;
    applyBackdrop.classList.remove("visible");
  }

  function openJobDetails(card) {
    if (!jobDetailsBackdrop) return;
    const titleEl = $("#jobDetailsTitle");
    const companyEl = $("#jobDetailsCompany");
    const bodyEl = $("#jobDetailsBody");
    if (!titleEl || !companyEl || !bodyEl) return;

    const role = card.getAttribute("data-role") || "";
    const company = card.getAttribute("data-company") || "";
    const location = card.getAttribute("data-location") || "";
    const jdNode = card.querySelector(".job-jd");

    titleEl.textContent = role;
    companyEl.textContent = company && location ? `${company} · ${location}` : company || location;
    bodyEl.innerHTML = jdNode ? jdNode.innerHTML : "<p>Detailed description coming soon.</p>";

    jobDetailsBackdrop.classList.add("visible");
  }

  function closeJobDetails() {
    if (!jobDetailsBackdrop) return;
    jobDetailsBackdrop.classList.remove("visible");
  }

  function switchAuthTab(tabKey) {
    const tabs = $all(".modal-tab");
    tabs.forEach((btn) => {
      const key = btn.getAttribute("data-auth-tab");
      if (key === tabKey) btn.classList.add("active");
      else btn.classList.remove("active");
    });
    if (loginPanel && signupPanel && profilePanel) {
      loginPanel.classList.toggle("hidden", tabKey !== "login");
      signupPanel.classList.toggle("hidden", tabKey !== "signup");
      profilePanel.classList.toggle("hidden", tabKey !== "profile");
    }
  }

  $all(".modal-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-auth-tab");
      if (key) switchAuthTab(key);
    });
  });

  if (profileBtn) {
    profileBtn.addEventListener("click", () => {
      if (isLoggedIn()) {
        openAuthModal("profile");
      } else {
        openAuthModal("login");
      }
    });
  }

  if (authClose && authBackdrop) {
    authClose.addEventListener("click", closeAuthModal);
    authBackdrop.addEventListener("click", (e) => {
      if (e.target === authBackdrop) closeAuthModal();
    });
  }

  if (applyClose && applyBackdrop) {
    applyClose.addEventListener("click", closeApplyModal);
    applyBackdrop.addEventListener("click", (e) => {
      if (e.target === applyBackdrop) closeApplyModal();
    });
  }

  if (jobDetailsClose && jobDetailsBackdrop) {
    jobDetailsClose.addEventListener("click", closeJobDetails);
    jobDetailsBackdrop.addEventListener("click", (e) => {
      if (e.target === jobDetailsBackdrop) closeJobDetails();
    });
  }

  if (loginForm && loginError) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = $("#loginEmail")?.value.trim();
      const password = $("#loginPassword")?.value.trim();
      if (email === "admin@gmail.com" && password === "admin") {
        setLoggedIn();
        loginError.textContent = "";
        closeAuthModal();
        updateProfileButton();
      } else {
        loginError.textContent = "Invalid credentials. Use admin@gmail.com / admin.";
      }
    });
  }

  if (signupForm && signupStatus) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      signupStatus.textContent =
        "Sign up is a visual demo only. Use admin@gmail.com / admin to log in.";
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      clearAuth();
      updateProfileButton();
      switchAuthTab("login");
    });
  }

  updateProfileButton();

  const applyForm = $("#applyFeedbackForm");
  if (applyForm) {
    applyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const jobId = $("#appliedJobId")?.value || "";
      const text = $("#applyFeedbackText")?.value.trim() || "";
      const rating = $("#applyFeedbackRating")?.value || "";
      const status = $("#applyFeedbackStatus");
      saveFeedback({
        source: "job-application",
        jobId,
        text,
        rating,
      });
      if (status) {
        status.textContent = "Thanks, your feedback about this application was saved locally.";
      }
      setTimeout(() => {
        closeApplyModal();
      }, 800);
    });
  }

  const jobsGrid = $("#jobsGrid");
  if (jobsGrid) {
    jobsGrid.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      if (target.classList.contains("apply-btn")) {
        const card = target.closest(".job-card");
        if (!card) return;
        const jobId = card.getAttribute("data-job-id") || "";
        const role = card.getAttribute("data-role") || "";
        const company = card.getAttribute("data-company") || "";
        openApplyModal(jobId, `${role} at ${company}`);
      } else if (target.classList.contains("view-details-btn")) {
        const card = target.closest(".job-card");
        if (!card) return;
        openJobDetails(card);
      }
    });
  }
}

function setupFeedbackForms() {
  const forms = $all(".feedback-form");
  forms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const locationKey = form.getAttribute("data-feedback-location") || "unknown";
      const text = form.querySelector("textarea")?.value.trim() || "";
      const select = form.querySelector("select");
      const rating = select ? select.value : "";
      const status = form.querySelector(".form-hint:last-of-type");
      saveFeedback({ source: "page-feedback", location: locationKey, text, rating });
      if (status) {
        status.textContent = "Thank you! Your feedback is stored in this browser.";
      }
      if (text && form.querySelector("textarea")) {
        form.querySelector("textarea").value = "";
      }
      if (select) select.value = "";
    });
  });
}

function setupHomeSearchForwarding() {
  const form = $("#homeSearchForm");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const keyword = $("#searchKeyword")?.value.trim() || "";
    const location = $("#searchLocation")?.value || "";
    const params = new URLSearchParams();
    if (keyword) params.set("q", keyword);
    if (location) params.set("loc", location);
    const queryString = params.toString();
    const url = queryString ? `jobs.html?${queryString}` : "jobs.html";
    window.location.href = url;
  });
}

function setupJobsPageFiltering() {
  const jobsGrid = $("#jobsGrid");
  const form = $("#jobsSearchForm");
  const keywordInput = $("#jobsKeyword");
  const locationSelect = $("#jobsLocation");
  const meta = $("#jobsResultsMeta");
  const emptyState = $("#jobsEmptyState");
  if (!jobsGrid || !form || !keywordInput || !locationSelect) return;

  const cards = $all(".job-card");

  function applyFilters() {
    const keyword = keywordInput.value.trim().toLowerCase();
    const loc = locationSelect.value;
    let visibleCount = 0;

    cards.forEach((card) => {
      const role = (card.getAttribute("data-role") || "").toLowerCase();
      const company = (card.getAttribute("data-company") || "").toLowerCase();
      const skills = (card.getAttribute("data-skills") || "").toLowerCase();
      const location = card.getAttribute("data-location") || "";

      const matchesKeyword =
        !keyword || role.includes(keyword) || company.includes(keyword) || skills.includes(keyword);
      const matchesLoc = !loc || location === loc;

      if (matchesKeyword && matchesLoc) {
        card.style.display = "";
        visibleCount++;
      } else {
        card.style.display = "none";
      }
    });

    if (meta) {
      const total = cards.length;
      meta.textContent = `${visibleCount} of ${total} jobs shown`;
    }
    if (emptyState) {
      emptyState.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  const url = new URL(window.location.href);
  const qp = url.searchParams;
  const q = qp.get("q") || "";
  const loc = qp.get("loc") || "";
  if (q) keywordInput.value = q;
  if (loc) locationSelect.value = loc;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    applyFilters();
  });

  keywordInput.addEventListener("input", () => applyFilters());
  locationSelect.addEventListener("change", () => applyFilters());

  applyFilters();
}

function setupContactForm() {
  const form = $("#contactForm");
  const status = $("#contactStatus");
  if (!form || !status) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#contactName")?.value.trim() || "";
    const email = $("#contactEmail")?.value.trim() || "";
    const topic = $("#contactTopic")?.value || "";
    const message = $("#contactMessage")?.value.trim() || "";

    saveContact({ name, email, topic, message });
    status.textContent = "Thanks! Your message was stored locally in this browser.";
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupGlobalUI();
  setupFeedbackForms();
  setupHomeSearchForwarding();
  setupJobsPageFiltering();
  setupContactForm();
});

