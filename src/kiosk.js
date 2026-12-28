/**
 * GREENSCREEN KIOSK - Single File Version
 * No modules and no build tools.
 */

// ============================================
// GLOBAL STATE
// ============================================
const MAX_EMAILS = 8;
const MAX_PRINTS = 8;
const EXAMPLE_PHOTO = './public/icons/example-photo.svg';
const EXAMPLE_GROUP = './public/icons/example-group.webp';

// Something to start from on the screen where AI makes the background. The demo has a picture for each of them.
const AI_IDEAS = [
  'A castle above the clouds',
  'A city under the sea',
  'A valley with dinosaurs',
  'Mars at sunset',
  'A street made of candy',
  'A snowy village at night'
];

/**
 * Everything that belongs to one order. "Start over", the idle screen and a finished order all go back to this,
 * so nothing a customer typed or photographed is left for the next one.
 */
function newOrder() {
  return {
    visitedSteps: [],                // Steps opened so far, they can be pressed in the progress bar
    editing: false,                  // Came here with an "Edit" button on the review screen
    reviewedOnce: false,             // Pressed "Looks good" on the review screen
    photoQuantity: 1,                // How many photos to take (1-8)
    useSameBackground: false,        // One background for all photos, or one per photo
    currentPhotoIndex: 0,            // Which photo is being set up (0-based)
    selectedBackgrounds: [],         // {id, name, prompt} per photo, only the first one with useSameBackground
    backgroundCategory: null,        // Open tab on the background screen
    aiCustomSelected: false,         // Is the tab for an own background open?
    customMode: 'manual',            // 'manual' | 'ai' - who makes the custom background
    aiPrompts: [],                   // Typed descriptions, one per photo
    aiGeneratedImages: [],           // Pictures made by AI, one per photo
    aiError: '',                     // Why the last image could not be made
    isGenerating: false,             // Is an image being made right now?
    partySize: 1,                    // 11 stands for "more than 10"
    deliveryMethod: null,            // 'print' | 'email' | 'both'
    printQuantity: 0,                // Prints of each photo
    emailAddresses: [],              // {id, value} per input field
    marketingOptIn: false,
    customerName: '',
    useCamera: false,                // Demo only: the visitor chose the camera instead of the drawing
    customerPhoto: null,             // Picture as a data URL, kept in memory only
    paymentMethod: null,
    customerNumber: null,
    focusedInputId: null             // Where the on-screen keyboard types
  };
}

const state = {
  currentScreen: 'attract',          // Start with attract loop
  isDemo: true,                      // No kiosk server behind this page
  config: null,
  ...newOrder()
};

function resetOrder() {
  Object.assign(state, newOrder());
  backgroundList = null;
}

// ============================================
// CONFIG PARSER
// ============================================
function parseConfig(configText) {
  const config = {};
  const lines = configText.split('\n');

  lines.forEach(line => {
    if (!line.trim() || line.startsWith('[') || !line.includes('=')) return;
    const [key, value] = line.split('=');
    const trimmedValue = value.trim();
    config[key.trim()] = isNaN(trimmedValue) ? trimmedValue : parseFloat(trimmedValue);
  });

  // E2P to E5P are the prices for one more email. After the last one in the file the price stays the same.
  const emailPricing = { 1: config.E1P || 10.00 };
  let extra = 1.00;
  for (let count = 2; count <= MAX_EMAILS; count++) {
    extra = config[`E${count}P`] ?? extra;
    emailPricing[count] = emailPricing[count - 1] + extra;
  }

  return {
    theme: config.THM || 'Green Screen Photos',
    eventName: config.EV || 'Special Event',
    basePrice: config.BP || 10.00,
    features: {
      freeMode: config.FR === 1,
      prints: config.PF === 1,
      email: config.EF === 1,
      creditCard: config.CC === 1,
      debitCard: config.DC === 1,
      cash: config.CK === 1,
      customBackground: config.CUS === 1,
      aiCustom: config.AIC === 1,
      multiPrint: config.MTP !== 0,
      webcam: config.WEC !== 0
    },
    printPricing: {
      1: config.BP || 10.00,
      2: config.P2P || 15.00,
      3: config.P3P || 20.00,
      4: config.P4P || 25.00,
      5: config.P5P || 30.00,
      6: config.P6P || 35.00,
      7: config.P7P || 40.00,
      8: config.P8P || 45.00
    },
    emailPricing
  };
}

async function loadConfig() {
  try {
    // The operator's settings, or the sample data in the demo
    const response = await mockFetch('./api/config');
    if (response.ok) return await response.json();

    // Fallback to config.txt if the API fails
    console.warn('Settings not available, using config.txt');
    const txtResponse = await fetch('./public/config.txt');
    return parseConfig(await txtResponse.text());
  } catch (error) {
    console.error('Error loading config:', error);
    return MOCK_CONFIG;
  }
}

// ============================================
// SMALL HELPERS
// ============================================
const ICONS = {
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  undo: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-4"/>',
  camera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  printer: '<path d="M7 8V3h10v5M7 17H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-3M7 14h10v7H7z"/>',
  mail: '<path d="M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM3.5 6.5L12 13l8.5-6.5"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 8.5V13l3 2M5 3L2.5 5.5M19 3l2.5 2.5"/>',
  warning: '<path d="M12 4L2.5 20h19zM12 10v4.5M12 17.3v.1"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z"/>'
};

/** Small line drawing for a button. Screen readers skip it, the text next to it says the same. */
function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
}

