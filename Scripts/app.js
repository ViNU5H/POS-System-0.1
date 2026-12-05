// ==========================================
// 1. PRODUCT DATA
// ==========================================

// Change these products and prices to match your shop.
const products = [
  { id: 1, name: "Burger", price: 850 },
  { id: 2, name: "Pizza", price: 1200 },
  { id: 3, name: "French Fries", price: 450 },
  { id: 4, name: "Soft Drink", price: 250 },
  { id: 5, name: "Chicken Wrap", price: 700 },
  { id: 6, name: "Ice Cream", price: 350 },
];

// Store the current customer's selected products.
const savedCart = localStorage.getItem("simple-pos-cart");

let cart = savedCart ? JSON.parse(savedCart) : [];

// Example tax rate: 0.05 means 5%.
const taxRate = 0.05;

// ==========================================
// 2. GET HTML ELEMENTS
// ==========================================

const productList = document.getElementById("product-list");
const cartList = document.getElementById("cart-list");

const subtotalElement = document.getElementById("subtotal");
const taxElement = document.getElementById("tax");
const totalElement = document.getElementById("total");

const clearCartButton = document.getElementById("clear-cart-btn");
const checkoutButton = document.getElementById("checkout-btn");

const receipt = document.getElementById("receipt");
const receiptDate = document.getElementById("receipt-date");
const receiptItems = document.getElementById("receipt-items");
const receiptSubtotal = document.getElementById("receipt-subtotal");
const receiptTax = document.getElementById("receipt-tax");
const receiptTotal = document.getElementById("receipt-total");
const printReceiptButton = document.getElementById("print-receipt-btn");

// ==========================================
// 3. HELPER FUNCTIONS
// ==========================================

// Display a number as a rupee amount with two decimal places.
function formatMoney(amount) {
  return `Rs. ${amount.toFixed(2)}`;
}

// Calculate the current cart's subtotal, tax, and total.
function calculateTotals() {
  const subtotal = cart.reduce(function (sum, item) {
    return sum + item.price * item.quantity;
  }, 0);

  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  return {
    subtotal: subtotal,
    tax: tax,
    total: total,
  };
}

// ==========================================
// 4. DISPLAY PRODUCTS
// ==========================================

function displayProducts() {
  // Clear existing buttons before creating them again.
  productList.innerHTML = "";

  products.forEach(function (product) {
    const button = document.createElement("button");

    button.type = "button";

    button.className =
      "rounded-lg border border-slate-200 p-4 text-left transition hover:border-blue-500 hover:bg-blue-50";

    button.innerHTML = `
      <p class="font-semibold text-slate-800">${product.name}</p>
      <p class="mt-1 text-sm text-blue-600">
        ${formatMoney(product.price)}
      </p>
    `;

    button.addEventListener("click", function () {
      addToCart(product);
    });

    productList.appendChild(button);
  });
}

// ==========================================
// 5. CART ACTIONS
// ==========================================

function addToCart(product) {
  // Check whether this product is already in the cart.
  const existingItem = cart.find(function (item) {
    return item.id === product.id;
  });

  if (existingItem) {
    // Add one more if the product is already in the cart.
    existingItem.quantity += 1;
  } else {
    // Add a new cart item if it is not already there.
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
    });
  }

  displayCart();
}

function changeQuantity(productId, amount) {
  // Find the product we want to change.
  const item = cart.find(function (cartItem) {
    return cartItem.id === productId;
  });

  if (!item) {
    return;
  }

  item.quantity += amount;

  // If quantity reaches zero, remove the item.
  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  displayCart();
}

function removeFromCart(productId) {
  // Keep every item except the one being removed.
  cart = cart.filter(function (item) {
    return item.id !== productId;
  });

  displayCart();
}

// ==========================================
// 6. DISPLAY THE CART
// ==========================================

