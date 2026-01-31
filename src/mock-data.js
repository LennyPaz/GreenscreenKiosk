/**
 * GREENSCREEN KIOSK - Mock Data / Demo Mode
 * Detects if the server is available and provides mock data when offline.
 * When server is up, all fetch calls pass through transparently.
 */

// ============================================
// SERVER DETECTION
// ============================================

let _serverAvailable = null; // null = not checked yet, true/false = result
let _serverCheckPromise = null;

/**
 * Check if the backend server is available.
 * Caches the result so it only pings once per page load.
 */
function isServerAvailable() {
  if (_serverCheckPromise) return _serverCheckPromise;

  _serverCheckPromise = new Promise((resolve) => {
    // If opened via file:// protocol, server is definitely not available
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
          console.log('[DEMO] Server responded but not OK - entering demo mode');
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
// PATH RESOLUTION HELPER
// ============================================

/**
 * Resolve background image paths for both http and file:// protocols
 */
function resolveBackgroundPath(filename) {
  if (window.location.protocol === 'file:') {
    return `./public/backgrounds/${filename}`;
  }
  return `/public/backgrounds/${filename}`;
}

// ============================================
// MOCK DATA: CONFIG
// ============================================

const MOCK_CONFIG = {
  theme: 'Green Screen Photos',
  eventName: 'Demo Event',
  basePrice: 10.00,
  features: {
    freeMode: false,
    prints: true,
    email: true,
    creditCard: true,
    cash: true,
    check: false,
    debitCard: true,
    venmo: true,
    zelle: true,
    webcam: false, // Webcam can't work without server
    customBackground: false,
    aiCustom: false,
    multiPrint: true
  },
  printPricing: { 1: 10, 2: 15, 3: 20, 4: 25, 5: 30, 6: 35, 7: 40, 8: 45 },
  emailPricing: { 1: 10, 2: 11, 3: 12, 4: 12.5, 5: 13 }
};

// ============================================
// MOCK DATA: THEMES
// ============================================

const MOCK_THEMES = [
  { id: 1, name: 'Nature', tab_name: 'Nature', enabled: 1, sort_order: 0 },
  { id: 2, name: 'Urban', tab_name: 'Urban', enabled: 1, sort_order: 1 },
  { id: 3, name: 'Halloween', tab_name: 'Halloween', enabled: 1, sort_order: 2 },
  { id: 4, name: 'Abstract', tab_name: 'Abstract', enabled: 1, sort_order: 3 }
];

// ============================================
// MOCK DATA: BACKGROUNDS
// ============================================

const MOCK_BACKGROUNDS = [
  // Nature (7)
  { id: 1, filename: 'nature-2.jpg', display_name: 'Forest Trail', theme_id: 1, enabled: 1, sort_order: 0 },
  { id: 2, filename: 'nature-3.jpg', display_name: 'Mountain Lake', theme_id: 1, enabled: 1, sort_order: 1 },
  { id: 3, filename: 'nature-4.jpg', display_name: 'Wildflower Meadow', theme_id: 1, enabled: 1, sort_order: 2 },
  { id: 4, filename: 'nature-5.jpg', display_name: 'Ocean Sunset', theme_id: 1, enabled: 1, sort_order: 3 },
  { id: 5, filename: 'nature-6.jpeg', display_name: 'Autumn Foliage', theme_id: 1, enabled: 1, sort_order: 4 },
  { id: 6, filename: 'nature-7.jpg', display_name: 'Tropical Paradise', theme_id: 1, enabled: 1, sort_order: 5 },
  { id: 7, filename: 'nature-8.jpg', display_name: 'Snowy Peaks', theme_id: 1, enabled: 1, sort_order: 6 },

  // Urban (11)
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
  { id: 18, filename: 'urban-13.jpg', display_name: 'Café Corner', theme_id: 2, enabled: 1, sort_order: 10 },

  // Halloween (7)
  { id: 19, filename: 'halloween-1.jpg', display_name: 'Haunted House', theme_id: 3, enabled: 1, sort_order: 0 },
  { id: 20, filename: 'halloween-2.jpg', display_name: 'Pumpkin Patch', theme_id: 3, enabled: 1, sort_order: 1 },
  { id: 21, filename: 'halloween-3.jpg', display_name: 'Spooky Forest', theme_id: 3, enabled: 1, sort_order: 2 },
  { id: 22, filename: 'halloween-4.jpg', display_name: 'Graveyard Night', theme_id: 3, enabled: 1, sort_order: 3 },
  { id: 23, filename: 'halloween-5.jpg', display_name: 'Witch\'s Lair', theme_id: 3, enabled: 1, sort_order: 4 },
  { id: 24, filename: 'halloween-6.jpg', display_name: 'Foggy Cemetery', theme_id: 3, enabled: 1, sort_order: 5 },
  { id: 25, filename: 'halloween-7.jpg', display_name: 'Jack-O-Lanterns', theme_id: 3, enabled: 1, sort_order: 6 },

  // Abstract (3)
  { id: 26, filename: 'abstract-1.jpg', display_name: 'Color Splash', theme_id: 4, enabled: 1, sort_order: 0 },
  { id: 27, filename: 'abstract-2.jpg', display_name: 'Geometric Waves', theme_id: 4, enabled: 1, sort_order: 1 },
  { id: 28, filename: 'abstract-3.jpg', display_name: 'Neon Gradient', theme_id: 4, enabled: 1, sort_order: 2 }
];

// ============================================
// MOCK DATA: TRANSACTION RESPONSE
// ============================================

function generateMockTransactionResponse() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return {
    success: true,
    transaction: {
      id: num,
      customer_number: `GS-DEMO-${num}`,
      customer_name: 'Demo Customer',
      status: 'completed',
      created_at: new Date().toISOString()
    }
  };
}

// ============================================
// MOCK DATA: AI RESPONSE
// ============================================

const MOCK_AI_RESPONSE = {
  success: true,
  demoMode: true,
  imageBase64: '',
  imagePath: '',
  tempFilename: 'demo-ai-placeholder.jpg',
  message: 'AI generation is not available in demo mode'
};

// ============================================
// MOCK FETCH WRAPPER
// ============================================

/**
 * Drop-in replacement for fetch() that returns mock data when server is down.
 * When the server is available, passes through to real fetch() transparently.
 */
async function mockFetch(url, options = {}) {
  // Wait for server check if not done yet
  if (_serverAvailable === null) {
    await isServerAvailable();
  }

  // If server is available, pass through to real fetch
  if (_serverAvailable) {
    return fetch(url, options);
  }

  // Server is down - return mock data based on URL
  const urlStr = typeof url === 'string' ? url : url.toString();
  const method = (options.method || 'GET').toUpperCase();

  console.log(`[DEMO] Mock ${method} ${urlStr}`);

  // --- GET endpoints ---
  if (method === 'GET') {
    // Config
    if (urlStr.includes('/api/config')) {
      return mockResponse(MOCK_CONFIG);
    }

    // Themes (enabled)
    if (urlStr.includes('/api/themes/enabled')) {
      return mockResponse({ success: true, themes: MOCK_THEMES.filter(t => t.enabled) });
    }

    // Themes (all)
    if (urlStr.includes('/api/themes')) {
      return mockResponse({ success: true, themes: MOCK_THEMES });
    }

    // Backgrounds (with optional theme_id filter)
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

  // --- POST endpoints ---
  if (method === 'POST') {
    // Transaction creation
    if (urlStr.includes('/api/transactions')) {
      return mockResponse(generateMockTransactionResponse());
    }

    // AI background generation
    if (urlStr.includes('/api/generate-ai-background')) {
      return mockResponse(MOCK_AI_RESPONSE);
    }
  }

  // Fallback: return a generic success response for any unmatched URL
  console.warn(`[DEMO] Unhandled mock request: ${method} ${urlStr}`);
  return mockResponse({ success: true, message: 'Demo mode - no server' });
}
