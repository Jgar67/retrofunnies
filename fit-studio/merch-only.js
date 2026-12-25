(function () {
  const HIDDEN_TABS = new Set([
    "Body",
    "Hair",
    "Facial Hair",
    "Wigs",
    "Beauty",
    "Accessories",
    "Footwear",
  ]);
  const HIDDEN_ITEMS = new Set([
    "Saved by Grace trucker",
    "Juneteenth cap",
    "GRACE",
    "TRUST",
    "JESUS",
    "Saved by Grace",
    "STG",
    "FAITH",
    "MAMA",
  ]);
  const KEEP_TABS = new Set(["Clothing", "Headwear"]);
  const HIDDEN_ACTIONS = new Set(["My Looks", "Save My Look"]);

  function labelOf(el) {
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  function hide(el) {
    if (!el || el.dataset.rfMerchHidden === "1") return;
    el.dataset.rfMerchHidden = "1";
    el.hidden = true;
    el.style.setProperty("display", "none", "important");
    el.setAttribute("aria-hidden", "true");
    el.tabIndex = -1;
  }

  function apply() {
    const buttons = Array.from(document.querySelectorAll("button"));
    let clothingTab = null;
    let hiddenTabPressed = false;

    buttons.forEach((btn) => {
      const label = labelOf(btn);
      if (KEEP_TABS.has(label) && label === "Clothing") clothingTab = btn;
      if (HIDDEN_TABS.has(label) || HIDDEN_ITEMS.has(label) || HIDDEN_ACTIONS.has(label)) {
        if ((HIDDEN_TABS.has(label) || label === "My Looks") && btn.getAttribute("aria-pressed") === "true") {
          hiddenTabPressed = true;
        }
        hide(btn);
      }
    });

    document.querySelectorAll("h2").forEach((heading) => {
      if (labelOf(heading) === "PERSONAL APPEARANCE") {
        heading.textContent = "MERCHANDISE";
      }
    });

    document.querySelectorAll("p, span, div").forEach((el) => {
      if (el.children.length) return;
      const text = el.textContent || "";
      if (!text.includes("Buzz cut") && !text.includes("FS-H-") && !text.includes("Each studio shows its own plate")) {
        return;
      }
      el.textContent = text
        .replace(/ · Buzz cut · FS-H-\d+/g, "")
        .replace(
          "Each studio shows its own plate. Selections stay on this avatar when you change studios.",
          "The preview updates with the selected piece."
        );
    });

    if (hiddenTabPressed && clothingTab) clothingTab.click();
  }

  const observer = new MutationObserver(apply);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["aria-pressed"],
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
