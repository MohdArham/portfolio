/*=============== EXPERIENCE DURATION (dynamic) ===============*/
function getExperienceDuration(startDate, today = new Date()) {
  let years = today.getFullYear() - startDate.getFullYear();
  let months = today.getMonth() - startDate.getMonth();

  // Don't count the current month as complete until the start-day anniversary
  // for it has actually passed (e.g. started on the 22nd: the 24th of the
  // following month is still only 1 full month in, not 2).
  if (today.getDate() < startDate.getDate()) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months };
}

function formatExperienceDuration({ years, months }) {
  const yearPart = years > 0 ? `${years} ${years === 1 ? "Year" : "Years"}` : "";
  const monthPart = months > 0 ? `${months} ${months === 1 ? "Month" : "Months"}` : "";
  return [yearPart, monthPart].filter(Boolean).join(" ") || "0 Months";
}

const EXPERIENCE_START_DATE = new Date(2024, 7, 22); // Aug 22, 2024 — Binary Semantics Ltd start date
const experienceLabel = formatExperienceDuration(getExperienceDuration(EXPERIENCE_START_DATE));

const experienceBadge = document.getElementById("experience-badge");
if (experienceBadge) experienceBadge.textContent = experienceLabel;

const experienceInline = document.getElementById("experience-inline");
if (experienceInline) experienceInline.textContent = experienceLabel.toLowerCase();

/*=============== CHANGE BACKGROUND HEADER ===============*/
function scrollHeader() {
  const header = document.getElementById("header");
  // When the scroll is greater than 50 viewport height, add the scroll-header class to the header tag
  if (window.scrollY >= 50) header.classList.add("scroll-header");
  else header.classList.remove("scroll-header");
}
window.addEventListener("scroll", scrollHeader);

/*=============== UNIFIED MODALS HANDLER ===============*/
const modalTriggers = document.querySelectorAll(".services__button, .work__open");
const activeModals = [];
let lastFocusedElement = null;

function getFocusableElements(modal) {
  return modal.querySelectorAll(
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
}

function setBackgroundInert(isInert) {
  // Modals are moved to document.body below, so these are its only other
  // landmark children — hiding them keeps a screen reader's virtual cursor
  // from wandering into page content while a modal dialog is open.
  document.querySelectorAll("body > header, body > main, body > footer").forEach((el) => {
    el.inert = isInert;
  });
}

function closeAllModals() {
  activeModals.forEach((modal) => {
    modal.classList.remove("active-modal");
  });
  activeModals.length = 0;
  document.body.style.overflow = "";
  setBackgroundInert(false);

  lastFocusedElement?.focus();
  lastFocusedElement = null;
}

modalTriggers.forEach((trigger) => {
  // Find the modal in the same card container
  const card = trigger.closest(".services__card, .work__card");
  const modal = card?.querySelector(".services__modal, .work__modal");
  const closeBtn = modal?.querySelector(".services__modal-close, .work__modal-close");

  if (!modal) return;

  // Move modal to body to prevent z-index/parent overflow bugs
  document.body.appendChild(modal);

  trigger.addEventListener("click", () => {
    closeAllModals();
    lastFocusedElement = trigger;
    modal.classList.add("active-modal");
    document.body.style.overflow = "hidden";
    setBackgroundInert(true);
    if (!activeModals.includes(modal)) {
      activeModals.push(modal);
    }
    // Delayed: focusing immediately can silently fail while the modal is
    // still resolving out of visibility:hidden, so wait past the CSS transition.
    setTimeout(() => closeBtn?.focus(), 50);
  });

  closeBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    closeAllModals();
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeAllModals();
    }
  });
});

