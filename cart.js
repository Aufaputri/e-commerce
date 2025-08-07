function updateCartDisplay() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const container = document.getElementById("cart-items");
  const subtotalElem = document.getElementById("subtotal");
  const totalElem = document.getElementById("total");
  const countElem = document.getElementById("cart-count");

  if (!container || !subtotalElem || !totalElem || !countElem) return;

  container.innerHTML = "";

  let subtotal = 0;
  let totalCount = 0;

  cart.forEach((item, index) => {
    if (item.selected === undefined) item.selected = true;

    if (item.selected) {
      subtotal += item.price * item.quantity;
      totalCount += item.quantity;
    }

    const itemDiv = document.createElement("div");
    itemDiv.className = "flex items-center gap-4 border-b pb-4";

    itemDiv.innerHTML = `
      <input type="checkbox" class="cart-checkbox" data-index="${index}" ${item.selected ? "checked" : ""}>
      <img src="${item.image}" alt="${item.name}" class="w-20 h-20 object-contain border p-2 rounded" />
      <div class="flex-1">
        <h3 class="font-semibold">${item.name}</h3>
        <p class="text-sm text-gray-600">$${item.price.toFixed(2)}</p>
        <div class="flex items-center mt-2 gap-2">
          <button class="px-2 py-1 bg-gray-200 rounded text-lg" data-action="decrease" data-index="${index}">−</button>
          <span class="px-3">${item.quantity}</span>
          <button class="px-2 py-1 bg-gray-200 rounded text-lg" data-action="increase" data-index="${index}">+</button>
          <button class="ml-4 text-red-500 text-sm" data-action="remove" data-index="${index}">Hapus</button>
        </div>
      </div>
    `;

    // Checkbox listener
    const checkbox = itemDiv.querySelector(".cart-checkbox");
    if (checkbox) {
      checkbox.addEventListener("change", (e) => {
        cart[index].selected = e.target.checked;
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCartDisplay();
      });
    }

    container.appendChild(itemDiv);
  });

  subtotalElem.textContent = `$${subtotal.toFixed(2)}`;
  totalElem.textContent = `$${subtotal.toFixed(2)}`;
  countElem.textContent = totalCount.toString();

  setupButtons();
}

function setupButtons() {
  const buttons = document.querySelectorAll("button[data-action]");
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  buttons.forEach(button => {
    const index = parseInt(button.dataset.index);
    const action = button.dataset.action;

    button.onclick = () => {
      if (!cart[index]) return;

      if (action === "increase") {
        cart[index].quantity++;
      } else if (action === "decrease") {
        cart[index].quantity = Math.max(1, cart[index].quantity - 1);
      } else if (action === "remove") {
        cart.splice(index, 1);
      }

      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartDisplay();
    };
  });
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartDisplay();

  const checkoutBtn = document.querySelector("button.bg-primary.w-full");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      const cart = JSON.parse(localStorage.getItem("cart")) || [];
      const selectedItems = cart.filter(item => item.selected);

      if (selectedItems.length === 0) {
        alert("Pilih setidaknya satu produk untuk checkout!");
        return;
      }

      sessionStorage.setItem("checkoutData", JSON.stringify(selectedItems));

      const remainingItems = cart.filter(item => !item.selected);
      localStorage.setItem("cart", JSON.stringify(remainingItems));

      window.location.href = "checkout.html";
    });
  }
});