/** Make typed text safe to put into HTML */
function escapeHtml(text) {
  return String(text ?? '').replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`);
}

function formatPrice(amount) {
  return `$${amount.toFixed(2)}`;
}

/** plural(1, 'photo') = "1 photo", plural(3, 'photo') = "3 photos" */
function plural(count, word, words = `${word}s`) {
  return `${count} ${count === 1 ? word : words}`;
}

function formatPartySize() {
  return state.partySize > 10 ? 'More than 10 people' : state.partySize === 1 ? '1 person' : `${state.partySize} people`;
}

function formatPrints() {
  return `${plural(state.printQuantity, 'print')}${state.photoQuantity > 1 ? ' of each photo' : ''}`;
}

/** Add a click handler to every element that matches */
function onClick(selector, handler) {
  document.querySelectorAll(selector).forEach(element => {
    element.addEventListener('click', () => handler(element));
  });
}

// ============================================
// PRICE CALCULATION
// ============================================
// All prices come from the settings. Nothing is priced anywhere else in this file.

function isFreeMode() {
  return !!state.config?.features?.freeMode;
}

/** Price for this many prints of one photo */
function getPrintPrice(prints) {
  return isFreeMode() ? 0 : state.config?.printPricing?.[prints] || 0;
}

/** Price for sending the photos to this many email addresses. The number of photos doesn't matter. */
function getEmailPrice(addresses) {
  return isFreeMode() ? 0 : state.config?.emailPricing?.[addresses] || 0;
}

function wantsPrints() {
  return state.deliveryMethod === 'print' || state.deliveryMethod === 'both';
}

function wantsEmail() {
  return state.deliveryMethod === 'email' || state.deliveryMethod === 'both';
}

/** The addresses that were filled in, without empty fields and spaces */
function getEmails() {
  return state.emailAddresses.map(email => email.value.trim()).filter(Boolean);
}

/** The parts of the current price */
function getPrices() {
  // The email screen shows the price for one address before anything is typed
  const addresses = Math.max(getEmails().length, state.currentScreen === 'email' ? 1 : 0);
  const prints = wantsPrints() ? getPrintPrice(state.printQuantity) * state.photoQuantity : 0;
  const emails = wantsEmail() ? getEmailPrice(addresses) : 0;
  return { prints, emails, addresses, total: prints + emails };
}

/**
 * Calculate current total price based on state
 * @returns {number} Total price
 */
function calculateCurrentPrice() {
  return getPrices().total;
}

/** Show the new price without drawing the whole screen again */
function updatePricePreview() {
  const pricePreview = document.getElementById('pricePreview');
  if (pricePreview) pricePreview.textContent = formatPrice(calculateCurrentPrice());

  const summary = document.getElementById('emailSummary');
  if (summary) summary.innerHTML = createEmailSummary();
}

/** Button with the current total, opens the breakdown */
function createPricePreviewBadge() {
  return `
    <button class="total total--button" id="pricePreviewBadge" aria-haspopup="dialog">
      <span class="total__label">Current total</span>
      <span class="total__price" id="pricePreview">${formatPrice(calculateCurrentPrice())}</span>
      <span class="total__more">See the breakdown</span>
    </button>
  `;
}

/** Plain box with the total, for the screens where the price is final */
function createTotal(label) {
  return `
    <div class="total">
      <span class="total__label">${label}</span>
      <span class="total__price">${formatPrice(calculateCurrentPrice())}</span>
    </div>
  `;
}

function showPriceBreakdown() {
  const prices = getPrices();

  openDialog('priceBreakdown', 'dialog--breakdown', `
    <h2 class="dialog__title" id="priceBreakdownTitle">Price breakdown</h2>
    ${wantsPrints() ? `
      <div class="breakdown">
        <h3 class="breakdown__name">${icon('printer')} Prints</h3>
        <p>${plural(state.printQuantity, 'print')} of a photo: ${formatPrice(getPrintPrice(state.printQuantity))}</p>
        <p>&times; ${plural(state.photoQuantity, 'photo')}</p>
        <p class="breakdown__price">${formatPrice(prices.prints)}</p>
      </div>
    ` : ''}
    ${wantsEmail() && prices.addresses > 0 ? `
      <div class="breakdown">
        <h3 class="breakdown__name">${icon('mail')} Email</h3>
        <p>First address: ${formatPrice(getEmailPrice(1))}</p>
        ${prices.addresses > 1 ? `<p>${prices.addresses - 1} more: ${formatPrice(prices.emails - getEmailPrice(1))}</p>` : ''}
        <p class="breakdown__price">${formatPrice(prices.emails)}</p>
      </div>
    ` : ''}
    <p class="breakdown__total"><span>Total</span> <span>${formatPrice(prices.total)}</span></p>
    <button class="btn btn--glass" id="closeBreakdownBtn">Close</button>
  `);

  onClick('#closeBreakdownBtn', () => closeDialog('priceBreakdown'));
}

// ============================================
// NAVIGATION
// ============================================
/**
 * The steps of this order. Which ones are in it depends on the settings and on the chosen delivery.
 * The buttons "Back" and "Continue" and the progress bar all use this list.
 */
function getSteps() {
  const features = state.config?.features || {};
  const canChoose = features.prints && features.email;

  return [
    { screen: 'photoQuantity', label: 'Photos' },
    { screen: 'background', label: 'Background' },
    { screen: 'partySize', label: 'Party size' },
    canChoose && { screen: 'delivery', label: 'Delivery' },
    features.prints && state.deliveryMethod !== 'email' && { screen: 'quantity', label: 'Prints' },
    features.email && state.deliveryMethod !== 'print' && { screen: 'email', label: 'Email' },
    { screen: 'name', label: 'Name' },
    features.webcam && { screen: 'photo', label: 'ID photo' },
    { screen: 'review', label: 'Review' },
    !isFreeMode() && { screen: 'payment', label: 'Payment' }
  ].filter(Boolean);
}

/** Position of the open screen in the list of steps */
function getStepIndex() {
  const screen = state.currentScreen === 'photoConfirm' ? 'photo' : state.currentScreen;
  return getSteps().findIndex(step => step.screen === screen);
}

/** Has the customer given everything this step asks for? */
function isAnswered(screen) {
  switch (screen) {
    case 'background': return findMissingBackground() === -1;
    case 'delivery': return !!state.deliveryMethod;
    case 'quantity': return state.printQuantity > 0;
    case 'email': return getEmails().length > 0 && !findEmailProblem();
    case 'review': return state.reviewedOnce;
    case 'payment': return !!state.paymentMethod;
    default: return state.visitedSteps.includes(screen);
  }
}

/** Open a screen */
function navigateTo(newScreen) {
  // At the first two screens the order is over or hasn't begun: forget everything
  if (newScreen === 'attract' || newScreen === 'welcome') resetOrder();
  if (newScreen !== 'photo') stopWebcam();
  if (newScreen === 'review') state.editing = false;

  if (!state.visitedSteps.includes(newScreen)) state.visitedSteps.push(newScreen);
  state.focusedInputId = null;
  state.currentScreen = newScreen;
  render();
}

/** Go to the next step */
function goNext() {
  const steps = getSteps();
  const rest = steps.slice(getStepIndex() + 1);

  // After "Edit" go straight back to the review, unless the change needs one more answer
  const next = state.editing ? rest.find(step => step.screen === 'review' || !isAnswered(step.screen)) : rest[0];

  if (!next) {
    navigateTo('processing');
    return;
  }
  if (next.screen === 'background') state.currentPhotoIndex = 0;
  navigateTo(next.screen);
}

/** Go one step back */
function goBack() {
  // Each photo has its own background: first go back through the photos
  if (state.currentScreen === 'background' && state.currentPhotoIndex > 0) {
    state.currentPhotoIndex--;
    render();
    return;
  }
  if (state.currentScreen === 'photoConfirm') {
    navigateTo('photo');
    return;
  }

  const steps = getSteps();
  const previous = steps[getStepIndex() - 1];
  if (state.editing && steps.every(step => step.screen === 'review' || step.screen === 'payment' || isAnswered(step.screen))) {
    navigateTo('review');
  } else if (previous) {
    if (previous.screen === 'background') state.currentPhotoIndex = state.useSameBackground ? 0 : state.photoQuantity - 1;
    navigateTo(previous.screen);
  } else {
    navigateTo('welcome');
  }
}

/** Open a step from the progress bar or with an "Edit" button */
function openStep(screen) {
  if (screen === 'background') state.currentPhotoIndex = 0;
  navigateTo(screen);
}

// ============================================
// TEMPLATE UTILITIES
// ============================================
/**
 * Clone a template and return the DOM fragment
 * @param {string} templateId - ID of the template element
 * @returns {DocumentFragment} Cloned template content
 */
function cloneTemplate(templateId) {
  const template = document.getElementById(templateId);
  if (!template) {
    console.error(`Template not found: ${templateId}`);
    return document.createDocumentFragment();
  }
  return template.content.cloneNode(true);
}

/**
 * Set text content for elements with data-bind attribute
 * @param {DocumentFragment|Element} fragment - DOM fragment or element
 * @param {Object} bindings - Object with key-value pairs to bind
 */
function bindData(fragment, bindings) {
  Object.entries(bindings).forEach(([key, value]) => {
    const element = fragment.querySelector(`[data-bind="${key}"]`);
    if (element) {
      element.textContent = value;
    }
  });
}

/**
 * Insert dynamic content into placeholder
 * @param {DocumentFragment|Element} fragment - DOM fragment or element
 * @param {string} placeholderName - Name of the data-dynamic attribute
 * @param {string} content - HTML string to insert
 */
function insertDynamic(fragment, placeholderName, content) {
  const placeholder = fragment.querySelector(`[data-dynamic="${placeholderName}"]`);
  if (placeholder) {
    placeholder.innerHTML = content;
  }
}

/** The render system works with HTML strings, so turn a filled template into one */
function fragmentToHtml(fragment) {
  const div = document.createElement('div');
  div.appendChild(fragment);
  return div.innerHTML;
}

// ============================================
// CUSTOMER NUMBER GENERATOR
// ============================================
/**
 * Generate a customer ID using the date + random characters
 * Format: GS-YYYYMMDD-XXXX
 * Example: GS-20251022-A3K9
 */
function generateCustomerNumber() {
  // Get current date in YYYYMMDD format
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  // Without characters that look alike (0, O, I, 1)
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let random = '';
  for (let i = 0; i < 4; i++) {
    random += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return `GS-${year}${month}${day}-${random}`;
}

/** Give the finished order to the kiosk server. In the demo it goes nowhere. */
async function submitOrderToAPI() {
  const background = getBackground(0);
  const orderData = {
    customerNumber: state.customerNumber,
    customerName: state.customerName,
    partySize: state.partySize,
    photoQuantity: state.photoQuantity,
    useSameBackground: state.useSameBackground,
    customerPhoto: state.customerPhoto,
    selectedBackgrounds: state.selectedBackgrounds,
    backgroundId: background?.id || 'none',
    backgroundName: background?.name || 'None',
    aiPrompts: state.selectedBackgrounds.map(bg => bg?.prompt || ''),
    aiGeneratedImages: state.aiGeneratedImages,
    deliveryMethod: state.deliveryMethod,
    printQuantity: wantsPrints() ? state.printQuantity : 0,
    emailAddresses: wantsEmail() ? getEmails() : [],
    paymentMethod: state.paymentMethod || 'free',
    totalPrice: calculateCurrentPrice(),
    marketingOptIn: state.marketingOptIn,
    eventName: state.config?.eventName || null,
    eventDate: new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time
  };

  const response = await mockFetch('./api/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderData)
  });

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'The order could not be saved');
  }
}

/** Earlier versions kept data in the browser. Remove what they left behind. */
function forgetOldData() {
  try {
    localStorage.removeItem('kioskState');
    localStorage.removeItem('generatedCustomerIds');
  } catch (error) {
    // Storage is switched off in this browser, so there is nothing to remove
  }
}

// ============================================
// ON-SCREEN KEYBOARD
// ============================================
// Only on screens with room for it. A phone brings its own keyboard, and there this one isn't drawn at all.
const kioskKeyboard = window.matchMedia('(min-width: 700px) and (min-height: 620px)');

// Track caps lock and shift state globally for keyboard
let capsLockEnabled = false;
let shiftEnabled = false;

const KEY_LABELS = {
  'SPACE': 'Space',
  'DELETE': 'Delete',
  'CAPS': 'Caps',
  'SHIFT': 'Shift'
};

function createKeyboard(includeEmailShortcuts = false) {
  if (!kioskKeyboard.matches) return '';

  const keys = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    includeEmailShortcuts
      ? ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '@', '.', '-', '_']
      : ['Z', 'X', 'C', 'V', 'B', 'N', 'M', '-', "'", '.'],
    includeEmailShortcuts ? ['@gmail.com', '@yahoo.com', '@hotmail.com', '@outlook.com'] : [],
    ['SHIFT', 'CAPS', 'SPACE', 'DELETE']
  ];

  // The keys are no tab stops: whoever tabs through the page has a real keyboard
  return `
    <div class="keyboard" role="group" aria-label="On-screen keyboard">
      ${keys.filter(row => row.length > 0).map(row => `
        <div class="keyboard__row">
          ${row.map(key => {
            const classes = ['keyboard__key'];
            if (key === 'SPACE') classes.push('keyboard__key--space');
            if (key === 'DELETE') classes.push('keyboard__key--delete', 'keyboard__key--wide');
            if (key === 'CAPS' || key === 'SHIFT') classes.push('keyboard__key--mode', 'keyboard__key--wide');
            if (key.startsWith('@')) classes.push('keyboard__key--shortcut');

            return `<button type="button" class="${classes.join(' ')}" data-key="${escapeHtml(key)}" tabindex="-1">${escapeHtml(KEY_LABELS[key] || key)}</button>`;
          }).join('')}
        </div>
      `).join('')}
    </div>
  `;
}

/** Type a key of the on-screen keyboard where the cursor is */
function typeKey(key) {
  const input = document.getElementById(state.focusedInputId);
  if (!input) return;

  if (key === 'SHIFT') {
    // Shift counts for the next letter only
    shiftEnabled = !shiftEnabled;
  } else if (key === 'CAPS') {
    capsLockEnabled = !capsLockEnabled;
    shiftEnabled = false;
  } else {
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const isLetter = /^[A-Z]$/.test(key);
    let text = key;
    if (key === 'DELETE') text = '';
    if (key === 'SPACE') text = ' ';
    if (isLetter && !shiftEnabled && !capsLockEnabled) text = key.toLowerCase();

    if (input.value.length - (end - start) + text.length <= input.maxLength) {
      input.setRangeText(text, key === 'DELETE' && start === end ? Math.max(0, start - 1) : start, end, 'end');
    }
    if (isLetter) shiftEnabled = false;
    input.dispatchEvent(new Event('input'));
  }

  document.querySelector('[data-key="SHIFT"]').setAttribute('aria-pressed', shiftEnabled);
  document.querySelector('[data-key="CAPS"]').setAttribute('aria-pressed', capsLockEnabled);
}

function attachKeyboardListeners() {
  const keyboard = document.querySelector('.keyboard');
  if (!keyboard) return;

  // Keep the cursor in the input field while keys are pressed
  keyboard.addEventListener('mousedown', event => event.preventDefault());
  keyboard.addEventListener('click', event => {
    const button = event.target.closest('.keyboard__key');
    if (button) typeKey(button.dataset.key);
  });
}

/** Attributes for a text field: with the on-screen keyboard, a tablet keeps its own one closed */
function inputAttributes(mode) {
  return `inputmode="${kioskKeyboard.matches ? 'none' : mode}" autocomplete="off" spellcheck="false"`;
}

/** Put the cursor at the end of a field */
function focusInput(input) {
  if (!input) return;
  input.focus({ preventScroll: true });
  input.setSelectionRange(input.value.length, input.value.length);
  input.scrollIntoView({ block: 'nearest' });
}

// ============================================
// HEADER AND PROGRESS BAR
// ============================================
/** The bar on top. Phones show the number of the step there instead of the title. */
function createHeader(title, subtitle = '') {
  return `
    <header class="topbar">
      <button class="btn btn--ghost topbar__button" id="backBtn">${icon('back')} Back</button>
      <p class="topbar__title">
        <span class="topbar__name">${title}</span>
        ${subtitle ? `<span class="topbar__subtitle">${subtitle}</span>` : ''}
        <span class="topbar__count">Step ${getStepIndex() + 1} of ${getSteps().length}</span>
      </p>
      <button class="btn btn--danger topbar__button" id="startOverBtn">Start over</button>
    </header>
  `;
}

/** The bar at the bottom. Phones show only the dots. */
function createProgressBar() {
  const steps = getSteps();
  const current = getStepIndex();
  const dot = i => `<span class="progress__dot ${i < current ? 'progress__dot--complete' : i === current ? 'progress__dot--current' : ''}"></span>`;

  return `
    <nav class="progress" aria-label="Steps of your order">
      <ol class="progress__list">
        ${steps.map((step, i) => {
          // A step can be opened once it was visited, as long as nothing before it is missing
          const canOpen = i !== current && state.visitedSteps.includes(step.screen)
            && steps.slice(0, i).every(earlier => isAnswered(earlier.screen));
          return `
            <li class="progress__item">
              <button class="progress__step" id="step-${step.screen}" data-screen="${step.screen}"
                      ${i === current ? 'aria-current="step"' : ''} ${canOpen ? '' : 'disabled'}>
                ${dot(i)}
                ${step.label}
              </button>
            </li>
          `;
        }).join('')}
      </ol>
      <div class="progress__dots" aria-hidden="true">${steps.map((step, i) => dot(i)).join('')}</div>
    </nav>
  `;
}

/** The big button that leads to the next step */
function createNextButton(label = 'Continue', disabled = false, color = 'primary') {
  return `
    <button class="btn btn--gradient-${color} btn--next" id="nextBtn" ${disabled ? 'disabled' : ''}>
      ${label} ${disabled ? '' : icon('next')}
    </button>
  `;
}

/** Header, content and progress bar of one step */
function createStep(title, content, subtitle) {
  return `
    <div class="screen">
      ${createHeader(title, subtitle)}
      ${content}
      ${createProgressBar()}
    </div>
  `;
}

// ============================================
// SCREEN 1: ATTRACT LOOP - USES TEMPLATE
// ============================================
function createAttractScreen() {
  const config = state.config;
  const fragment = cloneTemplate('attract-screen-template');

  bindData(fragment, {
    theme: config?.theme || 'Green Screen Photos',
    eventName: config?.eventName || 'Professional Photo Experience'
  });

  insertDynamic(fragment, 'pricing', isFreeMode()
    ? '<p class="attract__free">Free today</p>'
    : `
      <h2 class="attract__prices-title">Prices</h2>
      <dl class="attract__prices">
        <div>
          <dt>Prints start at</dt>
          <dd>${formatPrice(getPrintPrice(1))}</dd>
        </div>
        <div>
          <dt>Email delivery</dt>
          <dd>${formatPrice(getEmailPrice(1))}</dd>
        </div>
      </dl>
    `);

  if (state.isDemo) {
    insertDynamic(fragment, 'demo-note', '<p class="attract__note">This is a demo of a photo booth kiosk. Nothing is charged or sent.</p>');
    insertDynamic(fragment, 'projects-link', createProjectsLink());
  }

  return fragmentToHtml(fragment);
}

/** Only in the demo. On a real kiosk no link may lead away from the order. */
function createProjectsLink() {
  return '<a class="projects-link" href="https://lennypaz.com/work/#kiosk">More of my projects, on LennyPaz.com</a>';
}

// ============================================
// SCREEN 2: WELCOME - USES TEMPLATE
// ============================================
function createWelcomeScreen() {
  const config = state.config;
  const fragment = cloneTemplate('welcome-screen-template');

  bindData(fragment, {
    theme: config?.theme || 'Green Screen Photos',
    eventName: config?.eventName || 'Professional Photo Experience',
    ...(state.isDemo && { payText: 'Check your order. In this demo the payment is pretend' })
  });

  return fragmentToHtml(fragment);
}

// ============================================
// SCREEN 3: PHOTO QUANTITY SELECTION
// ============================================
function createPhotoQuantityScreen() {
  // Only one photo if the operator switched off more
  const numbers = state.config?.features?.multiPrint ? [1, 2, 3, 4, 5, 6, 7, 8] : [1];

  return createStep('Number of photos', `
    <main class="step">
      <div class="step__body">
        <h1 class="step__question" tabindex="-1">How many photos would you like?</h1>
        <div class="choices choices--photos">
          ${numbers.map(num => `
            <button class="choice choice--number photo-quantity-btn" id="photos-${num}" data-quantity="${num}"
                    aria-pressed="${state.photoQuantity === num}">${num}</button>
          `).join('')}
        </div>
      </div>
      <div class="actions">${createNextButton()}</div>
    </main>
  `);
}

// ============================================
// SCREEN 4: BACKGROUND SELECTION
// ============================================
let backgroundList = null;           // {themes, backgrounds}, loaded once per order

async function loadBackgrounds() {
  if (backgroundList) return backgroundList;

  let themes = [];
  let backgrounds = [];

  try {
    // Fetch themes
    const themesResponse = await mockFetch('./api/themes/enabled');
    if (themesResponse.ok) themes = (await themesResponse.json()).themes || [];

    // Fetch all backgrounds
    const backgroundsResponse = await mockFetch('./api/backgrounds');
    if (backgroundsResponse.ok) backgrounds = (await backgroundsResponse.json()).backgrounds || [];

    // If the database has none, let the server look into the folder
    if (backgrounds.length === 0) {
      const filesResponse = await mockFetch('./api/backgrounds/scan-directory');
      if (filesResponse.ok) backgrounds = (await filesResponse.json()).backgrounds || [];
    }
  } catch (error) {
    console.error('Error loading backgrounds:', error);
  }

  if (themes.length === 0) {
    themes = [{ id: 1, name: 'Nature', tab_name: 'Nature' }];
  }

  backgroundList = { themes, backgrounds };
  return backgroundList;
}

/** Which photo the background screen is about. One background for all counts as photo 1. */
function getPhotoIndex() {
  return state.useSameBackground ? 0 : state.currentPhotoIndex;
}

/** Chosen background of a photo */
function getBackground(photoIndex) {
  return state.selectedBackgrounds[state.useSameBackground ? 0 : photoIndex] || null;
}

/** First photo without a background, or -1 */
function findMissingBackground() {
  for (let i = 0; i < state.photoQuantity; i++) {
    if (!getBackground(i)) return i;
  }
  return -1;
}

/** All chosen backgrounds in one line, for example "Blood Moon ×2, Black Cat" */
function summarizeBackgrounds() {
  const nameOf = bg => bg.id === 'ai-custom' ? `${bg.prompt} (made by AI)` : bg.name;
  if (state.useSameBackground || state.photoQuantity === 1) return getBackground(0) ? nameOf(getBackground(0)) : 'None';

  const counts = {};
  state.selectedBackgrounds.forEach(bg => {
    if (bg) counts[nameOf(bg)] = (counts[nameOf(bg)] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, count]) => count > 1 ? `${name} ×${count}` : name)
    .join(', ') || 'None';
}

/** The uploads of an operator have no small version, so fall back to the photo itself */
function useFullPhoto(event) {
  const img = event.target;
  if (img.dataset.full && !img.src.endsWith(img.dataset.full)) img.src = `./public/backgrounds/${img.dataset.full}`;
}

async function createBackgroundScreen() {
  const { themes, backgrounds } = await loadBackgrounds();

  const theme = themes.find(t => t.tab_name === state.backgroundCategory) || themes[0];
  const photoIndex = getPhotoIndex();
  const chosen = getBackground(photoIndex);
  const isPerPhoto = state.photoQuantity > 1 && !state.useSameBackground;
  const features = state.config?.features || {};
  const custom = state.aiCustomSelected;
  // While AI makes a picture, and once it's there, a phone shows only that
  const isPainting = custom && isAIMode() && (state.isGenerating || !!state.aiGeneratedImages[photoIndex]);

  let question = 'Choose a background';
  if (isPerPhoto) question = `Background for photo ${photoIndex + 1} of ${state.photoQuantity}`;
  if (state.useSameBackground) question = 'Background for all photos';

  return createStep(isPerPhoto ? `Photo ${photoIndex + 1} of ${state.photoQuantity}` : 'Choose background', `
    <main class="step step--background ${isPainting ? 'step--painting' : ''}">
      <h1 class="step__question" tabindex="-1">${question}</h1>

      <!-- Tabs from the settings, plus the custom one if it's switched on -->
      <div class="tabs" role="group" aria-label="Kinds of backgrounds">
        ${themes.map(t => `
          <button class="tab category-tab" id="tab-${t.id}" data-category="${escapeHtml(t.tab_name)}"
                  aria-pressed="${!custom && t === theme}">${escapeHtml(t.tab_name)}</button>
        `).join('')}
        ${features.customBackground || features.aiCustom ? `
          <button class="tab tab--own category-tab" id="tab-custom" data-category="ai-custom" aria-pressed="${custom}">${features.aiCustom ? 'Your own idea, made by AI' : 'Custom'}</button>
        ` : ''}
      </div>

      ${custom ? createCustomPanel(photoIndex) : `
        <div class="backgrounds" id="backgroundGrid" data-keep-scroll>
          ${backgrounds.filter(bg => bg.theme_id === theme.id).map(bg => {
            const name = bg.display_name || bg.filename;
            return `
              <button class="background-btn" id="background-${bg.id}" data-id="${bg.id}" data-name="${escapeHtml(name)}"
                      aria-pressed="${String(chosen?.id) === String(bg.id)}">
                <img class="background-btn__photo" src="./public/backgrounds/small/${encodeURIComponent(bg.filename)}"
                     data-full="${encodeURIComponent(bg.filename)}" alt="">
                <span class="background-btn__check">${icon('check')}</span>
                <span class="background-btn__name">${escapeHtml(name)}</span>
              </button>
            `;
          }).join('') || `
            <div class="backgrounds__empty">
              <p><strong>No backgrounds in this group yet</strong></p>
              <p>The operator can add some in the settings.</p>
            </div>
          `}
        </div>
      `}

      <div class="background-preview" id="backgroundPreview">
        ${custom ? createCustomPreview(photoIndex) : createPhotoPreview(chosen, backgrounds)}
      </div>

      ${state.photoQuantity > 1 ? createSameBackgroundBox() : ''}

      <div class="actions">${createBackgroundButtons(chosen, isPerPhoto)}</div>
    </main>
  `, isPerPhoto ? 'Choose background for this photo' : '');
}

/** The chosen photo, big. Phones don't show it, and with "lazy" they don't load it either. */
function createPhotoPreview(chosen, backgrounds) {
  const photo = chosen && backgrounds.find(bg => String(bg.id) === String(chosen.id));
  return photo
    ? `<img class="background-preview__photo" src="./public/backgrounds/${encodeURIComponent(photo.filename)}" alt="${escapeHtml(chosen.name)}" loading="lazy">`
    : '<p class="background-preview__empty">Your background shows up here</p>';
}

/** With more than one photo: the same background for all, or how many are done */
function createSameBackgroundBox() {
  const done = state.selectedBackgrounds.filter(Boolean).length;

  return `
    <div class="same-background">
      <label class="check">
        <input type="checkbox" class="check__box" id="sameBackgroundCheckbox" ${state.useSameBackground ? 'checked' : ''} ${state.isGenerating ? 'disabled' : ''}>
        <span>Same background for all ${state.photoQuantity} photos</span>
      </label>
      ${state.useSameBackground ? '' : `
        <div class="same-background__progress">
          <div class="same-background__bars" aria-hidden="true">
            ${Array.from({ length: state.photoQuantity }, (_, i) => `
              <span class="same-background__bar ${getBackground(i) ? 'same-background__bar--done' : ''} ${i === state.currentPhotoIndex ? 'same-background__bar--current' : ''}"></span>
            `).join('')}
          </div>
          <p>${done} of ${state.photoQuantity} chosen</p>
        </div>
        <button class="btn btn--undo" id="clearBackgroundBtn" ${state.currentPhotoIndex === 0 || state.isGenerating ? 'disabled' : ''}>${icon('undo')} Undo</button>
      `}
    </div>
  `;
}

/** The button below: next photo, continue, or make an image */
function createBackgroundButtons(chosen, isPerPhoto) {
  const isLast = !isPerPhoto || state.currentPhotoIndex === state.photoQuantity - 1;
  const nextLabel = isLast ? 'Continue' : 'Next photo';

  if (state.aiCustomSelected) {
    const hasPrompt = !!state.aiPrompts[getPhotoIndex()]?.trim();
    if (state.isGenerating) return createNextButton('Making the picture', true, 'success');
    if (isAIMode() && state.aiGeneratedImages[getPhotoIndex()]) {
      return `
        <button class="btn btn--outline btn--next" id="anotherIdeaBtn">Another idea</button>
        <button class="btn btn--gradient-success btn--next" id="useThisMainBtn">${icon('check')} Use this</button>
      `;
    }
    if (isAIMode()) return createNextButton(hasPrompt ? 'Make the picture' : 'Pick an idea', !hasPrompt, 'success');
    return createNextButton(hasPrompt ? nextLabel : 'Describe a background', !hasPrompt, 'success');
  }

  return createNextButton(chosen ? nextLabel : 'Choose a background', !chosen, 'success');
}

// ============================================
// SCREEN 4B: CUSTOM BACKGROUND (off by default)
// ============================================
/** Is the custom background made by AI, or by the photographer? */
function isAIMode() {
  const features = state.config?.features || {};
  return !!features.aiCustom && (!features.customBackground || state.customMode === 'ai');
}

function createCustomPanel(photoIndex) {
  const features = state.config?.features || {};
  const prompt = state.aiPrompts[photoIndex] || '';
  const off = state.isGenerating ? 'disabled' : '';

  return `
    <div class="custom ${isAIMode() ? 'custom--ai' : ''}" id="customPanel" data-keep-scroll>
      ${features.customBackground && features.aiCustom ? `
        <div class="custom__modes" role="group" aria-label="Who makes the background">
          <button class="choice" id="customModeManual" aria-pressed="${!isAIMode()}" ${off}>Made by the photographer</button>
          <button class="choice" id="customModeAI" aria-pressed="${isAIMode()}" ${off}>Made by AI</button>
        </div>
      ` : ''}
      ${isAIMode() ? `
        <p class="custom__problem" id="aiProblem" role="alert" tabindex="-1" ${state.aiError ? '' : 'hidden'}>${escapeHtml(state.aiError)}</p>
        <h2 class="custom__label" id="ideasLabel">What should be behind you?</h2>
        <div class="ideas" role="group" aria-labelledby="ideasLabel">
          ${AI_IDEAS.map((idea, i) => `
            <button class="idea" id="idea-${i}" aria-pressed="${prompt.trim() === idea}" ${off}>${escapeHtml(idea)}</button>
          `).join('')}
        </div>
      ` : ''}
      <div class="custom__row">
        <label class="custom__label" for="aiPromptInput">${isAIMode() ? 'Or type your own idea' : 'Describe the background for the photographer'}</label>
        <button class="btn btn--outline custom__clear" id="clearPromptBtn" ${off}>Clear</button>
      </div>
      <textarea class="input custom__text" id="aiPromptInput" maxlength="300" ${inputAttributes('text')} ${off}
                placeholder="${isAIMode() ? 'A lighthouse in a storm' : 'For example: beach at sunset, mountains, city at night'}">${escapeHtml(prompt)}</textarea>
      ${isAIMode() && state.isDemo ? `
        <p class="demo-note"><strong>This demo isn't connected to an AI.</strong> The pictures for these six ideas were made with AI ahead of time.</p>
      ` : ''}
      ${createKeyboard()}
    </div>
  `;
}

function createCustomPreview(photoIndex) {
  const prompt = state.aiPrompts[photoIndex]?.trim();
  const picture = isAIMode() && state.aiGeneratedImages[photoIndex];

  if (isAIMode() && state.isGenerating) return createPainting(prompt);
  if (picture) {
    return `
      <figure class="ai-picture">
        <img class="background-preview__photo" src="${escapeHtml(picture.base64)}" alt="Picture made by AI: ${escapeHtml(picture.shows || prompt)}">
        <img class="ai-picture__people" src="${EXAMPLE_GROUP}" alt="Three cartoon friends stand in front of it, where you would be">
        <figcaption class="ai-picture__label">${picture.shows && picture.shows !== prompt ? `The closest picture in this demo: ${escapeHtml(picture.shows)}` : 'Made by AI'}</figcaption>
      </figure>
    `;
  }

  return `
    <div class="background-preview__custom" role="status">
      <p class="background-preview__title">${isAIMode() ? 'Your picture shows up here' : 'Custom background'}</p>
      ${prompt ? `<p class="background-preview__prompt">${escapeHtml(prompt)}</p>` : ''}
      <p>${isAIMode() ? 'Give the AI an idea, and it makes a background for you.' : 'Our photographer makes this background for your photos.'}</p>
    </div>
  `;
}

const SQUARES = 96;

/** What's to see while AI makes a picture: a canvas of flickering squares */
function createPainting(prompt) {
  return `
    <div class="painting" id="painting">
      <div class="painting__squares" aria-hidden="true">${'<i></i>'.repeat(SQUARES)}</div>
      <div class="painting__text" role="status">
        <p class="painting__title">Making your picture</p>
        <p>${escapeHtml(prompt)}</p>
        <p class="painting__wait">${state.isDemo ? 'This demo uses a picture AI made earlier.' : 'This can take up to a minute.'}</p>
      </div>
    </div>
  `;
}

/** The finished picture comes out of the squares: they take its colors, and then they make way for it. */
async function revealPicture(source) {
  const painting = document.getElementById('painting');
  if (!painting || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const picture = new Image();
  picture.src = source;
  try {
    await picture.decode();
  } catch (error) {
    return; // The preview shows it, or its description
  }

  const grid = painting.querySelector('.painting__squares');
  const squares = [...grid.children];
  const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length; // 8 or 16, see style.css
  const rows = SQUARES / columns;
  try {
    // First to a small copy, then to one dot for each square. In one step, some browsers skip most of the picture.
    const small = Object.assign(document.createElement('canvas'), { width: columns * 8, height: rows * 8 });
    const dots = Object.assign(document.createElement('canvas'), { width: columns, height: rows });
    const box = painting.getBoundingClientRect();
    const scale = Math.max(box.width / picture.naturalWidth, box.height / picture.naturalHeight);
    const [width, height] = [box.width / scale, box.height / scale];
    small.getContext('2d').drawImage(picture, (picture.naturalWidth - width) / 2, (picture.naturalHeight - height) * 0.6, width, height, 0, 0, small.width, small.height);
    const context = dots.getContext('2d');
    context.drawImage(small, 0, 0, columns, rows);
    const colors = context.getImageData(0, 0, columns, rows).data;
    squares.forEach((square, i) => { square.style.backgroundColor = `rgb(${colors[i * 4]}, ${colors[i * 4 + 1]}, ${colors[i * 4 + 2]})`; });
  } catch (error) {
    // A page opened from the disk may not read the colors of a picture. Then the squares just make way for it.
  }
  painting.classList.add('painting--done');
  await wait(1000);

  picture.className = 'background-preview__photo';
  picture.alt = '';
  painting.prepend(picture);
  squares.forEach((square, i) => { square.style.transitionDelay = `${((i * 53) % 97) * 9}ms`; });
  painting.classList.add('painting--open');
  await wait(1300);
}

/** Ask the server for a background made from an idea */
async function generateAIBackground() {
  if (state.isGenerating) return;
  const photoIndex = getPhotoIndex();
  const pictures = state.aiGeneratedImages;
  const stillHere = () => state.aiGeneratedImages === pictures; // "Start over" empties the list
  state.isGenerating = true;
  state.aiError = '';
  new Image().src = EXAMPLE_GROUP; // Ready when the picture is
  await render();

  let picture = null, problem = '';
  try {
    const response = await mockFetch('./api/generate-ai-background', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: state.aiPrompts[photoIndex] })
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.error || 'No picture came back');

    picture = {
      base64: data.imageBase64,
      path: data.imagePath,
      tempFilename: data.tempFilename,
      shows: data.shows
    };
    if (stillHere()) await revealPicture(picture.base64);
  } catch (error) {
    problem = error.message;
  }
  if (!stillHere()) return;

  if (picture) pictures[photoIndex] = picture;
  state.aiError = problem;
  state.isGenerating = false;
  if (state.currentScreen !== 'background') return;
  await render();
  document.getElementById(picture ? 'useThisMainBtn' : 'aiProblem')?.focus();
}

// ============================================
// SCREEN 5: PARTY SIZE
// ============================================
function createPartySizeScreen() {
  return createStep('Party size', `
    <main class="step">
      <div class="step__body">
        <h1 class="step__question" tabindex="-1">How many people?</h1>
        <div class="choices choices--party">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => `
            <button class="choice choice--number party-size-btn" id="party-${num}" data-size="${num}"
                    aria-pressed="${state.partySize === num}">${num}</button>
          `).join('')}
          <button class="choice choice--more party-size-btn" id="party-11" data-size="11"
                  aria-pressed="${state.partySize > 10}">More than 10</button>
        </div>
      </div>
      <div class="actions">${createNextButton()}</div>
    </main>
  `);
}

// ============================================
// SCREEN 6: DELIVERY METHOD
// ============================================
function createDeliveryScreen() {
  // From the cheapest to the most expensive choice on the next screens
  const range = (min, max) => isFreeMode() ? 'Free' : `${formatPrice(min)} to ${formatPrice(max)}`;
  const printMin = getPrintPrice(1) * state.photoQuantity;
  const printMax = getPrintPrice(MAX_PRINTS) * state.photoQuantity;
  const emailMin = getEmailPrice(1);
  const emailMax = getEmailPrice(MAX_EMAILS);

  const methods = [
    { id: 'print', label: 'Printed', text: '4x6 glossy prints to take home tonight', price: range(printMin, printMax), icons: ['printed'] },
    { id: 'email', label: 'Email', text: 'Digital photos in your inbox, easy to share', price: range(emailMin, emailMax), icons: ['email'] },
    { id: 'both', label: 'Both', text: 'Prints to take home and digital photos to share', price: range(printMin + emailMin, printMax + emailMax), icons: ['printed', 'email'] }
  ];

  return createStep('Delivery method', `
    <main class="step step--wide">
      <div class="step__body">
        <h1 class="step__question" tabindex="-1">How would you like your photos?</h1>
        <div class="choices choices--delivery">
          ${methods.map(method => `
            <button class="choice option delivery-btn" id="delivery-${method.id}" data-method="${method.id}"
                    aria-pressed="${state.deliveryMethod === method.id}">
              <span class="option__icons">
                ${method.icons.map(name => `<img class="option__icon" src="./public/icons/${name}.png" alt="">`).join('')}
              </span>
              <span class="option__label">${method.label}</span>
              <span class="option__text">${method.text}</span>
              <span class="option__price">${method.price}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="actions">${createNextButton(state.deliveryMethod ? 'Continue' : 'Choose one', !state.deliveryMethod)}</div>
    </main>
  `);
}

