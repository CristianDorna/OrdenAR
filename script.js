const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const installButton = document.querySelector("#install-app");
const installDialog = document.querySelector("#install-dialog");
let deferredInstallPrompt = null;

if (window.matchMedia("(display-mode: standalone)").matches) {
  installButton?.setAttribute("hidden", "");
}

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  mainNav?.classList.toggle("is-open", !isExpanded);
});

mainNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    mainNav.classList.remove("is-open");
  });
});

const revealTargets = document.querySelectorAll(
  "main > section:not(.hero), .hero-copy, .hero-visual, .service-card, .method-steps article, .resource-card, .graphic-card",
);
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealTargets.forEach((target, index) => {
    target.classList.add("scroll-reveal");
    if (target.matches(".service-card, .method-steps article, .resource-card, .graphic-card")) {
      target.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    }
    revealObserver.observe(target);
  });
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
});

installButton?.addEventListener("click", async () => {
  menuToggle?.setAttribute("aria-expanded", "false");
  mainNav?.classList.remove("is-open");

  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    return;
  }

  if (installDialog instanceof HTMLDialogElement) {
    installDialog.showModal();
  }
});

window.addEventListener("appinstalled", () => {
  installButton?.setAttribute("hidden", "");
  deferredInstallPrompt = null;
});

if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js")
    .catch((error) => console.error("No se pudo preparar el modo sin conexión de OrdenAR.", error));
}

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    const serviceSelect = document.querySelector('select[name="service"]');
    if (serviceSelect instanceof HTMLSelectElement) {
      serviceSelect.value = link.getAttribute("data-service") ?? "";
    }
  });
});

const contactForm = document.querySelector("#contact-form");
contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!(contactForm instanceof HTMLFormElement) || !contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const subject = `Consulta OrdenAR - ${formData.get("service")}`;
  const message = [
    `Hola, soy ${formData.get("name")}.`,
    `Mi correo: ${formData.get("email")}.`,
    `Me interesa: ${formData.get("service")}.`,
    "",
    formData.get("message") || "Quisiera conversar sobre los servicios de OrdenAR.",
  ].join("\n");
  const mailto = `mailto:Consultoria.ordenar@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  window.location.href = mailto;
});

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());
