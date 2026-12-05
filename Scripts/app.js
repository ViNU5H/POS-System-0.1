
// Find an HTML element using its ID.
const byId = (id) => document.getElementById(id);

// ==========================================
// LOCAL STORAGE KEYS
// ==========================================

const storageKey = "grillmaster-products-v1";
const customersKey = "grillmaster-customers-v1";
const ordersKey = "grillmaster-orders-v1";

// ==========================================
// DEFAULT PRODUCTS
// ==========================================

const defaultProducts = [
  { id: "p1", name: "Classic Burger", category: "Burgers", price: 850 },
  { id: "p2", name: "Cheese Burger", category: "Burgers", price: 1000 },
  { id: "p3", name: "French Fries", category: "Fries", price: 450 },
  { id: "p4", name: "Soft Drink", category: "Drinks", price: 250 },
];

// ==========================================
// LOAD SAVED DATA
// ==========================================

let products;
let customers;
let orders;

try {
  products = JSON.parse(localStorage.getItem(storageKey)) ?? defaultProducts;
} catch {
  alert("The saved products could not be read.");
  throw new Error("Invalid saved products");
}

try {
  customers = JSON.parse(localStorage.getItem(customersKey)) ?? [];

  orders = JSON.parse(localStorage.getItem(ordersKey)) ?? [];

  if (!Array.isArray(customers) || !Array.isArray(orders)) {
    throw new Error("Invalid records");
  }
} catch {
  alert("Saved customer or order data could not be read.");
  throw new Error("Invalid saved records");
}

// ==========================================
// APPLICATION STATE
// ==========================================

let cart = [];

let category = "All";

let editingId = null;
let editingCustomerId = null;
let editingOrderId = null;

// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Format a number as a rupee amount.
function formatMoney(amount) {
  return `Rs. ${amount.toFixed(2)}`;
}

// Protect text before inserting it into HTML.
function escapeHTML(value) {
  const characters = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return String(value).replace(/[&<>"']/g, function (character) {
    return characters[character];
  });
}

// Save products to the browser.
function saveProducts() {
  localStorage.setItem(storageKey, JSON.stringify(products));
}

// Save customers to the browser.
function saveCustomers() {
  localStorage.setItem(customersKey, JSON.stringify(customers));
}

// Save orders to the browser.
function saveOrders() {
  localStorage.setItem(ordersKey, JSON.stringify(orders));
}

// ==========================================
// GENERATE ORDER ID
// ==========================================

// Example IDs: OR0001, OR0002, OR0003.
function nextOrderId() {
  const counterKey = "grillmaster-order-counter-v1";

  const saved = Number(localStorage.getItem(counterKey));

  let last = Number.isSafeInteger(saved) && saved >= 0 ? saved : 0;

  // Check saved orders to avoid generating a duplicate.
  orders.forEach(function (order) {
    const match = /^OR(\d+)$/.exec(order.id);

    if (match) {
      last = Math.max(last, Number(match[1]));
    }
  });

  const next = last + 1;

  // Remember the number even when an order is deleted.
  localStorage.setItem(counterKey, String(next));

  return "OR" + String(next).padStart(4, "0");
}

// ==========================================
// CALCULATE TOTALS
// ==========================================

function getTotals() {
  const subtotal = cart.reduce(function (sum, item) {
    return sum + item.price * item.quantity;
  }, 0);

  // Example tax rate: 5%.
  const tax = Math.round(subtotal * 5) / 100;

  const total = subtotal + tax;

  return {
    subtotal: subtotal,
    tax: tax,
    total: total,
  };
}

// ==========================================
// NAVIGATION
// ==========================================

function showPage() {
  const requested = location.hash.slice(1);

  const pages = ["register", "products", "customers", "orders"];

  const page = pages.includes(requested) ? requested : "register";

  pages.forEach(function (name) {
    byId(`${name}Page`).hidden = name !== page;

    if (name === page) {
      byId(`${name}Link`).setAttribute("aria-current", "page");
    } else {
      byId(`${name}Link`).removeAttribute("aria-current");
    }
  });
}

