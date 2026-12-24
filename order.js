const winterMenuItems = [
  { id: "winter-salmon", name: "サーモンだらけ", price: 350, icon: "🐟", seasonal: true },
  { id: "winter-uni", name: "ウニだらけ", price: 400, icon: "🟠", seasonal: true },
  { id: "winter-curry", name: "クリスマスカラーカレー", price: 350, icon: "🍛", seasonal: true },
  { id: "winter-seafood-cake", name: "海鮮クリスマスケーキ", price: 500, icon: "🎂", seasonal: true },
  { id: "winter-hotpot", name: "海鮮だけの鍋", price: 420, icon: "🍲", seasonal: true },
  { id: "winter-sweet-spicy", name: "海の甘辛煮", price: 390, icon: "🦑", seasonal: true },
];

const menuItems = [
  { id: "iso-set", name: "磯定食", price: 300, icon: "🍱" },
  { id: "allergy-set", name: "アレルギー定食", price: 200, icon: "🥗", note: "アレルギー対応については店舗にご確認ください。" },
  { id: "large-set", name: "大盛り定食", price: 330, icon: "🍚" },
  { id: "salmon-set", name: "海鮮だらけ定食", price: 340, icon: "🐟" },
  { id: "kids-set", name: "子供定食", price: 290, icon: "🍙" },
  { id: "vegetable-set", name: "野菜定食", price: 300, icon: "🥬" },
  { id: "seafood-don-310", name: "海の中華丼", price: 310, icon: "🥣" },
  { id: "fish-curry", name: "魚カレー定食", price: 350, icon: "🍛" },
  { id: "fugu-sashimi", name: "刺身とフグの定食", price: 390, icon: "🍣" },
  { id: "fugu-curry", name: "フグカレー", price: 380, icon: "🍛" },
  { id: "seafood-don-360", name: "海の中華丼", price: 360, icon: "🥣" },
  { id: "tomato-pasta", name: "イカのトマトクリームパスタ", price: 300, icon: "🍝" },
  { id: "shrimp-gratin", name: "エビとたっぷりのチーズのイカグラタン", price: 330, icon: "🧀" },
  { id: "sushi-buffet", name: "寿司食べ放題", price: 1000, icon: "🍣", sushiBuffet: true },
];

const productList = document.querySelector("#product-list");
const winterProductList = document.querySelector("#winter-product-list");
const customizeSection = document.querySelector("#customize");
const customizeForm = document.querySelector("#customize-form");
const quantityInput = document.querySelector("#quantity");
const sushiOptions = document.querySelector("#sushi-options");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartTotal = document.querySelector("#cart-total");
const orderButton = document.querySelector("#order-button");
const checkoutSection = document.querySelector("#checkout");
const completeSection = document.querySelector("#complete");

let cart = [];
let selectedProduct = null;
let serviceType = "店内";

const yen = (amount) => `¥${amount.toLocaleString("ja-JP")}`;

function renderMenuItems(items, list, seasonal = false) {
  items.forEach((item) => {
    const button = document.createElement("button");
    const description = item.seasonal
      ? "冬限定・寿司2貫を追加できます（＋50円）"
      : item.note ?? (item.sushiBuffet ? "お好きな寿司を食べ放題" : "寿司2貫を追加できます（＋50円）");
    button.className = seasonal ? "product-button winter-product-button" : "product-button";
    button.type = "button";
    button.dataset.productId = item.id;
    button.innerHTML = `
      <span class="product-icon" aria-hidden="true">${item.icon}</span>
      <span class="product-info">
        <strong>${item.name}</strong>
        <small>${description}</small>
      </span>
      <span class="product-price">${yen(item.price)}</span>
      <span class="product-arrow" aria-hidden="true">›</span>
    `;
    button.addEventListener("click", () => selectProduct(item));
    list.append(button);
  });
}

renderMenuItems(winterMenuItems, winterProductList, true);
renderMenuItems(menuItems, productList);

