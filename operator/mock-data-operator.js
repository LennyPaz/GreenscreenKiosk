/**
 * OPERATOR DASHBOARD - Mock Data / Demo Mode
 * Detects if the server is available and provides mock data when offline.
 * When server is up, all fetch calls pass through transparently.
 */

// ============================================
// SERVER DETECTION (same pattern as kiosk)
// ============================================

let _serverAvailable = null;
let _serverCheckPromise = null;

function isServerAvailable() {
  if (_serverCheckPromise) return _serverCheckPromise;

  _serverCheckPromise = new Promise((resolve) => {
    if (window.location.protocol === 'file:') {
      console.log('[DEMO] Detected file:// protocol - entering demo mode');
      _serverAvailable = false;
      resolve(false);
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    fetch('http://localhost:5000/api/config', { signal: controller.signal })
      .then(response => {
        clearTimeout(timeout);
        _serverAvailable = response.ok;
        if (!_serverAvailable) {
          showDemoModeBanner();
        }
        resolve(_serverAvailable);
      })
      .catch(() => {
        clearTimeout(timeout);
        _serverAvailable = false;
        console.log('[DEMO] Server unreachable - entering demo mode');
        showDemoModeBanner();
        resolve(false);
      });
  });

  return _serverCheckPromise;
}

// ============================================
// DEMO MODE BANNER
// ============================================

function showDemoModeBanner() {
  if (document.getElementById('demo-mode-banner')) return;

  const banner = document.createElement('div');
  banner.id = 'demo-mode-banner';
  banner.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    color: white;
    text-align: center;
    padding: 8px 16px;
    font-size: 14px;
    font-weight: 700;
    z-index: 99999;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
    letter-spacing: 1px;
  `;
  banner.textContent = 'DEMO MODE \u2014 Running with sample data';
  document.body.prepend(banner);
}

// ============================================
// MOCK RESPONSE HELPER
// ============================================

function mockResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status: status,
    headers: { 'Content-Type': 'application/json' }
  });
}

// ============================================
// MOCK DATA: STATISTICS
// ============================================

const MOCK_STATISTICS = {
  totalOrders: 347,
  totalRevenue: 8942.50,
  pendingOrders: 23,
  todayOrders: 12
};

// ============================================
// MOCK DATA: TRANSACTIONS
// ============================================

const MOCK_TRANSACTIONS = [
  { id: 1, customer_number: 'GS-1001', customer_name: 'Sarah Johnson', party_size: 4, photo_quantity: 2, background_name: 'Forest Trail', delivery_method: 'both', payment_method: 'credit_card', total_price: 25.00, status: 'completed', print_status: 'printed', email_status: 'sent', created_at: new Date(Date.now() - 1800000).toISOString(), notes: '' },
  { id: 2, customer_number: 'GS-1002', customer_name: 'Mike Chen', party_size: 2, photo_quantity: 1, background_name: 'City Skyline', delivery_method: 'print', payment_method: 'cash', total_price: 15.00, status: 'pending', print_status: 'queued', email_status: null, created_at: new Date(Date.now() - 3600000).toISOString(), notes: '' },
  { id: 3, customer_number: 'GS-1003', customer_name: 'Emily Rodriguez', party_size: 6, photo_quantity: 3, background_name: 'Haunted House', delivery_method: 'email', payment_method: 'venmo', total_price: 12.00, status: 'completed', print_status: null, email_status: 'sent', created_at: new Date(Date.now() - 5400000).toISOString(), notes: '' },
  { id: 4, customer_number: 'GS-1004', customer_name: 'James Wilson', party_size: 3, photo_quantity: 1, background_name: 'Mountain Lake', delivery_method: 'print', payment_method: 'debit_card', total_price: 10.00, status: 'completed', print_status: 'printed', email_status: null, created_at: new Date(Date.now() - 7200000).toISOString(), notes: '' },
  { id: 5, customer_number: 'GS-1005', customer_name: 'Lisa Park', party_size: 2, photo_quantity: 2, background_name: 'Neon Alley', delivery_method: 'both', payment_method: 'credit_card', total_price: 26.00, status: 'pending', print_status: 'queued', email_status: 'pending', created_at: new Date(Date.now() - 9000000).toISOString(), notes: 'VIP guest' },
  { id: 6, customer_number: 'GS-1006', customer_name: 'David Thompson', party_size: 5, photo_quantity: 1, background_name: 'Color Splash', delivery_method: 'print', payment_method: 'cash', total_price: 20.00, status: 'completed', print_status: 'printed', email_status: null, created_at: new Date(Date.now() - 10800000).toISOString(), notes: '' },
  { id: 7, customer_number: 'GS-1007', customer_name: 'Rachel Kim', party_size: 1, photo_quantity: 1, background_name: 'Ocean Sunset', delivery_method: 'email', payment_method: 'zelle', total_price: 10.00, status: 'completed', print_status: null, email_status: 'sent', created_at: new Date(Date.now() - 12600000).toISOString(), notes: '' },
  { id: 8, customer_number: 'GS-1008', customer_name: 'Carlos Martinez', party_size: 8, photo_quantity: 4, background_name: 'Rooftop View', delivery_method: 'both', payment_method: 'credit_card', total_price: 56.00, status: 'completed', print_status: 'printed', email_status: 'sent', created_at: new Date(Date.now() - 14400000).toISOString(), notes: 'Large group' },
  { id: 9, customer_number: 'GS-1009', customer_name: 'Amanda Foster', party_size: 2, photo_quantity: 1, background_name: 'Pumpkin Patch', delivery_method: 'print', payment_method: 'cash', total_price: 10.00, status: 'pending', print_status: 'queued', email_status: null, created_at: new Date(Date.now() - 16200000).toISOString(), notes: '' },
  { id: 10, customer_number: 'GS-1010', customer_name: 'Tyler Brooks', party_size: 3, photo_quantity: 2, background_name: 'Geometric Waves', delivery_method: 'email', payment_method: 'venmo', total_price: 11.00, status: 'completed', print_status: null, email_status: 'sent', created_at: new Date(Date.now() - 18000000).toISOString(), notes: '' },
  { id: 11, customer_number: 'GS-1011', customer_name: 'Jessica Lee', party_size: 4, photo_quantity: 3, background_name: 'Tropical Paradise', delivery_method: 'both', payment_method: 'debit_card', total_price: 32.00, status: 'completed', print_status: 'printed', email_status: 'sent', created_at: new Date(Date.now() - 21600000).toISOString(), notes: '' },
  { id: 12, customer_number: 'GS-1012', customer_name: 'Robert Davis', party_size: 2, photo_quantity: 1, background_name: 'Street Art Wall', delivery_method: 'print', payment_method: 'credit_card', total_price: 15.00, status: 'completed', print_status: 'printed', email_status: null, created_at: new Date(Date.now() - 25200000).toISOString(), notes: '' },
  { id: 13, customer_number: 'GS-1013', customer_name: 'Maria Garcia', party_size: 7, photo_quantity: 2, background_name: 'Spooky Forest', delivery_method: 'email', payment_method: 'cash', total_price: 11.00, status: 'pending', print_status: null, email_status: 'pending', created_at: new Date(Date.now() - 28800000).toISOString(), notes: '' },
  { id: 14, customer_number: 'GS-1014', customer_name: 'Kevin Nguyen', party_size: 1, photo_quantity: 1, background_name: 'Bridge at Night', delivery_method: 'print', payment_method: 'zelle', total_price: 10.00, status: 'completed', print_status: 'printed', email_status: null, created_at: new Date(Date.now() - 32400000).toISOString(), notes: '' },
  { id: 15, customer_number: 'GS-1015', customer_name: 'Olivia White', party_size: 3, photo_quantity: 1, background_name: 'Snowy Peaks', delivery_method: 'both', payment_method: 'credit_card', total_price: 20.00, status: 'completed', print_status: 'printed', email_status: 'sent', created_at: new Date(Date.now() - 36000000).toISOString(), notes: '' },
  { id: 16, customer_number: 'GS-1016', customer_name: 'Daniel Harris', party_size: 2, photo_quantity: 2, background_name: 'Wildflower Meadow', delivery_method: 'print', payment_method: 'debit_card', total_price: 30.00, status: 'pending', print_status: 'queued', email_status: null, created_at: new Date(Date.now() - 39600000).toISOString(), notes: '' },
  { id: 17, customer_number: 'GS-1017', customer_name: 'Sophia Turner', party_size: 4, photo_quantity: 1, background_name: 'Neon Gradient', delivery_method: 'email', payment_method: 'venmo', total_price: 10.00, status: 'completed', print_status: null, email_status: 'sent', created_at: new Date(Date.now() - 43200000).toISOString(), notes: '' },
  { id: 18, customer_number: 'GS-1018', customer_name: 'Chris Anderson', party_size: 5, photo_quantity: 3, background_name: 'Autumn Foliage', delivery_method: 'both', payment_method: 'cash', total_price: 32.00, status: 'completed', print_status: 'printed', email_status: 'sent', created_at: new Date(Date.now() - 46800000).toISOString(), notes: '' },
  { id: 19, customer_number: 'GS-1019', customer_name: 'Ashley Brown', party_size: 2, photo_quantity: 1, background_name: 'Graveyard Night', delivery_method: 'print', payment_method: 'credit_card', total_price: 10.00, status: 'pending', print_status: 'queued', email_status: null, created_at: new Date(Date.now() - 50400000).toISOString(), notes: '' },
  { id: 20, customer_number: 'GS-1020', customer_name: 'Matt Robinson', party_size: 6, photo_quantity: 2, background_name: 'Downtown Dusk', delivery_method: 'both', payment_method: 'debit_card', total_price: 26.00, status: 'completed', print_status: 'printed', email_status: 'sent', created_at: new Date(Date.now() - 54000000).toISOString(), notes: 'Anniversary photos' }
];

// ============================================
// MOCK DATA: SETTINGS
// ============================================

const MOCK_SETTINGS = {
  theme_name: 'Green Screen Photos',
  event_name: 'Demo Event',
  free_mode: 0,
  print_enabled: 1,
  email_enabled: 1,
  webcam_enabled: 0,
  custom_background_enabled: 0,
  ai_custom_enabled: 0,
  multi_print_enabled: 1,
  credit_card_enabled: 1,
  debit_card_enabled: 1,
  cash_enabled: 1,
  check_enabled: 0,
  venmo_enabled: 1,
  zelle_enabled: 1,
  base_price: 10.00,
  price_2_prints: 15.00,
  price_3_prints: 20.00,
  price_4_prints: 25.00,
  price_5_prints: 30.00,
  price_6_prints: 35.00,
  price_7_prints: 40.00,
  price_8_prints: 45.00,
  email_base_price: 10.00,
  email_additional_price: 1.00
};

// ============================================
// MOCK DATA: THEMES & BACKGROUNDS
// ============================================

const MOCK_THEMES = [
  { id: 1, name: 'Nature', tab_name: 'Nature', enabled: 1, sort_order: 0 },
  { id: 2, name: 'Urban', tab_name: 'Urban', enabled: 1, sort_order: 1 },
  { id: 3, name: 'Halloween', tab_name: 'Halloween', enabled: 1, sort_order: 2 },
  { id: 4, name: 'Abstract', tab_name: 'Abstract', enabled: 1, sort_order: 3 }
];

const MOCK_BACKGROUNDS = [
  { id: 1, filename: 'nature-2.jpg', display_name: 'Forest Trail', theme_id: 1, enabled: 1, sort_order: 0 },
  { id: 2, filename: 'nature-3.jpg', display_name: 'Mountain Lake', theme_id: 1, enabled: 1, sort_order: 1 },
  { id: 3, filename: 'nature-4.jpg', display_name: 'Wildflower Meadow', theme_id: 1, enabled: 1, sort_order: 2 },
  { id: 4, filename: 'nature-5.jpg', display_name: 'Ocean Sunset', theme_id: 1, enabled: 1, sort_order: 3 },
  { id: 5, filename: 'nature-6.jpeg', display_name: 'Autumn Foliage', theme_id: 1, enabled: 1, sort_order: 4 },
  { id: 6, filename: 'nature-7.jpg', display_name: 'Tropical Paradise', theme_id: 1, enabled: 1, sort_order: 5 },
  { id: 7, filename: 'nature-8.jpg', display_name: 'Snowy Peaks', theme_id: 1, enabled: 1, sort_order: 6 },
  { id: 8, filename: 'urban-1.jpg', display_name: 'City Skyline', theme_id: 2, enabled: 1, sort_order: 0 },
  { id: 9, filename: 'urban-2.jpg', display_name: 'Neon Alley', theme_id: 2, enabled: 1, sort_order: 1 },
  { id: 10, filename: 'urban-3.jpg', display_name: 'Rooftop View', theme_id: 2, enabled: 1, sort_order: 2 },
  { id: 11, filename: 'urban-4.jpg', display_name: 'Street Art Wall', theme_id: 2, enabled: 1, sort_order: 3 },
  { id: 12, filename: 'urban-5.jpg', display_name: 'Bridge at Night', theme_id: 2, enabled: 1, sort_order: 4 },
  { id: 13, filename: 'urban-7.jpg', display_name: 'Downtown Dusk', theme_id: 2, enabled: 1, sort_order: 5 },
  { id: 14, filename: 'urban-8.jpg', display_name: 'Industrial Loft', theme_id: 2, enabled: 1, sort_order: 6 },
  { id: 15, filename: 'urban-10.jpg', display_name: 'Subway Station', theme_id: 2, enabled: 1, sort_order: 7 },
  { id: 16, filename: 'urban-11.jpg', display_name: 'Fire Escape', theme_id: 2, enabled: 1, sort_order: 8 },
  { id: 17, filename: 'urban-12.jpg', display_name: 'Warehouse District', theme_id: 2, enabled: 1, sort_order: 9 },
  { id: 18, filename: 'urban-13.jpg', display_name: 'Caf\u00e9 Corner', theme_id: 2, enabled: 1, sort_order: 10 },
  { id: 19, filename: 'halloween-1.jpg', display_name: 'Haunted House', theme_id: 3, enabled: 1, sort_order: 0 },
  { id: 20, filename: 'halloween-2.jpg', display_name: 'Pumpkin Patch', theme_id: 3, enabled: 1, sort_order: 1 },
  { id: 21, filename: 'halloween-3.jpg', display_name: 'Spooky Forest', theme_id: 3, enabled: 1, sort_order: 2 },
  { id: 22, filename: 'halloween-4.jpg', display_name: 'Graveyard Night', theme_id: 3, enabled: 1, sort_order: 3 },
  { id: 23, filename: 'halloween-5.jpg', display_name: 'Witch\'s Lair', theme_id: 3, enabled: 1, sort_order: 4 },
  { id: 24, filename: 'halloween-6.jpg', display_name: 'Foggy Cemetery', theme_id: 3, enabled: 1, sort_order: 5 },
  { id: 25, filename: 'halloween-7.jpg', display_name: 'Jack-O-Lanterns', theme_id: 3, enabled: 1, sort_order: 6 },
  { id: 26, filename: 'abstract-1.jpg', display_name: 'Color Splash', theme_id: 4, enabled: 1, sort_order: 0 },
  { id: 27, filename: 'abstract-2.jpg', display_name: 'Geometric Waves', theme_id: 4, enabled: 1, sort_order: 1 },
  { id: 28, filename: 'abstract-3.jpg', display_name: 'Neon Gradient', theme_id: 4, enabled: 1, sort_order: 2 }
];

// ============================================
// MOCK DATA: ANALYTICS
// ============================================

function generateMockHourlyData() {
  const hours = [];
  for (let h = 8; h <= 20; h++) {
    hours.push({ hour: h, count: Math.floor(Math.random() * 8) + 1 });
  }
  return hours;
}

// ============================================
// MOCK FETCH WRAPPER
// ============================================

async function mockFetch(url, options = {}) {
  if (_serverAvailable === null) {
    await isServerAvailable();
  }

  if (_serverAvailable) {
    return fetch(url, options);
  }

  const urlStr = typeof url === 'string' ? url : url.toString();
  const method = (options.method || 'GET').toUpperCase();

  console.log(`[DEMO] Mock ${method} ${urlStr}`);

  // --- GET endpoints ---
  if (method === 'GET') {
    // Statistics
    if (urlStr.includes('/api/statistics')) {
      return mockResponse({ success: true, statistics: MOCK_STATISTICS });
    }

    // Analytics: orders by hour
    if (urlStr.includes('/api/analytics/orders-by-hour')) {
      return mockResponse({ success: true, data: generateMockHourlyData() });
    }

    // Single transaction detail
    const txDetailMatch = urlStr.match(/\/api\/transactions\/([^/]+)$/);
    if (txDetailMatch) {
      const num = txDetailMatch[1];
      const tx = MOCK_TRANSACTIONS.find(t => t.customer_number === num) || MOCK_TRANSACTIONS[0];
      return mockResponse({ success: true, transaction: tx });
    }

    // All transactions
    if (urlStr.includes('/api/transactions')) {
      return mockResponse({ success: true, transactions: MOCK_TRANSACTIONS });
    }

    // Settings
    if (urlStr.includes('/api/settings')) {
      return mockResponse({ success: true, settings: MOCK_SETTINGS });
    }

    // Config
    if (urlStr.includes('/api/config')) {
      return mockResponse(MOCK_SETTINGS);
    }

    // Themes
    if (urlStr.includes('/api/themes/enabled')) {
      return mockResponse({ success: true, themes: MOCK_THEMES.filter(t => t.enabled) });
    }
    if (urlStr.includes('/api/themes')) {
      return mockResponse({ success: true, themes: MOCK_THEMES });
    }

    // Backgrounds
    if (urlStr.includes('/api/backgrounds/scan-directory')) {
      return mockResponse({ success: true, backgrounds: MOCK_BACKGROUNDS });
    }
    if (urlStr.includes('/api/backgrounds')) {
      const themeMatch = urlStr.match(/theme_id=(\d+)/);
      let bgs = MOCK_BACKGROUNDS;
      if (themeMatch) {
        bgs = MOCK_BACKGROUNDS.filter(b => b.theme_id === parseInt(themeMatch[1]));
      }
      return mockResponse({ success: true, backgrounds: bgs });
    }
  }

  // --- Write operations (POST/PUT/DELETE) ---
  if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
    console.warn(`[DEMO] Write operation blocked in demo mode: ${method} ${urlStr}`);

    // Transaction status update
    if (urlStr.includes('/status')) {
      return mockResponse({ success: true, message: 'Demo mode - status not updated' });
    }

    // Transaction notes
    if (urlStr.includes('/notes')) {
      return mockResponse({ success: true, message: 'Demo mode - notes not saved' });
    }

    // Open folder search
    if (urlStr.includes('/open-folder-search')) {
      return mockResponse({ success: true, message: 'Demo mode - folder not opened' });
    }

    return mockResponse({ success: true, message: 'Demo mode - changes not saved' });
  }

  // Fallback
  console.warn(`[DEMO] Unhandled mock request: ${method} ${urlStr}`);
  return mockResponse({ success: true, message: 'Demo mode' });
}
