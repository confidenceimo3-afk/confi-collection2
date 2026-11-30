/**
 * CONFI COLLECTION PARIS - Core Application Controller
 * High-performance luxury e-commerce engine with dynamic state management.
 */

(function (window, document) {
  'use strict';

  // Format currency in Nigerian Naira (NGN)
  function formatMoney(amount) {
    if (isNaN(amount) || amount === null) return '₦0';
    return '₦' + Math.round(amount).toLocaleString('en-NG');
  }

  // Application State
  const AppState = {
    products: window.CONFI_PRODUCTS || [],
    cart: [],
    wishlist: [],
    recentlyViewed: [],
    searchHistory: [],
    activeView: 'home', // 'home' | 'shop' | 'cart' | 'checkout' | 'account' | 'wishlist'
    activeFilters: {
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
    },
    catalogPage: 1,
    itemsPerPage: 12,
    activeProduct: null,
    discountCode: null,
    discountPercentage: 0,
    shippingFee: 0,
    freeShippingThreshold: 150000
  };

  // LocalStorage Keys
  const LS_KEYS = {
    CART: 'confi_cart_items',
    WISHLIST: 'confi_wishlist_ids',
    RECENT: 'confi_recently_viewed',
    SEARCH_HIST: 'confi_search_history'
  };

  // Initialize State from Storage
  function loadPersistedState() {
    try {
      const savedCart = localStorage.getItem(LS_KEYS.CART);
      if (savedCart) AppState.cart = JSON.parse(savedCart);
    } catch (e) { AppState.cart = []; }

    try {
      const savedWish = localStorage.getItem(LS_KEYS.WISHLIST);
      if (savedWish) AppState.wishlist = JSON.parse(savedWish);
    } catch (e) { AppState.wishlist = []; }

    try {
      const savedRecent = localStorage.getItem(LS_KEYS.RECENT);
      if (savedRecent) AppState.recentlyViewed = JSON.parse(savedRecent);
    } catch (e) { AppState.recentlyViewed = []; }

    try {
      const savedSearch = localStorage.getItem(LS_KEYS.SEARCH_HIST);
      if (savedSearch) AppState.searchHistory = JSON.parse(savedSearch);
      else AppState.searchHistory = ['Capucines', 'Horizon 55', 'Loafers', 'Silk Gown', 'Chronograph'];
    } catch (e) { AppState.searchHistory = []; }
  }

  function saveCart() {
    try { localStorage.setItem(LS_KEYS.CART, JSON.stringify(AppState.cart)); } catch (e) {}
    updateHeaderCounters();
  }

  function saveWishlist() {
    try { localStorage.setItem(LS_KEYS.WISHLIST, JSON.stringify(AppState.wishlist)); } catch (e) {}
    updateHeaderCounters();
  }

  function saveRecentlyViewed() {
    try { localStorage.setItem(LS_KEYS.RECENT, JSON.stringify(AppState.recentlyViewed)); } catch (e) {}
  }

  function saveSearchHistory() {
    try { localStorage.setItem(LS_KEYS.SEARCH_HIST, JSON.stringify(AppState.searchHistory)); } catch (e) {}
  }

  // Toast Notification
  let toastTimer = null;
  function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMessage');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.className = `toast show ${type}`;

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.className = 'toast';
    }, 3800);
  }

  // Header Counters & Dynamic Animations
  function updateHeaderCounters() {
    const totalCartCount = AppState.cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalWishCount = AppState.wishlist.length;

    const cartBadge = document.getElementById('cartCount');
    const drawerBadge = document.getElementById('drawerCount');
    const wishBadge = document.getElementById('wishlistCount');
    const mobileCartBadge = document.getElementById('mobileCartCount');
    const mobileWishBadge = document.getElementById('mobileWishCount');

    if (cartBadge) cartBadge.textContent = totalCartCount;
    if (drawerBadge) drawerBadge.textContent = totalCartCount;
    if (wishBadge) wishBadge.textContent = totalWishCount;
    if (mobileCartBadge) mobileCartBadge.textContent = totalCartCount;
    if (mobileWishBadge) mobileWishBadge.textContent = totalWishCount;

    // Mobile sticky checkout bar visibility
    const mobileStickyBar = document.getElementById('mobileStickyCheckoutBar');
    if (mobileStickyBar) {
      if (AppState.activeView === 'checkout' && AppState.cart.length > 0) {
        const totals = getCartTotals();
        mobileStickyBar.style.display = 'flex';
        const stickyTot = document.getElementById('mobileStickyTotal');
        if (stickyTot) stickyTot.textContent = formatMoney(totals.grandTotal);
      } else {
        mobileStickyBar.style.display = 'none';
      }
    }
  }

  function animateBadgePop() {
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(b => {
      b.classList.remove('badge-pop');
      void b.offsetWidth; // trigger reflow
      b.classList.add('badge-pop');
    });
  }

  // View Switcher (Router)
  function navigateTo(viewName, params = {}) {
    AppState.activeView = viewName;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Hide all main view containers
    const homeView = document.getElementById('homeViewContainer');
    const shopView = document.getElementById('shopViewContainer');
    const accountView = document.getElementById('accountViewContainer');
    const cartView = document.getElementById('cartViewContainer');
    const checkoutView = document.getElementById('checkoutViewContainer');
    const wishlistView = document.getElementById('wishlistViewContainer');

    if (homeView) homeView.style.display = (viewName === 'home') ? 'block' : 'none';
    if (shopView) shopView.style.display = (viewName === 'shop') ? 'block' : 'none';
    if (accountView) accountView.style.display = (viewName === 'account') ? 'block' : 'none';
    if (cartView) cartView.style.display = (viewName === 'cart') ? 'block' : 'none';
    if (checkoutView) checkoutView.style.display = (viewName === 'checkout') ? 'block' : 'none';
    if (wishlistView) wishlistView.style.display = (viewName === 'wishlist') ? 'block' : 'none';

    // Route-specific triggers
    if (viewName === 'shop') {
      if (params.category) AppState.activeFilters.category = params.category;
      if (params.subcategory) AppState.activeFilters.subcategory = params.subcategory;
      if (params.search) AppState.activeFilters.searchQuery = params.search;
      if (params.onSale) AppState.activeFilters.onSaleOnly = true;
      if (params.isNew) AppState.activeFilters.sortBy = 'new';
      if (params.isBestSeller) AppState.activeFilters.sortBy = 'bestseller';
      AppState.catalogPage = 1;
      syncFilterControls();
      renderShopCatalog(false);
    } else if (viewName === 'account') {
      renderAccountDashboard();
    } else if (viewName === 'cart') {
      renderFullCartPage();
    } else if (viewName === 'checkout') {
      renderCheckoutPage();
    } else if (viewName === 'wishlist') {
      renderWishlistPage();
    }

    updateHeaderCounters();
  }

  // Product Filtering & Sorting Engine
  function getFilteredProducts() {
    const f = AppState.activeFilters;
    let list = [...AppState.products];

    // Category filter
    if (f.category && f.category !== 'ALL') {
      list = list.filter(p => p.category.toLowerCase() === f.category.toLowerCase() ||
        p.category.toLowerCase().includes(f.category.toLowerCase()));
    }

    // Subcategory filter
    if (f.subcategory && f.subcategory !== 'ALL') {
      list = list.filter(p => p.subcategory.toLowerCase() === f.subcategory.toLowerCase());
    }

    // Brand filter
    if (f.brand && f.brand !== 'ALL') {
      list = list.filter(p => p.brand.toLowerCase() === f.brand.toLowerCase());
    }

    // Price range
    if (f.minPrice > 0) list = list.filter(p => p.price >= f.minPrice);
    if (f.maxPrice < 3000000) list = list.filter(p => p.price <= f.maxPrice);

    // Rating
    if (f.rating > 0) list = list.filter(p => p.rating >= f.rating);

    // In Stock Only
    if (f.inStockOnly) list = list.filter(p => p.inStock && p.stock > 0);

    // On Sale Only
    if (f.onSaleOnly) list = list.filter(p => p.isSale || p.discount > 0);

    // Size filter
    if (f.sizes && f.sizes.length > 0) {
      list = list.filter(p => p.sizes && p.sizes.some(s => f.sizes.includes(s)));
    }

    // Color filter
    if (f.colors && f.colors.length > 0) {
      list = list.filter(p => p.colors && p.colors.some(c => f.colors.includes(c.name)));
    }

    // Search Query (name, brand, category, subcategory, description, specifications)
    if (f.searchQuery && f.searchQuery.trim() !== '') {
      const q = f.searchQuery.trim().toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.specifications && p.specifications.some(s => s.toLowerCase().includes(q)))
      );
    }

    // Sorting
    switch (f.sortBy) {
      case 'new':
        list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
      case 'price-low':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'bestseller':
        list.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0) || b.reviewsCount - a.reviewsCount);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount':
        list.sort((a, b) => (b.discount || 0) - (a.discount || 0));
        break;
      case 'featured':
      default:
        break;
    }

    return list;
  }

  // HTML Generator for Luxury Product Card
  function createProductCardHTML(p) {
    const isWish = AppState.wishlist.includes(p.id);
    const badgeHTML = p.isSale ? `<span class="prod-badge badge-sale">-${p.discount}% OFF</span>` :
                      p.isNew ? `<span class="prod-badge badge-new">NEW RUNWAY</span>` :
                      p.isBestSeller ? `<span class="prod-badge badge-best">ICONIC</span>` : '';

    const colorsHTML = (p.colors || []).slice(0, 3).map(c => 
      `<span class="card-color-dot" style="background-color: ${c.hex};" title="${c.name}"></span>`
    ).join('');

    return `
      <article class="luxury-product-card" data-product-id="${p.id}">
        <div class="prod-media-wrapper">
          ${badgeHTML}
          <button class="prod-wish-btn ${isWish ? 'active' : ''}" data-wish-id="${p.id}" aria-label="Add to Wishlist">
            <svg viewBox="0 0 24 24">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
          <div class="prod-img-box" data-view-id="${p.id}">
            <img class="img-primary" src="${p.primaryImage}" alt="${p.name}" loading="lazy" />
            <img class="img-secondary" src="${p.secondaryImage}" alt="${p.name} alternate view" loading="lazy" />
          </div>
          <button class="prod-quick-add" data-quick-id="${p.id}">QUICK VIEW &bull; SELECT SIZE</button>
        </div>
        <div class="prod-info-box">
          <div class="prod-brand-row">
            <span class="prod-brand-name">${p.brand}</span>
            <div class="prod-color-dots">${colorsHTML}</div>
          </div>
          <h3 class="prod-title" data-view-id="${p.id}">${p.name}</h3>
          <div class="prod-rating-row">
            <div class="star-rating-stars">
              ${'★'.repeat(Math.floor(p.rating))}${'☆'.repeat(5 - Math.floor(p.rating))}
            </div>
            <span class="rating-val">${p.rating.toFixed(1)}</span>
            <span class="review-count">(${p.reviewsCount})</span>
          </div>
          <div class="prod-price-row">
            <span class="price-current">${formatMoney(p.price)}</span>
            ${p.previousPrice > p.price ? `<span class="price-previous">${formatMoney(p.previousPrice)}</span>` : ''}
          </div>
        </div>
      </article>
    `;
  }

  // Render Homepage Featured Collections
  function renderHomepageSections() {
    const products = AppState.products;

    // 1. Women's Latest
    const womensList = products.filter(p => p.category.includes('Women')).slice(0, 8);
    const womensGrid = document.getElementById('womensLatestGrid');
    if (womensGrid) womensGrid.innerHTML = womensList.map(createProductCardHTML).join('');

    // 2. Men's Latest
    const mensList = products.filter(p => p.category.includes('Men')).slice(0, 8);
    const mensGrid = document.getElementById('mensLatestGrid');
    if (mensGrid) mensGrid.innerHTML = mensList.map(createProductCardHTML).join('');

    // 3. Trending Footwear
    const footwearList = products.filter(p => p.category.includes('Shoes') || p.category.includes('Footwear')).slice(0, 8);
    const footwearGrid = document.getElementById('footwearGrid');
    if (footwearGrid) footwearGrid.innerHTML = footwearList.map(createProductCardHTML).join('');

    // 4. Bags & Leather Goods
    const bagsList = products.filter(p => p.category.includes('Bags')).slice(0, 8);
    const bagsGrid = document.getElementById('bagsGrid');
    if (bagsGrid) bagsGrid.innerHTML = bagsList.map(createProductCardHTML).join('');

    // 5. New Arrivals
    const newArrivalsList = products.filter(p => p.isNew).slice(0, 8);
    const newArrivalsGrid = document.getElementById('newArrivalsGrid');
    if (newArrivalsGrid) newArrivalsGrid.innerHTML = newArrivalsList.map(createProductCardHTML).join('');

    // 6. Best Sellers
    const bestSellersList = products.filter(p => p.isBestSeller).slice(0, 8);
    const bestSellersGrid = document.getElementById('bestSellersGrid');
    if (bestSellersGrid) bestSellersGrid.innerHTML = bestSellersList.map(createProductCardHTML).join('');

    // 7. Special Offers / Sale
    const saleList = products.filter(p => p.isSale || p.discount >= 15).slice(0, 8);
    const saleGrid = document.getElementById('saleGrid');
    if (saleGrid) saleGrid.innerHTML = saleList.map(createProductCardHTML).join('');

    // 8. Signature Creations
    const signatureGrid = document.getElementById('productsGrid');
    if (signatureGrid) {
      const sigList = products.slice(0, 12);
      signatureGrid.innerHTML = sigList.map(createProductCardHTML).join('');
    }
  }

  // Render Full Shop Catalog Page with Smooth Pagination & Load More
  function renderShopCatalog(append = false) {
    const list = getFilteredProducts();
    const grid = document.getElementById('shopProductsGrid');
    const countEl = document.getElementById('shopResultsCount');
    const activeFiltersEl = document.getElementById('activeFilterPills');
    const loadMoreContainer = document.getElementById('shopLoadMoreContainer');
    const loadMoreBtn = document.getElementById('shopLoadMoreBtn');

    const totalCount = list.length;
    const displayedCount = Math.min(totalCount, AppState.catalogPage * AppState.itemsPerPage);

    if (countEl) {
      countEl.textContent = `Showing ${displayedCount} of ${totalCount} creations`;
    }

    // Active filter pills
    if (activeFiltersEl) {
      let pills = [];
      const f = AppState.activeFilters;
      if (f.category !== 'ALL') pills.push(`<span class="filter-pill">${f.category} <button data-clear-pill="category">&times;</button></span>`);
      if (f.subcategory !== 'ALL') pills.push(`<span class="filter-pill">${f.subcategory} <button data-clear-pill="subcategory">&times;</button></span>`);
      if (f.brand !== 'ALL') pills.push(`<span class="filter-pill">${f.brand} <button data-clear-pill="brand">&times;</button></span>`);
      if (f.onSaleOnly) pills.push(`<span class="filter-pill">On Sale <button data-clear-pill="onSaleOnly">&times;</button></span>`);
      if (f.inStockOnly) pills.push(`<span class="filter-pill">In Stock <button data-clear-pill="inStockOnly">&times;</button></span>`);
      if (f.searchQuery) pills.push(`<span class="filter-pill">"${f.searchQuery}" <button data-clear-pill="searchQuery">&times;</button></span>`);
      activeFiltersEl.innerHTML = pills.join('');
    }

    if (!grid) return;

    if (totalCount === 0) {
      grid.innerHTML = `
        <div class="catalog-empty-state">
          <svg viewBox="0 0 24 24" width="48" height="48" stroke="#C5A880" fill="none" stroke-width="1.5">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <line x1="8" y1="11" x2="14" y2="11"></line>
          </svg>
          <h3>No creations found</h3>
          <p>We could not find any creations matching your selected filter criteria. Please adjust your filters or search keywords.</p>
          <button class="btn-black-filled" id="resetCatalogFiltersBtn">RESET ALL FILTERS</button>
        </div>
      `;
      if (loadMoreContainer) loadMoreContainer.style.display = 'none';
      return;
    }

    const itemsToDisplay = list.slice(0, displayedCount);

    if (append) {
      const newItems = list.slice((AppState.catalogPage - 1) * AppState.itemsPerPage, displayedCount);
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = newItems.map(createProductCardHTML).join('');
      while (tempDiv.firstChild) {
        grid.appendChild(tempDiv.firstChild);
      }
    } else {
      grid.innerHTML = itemsToDisplay.map(createProductCardHTML).join('');
    }

    // Load More Button visibility & text
    if (loadMoreContainer && loadMoreBtn) {
      if (displayedCount < totalCount) {
        loadMoreContainer.style.display = 'flex';
        const remaining = totalCount - displayedCount;
        loadMoreBtn.innerHTML = `<span>LOAD MORE CREATIONS (${remaining} REMAINING) ↓</span>`;
      } else {
        loadMoreContainer.style.display = 'none';
      }
    }
  }

  function loadMoreCreations() {
    const list = getFilteredProducts();
    if (AppState.catalogPage * AppState.itemsPerPage >= list.length) return;

    AppState.catalogPage += 1;
    renderShopCatalog(true);
  }

  // Synchronize Filter UI controls with AppState.activeFilters
  function syncFilterControls() {
    const f = AppState.activeFilters;
    const catSelect = document.getElementById('catalogCategoryFilter');
    const sortSelect = document.getElementById('catalogSortSelect');
    const inStockCheck = document.getElementById('filterInStock');
    const onSaleCheck = document.getElementById('filterOnSale');
    const priceSlider = document.getElementById('priceRangeSlider');
    const priceDisplay = document.getElementById('priceRangeDisplay');

    if (catSelect) catSelect.value = f.category;
    if (sortSelect) sortSelect.value = f.sortBy;
    if (inStockCheck) inStockCheck.checked = f.inStockOnly;
    if (onSaleCheck) onSaleCheck.checked = f.onSaleOnly;
    if (priceSlider && priceDisplay) {
      priceSlider.value = f.maxPrice;
      priceDisplay.textContent = formatMoney(f.maxPrice);
    }
  }

  // Open Product Details Modal
  function openProductDetails(productId) {
    const p = AppState.products.find(item => item.id === productId);
    if (!p) return;

    AppState.activeProduct = p;

    // Track recently viewed
    if (!AppState.recentlyViewed.includes(p.id)) {
      AppState.recentlyViewed.unshift(p.id);
      if (AppState.recentlyViewed.length > 8) AppState.recentlyViewed.pop();
      saveRecentlyViewed();
    }

    const modal = document.getElementById('productDetailModal');
    if (!modal) return;

    // Selected defaults
    let selectedColor = (p.colors && p.colors[0]) ? p.colors[0].name : '';

    // Gallery images
    const mainImgEl = document.getElementById('modalMainImage');
    const thumbsContainer = document.getElementById('modalThumbsContainer');
    if (mainImgEl) mainImgEl.src = p.images[0] || p.primaryImage;

    if (thumbsContainer) {
      thumbsContainer.innerHTML = p.images.map((imgUrl, i) => `
        <button class="thumb-btn ${i === 0 ? 'active' : ''}" data-img-src="${imgUrl}">
          <img src="${imgUrl}" alt="${p.name} view ${i + 1}" />
        </button>
      `).join('');
    }

    // Details text
    document.getElementById('modalProductBrand').textContent = p.brand;
    document.getElementById('modalProductTitle').textContent = p.name;
    document.getElementById('modalProductCategory').textContent = `${p.category} &bull; ${p.subcategory}`;
    document.getElementById('modalCurrentPrice').textContent = formatMoney(p.price);
    
    const prevPriceEl = document.getElementById('modalPrevPrice');
    const discountEl = document.getElementById('modalDiscountBadge');
    if (p.previousPrice > p.price) {
      prevPriceEl.textContent = formatMoney(p.previousPrice);
      prevPriceEl.style.display = 'inline';
      discountEl.textContent = `-${p.discount}%`;
      discountEl.style.display = 'inline-block';
    } else {
      prevPriceEl.style.display = 'none';
      discountEl.style.display = 'none';
    }

    // Rating
    document.getElementById('modalRatingStars').textContent = '★'.repeat(Math.floor(p.rating)) + '☆'.repeat(5 - Math.floor(p.rating));
    document.getElementById('modalRatingVal').textContent = `${p.rating.toFixed(1)} (${p.reviewsCount} verified reviews)`;

    // Description & specs
    document.getElementById('modalProductDesc').textContent = p.description;
    
    const specsList = document.getElementById('modalSpecsList');
    if (specsList) {
      specsList.innerHTML = (p.specifications || []).map(s => `<li>${s}</li>`).join('');
    }

    document.getElementById('modalMaterial').textContent = p.material || 'Haute Couture Textile';
    document.getElementById('modalCare').textContent = p.care || 'Specialist dry clean only.';
    document.getElementById('modalFitInfo').textContent = p.fitInfo || 'True to European sizing.';
    document.getElementById('modalModelInfo').textContent = p.modelInfo || 'Model is 179cm wearing Medium.';
    document.getElementById('modalStockCount').textContent = `${p.stock} units available in Paris atelier`;

    // Colors
    const colorsBox = document.getElementById('modalColorSwatches');
    const colorLabel = document.getElementById('modalSelectedColorName');
    if (colorLabel) colorLabel.textContent = selectedColor;
    if (colorsBox) {
      colorsBox.innerHTML = (p.colors || []).map((c, i) => `
        <button class="color-swatch-pill ${i === 0 ? 'active' : ''}" data-color-index="${i}" data-color-name="${c.name}" style="background-color: ${c.hex};" title="${c.name}"></button>
      `).join('');
    }

    // Sizes
    const sizesBox = document.getElementById('modalSizesBox');
    if (sizesBox) {
      sizesBox.innerHTML = (p.sizes || []).map((s, i) => `
        <button class="size-pill ${i === 0 ? 'active' : ''}" data-size-val="${s}">${s}</button>
      `).join('');
    }

    // Quantity reset
    const qtyInput = document.getElementById('modalQuantityInput');
    if (qtyInput) qtyInput.value = 1;

    // Reviews list
    const revContainer = document.getElementById('modalReviewsContainer');
    if (revContainer) {
      revContainer.innerHTML = (p.reviews || []).map(r => `
        <div class="review-item">
          <div class="review-head">
            <span class="rev-author">${r.author}</span>
            <span class="rev-date">${r.date}</span>
            <span class="rev-badge">&bull; Verified Client</span>
          </div>
          <div class="rev-stars">${'★'.repeat(r.rating)}</div>
          <p class="rev-comment">"${r.comment}"</p>
        </div>
      `).join('');
    }

    // Related products carousel
    const relatedContainer = document.getElementById('modalRelatedProductsGrid');
    if (relatedContainer) {
      const related = AppState.products.filter(item => item.category === p.category && item.id !== p.id).slice(0, 4);
      relatedContainer.innerHTML = related.map(createProductCardHTML).join('');
    }

    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeProductDetails() {
    const modal = document.getElementById('productDetailModal');
    if (modal) modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  // Shopping Cart Management
  function addToCart(product, size, color, quantity = 1) {
    if (!product) return;

    const chosenSize = size || (product.sizes ? product.sizes[0] : 'Standard');
    const chosenColor = color || (product.colors ? product.colors[0].name : 'Noir');
    const cartItemId = `${product.id}_${chosenSize}_${chosenColor}`;

    const existingIndex = AppState.cart.findIndex(i => i.cartItemId === cartItemId);

    if (existingIndex > -1) {
      AppState.cart[existingIndex].quantity += quantity;
    } else {
      AppState.cart.push({
        cartItemId: cartItemId,
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        size: chosenSize,
        color: chosenColor,
        image: product.primaryImage,
        quantity: quantity,
        maxStock: product.stock
      });
    }

    saveCart();
    animateBadgePop();
    renderCartDrawer();
    showToast(`Added ${product.name} (${chosenSize}) to Shopping Bag`, 'success');
    openCartDrawer();
  }

  function updateCartQuantity(cartItemId, newQty) {
    const index = AppState.cart.findIndex(i => i.cartItemId === cartItemId);
    if (index === -1) return;

    if (newQty <= 0) {
      AppState.cart.splice(index, 1);
      showToast('Item removed from Shopping Bag');
    } else {
      AppState.cart[index].quantity = newQty;
    }

    saveCart();
    renderCartDrawer();
    if (AppState.activeView === 'cart') renderFullCartPage();
    if (AppState.activeView === 'checkout') renderCheckoutPage();
  }

  function removeFromCart(cartItemId) {
    AppState.cart = AppState.cart.filter(i => i.cartItemId !== cartItemId);
    saveCart();
    renderCartDrawer();
    if (AppState.activeView === 'cart') renderFullCartPage();
    if (AppState.activeView === 'checkout') renderCheckoutPage();
    showToast('Item removed from Shopping Bag');
  }

  function clearCart() {
    AppState.cart = [];
    saveCart();
    renderCartDrawer();
    if (AppState.activeView === 'cart') renderFullCartPage();
  }

  function getCartTotals() {
    const subtotal = AppState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discountAmount = Math.round(subtotal * (AppState.discountPercentage / 100));
    const shipping = subtotal === 0 || subtotal >= AppState.freeShippingThreshold ? 0 : 7500;
    const grandTotal = Math.max(0, subtotal - discountAmount + shipping);
    const freeShippingProgress = Math.min(100, Math.round((subtotal / AppState.freeShippingThreshold) * 100));
    const amountNeededForFreeShipping = Math.max(0, AppState.freeShippingThreshold - subtotal);

    return {
      subtotal,
      discountAmount,
      shipping,
      grandTotal,
      itemCount: AppState.cart.reduce((s, i) => s + i.quantity, 0),
      freeShippingProgress,
      amountNeededForFreeShipping
    };
  }

  // Cart Drawer UI
  function openCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    if (drawer) drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('visible');
    renderCartDrawer();
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('cartDrawer');
    const backdrop = document.getElementById('drawerBackdrop');
    if (drawer) drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('visible');
  }

  function renderShippingMeterHTML(totals) {
    if (totals.subtotal === 0) return '';
    if (totals.subtotal >= AppState.freeShippingThreshold) {
      return `
        <div class="cart-shipping-meter unlocked">
          <div class="meter-text">🎉 Complimentary White-Glove Delivery Unlocked!</div>
          <div class="meter-track"><div class="meter-fill" style="width: 100%;"></div></div>
        </div>
      `;
    }
    return `
      <div class="cart-shipping-meter">
        <div class="meter-text">Add <strong>${formatMoney(totals.amountNeededForFreeShipping)}</strong> more for Complimentary Delivery</div>
        <div class="meter-track"><div class="meter-fill" style="width: ${totals.freeShippingProgress}%;"></div></div>
      </div>
    `;
  }

  function renderCartDrawer() {
    const container = document.getElementById('cartItemsContainer');
    const subtotalEl = document.getElementById('cartSubtotal');
    const meterContainer = document.getElementById('drawerShippingMeterBox');
    if (!container) return;

    const totals = getCartTotals();
    if (subtotalEl) subtotalEl.textContent = formatMoney(totals.subtotal);

    if (meterContainer) {
      meterContainer.innerHTML = renderShippingMeterHTML(totals);
    }

    if (AppState.cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <p>Your Maison shopping bag is currently empty.</p>
          <button class="btn-black-filled" id="drawerContinueShoppingBtn">DISCOVER CREATIONS</button>
        </div>
      `;
      return;
    }

    container.innerHTML = AppState.cart.map(item => `
      <div class="cart-drawer-item" data-cart-item-id="${item.cartItemId}">
        <img class="cart-drawer-thumb" src="${item.image}" alt="${item.name}" />
        <div class="cart-drawer-details">
          <div class="cart-drawer-brand">${item.brand}</div>
          <div class="cart-drawer-name">${item.name}</div>
          <div class="cart-drawer-spec">Size: ${item.size} &bull; Color: ${item.color}</div>
          <div class="cart-drawer-price">${formatMoney(item.price)}</div>
          <div class="cart-qty-row">
            <div class="cart-qty-ctrl">
              <button class="qty-btn" data-cart-decr="${item.cartItemId}">-</button>
              <span class="qty-number">${item.quantity}</span>
              <button class="qty-btn" data-cart-incr="${item.cartItemId}">+</button>
            </div>
            <button class="cart-item-remove" data-cart-remove="${item.cartItemId}">Remove</button>
          </div>
        </div>
      </div>
    `).join('');
  }

  // Full Cart Page
  function renderFullCartPage() {
    const container = document.getElementById('fullCartTableBody');
    const subtotalEl = document.getElementById('fullCartSubtotal');
    const discountEl = document.getElementById('fullCartDiscount');
    const shippingEl = document.getElementById('fullCartShipping');
    const totalEl = document.getElementById('fullCartGrandTotal');
    const emptyNotice = document.getElementById('fullCartEmptyNotice');
    const tableWrap = document.getElementById('fullCartContentWrapper');
    const meterContainer = document.getElementById('fullCartShippingMeterBox');

    const totals = getCartTotals();

    if (meterContainer) {
      meterContainer.innerHTML = renderShippingMeterHTML(totals);
    }

    if (AppState.cart.length === 0) {
      if (emptyNotice) emptyNotice.style.display = 'block';
      if (tableWrap) tableWrap.style.display = 'none';
      return;
    }

    if (emptyNotice) emptyNotice.style.display = 'none';
    if (tableWrap) tableWrap.style.display = 'grid';

    if (subtotalEl) subtotalEl.textContent = formatMoney(totals.subtotal);
    if (discountEl) discountEl.textContent = totals.discountAmount > 0 ? `-${formatMoney(totals.discountAmount)}` : '₦0';
    if (shippingEl) shippingEl.textContent = totals.shipping === 0 ? 'COMPLIMENTARY' : formatMoney(totals.shipping);
    if (totalEl) totalEl.textContent = formatMoney(totals.grandTotal);

    if (container) {
      container.innerHTML = AppState.cart.map(item => `
        <tr class="cart-table-row">
          <td class="cart-col-product">
            <div class="cart-row-flex">
              <img src="${item.image}" alt="${item.name}" class="cart-table-img" />
              <div>
                <span class="cart-item-brand">${item.brand}</span>
                <h4 class="cart-item-title">${item.name}</h4>
                <span class="cart-item-meta">Size: ${item.size} &bull; Color: ${item.color}</span>
              </div>
            </div>
          </td>
          <td class="cart-col-price">${formatMoney(item.price)}</td>
          <td class="cart-col-qty">
            <div class="cart-qty-ctrl">
              <button class="qty-btn" data-cart-decr="${item.cartItemId}">-</button>
              <span class="qty-number">${item.quantity}</span>
              <button class="qty-btn" data-cart-incr="${item.cartItemId}">+</button>
            </div>
          </td>
          <td class="cart-col-total">${formatMoney(item.price * item.quantity)}</td>
          <td class="cart-col-action">
            <button class="cart-row-del" data-cart-remove="${item.cartItemId}">&times;</button>
          </td>
        </tr>
      `).join('');
    }
  }

  // Wishlist Toggle & Management
  function toggleWishlist(productId) {
    const index = AppState.wishlist.indexOf(productId);
    const p = AppState.products.find(i => i.id === productId);
    const pName = p ? p.name : 'Creation';

    if (index > -1) {
      AppState.wishlist.splice(index, 1);
      showToast(`Removed from Wishlist: ${pName}`);
    } else {
      AppState.wishlist.push(productId);
      showToast(`Saved to Maison Wishlist: ${pName}`, 'success');
    }

    saveWishlist();
    document.querySelectorAll(`[data-wish-id="${productId}"]`).forEach(btn => {
      btn.classList.toggle('active', AppState.wishlist.includes(productId));
    });

    if (AppState.activeView === 'wishlist') renderWishlistPage();
  }

  function renderWishlistPage() {
    const grid = document.getElementById('wishlistProductsGrid');
    const emptyEl = document.getElementById('wishlistEmptyNotice');
    if (!grid) return;

    const wishProducts = AppState.products.filter(p => AppState.wishlist.includes(p.id));

    if (wishProducts.length === 0) {
      if (emptyEl) emptyEl.style.display = 'block';
      grid.innerHTML = '';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    grid.innerHTML = wishProducts.map(createProductCardHTML).join('');
  }

  // Checkout Page Setup
  function renderCheckoutPage() {
    const totals = getCartTotals();
    const itemsList = document.getElementById('checkoutSummaryItems');
    const subtotalEl = document.getElementById('checkoutSubtotal');
    const discountEl = document.getElementById('checkoutDiscount');
    const shippingEl = document.getElementById('checkoutShipping');
    const grandTotalEl = document.getElementById('checkoutGrandTotal');

    if (subtotalEl) subtotalEl.textContent = formatMoney(totals.subtotal);
    if (discountEl) discountEl.textContent = totals.discountAmount > 0 ? `-${formatMoney(totals.discountAmount)}` : '₦0';
    if (shippingEl) shippingEl.textContent = totals.shipping === 0 ? 'COMPLIMENTARY' : formatMoney(totals.shipping);
    if (grandTotalEl) grandTotalEl.textContent = formatMoney(totals.grandTotal);

    if (itemsList) {
      itemsList.innerHTML = AppState.cart.map(item => `
        <div class="checkout-item-row">
          <img src="${item.image}" alt="${item.name}" class="checkout-item-thumb" />
          <div class="checkout-item-meta">
            <span class="chk-brand">${item.brand}</span>
            <span class="chk-name">${item.name} (${item.quantity}x)</span>
            <span class="chk-specs">${item.size} &bull; ${item.color}</span>
          </div>
          <span class="chk-price">${formatMoney(item.price * item.quantity)}</span>
        </div>
      `).join('');
    }

    // Prefill user details if authenticated
    const currentUser = window.AuthService ? window.AuthService.getCurrentUser() : null;
    if (currentUser) {
      const emailInput = document.getElementById('checkoutEmail');
      const fnameInput = document.getElementById('checkoutFirstName');
      const lnameInput = document.getElementById('checkoutLastName');
      const phoneInput = document.getElementById('checkoutPhone');
      const addressInput = document.getElementById('checkoutAddress');
      const cityInput = document.getElementById('checkoutCity');

      if (emailInput && !emailInput.value) emailInput.value = currentUser.email || '';
      if (fnameInput && !fnameInput.value) fnameInput.value = currentUser.firstName || '';
      if (lnameInput && !lnameInput.value) lnameInput.value = currentUser.lastName || '';
      if (phoneInput && !phoneInput.value) phoneInput.value = currentUser.phone || '';

      if (currentUser.addresses && currentUser.addresses.length > 0 && addressInput && !addressInput.value) {
        const def = currentUser.addresses.find(a => a.isDefault) || currentUser.addresses[0];
        addressInput.value = def.street || '';
        if (cityInput) cityInput.value = def.city || 'Lagos';
      }
    }
  }

  // One-Click Demo Auto-Fill
  function autoFillDemoDetails() {
    const emailInput = document.getElementById('checkoutEmail');
    const fnameInput = document.getElementById('checkoutFirstName');
    const lnameInput = document.getElementById('checkoutLastName');
    const phoneInput = document.getElementById('checkoutPhone');
    const addressInput = document.getElementById('checkoutAddress');
    const cityInput = document.getElementById('checkoutCity');
    const stateInput = document.getElementById('checkoutState');

    if (emailInput) emailInput.value = 'client@confiparis.com';
    if (fnameInput) fnameInput.value = 'Camille';
    if (lnameInput) lnameInput.value = 'Dupont';
    if (phoneInput) phoneInput.value = '+234 802 345 6789';
    if (addressInput) addressInput.value = '15 Boulevard Haussmann, Victoria Island';
    if (cityInput) cityInput.value = 'Lagos';
    if (stateInput) stateInput.value = 'Lagos State';

    // Clear all field validation errors
    document.querySelectorAll('.form-group.has-error').forEach(g => {
      g.classList.remove('has-error');
      const err = g.querySelector('.field-error-text');
      if (err) err.textContent = '';
    });

    showToast('Client details auto-filled ⚡', 'success');
  }

  // Highly Responsive Paystack Authorization Handler
  function handleCheckoutPaystack() {
    if (AppState.cart.length === 0) {
      showToast('Your shopping bag is empty. Please add creations first.', 'error');
      return;
    }

    // Reset previous errors
    document.querySelectorAll('.form-group.has-error').forEach(g => {
      g.classList.remove('has-error');
      const err = g.querySelector('.field-error-text');
      if (err) err.textContent = '';
    });

    const emailInput = document.getElementById('checkoutEmail');
    const fnameInput = document.getElementById('checkoutFirstName');
    const lnameInput = document.getElementById('checkoutLastName');
    const phoneInput = document.getElementById('checkoutPhone');
    const addressInput = document.getElementById('checkoutAddress');
    const cityInput = document.getElementById('checkoutCity');
    const stateInput = document.getElementById('checkoutState');

    const email = (emailInput?.value || '').trim();
    const firstName = (fnameInput?.value || '').trim();
    const lastName = (lnameInput?.value || '').trim();
    const phone = (phoneInput?.value || '').trim();
    const street = (addressInput?.value || '').trim();
    const city = (cityInput?.value || '').trim();
    const state = (stateInput?.value || 'Lagos State').trim();

    let hasErrors = false;
    let firstErrorElement = null;

    function markError(inputEl, message) {
      if (!inputEl) return;
      hasErrors = true;
      const group = inputEl.closest('.form-group');
      if (group) {
        group.classList.add('has-error');
        const errText = group.querySelector('.field-error-text');
        if (errText) errText.textContent = message;
      }
      if (!firstErrorElement) firstErrorElement = inputEl;
    }

    if (!email || !email.includes('@')) {
      markError(emailInput, 'A valid email address is required for Paystack authorization.');
    }
    if (!firstName) {
      markError(fnameInput, 'First name is required.');
    }
    if (!lastName) {
      markError(lnameInput, 'Last name is required.');
    }
    if (!phone) {
      markError(phoneInput, 'Contact phone is required.');
    }
    if (!street) {
      markError(addressInput, 'Delivery street address is required.');
    }
    if (!city) {
      markError(cityInput, 'City is required.');
    }

    // If validation failed, smoothly scroll to first error and shake button
    if (hasErrors) {
      if (firstErrorElement) {
        firstErrorElement.focus();
        firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      const payBtn = document.getElementById('triggerPaystackPaymentBtn');
      if (payBtn) {
        payBtn.classList.add('btn-shake');
        setTimeout(() => payBtn.classList.remove('btn-shake'), 600);
      }
      showToast('Please complete the highlighted delivery details.', 'error');
      return;
    }

    const totals = getCartTotals();
    const fullName = `${firstName} ${lastName}`;

    // Set buttons to loading state
    const payBtns = [
      document.getElementById('triggerPaystackPaymentBtn'),
      document.getElementById('mobileStickyPayBtn')
    ].filter(Boolean);

    payBtns.forEach(b => {
      b.disabled = true;
      b.innerHTML = `<span class="spinner-ring"></span> CONNECTING TO PAYSTACK...`;
    });

    function restorePayButtons() {
      payBtns.forEach(b => {
        b.disabled = false;
        b.innerHTML = `AUTHORIZE PAYMENT &bull; PAYSTACK`;
      });
    }

    const orderPayload = {
      amount: totals.grandTotal,
      email: email,
      fullName: fullName,
      phone: phone,
      metadata: {
        itemCount: totals.itemCount,
        customerName: fullName,
        shippingAddress: `${street}, ${city}, ${state}`
      },
      onSuccess: function (response) {
        console.log('[App] Paystack checkout success response:', response);
        restorePayButtons();

        // Record order in OrderService
        const newOrder = window.OrderService.createOrder({
          reference: response.reference,
          customer: {
            name: fullName,
            email: email,
            phone: phone
          },
          shippingAddress: {
            recipient: fullName,
            street: street,
            city: city,
            state: state,
            country: 'Nigeria'
          },
          items: [...AppState.cart],
          subtotal: totals.subtotal,
          discount: totals.discountAmount,
          shippingFee: totals.shipping,
          total: totals.grandTotal,
          paymentMethod: 'Paystack Card / Transfer',
          paymentStatus: 'Paid'
        });

        clearCart();
        displayOrderConfirmation(newOrder);
      },
      onClose: function () {
        restorePayButtons();
        showToast('Payment window closed. Your items remain saved in your bag.');
      },
      onError: function (err) {
        restorePayButtons();
        showToast(`Payment setup notice: ${err.message}`, 'error');
      }
    };

    if (window.PaymentService) {
      window.PaymentService.payWithPaystack(orderPayload);
    } else {
      restorePayButtons();
      showToast('Payment service loading... Please retry.', 'error');
    }
  }

  function displayOrderConfirmation(order) {
    const modal = document.getElementById('orderConfirmationModal');
    if (!modal) return;

    document.getElementById('confOrderNumber').textContent = order.id;
    document.getElementById('confTrackingNumber').textContent = order.trackingNumber;
    document.getElementById('confCustomerEmail').textContent = order.customer.email;
    document.getElementById('confOrderTotal').textContent = formatMoney(order.total);
    document.getElementById('confPaymentRef').textContent = order.reference;

    const itemsBox = document.getElementById('confOrderItemsList');
    if (itemsBox) {
      itemsBox.innerHTML = order.items.map(i => `
        <div class="conf-item-row">
          <span>${i.name} (${i.size}, ${i.color}) x${i.quantity}</span>
          <span>${formatMoney(i.price * i.quantity)}</span>
        </div>
      `).join('');
    }

    modal.classList.add('active');
  }

  // Customer Account Dashboard
  function renderAccountDashboard() {
    const user = window.AuthService ? window.AuthService.getCurrentUser() : null;
    const authPrompt = document.getElementById('accountAuthRequired');
    const profileWrap = document.getElementById('accountDashboardWrap');

    if (!user) {
      if (authPrompt) authPrompt.style.display = 'block';
      if (profileWrap) profileWrap.style.display = 'none';
      return;
    }

    if (authPrompt) authPrompt.style.display = 'none';
    if (profileWrap) profileWrap.style.display = 'block';

    document.getElementById('accountClientName').textContent = user.fullName || 'Confi Client';
    document.getElementById('accountClientEmail').textContent = user.email;
    document.getElementById('accountClientTier').textContent = user.memberTier || 'Membre Confi';

    const orders = window.OrderService ? window.OrderService.getOrders(user.email) : [];
    const ordersList = document.getElementById('accountOrdersList');
    const noOrdersNotice = document.getElementById('accountNoOrdersNotice');

    if (orders.length === 0) {
      if (noOrdersNotice) noOrdersNotice.style.display = 'block';
      if (ordersList) ordersList.innerHTML = '';
    } else {
      if (noOrdersNotice) noOrdersNotice.style.display = 'none';
      if (ordersList) {
        ordersList.innerHTML = orders.map(ord => `
          <div class="account-order-card">
            <div class="ord-card-header">
              <div>
                <span class="ord-id">${ord.id}</span>
                <span class="ord-date">&bull; ${ord.date}</span>
              </div>
              <span class="ord-badge status-${ord.orderStatus.toLowerCase().replace(/\s+/g, '-')}">${ord.orderStatus}</span>
            </div>
            <div class="ord-card-body">
              <div class="ord-items-preview">
                ${ord.items.map(item => `
                  <img src="${item.image}" alt="${item.name}" class="ord-thumb" title="${item.name}" />
                `).join('')}
              </div>
              <div class="ord-summary-text">
                <div>Total: <strong>${formatMoney(ord.total)}</strong> (${ord.items.length} items)</div>
                <div>Payment: <span class="badge-paid">${ord.paymentStatus}</span> &bull; Ref: ${ord.reference}</div>
              </div>
            </div>
            <div class="ord-card-footer">
              <span>Tracking: <strong>${ord.trackingNumber}</strong></span>
              <button class="btn-outline-gold" data-track-order="${ord.id}">VIEW LIVE TRACKING</button>
            </div>
          </div>
        `).join('');
      }
    }

    const addrList = document.getElementById('accountAddressesList');
    if (addrList) {
      const addresses = user.addresses || [];
      addrList.innerHTML = addresses.map(addr => `
        <div class="account-addr-card ${addr.isDefault ? 'default' : ''}">
          <div class="addr-title">${addr.title} ${addr.isDefault ? '<span class="default-badge">DEFAULT</span>' : ''}</div>
          <div class="addr-recipient">${addr.recipient}</div>
          <div class="addr-street">${addr.street}</div>
          <div class="addr-location">${addr.city}, ${addr.state}, ${addr.country}</div>
          <div class="addr-phone">Tel: ${addr.phone}</div>
        </div>
      `).join('');
    }
  }

  // Live Tracking Modal
  function showOrderTracking(orderId) {
    const order = window.OrderService.getOrderById(orderId);
    if (!order) return;

    const modal = document.getElementById('trackingModal');
    if (!modal) return;

    document.getElementById('trackOrderTitle').textContent = `Order ${order.id} Tracking`;
    document.getElementById('trackCarrier').textContent = order.courier || 'DHL Express Luxury Diplomatic';
    document.getElementById('trackNumber').textContent = order.trackingNumber;
    document.getElementById('trackStatus').textContent = order.orderStatus;

    const timelineContainer = document.getElementById('trackTimelineList');
    if (timelineContainer) {
      timelineContainer.innerHTML = (order.timeline || []).map((step, idx) => `
        <li class="timeline-step completed">
          <div class="timeline-dot ${idx === order.timeline.length - 1 ? 'pulse-dot' : ''}"></div>
          <div class="timeline-content">
            <span class="step-time">${step.time}</span>
            <h5 class="step-status">${step.status}</h5>
            <p class="step-note">${step.note}</p>
          </div>
        </li>
      `).join('');
    }

    modal.classList.add('active');
  }

  // Live Search Overlay & Suggestions
  function handleSearchInput(query) {
    const cleanQ = query.trim().toLowerCase();
    const suggestionsBox = document.getElementById('searchSuggestionsBox');
    const recentBox = document.getElementById('searchRecentBox');

    if (!cleanQ) {
      if (suggestionsBox) suggestionsBox.innerHTML = '';
      if (recentBox) recentBox.style.display = 'block';
      return;
    }

    if (recentBox) recentBox.style.display = 'none';

    const matches = AppState.products.filter(p => 
      p.name.toLowerCase().includes(cleanQ) ||
      p.brand.toLowerCase().includes(cleanQ) ||
      p.subcategory.toLowerCase().includes(cleanQ) ||
      p.category.toLowerCase().includes(cleanQ)
    ).slice(0, 6);

    if (suggestionsBox) {
      if (matches.length === 0) {
        suggestionsBox.innerHTML = `<div class="search-no-match">No creations matching "${query}"</div>`;
      } else {
        suggestionsBox.innerHTML = matches.map(m => `
          <div class="search-suggest-item" data-suggest-id="${m.id}">
            <img src="${m.primaryImage}" alt="${m.name}" class="suggest-thumb" />
            <div>
              <div class="suggest-brand">${m.brand}</div>
              <div class="suggest-name">${m.name}</div>
              <div class="suggest-cat">${m.category} &bull; ${m.subcategory}</div>
            </div>
            <span class="suggest-price">${formatMoney(m.price)}</span>
          </div>
        `).join('');
      }
    }
  }

  function executeSearch(query) {
    const cleanQ = query.trim();
    if (!cleanQ) return;

    if (!AppState.searchHistory.includes(cleanQ)) {
      AppState.searchHistory.unshift(cleanQ);
      if (AppState.searchHistory.length > 8) AppState.searchHistory.pop();
      saveSearchHistory();
    }

    const overlay = document.getElementById('searchOverlay');
    if (overlay) overlay.classList.remove('active');

    navigateTo('shop', { search: cleanQ });
  }

  // Mobile Filter Drawer Toggles
  function openMobileFilterDrawer() {
    const drawer = document.getElementById('mobileFilterDrawer');
    const backdrop = document.getElementById('mobileFilterBackdrop');
    if (drawer) drawer.classList.add('open');
    if (backdrop) backdrop.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileFilterDrawer() {
    const drawer = document.getElementById('mobileFilterDrawer');
    const backdrop = document.getElementById('mobileFilterBackdrop');
    if (drawer) drawer.classList.remove('open');
    if (backdrop) backdrop.classList.remove('visible');
    document.body.style.overflow = '';
  }

  // Expose global methods
  window.ConfiApp = {
    state: AppState,
    formatMoney: formatMoney,
    navigateTo: navigateTo,
    openProductDetails: openProductDetails,
    closeProductDetails: closeProductDetails,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateCartQuantity: updateCartQuantity,
    clearCart: clearCart,
    toggleWishlist: toggleWishlist,
    openCartDrawer: openCartDrawer,
    closeCartDrawer: closeCartDrawer,
    showToast: showToast,
    handleCheckoutPaystack: handleCheckoutPaystack,
    autoFillDemoDetails: autoFillDemoDetails,
    showOrderTracking: showOrderTracking,
    renderShopCatalog: renderShopCatalog,
    loadMoreCreations: loadMoreCreations,
    syncFilterControls: syncFilterControls,
    loadPersistedState: loadPersistedState,
    renderHomepageSections: renderHomepageSections,
    updateHeaderCounters: updateHeaderCounters,
    handleSearchInput: handleSearchInput,
    executeSearch: executeSearch,
    openMobileFilterDrawer: openMobileFilterDrawer,
    closeMobileFilterDrawer: closeMobileFilterDrawer
  };

})(window, document);