window.addEventListener("hashchange", showPage);

// ==========================================
// DISPLAY PRODUCT MENU
// ==========================================

function renderMenu() {
  const categories = [...new Set(products.map((product) => product.category))];

  if (category !== "All" && !categories.includes(category)) {
    category = "All";
  }

  // Create category buttons.
  byId("categoryButtons").innerHTML = ["All", ...categories]
    .map(function (item) {
      return `
        <button
          class="category ${item === category ? "active" : ""}"
          data-category="${escapeHTML(item)}"
          type="button"
        >
          ${escapeHTML(item)}
        </button>
      `;
    })
    .join("");

  // Create options for the product category input.
  byId("categoryOptions").innerHTML = categories
    .map(function (item) {
      return `<option value="${escapeHTML(item)}"></option>`;
    })
    .join("");

  const search = byId("searchInput").value.trim().toLowerCase();

  const visible = products.filter(function (product) {
    const matchesCategory = category === "All" || product.category === category;

    const matchesSearch = product.name.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  byId("productCount").textContent = `${visible.length} items`;

  if (visible.length === 0) {
    byId("productList").innerHTML = '<p class="empty">No products found.</p>';

    return;
  }

  byId("productList").innerHTML = visible
    .map(function (product) {
      let icon = "🥤";

      if (product.category.toLowerCase().includes("burger")) {
        icon = "🍔";
      } else if (product.category.toLowerCase().includes("fries")) {
        icon = "🍟";
      }

      return `
        <button
          class="product-card"
          data-add="${escapeHTML(product.id)}"
          type="button"
        >
          <span class="product-icon" aria-hidden="true">
            ${icon}
          </span>

          <strong>${escapeHTML(product.name)}</strong>

          <span class="product-price">
            ${formatMoney(product.price)}
          </span>
        </button>
      `;
    })
    .join("");
}

// ==========================================
// DISPLAY CART
// ==========================================

function renderCart() {
  if (cart.length === 0) {
    byId("cartList").innerHTML = `
      <p class="empty">
        Your cart is empty. Select a product to begin.
      </p>
    `;
  } else {
    byId("cartList").innerHTML = cart
      .map(function (item) {
        return `
          <div class="cart-row">

            <div>
              <strong>${escapeHTML(item.name)}</strong>

              <small>
                ${formatMoney(item.price)} × ${item.quantity}
              </small>
            </div>

            <div class="actions">
              <button
                class="small"
                data-change="-1"
                data-id="${escapeHTML(item.id)}"
                aria-label="Decrease ${escapeHTML(item.name)}"
              >
                −
              </button>

              <span>${item.quantity}</span>

              <button
                class="small"
                data-change="1"
                data-id="${escapeHTML(item.id)}"
                aria-label="Increase ${escapeHTML(item.name)}"
              >
                +
              </button>

              <button
                class="small remove"
                data-remove="${escapeHTML(item.id)}"
              >
                Remove
              </button>
            </div>

          </div>
        `;
      })
      .join("");
  }

  const totals = getTotals();

  byId("subtotal").textContent = formatMoney(totals.subtotal);
  byId("tax").textContent = formatMoney(totals.tax);
  byId("total").textContent = formatMoney(totals.total);

  byId("cartCount").textContent = cart.reduce(function (count, item) {
    return count + item.quantity;
  }, 0);

  byId("clearCartBtn").disabled = cart.length === 0;
  byId("checkoutBtn").disabled = cart.length === 0;

  byId("checkoutBtn").textContent = editingOrderId
    ? "Update order"
    : "Checkout";

  byId("editNotice").hidden = !editingOrderId;
}

// ==========================================
// PRODUCT MANAGEMENT
// ==========================================

function renderCatalog() {
  if (products.length === 0) {
    byId("catalogList").innerHTML = '<li class="empty">No products yet.</li>';

    return;
  }

  byId("catalogList").innerHTML = products
    .map(function (product) {
      return `
        <li class="catalog-row">

          <div>
            <strong>${escapeHTML(product.name)}</strong>

            <small>
              ${escapeHTML(product.category)}
              ·
              ${formatMoney(product.price)}
            </small>
          </div>

          <div class="actions">
            <button
              type="button"
              class="small"
              data-edit="${escapeHTML(product.id)}"
            >
              Edit
            </button>

            <button
              type="button"
              class="small remove"
              data-delete="${escapeHTML(product.id)}"
            >
              Delete
            </button>
          </div>

        </li>
      `;
    })
    .join("");
}

function resetForm() {
  editingId = null;

  byId("productForm").reset();

  byId("productForm").querySelector("h2").textContent = "Add a product";

  byId("productForm").querySelector('button[type="submit"]').textContent =
    "Add product";

  byId("cancelProductEdit").hidden = true;
}

byId("productForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const name = byId("productName").value.trim();

  const productCategory = byId("productCategory").value.trim();

  const price = Number(byId("productPrice").value);

  if (!name || !productCategory || !Number.isFinite(price) || price < 0) {
    alert("Enter a valid name, category, and price.");
    return;
  }

  if (editingId) {
    const product = products.find(function (item) {
      return item.id === editingId;
    });

    Object.assign(product, {
      name: name,
      category: productCategory,
      price: price,
    });
  } else {
    products.push({
      id: crypto.randomUUID(),
      name: name,
      category: productCategory,
      price: price,
    });
  }

  saveProducts();
  resetForm();
  renderMenu();
  renderCatalog();

  byId("message").textContent = "Product saved.";
});

byId("cancelProductEdit").addEventListener("click", resetForm);

// ==========================================
// CUSTOMER MANAGEMENT
// ==========================================

function renderCustomers() {
  const selected = byId("customerSelect").value;

  const options = customers
    .map(function (customer) {
      return `
        <option value="${escapeHTML(customer.id)}">
          ${escapeHTML(customer.name)}
        </option>
      `;
    })
    .join("");

  byId("customerSelect").innerHTML =
    '<option value="">Walk-in customer</option>' + options;

  const stillExists = customers.some(function (customer) {
    return customer.id === selected;
  });

  byId("customerSelect").value = stillExists ? selected : "";

  if (customers.length === 0) {
    byId("customerList").innerHTML = '<li class="empty">No customers yet.</li>';

    return;
  }

  byId("customerList").innerHTML = customers
    .map(function (customer) {
      return `
        <li class="catalog-row">

          <div>
            <strong>${escapeHTML(customer.name)}</strong>

            <small>
              ${escapeHTML(customer.phone || "No phone number")}
            </small>
          </div>

          <div class="actions">
            <button
              type="button"
              class="small"
              data-customer-edit="${escapeHTML(customer.id)}"
            >
              Edit
            </button>

            <button
              type="button"
              class="small remove"
              data-customer-delete="${escapeHTML(customer.id)}"
            >
              Delete
            </button>
          </div>

        </li>
      `;
    })
    .join("");
}

function resetCustomerForm() {
  editingCustomerId = null;

  byId("customerForm").reset();

  byId("customerFormTitle").textContent = "Add a customer";

  byId("customerSave").textContent = "Add customer";

  byId("cancelCustomerEdit").hidden = true;
}

byId("customerForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const name = byId("customerName").value.trim();
  const phone = byId("customerPhone").value.trim();

  if (!name) {
    alert("Please enter a customer name.");
    return;
  }

  if (editingCustomerId) {
    const customer = customers.find(function (item) {
      return item.id === editingCustomerId;
    });

    Object.assign(customer, {
      name: name,
      phone: phone,
    });
  } else {
    customers.push({
      id: crypto.randomUUID(),
      name: name,
      phone: phone,
    });
  }

  saveCustomers();
  resetCustomerForm();
  renderCustomers();

  byId("customerMessage").textContent = "Customer saved.";
});