// Close modals on Escape key, trap Tab focus inside the open modal
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAllModals();
    return;
  }

  if (event.key !== "Tab" || activeModals.length === 0) {
    return;
  }

  const modal = activeModals[activeModals.length - 1];
  const focusable = getFocusableElements(modal);
  if (focusable.length === 0) {
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

/*=============== WORK FILTER ===============*/
const workLinks = document.querySelectorAll(".work__item");
const workCards = document.querySelectorAll(".work__card");

function activeWork(workLink) {
  workLinks.forEach((wl) => {
    wl.classList.remove("active-work");
    wl.setAttribute("aria-pressed", "false");
  });
  workLink.classList.add("active-work");
  workLink.setAttribute("aria-pressed", "true");
}

workLinks.forEach((wl) => {
  wl.addEventListener("click", () => {
    const filter = wl.dataset.filter;

    activeWork(wl);

    workCards.forEach((card) => {
      const shouldShow =
        filter === "all" ||
        card.classList.contains(filter.replace(".", ""));

      card.classList.toggle("work__card--hidden", !shouldShow);
    });

    closeAllModals();
  });
});

/*=============== SWIPER TESTIMONIAL ===============*/
let swiperTestimonial = new Swiper(".testimonial__container", {
  spaceBetween: 24,
  loop: false, // Disabled loop since we only have 2 cards to avoid layout glitching
  grabCursor: true,
  keyboard: {
    enabled: true,
  },

  pagination: {
    el: ".swiper-pagination",
    clickable: true,
  },

  breakpoints: {
    576: {
      slidesPerView: 2,
    },
    768: {
      slidesPerView: 2,
      spaceBetween: 48,
    },
  },
});

/*=============== SCROLL SECTIONS ACTIVE LINK ===============*/
const sections = document.querySelectorAll("section[id]");

function scrollActive() {
  const scrollY = window.scrollY;

  sections.forEach((current) => {
    const sectionHeight = current.offsetHeight,
      sectionTop = current.offsetTop - 58,
      sectionId = current.getAttribute("id");
    const navLink = document.querySelector(
      ".nav__menu a[href*=" + sectionId + "]"
    );

    if (!navLink) {
      return;
    }

    if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
      navLink.classList.add("active-link");
    } else {
      navLink.classList.remove("active-link");
    }
  });
}
window.addEventListener("scroll", scrollActive);

/*=============== LIGHT DARK THEME ===============*/
const themeButton = document.getElementById("theme-button");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const lightTheme = "light-theme";
const darkThemeColor = "#a789d4";
const lightThemeColor = "#fafaff";

function setThemeColorMeta(isLight) {
  themeColorMeta?.setAttribute("content", isLight ? lightThemeColor : darkThemeColor);
}

// Check local storage
const selectedTheme = localStorage.getItem("selected-theme");

// Apply theme based on stored value (default to dark if none stored)
if (selectedTheme === "light") {
  document.body.classList.add(lightTheme);
  themeButton.classList.remove("bx-moon");
  themeButton.classList.add("bx-sun");
} else {
  document.body.classList.remove(lightTheme);
  themeButton.classList.remove("bx-sun");
  themeButton.classList.add("bx-moon");
}
setThemeColorMeta(document.body.classList.contains(lightTheme));

// Toggle theme on button click
themeButton.addEventListener("click", () => {
  document.body.classList.toggle(lightTheme);
  themeButton.classList.toggle("bx-moon");
  themeButton.classList.toggle("bx-sun");

  // Save current selection
  const currentTheme = document.body.classList.contains(lightTheme) ? "light" : "dark";
  localStorage.setItem("selected-theme", currentTheme);
  setThemeColorMeta(currentTheme === "light");
});

/*=============== SCROLL REVEAL ANIMATION ===============*/
const sr = ScrollReveal({
  origin: "top",
  distance: "60px",
  duration: 2500,
  delay: 400,
  reset: true,
});

sr.reveal(`.nav__menu`, {
  delay: 100,
  scale: 0.1,
  origin: "bottom",
  distance: "300px",
});

sr.reveal(`.home__data`);
sr.reveal(`.home__handle`, {
  delay: 100,
});

sr.reveal(`.home__social, .home__scroll`, {
  delay: 100,
  origin: "bottom",
});

sr.reveal(`.about__visual`, {
  delay: 100,
  origin: "left",
  scale: 0.9,
  distance: "30px",
});

sr.reveal(`.about__data, .about__description, .about__button-contact`, {
  delay: 100,
  scale: 0.9,
  origin: "right",
  distance: "30px",
});

sr.reveal(`.impact__card`, {
  delay: 100,
  scale: 0.9,
  origin: "bottom",
  distance: "30px",
  interval: 100,
});

sr.reveal(`.skills__content`, {
  delay: 100,
  scale: 0.9,
  origin: "bottom",
  distance: "30px",
});

sr.reveal(`.services__title, .services__button`, {
  delay: 100,
  scale: 0.9,
  origin: "top",
  distance: "30px",
});

