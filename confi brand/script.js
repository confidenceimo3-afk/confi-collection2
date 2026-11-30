/**
 * CONFI COLLECTION PARIS — Main Client Controller & Event Orchestrator
 * Links UI interactions, modular services, and state management.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // Ensure ConfiApp is available
  if (!window.ConfiApp) {
    console.error('ConfiApp is not loaded.');
    return;
  }

  const App = window.ConfiApp;
  const Auth = window.AuthService;

  // Initialize State & Renders
  App.loadPersistedState();
  App.renderHomepageSections();
  App.updateHeaderCounters();
  App.syncFilterControls();

  /* =========================================
     1. STICKY HEADER & SCROLL BEHAVIOR
     ========================================= */
  const siteHeader = document.getElementById('siteHeader');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }
  });

  // Announcement Bar Dismiss
  const announcementBar = document.getElementById('announcementBar');
  const announcementCloseBtn = document.getElementById('announcementCloseBtn');
  if (announcementCloseBtn && announcementBar) {
    announcementCloseBtn.addEventListener('click', () => {
      announcementBar.style.display = 'none';
    });
  }

  /* =========================================
     2. ROUTING & NAVIGATION
     ========================================= */
  function handleHashRoute() {
    const hash = window.location.hash || '#home';
    if (hash.startsWith('#shop')) {
      App.navigateTo('shop');
    } else if (hash.startsWith('#cart')) {
      App.navigateTo('cart');
    } else if (hash.startsWith('#checkout')) {
      App.navigateTo('checkout');
    } else if (hash.startsWith('#wishlist')) {
      App.navigateTo('wishlist');
    } else if (hash.startsWith('#account')) {
      App.navigateTo('account');
    } else {
      App.navigateTo('home');
    }
  }

  window.addEventListener('hashchange', handleHashRoute);
  if (window.location.hash && window.location.hash !== '#home' && window.location.hash !== '') {
    handleHashRoute();
  }

  // Generic data-route links
  document.addEventListener('click', (e) => {
    const routeTarget = e.target.closest('[data-route]');
    if (routeTarget) {
      const view = routeTarget.getAttribute('data-route');
      window.location.hash = `#${view}`;
      App.navigateTo(view);
    }
  });

  // Category filter shortcuts (from nav, mega menu, universes, footer)
  document.addEventListener('click', (e) => {
    const catLink = e.target.closest('[data-category], [data-filter-cat], [data-filter-target]');
    if (catLink) {
      const category = catLink.getAttribute('data-category') ||
                       catLink.getAttribute('data-filter-cat') ||
                       catLink.getAttribute('data-filter-target');
      const subcategory = catLink.getAttribute('data-filter-sub') || 'ALL';

      window.location.hash = '#shop';
      App.state.activeFilters.category = category;
      App.state.activeFilters.subcategory = subcategory;
      App.state.activeFilters.searchQuery = '';
      App.syncFilterControls();
      App.navigateTo('shop');
    }

    // Direct Brand Filter
    const brandItem = e.target.closest('[data-filter-brand]');
    if (brandItem) {
      const brand = brandItem.getAttribute('data-filter-brand');
      window.location.hash = '#shop';
      App.state.activeFilters.brand = brand;
      App.syncFilterControls();
      App.navigateTo('shop');
    }

    // Sale Shortcuts
    const saleLink = e.target.closest('[data-sale], [data-filter-sale]');
    if (saleLink) {
      window.location.hash = '#shop';
      App.state.activeFilters.onSaleOnly = true;
      App.syncFilterControls();
      App.navigateTo('shop');
    }

    // Sort Shortcuts
    const sortTarget = e.target.closest('[data-sort-target]');
    if (sortTarget) {
      const sort = sortTarget.getAttribute('data-sort-target');
      window.location.hash = '#shop';
      App.state.activeFilters.sortBy = sort;
      App.syncFilterControls();
      App.navigateTo('shop');
    }
  });

  /* =========================================
     3. MOBILE DRAWER NAVIGATION
     ========================================= */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavCloseBtn = document.getElementById('mobileNavCloseBtn');

  if (mobileMenuBtn && mobileNavDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileNavDrawer.classList.add('open');
    });
  }

  if (mobileNavCloseBtn && mobileNavDrawer) {
    mobileNavCloseBtn.addEventListener('click', () => {
      mobileNavDrawer.classList.remove('open');
    });
  }

  // Mobile drawer accordions
  document.querySelectorAll('.mobile-acc-title').forEach(btn => {
    btn.addEventListener('click', () => {
      const content = btn.nextElementSibling;
      if (content) {
        content.classList.toggle('open');
        btn.querySelector('span').textContent = content.classList.contains('open') ? '−' : '+';
      }
    });
  });

  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (mobileNavDrawer) mobileNavDrawer.classList.remove('open');
    });
  });

  /* =========================================
     4. SEARCH OVERLAY & AUTOCOMPLETE
     ========================================= */
  const searchToggleBtn = document.getElementById('searchToggleBtn');
  const searchCloseBtn = document.getElementById('searchCloseBtn');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput = document.getElementById('searchInput');

  if (searchToggleBtn && searchOverlay) {
    searchToggleBtn.addEventListener('click', () => {
      searchOverlay.classList.add('active');
      if (searchInput) searchInput.focus();
    });
  }

  if (searchCloseBtn && searchOverlay) {
    searchCloseBtn.addEventListener('click', () => {
      searchOverlay.classList.remove('active');
    });
  }

  if (searchClearBtn && searchInput) {
    searchClearBtn.addEventListener('click', () => {
      searchInput.value = '';
      App.handleSearchInput('');
      searchInput.focus();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      App.handleSearchInput(e.target.value);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        App.executeSearch(searchInput.value);
      }
    });
  }

  // Click on search suggestion item
  document.addEventListener('click', (e) => {
    const suggestItem = e.target.closest('[data-suggest-id]');
    if (suggestItem) {
      const pid = suggestItem.getAttribute('data-suggest-id');
      if (searchOverlay) searchOverlay.classList.remove('active');
      App.openProductDetails(pid);
    }

    // Click on search history chip
    const chip = e.target.closest('[data-search-term]');
    if (chip) {
      const term = chip.getAttribute('data-search-term');
      if (searchInput) searchInput.value = term;
      App.executeSearch(term);
    }
  });

  /* =========================================
     5. PRODUCT CARD INTERACTIONS (Details, Quick View, Wishlist)
     ========================================= */
  document.addEventListener('click', (e) => {
    // Open product details modal
    const viewTrigger = e.target.closest('[data-view-id], [data-quick-id]');
    if (viewTrigger) {
      const productId = viewTrigger.getAttribute('data-view-id') || viewTrigger.getAttribute('data-quick-id');
      App.openProductDetails(productId);
      return;
    }

    // Toggle Wishlist on heart button
    const wishBtn = e.target.closest('[data-wish-id]');
    if (wishBtn) {
      e.stopPropagation();
      const pid = wishBtn.getAttribute('data-wish-id');
      App.toggleWishlist(pid);
      return;
    }
  });

  // Product Details Modal Controls
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const productDetailModal = document.getElementById('productDetailModal');

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', App.closeProductDetails);
  }

  if (productDetailModal) {
    productDetailModal.addEventListener('click', (e) => {
      if (e.target === productDetailModal) {
        App.closeProductDetails();
      }
    });
  }

  // Gallery Thumbnail Clicks
  document.addEventListener('click', (e) => {
    const thumbBtn = e.target.closest('.thumb-btn');
    if (thumbBtn) {
      document.querySelectorAll('.thumb-btn').forEach(b => b.classList.remove('active'));
      thumbBtn.classList.add('active');
      const newSrc = thumbBtn.getAttribute('data-img-src');
      const mainImg = document.getElementById('modalMainImage');
      if (mainImg) mainImg.src = newSrc;
    }
  });

  // Color Swatch Clicks
  document.addEventListener('click', (e) => {
    const swatch = e.target.closest('.color-swatch-pill');
    if (swatch) {
      document.querySelectorAll('.color-swatch-pill').forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      const colorName = swatch.getAttribute('data-color-name');
      const label = document.getElementById('modalSelectedColorName');
      if (label) label.textContent = colorName;
    }
  });

  // Size Pill Clicks
  document.addEventListener('click', (e) => {
    const sizePill = e.target.closest('.size-pill');
    if (sizePill) {
      document.querySelectorAll('.size-pill').forEach(s => s.classList.remove('active'));
      sizePill.classList.add('active');
    }
  });

  // Quantity Picker in Details Modal
  const modalQtyDecr = document.getElementById('modalQtyDecr');
  const modalQtyIncr = document.getElementById('modalQtyIncr');
  const modalQtyInput = document.getElementById('modalQuantityInput');

  if (modalQtyDecr && modalQtyInput) {
    modalQtyDecr.addEventListener('click', () => {
      let val = parseInt(modalQtyInput.value, 10) || 1;
      if (val > 1) modalQtyInput.value = val - 1;
    });
  }

  if (modalQtyIncr && modalQtyInput) {
    modalQtyIncr.addEventListener('click', () => {
      let val = parseInt(modalQtyInput.value, 10) || 1;
      if (val < 10) modalQtyInput.value = val + 1;
    });
  }

  // Add to Shopping Bag from Modal
  const modalAddToBagBtn = document.getElementById('modalAddToBagBtn');
  if (modalAddToBagBtn) {
    modalAddToBagBtn.addEventListener('click', () => {
      const p = App.state.activeProduct;
      if (!p) return;

      const activeSizePill = document.querySelector('.size-pill.active');
      const activeColorPill = document.querySelector('.color-swatch-pill.active');
      const size = activeSizePill ? activeSizePill.getAttribute('data-size-val') : (p.sizes ? p.sizes[0] : 'One Size');
      const color = activeColorPill ? activeColorPill.getAttribute('data-color-name') : (p.colors ? p.colors[0].name : 'Noir');
      const qty = parseInt(modalQtyInput ? modalQtyInput.value : 1, 10) || 1;

      App.addToCart(p, size, color, qty);
      App.closeProductDetails();
    });
  }

  // Buy Now from Modal (Adds to cart and goes directly to checkout)
  const modalBuyNowBtn = document.getElementById('modalBuyNowBtn');
  if (modalBuyNowBtn) {
    modalBuyNowBtn.addEventListener('click', () => {
      const p = App.state.activeProduct;
      if (!p) return;

      const activeSizePill = document.querySelector('.size-pill.active');
      const activeColorPill = document.querySelector('.color-swatch-pill.active');
      const size = activeSizePill ? activeSizePill.getAttribute('data-size-val') : (p.sizes ? p.sizes[0] : 'One Size');
      const color = activeColorPill ? activeColorPill.getAttribute('data-color-name') : (p.colors ? p.colors[0].name : 'Noir');
      const qty = parseInt(modalQtyInput ? modalQtyInput.value : 1, 10) || 1;

      App.addToCart(p, size, color, qty);
      App.closeProductDetails();
      App.closeCartDrawer();
      window.location.hash = '#checkout';
      App.navigateTo('checkout');
    });
  }

  // Wishlist Button inside Modal
  const modalWishlistBtn = document.getElementById('modalWishlistBtn');
  if (modalWishlistBtn) {
    modalWishlistBtn.addEventListener('click', () => {
      if (App.state.activeProduct) {
        App.toggleWishlist(App.state.activeProduct.id);
      }
    });
  }

  // Share Product from Modal
  const modalShareBtn = document.getElementById('modalShareBtn');
  if (modalShareBtn) {
    modalShareBtn.addEventListener('click', () => {
      const p = App.state.activeProduct;
      if (!p) return;
      const url = window.location.href.split('#')[0] + '#product-' + p.id;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(() => {
          App.showToast('Direct product link copied to clipboard.', 'success');
        });
      } else {
        App.showToast(`Product URL: ${url}`);
      }
    });
  }

  /* =========================================
     6. SIZE GUIDE MODAL
     ========================================= */
  const openSizeGuideBtn = document.getElementById('openSizeGuideBtn');
  const sizeGuideModal = document.getElementById('sizeGuideModal');
  const sizeGuideCloseBtn = document.getElementById('sizeGuideCloseBtn');

  if (openSizeGuideBtn && sizeGuideModal) {
    openSizeGuideBtn.addEventListener('click', () => {
      sizeGuideModal.classList.add('active');
    });
  }

  if (sizeGuideCloseBtn && sizeGuideModal) {
    sizeGuideCloseBtn.addEventListener('click', () => {
      sizeGuideModal.classList.remove('active');
    });
  }

  if (sizeGuideModal) {
    sizeGuideModal.addEventListener('click', (e) => {
      if (e.target === sizeGuideModal) sizeGuideModal.classList.remove('active');
    });
  }

  /* =========================================
     7. WISHLIST TOGGLE & DRAWER
     ========================================= */
  const wishlistToggleBtn = document.getElementById('wishlistToggleBtn');
  if (wishlistToggleBtn) {
    wishlistToggleBtn.addEventListener('click', () => {
      window.location.hash = '#wishlist';
      App.navigateTo('wishlist');
    });
  }

  /* =========================================
     8. SHOPPING CART DRAWER & FULL CART
     ========================================= */
  const cartToggleBtn = document.getElementById('cartToggleBtn');
  const cartCloseBtn = document.getElementById('cartCloseBtn');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerCheckoutBtn = document.getElementById('drawerCheckoutBtn');
  const drawerViewFullCartBtn = document.getElementById('drawerViewFullCartBtn');

  if (cartToggleBtn) {
    cartToggleBtn.addEventListener('click', App.openCartDrawer);
  }

  if (cartCloseBtn) {
    cartCloseBtn.addEventListener('click', App.closeCartDrawer);
  }

  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', App.closeCartDrawer);
  }

  if (drawerCheckoutBtn) {
    drawerCheckoutBtn.addEventListener('click', () => {
      App.closeCartDrawer();
      window.location.hash = '#checkout';
      App.navigateTo('checkout');
    });
  }

  if (drawerViewFullCartBtn) {
    drawerViewFullCartBtn.addEventListener('click', () => {
      App.closeCartDrawer();
      window.location.hash = '#cart';
      App.navigateTo('cart');
    });
  }

  // Cart Drawer Quantity & Remove Handlers
  document.addEventListener('click', (e) => {
    const incrBtn = e.target.closest('[data-cart-incr]');
    if (incrBtn) {
      const id = incrBtn.getAttribute('data-cart-incr');
      const item = App.state.cart.find(i => i.cartItemId === id);
      if (item) App.updateCartQuantity(id, item.quantity + 1);
      return;
    }

    const decrBtn = e.target.closest('[data-cart-decr]');
    if (decrBtn) {
      const id = decrBtn.getAttribute('data-cart-decr');
      const item = App.state.cart.find(i => i.cartItemId === id);
      if (item) App.updateCartQuantity(id, item.quantity - 1);
      return;
    }

    const removeBtn = e.target.closest('[data-cart-remove]');
    if (removeBtn) {
      const id = removeBtn.getAttribute('data-cart-remove');
      App.removeFromCart(id);
      return;
    }

    // Continue Shopping button from empty drawer
    if (e.target.id === 'drawerContinueShoppingBtn') {
      App.closeCartDrawer();
      window.location.hash = '#shop';
      App.navigateTo('shop');
    }
  });

  // Full Cart Promo Code
  const applyPromoBtn = document.getElementById('applyPromoBtn');
  const promoCodeInput = document.getElementById('promoCodeInput');
  if (applyPromoBtn && promoCodeInput) {
    applyPromoBtn.addEventListener('click', () => {
      const code = promoCodeInput.value.trim().toUpperCase();
      if (code === 'CONFI10') {
        App.state.discountCode = 'CONFI10';
        App.state.discountPercentage = 10;
        App.showToast('Promotional voucher CONFI10 applied: 10% privilege discount!', 'success');
        App.navigateTo('cart');
      } else if (code === 'MAISON20') {
        App.state.discountCode = 'MAISON20';
        App.state.discountPercentage = 20;
        App.showToast('VIP Maison voucher MAISON20 applied: 20% discount!', 'success');
        App.navigateTo('cart');
      } else {
        App.showToast('Voucher code invalid or expired.', 'error');
      }
    });
  }

  const proceedToCheckoutBtn = document.getElementById('proceedToCheckoutBtn');
  if (proceedToCheckoutBtn) {
    proceedToCheckoutBtn.addEventListener('click', () => {
      window.location.hash = '#checkout';
      App.navigateTo('checkout');
    });
  }

  /* =========================================
     9. CHECKOUT & PAYSTACK PAYMENT TRIGGER
     ========================================= */
  const triggerPaystackPaymentBtn = document.getElementById('triggerPaystackPaymentBtn');
  if (triggerPaystackPaymentBtn) {
    triggerPaystackPaymentBtn.addEventListener('click', () => {
      App.handleCheckoutPaystack();
    });
  }

  // Order Confirmation Modal Handlers
  const confViewDashboardBtn = document.getElementById('confViewDashboardBtn');
  const confContinueShoppingBtn = document.getElementById('confContinueShoppingBtn');
  const orderConfirmationModal = document.getElementById('orderConfirmationModal');

  if (confViewDashboardBtn) {
    confViewDashboardBtn.addEventListener('click', () => {
      if (orderConfirmationModal) orderConfirmationModal.classList.remove('active');
      window.location.hash = '#account';
      App.navigateTo('account');
    });
  }

  if (confContinueShoppingBtn) {
    confContinueShoppingBtn.addEventListener('click', () => {
      if (orderConfirmationModal) orderConfirmationModal.classList.remove('active');
      window.location.hash = '#shop';
      App.navigateTo('shop');
    });
  }

  /* =========================================
     10. CUSTOMER AUTHENTICATION & ACCOUNT
     ========================================= */
  const accountToggleBtn = document.getElementById('accountToggleBtn');
  const authModal = document.getElementById('authModal');
  const authModalCloseBtn = document.getElementById('authModalCloseBtn');

  if (accountToggleBtn) {
    accountToggleBtn.addEventListener('click', () => {
      if (Auth && Auth.isAuthenticated()) {
        window.location.hash = '#account';
        App.navigateTo('account');
      } else {
        if (authModal) authModal.classList.add('active');
      }
    });
  }

  const openLoginFromGateBtn = document.getElementById('openLoginFromGateBtn');
  if (openLoginFromGateBtn && authModal) {
    openLoginFromGateBtn.addEventListener('click', () => {
      authModal.classList.add('active');
    });
  }

  if (authModalCloseBtn && authModal) {
    authModalCloseBtn.addEventListener('click', () => {
      authModal.classList.remove('active');
    });
  }

  if (authModal) {
    authModal.addEventListener('click', (e) => {
      if (e.target === authModal) authModal.classList.remove('active');
    });
  }

  // Auth Tab Switching
  const authTabLoginBtn = document.getElementById('authTabLoginBtn');
  const authTabRegisterBtn = document.getElementById('authTabRegisterBtn');
  const authLoginPane = document.getElementById('authLoginPane');
  const authRegisterPane = document.getElementById('authRegisterPane');
  const authForgotPane = document.getElementById('authForgotPane');
  const forgotPasswordLink = document.getElementById('forgotPasswordLink');
  const backToLoginBtn = document.getElementById('backToLoginBtn');

  if (authTabLoginBtn) {
    authTabLoginBtn.addEventListener('click', () => {
      authTabLoginBtn.classList.add('active');
      authTabRegisterBtn.classList.remove('active');
      authLoginPane.style.display = 'block';
      authRegisterPane.style.display = 'none';
      if (authForgotPane) authForgotPane.style.display = 'none';
    });
  }

  if (authTabRegisterBtn) {
    authTabRegisterBtn.addEventListener('click', () => {
      authTabRegisterBtn.classList.add('active');
      authTabLoginBtn.classList.remove('active');
      authRegisterPane.style.display = 'block';
      authLoginPane.style.display = 'none';
      if (authForgotPane) authForgotPane.style.display = 'none';
    });
  }

  if (forgotPasswordLink && authForgotPane) {
    forgotPasswordLink.addEventListener('click', () => {
      authLoginPane.style.display = 'none';
      authRegisterPane.style.display = 'none';
      authForgotPane.style.display = 'block';
    });
  }

  if (backToLoginBtn) {
    backToLoginBtn.addEventListener('click', () => {
      authTabLoginBtn.click();
    });
  }

  // Password Visibility Toggle
  document.querySelectorAll('.pwd-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = document.getElementById(targetId);
      if (input) {
        if (input.type === 'password') {
          input.type = 'text';
          btn.textContent = 'HIDE';
        } else {
          input.type = 'password';
          btn.textContent = 'SHOW';
        }
      }
    });
  });

  // Login Form Submission
  const loginForm = document.getElementById('loginForm');
  const loginErrorMsg = document.getElementById('loginErrorMsg');

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const pass = document.getElementById('loginPassword').value.trim();
      const rem = document.getElementById('rememberMeCheckbox').checked;

      if (loginErrorMsg) loginErrorMsg.textContent = '';

      Auth.login(email, pass, rem)
        .then(user => {
          App.showToast(`Welcome back, ${user.fullName}`, 'success');
          if (authModal) authModal.classList.remove('active');
          window.location.hash = '#account';
          App.navigateTo('account');
        })
        .catch(err => {
          if (loginErrorMsg) loginErrorMsg.textContent = err.message;
        });
    });
  }

  // Register Form Submission
  const registerForm = document.getElementById('registerForm');
  const registerErrorMsg = document.getElementById('registerErrorMsg');

  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = {
        firstName: document.getElementById('regFirstName').value.trim(),
        lastName: document.getElementById('regLastName').value.trim(),
        email: document.getElementById('regEmail').value.trim(),
        password: document.getElementById('regPassword').value.trim(),
        phone: document.getElementById('regPhone').value.trim(),
        newsletter: document.getElementById('regNewsletter').checked
      };

      if (registerErrorMsg) registerErrorMsg.textContent = '';

      Auth.register(formData)
        .then(user => {
          App.showToast(`Maison account created for ${user.fullName}`, 'success');
          if (authModal) authModal.classList.remove('active');
          window.location.hash = '#account';
          App.navigateTo('account');
        })
        .catch(err => {
          if (registerErrorMsg) registerErrorMsg.textContent = err.message;
        });
    });
  }

  // Forgot Password Form Submission
  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('forgotEmail').value.trim();
      Auth.forgotPassword(email).then(res => {
        App.showToast(res.message, 'success');
        authTabLoginBtn.click();
      });
    });
  }

  // Account Dashboard Tabs
  document.querySelectorAll('.acc-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.acc-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const tab = btn.getAttribute('data-acc-tab');
      const paneOrders = document.getElementById('accPaneOrders');
      const paneAddrs = document.getElementById('accPaneAddresses');
      const paneProf = document.getElementById('accPaneProfile');

      if (paneOrders) paneOrders.style.display = (tab === 'orders') ? 'block' : 'none';
      if (paneAddrs) paneAddrs.style.display = (tab === 'addresses') ? 'block' : 'none';
      if (paneProf) paneProf.style.display = (tab === 'profile') ? 'block' : 'none';
    });
  });

  // Account Logout Button
  const accountLogoutBtn = document.getElementById('accountLogoutBtn');
  if (accountLogoutBtn) {
    accountLogoutBtn.addEventListener('click', () => {
      Auth.logout().then(() => {
        App.showToast('Signed out of Maison account.');
        window.location.hash = '#home';
        App.navigateTo('home');
      });
    });
  }

  // Order Tracking View Button
  document.addEventListener('click', (e) => {
    const trackBtn = e.target.closest('[data-track-order]');
    if (trackBtn) {
      const ordId = trackBtn.getAttribute('data-track-order');
      App.showOrderTracking(ordId);
    }
  });

  const trackingModalCloseBtn = document.getElementById('trackingModalCloseBtn');
  const trackingModal = document.getElementById('trackingModal');
  if (trackingModalCloseBtn && trackingModal) {
    trackingModalCloseBtn.addEventListener('click', () => {
      trackingModal.classList.remove('active');
    });
  }

  /* =========================================
     11. SHOP CATALOGUE FILTERS & CONTROLS
     ========================================= */
  const catalogCategoryFilter = document.getElementById('catalogCategoryFilter');
  const catalogSortSelect = document.getElementById('catalogSortSelect');
  const filterInStock = document.getElementById('filterInStock');
  const filterOnSale = document.getElementById('filterOnSale');
  const priceRangeSlider = document.getElementById('priceRangeSlider');
  const priceRangeDisplay = document.getElementById('priceRangeDisplay');
  const sidebarResetFiltersBtn = document.getElementById('sidebarResetFiltersBtn');

  if (catalogCategoryFilter) {
    catalogCategoryFilter.addEventListener('change', (e) => {
      App.state.activeFilters.category = e.target.value;
      App.state.activeFilters.subcategory = 'ALL';
      App.renderShopCatalog();
    });
  }

  if (catalogSortSelect) {
    catalogSortSelect.addEventListener('change', (e) => {
      App.state.activeFilters.sortBy = e.target.value;
      App.renderShopCatalog();
    });
  }

  if (filterInStock) {
    filterInStock.addEventListener('change', (e) => {
      App.state.activeFilters.inStockOnly = e.target.checked;
      App.renderShopCatalog();
    });
  }

  if (filterOnSale) {
    filterOnSale.addEventListener('change', (e) => {
      App.state.activeFilters.onSaleOnly = e.target.checked;
      App.renderShopCatalog();
    });
  }

  if (priceRangeSlider && priceRangeDisplay) {
    priceRangeSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      App.state.activeFilters.maxPrice = val;
      priceRangeDisplay.textContent = App.formatMoney(val);
      App.renderShopCatalog();
    });
  }

  // Rating Filter Radios
  document.querySelectorAll('input[name="ratingFilter"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      App.state.activeFilters.rating = parseFloat(e.target.value) || 0;
      App.renderShopCatalog();
    });
  });

  // Reset Filters
  function resetAllFilters() {
    App.state.activeFilters = {
      category: 'ALL',
      subcategory: 'ALL',
      brand: 'ALL',
      minPrice: 0,
      maxPrice: 3000000,
      sizes: [],
      colors: [],
      rating: 0,
      inStockOnly: false,
      onSaleOnly: false,
      sortBy: 'featured',
      searchQuery: ''
    };
    App.syncFilterControls();
    App.renderShopCatalog();
    App.showToast('All filters reset.');
  }

  if (sidebarResetFiltersBtn) {
    sidebarResetFiltersBtn.addEventListener('click', resetAllFilters);
  }

  document.addEventListener('click', (e) => {
    if (e.target.id === 'resetCatalogFiltersBtn') {
      resetAllFilters();
    }

    // Clear individual filter pill
    const clearPill = e.target.closest('[data-clear-pill]');
    if (clearPill) {
      const pillType = clearPill.getAttribute('data-clear-pill');
      if (pillType === 'category') App.state.activeFilters.category = 'ALL';
      if (pillType === 'subcategory') App.state.activeFilters.subcategory = 'ALL';
      if (pillType === 'brand') App.state.activeFilters.brand = 'ALL';
      if (pillType === 'onSaleOnly') App.state.activeFilters.onSaleOnly = false;
      if (pillType === 'inStockOnly') App.state.activeFilters.inStockOnly = false;
      if (pillType === 'searchQuery') App.state.activeFilters.searchQuery = '';
      App.syncFilterControls();
      App.renderShopCatalog();
    }
  });

  /* =========================================
     12. NEWSLETTER FORM
     ========================================= */
  const subscribeForm = document.getElementById('subscribeForm');
  const subscribeEmail = document.getElementById('subscribeEmail');
  const subscribeFeedback = document.getElementById('subscribeFeedback');

  if (subscribeForm && subscribeEmail && subscribeFeedback) {
    subscribeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = subscribeEmail.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email)) {
        subscribeFeedback.textContent = 'Please enter a valid email address to receive Maison invitations.';
        subscribeFeedback.className = 'subscribe-feedback error';
        return;
      }

      subscribeFeedback.textContent =
        'Thank you. You are now inscribed in the private registry of CONFI COLLECTION PARIS.';
      subscribeFeedback.className = 'subscribe-feedback success';
      subscribeEmail.value = '';
      App.showToast('Subscribed to CONFI COLLECTION PARIS', 'success');
    });
  }

  console.log('[CONFI COLLECTION PARIS] Application successfully initialized with 365 authentic luxury creations.');
});