byId("cancelCustomerEdit").addEventListener("click", resetCustomerForm);

// ==========================================
// ORDER MANAGEMENT
// ==========================================

function renderOrders() {
  if (orders.length === 0) {
    byId("orderList").innerHTML = '<li class="empty">No saved orders yet.</li>';

    return;
  }

  byId("orderList").innerHTML = [...orders]
    .reverse()
    .map(function (order) {
      const itemNames = order.items
        .map(function (item) {
          return `${escapeHTML(item.name)} × ${item.quantity}`;
        })
        .join(", ");

      return `
        <li class="catalog-row">

          <div>
            <strong>Order ${escapeHTML(order.id)}</strong>

            <small>
              ${escapeHTML(order.customerName)}
              ·
              ${escapeHTML(new Date(order.date).toLocaleString())}
              ·
              ${formatMoney(order.total)}
            </small>

            <small>${itemNames}</small>
          </div>

          <div class="actions">
            <button
              type="button"
              class="small"
              data-order-edit="${escapeHTML(order.id)}"
            >
              Edit
            </button>

            <button
              type="button"
              class="small remove"
              data-order-delete="${escapeHTML(order.id)}"
            >
              Delete
            </button>
          </div>

        </li>
      `;
    })
    .join("");
}

function resetOrderEdit() {
  editingOrderId = null;
  cart = [];

  byId("customerSelect").value = "";

  renderCart();
}