// ============================================
// SCREEN 7: PRINT QUANTITY
// ============================================
/** Price of one print, "about" if it doesn't come out even */
function formatPriceEach(prints) {
  const cents = getPrintPrice(prints) * 100 / prints;
  return `${Number.isInteger(cents) ? '' : 'about '}${formatPrice(cents / 100)} each`;
}

function createQuantityScreen() {
  const photos = state.photoQuantity;

  return createStep('Print quantity', `
    <main class="step">
      <div class="step__body">
        <h1 class="step__question" tabindex="-1">${photos > 1 ? 'How many prints of each photo?' : 'How many prints?'}</h1>
        ${photos > 1 && !isFreeMode() ? `
          <p class="photo-note">These prices are for all <strong>${photos} photos</strong>.</p>
        ` : ''}
        <div class="choices choices--prints">
          ${Array.from({ length: MAX_PRINTS }, (_, i) => i + 1).map(num => {
            const savings = (getPrintPrice(1) * num - getPrintPrice(num)) * photos;
            return `
              <button class="choice print-option quantity-btn" id="prints-${num}" data-quantity="${num}"
                      aria-pressed="${state.printQuantity === num}">
                <span class="print-option__number">${num}</span>
                <span class="print-option__price">${isFreeMode() ? 'Free' : formatPrice(getPrintPrice(num) * photos)}</span>
                ${isFreeMode() ? '' : `<span class="print-option__each">${formatPriceEach(num)}</span>`}
                ${num >= 5 && savings > 0 ? `<span class="print-option__badge">Save ${formatPrice(savings)}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </div>
      <div class="actions">
        ${createPricePreviewBadge()}
        ${createNextButton(state.printQuantity ? 'Continue' : 'Choose a number', !state.printQuantity)}
      </div>
    </main>
  `);
}

// ============================================
// SCREEN 8: EMAIL ENTRY
// ============================================
let emailIdCounter = 0;

function addEmailField(value = '') {
  const id = `email-${++emailIdCounter}`;
  state.emailAddresses.push({ id, value });
  return id;
}

/** The first thing that's wrong with the addresses, or null */
function findEmailProblem() {
  const seen = new Set();
  for (const { id, value } of state.emailAddresses) {
    const address = value.trim().toLowerCase();
    if (!address) continue;
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;.]{2,}$/.test(address)) {
      return { id, message: 'This address looks incomplete. It should look like name@example.com' };
    }
    if (seen.has(address)) return { id, message: 'This address is already in the list' };
    seen.add(address);
  }
  if (seen.size === 0) return { id: state.emailAddresses[0]?.id, message: 'Please enter an email address' };
  return null;
}

