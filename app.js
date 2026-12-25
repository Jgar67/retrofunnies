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

  document.querySelectorAll(".card").forEach(function (button) {
    button.addEventListener("click", function () {
      openCard(button);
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