byId("cancelOrderEdit").addEventListener("click", function () {
  if (confirm("Cancel editing and clear this cart?")) {
    resetOrderEdit();
  }
});

// ==========================================
// SEARCH PRODUCTS
// ==========================================

byId("searchInput").addEventListener("input", renderMenu);

// ==========================================
// HANDLE BUTTON CLICKS
// ==========================================

document.addEventListener("click", function (event) {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const data = button.dataset;

  // Filter by category.
  if (data.category) {
    category = data.category;
    renderMenu();
  }

  // Add a product to the cart.
  if (data.add) {
    const product = products.find(function (item) {
      return item.id === data.add;
    });

    if (!product) {
      return;
    }

    const existing = cart.find(function (item) {
      return item.id === product.id;
    });

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        ...product,
        quantity: 1,
      });
    }

    renderCart();
  }

  // Increase or decrease quantity.
  if (data.change) {
    const item = cart.find(function (cartItem) {
      return cartItem.id === data.id;
    });

    if (!item) {
      return;
    }

    item.quantity += Number(data.change);

    if (item.quantity <= 0) {
      cart = cart.filter(function (cartItem) {
        return cartItem.id !== data.id;
      });
    }

    renderCart();
  }

  // Remove an item from the cart.
  if (data.remove) {
    cart = cart.filter(function (item) {
      return item.id !== data.remove;
    });

    renderCart();
  }

  // Edit a product.
  if (data.edit) {
    const product = products.find(function (item) {
      return item.id === data.edit;
    });

    editingId = product.id;

    byId("productName").value = product.name;
    byId("productCategory").value = product.category;
    byId("productPrice").value = product.price;

    byId("productForm").querySelector("h2").textContent = "Edit product";

    byId("productForm").querySelector('button[type="submit"]').textContent =
      "Save changes";

    byId("cancelProductEdit").hidden = false;

    byId("productName").focus();
  }

  // Delete a product.
  if (data.delete && confirm("Delete this product?")) {
    products = products.filter(function (product) {
      return product.id !== data.delete;
    });

    if (editingId === data.delete) {
      resetForm();
    }

    saveProducts();
    renderMenu();
    renderCatalog();
  }

  // Edit a customer.
  if (data.customerEdit) {
    const customer = customers.find(function (item) {
      return item.id === data.customerEdit;
    });

    editingCustomerId = customer.id;

    byId("customerName").value = customer.name;
    byId("customerPhone").value = customer.phone;

    byId("customerFormTitle").textContent = "Edit customer";

    byId("customerSave").textContent = "Save changes";

    byId("cancelCustomerEdit").hidden = false;

    byId("customerName").focus();
  }

  // Delete a customer.
  if (
    data.customerDelete &&
    confirm("Delete this customer? Saved orders will keep their customer name.")
  ) {
    customers = customers.filter(function (customer) {
      return customer.id !== data.customerDelete;
    });

    if (editingCustomerId === data.customerDelete) {
      resetCustomerForm();
    }

    saveCustomers();
    renderCustomers();
  }

  // Load a saved order into the cart for editing.
  if (data.orderEdit) {
    const order = orders.find(function (item) {
      return item.id === data.orderEdit;
    });

    if (cart.length && !confirm("Replace the current cart with this order?")) {
      return;
    }

    editingOrderId = order.id;

    cart = order.items.map(function (item) {
      return { ...item };
    });

    renderCustomers();

    const customerExists = customers.some(function (customer) {
      return customer.id === order.customerId;
    });

    // Keep the original customer visible if they were deleted.
    if (order.customerId && !customerExists) {
      const option = document.createElement("option");

      option.value = order.customerId;
      option.textContent = `${order.customerName} (deleted)`;

      byId("customerSelect").appendChild(option);
    }

    byId("customerSelect").value = order.customerId || "";

    renderCart();

    location.hash = "#register";
  }

  // Delete an order.
  if (data.orderDelete && confirm("Delete this order?")) {
    orders = orders.filter(function (order) {
      return order.id !== data.orderDelete;
    });

    if (editingOrderId === data.orderDelete) {
      resetOrderEdit();
    }

    saveOrders();
    renderOrders();
  }
});