/** Show what's wrong below the field, and put the cursor there */
function showEmailProblem({ id, message }) {
  hideEmailProblem();
  const input = document.getElementById(id);
  const text = document.createElement('p');
  text.className = 'email-row__problem';
  text.id = 'emailProblem';
  text.setAttribute('role', 'alert');
  text.textContent = message;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', 'emailProblem');
  input.closest('.email-row').appendChild(text);
  focusInput(input);
  text.scrollIntoView({ block: 'nearest' });
}

function hideEmailProblem() {
  document.getElementById('emailProblem')?.remove();
  document.querySelectorAll('.email-input').forEach(input => {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  });
}

/** What the order costs so far, next to the address fields */
function createEmailSummary() {
  const prices = getPrices();
  return `
    <h2 class="summary__title">Order summary</h2>
    ${prices.prints > 0 ? `
      <p class="summary__line">
        <span>${plural(state.printQuantity, 'print')}${state.photoQuantity > 1 ? ` × ${state.photoQuantity} photos` : ''}</span>
        <strong>${formatPrice(prices.prints)}</strong>
      </p>
    ` : ''}
    <p class="summary__line"><span>First email address</span> <strong>${formatPrice(getEmailPrice(1))}</strong></p>
    ${prices.addresses > 1 ? `
      <p class="summary__line"><span>${prices.addresses - 1} more</span> <strong>${formatPrice(prices.emails - getEmailPrice(1))}</strong></p>
    ` : ''}
    <p class="summary__total"><span>Total</span> <strong>${formatPrice(prices.total)}</strong></p>
  `;
}

