(function () {
  const EMPTY_IMAGE = "placeholders/empty.svg";
  const CART_KEY = "retro-funnies-cart-v1";

  const COLLECTIONS = [
    {
      id: "bucket-caps",
      label: "Bucket Caps",
      blurb: "Bucket caps with the Retro Funnies™ wordmark, in black, navy, cobalt, sky blue, white, khaki, olive, pink, and camo.",
      products: [
        cap("cap-black", "Black", "#1a1a1a"),
        cap("cap-navy", "Navy", "#1b2a4a"),
        cap("cap-cobalt-blue", "Cobalt Blue", "#1e4fd6"),
        cap("cap-sky-blue", "Sky Blue", "#7eb8da"),
        cap("cap-white", "White", "#f2f2f2"),
        cap("cap-khaki-tan", "Khaki Tan", "#c4a574"),
        cap("cap-olive-green", "Olive Green", "#4a5d3a"),
        cap("cap-pink", "Pink", "#e8a4b8"),
        cap("cap-camo-green", "Camo Green", "#3d4f2f", "Woodland camo twill"),
        cap("cap-camo-woodland", "Camo Woodland", "#5c4a32", "Woodland camo twill"),
      ],
    },
    {
      id: "hats",
      label: "Hats",
      blurb: "Trucker caps with the Retro Funnies™ wordmark, in sky blue, olive green, and khaki tan.",
      products: [
        hat("hat-sky-blue", "Sky Blue", "#7eb8da"),
        hat("hat-olive-green", "Olive Green", "#4a5d3a"),
        hat("hat-khaki-tan", "Khaki Tan", "#c4a574"),
      ],
    },
    {
      id: "hoodies",
      label: "Hoodies",
      blurb: "Midweight fleece hoodies with the Retro Funnies™ wordmark on the chest.",
      products: [
        apparel({
          id: "store-hoodies-default",
          title: "Retro Funnies Fleece Hoodie",
          excerpt: "Black fleece hoodie with the Retro Funnies™ wordmark on the chest.",
          price: 138,
          format: "Unisex XS–XXL",
          imagePrefix: "hoodie",
          views: ["front", "left", "back", "detail", "lifestyle"],
        }),
      ],
    },
    {
      id: "polos",
      label: "Shirts",
      blurb: "Cotton shirts with the Retro Funnies™ wordmark on the chest.",
      products: [
        apparel({
          id: "store-polos-default",
          title: "Retro Funnies Shirt",
          excerpt: "Black cotton shirt with the Retro Funnies™ wordmark on the chest.",
          price: 92,
          format: "Unisex S–XL",
          imagePrefix: "shirt",
          views: ["front", "left", "back", "detail"],
        }),
      ],
    },
  ];

  function cap(id, colorName, colorHex, material) {
    return {
      id: "store-bucket-caps-" + id,
      title: "Bucket Caps — " + colorName,
      excerpt: colorName + " · Retro Funnies™ bucket cap · " + (material || "Cotton twill · one size"),
      price: 48,
      license: "Ready to ship",
      format: "One size · adjustable sweatband",
      colorHex: colorHex,
      images: [{ id: id + "-front", url: "store-products/" + id + "-front.jpg", alt: "Retro Funnies bucket cap — " + colorName, viewType: "front" }],
    };
  }

  function hat(id, colorName, colorHex) {
    return {
      id: "store-hats-" + id,
      title: "Hats — " + colorName,
      excerpt: colorName + " · Retro Funnies™ trucker cap · Laser-cut vent panels · snapback · one size",
      price: 68,
      license: "Ready to ship",
      format: "One size · snapback",
      colorHex: colorHex,
      images: [
        { id: id + "-front", url: "store-products/" + id + "-front.jpg", alt: "Retro Funnies hat — " + colorName + " — front", viewType: "front" },
        { id: id + "-back", url: "store-products/" + id + "-back.jpg", alt: "Retro Funnies hat — " + colorName + " — back", viewType: "back" },
      ],
    };
  }

  function apparel(item) {
    return {
      id: item.id,
      title: item.title,
      excerpt: item.excerpt,
      price: item.price,
      license: "Ready to ship",
      format: item.format,
      images: item.views.map(function (view, index) {
        return {
          id: item.id + "-" + view,
          url: "store-products/" + item.imagePrefix + "-" + view + ".jpg",
          alt: item.title + " — " + view,
          viewType: view,
          isPrimary: index === 0,
        };
      }),
    };
  }

  function money(amount) {
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(amount);
    } catch (err) {
      return "$" + Number(amount).toFixed(2);
    }
  }

  function queryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function allProducts() {
    return COLLECTIONS.reduce(function (list, collection) {
      return list.concat(collection.products.map(function (product) {
        return Object.assign({ collectionId: collection.id, collectionLabel: collection.label }, product);
      }));
    }, []);
  }

  function findProduct(id) {
    return allProducts().find(function (product) {
      return product.id === id;
    });
  }

  function findCollection(id) {
    return COLLECTIONS.find(function (collection) {
      return collection.id === id;
    });
  }

  function readCart() {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeCart(items) {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  }

  const cart = {
    items: readCart(),
    open: false,
    checkoutOpen: false,
    checkoutStep: "review",
    checkoutItems: [],
  };

  function cartCount() {
    return cart.items.reduce(function (sum, item) {
      return sum + item.quantity;
    }, 0);
  }

  function cartTotal() {
    return cart.items.reduce(function (sum, item) {
      return sum + item.price * item.quantity;
    }, 0);
  }

  function persistCart() {
    writeCart(cart.items);
    renderCartChrome();
  }

  function addToCart(product) {
    const existing = cart.items.find(function (item) {
      return item.id === product.id;
    });
    if (existing) {
      existing.quantity = Math.min(999, existing.quantity + 1);
    } else {
      cart.items.push({
        id: product.id,
        title: product.title,
        price: product.price,
        quantity: 1,
        imageUrl: (product.images[0] && product.images[0].url) || EMPTY_IMAGE,
        format: product.format,
        license: product.license,
      });
    }
    cart.open = true;
    persistCart();
  }

  function setQuantity(id, quantity) {
    if (quantity < 1) {
      cart.items = cart.items.filter(function (item) {
        return item.id !== id;
      });
    } else {
      cart.items = cart.items.map(function (item) {
        return item.id === id ? Object.assign({}, item, { quantity: Math.min(999, quantity) }) : item;
      });
    }
    persistCart();
  }

  function mountCartRoot() {
    const root = document.getElementById("store-cart-root");
    if (!root || root.dataset.ready === "true") return;
    root.dataset.ready = "true";
    root.innerHTML =
      '<button class="cart-float" type="button" id="cart-open" aria-label="Open cart">' +
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 12.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61l1.62-9.39H5"/></svg>' +
      '<span class="cart-badge" id="cart-badge" hidden>0</span></button>' +
      '<div class="cart-overlay" id="cart-overlay" hidden>' +
      '<aside class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">' +
      '<div class="cart-head"><div><p class="store-eyebrow">Retro Funnies™</p><h2 id="cart-title">Your cart</h2></div>' +
      '<button class="cart-close" type="button" id="cart-close" aria-label="Close cart">×</button></div>' +
      '<div class="cart-lines" id="cart-lines"></div>' +
      '<div class="cart-foot">' +
      '<div class="cart-row"><span>Subtotal</span><span id="cart-subtotal">$0.00</span></div>' +
      '<div class="cart-row"><strong>Total</strong><strong id="cart-total">$0.00</strong></div>' +
      '<button class="store-btn" type="button" id="cart-clear">Clear cart</button>' +
      '<button class="store-btn store-btn-primary" type="button" id="cart-checkout">Checkout · Buy now</button>' +
      '<p class="cart-note">Demo checkout only. No payment is taken.</p>' +
      "</div></aside></div>" +
      '<div class="checkout-mask" id="checkout-mask" hidden>' +
      '<div class="checkout-panel" role="dialog" aria-modal="true" aria-labelledby="checkout-title">' +
      '<div id="checkout-review">' +
      '<p class="store-eyebrow">Store checkout</p>' +
      '<h2 id="checkout-title">Demo checkout</h2>' +
      "<p>This checkout is a demonstration. No payment processor is connected, and no card is charged.</p>" +
      '<div class="checkout-list" id="checkout-lines"></div>' +
      '<div class="checkout-actions">' +
      '<button class="store-btn" type="button" id="checkout-back">Return to browsing</button>' +
      '<button class="store-btn store-btn-primary" type="button" id="checkout-complete">Demo · Test Purchase Complete</button>' +
      "</div></div>" +
      '<div id="checkout-success" hidden>' +
      '<p class="store-eyebrow">Thank you · Demo</p>' +
      '<h2>Demo purchase complete</h2>' +
      "<p>This simulated purchase clears the cart so you can try the store again. No payment was taken.</p>" +
      '<div class="checkout-list" id="checkout-success-lines"></div>' +
      '<div class="checkout-actions">' +
      '<button class="store-btn store-btn-primary" type="button" id="checkout-finalize">Close &amp; finalize demo</button>' +
      '<button class="store-btn" type="button" id="checkout-review-again">Back to review</button>' +
      "</div></div></div></div>";

    document.getElementById("cart-open").addEventListener("click", function () {
      cart.open = true;
      renderCartChrome();
    });
    document.getElementById("cart-close").addEventListener("click", closeCart);
    document.getElementById("cart-overlay").addEventListener("click", function (event) {
      if (event.target.id === "cart-overlay") closeCart();
    });
    document.getElementById("cart-clear").addEventListener("click", function () {
      cart.items = [];
      persistCart();
    });
    document.getElementById("cart-checkout").addEventListener("click", function () {
      if (!cart.items.length) return;
      cart.checkoutItems = cart.items.map(function (item) {
        return Object.assign({}, item);
      });
      cart.checkoutStep = "review";
      cart.checkoutOpen = true;
      cart.open = false;
      renderCartChrome();
    });
    document.getElementById("checkout-back").addEventListener("click", closeCheckout);
    document.getElementById("checkout-complete").addEventListener("click", function () {
      cart.checkoutStep = "success";
      renderCartChrome();
    });
    document.getElementById("checkout-review-again").addEventListener("click", function () {
      cart.checkoutStep = "review";
      renderCartChrome();
    });
    document.getElementById("checkout-finalize").addEventListener("click", function () {
      cart.items = [];
      persistCart();
      closeCheckout();
    });
    document.getElementById("checkout-mask").addEventListener("click", function (event) {
      if (event.target.id === "checkout-mask") closeCheckout();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (cart.checkoutOpen) closeCheckout();
      else if (cart.open) closeCart();
    });
  }

  function closeCart() {
    cart.open = false;
    renderCartChrome();
  }

  function closeCheckout() {
    cart.checkoutOpen = false;
    cart.checkoutItems = [];
    renderCartChrome();
  }

  function renderCartChrome() {
    mountCartRoot();
    const badge = document.getElementById("cart-badge");
    const count = cartCount();
    badge.hidden = count === 0;
    badge.textContent = count > 99 ? "99+" : String(count);
    document.getElementById("cart-open").setAttribute("aria-label", "Open cart with " + count + " items");

    const overlay = document.getElementById("cart-overlay");
    overlay.hidden = !cart.open;
    const lines = document.getElementById("cart-lines");
    if (!cart.items.length) {
      lines.innerHTML = '<p class="store-empty">Your cart is empty. Add a piece from a collection.</p>';
    } else {
      lines.innerHTML = cart.items
        .map(function (item) {
          return (
            '<article class="cart-line">' +
            '<div class="cart-thumb"><img src="' +
            escapeAttr(item.imageUrl || EMPTY_IMAGE) +
            '" alt=""></div>' +
            "<div><h3>" +
            escapeHtml(item.title) +
            "</h3><p>" +
            escapeHtml([item.format, item.license].filter(Boolean).join(" · ")) +
            '</p><div class="store-qty">' +
            '<button type="button" data-qty="' +
            escapeAttr(item.id) +
            '" data-delta="-1" aria-label="Decrease quantity for ' +
            escapeAttr(item.title) +
            '">–</button>' +
            "<span>" +
            item.quantity +
            "</span>" +
            '<button type="button" data-qty="' +
            escapeAttr(item.id) +
            '" data-delta="1" aria-label="Increase quantity for ' +
            escapeAttr(item.title) +
            '">+</button>' +
            "<strong>" +
            money(item.price * item.quantity) +
            "</strong></div>" +
            '<button class="cart-remove" type="button" data-remove="' +
            escapeAttr(item.id) +
            '">Remove</button></div></article>'
          );
        })
        .join("");
    }

    lines.querySelectorAll("[data-qty]").forEach(function (button) {
      button.addEventListener("click", function () {
        const id = button.getAttribute("data-qty");
        const delta = Number(button.getAttribute("data-delta"));
        const current = cart.items.find(function (item) {
          return item.id === id;
        });
        if (current) setQuantity(id, current.quantity + delta);
      });
    });
    lines.querySelectorAll("[data-remove]").forEach(function (button) {
      button.addEventListener("click", function () {
        setQuantity(button.getAttribute("data-remove"), 0);
      });
    });

    document.getElementById("cart-subtotal").textContent = money(cartTotal());
    document.getElementById("cart-total").textContent = money(cartTotal());
    document.getElementById("cart-clear").disabled = !cart.items.length;
    document.getElementById("cart-checkout").disabled = !cart.items.length;

    const mask = document.getElementById("checkout-mask");
    mask.hidden = !cart.checkoutOpen;
    document.getElementById("checkout-review").hidden = cart.checkoutStep !== "review";
    document.getElementById("checkout-success").hidden = cart.checkoutStep !== "success";
    fillCheckoutList("checkout-lines", cart.checkoutItems);
    fillCheckoutList("checkout-success-lines", cart.checkoutItems, true);
    document.body.style.overflow = cart.open || cart.checkoutOpen ? "hidden" : "";
  }

  function fillCheckoutList(id, items, success) {
    const total = items.reduce(function (sum, item) {
      return sum + item.price * item.quantity;
    }, 0);
    const node = document.getElementById(id);
    node.innerHTML =
      items
        .map(function (item) {
          return (
            '<div class="checkout-line"><span>' +
            escapeHtml(item.title) +
            " ×" +
            item.quantity +
            "</span><strong>" +
            money(item.price * item.quantity) +
            "</strong></div>"
          );
        })
        .join("") +
      '<div class="checkout-line"><strong>' +
      (success ? "Demo total" : "Estimated total") +
      "</strong><strong>" +
      money(total) +
      "</strong></div>";
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/'/g, "&#39;");
  }

  function galleryMarkup(product, mode) {
    const images = product.images || [];
    const front = images.find(function (image) {
      return image.viewType === "front";
    });
    const back = images.find(function (image) {
      return image.viewType === "back";
    });
    const frontBack = images.length === 2 && front && back;
    const primary = images[0] || { url: EMPTY_IMAGE, alt: product.title };

    if (frontBack) {
      return (
        '<div class="product-gallery-view" data-gallery="' +
        escapeAttr(product.id) +
        '">' +
        '<img src="' +
        escapeAttr(front.url) +
        '" alt="' +
        escapeAttr(front.alt) +
        '" data-view="front">' +
        '<img src="' +
        escapeAttr(back.url) +
        '" alt="' +
        escapeAttr(back.alt) +
        '" data-view="back" hidden>' +
        '<div class="view-toggle-row" role="group" aria-label="' +
        escapeAttr(product.title) +
        ' view">' +
        '<button class="view-toggle" type="button" data-show="front" aria-pressed="true">Front</button>' +
        '<button class="view-toggle" type="button" data-show="back" aria-pressed="false">Back</button>' +
        "</div></div>"
      );
    }

    if (mode === "full" && images.length > 1) {
      return (
        '<div class="product-gallery-view" data-gallery="' +
        escapeAttr(product.id) +
        '">' +
        '<img src="' +
        escapeAttr(primary.url) +
        '" alt="' +
        escapeAttr(primary.alt || product.title) +
        '" data-active-image>' +
        '<div class="gallery-thumbs">' +
        images
          .map(function (image, index) {
            return (
              '<button class="gallery-thumb" type="button" data-thumb="' +
              index +
              '" aria-current="' +
              (index === 0 ? "true" : "false") +
              '" aria-label="' +
              escapeAttr(image.alt || product.title) +
              '"><img src="' +
              escapeAttr(image.url) +
              '" alt=""></button>'
            );
          })
          .join("") +
        "</div></div>"
      );
    }

    return (
      '<img src="' +
      escapeAttr(primary.url) +
      '" alt="' +
      escapeAttr(primary.alt || product.title) +
      '">'
    );
  }

  function bindGalleries(root) {
    root.querySelectorAll("[data-gallery]").forEach(function (gallery) {
      gallery.querySelectorAll("[data-show]").forEach(function (button) {
        button.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          const view = button.getAttribute("data-show");
          gallery.querySelectorAll("img[data-view]").forEach(function (image) {
            image.hidden = image.getAttribute("data-view") !== view;
          });
          gallery.querySelectorAll("[data-show]").forEach(function (toggle) {
            toggle.setAttribute("aria-pressed", toggle.getAttribute("data-show") === view ? "true" : "false");
          });
        });
      });
      const thumbs = gallery.querySelectorAll("[data-thumb]");
      const active = gallery.querySelector("[data-active-image]");
      thumbs.forEach(function (thumb) {
        thumb.addEventListener("click", function () {
          const index = Number(thumb.getAttribute("data-thumb"));
          const img = thumb.querySelector("img");
          if (active && img) {
            active.src = img.src;
          }
          thumbs.forEach(function (other) {
            other.setAttribute("aria-current", other === thumb ? "true" : "false");
          });
        });
      });
    });
  }

  function renderStore() {
    const intro = document.getElementById("store-intro");
    const featured = document.getElementById("store-featured");
    if (!intro || !featured) return;

    const categoryId = queryParam("category");
    const collection = categoryId ? findCollection(categoryId) : null;
    const collectionsNode = document.getElementById("store-collections");
    collectionsNode.innerHTML = COLLECTIONS.map(function (entry) {
      const preview = (entry.products[0] && entry.products[0].images[0] && entry.products[0].images[0].url) || EMPTY_IMAGE;
      const count = entry.products.length;
      return (
        "<li><button class=\"store-collection\" type=\"button\" data-collection=\"" +
        escapeAttr(entry.id) +
        '"><img src="' +
        escapeAttr(preview) +
        '" alt=""><span class="store-collection-body"><span class="store-collection-label">' +
        escapeHtml(entry.label) +
        '</span><span class="store-collection-blurb">' +
        escapeHtml(entry.blurb) +
        '</span><span class="store-collection-cta">' +
        (count === 1 ? "1 featured item" : count + " featured items") +
        " →</span></span></button></li>"
      );
    }).join("");

    collectionsNode.querySelectorAll("[data-collection]").forEach(function (button) {
      button.addEventListener("click", function () {
        window.location.href = "store.html?category=" + encodeURIComponent(button.getAttribute("data-collection"));
      });
    });

    if (!collection) {
      intro.hidden = false;
      featured.hidden = true;
      document.getElementById("store-deck").textContent =
        "Bucket caps, hats, hoodies, and shirts with the Retro Funnies™ wordmark. Pick a collection, view a product, and add it to your cart.";
      document.title = "Store · Retro Funnies™";
      return;
    }

    intro.hidden = true;
    featured.hidden = false;
    document.getElementById("store-featured-heading").textContent = collection.label;
    document.getElementById("store-deck").textContent =
      "Featured " + collection.label.toLowerCase() + ". View a product or add it to your cart.";
    document.title = collection.label + " · Store · Retro Funnies™";
    document.querySelector(".store-back").href = "store.html";

    const grid = document.getElementById("store-grid");
    const empty = document.getElementById("store-empty");
    if (!collection.products.length) {
      grid.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    grid.innerHTML = collection.products
      .map(function (product) {
        const detail = "product.html?id=" + encodeURIComponent(product.id);
        return (
          '<article class="store-card">' +
          '<div class="store-card-media">' +
          galleryMarkup(product, "compact") +
          "</div>" +
          '<div class="store-card-body">' +
          '<div class="store-title-row">' +
          (product.colorHex
            ? '<span class="color-swatch" style="background:' + escapeAttr(product.colorHex) + '" aria-hidden="true"></span>'
            : "") +
          "<h3><a class=\"store-title-link\" href=\"" +
          detail +
          '">' +
          escapeHtml(product.title) +
          "</a></h3></div>" +
          "<p>" +
          escapeHtml(product.excerpt) +
          "</p>" +
          '<p class="store-meta">' +
          escapeHtml([product.license, product.format].filter(Boolean).join(" · ")) +
          "</p>" +
          '<div class="store-card-footer"><p class="store-price">' +
          money(product.price) +
          '</p><div class="store-card-actions">' +
          '<a class="store-btn" href="' +
          detail +
          '">View product</a>' +
          '<button class="store-btn store-btn-primary" type="button" data-add="' +
          escapeAttr(product.id) +
          '">Add to Cart</button>' +
          "</div></div></div></article>"
        );
      })
      .join("");

    bindGalleries(grid);
    grid.querySelectorAll("[data-add]").forEach(function (button) {
      button.addEventListener("click", function () {
        const product = findProduct(button.getAttribute("data-add"));
        if (product) addToCart(product);
      });
    });
  }

  function renderProduct() {
    const detail = document.getElementById("product-detail");
    const missing = document.getElementById("product-missing");
    if (!detail || !missing) return;

    const product = findProduct(queryParam("id") || "");
    if (!product) {
      missing.hidden = false;
      detail.hidden = true;
      document.title = "Product · Retro Funnies™";
      return;
    }

    missing.hidden = true;
    detail.hidden = false;
    document.title = product.title + " · Retro Funnies™";
    document.getElementById("product-back").href = "store.html?category=" + encodeURIComponent(product.collectionId);
    document.getElementById("product-category").textContent = product.collectionLabel;
    document.getElementById("product-title").textContent = product.title;
    document.getElementById("product-excerpt").textContent = product.excerpt;
    document.getElementById("product-price").textContent = money(product.price);
    document.getElementById("product-specs").innerHTML = [product.license, product.format]
      .filter(Boolean)
      .map(function (line) {
        return "<li>" + escapeHtml(line) + "</li>";
      })
      .join("");
    const gallery = document.getElementById("product-gallery");
    gallery.innerHTML = galleryMarkup(product, "full");
    bindGalleries(gallery);
    document.getElementById("product-add").onclick = function () {
      addToCart(product);
    };
  }

  mountCartRoot();
  renderCartChrome();
  renderStore();
  renderProduct();
})();
