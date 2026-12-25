(function () {
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const closeButton = document.getElementById("close-card");
  const stage = document.getElementById("lightbox-stage");
  let lastTrigger = null;

  function openCard(button) {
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
    const answer = card.querySelector(".card-answer");
    const name = card.querySelector(".answer-name");
    const toggle = card.querySelector(".answer-toggle");

    if (visible) {
      name.textContent = card.dataset.answer;
      answer.hidden = false;
      face.classList.add("is-revealed");
      toggle.setAttribute("aria-expanded", "true");
    } else {
      name.textContent = "";
      answer.hidden = true;
      face.classList.remove("is-revealed");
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