function createEmailScreen() {
  // Ensure we have at least one email field
  if (state.emailAddresses.length === 0) addEmailField();

  const count = state.emailAddresses.length;
  const extra = getEmailPrice(count + 1) - getEmailPrice(count);

  return createStep('Email addresses', `
    <main class="step step--email">
      <div class="email-form">
        <div class="email-form__heading">
          <h1 class="step__question" tabindex="-1">Where should the photos go?</h1>
          ${state.isDemo ? `
            <p class="email-form__example">
              Nothing is sent. A made-up address works.
              <button class="btn btn--outline" id="exampleEmailBtn">Fill in an example</button>
            </p>
          ` : ''}
        </div>
        <div class="email-list" id="emailList" data-keep-scroll>
          ${state.emailAddresses.map((email, i) => `
            <div class="email-row">
              <label class="email-row__number" for="${email.id}"><span class="visually-hidden">Email address</span> ${i + 1}</label>
              <input type="text" class="input email-input" id="${email.id}" maxlength="120" autocapitalize="none" autocorrect="off"
                     ${inputAttributes('email')} placeholder="name@example.com" value="${escapeHtml(email.value)}">
              ${count > 1 ? `
                <button class="btn btn--danger email-row__remove remove-email-btn" data-email-id="${email.id}"
                        aria-label="Remove address ${i + 1}">${icon('close')}</button>
              ` : ''}
            </div>
          `).join('')}
        </div>
        ${count < MAX_EMAILS
          ? `<button class="btn btn--outline email-form__add" id="addEmailBtn">${icon('plus')} Add another email${isFreeMode() ? '' : ` (+${formatPrice(extra)})`}</button>`
          : `<p class="email-form__full">${MAX_EMAILS} addresses is the most</p>`}
        ${createKeyboard(true)}
      </div>

      <div class="email-side">
        <div class="summary" id="emailSummary">${createEmailSummary()}</div>
        <p class="email-count"><strong>${count}</strong> of ${MAX_EMAILS} addresses</p>
        <div class="actions">
          ${createPricePreviewBadge()}
          ${createNextButton('Continue', false, 'success')}
        </div>
      </div>
    </main>
  `);
}

// ============================================
// SCREEN 9: NAME ENTRY
// ============================================
function createNameScreen() {
  return createStep('Your name', `
    <main class="step step--name">
      <div class="step__body">
        <h1 class="step__question" tabindex="-1"><label for="nameInput">What's your name?</label></h1>
        <p class="step__hint">
          It goes on your receipt.
          ${state.isDemo ? 'A made-up name is fine, or leave it empty to go on as Guest.' : ''}
        </p>
        <input type="text" class="input name-input" id="nameInput" maxlength="60" autocapitalize="words" enterkeyhint="next"
               ${inputAttributes('text')} placeholder="Enter your name" value="${escapeHtml(state.customerName)}">
        ${createKeyboard()}
      </div>
      <div class="actions">
        ${createPricePreviewBadge()}
        ${createNextButton()}
      </div>
    </main>
  `);
}

// ============================================
// SCREEN 10: CUSTOMER ID PHOTO
// ============================================
/** The demo shows a drawing here. The camera stays off until the visitor asks for it. */
function usesCamera() {
  return !state.isDemo || state.useCamera;
}

function createPhotoScreen() {
  return createStep('Customer ID photo', `
    <main class="step step--photo">
      <div class="step__body">
        <h1 class="step__question" tabindex="-1">Smile for the ID photo</h1>
        <p class="step__hint">It helps the staff match you to your photos.</p>
        <div class="photo-stage">
          <div class="photo-frame">
            ${usesCamera() ? `
              <video class="photo-frame__picture" id="webcamVideo" autoplay playsinline muted></video>
              <div class="photo-frame__message" id="webcamMessage" role="status"><p>Starting the camera</p></div>
            ` : `
              <img class="photo-frame__picture" src="${EXAMPLE_PHOTO}" alt="Drawing of a smiling person">
            `}
          </div>
          ${state.isDemo ? `
            <div class="camera-choice">
              <button class="btn btn--outline" id="toggleCameraBtn">
                ${state.useCamera ? 'Go back to the drawing' : `${icon('camera')} Use my camera instead (optional)`}
              </button>
              <p>
                ${state.useCamera ? '' : 'This demo uses a drawing, so no camera is needed.'}
                A picture from your camera stays on this device and is gone when you close the page.
              </p>
            </div>
          ` : ''}
        </div>
      </div>
      <div class="actions">
        <button class="btn btn--gradient-success btn--next" id="captureBtn" ${usesCamera() ? 'disabled' : ''}>${icon('camera')} Take the photo</button>
      </div>
    </main>
  `);
}

// ============================================
// SCREEN 10B: PHOTO CONFIRMATION
// ============================================
function createPhotoConfirmScreen() {
  return createStep('Review photo', `
    <main class="step step--photo">
      <div class="step__body">
        <h1 class="step__question" tabindex="-1">How does this look?</h1>
        <p class="step__hint">It goes on the staff's copy of your receipt.</p>
        <div class="photo-stage">
          <div class="photo-frame">
            <img class="photo-frame__picture" src="${state.customerPhoto}" alt="Your ID photo">
          </div>
        </div>
      </div>
      <div class="actions">
        <button class="btn btn--outline btn--next" id="retakeBtn">${icon('undo')} Retake</button>
        <button class="btn btn--gradient-success btn--next" id="usePhotoBtn">${icon('check')} Use this photo</button>
      </div>
    </main>
  `);
}

// ============================================
// WEBCAM FUNCTIONS
// ============================================
let webcamStream = null;

async function startWebcam() {
  const video = document.getElementById('webcamVideo');
  if (!video) return;
  stopWebcam();

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
      audio: false
    });
  } catch (error) {
    if (video.isConnected) showCameraProblem(error);
    return;
  }

  // The permission can come after the customer has moved on. Then the camera goes off again at once.
  if (!video.isConnected) {
    stream.getTracks().forEach(track => track.stop());
    return;
  }

  webcamStream = stream;
  video.addEventListener('loadeddata', () => {
    document.getElementById('webcamMessage')?.remove();
    const captureBtn = document.getElementById('captureBtn');
    if (captureBtn) captureBtn.disabled = false;
  });
  video.srcObject = stream;
}