sr.reveal(`.work__card`, {
  delay: 100,
  scale: 0.9,
  origin: "bottom",
  distance: "30px",
});

sr.reveal(`.architecture__card`, {
  delay: 100,
  scale: 0.9,
  origin: "bottom",
  distance: "30px",
  interval: 100,
});

sr.reveal(`.testimonial__container`, {
  delay: 100,
  scale: 0.9,
  origin: "bottom",
  distance: "30px",
});

sr.reveal(`.contact__info, .contact__title-info`, {
  delay: 100,
  scale: 0.9,
  origin: "left",
  distance: "30px",
});

sr.reveal(`.contact__form, .contact__title-form`, {
  delay: 100,
  scale: 0.9,
  origin: "right",
  distance: "30px",
});

sr.reveal(`.footer, .footer__container`, {
  delay: 100,
  scale: 0.9,
  origin: "bottom",
  distance: "30px",
});

/*=============== CONTACT FORM SUBMISSION ===============*/
const contactForm = document.querySelector(".contact__form");
if (contactForm) {
  const formStatus = document.getElementById("form-status");

  const announce = (message) => {
    if (formStatus) formStatus.textContent = message;
  };

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("contact-name");
    const emailInput = document.getElementById("contact-email");
    const messageInput = document.getElementById("contact-message");

    if (!nameInput.value || !emailInput.value || !messageInput.value) {
      return;
    }

    const submitBtn = contactForm.querySelector("button");
    const originalText = submitBtn.textContent;

    // 1. Anti-abuse Cooldown rate limiting check (60-second limit between successful emails)
    const lastSubmitTime = localStorage.getItem("portfolio-last-submit");
    const now = Date.now();
    if (lastSubmitTime && (now - lastSubmitTime < 60000)) {
      const secondsLeft = Math.ceil((60000 - (now - lastSubmitTime)) / 1000);
      const message = `Wait ${secondsLeft}s before resending`;
      submitBtn.textContent = message;
      submitBtn.style.backgroundColor = "#b35900"; // Orange warning color (AA-contrast with white text)
      submitBtn.style.color = "#ffffff";
      submitBtn.disabled = true;
      announce(message);

      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.style.backgroundColor = "";
        submitBtn.style.color = "";
      }, 3000);
      return;
    }

    // 2. Enforce minimum message character length check (min 10 chars)
    if (messageInput.value.trim().length < 10) {
      const message = "Min 10 characters required";
      submitBtn.textContent = message;
      submitBtn.style.backgroundColor = "#c0392b"; // Red error color
      submitBtn.style.color = "#ffffff";
      submitBtn.disabled = true;
      announce(message);

      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.style.backgroundColor = "";
        submitBtn.style.color = "";
      }, 3000);
      return;
    }

    submitBtn.textContent = "Sending...";
    submitBtn.disabled = true;
    announce("Sending your message...");

    // Use Web3Forms API to send actual email.
    const web3formsAccessKey = "0db6676d-dd71-4f32-a2f7-619e578dd97f";

    const formData = new FormData(contactForm);
    formData.append("access_key", web3formsAccessKey);

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      body: formData
    })
    .then(async (response) => {
      const json = await response.json();
      if (response.ok) {
        submitBtn.textContent = "Message Sent! ✓";
        submitBtn.style.backgroundColor = "#1e7e46"; // green success color (AA-contrast with white text)
        submitBtn.style.color = "#ffffff";
        contactForm.reset();
        announce("Message sent successfully.");

        // Enforce the submission cooldown timestamp on successful submission
        localStorage.setItem("portfolio-last-submit", Date.now());
      } else {
        console.error(json);
        submitBtn.textContent = "Error! Try again.";
        submitBtn.style.backgroundColor = "#c0392b"; // red error color
        submitBtn.style.color = "#ffffff";
        announce("There was an error sending your message. Please try again.");
      }
    })
    .catch((error) => {
      console.error(error);
      submitBtn.textContent = "Network Error!";
      submitBtn.style.backgroundColor = "#c0392b"; // red error color
      submitBtn.style.color = "#ffffff";
      announce("Network error. Please check your connection and try again.");
    })
    .finally(() => {
      // Restore button after 3 seconds
      setTimeout(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        submitBtn.style.backgroundColor = "";
        submitBtn.style.color = "";
      }, 3000);
    });
  });
}
