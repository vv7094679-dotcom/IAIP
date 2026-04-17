/* ===================================================
   FinHub — E-commerce Landing Page
   JavaScript — Interactivity
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Navbar Scroll Effect ---------- */
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  /* ---------- Mobile Menu ---------- */
  const hamburger  = document.getElementById('nav-hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const overlay    = document.getElementById('mobile-overlay');

  function toggleMobileMenu() {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('open');
    overlay.classList.toggle('show');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  }

  hamburger.addEventListener('click', toggleMobileMenu);
  overlay.addEventListener('click', toggleMobileMenu);

  // Close mobile menu on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (mobileMenu.classList.contains('open')) toggleMobileMenu();
    });
  });

  /* ---------- Auth Modal ---------- */
  const modalOverlay  = document.getElementById('auth-modal');
  const modal         = modalOverlay.querySelector('.modal');
  const modalTabs     = modalOverlay.querySelectorAll('.modal-tab');
  const modalForms    = modalOverlay.querySelectorAll('.modal-form');
  const modalTitle    = modalOverlay.querySelector('.modal-title');
  const modalSubtitle = modalOverlay.querySelector('.modal-subtitle');

  // Open modal from any trigger
  document.querySelectorAll('[data-open-auth]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  // Close modal
  modalOverlay.querySelector('.modal-close').addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  function openModal() {
    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Tab switching
  modalTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      modalTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      modalForms.forEach(f => f.classList.remove('active'));
      document.getElementById(`form-${target}`).classList.add('active');

      if (target === 'login') {
        modalTitle.textContent = 'Welcome Back';
        modalSubtitle.textContent = 'Sign in to your FinHub account';
      } else {
        modalTitle.textContent = 'Create Account';
        modalSubtitle.textContent = 'Join FinHub for exclusive deals';
      }
    });
  });

  // Form submissions
  document.getElementById('form-login').addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('✓', 'Logged in successfully! Welcome back.');
    closeModal();
  });

  document.getElementById('form-signup').addEventListener('submit', (e) => {
    e.preventDefault();
    showToast('✓', 'Account created! Welcome to FinHub.');
    closeModal();
  });

  /* ---------- Simulated Google Login ---------- */
  const googleModal = document.getElementById('google-modal');
  
  function openGoogleModal() {
    closeModal(); // Close main auth modal if open
    googleModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  
  function closeGoogleModal() {
    googleModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Open google modal when picking Google from login/signup
  document.getElementById('btn-google').addEventListener('click', openGoogleModal);
  document.getElementById('btn-google-signup').addEventListener('click', openGoogleModal);
  document.getElementById('google-modal-close').addEventListener('click', closeGoogleModal);
  
  // Handle picking an account
  document.querySelectorAll('.google-account-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const email = btn.dataset.email;
      closeGoogleModal();
      showToast('✓', `Successfully logged in as ${email}`);
      
      // Update UI
      const navAuthBtn = document.getElementById('btn-auth-nav');
      if (navAuthBtn) {
        navAuthBtn.textContent = 'My Account';
        navAuthBtn.removeAttribute('data-open-auth');
        // Replace click handler by creating a clone and swapping it, or just overwrite behavior
        const newBtn = navAuthBtn.cloneNode(true);
        newBtn.addEventListener('click', () => {
          showToast('👋', `Hi there! Logged in as ${email}`);
        });
        navAuthBtn.parentNode.replaceChild(newBtn, navAuthBtn);
      }
    });
  });


  /* ---------- Cart System ---------- */
  const cart = [];
  const cartDrawer     = document.getElementById('cart-drawer');
  const cartOverlay    = document.getElementById('cart-overlay');
  const cartItemsEl    = document.getElementById('cart-drawer-items');
  const cartEmptyEl    = document.getElementById('cart-empty');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const cartFooterEl   = document.getElementById('cart-drawer-footer');
  const cartBadge      = document.querySelector('.cart-badge');

  // Open / Close drawer
  function openCart() {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('show');
    document.body.style.overflow = '';
  }

  document.getElementById('btn-cart').addEventListener('click', openCart);
  document.getElementById('cart-drawer-close').addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);
  document.getElementById('btn-continue-shopping').addEventListener('click', (e) => {
    closeCart();
  });

  // Parse price string like "₹4,999" → 4999
  function parsePrice(str) {
    return parseInt(str.replace(/[^\d]/g, ''), 10) || 0;
  }

  // Format number to INR string
  function formatPrice(num) {
    return '₹' + num.toLocaleString('en-IN');
  }

  // Update cart badge count
  function updateBadge() {
    const total = cart.reduce((sum, item) => sum + item.qty, 0);
    cartBadge.textContent = total;
    cartBadge.style.transform = 'scale(1.3)';
    setTimeout(() => cartBadge.style.transform = 'scale(1)', 200);
  }

  // Render cart items
  function renderCart() {
    // Remove all item rows (keep the empty message element)
    cartItemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());

    if (cart.length === 0) {
      cartEmptyEl.style.display = 'flex';
      cartFooterEl.style.display = 'none';
    } else {
      cartEmptyEl.style.display = 'none';
      cartFooterEl.style.display = 'block';

      cart.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
          <img class="cart-item-img" src="${item.image}" alt="${item.name}" />
          <div class="cart-item-details">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">${formatPrice(item.price)}</div>
            <div class="cart-item-qty">
              <button class="qty-btn" data-action="dec" data-idx="${idx}">−</button>
              <span>${item.qty}</span>
              <button class="qty-btn" data-action="inc" data-idx="${idx}">+</button>
            </div>
          </div>
          <button class="cart-item-remove" data-idx="${idx}" aria-label="Remove item">✕</button>
        `;
        cartItemsEl.appendChild(row);
      });
    }

    // Update subtotal
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    cartSubtotalEl.textContent = formatPrice(subtotal);
    updateBadge();
  }

  // Event delegation for cart item actions
  cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-idx]');
    if (!btn) return;
    const idx = parseInt(btn.dataset.idx, 10);

    if (btn.classList.contains('cart-item-remove')) {
      const removed = cart.splice(idx, 1)[0];
      showToast('🗑️', `${removed.name} removed from cart`);
    } else if (btn.dataset.action === 'inc') {
      cart[idx].qty++;
    } else if (btn.dataset.action === 'dec') {
      cart[idx].qty--;
      if (cart[idx].qty <= 0) {
        const removed = cart.splice(idx, 1)[0];
        showToast('🗑️', `${removed.name} removed from cart`);
      }
    }
    renderCart();
  });

  // Checkout button
  document.getElementById('btn-checkout').addEventListener('click', () => {
    if (cart.length > 0) {
      showToast('✓', 'Order placed successfully! Thank you for shopping.');
      cart.length = 0;
      renderCart();
      closeCart();
    }
  });

  // Add to Cart buttons
  document.querySelectorAll('.btn-add-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const card  = btn.closest('.product-card');
      const name  = card.querySelector('.product-name').textContent;
      const priceText = card.querySelector('.product-price').childNodes[0].textContent.trim();
      const price = parsePrice(priceText);
      const image = card.querySelector('.product-image img').src;

      // Check if already in cart
      const existing = cart.find(item => item.name === name);
      if (existing) {
        existing.qty++;
      } else {
        cart.push({ name, price, image, qty: 1 });
      }

      showToast('🛒', `${name} added to cart`);
      renderCart();

      // Brief button feedback
      const originalText = btn.textContent;
      btn.textContent = '✓ Added';
      btn.disabled = true;
      setTimeout(() => { btn.textContent = originalText; btn.disabled = false; }, 1000);
    });
  });

  renderCart();

  /* ---------- Wishlist Buttons ---------- */
  document.querySelectorAll('.quick-action-btn[title="Wishlist"]').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.innerHTML = '❤️';
      showToast('❤️', 'Added to your wishlist');
    });
  });

  /* ---------- Toast Notifications ---------- */
  const toastContainer = document.getElementById('toast-container');

  function showToast(icon, message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon">${icon}</span> ${message}`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
  }

  /* ---------- Countdown Timer ---------- */
  function updateCountdown() {
    // Set sale end date to 2 days from now
    const now = new Date();
    const end = new Date(now);
    end.setDate(end.getDate() + 2);
    end.setHours(23, 59, 59, 0);

    const diff = end - now;
    const hours   = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    const hoursEl   = document.getElementById('timer-hours');
    const minutesEl = document.getElementById('timer-minutes');
    const secondsEl = document.getElementById('timer-seconds');

    if (hoursEl)   hoursEl.textContent   = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- Newsletter ---------- */
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      if (input.value.trim()) {
        showToast('📧', "You're subscribed! Check your inbox.");
        input.value = '';
      }
    });
  }

  /* ---------- Scroll Reveal ---------- */
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealElements.forEach(el => revealObserver.observe(el));

  /* ---------- Smooth scroll for anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});
