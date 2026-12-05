const products = [
  { id: 1, name: "Burger", price: 850 },
  { id: 2, name: "Pizza", price: 1200 },
  { id: 3, name: "French Fries", price: 450 },
  { id: 4, name: "Soft Drink", price: 250 },
  { id: 5, name: "Chicken Wrap", price: 700 },
  { id: 6, name: "Ice Cream", price: 350 },
];

let cart = [];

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

function displayProducts() {
  productList.innerHTML = "";

  products.forEach(function (product) {
    const button = document.createElement("button");

    button.className =
      "rounded-lg border border-slate-200 p-4 text-left hover:border-blue-500 hover:bg-blue-50";

    button.innerHTML = `
      <p class="font-semibold text-slate-800">${product.name}</p>
      <p class="mt-1 text-sm text-blue-600">
        Rs. ${product.price.toFixed(2)}
      </p>
    `;

    button.addEventListener("click", function () {
      addToCart(product);
    });

    productList.appendChild(button);
  });
}

clearCartButton.addEventListener("click", function () {
  // Stop if there are no items to clear.
  if (cart.length === 0) {
    alert("Your cart is already empty.");
    return;
  }

  // Ask before removing every item.
  const confirmed = confirm("Clear all items from the cart?");

  if (confirmed) {
    cart = [];
    displayCart();
  }
});

function showReceipt(subtotal, tax, total) {
  // Show the current date and time.
  receiptDate.textContent = new Date().toLocaleString();

  // Remove items from any previous receipt.
  receiptItems.innerHTML = "";

  // Add each cart item to the receipt.
  cart.forEach(function (item) {
    const row = document.createElement("div");

    row.className = "flex justify-between gap-4";

    const description = document.createElement("span");
    description.textContent = `${item.name} × ${item.quantity}`;

    const price = document.createElement("span");
    price.textContent = `Rs. ${(item.price * item.quantity).toFixed(2)}`;

    row.appendChild(description);
    row.appendChild(price);
    receiptItems.appendChild(row);
  });

  // Display the order amounts.
  receiptSubtotal.textContent = `Rs. ${subtotal.toFixed(2)}`;
  receiptTax.textContent = `Rs. ${tax.toFixed(2)}`;
  receiptTotal.textContent = `Rs. ${total.toFixed(2)}`;

  // Remove "hidden" so the receipt becomes visible.
  receipt.classList.remove("hidden");
}

checkoutButton.addEventListener("click", function () {
  // An empty cart cannot be checked out.
  if (cart.length === 0) {
    alert("Please add a product before checkout.");
    return;
  }

  // Calculate the order total.
  const total = cart.reduce(function (sum, item) {
    return sum + item.price * item.quantity;
  }, 0);

  // Show the total and ask the user to confirm.
  const confirmed = confirm(
    `Complete this order?\nTotal: Rs. ${total.toFixed(2)}`,
  );

  if (confirmed) {
  // Create the receipt before clearing the cart.
  showReceipt(subtotal, tax, total);

  alert("Order completed successfully!");

  // Start a fresh cart for the next customer.
  cart = [];
  displayCart();
}
});

function addToCart(product) {
  // Look for this product in the cart.
  const existingItem = cart.find(function (item) {
    return item.id === product.id;
  });

  if (existingItem) {
    // If it is already in the cart, increase the quantity.
    existingItem.quantity += 1;
  } else {
    // Otherwise, add a new item with a quantity of 1.
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
    });
  }

  // Update what the customer sees.
  displayCart();
}

function changeQuantity(productId, amount) {
  // Find the selected item in the cart.
  const item = cart.find(function (cartItem) {
    return cartItem.id === productId;
  });

  // Stop if the item cannot be found.
  if (!item) {
    return;
  }

  // Increase or decrease its quantity.
  item.quantity += amount;

  // Remove the item when its quantity reaches zero.
  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  // Show the updated quantity and subtotal.
  displayCart();
}

function removeFromCart(productId) {
  // Create a new array without the selected product.
  cart = cart.filter(function (item) {
    return item.id !== productId;
  });

  // Redraw the cart.
  displayCart();
}

function displayCart() {
  // Clear the old contents before displaying the updated cart.
  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = '<p class="text-slate-500">Your cart is empty.</p>';
  }

  cart.forEach(function (item) {
    const cartItem = document.createElement("div");

    cartItem.className =
      "flex items-center justify-between rounded-lg border border-slate-200 p-3";

    const itemTotal = item.price * item.quantity;

    cartItem.innerHTML = `
  <div>
    <p class="font-semibold text-slate-800">${item.name}</p>

    <p class="text-sm text-slate-500">
      Rs. ${item.price.toFixed(2)} × ${item.quantity}
    </p>

    <div class="mt-2 flex items-center gap-2">
      <button
        class="decrease-btn rounded bg-slate-200 px-3 py-1"
        aria-label="Decrease quantity of ${item.name}"
      >
        −
      </button>

      <span>${item.quantity}</span>

      <button
        class="increase-btn rounded bg-slate-200 px-3 py-1"
        aria-label="Increase quantity of ${item.name}"
      >
        +
      </button>
    </div>
  </div>

  <div class="text-right">
    <p class="font-semibold text-slate-800">
      Rs. ${itemTotal.toFixed(2)}
    </p>

    <button class="remove-btn mt-2 text-sm text-red-600 hover:text-red-800">
      Remove
    </button>
  </div>
`;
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

  // Start at zero and add each item's price × quantity.
  const subtotal = cart.reduce(function (sum, item) {
  return sum + item.price * item.quantity;
}, 0);

const tax = subtotal * 0.05;
const total = subtotal + tax;

// Show all three amounts.
subtotalElement.textContent = `Rs. ${subtotal.toFixed(2)}`;
taxElement.textContent = `Rs. ${tax.toFixed(2)}`;
totalElement.textContent = `Rs. ${total.toFixed(2)}`;
}

displayProducts();
displayCart();
