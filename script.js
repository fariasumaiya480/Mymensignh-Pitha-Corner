const cart = new Map();
const deliveryFee = 60;
const money = n => "৳" + Number(n).toLocaleString("bn-BD");
const bn = n => Number(n).toLocaleString("bn-BD");

document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});
document.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
  document.getElementById("navLinks").classList.remove("open");
}));

document.querySelectorAll(".product-card").forEach(card => {
  card.querySelector(".add-btn").addEventListener("click", () => {
    const name = card.dataset.name;
    const price = Number(card.dataset.price);
    const current = cart.get(name);
    cart.set(name, { price, qty: (current?.qty || 0) + 1 });
    renderCart();
    document.getElementById("order").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

function renderCart() {
  const root = document.getElementById("cartItems");
  const entries = [...cart.entries()];
  const totalQty = entries.reduce((sum, [, item]) => sum + item.qty, 0);
  const subtotal = entries.reduce((sum, [, item]) => sum + item.price * item.qty, 0);
  document.getElementById("cartCount").textContent = bn(totalQty) + " আইটেম";
  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("grandTotal").textContent = money(subtotal + deliveryFee);

  if (!entries.length) {
    root.innerHTML = '<div class="empty-cart">এখনো কোনো আইটেম যোগ করা হয়নি।<br>মেনু থেকে পছন্দের পিঠা যোগ করুন।</div>';
    return;
  }
  root.innerHTML = entries.map(([name, item]) => `
    <div class="cart-row">
      <div><b>${name}</b><small>${money(item.price)} / পিস</small></div>
      <div class="qty-control">
        <button type="button" aria-label="${name} কমান" data-action="minus" data-name="${name}">−</button>
        <span>${bn(item.qty)}</span>
        <button type="button" aria-label="${name} বাড়ান" data-action="plus" data-name="${name}">+</button>
      </div>
      <div class="line-price">${money(item.price * item.qty)}</div>
    </div>`).join("");

  root.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      const name = button.dataset.name;
      const item = cart.get(name);
      if (button.dataset.action === "plus") item.qty += 1;
      else item.qty -= 1;
      if (item.qty <= 0) cart.delete(name);
      renderCart();
    });
  });
}

document.getElementById("orderForm").addEventListener("submit", event => {
  event.preventDefault();
  const error = document.getElementById("formError");
  const entries = [...cart.entries()];
  const totalQty = entries.reduce((sum, [, item]) => sum + item.qty, 0);
  if (!entries.length) {
    error.textContent = "অনুগ্রহ করে আগে মেনু থেকে পছন্দের আইটেম যোগ করুন।";
    return;
  }
  if (totalQty < 10) {
    error.textContent = "ন্যূনতম অর্ডার ১০ পিস। অনুগ্রহ করে পরিমাণ বাড়ান।";
    return;
  }
  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const note = document.getElementById("customerNote").value.trim();
  const subtotal = entries.reduce((sum, [, item]) => sum + item.price * item.qty, 0);
  const lines = entries.map(([itemName, item]) => `${itemName}: ${item.qty} পিস × ${item.price} টাকা = ${item.qty * item.price} টাকা`);
  const subject = "নতুন অর্ডার - Mymensingh Pitha Corner";
  const body = [
    "Mymensingh Pitha Corner-এ নতুন অর্ডার:",
    "",
    "নাম: " + name,
    "মোবাইল: " + phone,
    "ডেলিভারি ঠিকানা: " + address,
    "",
    "অর্ডারের তালিকা:",
    ...lines,
    "",
    "মোট পরিমাণ: " + totalQty + " পিস",
    "পণ্যের মূল্য: " + subtotal + " টাকা",
    "ডেলিভারি চার্জ: " + deliveryFee + " টাকা",
    "সর্বমোট: " + (subtotal + deliveryFee) + " টাকা",
    "অতিরিক্ত নির্দেশনা: " + (note || "নেই")
  ].join("\n");
  error.textContent = "WhatsApp খুলছে…";
  const whatsappNumber = "8801644889065";
  const whatsappMessage = body;
  const whatsappUrl = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(whatsappMessage);
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
});

renderCart();
