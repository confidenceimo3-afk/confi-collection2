/**
 * CONFI COLLECTION PARIS - Order Management Service
 * 
 * Handles order creation, storage, tracking timelines, and order statuses:
 * - Confirmed
 * - In Atelier (Tailoring & Verification)
 * - Dispatched (Courier Transit)
 * - Out for Delivery
 * - Delivered
 */

(function (window) {
  'use strict';

  const STORAGE_KEY = 'confi_customer_orders';

  function getStoredOrders() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Error reading orders', e);
    }

    // Seed realistic haute fashion demonstration order
    const initialOrders = [
      {
        id: 'CF-ORD-2024-8841',
        reference: 'CONFI_1731504289_X9K2',
        date: '14 Nov 2024, 15:42',
        createdAt: '2024-11-14T15:42:00Z',
        customer: {
          name: 'Camille Dupont',
          email: 'client@confiparis.com',
          phone: '+234 802 345 6789'
        },
        shippingAddress: {
          recipient: 'Camille Dupont',
          street: '15 Boulevard Haussmann, Victoria Island',
          city: 'Lagos',
          state: 'Lagos State',
          country: 'Nigeria',
          postalCode: '101241'
        },
        items: [
          {
            id: 'CF-WOM-001',
            name: 'Capucines Silk Pleated Evening Gown',
            brand: 'Maison Confi Paris',
            category: "Women's Fashion",
            price: 345000,
            quantity: 1,
            size: 'S',
            color: 'Noir Ébène',
            image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=400&q=80'
          },
          {
            id: 'CF-BAG-001',
            name: 'Vendôme Grand Taurillon Tote',
            brand: 'Confi Maroquinerie',
            category: 'Bags & Luggage',
            price: 495000,
            quantity: 1,
            size: 'One Size',
            color: 'Noir Intense',
            image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=400&q=80'
          }
        ],
        subtotal: 840000,
        discount: 0,
        shippingFee: 0,
        total: 840000,
        currency: 'NGN',
        paymentMethod: 'Paystack Card / Bank Transfer',
        paymentStatus: 'Paid',
        orderStatus: 'In Transit',
        trackingNumber: 'CF-EXP-908124-NG',
        courier: 'DHL Express Luxury Diplomatic',
        timeline: [
          { status: 'Order Confirmed', time: '14 Nov 2024, 15:42', note: 'Payment verified via Paystack. Order logged at Maison Confi.' },
          { status: 'Quality Inspection', time: '15 Nov 2024, 09:15', note: 'Handcrafted items inspected and sealed with Maison security badge.' },
          { status: 'White Glove Dispatch', time: '15 Nov 2024, 16:30', note: 'Package handed over to DHL Express Diplomatic Courier.' },
          { status: 'In Transit', time: '16 Nov 2024, 08:20', note: 'Arrived at Lagos sorting hub. Scheduled for concierge delivery.' }
        ]
      }
    ];

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialOrders));
    } catch (e) {}
    return initialOrders;
  }

  function saveOrders(orders) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {
      console.error('Error saving orders', e);
    }
  }

  const OrderService = {
    /**
     * Retrieve all orders for current client
     */
    getOrders: function (customerEmail) {
      const all = getStoredOrders();
      if (!customerEmail) return all;
      return all.filter(o => !o.customer || !o.customer.email || o.customer.email.toLowerCase() === customerEmail.toLowerCase());
    },

    /**
     * Get single order by ID or Reference
     */
    getOrderById: function (idOrRef) {
      const all = getStoredOrders();
      return all.find(o => o.id === idOrRef || o.reference === idOrRef) || null;
    },

    /**
     * Create and record a new order following payment
     */
    createOrder: function (orderData) {
      const orders = getStoredOrders();
      const orderNumber = 'CF-ORD-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
      const trackingNumber = 'CF-EXP-' + Math.floor(100000 + Math.random() * 900000) + '-NG';

      const now = new Date();
      const dateFormatted = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ', ' + now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

      const newOrder = {
        id: orderNumber,
        reference: orderData.reference || ('CONFI_' + Date.now()),
        date: dateFormatted,
        createdAt: now.toISOString(),
        customer: orderData.customer || {
          name: 'Confi Client',
          email: 'client@confiparis.com',
          phone: '+234 ---'
        },
        shippingAddress: orderData.shippingAddress || {},
        items: orderData.items || [],
        subtotal: orderData.subtotal || 0,
        discount: orderData.discount || 0,
        shippingFee: orderData.shippingFee || 0,
        total: orderData.total || 0,
        currency: 'NGN',
        paymentMethod: orderData.paymentMethod || 'Paystack Online',
        paymentStatus: orderData.paymentStatus || 'Paid',
        orderStatus: 'Confirmed',
        trackingNumber: trackingNumber,
        courier: 'DHL Express Luxury Diplomatic',
        timeline: [
          {
            status: 'Order Confirmed',
            time: dateFormatted,
            note: 'Payment authorized successfully. Our master artisans are preparing your presentation box.'
          }
        ]
      };

      orders.unshift(newOrder);
      saveOrders(orders);
      return newOrder;
    }
  };

  window.OrderService = OrderService;

})(window);
