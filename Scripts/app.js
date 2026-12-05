const products = [
  { id: 1, name: "Burger", price: 850 },
  { id: 2, name: "Pizza", price: 1200 },
  { id: 3, name: "French Fries", price: 450 },
  { id: 4, name: "Soft Drink", price: 250 },
  { id: 5, name: "Chicken Wrap", price: 700 },
  { id: 6, name: "Ice Cream", price: 350 }
];

const productList = document.getElementById("product-list");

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
      alert("You selected: " + product.name);
    });

    productList.appendChild(button);
  });
}

displayProducts();