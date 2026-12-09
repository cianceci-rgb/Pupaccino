const PRODUCTS = [
  { id: "puppaccino", name: "Puppaccino", description: "Espresso, leche vaporizada y una suave capa de espuma.", price: 2800, image: "assets/Cappuchino.png", imageAlt: "Cappuccino de la casa" },
  { id: "ladrido-helado", name: "Ladrido Helado", description: "Bebida fría y cremosa con leche y dulce de leche.", price: 3200, image: "assets/Frappe.png", imageAlt: "Frappé de dulce de leche" },
  { id: "guau-lletitas", name: "Guau-lletitas", description: "Galletitas de manteca caseras sabor vainilla y chocolate.", price: 1500, image: "assets/Galletitas.png", imageAlt: "Galletitas caseras" },
  { id: "pug-nie", name: "Pug-nie", description: "Brownie de chocolate, ideal para acompañar tu café.", price: 1900, image: "assets/brownie.png", imageAlt: "Brownie de chocolate" }
];

const API_COFFEE_URL = "https://api.sampleapis.com/coffee/hot";
const CART_KEY = "puppaccino-cart";
let cart = loadCart();

function formatPrice(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency", currency: "ARS", maximumFractionDigits: 0
  }).format(value);
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved.filter(item =>
      PRODUCTS.some(product => product.id === item.id) &&
      Number.isInteger(item.quantity) && item.quantity > 0
    ) : [];
  } catch (error) {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}


const checkoutForm = document.querySelector("#checkout-form");

checkoutForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!cart.length) return;

  const submitButton = checkoutForm.querySelector('button[type="submit"]');
  const message = document.querySelector("#order-message");

  const orderNumber = `PUP-${Date.now().toString().slice(-6)}`;

  const orderLines = cart.map(item => {
    const product = PRODUCTS.find(entry => entry.id === item.id);
    return `${product.name} x ${item.quantity}`;
  }).join(", ");

  const total = cart.reduce((sum, item) => {
    const product = PRODUCTS.find(entry => entry.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);


  const formData = new FormData(checkoutForm);

  formData.set("_subject", `Nuevo pedido ${orderNumber} - Puppaccino`);
  formData.set("numero_pedido", orderNumber);
  formData.set("detalle_pedido", orderLines);
  formData.set("total_pedido", formatPrice(total));
  formData.set("modalidad", "Retiro en el local");


  submitButton.disabled = true;
  submitButton.textContent = "Enviando pedido...";

  message.textContent = "Estamos enviando tu pedido...";

  try {
    const response = await fetch(
      "https://formspree.io/f/mpprwqog",
      {
        method: "POST", body: formData,
        headers: {
          "Accept": "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error("No se pudo enviar el pedido.");
    }

    message.innerHTML = `
      <h3>¡Pedido enviado correctamente! 🐾</h3>
      <p><strong>Número:</strong> ${escapeHTML(orderNumber)}</p>
      <p><strong>Productos:</strong> ${escapeHTML(orderLines)}</p>
      <p><strong>Total:</strong> ${formatPrice(total)}</p>
      <p>Recibimos tu pedido. ¡Te esperamos para retirarlo!</p>
    `;

    cart = [];
    updateCart();

    checkoutForm.reset();
    checkoutForm.hidden = true;

  } catch (error) {
    console.error("Error al enviar el pedido:", error);

    message.textContent = "No pudimos enviar tu pedido. Revisá tu conexión e intentá nuevamente.";

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Confirmar pedido para retirar";
  }
});


async function loadCoffeeImages() {
  const status = document.querySelector("#api-status");
  try {
    const response = await fetch(API_COFFEE_URL);
    if (!response.ok) throw new Error("No se pudieron cargar las imágenes");
    const coffees = await response.json();
    const usable = coffees.filter(coffee => coffee.image && /^https?:\/\//i.test(coffee.image));
    const imageTargets = [
      { id: "puppaccino", index: 0 },
      { id: "ladrido-helado", index: 1 }
    ];
    imageTargets.forEach(target => {
      const coffee = usable[target.index];
      const image = document.querySelector(`[data-product-image="${target.id}"]`);
      if (coffee && image) {
        image.src = coffee.image;
        image.alt = `Fotografía de café: ${coffee.title || "café"}`;
      }
    });
    status.textContent = "Imágenes de café obtenidas desde la API REST SampleAPIs.";
  } catch (error) {
    status.textContent = "Mostrando nuestras imágenes locales. No se pudo conectar con la API en este momento.";
    console.warn("API de cafés:", error);
  }
}

function addToCart(productId) {
  const product = PRODUCTS.find(item => item.id === productId);
  if (!product) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ id: productId, quantity: 1 });
  updateCart();
}

function changeQuantity(productId, change) {
  const item = cart.find(entry => entry.id === productId);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== productId);
  updateCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCart();
}

