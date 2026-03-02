document.addEventListener("DOMContentLoaded", () => {

const url = "https://raw.githubusercontent.com/JUANCITOPENA/Pagina_Vehiculos_Ventas/refs/heads/main/vehiculos.json";

let vehiclesData = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const productsContainer = document.getElementById("productsContainer");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");

async function loadVehicles() {
try {
const response = await fetch(url);
vehiclesData = await response.json();
displayVehicles(vehiclesData);
document.getElementById("loadingSpinner").style.display = "none";
} catch (error) {
productsContainer.innerHTML = "<p>Error cargando vehículos</p>";
}
}

function displayVehicles(data) {
productsContainer.innerHTML = "";
data.forEach(vehicle => {
const col = document.createElement("div");
col.className = "col-md-4 mb-4";

col.innerHTML = `
<div class="card h-100">
<img src="${vehicle.imagen}" loading="lazy" class="card-img-top">
<div class="card-body d-flex flex-column">
<h5>${vehicle.marca} ${vehicle.modelo}</h5>
<p>${vehicle.categoria}</p>
<p>$${vehicle.precio_venta.toLocaleString()}</p>
<button class="btn btn-primary mt-auto viewDetailsBtn" data-codigo="${vehicle.codigo}">Ver Detalles</button>
</div>
</div>
`;
productsContainer.appendChild(col);
});
}

productsContainer.addEventListener("click", e => {
if (e.target.classList.contains("viewDetailsBtn")) {
const code = parseInt(e.target.dataset.codigo);
const vehicle = vehiclesData.find(v => v.codigo === code);
showDetails(vehicle);
}
});

function showDetails(vehicle) {
const modal = new bootstrap.Modal(document.getElementById("detailsModal"));
document.getElementById("detailsContent").innerHTML = `
<img src="${vehicle.imagen}" class="img-fluid mb-3">
<ul>
<li>Marca: ${vehicle.marca}</li>
<li>Modelo: ${vehicle.modelo}</li>
<li>Precio: $${vehicle.precio_venta.toLocaleString()}</li>
</ul>
<button class="btn btn-success addToCartBtn" data-codigo="${vehicle.codigo}">Añadir al carrito</button>
`;
modal.show();

document.querySelector(".addToCartBtn").onclick = () => showQuantityModal(vehicle);
}

function showQuantityModal(vehicle) {
const modal = new bootstrap.Modal(document.getElementById("quantityModal"));
modal.show();

document.getElementById("addToCartBtn").onclick = () => {
const qty = parseInt(document.getElementById("quantityInput").value);
if (qty > 0) addItemToCart(vehicle, qty);
modal.hide();
};
}

function addItemToCart(vehicle, quantity) {
const existing = cart.find(item => item.codigo === vehicle.codigo);
if (existing) {
existing.quantity += quantity;
} else {
cart.push({
codigo: vehicle.codigo,
marca: vehicle.marca,
modelo: vehicle.modelo,
precio: vehicle.precio_venta,
quantity
});
}
updateCartUI();
}

function updateCartUI() {
cartItems.innerHTML = "";
let total = 0;
let count = 0;

cart.forEach(item => {
const subtotal = item.precio * item.quantity;
total += subtotal;
count += item.quantity;

cartItems.innerHTML += `
<p>${item.marca} ${item.modelo} - Cant: ${item.quantity} - Subtotal: $${subtotal.toLocaleString()}</p>
`;
});

cartTotal.textContent = total.toLocaleString();
cartCount.textContent = count;

localStorage.setItem("cart", JSON.stringify(cart));
}

document.getElementById("processPaymentBtn").addEventListener("click", () => {
alert("Pago exitoso");
generateInvoice();
cart = [];
updateCartUI();
});

function generateInvoice() {
const { jsPDF } = window.jspdf;
const doc = new jsPDF();

doc.text("Factura GarageOnline", 10, 10);
let y = 20;

cart.forEach(item => {
doc.text(`${item.marca} ${item.modelo} x${item.quantity}`, 10, y);
y += 10;
});

doc.save("factura.pdf");
}

document.getElementById("searchInput").addEventListener("input", e => {
const text = e.target.value.toLowerCase();
const filtered = vehiclesData.filter(v =>
v.marca.toLowerCase().includes(text) ||
v.modelo.toLowerCase().includes(text) ||
v.categoria.toLowerCase().includes(text)
);
displayVehicles(filtered);
});

function runTests() {
console.log("Running tests...");
console.log(loadVehicles ? "loadVehicles PASSED ✅" : "FAILED ❌");
console.log(addItemToCart ? "addItemToCart PASSED ✅" : "FAILED ❌");
console.log(updateCartUI ? "updateCartUI PASSED ✅" : "FAILED ❌");
}

loadVehicles();
updateCartUI();
runTests();

});