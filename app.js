(function () {
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const closeButton = document.getElementById("close-card");
  const stage = document.getElementById("lightbox-stage");
  let lastTrigger = null;

  function openCard(button) {
    const card = button.closest(".card");
    const face = card && card.querySelector(".card-face");
    if (!button.dataset.src || button.disabled || (face && face.classList.contains("is-revealed"))) {
      return;
    }
    lastTrigger = button;
    lightboxImage.src = button.dataset.src;
    lightboxImage.alt = button.dataset.alt;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    closeButton.focus();
  }

  function closeCard() {
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "";
    document.body.style.overflow = "";
    if (lastTrigger) {
      lastTrigger.focus();
    }
  }

  function setAnswerVisible(card, visible) {
    const face = card.querySelector(".card-face");
    const photo = card.querySelector(".card-photo");
    const answer = card.querySelector(".card-answer");
    const name = card.querySelector(".answer-name");
    const toggle = card.querySelector(".answer-toggle");

    if (visible) {
      name.textContent = card.dataset.answer;
      answer.hidden = false;
      face.classList.add("is-revealed");
      photo.disabled = true;
      photo.setAttribute("aria-hidden", "true");
      photo.tabIndex = -1;
      toggle.hidden = true;
      toggle.setAttribute("aria-expanded", "true");
    } else {
      name.textContent = "";
      answer.hidden = true;
      face.classList.remove("is-revealed");
      photo.disabled = false;
      photo.removeAttribute("aria-hidden");
      photo.removeAttribute("tabindex");
      toggle.hidden = false;
      toggle.setAttribute("aria-expanded", "false");
    }
  }

  document.querySelectorAll(".card-photo").forEach(function (button) {
    button.addEventListener("click", function () {
      openCard(button);
    });
  });

  document.querySelectorAll(".card").forEach(function (card) {
    const toggle = card.querySelector(".answer-toggle");
    const hide = card.querySelector(".hide-answer");

    toggle.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      const revealed = toggle.getAttribute("aria-expanded") === "true";
      setAnswerVisible(card, !revealed);
    });

    hide.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      setAnswerVisible(card, false);
      toggle.focus();
    });
  });

  closeButton.addEventListener("click", closeCard);

  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox || event.target === stage) {
      closeCard();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !lightbox.hidden) {
      closeCard();
    }
  });
})();
