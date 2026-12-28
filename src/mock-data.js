/**
 * GREENSCREEN KIOSK - Demo mode
 * The real kiosk is opened from its own server on port 5000 and asks that server for everything.
 * Everywhere else (the online demo, a copy on your disk) the sample data in this file answers instead,
 * and nothing goes over the network.
 */

// ============================================
// SERVER DETECTION
// ============================================

let _serverCheckPromise = null;

/**
 * Is this page running on the real kiosk? Asks the server once per page load,
 * and only if the page itself came from port 5000.
 */
function isServerAvailable() {
  if (!_serverCheckPromise) {
    _serverCheckPromise = window.location.port === '5000'
      ? fetch('./api/config').then(response => response.ok).catch(() => false)
      : Promise.resolve(false);
  }
  return _serverCheckPromise;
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
    webcam: true, // The demo shows a drawing in this step and leaves the camera off
    customBackground: false,
    aiCustom: true, // With the pictures in MOCK_AI_PICTURES, no AI is connected
    multiPrint: true
  },
  printPricing: { 1: 10, 2: 15, 3: 20, 4: 25, 5: 30, 6: 35, 7: 40, 8: 45 },
  emailPricing: { 1: 10, 2: 11, 3: 12, 4: 13, 5: 14, 6: 15, 7: 16, 8: 17 }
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
  { id: 1, filename: 'nature-2.jpg', display_name: 'Pine Forest Pathway', theme_id: 1, enabled: 1, sort_order: 0 },
  { id: 2, filename: 'nature-3.jpg', display_name: 'Underwater Ocean', theme_id: 1, enabled: 1, sort_order: 1 },
  { id: 3, filename: 'nature-4.jpg', display_name: 'Blue Sky Meadow', theme_id: 1, enabled: 1, sort_order: 2 },
  { id: 4, filename: 'nature-5.jpg', display_name: 'Mountain Sunset', theme_id: 1, enabled: 1, sort_order: 3 },
  { id: 5, filename: 'nature-6.jpeg', display_name: 'Tropical Beach Sunrise', theme_id: 1, enabled: 1, sort_order: 4 },
  { id: 6, filename: 'nature-7.jpg', display_name: 'Woodland Deer', theme_id: 1, enabled: 1, sort_order: 5 },
  { id: 7, filename: 'nature-8.jpg', display_name: 'Alpine Wildflowers', theme_id: 1, enabled: 1, sort_order: 6 },

  // Urban (11)
  { id: 8, filename: 'urban-1.jpg', display_name: 'Washington Monument', theme_id: 2, enabled: 1, sort_order: 0 },
  { id: 9, filename: 'urban-2.jpg', display_name: 'Toronto Flatiron', theme_id: 2, enabled: 1, sort_order: 1 },
  { id: 10, filename: 'urban-3.jpg', display_name: 'Paris Eiffel Tower', theme_id: 2, enabled: 1, sort_order: 2 },
  { id: 11, filename: 'urban-4.jpg', display_name: 'Brooklyn Bridge', theme_id: 2, enabled: 1, sort_order: 3 },
  { id: 12, filename: 'urban-5.jpg', display_name: 'Tokyo Neon District', theme_id: 2, enabled: 1, sort_order: 4 },
  { id: 13, filename: 'urban-7.jpg', display_name: 'U.S. Capitol Building', theme_id: 2, enabled: 1, sort_order: 5 },
  { id: 14, filename: 'urban-8.jpg', display_name: 'Manhattan Bridge', theme_id: 2, enabled: 1, sort_order: 6 },
  { id: 15, filename: 'urban-10.jpg', display_name: 'Hollywood Palm Drive', theme_id: 2, enabled: 1, sort_order: 7 },
  { id: 16, filename: 'urban-11.jpg', display_name: 'Chicago City Sunset', theme_id: 2, enabled: 1, sort_order: 8 },
  { id: 17, filename: 'urban-12.jpg', display_name: 'Louvre Museum Night', theme_id: 2, enabled: 1, sort_order: 9 },
  { id: 18, filename: 'urban-13.jpg', display_name: 'Tokyo Lantern Alley', theme_id: 2, enabled: 1, sort_order: 10 },

  // Halloween (7)
  { id: 19, filename: 'halloween-1.jpg', display_name: 'Pumpkin Patch', theme_id: 3, enabled: 1, sort_order: 0 },
  { id: 20, filename: 'halloween-2.jpg', display_name: 'Blood Moon', theme_id: 3, enabled: 1, sort_order: 1 },
  { id: 21, filename: 'halloween-3.jpg', display_name: 'Haunted Village', theme_id: 3, enabled: 1, sort_order: 2 },
  { id: 22, filename: 'halloween-4.jpg', display_name: 'Dark Forest Path', theme_id: 3, enabled: 1, sort_order: 3 },
  { id: 23, filename: 'halloween-5.jpg', display_name: 'Skull & Bones', theme_id: 3, enabled: 1, sort_order: 4 },
  { id: 24, filename: 'halloween-6.jpg', display_name: 'Autumn Lantern', theme_id: 3, enabled: 1, sort_order: 5 },
  { id: 25, filename: 'halloween-7.jpg', display_name: 'Black Cat', theme_id: 3, enabled: 1, sort_order: 6 },

  // Abstract (3)
  { id: 26, filename: 'abstract-1.jpg', display_name: 'Cosmic Bokeh Lights', theme_id: 4, enabled: 1, sort_order: 0 },
  { id: 27, filename: 'abstract-2.jpg', display_name: 'Ocean Blue Gradient', theme_id: 4, enabled: 1, sort_order: 1 },
  { id: 28, filename: 'abstract-3.jpg', display_name: 'Pink Marble Swirl', theme_id: 4, enabled: 1, sort_order: 2 }
];

