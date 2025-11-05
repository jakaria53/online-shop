// script.js - Search + Cart (updated: show/hide parent category containers)
document.addEventListener("DOMContentLoaded", () => {
  console.log("script.js loaded — DOMContentLoaded fired.");

  const allCardsSelector = ".product, .pbox"; // card selectors
  const productContainers = {
    productPartParents: Array.from(document.querySelectorAll(".div1, .div2, .div3, .div4, .div5, .div6")),
    homeBoxParents: Array.from(document.querySelectorAll(".box1, .box2, .box3, .box4, .box5, .box6"))
  };

  // ---------- Add to Cart Logic ----------
  const addButtons = document.querySelectorAll(".add-to-cart");
  console.log("addButtons found:", addButtons.length);

  if (addButtons.length > 0) {
    addButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const product = e.target.closest(".product, .pbox");
        if (!product) return;
        const titleEl = product.querySelector("h3");
        const title = titleEl ? titleEl.innerText.trim() : "Untitled";
        const priceEl = product.querySelector("h4");
        const priceText = priceEl ? priceEl.innerText : "";
        const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;

        let cart = JSON.parse(sessionStorage.getItem("cart")) || [];
        cart.push({ title, price });
        sessionStorage.setItem("cart", JSON.stringify(cart));
        updateCartCount();
        alert(`${title} added to cart!`);
      });
    });
  }

  // ---------- Show Cart Page ----------
  const cartList = document.getElementById("cartList");
  const totalPriceElem = document.getElementById("totalPrice");

  if (cartList && totalPriceElem) {
    let cart = JSON.parse(sessionStorage.getItem("cart")) || [];
    cartList.innerHTML = "";
    let total = 0;

    if (cart.length === 0) {
      cartList.innerHTML = "<p>Your cart is empty!</p>";
    } else {
      cart.forEach((item, index) => {
        const li = document.createElement("li");
        li.className = "cart-item";
        li.innerHTML = `<span class="cart-title">${escapeHtml(item.title)}</span> <strong>৳${item.price}</strong>`;
        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove";
        removeBtn.classList.add("remove-btn");
        removeBtn.dataset.index = index;
        removeBtn.addEventListener("click", () => {
          cart.splice(index, 1);
          sessionStorage.setItem("cart", JSON.stringify(cart));
          location.reload();
        });
        li.appendChild(removeBtn);
        cartList.appendChild(li);
        total += item.price;
      });
    }
    totalPriceElem.textContent = `Total: ৳${total}`;
  }

  // ---------- Cart Count Update ----------
  const cartCountElem = document.getElementById("cartCount");
  function updateCartCount() {
    const cart = JSON.parse(sessionStorage.getItem("cart")) || [];
    if (cartCountElem) cartCountElem.textContent = cart.length;
  }
  updateCartCount();

  // ---------- Confirm Order & Back Buttons ----------
  const confirmBtn = document.getElementById("confirmBtn");
  const backBtn = document.getElementById("backBtn");
  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to confirm this order?")) {
        alert("✅ Order confirmed!");
        sessionStorage.removeItem("cart");
        location.reload();
      }
    });
  }
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      window.history.back();
    });
  }

  // ---------- Product Search System (show/hide parents) ----------
  const searchInput = document.getElementById("searchBox");
  const searchBtn = document.querySelector(".search-box button");

  function collectCards() {
    return Array.from(document.querySelectorAll(allCardsSelector)).map(el => {
      const h3 = el.querySelector("h3");
      const title = h3 ? h3.innerText.trim() : (el.dataset.title || "");
      return { element: el, titleRaw: title, titleLower: title.toLowerCase() };
    });
  }

  function resetVisibility() {
    // show all cards and parents
    document.querySelectorAll(allCardsSelector).forEach(el => el.style.display = "");
    productContainers.productPartParents.forEach(p => p.style.display = "");
    productContainers.homeBoxParents.forEach(p => p.style.display = "");
    const nr = document.getElementById("noSearchResult");
    if (nr) nr.remove();
  }

  function showNoResult(q) {
    // hide cards & parents then show a message
    document.querySelectorAll(allCardsSelector).forEach(el => el.style.display = "none");
    productContainers.productPartParents.forEach(p => p.style.display = "none");
    productContainers.homeBoxParents.forEach(p => p.style.display = "none");

    let nr = document.getElementById("noSearchResult");
    if (!nr) {
      nr = document.createElement("div");
      nr.id = "noSearchResult";
      nr.style.textAlign = "center";
      nr.style.padding = "18px";
      nr.style.color = "#666";
      nr.style.fontSize = "16px";
      const home = document.querySelector('.home') || document.body;
      home.insertBefore(nr, home.firstChild);
    }
    nr.textContent = `No products found for "${q}"`;
  }

  function updateParentsVisibility() {
    // for each productPart parent (.div1..), if it contains any visible .product => show parent, else hide
    productContainers.productPartParents.forEach(parent => {
      const visibleChild = Array.from(parent.querySelectorAll(".product")).some(ch => {
        return ch.style.display !== "none";
      });
      parent.style.display = visibleChild ? "" : "none";
    });
    // same for home boxes (.box1..)
    productContainers.homeBoxParents.forEach(parent => {
      const visibleChild = Array.from(parent.querySelectorAll(".pbox")).some(ch => {
        return ch.style.display !== "none";
      });
      parent.style.display = visibleChild ? "" : "none";
    });
  }

  function doSearch(rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) {
      resetVisibility();
      return;
    }

    const cards = collectCards();
    if (cards.length === 0) {
      console.warn("doSearch: no product/pbox cards found.");
      return;
    }

    // find matches by substring (includes)
    const matches = cards.filter(c => c.titleLower.includes(q)).map(c => c.element);

    if (matches.length > 0) {
      // hide all first
      document.querySelectorAll(allCardsSelector).forEach(el => el.style.display = "none");
      // show only matched cards
      matches.forEach(el => el.style.display = "");
      // update parent containers: show only parents that contain visible children
      updateParentsVisibility();
      // remove any previous 'no result' message
      const nr = document.getElementById("noSearchResult");
      if (nr) nr.remove();
    } else {
      showNoResult(rawQuery);
    }
  }

  if (searchInput) {
    // Enter key triggers search
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        doSearch(searchInput.value);
      } else if (e.key === "Escape") {
        searchInput.value = "";
        resetVisibility();
      }
    });

    // live search (debounced)
    let timer = null;
    searchInput.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        doSearch(searchInput.value);
      }, 200);
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (searchInput) doSearch(searchInput.value);
    });
  }

  // helper to escape HTML (used earlier)
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

});