function displayCart() {
  localStorage.setItem("simple-pos-cart", JSON.stringify(cart));

  // Clear the old cart display.
  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = '<p class="text-slate-500">Your cart is empty.</p>';
  }

  cart.forEach(function (item) {
    const cartItem = document.createElement("div");

    cartItem.className =
      "flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3";

    const itemTotal = item.price * item.quantity;

    cartItem.innerHTML = `
      <div>
        <p class="font-semibold text-slate-800">
          ${item.name}
        </p>

        <p class="text-sm text-slate-500">
          ${formatMoney(item.price)} × ${item.quantity}
        </p>

        <div class="mt-2 flex items-center gap-2">
          <button
            type="button"
            class="decrease-btn rounded bg-slate-200 px-3 py-1 hover:bg-slate-300"
            aria-label="Decrease quantity of ${item.name}"
          >
            −
          </button>

          <span>${item.quantity}</span>

          <button
            type="button"
            class="increase-btn rounded bg-slate-200 px-3 py-1 hover:bg-slate-300"
            aria-label="Increase quantity of ${item.name}"
          >
            +
          </button>
        </div>
      </div>

      <div class="text-right">
        <p class="font-semibold text-slate-800">
          ${formatMoney(itemTotal)}
        </p>

        <button
          type="button"
          class="remove-btn mt-2 text-sm text-red-600 hover:text-red-800"
        >
          Remove
        </button>
      </div>
    `;

    // Find this cart item's buttons.
    const decreaseButton = cartItem.querySelector(".decrease-btn");
    const increaseButton = cartItem.querySelector(".increase-btn");
    const removeButton = cartItem.querySelector(".remove-btn");

    decreaseButton.addEventListener("click", function () {
      changeQuantity(item.id, -1);
    });

    increaseButton.addEventListener("click", function () {
      changeQuantity(item.id, 1);
    });

    removeButton.addEventListener("click", function () {
      removeFromCart(item.id);
    });

    cartList.appendChild(cartItem);
  });

  // Update all displayed amounts.
  const totals = calculateTotals();

  subtotalElement.textContent = formatMoney(totals.subtotal);
  taxElement.textContent = formatMoney(totals.tax);
  totalElement.textContent = formatMoney(totals.total);
}

// ==========================================
// 7. DISPLAY A RECEIPT
// ==========================================

function showReceipt(totals) {
  // Show the current date and time.
  receiptDate.textContent = new Date().toLocaleString();

  // Remove any items from the previous receipt.
  receiptItems.innerHTML = "";

  cart.forEach(function (item) {
    const row = document.createElement("div");
    row.className = "flex justify-between gap-4";

    const description = document.createElement("span");
    description.textContent = `${item.name} × ${item.quantity}`;

    const price = document.createElement("span");
    price.textContent = formatMoney(item.price * item.quantity);

    row.appendChild(description);
    row.appendChild(price);
    receiptItems.appendChild(row);
  });

  receiptSubtotal.textContent = formatMoney(totals.subtotal);
  receiptTax.textContent = formatMoney(totals.tax);
  receiptTotal.textContent = formatMoney(totals.total);

  // Show the receipt section.
  receipt.classList.remove("hidden");
}

// ==========================================
// 8. CLEAR CART BUTTON
// ==========================================

clearCartButton.addEventListener("click", function () {
  if (cart.length === 0) {
    alert("Your cart is already empty.");
    return;
  }

  const confirmed = confirm("Clear all items from the cart?");

  if (confirmed) {
    cart = [];
    displayCart();
  }
});

// ==========================================
// 9. CHECKOUT BUTTON
// ==========================================

checkoutButton.addEventListener("click", function () {
  if (cart.length === 0) {
    alert("Please add a product before checkout.");
    return;
  }

  const totals = calculateTotals();

  const confirmed = confirm(
    `Complete this order?\nTotal: ${formatMoney(totals.total)}`,
  );

  if (confirmed) {
    // Create the receipt before emptying the cart.
    showReceipt(totals);

    alert("Order completed successfully!");

    // Start a new cart for the next customer.
    cart = [];
    displayCart();
  }
});

printReceiptButton.addEventListener("click", function () {
  window.print();
});

// ==========================================
// 10. START THE APPLICATION
// ==========================================

displayProducts();
displayCart();