// ============================================
// MOCK DATA: PICTURES MADE BY AI
// ============================================

// OpenAI's image model made these ahead of time, one for each idea in kiosk.js. "words" is for ideas somebody typed.
const MOCK_AI_PICTURES = [
  { idea: 'A castle above the clouds', file: 'castle.jpg', words: /castle|palace|cloud|king|queen|princess|knight/i },
  { idea: 'A city under the sea', file: 'sea.jpg', words: /\bsea\b|ocean|underwater|under water|mermaid|atlantis|fish/i },
  { idea: 'A valley with dinosaurs', file: 'dinosaurs.jpg', words: /dino|jungle|prehistoric|rainforest/i },
  { idea: 'Mars at sunset', file: 'mars.jpg', words: /\bmars\b|planet|desert|space|astronaut/i },
  { idea: 'A street made of candy', file: 'candy.jpg', words: /candy|sweet|chocolate|gingerbread|lollipop|cake|ice cream/i },
  { idea: 'A snowy village at night', file: 'snow.jpg', words: /snow|winter|northern lights|aurora|christmas|village|holiday/i }
];

/** The demo's stand-in for the AI: the picture for one of the ideas, or for a typed idea that is close to one */
async function mockAiPicture(prompt) {
  const text = String(prompt || '').trim();
  const picture = MOCK_AI_PICTURES.find(p => p.idea === text) || MOCK_AI_PICTURES.find(p => p.words.test(text));
  await new Promise(resolve => setTimeout(resolve, picture ? 2600 : 700));

  if (!picture) {
    return mockResponse({ success: false, error: 'This demo has no picture for that. With an AI connected, the kiosk would make one. Please pick one of the six ideas.' });
  }
  return mockResponse({ success: true, imageBase64: `./public/backgrounds/ai/${picture.file}`, shows: picture.idea });
}

// ============================================
// MOCK FETCH WRAPPER
// ============================================

/**
 * Drop-in replacement for fetch(). On the real kiosk it passes everything on to the server.
 * In the demo it answers from this file and sends nothing.
 */
async function mockFetch(url, options = {}) {
  if (await isServerAvailable()) {
    return fetch(url, options);
  }

  const method = (options.method || 'GET').toUpperCase();

  if (method === 'GET') {
    if (url.includes('/api/config')) return mockResponse(MOCK_CONFIG);
    if (url.includes('/api/themes')) return mockResponse({ success: true, themes: MOCK_THEMES });
    if (url.includes('/api/backgrounds')) return mockResponse({ success: true, backgrounds: MOCK_BACKGROUNDS });
  }

  if (method === 'POST') {
    if (url.includes('/api/transactions')) return mockResponse({ success: true });
    if (url.includes('/api/generate-ai-background')) return mockAiPicture(JSON.parse(options.body || '{}').prompt);
  }

  return mockResponse({ success: false, error: 'Not part of the demo' }, 404);
}