function showCameraProblem(error) {
  const text = error.name === 'NotAllowedError' ? 'The camera is blocked. You can allow it in the browser.' : 'No camera found.';

  document.getElementById('webcamMessage').innerHTML = `
    <p>${text}</p>
    <button class="btn btn--glass" id="retryCamera">Try again</button>
    ${state.isDemo ? '' : '<button class="btn btn--glass" id="skipCamera">Skip the photo</button>'}
  `;
  onClick('#retryCamera', () => render());
  onClick('#skipCamera', () => {
    state.customerPhoto = null;
    goNext();
  });
}

function stopWebcam() {
  webcamStream?.getTracks().forEach(track => track.stop());
  webcamStream = null;
}

/** The current camera picture as a data URL. It's never stored outside of this page's memory. */
function capturePhoto() {
  const video = document.getElementById('webcamVideo');
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.8);
}

// ============================================
// SCREEN 11: REVIEW & EDIT
// ============================================
function createReviewScreen() {
  const prices = getPrices();
  const deliveryNames = { print: 'Printed', email: 'Email', both: 'Printed and email' };
  const has = screen => getSteps().some(step => step.screen === screen);
  const priceText = price => isFreeMode() ? '' : `, ${formatPrice(price)}`;

  const rows = [
    { screen: 'photoQuantity', label: 'Photos', value: plural(state.photoQuantity, 'photo') },
    { screen: 'background', label: state.photoQuantity > 1 && !state.useSameBackground ? 'Backgrounds' : 'Background', value: summarizeBackgrounds() },
    { screen: 'partySize', label: 'Party size', value: formatPartySize() },
    { screen: 'delivery', label: 'Delivery', value: deliveryNames[state.deliveryMethod] },
    { screen: 'quantity', label: 'Prints', value: `${formatPrints()}${priceText(prices.prints)}` },
    { screen: 'email', label: 'Email', value: `${getEmails().join(', ')}${priceText(prices.emails)}` },
    { screen: 'name', label: 'Name', value: state.customerName }
  ].filter(row => has(row.screen));

  return createStep('Review order', `
    <main class="step step--review">
      <div class="review">
        <section class="review__list">
          <h1 class="step__question" tabindex="-1">Review your order</h1>
          <p class="step__hint">You can still change everything.</p>
          <ul>
            ${rows.map(row => `
              <li class="review__row">
                <div class="review__item">
                  <h2 class="review__label">${row.label}</h2>
                  <p class="review__value">${escapeHtml(row.value)}</p>
                </div>
                <button class="btn btn--outline review__edit edit-btn" id="edit-${row.screen}" data-screen="${row.screen}"
                        aria-label="Edit ${row.label.toLowerCase()}">Edit</button>
              </li>
            `).join('')}
          </ul>
        </section>

        ${state.customerPhoto ? `
          <section class="review__photo">
            <h2 class="review__label">Your ID photo</h2>
            <img src="${state.customerPhoto}" alt="Your ID photo">
            <button class="btn btn--outline edit-btn" id="edit-photo" data-screen="photo">Retake</button>
          </section>
        ` : ''}

        ${wantsEmail() ? `
          <label class="check review__marketing">
            <input type="checkbox" class="check__box" id="marketingOptIn" ${state.marketingOptIn ? 'checked' : ''}>
            <span>I'd like to get marketing emails about upcoming events and special offers</span>
          </label>
        ` : ''}
      </div>

      <div class="actions actions--review">
        ${createTotal('Order total')}
        <button class="btn btn--gradient-primary btn--next" id="confirmBtn">Looks good ${icon('next')}</button>
      </div>
    </main>
  `);
}

// ============================================
// SCREEN 12: PAYMENT METHOD
// ============================================
const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash', icon: 'cash_payment.svg', feature: 'cash' },
  { id: 'debit', label: 'Debit card', icon: 'card_payment.png', feature: 'debitCard' },
  { id: 'credit', label: 'Credit card', icon: 'card_payment.png', feature: 'creditCard' },
  { id: 'venmo', label: 'Venmo', icon: 'phone_payment.svg', feature: 'venmo' },
  { id: 'zelle', label: 'Zelle', icon: 'phone_payment.svg', feature: 'zelle' },
  { id: 'check', label: 'Check', icon: 'check_payment.svg', feature: 'check' }
];

