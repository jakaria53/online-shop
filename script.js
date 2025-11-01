document.addEventListener("DOMContentLoaded", () => {

  // ---------- Add to Cart Logic ----------
  const addButtons = document.querySelectorAll(".add-to-cart");

  if (addButtons.length > 0) {
    addButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const product = e.target.closest(".product");
        const title = product.querySelector("h3").innerText.trim();
        const priceText = product.querySelector("h4")
          ? product.querySelector("h4").innerText
          : "price:0 tk";

        // Extract numeric value from "price:300 tk"
        const price = parseFloat(priceText.replace(/[^0-9.]/g, "")) || 0;

        // Get previous cart from sessionStorage
        let cart = JSON.parse(sessionStorage.getItem("cart")) || [];

        // Add new product
        cart.push({ title, price });

        // Save updated cart
        sessionStorage.setItem("cart", JSON.stringify(cart));

        // Update cart count
        updateCartCount();

        // Optional feedback
        alert(`${title} added to cart!`);
      });
    });
  }

  // ---------- Show Cart Page ----------
  const cartList = document.getElementById("cartList");
  const totalPriceElem = document.getElementById("totalPrice");

  if (cartList && totalPriceElem) {
    let cart = JSON.parse(sessionStorage.getItem("cart")) || [];
    let total = 0;

    // Empty cart message
    if (cart.length === 0) {
      const emptyMsg = document.createElement("p");
      emptyMsg.textContent = "Your cart is empty!";
      cartList.appendChild(emptyMsg);
    } else {
      // Show each item
      cart.forEach((item, index) => {
        const li = document.createElement("li");
        li.textContent = `${item.title} - ৳${item.price}`;

        // Remove button
        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove";
        removeBtn.classList.add("remove-btn");
        removeBtn.dataset.index = index;

        removeBtn.addEventListener("click", () => {
          cart.splice(index, 1);
          sessionStorage.setItem("cart", JSON.stringify(cart));
          location.reload(); // Refresh to update list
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

  // Update count on every page load
  updateCartCount();

  // ---------- Confirm Order & Back Buttons ----------
  const confirmBtn = document.getElementById("confirmBtn");
  const backBtn = document.getElementById("backBtn");

  if (confirmBtn) {
    confirmBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to confirm this order?")) {
        alert("✅ Order confirmed!");
        sessionStorage.removeItem("cart"); // Clear cart
        location.reload();
      }
    });
  }

  if (backBtn) {
    backBtn.addEventListener("click", () => {
      window.history.back();
    });
  }
});