// ==========================================
// CLEAR CART
// ==========================================

byId("clearCartBtn").addEventListener("click", function () {
  if (confirm("Clear the cart?")) {
    cart = [];
    renderCart();
  }
});

// ==========================================
// CHECKOUT AND RECEIPT
// ==========================================

byId("checkoutBtn").addEventListener("click", function () {
  if (cart.length === 0) {
    return;
  }

  const totals = getTotals();

  const customerId = byId("customerSelect").value;

  const customer = customers.find(function (item) {
    return item.id === customerId;
  });

  const previous = orders.find(function (item) {
    return item.id === editingOrderId;
  });

  let customerName = "Walk-in customer";

  if (customer) {
    customerName = customer.name;
  } else if (previous && customerId && customerId === previous.customerId) {
    customerName = previous.customerName;
  }

  const order = {
    // Existing orders keep their original ID.
    // New orders get IDs such as OR0001.
    id: editingOrderId || nextOrderId(),

    date: previous ? previous.date : new Date().toISOString(),

    customerId: customerId,
    customerName: customerName,

    items: cart.map(function (item) {
      return { ...item };
    }),

    subtotal: totals.subtotal,
    tax: totals.tax,
    total: totals.total,
  };

  if (previous) {
    Object.assign(previous, order);
  } else {
    orders.push(order);
  }

  saveOrders();
  renderOrders();

  const receiptItems = cart
    .map(function (item) {
      return `
        <div class="receipt-row">
          <span>
            ${escapeHTML(item.name)} × ${item.quantity}
          </span>

          <span>
            ${formatMoney(item.price * item.quantity)}
          </span>
        </div>
      `;
    })
    .join("");

  byId("receiptContent").innerHTML = `
    <p>Order: ${escapeHTML(order.id)}</p>

    ${receiptItems}

    <p>Subtotal: ${formatMoney(totals.subtotal)}</p>
    <p>Tax (5%): ${formatMoney(totals.tax)}</p>

    <p>
      <strong>Total: ${formatMoney(totals.total)}</strong>
    </p>
  `;

  byId("receipt").showModal();

  resetOrderEdit();
});

// ==========================================
// START THE APPLICATION
// ==========================================

showPage();
renderMenu();
renderCatalog();
renderCustomers();
renderOrders();
renderCart();
