const products = [
  {
    id: 1,
    name: 'Panadol Extra',
    category: 'Không kê đơn',
    activeIngredient: 'Paracetamol 500mg',
    price: 32000,
    stock: 28,
    requiresPrescription: false,
  },
  {
    id: 2,
    name: 'Augmentin 625mg',
    category: 'Thuốc kê đơn',
    activeIngredient: 'Amoxicillin + Clavulanic acid',
    price: 145000,
    stock: 12,
    requiresPrescription: true,
  },
  {
    id: 3,
    name: 'Vitamin C 1000',
    category: 'Vitamin',
    activeIngredient: 'Ascorbic Acid',
    price: 95000,
    stock: 40,
    requiresPrescription: false,
  },
  {
    id: 4,
    name: 'Omeprazole Stada 20mg',
    category: 'Không kê đơn',
    activeIngredient: 'Omeprazole',
    price: 68000,
    stock: 18,
    requiresPrescription: false,
  },
  {
    id: 5,
    name: 'Máy đo huyết áp Yuwell',
    category: 'Thiết bị y tế',
    activeIngredient: 'Thiết bị đo',
    price: 750000,
    stock: 6,
    requiresPrescription: false,
  },
  {
    id: 6,
    name: 'Prednisolone 5mg',
    category: 'Thuốc kê đơn',
    activeIngredient: 'Prednisolone',
    price: 42000,
    stock: 20,
    requiresPrescription: true,
  },
];

const state = {
  query: '',
  category: 'all',
  prescription: 'all',
  cart: [],
};

const refs = {
  searchInput: document.getElementById('searchInput'),
  categoryFilter: document.getElementById('categoryFilter'),
  prescriptionFilter: document.getElementById('prescriptionFilter'),
  productList: document.getElementById('productList'),
  productCount: document.getElementById('productCount'),
  cartList: document.getElementById('cartList'),
  subtotal: document.getElementById('subtotal'),
  vat: document.getElementById('vat'),
  total: document.getElementById('total'),
  customerName: document.getElementById('customerName'),
  customerPhone: document.getElementById('customerPhone'),
  checkoutBtn: document.getElementById('checkoutBtn'),
  checkoutMessage: document.getElementById('checkoutMessage'),
};

function formatCurrency(number) {
  return number.toLocaleString('vi-VN') + ' ₫';
}

function getFilteredProducts() {
  return products.filter((product) => {
    const matchSearch =
      product.name.toLowerCase().includes(state.query) ||
      product.activeIngredient.toLowerCase().includes(state.query);

    const matchCategory = state.category === 'all' || product.category === state.category;

    const matchPrescription =
      state.prescription === 'all' ||
      (state.prescription === 'yes' && product.requiresPrescription) ||
      (state.prescription === 'no' && !product.requiresPrescription);

    return matchSearch && matchCategory && matchPrescription;
  });
}

function inCartQty(productId) {
  return state.cart.find((item) => item.id === productId)?.qty || 0;
}

function renderProducts() {
  const filtered = getFilteredProducts();
  refs.productCount.textContent = `${filtered.length} sản phẩm`;

  if (!filtered.length) {
    refs.productList.innerHTML = '<p>Không tìm thấy sản phẩm phù hợp.</p>';
    return;
  }

  refs.productList.innerHTML = filtered
    .map((product) => {
      const remainingStock = product.stock - inCartQty(product.id);
      return `
        <article class="product-item">
          <div class="tag">${product.category}</div>
          <h3>${product.name}</h3>
          <div class="meta">Hoạt chất: ${product.activeIngredient}</div>
          <div class="meta">Tồn kho: ${remainingStock}</div>
          ${product.requiresPrescription ? '<div class="meta">⚠️ Cần đơn bác sĩ</div>' : ''}
          <div class="price-row">
            <span class="price">${formatCurrency(product.price)}</span>
            <button data-id="${product.id}" ${remainingStock === 0 ? 'disabled' : ''}>Thêm</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderCart() {
  if (!state.cart.length) {
    refs.cartList.innerHTML = '<p>Chưa có sản phẩm trong giỏ.</p>';
  } else {
    refs.cartList.innerHTML = state.cart
      .map(
        (item) => `
          <div class="cart-item">
            <div class="cart-item-head">
              <strong>${item.name}</strong>
              <span>${formatCurrency(item.price * item.qty)}</span>
            </div>
            <div class="meta">${formatCurrency(item.price)} x ${item.qty}</div>
            <div class="qty-controls">
              <button data-action="dec" data-id="${item.id}">-</button>
              <button data-action="inc" data-id="${item.id}">+</button>
              <button class="remove" data-action="remove" data-id="${item.id}">X</button>
            </div>
          </div>
        `,
      )
      .join('');
  }

  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const vat = subtotal * 0.05;
  const total = subtotal + vat;

  refs.subtotal.textContent = formatCurrency(subtotal);
  refs.vat.textContent = formatCurrency(vat);
  refs.total.textContent = formatCurrency(total);

  renderProducts();
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  const currentQty = existing?.qty || 0;

  if (currentQty >= product.stock) return;

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      requiresPrescription: product.requiresPrescription,
      qty: 1,
    });
  }

  renderCart();
}

function updateQty(productId, action) {
  const item = state.cart.find((entry) => entry.id === productId);
  if (!item) return;

  if (action === 'inc') {
    const stock = products.find((product) => product.id === productId)?.stock || 0;
    if (item.qty < stock) item.qty += 1;
  }

  if (action === 'dec') {
    item.qty -= 1;
    if (item.qty <= 0) {
      state.cart = state.cart.filter((entry) => entry.id !== productId);
    }
  }

  if (action === 'remove') {
    state.cart = state.cart.filter((entry) => entry.id !== productId);
  }

  renderCart();
}

function checkout() {
  refs.checkoutMessage.className = 'message';

  if (!state.cart.length) {
    refs.checkoutMessage.textContent = 'Giỏ hàng đang trống.';
    refs.checkoutMessage.classList.add('error');
    return;
  }

  if (!refs.customerName.value.trim() || !refs.customerPhone.value.trim()) {
    refs.checkoutMessage.textContent = 'Vui lòng nhập đầy đủ tên và số điện thoại khách hàng.';
    refs.checkoutMessage.classList.add('error');
    return;
  }

  const hasPrescriptionDrug = state.cart.some((item) => item.requiresPrescription);
  if (hasPrescriptionDrug) {
    refs.checkoutMessage.textContent =
      'Đơn hàng có thuốc kê đơn. Vui lòng xác minh đơn thuốc trước khi xuất bán.';
    refs.checkoutMessage.classList.add('error');
    return;
  }

  refs.checkoutMessage.textContent = 'Tạo đơn thành công. Cảm ơn quý khách!';
  refs.checkoutMessage.classList.add('success');
  state.cart = [];
  refs.customerName.value = '';
  refs.customerPhone.value = '';
  renderCart();
}

refs.searchInput.addEventListener('input', (event) => {
  state.query = event.target.value.trim().toLowerCase();
  renderProducts();
});

refs.categoryFilter.addEventListener('change', (event) => {
  state.category = event.target.value;
  renderProducts();
});

refs.prescriptionFilter.addEventListener('change', (event) => {
  state.prescription = event.target.value;
  renderProducts();
});

refs.productList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;

  addToCart(Number(button.dataset.id));
});

refs.cartList.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id][data-action]');
  if (!button) return;

  updateQty(Number(button.dataset.id), button.dataset.action);
});

refs.checkoutBtn.addEventListener('click', checkout);

renderProducts();
renderCart();
