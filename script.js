(() => {
  "use strict";

  /* Menú móvil: estado simple, sin animación (se usa varias veces al día). */
  const toggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  const closeMenu = () => {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  };

  if (toggle && mobileNav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });
    mobileNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  /* Una sola entrada al scroll, con desfase corto entre tickets. */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    revealItems.forEach((item) => item.setAttribute("data-pending", "true"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.removeAttribute("data-pending");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  }

  /* El día mínimo reservable es hoy. */
  const dateField = document.querySelector('input[name="dia"]');
  if (dateField) {
    const today = new Date();
    const offset = today.getTimezoneOffset() * 60000;
    dateField.min = new Date(today.getTime() - offset).toISOString().split("T")[0];
  }

  /* Reserva: validación en cliente y estado de éxito explícitamente local. */
  const form = document.getElementById("booking-form");
  if (!form) return;

  const hint = document.getElementById("booking-hint");
  const result = document.getElementById("booking-result");
  const summary = document.getElementById("booking-summary");
  const resetButton = document.getElementById("booking-reset");
  const defaultHint = hint.textContent;

  const setError = (message, field) => {
    hint.textContent = message;
    hint.setAttribute("data-error", "true");
    form.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute("aria-invalid"));
    if (field) {
      field.setAttribute("aria-invalid", "true");
      field.focus();
    }
  };

  const clearError = () => {
    hint.textContent = defaultHint;
    hint.removeAttribute("data-error");
    form.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute("aria-invalid"));
  };

  form.addEventListener("change", () => {
    if (hint.hasAttribute("data-error")) clearError();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const slot = form.querySelector('input[name="hora"]:checked');
    const nombre = form.elements.nombre.value.trim();
    const telefono = form.elements.telefono.value.trim();
    const dia = form.elements.dia.value;
    const personas = form.elements.personas.value;

    if (!slot) {
      setError("Falta la hora. Elige un horario de los disponibles.", form.querySelector('input[name="hora"]'));
      return;
    }
    if (!nombre) {
      setError("Falta tu nombre. Escríbelo para poder llamarte.", form.elements.nombre);
      return;
    }
    if (!/^[0-9 +()]{7,}$/.test(telefono)) {
      setError("El teléfono no parece válido. Usa solo números y espacios.", form.elements.telefono);
      return;
    }
    if (!dia) {
      setError("Falta el día. Elige cuándo queréis venir.", form.elements.dia);
      return;
    }

    clearError();
    const fecha = new Date(`${dia}T12:00:00`);
    const diaLegible = new Intl.DateTimeFormat("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(fecha);
    const personasTexto = personas === "1" ? "1 persona" : `${personas} personas`;

    summary.textContent = `${nombre} · ${personasTexto} · ${diaLegible} a las ${slot.value}`;
    result.hidden = false;
    result.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      form.reset();
      result.hidden = true;
      clearError();
      const firstSlot = form.querySelector('input[name="hora"]');
      if (firstSlot) firstSlot.focus();
    });
  }
})();
