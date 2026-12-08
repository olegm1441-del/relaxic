const METRIKA_ID = Number(document.documentElement.dataset.metrikaId);
const CONSENT_KEY = "relaxic-consent";
const GOAL = "landing_link_click";
const consent = document.querySelector("#consent");
const toast = document.querySelector("#toast");
let analyticsAllowed = false;
let toastTimer;

function readConsent() {
  try {
    const value = JSON.parse(localStorage.getItem(CONSENT_KEY));
    return typeof value?.analytics === "boolean" ? value.analytics : null;
  } catch {
    return null;
  }
}


const ROISTAT_PUBLIC = location.hostname === "relaxic.tirazh.site" &&
  ["/", "/index.html"].includes(location.pathname);

function hasRoistatConsent() {
  try {
    return JSON.parse(localStorage.getItem(CONSENT_KEY))?.roistat === true;
  } catch { return false; }
}

function startRoistat() {
  if (!ROISTAT_PUBLIC || !hasRoistatConsent() || document.querySelector("#roistat-counter")) return;
  (function(w, d, s, h, id) {
    w.roistatProjectId = id; w.roistatHost = h;
    w.roistatPage = d.location.href; w.roistatReferrer = d.referrer;
    var p = d.location.protocol === "https:" ? "https://" : "http://";
    var u = /^.*roistat_visit=[^;]+(.*)?$/.test(d.cookie)
      ? "/dist/module.js"
      : "/api/site/1.0/" + id + "/init?referrer=" + encodeURIComponent(d.location.href);
    var script = d.createElement(s);
    script.id = "roistat-counter"; script.charset = "UTF-8"; script.async = true; script.src = p + h + u;
    d.head.append(script);
  })(window, document, "script", "cloud.roistat.com", "ae7ba09f5c9daad43ba146de36833c9f");
}

function saveConsent(allowed) {
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics: allowed, ...(ROISTAT_PUBLIC ? { roistat: allowed } : {}) })); } catch {}
  analyticsAllowed = allowed;
  consent.hidden = true;
  if (allowed) { startMetrika(); startRoistat(); }
}

function startMetrika() {
  if (!METRIKA_ID || document.querySelector("#metrika-counter")) return;
  analyticsAllowed = true;
  window.ym = window.ym || function () {
    (window.ym.a = window.ym.a || []).push(arguments);
  };
  window.ym.l = Date.now();
  const script = document.createElement("script");
  script.id = "metrika-counter";
  script.async = true;
  script.src = `https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_ID}`;
  document.head.append(script);
  window.ym(METRIKA_ID, "init", {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: location.hostname === 'relaxic.tirazh.site',
  });
}

function showPausedMessage() {
  clearTimeout(toastTimer);
  toast.classList.add("visible");
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2400);
}

document.querySelectorAll("a.tracked-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    const paused = link.getAttribute("href") === "#";
    if (paused) event.preventDefault();
    const label = link.dataset.linkName || link.textContent.trim().slice(0, 80);
    if (analyticsAllowed && typeof window.ym === "function") {
      if (link.getAttribute("href") === "#collections") window.ym(METRIKA_ID, "reachGoal", "view_catalog");
      if (link.getAttribute("href") === "/bot") window.ym(METRIKA_ID, "reachGoal", "contact_click");
      window.ym(METRIKA_ID, "reachGoal", GOAL, {
        label,
        page: window.location.pathname,
      });
    }
    if (paused) showPausedMessage();
  });
});

document.querySelectorAll("[data-consent]").forEach((button) => {
  button.addEventListener("click", () => saveConsent(button.dataset.consent === "accept"));
});

const savedConsent = readConsent();
if (savedConsent === true && (!ROISTAT_PUBLIC || hasRoistatConsent())) { startMetrika(); startRoistat(); }
else if (savedConsent === null || (savedConsent === true && ROISTAT_PUBLIC)) consent.hidden = false;