function updateCart() {
  saveCart();
  const container = document.querySelector("#cart-items");
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => {
    const product = PRODUCTS.find(product => product.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  document.querySelector("#cart-count").textContent = totalCount;
  document.querySelector("#cart-total").textContent = formatPrice(total);
  document.querySelector("#checkout-button").disabled = cart.length === 0;

  if (cart.length === 0) {
    container.innerHTML = '<p class="empty-cart">Todavía no agregaste productos.</p>';
    document.querySelector("#checkout-form").hidden = true;
    return;
  }

  container.innerHTML = cart.map(item => {
    const product = PRODUCTS.find(entry => entry.id === item.id);
    return `<article class="cart-item">
      <div><h3>${product.name}</h3><p>${formatPrice(product.price)} c/u</p></div>
      <div class="quantity-controls" aria-label="Cantidad de ${product.name}">
        <button type="button" data-action="decrease" data-id="${product.id}" aria-label="Quitar una unidad de ${product.name}">−</button>
        <span>${item.quantity}</span>
        <button type="button" data-action="increase" data-id="${product.id}" aria-label="Agregar una unidad de ${product.name}">+</button>
      </div>
      <strong>${formatPrice(product.price * item.quantity)}</strong>
      <button type="button" class="remove-item" data-action="remove" data-id="${product.id}">Eliminar</button>
    </article>`;
  }).join("");
}

document.addEventListener("click", event => {
  const addButton = event.target.closest(".add-to-cart");
  if (addButton) {
    addToCart(addButton.dataset.id);
    document.querySelector("#order-message").textContent = "Producto agregado al carrito.";
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const { action, id } = actionButton.dataset;
  if (action === "increase") changeQuantity(id, 1);
  if (action === "decrease") changeQuantity(id, -1);
  if (action === "remove") removeFromCart(id);
});

document.querySelector("#clear-cart").addEventListener("click", () => {
  cart = [];
  updateCart();
  document.querySelector("#order-message").textContent = "Se vació el carrito.";
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  const form = document.querySelector("#checkout-form");
  form.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "center" });
});

document.querySelector("#checkout-form").addEventListener("submit", event => {
  event.preventDefault();
  if (!cart.length) return;
  const formData = new FormData(event.currentTarget);
  const orderNumber = `PUP-${Date.now().toString().slice(-6)}`;
  const orderLines = cart.map(item => {
    const product = PRODUCTS.find(entry => entry.id === item.id);
    return `${product.name} x ${item.quantity}`;
  }).join(", ");
  const total = cart.reduce((sum, item) => {
    const product = PRODUCTS.find(entry => entry.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);

  document.querySelector("#order-message").innerHTML = `
    <h3>¡Pedido registrado! 🐾</h3>
    <p><strong>Número:</strong> ${orderNumber}</p>
    <p><strong>Nombre:</strong> ${escapeHTML(formData.get("customerName"))}</p>
    <p><strong>Productos:</strong> ${escapeHTML(orderLines)}</p>
    <p><strong>Total:</strong> ${formatPrice(total)}</p>
    <p><strong>Retiro:</strong> ${escapeHTML(formData.get("pickupTime"))}</p>
    <p>Este es un comprobante de demostración. Coordiná el pago directamente con el local.</p>`;
  cart = [];
  updateCart();
  event.currentTarget.reset();
  event.currentTarget.hidden = true;
});

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

document.querySelector("#contact-form").addEventListener("submit", event => {
  if (!event.currentTarget.checkValidity()) {
    event.preventDefault();
    event.currentTarget.reportValidity();
  }
});

const backToTop = document.querySelector("#btn-subir");
window.addEventListener("scroll", () => {
  backToTop.classList.toggle("mostrar", window.scrollY > 300);
});

renderProducts();
updateCart();
loadCoffeeImages();