function createPaymentScreen() {
  const methods = PAYMENT_METHODS.filter(method => state.config?.features?.[method.feature]);
  const nextLabel = state.isDemo ? 'Place pretend order' : 'Continue';

  return createStep('Payment method', `
    <main class="step step--wide">
      <div class="step__body">
        <h1 class="step__question" tabindex="-1">How will you pay?</h1>
        ${state.isDemo ? `
          <p class="demo-note"><strong>This payment is pretend.</strong> Pick any of these. No money moves and nobody asks for a card number.</p>
        ` : ''}
        <div class="choices choices--payment choices--${methods.length}">
          ${methods.map(method => `
            <button class="choice option option--payment payment-btn" id="pay-${method.id}" data-method="${method.id}"
                    aria-pressed="${state.paymentMethod === method.id}">
              <img class="option__icon" src="./public/icons/${method.icon}" alt="">
              <span class="option__label">${method.label}</span>
              <span class="option__check">${icon('check')}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="actions">
        ${createTotal(state.isDemo ? 'Pretend total' : 'Total')}
        ${createNextButton(state.paymentMethod ? nextLabel : 'Choose one', !state.paymentMethod)}
      </div>
    </main>
  `);
}

// ============================================
// SCREEN 13: PROCESSING
// ============================================
function createProcessingScreen() {
  return `
    <div class="screen processing">
      <main class="step">
        <div class="processing__card">
          <div class="processing__spinner" id="processingSpinner"></div>
          <h1 class="processing__title" tabindex="-1">Finishing your order</h1>
          <ul class="processing__list" id="processingStatus" role="status">
            <li>${icon('check')} Order checked</li>
            <li>${icon('check')} Customer number assigned</li>
          </ul>
          <p>Your customer number:</p>
          <p class="processing__number">${state.customerNumber}</p>
          <p>Please go to the photographer</p>
        </div>
      </main>
    </div>
  `;
}

/** Hand the order in and show the receipt */
async function submitOrder() {
  try {
    await wait(800);
    await submitOrderToAPI();
    document.getElementById('processingStatus')?.insertAdjacentHTML('beforeend', `<li>${icon('check')} Receipt ready</li>`);
    document.getElementById('processingSpinner')?.classList.add('processing__spinner--done');
    await wait(1500);
    if (state.currentScreen === 'processing') navigateTo('receipt');
  } catch (error) {
    console.error('Error submitting order:', error);
    const card = document.querySelector('.processing__card');
    if (!card) return;
    card.innerHTML = `
      <h1 class="processing__title" tabindex="-1">The order was not saved</h1>
      <p role="alert">Please ask the staff for help and show them this number:</p>
      <p class="processing__number">${state.customerNumber}</p>
      <button class="btn btn--glass" id="newOrderBtn">Start a new order</button>
    `;
    onClick('#newOrderBtn', () => navigateTo('attract'));
  }
}

function wait(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

// ============================================
// SCREEN 14: RECEIPT DISPLAY
// ============================================
function createReceiptScreen() {
  const now = new Date();
  const date = now.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  const payment = PAYMENT_METHODS.find(method => method.id === state.paymentMethod)?.label || 'Free';
  const photos = Array.from({ length: state.photoQuantity }, (_, i) => getBackground(i));
  const prints = wantsPrints() ? state.printQuantity : 0;
  const emails = wantsEmail() ? getEmails() : [];
  const prompts = photos.map((bg, i) => bg?.prompt ? `Photo ${i + 1}: ${bg.prompt}` : '').filter(Boolean);
  const total = formatPrice(calculateCurrentPrice());
  const line = (name, value) => `<p><strong>${name}:</strong> ${escapeHtml(value)}</p>`;

  return `
    <div class="screen receipt-screen">
      <main class="receipt-screen__main">
        <div class="receipt-screen__heading">
          <h1 class="receipt-screen__title" tabindex="-1">${state.isDemo ? 'Your pretend order is done' : 'Your receipts are ready'}</h1>
          <p>${state.isDemo ? 'Nothing was charged or sent. These are the two receipts a real kiosk prints.' : 'Cut along the dashed line.'}</p>
        </div>

        <div class="receipts" id="receipts" data-keep-scroll tabindex="0" role="region" aria-label="Receipts">
          <!-- For the customer -->
          <article class="receipt">
            <header class="receipt__header">
              <h2 class="receipt__title">Customer receipt</h2>
              <p class="receipt__number">${state.customerNumber}</p>
              <p class="receipt__keep">${state.isDemo ? 'Demo, nothing was paid' : 'Keep this receipt'}</p>
            </header>
            <p class="receipt__event">${escapeHtml(state.config?.eventName || 'Special Event')}</p>
            <div class="receipt__facts">
              ${line('Name', state.customerName)}
              ${line('Party', formatPartySize())}
              ${line('Date', date)}
              ${line('Time', time)}
            </div>
            <section class="receipt__section">
              <h3>Order</h3>
              <ul>
                <li>${plural(state.photoQuantity, 'photo')}</li>
                <li>${escapeHtml(summarizeBackgrounds())}</li>
                ${prints ? `<li>${formatPrints()}</li>` : ''}
                ${emails.length ? `<li>${plural(emails.length, 'email address', 'email addresses')}</li>` : ''}
                <li>Payment: ${payment}${state.isDemo ? ' (pretend)' : ''}</li>
              </ul>
              <p class="receipt__total">Total: ${total}</p>
            </section>
            <section class="receipt__section receipt__delivery">
              ${prints ? `
                <div>
                  <h3>Print pickup</h3>
                  <p>Come back at the end of the event.</p>
                </div>
              ` : ''}
              ${emails.length ? `
                <div>
                  <h3>Email delivery</h3>
                  <p>No email after 2 days? Ask the staff.</p>
                </div>
              ` : ''}
            </section>
            <section class="receipt__section receipt__status">
              <a href="./public/order-status.html">
                <img src="./public/qrcode_lennypaz.github.io.png" alt="QR code for the example status page">
              </a>
              <div>
                <h3>Order status</h3>
                <p>This code opens an <a href="./public/order-status.html">example of a status page</a>.</p>
              </div>
            </section>
          </article>

          <!-- For the staff -->
          <article class="receipt receipt--operator">
            <header class="receipt__header">
              <h2 class="receipt__title">Operator copy</h2>
              <p class="receipt__number">${state.customerNumber}</p>
              ${state.isDemo ? '<p class="receipt__keep">Demo, nothing was paid</p>' : ''}
            </header>
            <div class="receipt__customer">
              ${state.customerPhoto ? `<img class="receipt__photo" src="${state.customerPhoto}" alt="ID photo of the customer">` : ''}
              <div>
                ${line('Name', state.customerName)}
                ${line('Party', formatPartySize())}
                ${line('Payment', payment)}
                ${line('Total', total)}
                ${line('Prints', prints ? formatPrints() : 'None')}
                ${line('Time', `${date} ${time}`)}
              </div>
            </div>
            <section class="receipt__section">
              <h3>Backgrounds</h3>
              <ol>${photos.map(bg => `<li>${escapeHtml(bg?.name || 'None')}</li>`).join('')}</ol>
            </section>
            ${emails.length ? `
              <section class="receipt__section">
                <h3>Send to</h3>
                <ol>${emails.map(email => `<li>${escapeHtml(email)}</li>`).join('')}</ol>
              </section>
            ` : ''}
            <section class="receipt__section receipt__notes">
              ${prints ? '<p class="receipt__box">Picked up</p>' : ''}
              <h3>Notes</h3>
              ${prompts.map(prompt => `<p>${escapeHtml(prompt)}</p>`).join('')}
            </section>
          </article>
        </div>

        <div class="receipt-screen__side">
          <div class="actions">
            <button class="btn btn--gradient-primary btn--next" id="printBtn">${icon('printer')} Print receipts</button>
            <button class="btn btn--secondary btn--next" id="returnStartBtn">${icon('home')} Return to start</button>
          </div>
          <div class="receipt-screen__foot">
            <p class="receipt-screen__countdown">Back to the start in <span id="countdown">${getTimeouts().receipt}</span> seconds</p>
            ${state.isDemo ? createProjectsLink() : ''}
          </div>
        </div>
      </main>
    </div>
  `;
}

// ============================================
// CELEBRATION EFFECT
// ============================================
/**
 * Create confetti celebration effect
 */
function createConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
  const container = document.createElement('div');
  container.className = 'confetti';

  // Create 50 confetti pieces
  for (let i = 0; i < 50; i++) {
    const piece = document.createElement('div');
    const size = 8 + Math.random() * 8;
    piece.className = 'confetti__piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.width = `${size}px`;
    piece.style.height = `${size}px`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    piece.style.animationDuration = `${2 + Math.random() * 3}s`;
    piece.style.animationDelay = `${Math.random() * 0.5}s`;
    container.appendChild(piece);
  }

  // Inside the screen, so it goes away together with the receipt
  document.querySelector('.receipt-screen')?.appendChild(container);
  setTimeout(() => container.remove(), 5500);
}

// ============================================
// DIALOGS
// ============================================
/**
 * Open a dialog. The browser keeps the focus inside, closes it with Escape and puts the focus back afterwards.
 * Every dialog has a heading with the id "<id>Title".
 */
function openDialog(id, className, html, onClose) {
  closeDialog(id);
  const dialog = document.createElement('dialog');
  dialog.id = id;
  dialog.className = `dialog ${className}`;
  dialog.setAttribute('aria-labelledby', `${id}Title`);
  dialog.innerHTML = `<div class="dialog__content">${html}</div>`;

  dialog.addEventListener('close', () => {
    dialog.remove();
    if (onClose) onClose();
  });
  // A tap next to the content closes it
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  document.body.appendChild(dialog);
  dialog.showModal();
}

function closeDialog(id) {
  document.getElementById(id)?.close();
}

function showStartOverModal() {
  openDialog('startOverModal', 'dialog--glass', `
    <p class="dialog__icon">${icon('warning')}</p>
    <h2 class="dialog__title" id="startOverModalTitle">Start over?</h2>
    <p>This clears your order so far.</p>
    <div class="dialog__buttons">
      <button class="btn btn--glass" id="cancelStartOver">Go back</button>
      <button class="btn btn--danger" id="confirmStartOver">Start over</button>
    </div>
  `);

  onClick('#cancelStartOver', () => closeDialog('startOverModal'));
  onClick('#confirmStartOver', () => {
    closeDialog('startOverModal');
    navigateTo('attract');
  });
}

// ============================================
// RENDER FUNCTION
// ============================================
const SCREENS = {
  attract: createAttractScreen,
  welcome: createWelcomeScreen,
  photoQuantity: createPhotoQuantityScreen,
  background: createBackgroundScreen,
  partySize: createPartySizeScreen,
  delivery: createDeliveryScreen,
  quantity: createQuantityScreen,
  email: createEmailScreen,
  name: createNameScreen,
  photo: createPhotoScreen,
  photoConfirm: createPhotoConfirmScreen,
  review: createReviewScreen,
  payment: createPaymentScreen,
  processing: createProcessingScreen,
  receipt: createReceiptScreen
};

let renderCount = 0;
let shownAt = -Infinity;             // When the last new screen came up

async function render() {
  const app = document.getElementById('app');
  const count = ++renderCount;
  const screen = state.currentScreen;

  if (screen === 'processing' && !state.customerNumber) state.customerNumber = generateCustomerNumber();

  const html = await SCREENS[screen]();
  // The backgrounds may load slowly. Don't draw over a newer screen.
  if (count !== renderCount) return;

  // The same screen again, for example with another choice: keep the focus and the scroll position
  const isSameScreen = app.dataset.screen === screen;
  const focusedId = isSameScreen ? document.activeElement?.id : null;
  const scrolled = [...app.querySelectorAll('[data-keep-scroll]')].map(element => [element.id, element.scrollTop]);

  capsLockEnabled = false;
  shiftEnabled = false;
  app.innerHTML = html;
  // Where the tabs don't fit next to each other, bring the open one into view
  app.querySelector('.tab[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  attachEventListeners();

  if (isSameScreen) {
    if (focusedId) document.getElementById(focusedId)?.focus({ preventScroll: true });
    scrolled.forEach(([id, top]) => {
      const element = document.getElementById(id);
      if (element) element.scrollTop = top;
    });
  } else {
    if (app.dataset.screen) {
      shownAt = performance.now();
      focusScreen();
    }
    if (screen === 'processing') submitOrder();
    if (screen === 'receipt') setTimeout(createConfetti, 500);
  }

  app.dataset.screen = screen;
  resetInactivityTimer();
}

/** On a new screen, start at the question. With the on-screen keyboard, start in the field to type in. */
function focusScreen() {
  const fields = [...document.querySelectorAll('.input')];
  if (fields.length > 0 && kioskKeyboard.matches) {
    focusInput(fields.find(field => !field.value.trim()) || fields[0]);
  } else {
    document.querySelector('#app h1')?.focus({ preventScroll: true });
  }
}

// ============================================
// EVENT LISTENERS
// ============================================
function attachEventListeners() {
  // ==================== ALL SCREENS ====================
  onClick('#backBtn', goBack);
  onClick('#nextBtn', handleNext);
  onClick('#startOverBtn', showStartOverModal);
  onClick('#pricePreviewBadge', showPriceBreakdown);
  onClick('.progress__step, .edit-btn', button => {
    // Once the review was reached, "Continue" leads back to it
    state.editing = state.visitedSteps.includes('review');
    openStep(button.dataset.screen);
  });

  // ==================== ATTRACT AND WELCOME SCREEN ====================
  document.getElementById('attractScreen')?.addEventListener('click', event => {
    if (!event.target.closest('a')) navigateTo('welcome');
  });
  onClick('#startBtn', () => navigateTo('photoQuantity'));

  // ==================== PHOTO QUANTITY ====================
  onClick('.photo-quantity-btn', button => {
    const quantity = parseInt(button.dataset.quantity);
    if (quantity === state.photoQuantity) return;

    // Another number of photos needs another set of backgrounds
    state.photoQuantity = quantity;
    state.useSameBackground = false;
    state.selectedBackgrounds = [];
    state.aiPrompts = [];
    state.aiGeneratedImages = [];
    state.isGenerating = false;
    render();
  });

  // ==================== BACKGROUND SELECTION ====================
  onClick('.category-tab', button => {
    state.aiCustomSelected = button.dataset.category === 'ai-custom';
    if (!state.aiCustomSelected) state.backgroundCategory = button.dataset.category;
    const grid = document.getElementById('backgroundGrid');
    if (grid) grid.scrollTop = 0;
    render();
  });

  onClick('.background-btn', button => {
    // A second press takes the choice back
    const isChosen = button.getAttribute('aria-pressed') === 'true';
    state.selectedBackgrounds[getPhotoIndex()] = isChosen ? null : { id: button.dataset.id, name: button.dataset.name };
    render();
  });

  document.querySelectorAll('.background-btn__photo').forEach(img => {
    img.addEventListener('error', useFullPhoto, { once: true });
  });

  // Undo: forget this photo's background and the one before, and go back there
  onClick('#clearBackgroundBtn', () => {
    state.selectedBackgrounds[state.currentPhotoIndex] = null;
    state.currentPhotoIndex--;
    state.selectedBackgrounds[state.currentPhotoIndex] = null;
    render();
  });

  document.getElementById('sameBackgroundCheckbox')?.addEventListener('change', event => {
    // Keep the background that's on the screen for all photos, or start again with photo 1
    const photoIndex = getPhotoIndex();
    const current = getBackground(photoIndex);
    state.useSameBackground = event.target.checked;
    state.selectedBackgrounds = current ? [current] : [];
    state.aiPrompts = [state.aiPrompts[photoIndex]];
    state.aiGeneratedImages = [state.aiGeneratedImages[photoIndex]];
    state.currentPhotoIndex = 0;
    render();
  });

  // ==================== CUSTOM BACKGROUND ====================
  /** Another idea needs another picture */
  const setIdea = text => {
    const photoIndex = getPhotoIndex();
    state.aiPrompts[photoIndex] = text;
    state.aiGeneratedImages[photoIndex] = null;
    state.aiError = '';
    if (getBackground(photoIndex)?.id === 'ai-custom') state.selectedBackgrounds[photoIndex] = null;
  };

  // The drawn keyboard leaves with the cursor, and then these buttons move. So a press doesn't take the cursor away.
  document.querySelectorAll('.idea, #clearPromptBtn').forEach(button => {
    button.addEventListener('mousedown', event => event.preventDefault());
  });

  onClick('.idea', button => {
    document.getElementById('aiPromptInput').blur();
    setIdea(button.textContent.trim());
    render();
  });

  onClick('#anotherIdeaBtn', () => {
    setIdea('');
    render().then(() => document.getElementById('idea-0')?.focus({ preventScroll: true }));
  });

  document.getElementById('aiPromptInput')?.addEventListener('input', event => {
    const photoIndex = getPhotoIndex();
    setIdea(event.target.value);

    // Only draw the parts that change, so the cursor stays where it is
    document.getElementById('aiProblem')?.setAttribute('hidden', '');
    document.querySelectorAll('.idea').forEach(idea => idea.setAttribute('aria-pressed', idea.textContent.trim() === event.target.value.trim()));
    document.getElementById('backgroundPreview').innerHTML = createCustomPreview(photoIndex);
    const nextBtn = document.getElementById('nextBtn');
    if (nextBtn) {
      const isPerPhoto = state.photoQuantity > 1 && !state.useSameBackground;
      nextBtn.closest('.actions').innerHTML = createBackgroundButtons(null, isPerPhoto);
      onClick('#nextBtn', handleNext);
    }
  });

  // The drawn keyboard comes up with the cursor. Show all of it.
  document.getElementById('aiPromptInput')?.addEventListener('focus', () => {
    document.querySelector('.custom--ai .keyboard')?.scrollIntoView({ block: 'nearest' });
  });

  onClick('#clearPromptBtn', () => {
    const input = document.getElementById('aiPromptInput');
    input.value = '';
    input.dispatchEvent(new Event('input'));
    focusInput(input);
  });

  onClick('#customModeManual, #customModeAI', button => {
    state.customMode = button.id === 'customModeAI' ? 'ai' : 'manual';
    render();
  });

  onClick('#useThisMainBtn', () => {
    chooseCustomBackground();
    goToNextPhoto();
  });

  // ==================== PARTY SIZE, DELIVERY, PRINTS, PAYMENT ====================
  onClick('.party-size-btn', button => {
    state.partySize = parseInt(button.dataset.size);
    render();
  });

  onClick('.delivery-btn', button => {
    state.deliveryMethod = button.dataset.method;
    if (!wantsPrints()) state.printQuantity = 0;
    if (!wantsEmail()) state.emailAddresses = [];
    render();
  });

  onClick('.quantity-btn', button => {
    state.printQuantity = parseInt(button.dataset.quantity);
    render();
  });

  onClick('.payment-btn', button => {
    state.paymentMethod = button.dataset.method;
    render();
  });

  // ==================== TEXT FIELDS ====================
  document.querySelectorAll('.input').forEach(input => {
    // The on-screen keyboard types into the field that was used last
    input.addEventListener('focus', () => { state.focusedInputId = input.id; });
  });
  attachKeyboardListeners();

  const nameInput = document.getElementById('nameInput');
  nameInput?.addEventListener('input', () => { state.customerName = nameInput.value; });
  nameInput?.addEventListener('keydown', event => {
    if (event.key === 'Enter') handleNext();
  });

  document.querySelectorAll('.email-input').forEach(input => {
    input.addEventListener('input', () => {
      state.emailAddresses.find(email => email.id === input.id).value = input.value;
      hideEmailProblem();
      updatePricePreview();
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') handleNext();
    });
  });

  onClick('#addEmailBtn', () => {
    const empty = state.emailAddresses.find(email => !email.value.trim());
    const id = empty ? empty.id : addEmailField();
    render().then(() => focusInput(document.getElementById(id)));
  });

  onClick('.remove-email-btn', button => {
    state.emailAddresses = state.emailAddresses.filter(email => email.id !== button.dataset.emailId);
    render().then(() => focusInput(document.querySelector('.email-row:last-child .email-input')));
  });

  onClick('#exampleEmailBtn', () => {
    const index = state.emailAddresses.findIndex(email => !email.value.trim());
    if (index !== -1) state.emailAddresses[index].value = index === 0 ? 'alex@example.com' : `alex${index + 1}@example.com`;
    render();
  });

  // ==================== ID PHOTO ====================
  if (document.getElementById('webcamVideo')) startWebcam();

  onClick('#toggleCameraBtn', () => {
    state.useCamera = !state.useCamera;
    if (!state.useCamera) stopWebcam();
    render();
  });
  onClick('#captureBtn', () => {
    state.customerPhoto = usesCamera() ? capturePhoto() : EXAMPLE_PHOTO;
    navigateTo('photoConfirm');
  });
  onClick('#retakeBtn', () => {
    state.customerPhoto = null;
    navigateTo('photo');
  });
  onClick('#usePhotoBtn', goNext);

  // ==================== REVIEW SCREEN ====================
  onClick('#confirmBtn', () => {
    state.reviewedOnce = true;
    goNext();
  });
  document.getElementById('marketingOptIn')?.addEventListener('change', event => {
    state.marketingOptIn = event.target.checked;
  });

  // ==================== RECEIPT SCREEN ====================
  onClick('#printBtn', () => window.print());
  onClick('#returnStartBtn', () => navigateTo('attract'));
}

/** The big button: check what was entered, then go on */
function handleNext() {
  if (state.currentScreen === 'background') {
    if (state.aiCustomSelected && isAIMode()) {
      generateAIBackground();
      return;
    }
    if (state.aiCustomSelected) chooseCustomBackground();
    goToNextPhoto();
    return;
  }

  if (state.currentScreen === 'email') {
    const problem = findEmailProblem();
    if (problem) {
      showEmailProblem(problem);
      return;
    }
    // Empty fields are not part of the order
    state.emailAddresses = state.emailAddresses.filter(email => email.value.trim());
  }

  if (state.currentScreen === 'name') {
    state.customerName = state.customerName.trim() || 'Guest';
  }

  goNext();
}

/** Take the typed description as the background of this photo */
function chooseCustomBackground() {
  const photoIndex = getPhotoIndex();
  state.selectedBackgrounds[photoIndex] = {
    id: isAIMode() ? 'ai-custom' : 'custom',
    name: isAIMode() ? 'AI Custom Background' : 'Custom Background',
    prompt: state.aiPrompts[photoIndex].trim()
  };
}

/** Go on to the next photo, or to the next step if every photo has a background */
function goToNextPhoto() {
  const isLast = state.useSameBackground || state.currentPhotoIndex === state.photoQuantity - 1;
  const missing = findMissingBackground();

  if (isLast && missing === -1) {
    goNext();
    return;
  }
  state.currentPhotoIndex = isLast ? missing : state.currentPhotoIndex + 1;
  shownAt = performance.now();
  render().then(() => document.querySelector('#app h1')?.focus({ preventScroll: true }));
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
function setupKeyboardShortcuts() {
  document.addEventListener('keydown', event => {
    // A dialog and the focused button or field handle their keys themselves
    if (event.repeat || document.querySelector('dialog[open]')) return;
    const isOnControl = event.target.closest('button, a, input, textarea');

    // ESC: Go back
    if (event.key === 'Escape') {
      document.getElementById('backBtn')?.click();
    }

    // ENTER: Continue
    if (event.key === 'Enter' && !isOnControl) {
      document.querySelector('#attractStartBtn, #startBtn, #nextBtn, #captureBtn, #usePhotoBtn, #confirmBtn')?.click();
    }

    // CTRL/CMD + R: a customer at the kiosk must not reload the page by accident
    if (!state.isDemo && (event.ctrlKey || event.metaKey) && event.key === 'r') {
      event.preventDefault();
      if (document.getElementById('startOverBtn')) showStartOverModal();
    }
  });
}

// ============================================
// INACTIVITY TIMEOUT
// ============================================
let inactivityTimer = null;          // Until the question "Are you still there?"
let countdownInterval = null;        // Counts down in that question, or on the receipt

/** Seconds. The next customer waits behind a kiosk, but nobody waits for the reader of a demo. */
function getTimeouts() {
  return state.isDemo ? { idle: 90, answer: 20, receipt: 90 } : { idle: 30, answer: 10, receipt: 60 };
}

function resetInactivityTimer() {
  clearTimeout(inactivityTimer);
  clearInterval(countdownInterval);

  const { idle, receipt } = getTimeouts();
  switch (state.currentScreen) {
    case 'attract':
    case 'processing':
      break;
    case 'welcome':
      inactivityTimer = setTimeout(() => navigateTo('attract'), idle * 1000);
      break;
    case 'receipt':
      startCountdown(receipt);
      break;
    default:
      inactivityTimer = setTimeout(showInactivityWarning, idle * 1000);
  }
}

/** Count down in #countdown, then clear the order and go back to the start */
function startCountdown(seconds) {
  const show = () => {
    const display = document.getElementById('countdown');
    if (display) display.textContent = seconds;
  };
  show();
  countdownInterval = setInterval(() => {
    seconds--;
    show();
    if (seconds <= 0) {
      clearInterval(countdownInterval);
      document.querySelectorAll('dialog').forEach(dialog => dialog.remove());
      navigateTo('attract');
    }
  }, 1000);
}

function showInactivityWarning() {
  document.querySelectorAll('dialog').forEach(dialog => dialog.close());

  openDialog('inactivityWarning', 'dialog--warning', `
    <p class="dialog__icon">${icon('clock')}</p>
    <h2 class="dialog__title" id="inactivityWarningTitle">Are you still there?</h2>
    <p>Your order will be cleared in</p>
    <p class="dialog__countdown" id="countdown"></p>
    <button class="btn btn--gradient-success btn--next" id="continueSessionBtn">Tap to continue</button>
  `, resetInactivityTimer);

  // A tap anywhere is an answer
  onClick('#inactivityWarning', () => closeDialog('inactivityWarning'));
  startCountdown(getTimeouts().answer);
}

function setupInactivityTracking() {
  // Any sign of a customer starts the time again. Once the question is open, only its own button counts,
  // or the same tap would also press what lies behind it.
  ['pointerdown', 'pointermove', 'keydown', 'scroll'].forEach(name => {
    document.addEventListener(name, () => {
      if (!document.getElementById('inactivityWarning')) resetInactivityTimer();
    }, { passive: true, capture: true });
  });
}

// ============================================
// INITIALIZATION
// ============================================
async function init() {
  state.isDemo = !(await isServerAvailable());
  state.config = await loadConfig();

  // The second half of a double tap on "Continue" must not press a button of the next screen
  document.getElementById('app').addEventListener('click', event => {
    if (performance.now() - shownAt < 300) {
      event.stopPropagation();
      event.preventDefault();
    }
  }, true);

  forgetOldData();
  setupViewport();
  setupKeyboardShortcuts();
  setupInactivityTracking();
  if (!state.isDemo) setupConfigPolling();

  // Always start at attract screen, nothing is kept from an earlier visit
  render();
}

/**
 * Keep the screen as high as the part of it that can be seen. The keyboard of a phone lies on top of the page
 * without shrinking it, and "Continue" has to stay above it.
 */
function setupViewport() {
  const view = window.visualViewport;
  const root = document.documentElement;

  const update = () => {
    const height = view ? view.height * view.scale : window.innerHeight;
    const isTyping = height < root.clientHeight * 0.8;
    root.style.setProperty('--app-height', `${Math.round(height)}px`);
    root.classList.toggle('is-typing', isTyping);
    if (isTyping) {
      window.scrollTo(0, 0);
      document.activeElement?.scrollIntoView({ block: 'nearest' });
    }
  };
  (view || window).addEventListener('resize', update);
  update();

  // Turned tablet or resized window: draw or remove the on-screen keyboard
  kioskKeyboard.addEventListener('change', () => {
    if (document.querySelector('.input')) render();
  });
}

/**
 * Poll for config changes every 30 seconds
 * Allows operator to update settings without restarting kiosk
 */
function setupConfigPolling() {
  setInterval(async () => {
    const newConfig = await loadConfig();

    // Compare configs (simple JSON stringify comparison)
    if (JSON.stringify(newConfig) !== JSON.stringify(state.config)) {
      state.config = newConfig;
      if (state.currentScreen === 'attract') render();
      else showConfigUpdateToast();
    }
  }, 30000);
}

/**
 * Show toast notification when config updates
 */
function showConfigUpdateToast() {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.textContent = 'Settings updated';
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

init();