function selectProduct(item) {
  selectedProduct = item;
  document.querySelector("#selected-product-id").value = item.id;
  document.querySelector("#selected-product-name").textContent = item.name;
  quantityInput.value = "1";
  sushiOptions.hidden = item.sushiBuffet;
  updateItemSubtotal();
  customizeSection.hidden = false;
  customizeSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

function getQuantity() {
  const quantity = Number.parseInt(quantityInput.value, 10);
  return Number.isInteger(quantity) ? Math.min(20, Math.max(1, quantity)) : 1;
}

function updateItemSubtotal() {
  if (!selectedProduct) return;
  const sushiCharge = selectedProduct.sushiBuffet ? 0 : 50;
  document.querySelector("#item-subtotal").textContent = yen(
    (selectedProduct.price + sushiCharge) * getQuantity(),
  );
}

quantityInput.addEventListener("input", updateItemSubtotal);
quantityInput.addEventListener("change", () => {
  quantityInput.value = String(getQuantity());
  updateItemSubtotal();
});

document.querySelector("#quantity-minus").addEventListener("click", () => {
  quantityInput.value = String(Math.max(1, getQuantity() - 1));
  updateItemSubtotal();
});

document.querySelector("#quantity-plus").addEventListener("click", () => {
  quantityInput.value = String(Math.min(20, getQuantity() + 1));
  updateItemSubtotal();
});

document.querySelector("#close-customize").addEventListener("click", () => {
  customizeSection.hidden = true;
  selectedProduct = null;
});

customizeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!selectedProduct) return;

  serviceType = document.querySelector('input[name="service"]:checked').value;
  const sushi = selectedProduct.sushiBuffet
    ? []
    : [document.querySelector("#sushi-one").value, document.querySelector("#sushi-two").value];
  const quantity = getQuantity();
  const existing = cart.find((entry) =>
    entry.product.id === selectedProduct.id
    && entry.service === serviceType
    && entry.sushi.join("|") === sushi.join("|"),
  );

  if (existing) {
    existing.quantity = Math.min(99, existing.quantity + quantity);
  } else {
    cart.push({ product: selectedProduct, quantity, sushi, service: serviceType });
  }

  customizeSection.hidden = true;
  selectedProduct = null;
  renderCart();
  document.querySelector("#cart").scrollIntoView({ behavior: "smooth", block: "start" });
});

function entryTotal(entry) {
  const unitPrice = entry.product.price + (entry.sushi.length ? 50 : 0);
  return unitPrice * entry.quantity;
}

function renderCart() {
  cartItems.replaceChildren();

  if (cart.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "かごは空です。メニューを選んでください。";
    cartItems.append(empty);
  } else {
    cart.forEach((entry, index) => {
      const line = document.createElement("div");
      line.className = "cart-line";

      const info = document.createElement("div");
      info.className = "cart-line-info";
      const title = document.createElement("strong");
      title.textContent = `${entry.product.name} × ${entry.quantity}`;
      const detail = document.createElement("small");
      const sushiText = entry.sushi.length ? `寿司2貫（${entry.sushi.join("・")}） / ` : "";
      detail.textContent = `${sushiText}${entry.service}`;
      info.append(title, detail);

      const price = document.createElement("span");
      price.className = "cart-line-price";
      price.textContent = yen(entryTotal(entry));

      const remove = document.createElement("button");
      remove.className = "remove-line";
      remove.type = "button";
      remove.setAttribute("aria-label", `${entry.product.name}をかごから削除`);
      remove.textContent = "×";
      remove.addEventListener("click", () => {
        cart.splice(index, 1);
        renderCart();
      });

      line.append(info, price, remove);
      cartItems.append(line);
    });
  }

  const total = cart.reduce((sum, entry) => sum + entryTotal(entry), 0);
  const totalQuantity = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  cartTotal.textContent = yen(total);
  cartCount.textContent = String(totalQuantity);
  orderButton.disabled = cart.length === 0;
}

function renderCheckout() {
  const summary = document.querySelector("#checkout-summary");
  summary.replaceChildren();

  cart.forEach((entry) => {
    const line = document.createElement("div");
    line.className = "summary-line";
    const name = document.createElement("span");
    const sushiText = entry.sushi.length ? `寿司2貫（${entry.sushi.join("・")}）` : "寿司食べ放題";
    const productName = document.createElement("strong");
    productName.textContent = `${entry.product.name} × ${entry.quantity}`;
    const details = document.createElement("small");
    details.textContent = `${sushiText} / ${entry.service}`;
    name.append(productName, details);
    const price = document.createElement("strong");
    price.textContent = yen(entryTotal(entry));
    line.append(name, price);
    summary.append(line);
  });

  document.querySelector("#checkout-total").textContent = yen(
    cart.reduce((sum, entry) => sum + entryTotal(entry), 0),
  );
}

orderButton.addEventListener("click", () => {
  if (cart.length === 0) return;
  renderCheckout();
  checkoutSection.hidden = false;
  completeSection.hidden = true;
  checkoutSection.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#back-to-cart").addEventListener("click", () => {
  checkoutSection.hidden = true;
  document.querySelector("#cart").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#fake-payment").addEventListener("click", () => {
  checkoutSection.hidden = true;
  completeSection.hidden = false;
  completeSection.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#new-order").addEventListener("click", () => {
  cart = [];
  renderCart();
  completeSection.hidden = true;
  document.querySelector("#items").scrollIntoView({ behavior: "smooth", block: "start" });
});

renderCart();
