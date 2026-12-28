/**
 * OPERATOR DASHBOARD - Demo mode
 * The real dashboard is opened from the kiosk server on port 5000 and asks that server for everything.
 * Everywhere else the made-up orders in this file answer instead, and nothing is sent.
 * Changes are kept in memory only: after a reload everything is back as it was.
 */

// ============================================
// SERVER DETECTION (same rule as the kiosk)
// ============================================

let _serverCheckPromise = null;

function isServerAvailable() {
  if (!_serverCheckPromise) {
    _serverCheckPromise = window.location.port === '5000'
      ? fetch('../api/config').then(response => response.ok).catch(() => false)
      : Promise.resolve(false);
  }
  return _serverCheckPromise;
}

// ============================================
// DEMO MODE BANNER
// ============================================

function showDemoModeBanner() {
  const banner = document.createElement('p');
  banner.style.cssText = 'padding: 10px 24px; background: #fef3c7; color: #78350f; text-align: center;';
  banner.textContent = 'This is a demo with made-up orders. Your changes are gone when you leave this page.';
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
// MOCK DATA: SETTINGS (same as in the kiosk's demo)
// ============================================

const MOCK_SETTINGS = {
  theme_name: 'Green Screen Photos',
  event_name: 'Demo Event',
  free_mode: 0,
  print_enabled: 1,
  email_enabled: 1,
  webcam_enabled: 1,
  custom_background_enabled: 0,
  ai_custom_enabled: 1,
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
// MOCK DATA: THEMES & BACKGROUNDS (same as in the kiosk's demo)
// ============================================

let mockThemes = [
  { id: 1, name: 'Nature', tab_name: 'Nature', enabled: 1, sort_order: 0 },
  { id: 2, name: 'Urban', tab_name: 'Urban', enabled: 1, sort_order: 1 },
  { id: 3, name: 'Halloween', tab_name: 'Halloween', enabled: 1, sort_order: 2 },
  { id: 4, name: 'Abstract', tab_name: 'Abstract', enabled: 1, sort_order: 3 }
];

let mockBackgrounds = [
  { id: 1, filename: 'nature-2.jpg', display_name: 'Pine Forest Pathway', theme_id: 1, enabled: 1, sort_order: 0 },
  { id: 2, filename: 'nature-3.jpg', display_name: 'Underwater Ocean', theme_id: 1, enabled: 1, sort_order: 1 },
  { id: 3, filename: 'nature-4.jpg', display_name: 'Blue Sky Meadow', theme_id: 1, enabled: 1, sort_order: 2 },
  { id: 4, filename: 'nature-5.jpg', display_name: 'Mountain Sunset', theme_id: 1, enabled: 1, sort_order: 3 },
  { id: 5, filename: 'nature-6.jpeg', display_name: 'Tropical Beach Sunrise', theme_id: 1, enabled: 1, sort_order: 4 },
  { id: 6, filename: 'nature-7.jpg', display_name: 'Woodland Deer', theme_id: 1, enabled: 1, sort_order: 5 },
  { id: 7, filename: 'nature-8.jpg', display_name: 'Alpine Wildflowers', theme_id: 1, enabled: 1, sort_order: 6 },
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
  { id: 19, filename: 'halloween-1.jpg', display_name: 'Pumpkin Patch', theme_id: 3, enabled: 1, sort_order: 0 },
  { id: 20, filename: 'halloween-2.jpg', display_name: 'Blood Moon', theme_id: 3, enabled: 1, sort_order: 1 },
  { id: 21, filename: 'halloween-3.jpg', display_name: 'Haunted Village', theme_id: 3, enabled: 1, sort_order: 2 },
  { id: 22, filename: 'halloween-4.jpg', display_name: 'Dark Forest Path', theme_id: 3, enabled: 1, sort_order: 3 },
  { id: 23, filename: 'halloween-5.jpg', display_name: 'Skull & Bones', theme_id: 3, enabled: 1, sort_order: 4 },
  { id: 24, filename: 'halloween-6.jpg', display_name: 'Autumn Lantern', theme_id: 3, enabled: 1, sort_order: 5 },
  { id: 25, filename: 'halloween-7.jpg', display_name: 'Black Cat', theme_id: 3, enabled: 1, sort_order: 6 },
  { id: 26, filename: 'abstract-1.jpg', display_name: 'Cosmic Bokeh Lights', theme_id: 4, enabled: 1, sort_order: 0 },
  { id: 27, filename: 'abstract-2.jpg', display_name: 'Ocean Blue Gradient', theme_id: 4, enabled: 1, sort_order: 1 },
  { id: 28, filename: 'abstract-3.jpg', display_name: 'Pink Marble Swirl', theme_id: 4, enabled: 1, sort_order: 2 }
];

// ============================================
// MOCK DATA: TRANSACTIONS
// ============================================

/**
 * Made-up orders.
 * backgrounds: number of the chosen background for each photo
 * prints:      prints of each photo
 * emails:      how many addresses
 * done:        0 = nothing yet, 1 = paid, 2 = photo taken, 3 = emails sent, 4 = prints ready, 5 = picked up
 */
const SAMPLE_ORDERS = [
  { name: 'Sarah Johnson', party: 4, backgrounds: [1, 1], prints: 1, emails: 1, payment: 'cash', done: 0, hoursAgo: 0.1, code: 'K7QM' },
  { name: 'Mike Chen', party: 2, backgrounds: [16], prints: 2, emails: 0, payment: 'debit', done: 1, hoursAgo: 0.3, code: 'W3PD' },
  { name: 'Emily Rodriguez', party: 6, backgrounds: [21, 25, 20], prints: 0, emails: 3, payment: 'venmo', done: 2, hoursAgo: 0.7, code: 'H8XA' },
  { name: 'James Wilson', party: 3, backgrounds: [4], prints: 1, emails: 0, payment: 'credit', done: 4, hoursAgo: 1.2, code: 'T5RC' },
  { name: 'Lisa Park', party: 2, backgrounds: [12, 18], prints: 1, emails: 1, payment: 'credit', done: 3, hoursAgo: 1.8, code: 'J2VN' },
  { name: 'David Thompson', party: 5, backgrounds: [26], prints: 3, emails: 0, payment: 'cash', done: 5, hoursAgo: 2.5, code: 'B9LG' },
  { name: 'Rachel Kim', party: 1, backgrounds: [5], prints: 0, emails: 1, payment: 'zelle', done: 3, hoursAgo: 3.1, code: 'E4YS' },
  { name: 'Carlos Martinez', party: 11, backgrounds: [11, 14, 11, 14], prints: 2, emails: 2, payment: 'credit', done: 5, hoursAgo: 4, code: 'N6FU', notes: 'Large group' },
  { name: 'Amanda Foster', party: 2, backgrounds: [19], prints: 1, emails: 0, payment: 'cash', done: 5, hoursAgo: 24.4, code: 'P7ZK' },
  { name: 'Tyler Brooks', party: 3, backgrounds: [27, 27], prints: 0, emails: 2, payment: 'venmo', done: 3, hoursAgo: 25, code: 'C3MW' },
  { name: 'Jessica Lee', party: 4, backgrounds: [5, 7, 5], prints: 1, emails: 1, payment: 'debit', done: 5, hoursAgo: 25.6, code: 'R8DH' },
  { name: 'Robert Davis', party: 2, backgrounds: [13], prints: 2, emails: 0, payment: 'credit', done: 4, hoursAgo: 26.9, code: 'X5QT' },
  { name: 'Maria Garcia', party: 7, backgrounds: [22, 22], prints: 0, emails: 4, payment: 'cash', done: 3, hoursAgo: 28.2, code: 'G2BJ' },
  { name: 'Kevin Nguyen', party: 1, backgrounds: [14], prints: 1, emails: 0, payment: 'zelle', done: 5, hoursAgo: 48.6, code: 'V9AE' },
  { name: 'Olivia White', party: 3, backgrounds: [7], prints: 1, emails: 1, payment: 'credit', done: 5, hoursAgo: 49.4, code: 'L4NP' },
  { name: 'Daniel Harris', party: 2, backgrounds: [3, 6], prints: 2, emails: 0, payment: 'debit', done: 5, hoursAgo: 50.3, code: 'Y7CR' },
  { name: 'Sophia Turner', party: 4, backgrounds: [28], prints: 0, emails: 1, payment: 'venmo', done: 3, hoursAgo: 51.7, code: 'M3SK' },
  { name: 'Chris Anderson', party: 5, backgrounds: [24, 19, 24], prints: 1, emails: 2, payment: 'cash', done: 5, hoursAgo: 72.5, code: 'F8UV' },
  { name: 'Ashley Brown', party: 2, backgrounds: [23], prints: 1, emails: 0, payment: 'credit', done: 5, hoursAgo: 73.8, code: 'A6GX' },
  { name: 'Matt Robinson', party: 6, backgrounds: [10, 17], prints: 4, emails: 1, payment: 'debit', done: 5, hoursAgo: 75, code: 'D2WQ', notes: 'Anniversary photos' }
];

/** Date and time like the server writes them: YYYY-MM-DD HH:MM:SS in local time */
function toServerTime(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 19).replace('T', ' ');
}

/** The kiosk's rule: prints cost per photo, emails cost once per order */
function getSamplePrice(photos, prints, emails) {
  const printPrice = prints === 1 ? MOCK_SETTINGS.base_price : MOCK_SETTINGS[`price_${prints}_prints`] || 0;
  const emailPrice = emails ? MOCK_SETTINGS.email_base_price + (emails - 1) * MOCK_SETTINGS.email_additional_price : 0;
  return printPrice * photos + emailPrice;
}

/** Make a full order out of a sample, with the same fields as the server sends */
function createSampleOrder(sample, index) {
  const time = toServerTime(new Date(Date.now() - sample.hoursAgo * 3600000));
  const photos = sample.backgrounds.length;
  const isSame = new Set(sample.backgrounds).size === 1;
  const backgrounds = sample.backgrounds.map(id => ({ id: String(id), name: mockBackgrounds.find(bg => bg.id === id).display_name }));
  const firstName = sample.name.split(' ')[0].toLowerCase();
  const addresses = Array.from({ length: sample.emails }, (_, i) => `${firstName}${i > 0 ? i + 1 : ''}@example.com`);

  return {
    id: index + 1,
    customer_number: `GS-${time.slice(0, 10).replace(/-/g, '')}-${sample.code}`,
    customer_name: sample.name,
    party_size: sample.party,
    customer_photo_path: '../public/icons/example-photo.svg',
    photo_quantity: photos,
    use_same_background: isSame ? 1 : 0,
    backgrounds_data: JSON.stringify(backgrounds),
    backgroundsData: backgrounds,
    aiPromptsData: [],
    background_id: backgrounds[0].id,
    background_name: backgrounds[0].name,
    delivery_method: sample.prints && sample.emails ? 'both' : sample.prints ? 'print' : 'email',
    print_quantity: sample.prints,
    email_addresses: JSON.stringify(addresses),
    emailAddresses: addresses,
    payment_method: sample.payment,
    total_price: getSamplePrice(photos, sample.prints, sample.emails),
    status_paid: sample.done >= 1 ? 1 : 0,
    status_photo_taken: sample.done >= 2 ? 1 : 0,
    status_emails_sent: sample.done >= 3 && sample.emails ? 1 : 0,
    status_prints_ready: sample.done >= 4 && sample.prints ? 1 : 0,
    status_picked_up: sample.done >= 5 && sample.prints ? 1 : 0,
    created_at: time,
    updated_at: time,
    operator_notes: sample.notes || '',
    event_name: MOCK_SETTINGS.event_name
  };
}

const MOCK_TRANSACTIONS = SAMPLE_ORDERS.map(createSampleOrder);

/** Orders per hour of one day, 24 numbers */
function getMockHourlyData(date) {
  const hours = Array(24).fill(0);
  MOCK_TRANSACTIONS.forEach(t => {
    if (t.created_at.startsWith(date)) hours[parseInt(t.created_at.slice(11, 13))]++;
  });
  return hours;
}

// ============================================
// MOCK FETCH WRAPPER
// ============================================

/**
 * Drop-in replacement for fetch(). With the server it passes everything on.
 * In the demo it answers from this file and changes only the lists above.
 */
async function mockFetch(url, options = {}) {
  if (await isServerAvailable()) {
    return fetch(url, options);
  }

  const method = (options.method || 'GET').toUpperCase();
  const [path, query] = url.split('/api/')[1].split('?');
  const [resource, id, action] = path.split('/');
  const params = new URLSearchParams(query);
  const data = options.body ? JSON.parse(options.body) : {};

  switch (resource) {
    case 'transactions': {
      if (!id) return mockResponse({ success: true, transactions: MOCK_TRANSACTIONS });
      const order = MOCK_TRANSACTIONS.find(t => t.customer_number === id);
      if (!order) return mockResponse({ success: false, error: 'Transaction not found' }, 404);
      if (action === 'status') Object.assign(order, { [data.field]: data.value ? 1 : 0, updated_at: toServerTime(new Date()) });
      if (action === 'notes') Object.assign(order, { operator_notes: data.notes, updated_at: toServerTime(new Date()) });
      return mockResponse({ success: true, transaction: order });
    }

    case 'analytics':
      return mockResponse({ success: true, hourlyData: getMockHourlyData(params.get('date')) });

    case 'settings':
      if (method === 'PUT') Object.assign(MOCK_SETTINGS, data);
      return mockResponse({ success: true, settings: MOCK_SETTINGS });

    case 'themes':
      if (method === 'POST') mockThemes.push({ ...data, id: Math.max(0, ...mockThemes.map(t => t.id)) + 1 });
      if (method === 'PUT') Object.assign(mockThemes.find(t => t.id === parseInt(id)), data);
      if (method === 'DELETE') mockThemes = mockThemes.filter(t => t.id !== parseInt(id));
      return mockResponse({ success: true, themes: mockThemes });

    case 'backgrounds': {
      if (method === 'POST') return mockResponse({ success: false, error: 'The demo cannot take pictures. That needs the server.' });
      const themeId = params.get('theme_id');
      const count = mockBackgrounds.length;
      if (method === 'PUT') Object.assign(mockBackgrounds.find(bg => bg.id === parseInt(id)), data);
      if (method === 'DELETE') mockBackgrounds = id === 'clear-all' ? [] : mockBackgrounds.filter(bg => bg.id !== parseInt(id));
      return mockResponse({
        success: true,
        count,
        backgrounds: mockBackgrounds.filter(bg => !themeId || bg.theme_id === parseInt(themeId))
      });
    }
  }

  return mockResponse({ success: false, error: 'Not part of the demo' }, 404);
}
