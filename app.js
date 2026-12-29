const categories = [
  { id: 'all', name: 'الكل', icon: 'fa-solid fa-border-all' },
  { id: 'mains', name: 'الأطباق الرئيسية', icon: 'fa-solid fa-bell-concierge' },
  { id: 'appetizers', name: 'المقبلات', icon: 'fa-solid fa-bowl-food' },
  { id: 'drinks', name: 'المشروبات', icon: 'fa-solid fa-mug-hot' },
  { id: 'desserts', name: 'الحلويات', icon: 'fa-solid fa-cake-candles' }
];

const dishes = [
  {
    id: 1,
    name: 'باستا ألفريدو',
    price: 55,
    category: 'mains',
    img: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 2,
    name: 'ستيك مشوي',
    price: 89,
    category: 'mains',
    img: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 3,
    name: 'برجر اللحم',
    price: 45,
    category: 'mains',
    img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 4,
    name: 'كيك الشوكولاتة',
    price: 28,
    category: 'desserts',
    img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 5,
    name: 'سلطة سيزر',
    price: 32,
    category: 'appetizers',
    img: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 6,
    name: 'عصير مانجو طازج',
    price: 18,
    category: 'drinks',
    img: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=600&q=80'
  }
];

let activeCategory = 'all';
let cart = JSON.parse(localStorage.getItem('almazaq_cart')) || [];
let favorites = JSON.parse(localStorage.getItem('almazaq_favs')) || [];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  renderCategories();
  renderDishes();
  updateCartUI();
  initSlider();
  setupEventListeners();
});

// Render Categories
function renderCategories() {
  const container = document.getElementById('categoriesContainer');
  container.innerHTML = categories.map(cat => `
    <button class="cat-card ${cat.id === activeCategory ? 'active' : ''}" onclick="filterByCategory('${cat.id}')">
      <i class="${cat.icon}"></i>
      <span>${cat.name}</span>
    </button>
  `).join('');
}

// Render Dishes
function renderDishes() {
  const container = document.getElementById('dishesContainer');
  const filtered = activeCategory === 'all' ? dishes : dishes.filter(d => d.category === activeCategory);

  container.innerHTML = filtered.map(dish => {
    const isFav = favorites.includes(dish.id);
    return `
      <article class="dish-card">
        <div class="dish-img-wrap">
          <img src="${dish.img}" alt="${dish.name}" loading="lazy">
          <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFav(${dish.id})" aria-label="إضافة للمفضلة">
            <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
          </button>
        </div>
        <div class="dish-body">
          <div class="dish-top">
            <h3 class="dish-title">${dish.name}</h3>
            <span class="dish-price">${dish.price} ر.س</span>
          </div>
          <button class="add-to-cart-btn" onclick="addToCart(${dish.id})">
            <i class="fa-solid fa-plus"></i> أضف للسلة
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function filterByCategory(catId) {
  activeCategory = catId;
  renderCategories();
  renderDishes();
}

function toggleFav(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(f => f !== id);
    showToast('تمت الإزالة من المفضلة');
  } else {
    favorites.push(id);
    showToast('تمت الإضافة إلى المفضلة ❤️');
  }
  localStorage.setItem('almazaq_favs', JSON.stringify(favorites));
  renderDishes();
}

// Cart Functions
function addToCart(id) {
  const dish = dishes.find(d => d.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...dish, qty: 1 });
  }
  saveAndUpdateCart();
  showToast(`تمت إضافة "${dish.name}" إلى السلة`);
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }
  saveAndUpdateCart();
}

function saveAndUpdateCart() {
  localStorage.setItem('almazaq_cart', JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const countEl = document.getElementById('cartCount');
  const container = document.getElementById('cartItemsContainer');
  const totalEl = document.getElementById('cartTotal');

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  countEl.textContent = totalItems;
  totalEl.textContent = `${totalPrice} ر.س`;

  if (cart.length === 0) {
    container.innerHTML = '<p style="text-align:center; color:#6c757d; margin-top:40px;">السلة فارغة حالياً</p>';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <strong>${item.name}</strong>
        <div class="text-accent">${item.price * item.qty} ر.س</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Slider
let currentSlide = 0;
function initSlider() {
  const slides = document.querySelectorAll('.hero-slide');
  const dotsContainer = document.getElementById('sliderDots');

  dotsContainer.innerHTML = Array.from(slides).map((_, idx) =>
    `<span class="dot ${idx === 0 ? 'active' : ''}" onclick="goToSlide(${idx})"></span>`
  ).join('');

  document.getElementById('nextSlide').onclick = () => goToSlide((currentSlide + 1) % slides.length);
  document.getElementById('prevSlide').onclick = () => goToSlide((currentSlide - 1 + slides.length) % slides.length);

  setInterval(() => goToSlide((currentSlide + 1) % slides.length), 6000);
}

function goToSlide(index) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.dot');
  slides[currentSlide].classList.remove('active');
  dots[currentSlide].classList.remove('active');
  currentSlide = index;
  slides[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');
}

// Modals & Events
function openModal(id) {
  document.getElementById(id).classList.add('active');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('active');
}

function setupEventListeners() {
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  mobileToggle.onclick = () => navMenu.classList.toggle('active');

  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  document.getElementById('openCartBtn').onclick = () => {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
  };
  const closeCart = () => {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
  };
  document.getElementById('closeCartBtn').onclick = closeCart;
  cartOverlay.onclick = closeCart;

  document.getElementById('openReserveBtn').onclick = () => openModal('reserveModal');

  document.getElementById('reserveForm').onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('guestName').value;
    closeModal('reserveModal');
    e.target.reset();
    showToast(`تم تأكيد حجز الطاولة باسم ${name} بنجاح!`);
  };

  document.getElementById('checkoutBtn').onclick = () => {
    if (cart.length === 0) return showToast('أضف أطباقاً للسلة أولاً');
    cart = [];
    saveAndUpdateCart();
    closeCart();
    showToast('تم إرسال طلبك بنجاح! شكراً لك');
  };
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}
// في دالة updateCartUI داخل أزرار الكمية:
<button type="button" class="qty-btn" aria-label="تقليل كمية ${item.name}" onclick="changeQty(${item.id}, -1)">-</button>
<span>${item.qty}</span>
<button type="button" class="qty-btn" aria-label="زيادة كمية ${item.name}" onclick="changeQty(${item.id}, 1)">+</button>

// في دالة initSlider داخل dotsContainer:
dotsContainer.innerHTML = Array.from(slides).map((_, idx) =>
  `<button type="button" class="dot ${idx === 0 ? 'active' : ''}" role="tab" aria-selected="${idx === 0}" aria-label="الانتقال إلى الشريحة ${idx + 1}" onclick="goToSlide(${idx})"></button>`
).join('');

// في دالة setupEventListeners لإغلاق السلة والنافذة بزر Escape وتحديث aria-expanded:
mobileToggle.onclick = () => {
  const isOpen = navMenu.classList.toggle('active');
  mobileToggle.setAttribute('aria-expanded', isOpen);
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeCart();
    closeModal('reserveModal');
  }
});
