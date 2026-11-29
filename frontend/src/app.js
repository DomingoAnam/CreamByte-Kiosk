(() => {
  "use strict";

  const MEMBER_KEY = "creambyte.member.v1";
  const ORDER_KEY = "creambyte.order.v1";
  const TOKEN_KEY = "creambyte.token.v1";
  const PAGE = document.body.dataset.page;
  const STEPS = ["Flavor", "Size", "Toppings", "Sauce", "Extra"];
  const STEP_PAGES = ["flavor", "size", "toppings", "sauce", "extra"];
  const ASSET_PATH = (file) => `/frontend/src/assets/${file}`;
  const OPTIONS = {
    Flavor: [
      {
        name: "Choco-Straw Twirl",
        price: 150,
        color: "#e8a4ac",
        kind: "scoop",
        group: "Limited Edition",
        image: "Choco-Straw Twirl.svg",
      },
      {
        name: "Watermelon",
        price: 135,
        color: "#f15b68",
        kind: "scoop",
        group: "Limited Edition",
        image: "Watermelon.svg",
      },
      {
        name: "Winter Cane",
        price: 140,
        color: "#e8ddd0",
        kind: "scoop",
        group: "Limited Edition",
        image: "Winter Cane.svg",
      },
      {
        name: "Banana Caramel",
        price: 135,
        color: "#e5a749",
        kind: "scoop",
        group: "Limited Edition",
        image: "Banana Caramel.svg",
      },
      {
        name: "Vanilla",
        price: 120,
        color: "#f2cd8b",
        kind: "scoop",
        group: "Limited Edition",
        image: "Vanilla.svg",
      },
      {
        name: "Ube",
        price: 135,
        color: "#a65bc0",
        kind: "scoop",
        group: "Limited Edition",
        image: "Ube.svg",
      },
      {
        name: "Chocolate",
        price: 120,
        color: "#744632",
        kind: "scoop",
        group: "Classic",
        image: "Chocolate.svg",
      },
      {
        name: "Blueberry",
        price: 135,
        color: "#7b7fd6",
        kind: "scoop",
        group: "Classic",
        image: "Blueberry.svg",
      },
      {
        name: "Caramel Crunch",
        price: 140,
        color: "#c98b4a",
        kind: "scoop",
        group: "Classic",
        image: "Caramel Crunch.svg",
      },
    ],
    Size: [
      {
        name: "Classic Cone",
        price: 0,
        color: "#e4a352",
        kind: "cup",
        image: "Classic Cone.svg",
      },
      {
        name: "Sugar Cone",
        price: 15,
        color: "#cc7d31",
        kind: "cup",
        image: "Sugar Cone.svg",
      },
      {
        name: "Medium Cup",
        price: 25,
        color: "#edc3c8",
        kind: "cup",
        image: "Medium Cup.svg",
      },
      {
        name: "Large Cup",
        price: 45,
        color: "#e8d6cd",
        kind: "cup",
        image: "Large Cup.svg",
      },
      {
        name: "Crepe Cup",
        price: 35,
        color: "#e6a43d",
        kind: "cup",
        image: "Crepe Cup.svg",
      },
    ],
    Toppings: [
      {
        name: "Oreo",
        price: 15,
        color: "#563c36",
        kind: "topping",
        image: "Oreo.svg",
      },
      {
        name: "Chocolate Chips",
        price: 20,
        color: "#754336",
        kind: "topping",
        image: "Chocolate Chips.svg",
      },
      {
        name: "Rainbow Sprinkles",
        price: 15,
        color: "#f48d9f",
        kind: "topping",
        image: "Rainbow Sprinkles.svg",
      },
      {
        name: "Mini Marshmallows",
        price: 15,
        color: "#f4c7d1",
        kind: "topping",
        image: "Mini Marshmallow.svg",
      },
      {
        name: "Crushed Peanuts",
        price: 15,
        color: "#c99046",
        kind: "topping",
        image: "Crushed Peanuts.svg",
      },
      { name: "No Topping", price: 0, color: "#fff1ec", kind: "topping" },
    ],
    Sauce: [
      {
        name: "Strawberry",
        price: 10,
        color: "#d83c4e",
        kind: "sauce",
        image: "Strawberry.svg",
      },
      {
        name: "Honey",
        price: 10,
        color: "#e8aa3d",
        kind: "sauce",
        image: "Honey.svg",
      },
      {
        name: "Chocolate",
        price: 10,
        color: "#543027",
        kind: "sauce",
        image: "Chocolate Sauce.svg",
      },
      {
        name: "Mango",
        price: 10,
        color: "#eca72a",
        kind: "sauce",
        image: "Mango.svg",
      },
      {
        name: "Caramel",
        price: 10,
        color: "#c87928",
        kind: "sauce",
        image: "Caramel.svg",
      },
      { name: "No Sauce", price: 0, color: "#fff1ec", kind: "sauce" },
    ],
    Extra: [
      {
        name: "Oreo",
        price: 15,
        color: "#563c36",
        kind: "topping",
        image: "Oreo.svg",
      },
      {
        name: "Chocolate Chips",
        price: 20,
        color: "#754336",
        kind: "topping",
        image: "Chocolate Chips.svg",
      },
      {
        name: "Rainbow Sprinkles",
        price: 15,
        color: "#f48d9f",
        kind: "topping",
        image: "Rainbow Sprinkles.svg",
      },
      {
        name: "Mini Marshmallows",
        price: 15,
        color: "#f4c7d1",
        kind: "topping",
        image: "Mini Marshmallow.svg",
      },
      {
        name: "Strawberry",
        price: 10,
        color: "#d83c4e",
        kind: "sauce",
        image: "Strawberry.svg",
      },
      {
        name: "Honey",
        price: 10,
        color: "#e8aa3d",
        kind: "sauce",
        image: "Honey.svg",
      },
      {
        name: "Chocolate Sauce",
        price: 10,
        color: "#543027",
        kind: "sauce",
        image: "Chocolate Sauce.svg",
      },
      { name: "Extra Scoop", price: 45, color: "#f28ca5", kind: "scoop" },
      { name: "No Extra", price: 0, color: "#fff1ec", kind: "topping" },
    ],
  };
  const EMPTY_SELECTION = () => ({
    Flavor: "",
    Size: "Classic Cone",
    Toppings: "No Topping",
    Sauce: "No Sauce",
    Extra: "No Extra",
  });
  const $ = (selector) => document.querySelector(selector);
  const money = (value) => `₱${Number(value).toFixed(2)}`;
  function showModal(message) {
    const existing = document.querySelector(".cb-modal-overlay");
    if (existing) existing.remove();
    const overlay = document.createElement("div");
    overlay.className = "cb-modal-overlay";
    const modal = document.createElement("div");
    modal.className = "cb-modal";
    const text = document.createElement("p");
    text.className = "cb-modal-message";
    text.textContent = message;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "primary-button cb-modal-close";
    button.textContent = "OK";
    button.addEventListener("click", () => overlay.remove());
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) overlay.remove();
    });
    modal.append(text, button);
    overlay.append(modal);
    document.body.appendChild(overlay);
  }

  const LANGUAGE_KEY = "creambyte.language.v1";
  const LANGUAGES = [
    { code: "en", label: "English" },
    { code: "fil", label: "Filipino" },
  ];
  let currentLanguage = "en";
  try {
    const storedLang = localStorage.getItem(LANGUAGE_KEY);
    if (storedLang && LANGUAGES.some((l) => l.code === storedLang)) {
      currentLanguage = storedLang;
    }
  } catch {}

  const STRINGS = {
    en: {
      languageLabel: "English",
      pointsRequired: "You need 50 points or more to apply them.",
      loginIdFirst: "Enter your Member ID first.",
      pinEnter: "Enter your 4–6 digit PIN.",
      noMember: "No member found for that ID.",
      incorrectPin: "Incorrect PIN. Please try again.",
      tooManyAttempts: (sec) =>
        `Too many failed PIN attempts. Please wait ${sec}s before trying again.`,
      registerInvalid:
        "Enter a valid Member ID, your name, and a 4–6 digit PIN.",
      included: "Included",
      justAsItIs: "Just as it is",
      continueBtn: "Continue",
      addToOrderBtn: "Add to order",
      updateOrderBtn: "Update order",
      currentTotal: "Current total",
      stepNav: ["Flavor", "Size", "Toppings", "Sauce", "Extra"],
      stepHeadings: {
        flavor: ["Choose your flavor", "Select a flavor to continue"],
        size: ["Choose your size", "Pick a cup or cone"],
        toppings: ["Choose your toppings", "Add a little crunch or sweetness"],
        sauce: ["Choose your sauce", "Finish it with your favorite drizzle"],
        extra: ["Choose your extras", "One last touch for your treat"],
      },
      attractTagline: "Limited Edition · only a few scoops left!",
      attractBanner: "Earn rewards with every order — points on us!",
      attractStart: "Tap to start",
      homeTitle: "A little scoop of happy",
      homeSubtitle: "Make your CreamByte moment.",
      guestStart: "Order as guest",
      memberLoginBtn: "Member login",
      createAccountBtn: "Create an account",
      loginHeading: "Member Login",
      loginIntro: "Enter your Member ID and PIN to earn points with every order.",
      loginStageId: "Enter 5-Digit Member ID",
      loginStagePin: (id) => `MBR-${id} · Enter 6-Digit PIN`,
      loginSubmit: "Log In",
      registerHeading: "Join CreamByte Rewards",
      registerIntro: "Create an account to collect points with your purchases.",
      registerNamePlaceholder: "Your name",
      registerPinPlaceholder: "4–6 digit PIN",
      registerNote:
        "Your member ID and name are saved on this kiosk. Your PIN stays private. Keep your Member ID safe — save or take a photo of it for next time.",
      registerSubmit: "Register",
      preferenceHeading: "HOW WILL YOU ENJOY?",
      preferenceSub: "Select preference",
      dineIn: "Dine In",
      takeAway: "Take Away",
      preferenceWelcome: (name) => `Hi, ${name}!`,
      preferenceSubPoints: (id) => `${id} · Total Points Earned`,
      pointsUnit: "PTS",
      preferenceGreeting: (name, pts) =>
        `Hi! ${name} your total points earned is ${pts}`,
      cartHeading: "Your Order",
      itemCount: (n) => `${n} ${n === 1 ? "item" : "items"}`,
      unitServing: (price, qty) =>
        `${price} each · ${qty} ${qty === 1 ? "serving" : "servings"}`,
      serviceLabel: "Service",
      sizeLabel: "Size",
      toppingLabel: "Topping",
      sauceLabel: "Sauce",
      extraLabel: "Extra",
      applyPointsBtn: "Apply points",
      guestCreatePointsBtn: "Create account to earn points",
      editOrderBtn: "Change Order",
      addAnotherOrderBtn: "Add another order",
      checkoutBtn: "Proceed to checkout",
      pointsAppliedNote: (amt) => `Points applied: -${amt}`,
      havePointsNote: (pts) =>
        `You have ${pts} points — apply them to lower this order.`,
      createAccountEarnNote: (pts) =>
        `Create an account to earn ${pts} points on this order.`,
      pointsRow: "Points",
      subtotalRow: "Subtotal",
      vatRow: "VAT (12%)",
      totalRow: "Total",
      paymentHeading: "Payment Method",
      payCounter: "Pay at the counter",
      payCashless: "Pay here (cashless)",
      cashlessHeading: "Pay here (cashless)",
      scanQrSmall: "Scan QR to pay",
      qrHeading: "Scan to pay with InstaPay",
      qrCompleteBtn: "I have completed the payment",
      confirmedHeading: "Order Confirmed!",
      confirmedSub: "Thank you for your order",
      orderTicketLabel: "Your Order Number",
      rewardsTitle: "CreamByte Rewards",
      pointsUsedLabel: "Points Used",
      pointsEarnedLabel: "Earned This Order",
      pointsBalanceLabel: "Updated Balance",
      confirmedReady:
        "We’ll notify you when your order is ready at the counter.",
      orderAgainBtn: "Order Again",
      doneBtn: "Done",
      pointsUsed: (pts) => `-${pts} pts`,
      pointsEarned: (pts) => `+${pts} pts`,
      newBalance: (pts) => `${pts} pts`,
      pointsTotalMsg: (earned, balance) =>
        `+${earned} points earned · ${balance} points total`,
    },
    fil: {
      languageLabel: "Filipino",
      pointsRequired:
        "Kailangan mo ng 50 puntos o higit pa upang magamit ito.",
      loginIdFirst: "Ilagay muna ang iyong Member ID.",
      pinEnter: "Ilagay ang iyong 4–6 digit na PIN.",
      noMember: "Walang nahanap na miyembro para sa ID na iyon.",
      incorrectPin: "Maling PIN. Pakisubukang muli.",
      tooManyAttempts: (sec) =>
        `Masyadong maraming maling PIN. Maghintay ng ${sec}s bago subukang muli.`,
      registerInvalid:
        "Maglagay ng wastong Member ID, iyong pangalan, at 4–6 digit na PIN.",
      included: "Kasama",
      justAsItIs: "Walang dagdag",
      continueBtn: "Magpatuloy",
      addToOrderBtn: "Idagdag sa order",
      updateOrderBtn: "I-update ang order",
      currentTotal: "Kasalukuyang kabuuan",
      stepNav: ["Flavor", "Sukat", "Toppings", "Sauce", "Dagdag"],
      stepHeadings: {
        flavor: ["Pumili ng iyong flavor", "Pumili ng flavor upang magpatuloy"],
        size: ["Pumili ng iyong sukat", "Pumili ng cup o cone"],
        toppings: ["Pumili ng iyong toppings", "Magdagdag ng lutong o tamis"],
        sauce: [
          "Pumili ng iyong sauce",
          "Kumpletuhin gamit ang paborito mong drizzle",
        ],
        extra: ["Pumili ng iyong dagdag", "Huling dagdag para sa iyong treat"],
      },
      attractTagline: "Limited Edition · ilang scoops na lang ang natitira!",
      attractBanner: "Makakuha ng rewards sa bawat order — puntos mula sa amin!",
      attractStart: "Pindutin upang magsimula",
      homeTitle: "Isang scoop ng saya",
      homeSubtitle: "Gawin ang iyong CreamByte moment.",
      guestStart: "Umorder bilang guest",
      memberLoginBtn: "Member login",
      createAccountBtn: "Gumawa ng account",
      loginHeading: "Member Login",
      loginIntro:
        "Ilagay ang iyong Member ID at PIN upang makakuha ng puntos sa bawat order.",
      loginStageId: "Ilagay ang 5-Digit Member ID",
      loginStagePin: (id) => `MBR-${id} · Ilagay ang 6-Digit PIN`,
      loginSubmit: "Mag-log In",
      registerHeading: "Sumali sa CreamByte Rewards",
      registerIntro:
        "Gumawa ng account upang makaipon ng puntos sa iyong mga binili.",
      registerNamePlaceholder: "Iyong pangalan",
      registerPinPlaceholder: "4–6 digit na PIN",
      registerNote:
        "Ang iyong Member ID at pangalan ay naka-save sa kiosk na ito. Pribado ang iyong PIN. Ingatan ang iyong Member ID — i-save o kuhanan ng litrato para sa susunod.",
      registerSubmit: "Magrehistro",
      preferenceHeading: "PAANO MO GUSTONG KAININ?",
      preferenceSub: "Pumili ng serbisyo",
      dineIn: "Dine In",
      takeAway: "Take Away",
      preferenceWelcome: (name) => `Hi, ${name}!`,
      preferenceSubPoints: (id) => `${id} · Kabuuang Puntos Mo`,
      pointsUnit: "PTS",
      preferenceGreeting: (name, pts) =>
        `Hi! ${name} ang kabuuang puntos mo ay ${pts}`,
      cartHeading: "Ang Iyong Order",
      itemCount: (n) => `${n} ${n === 1 ? "item" : "mga item"}`,
      unitServing: (price, qty) =>
        `${price} bawat isa · ${qty} ${qty === 1 ? "serving" : "mga serving"}`,
      serviceLabel: "Serbisyo",
      sizeLabel: "Sukat",
      toppingLabel: "Topping",
      sauceLabel: "Sauce",
      extraLabel: "Dagdag",
      applyPointsBtn: "Gamitin ang puntos",
      guestCreatePointsBtn: "Gumawa ng account para sa puntos",
      editOrderBtn: "Baguhin ang Order",
      addAnotherOrderBtn: "Magdagdag pa ng order",
      checkoutBtn: "Magpatuloy sa bayaran",
      pointsAppliedNote: (amt) => `Ginamit na puntos: -${amt}`,
      havePointsNote: (pts) =>
        `Mayroon kang ${pts} puntos — gamitin upang mabawasan ang order na ito.`,
      createAccountEarnNote: (pts) =>
        `Gumawa ng account upang makakuha ng ${pts} puntos sa order na ito.`,
      pointsRow: "Puntos",
      subtotalRow: "Subtotal",
      vatRow: "VAT (12%)",
      totalRow: "Kabuuan",
      paymentHeading: "Paraan ng Pagbabayad",
      payCounter: "Magbayad sa counter",
      payCashless: "Magbayad dito (cashless)",
      cashlessHeading: "Magbayad dito (cashless)",
      scanQrSmall: "I-scan ang QR upang magbayad",
      qrHeading: "I-scan upang magbayad sa InstaPay",
      qrCompleteBtn: "Nakumpleto ko na ang bayad",
      confirmedHeading: "Kumpirmado ang Order!",
      confirmedSub: "Salamat sa iyong order",
      orderTicketLabel: "Numero ng Order Mo",
      rewardsTitle: "CreamByte Rewards",
      pointsUsedLabel: "Ginamit na Puntos",
      pointsEarnedLabel: "Nakuha sa Order",
      pointsBalanceLabel: "Bagong Balanse",
      confirmedReady:
        "Ipapaalam namin sa iyo kapag handa na ang iyong order sa counter.",
      orderAgainBtn: "Umorder Muli",
      doneBtn: "Tapos Na",
      pointsUsed: (pts) => `-${pts} pts`,
      pointsEarned: (pts) => `+${pts} pts`,
      newBalance: (pts) => `${pts} pts`,
      pointsTotalMsg: (earned, balance) =>
        `+${earned} puntos na nakuha · ${balance} kabuuang puntos`,
    },
  };
  const STR = (key) => STRINGS[currentLanguage]?.[key] ?? STRINGS.en[key] ?? "";

  function calculateOrderPoints(spendAmount) {
    const numeric = Math.max(0, Number(spendAmount) || 0);
    return Math.max(5, Math.floor(numeric / 25));
  }

  function updateLanguagePillLabel() {
    const pill = document.querySelector(".language-pill");
    if (!pill) return;
    const label = STR("languageLabel") || "English";
    for (const node of pill.childNodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        node.textContent = label;
        return;
      }
    }
  }

  function setTrailingTextWithIcon(el, text) {
    if (!el) return;
    for (let i = el.childNodes.length - 1; i >= 0; i -= 1) {
      const node = el.childNodes[i];
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        node.textContent = text;
        return;
      }
    }
  }

  function renderPreferenceBanner() {
    const pointsNote = $("#preference-points");
    if (!pointsNote) return;
    if (!state.activeMember) {
      pointsNote.hidden = true;
      pointsNote.replaceChildren();
      return;
    }
    pointsNote.hidden = false;
    pointsNote.replaceChildren();

    const info = document.createElement("span");
    info.className = "greeting-info";

    const nameEl = document.createElement("strong");
    nameEl.className = "greeting-name";
    nameEl.textContent = STR("preferenceWelcome")(state.activeMember.name);

    const subEl = document.createElement("span");
    subEl.className = "greeting-sub";
    subEl.textContent = STR("preferenceSubPoints")(state.activeMember.id);

    info.append(nameEl, subEl);

    const badge = document.createElement("span");
    badge.className = "greeting-points-badge";

    const valueEl = document.createElement("strong");
    valueEl.className = "greeting-points-value";
    valueEl.textContent = String(state.activeMember.points);

    const unitEl = document.createElement("span");
    unitEl.className = "greeting-points-unit";
    unitEl.textContent = STR("pointsUnit");

    badge.append(valueEl, unitEl);
    pointsNote.append(info, badge);
  }

  function applyTranslations() {
    document.documentElement.lang = currentLanguage;
    updateLanguagePillLabel();

    if (PAGE === "attract") {
      if ($("#attract-tagline")) $("#attract-tagline").textContent = STR("attractTagline");
      if ($(".attract-banner")) $(".attract-banner").textContent = STR("attractBanner");
      if ($("#attract-start")) $("#attract-start").textContent = STR("attractStart");
    } else if (PAGE === "home") {
      if ($(".home-content h1")) $(".home-content h1").textContent = STR("homeTitle");
      if ($(".home-content p")) $(".home-content p").textContent = STR("homeSubtitle");
      if ($("#guest-start")) {
        $("#guest-start").innerHTML = `${STR("guestStart")} <span aria-hidden="true">→</span>`;
      }
      if ($("#member-login")) $("#member-login").textContent = STR("memberLoginBtn");
      const createLink = $(".home-content a.secondary-button");
      if (createLink) createLink.textContent = STR("createAccountBtn");
    } else if (PAGE === "login") {
      if ($(".form-panel h1")) $(".form-panel h1").textContent = STR("loginHeading");
      if ($(".panel-intro")) $(".panel-intro").textContent = STR("loginIntro");
      if ($("#keypad-login")) $("#keypad-login").textContent = STR("loginSubmit");
      if (typeof renderLoginKeypadDisplay === "function") {
        renderLoginKeypadDisplay();
      }
    } else if (PAGE === "register") {
      if ($(".form-panel h1")) $(".form-panel h1").textContent = STR("registerHeading");
      if ($(".panel-intro")) $(".panel-intro").textContent = STR("registerIntro");
      if ($("#member-name")) $("#member-name").placeholder = STR("registerNamePlaceholder");
      if ($("#member-pin")) $("#member-pin").placeholder = STR("registerPinPlaceholder");
      if ($(".form-note")) $(".form-note").textContent = STR("registerNote");
      const submitBtn = $("#member-form button[type='submit']");
      if (submitBtn) {
        submitBtn.innerHTML = `${STR("registerSubmit")} <span aria-hidden="true">→</span>`;
      }
    } else if (PAGE === "preference") {
      if ($(".preference-heading h1")) $(".preference-heading h1").textContent = STR("preferenceHeading");
      if ($(".preference-heading span")) $(".preference-heading span").textContent = STR("preferenceSub");
      setTrailingTextWithIcon($("[data-order-type='Dine-in']"), STR("dineIn"));
      setTrailingTextWithIcon($("[data-order-type='Takeaway']"), STR("takeAway"));
      renderPreferenceBanner();
    } else if (["flavor", "size", "toppings", "sauce", "extra"].includes(PAGE)) {
      const navItems = document.querySelectorAll(".step-nav ol li");
      const navLabels = STR("stepNav");
      navItems.forEach((li, idx) => {
        if (navLabels[idx]) li.textContent = navLabels[idx];
      });
      const headings = STR("stepHeadings")?.[PAGE];
      if (headings) {
        if ($(".step-heading h1")) $(".step-heading h1").textContent = headings[0];
        if ($(".step-heading p")) $(".step-heading p").textContent = headings[1];
      }
      if ($(".muted-label")) $(".muted-label").textContent = STR("currentTotal");
      renderStep();
    } else if (PAGE === "cart") {
      if ($(".cart-heading h1")) $(".cart-heading h1").textContent = STR("cartHeading");
      if ($("#apply-points")) $("#apply-points").textContent = STR("applyPointsBtn");
      if ($("#guest-create-points")) $("#guest-create-points").textContent = STR("guestCreatePointsBtn");
      if ($("#edit-order")) $("#edit-order").textContent = STR("editOrderBtn");
      if ($("#add-another-order")) $("#add-another-order").textContent = STR("addAnotherOrderBtn");
      if ($("#checkout")) {
        $("#checkout").innerHTML = `${STR("checkoutBtn")} <span aria-hidden="true">→</span>`;
      }
      if (state.items.length) renderCart();
    } else if (PAGE === "payment") {
      if ($(".payment-panel h1")) $(".payment-panel h1").textContent = STR("paymentHeading");
      setTrailingTextWithIcon($("[data-pay='counter']"), STR("payCounter"));
      setTrailingTextWithIcon($("[data-pay='cashless']"), STR("payCashless"));
      if ($("#payment-totals")) renderTotals($("#payment-totals"));
    } else if (PAGE === "cashless") {
      if ($(".cashless-panel h1")) $(".cashless-panel h1").textContent = STR("cashlessHeading");
      const instaSmall = $("[data-complete='instapay'] small");
      if (instaSmall) instaSmall.textContent = STR("scanQrSmall");
    } else if (PAGE === "qr") {
      if ($(".cashless-panel h1")) $(".cashless-panel h1").textContent = STR("qrHeading");
      if ($("#qr-complete")) $("#qr-complete").textContent = STR("qrCompleteBtn");
    } else if (PAGE === "confirmed") {
      if ($(".confirmation-panel h1")) $(".confirmation-panel h1").textContent = STR("confirmedHeading");
      const subP = $(".confirmation-panel > p");
      if (subP) subP.textContent = STR("confirmedSub");
      if ($(".ready-message")) $(".ready-message").textContent = STR("confirmedReady");
      if ($("#back-home")) $("#back-home").textContent = STR("orderAgainBtn");
      if ($("#done")) $("#done").textContent = STR("doneBtn");
      if (state.orderComplete) renderConfirmation();
    }
  }

  function setLanguage(code) {
    currentLanguage = code;
    try {
      localStorage.setItem(LANGUAGE_KEY, code);
    } catch {}
    applyTranslations();
  }

  const languagePill = document.querySelector(".language-pill");
  if (languagePill) {
    updateLanguagePillLabel();
    languagePill.addEventListener("click", (event) => {
      event.stopPropagation();
      let menu = languagePill.querySelector(".cb-language-menu");
      if (!menu) {
        menu = document.createElement("div");
        menu.className = "cb-language-menu";
        LANGUAGES.forEach((option) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = `cb-language-option${option.code === currentLanguage ? " active" : ""}`;
          button.textContent = option.label;
          button.addEventListener("click", (btnEvent) => {
            btnEvent.stopPropagation();
            setLanguage(option.code);
            menu.remove();
          });
          menu.appendChild(button);
        });
        languagePill.appendChild(menu);
      }
      menu.classList.toggle("open");
    });
  }
  document.addEventListener("click", (event) => {
    const menu = document.querySelector(".cb-language-menu");
    const pill = document.querySelector(".language-pill");
    if (!menu || !pill) return;
    if (menu.classList.contains("open") && pill.contains(event.target)) {
      return;
    }
    if (menu.classList.contains("open") && !menu.contains(event.target)) {
      menu.classList.remove("open");
    }
  });
  const state = loadOrder();
  state.member = readMember();
  if (state.activeMember && state.member && state.activeMember.id === state.member.id) {
    state.activeMember = state.member;
  }

  async function apiRequest(path, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    } catch {}
    const response = await fetch(path, {
      ...options,
      headers,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const err = new Error(data.message || `Request failed (${response.status})`);
      err.status = response.status;
      err.code = data.error || "API_ERROR";
      err.retryAfterSeconds = data.retryAfterSeconds;
      err.remainingAttempts = data.remainingAttempts;
      throw err;
    }
    return data;
  }

  function persistMemberSession(member, token) {
    if (!member) return;
    const cleanMember = {
      id: member.id,
      name: member.name,
      points: Number(member.points) || 0,
    };
    state.member = cleanMember;
    state.activeMember = cleanMember;
    try {
      localStorage.setItem(MEMBER_KEY, JSON.stringify(cleanMember));
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      }
    } catch {}
    saveOrder();
  }

  async function syncActiveMember() {
    if (!state.activeMember?.id) return null;
    try {
      const { member } = await apiRequest(
        `/api/members/${encodeURIComponent(state.activeMember.id)}`,
      );
      if (member) {
        persistMemberSession(member);
      }
      return member;
    } catch {
      return state.activeMember;
    }
  }

  function readMember() {
    try {
      const value = JSON.parse(localStorage.getItem(MEMBER_KEY) || "null");
      if (
        value &&
        typeof value.id === "string" &&
        typeof value.name === "string" &&
        Number.isFinite(value.points)
      )
        return value;
    } catch {
      localStorage.removeItem(MEMBER_KEY);
    }
    return null;
  }

  function loadOrder() {
    const blank = {
      orderType: "Dine-in",
      items: [],
      draft: EMPTY_SELECTION(),
      unlockedStep: 0,
      activeMember: null,
      orderComplete: false,
      pointsEarned: 0,
      nextItemId: 1,
      editingId: null,
      redeemedPoints: 0,
      pendingGuestItems: false,
      justRegistered: false,
      lastOrder: null,
    };
    try {
      const saved = JSON.parse(sessionStorage.getItem(ORDER_KEY) || "null");
      if (
        saved &&
        Array.isArray(saved.items) &&
        saved.draft &&
        typeof saved.draft === "object"
      )
        return { ...blank, ...saved };
    } catch {
      sessionStorage.removeItem(ORDER_KEY);
    }
    return blank;
  }

  function saveOrder() {
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(state));
  }

  function generateMemberId() {
    return `MBR-${10000 + Math.floor(Math.random() * 90000)}`;
  }

  function startNewOrder() {
    state.items = [];
    state.draft = EMPTY_SELECTION();
    state.unlockedStep = 0;
    state.orderComplete = false;
    state.pointsEarned = 0;
    state.nextItemId = 1;
    state.editingId = null;
    state.redeemedPoints = 0;
    state.pendingGuestItems = false;
    state.lastOrder = null;
  }

  function go(page) {
    saveOrder();
    window.location.href = `/frontend/src/${page}`;
  }

  function getOption(step, name) {
    return OPTIONS[step].find((option) => option.name === name);
  }

  function currentPrice() {
    return STEPS.reduce(
      (sum, step) => sum + (getOption(step, state.draft[step])?.price || 0),
      0,
    );
  }

  function makeOptionArt(option) {
    const art = document.createElement("div");
    art.className = "option-art";
    if (option.image) {
      const img = document.createElement("img");
      img.className = "option-img";
      img.src = ASSET_PATH(option.image);
      img.alt = "";
      img.loading = "lazy";
      art.append(img);
      return art;
    }
    if (option.kind === "scoop") {
      const scoop = document.createElement("span");
      scoop.className = "scoop-art";
      scoop.style.backgroundColor = option.color;
      art.append(scoop);
    } else if (option.kind === "cup") {
      const cup = document.createElement("span");
      cup.className = "cup-art";
      art.append(cup);
    } else if (option.name.startsWith("No ")) {
      const empty = document.createElement("span");
      empty.className = "empty-art";
      empty.textContent = STR("justAsItIs");
      art.append(empty);
    } else {
      const toppings = document.createElement("span");
      toppings.className = "topping-art";
      for (let index = 0; index < 9; index += 1) {
        const dot = document.createElement("span");
        dot.style.backgroundColor = option.color;
        dot.style.opacity = index % 3 === 0 ? ".65" : "1";
        dot.style.transform = `scale(${index % 2 ? ".72" : "1"})`;
        toppings.append(dot);
      }
      art.append(toppings);
    }
    return art;
  }

  function renderOptions(step, container) {
    container.replaceChildren();
    OPTIONS[step]
      .filter((option) => !option.group)
      .forEach((option) => container.append(makeOptionCard(step, option)));
  }

  function makeOptionCard(step, option) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `option-card${state.draft[step] === option.name ? " selected" : ""}`;
    card.setAttribute(
      "aria-pressed",
      String(state.draft[step] === option.name),
    );
    card.addEventListener("click", () => {
      state.draft[step] = option.name;
      saveOrder();
      renderStep();
    });
    if (state.draft[step] === option.name) {
      const check = document.createElement("span");
      check.className = "selected-check";
      check.setAttribute("aria-label", "Selected");
      check.textContent = "✓";
      card.append(check);
    }
    card.append(makeOptionArt(option));
    const name = document.createElement("span");
    name.className = "option-name";
    const title = document.createElement("span");
    title.textContent = option.name;
    const price = document.createElement("span");
    price.className = "option-price";
    price.textContent = option.price ? `+ ${money(option.price)}` : STR("included");
    name.append(title, price);
    card.append(name);
    return card;
  }

  function renderStep() {
    const step = STEPS[STEP_PAGES.indexOf(document.body.dataset.page)];
    const stepIndex = STEPS.indexOf(step);
    const panel = $(".build-panel");
    panel.dataset.step = step;
    $("#draft-total").textContent = money(currentPrice());
    const continueButton = $("#continue-step");
    continueButton.disabled = !state.draft[step];
    if (step === "Flavor") {
      $("#option-grid").replaceChildren(
        ...OPTIONS.Flavor.filter(
          (option) => option.group === "Limited Edition",
        ).map((option) => makeOptionCard(step, option)),
      );
      $("#classic-grid").replaceChildren(
        ...OPTIONS.Flavor.filter((option) => option.group === "Classic").map(
          (option) => makeOptionCard(step, option),
        ),
      );
    } else {
      renderOptions(step, $("#option-grid"));
    }
    if (stepIndex === 4 && state.draft.Extra) {
      const btnText = state.editingId ? STR("updateOrderBtn") : STR("addToOrderBtn");
      continueButton.innerHTML = `${btnText} <span aria-hidden="true">→</span>`;
    } else {
      continueButton.innerHTML = `${STR("continueBtn")} <span aria-hidden="true">→</span>`;
    }
  }

  function addConfiguredItem() {
    if (!state.draft.Flavor) return;
    const configured = {
      orderType: state.orderType,
      flavor: state.draft.Flavor,
      size: state.draft.Size,
      topping: state.draft.Toppings,
      sauce: state.draft.Sauce,
      extra: state.draft.Extra,
      price: currentPrice(),
    };
    const editIndex = state.editingId
      ? state.items.findIndex((item) => item.id === state.editingId)
      : -1;
    if (editIndex >= 0) {
      state.items[editIndex] = { ...state.items[editIndex], ...configured };
    } else {
      state.items.push({
        id: state.nextItemId++,
        ...configured,
        quantity: 1,
      });
    }
    state.editingId = null;
    state.draft = EMPTY_SELECTION();
    state.unlockedStep = 0;
    saveOrder();
    go("cart.html");
  }

  function startEdit(itemId) {
    const item = state.items.find((entry) => entry.id === itemId);
    if (!item) return;
    state.draft = {
      Flavor: item.flavor,
      Size: item.size,
      Toppings: item.topping,
      Sauce: item.sauce,
      Extra: item.extra,
    };
    state.editingId = item.id;
    state.unlockedStep = STEP_PAGES.length - 1;
    saveOrder();
    go("flavor.html");
  }

  function appendDetail(container, label, value, step, service = false) {
    const row = document.createElement("div");
    if (service) row.className = "service-detail";
    const term = document.createElement("dt");
    term.textContent = label;
    const detail = document.createElement("dd");
    const price = step ? getOption(step, value)?.price || 0 : 0;
    detail.textContent = `${value}${step ? ` · ${price ? `+ ${money(price)}` : STR("included")}` : ""}`;
    row.append(term, detail);
    container.append(row);
  }

  function renderCart() {
    $("#item-count").textContent = STR("itemCount")(state.items.length);
    const list = $("#cart-items");
    list.replaceChildren();
    state.items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "cart-item";
      const art = document.createElement("div");
      art.className = "cart-art";
      const flavorOption = getOption("Flavor", item.flavor);
      if (flavorOption?.image) {
        const img = document.createElement("img");
        img.className = "cart-art-img";
        img.src = ASSET_PATH(flavorOption.image);
        img.alt = "";
        art.append(img);
      } else {
        const scoop = document.createElement("span");
        scoop.className = "cart-scoop";
        scoop.style.backgroundColor = flavorOption?.color || "#e8aa3d";
        art.append(scoop);
      }
      const main = document.createElement("div");
      main.className = "cart-item-main";
      const title = document.createElement("div");
      title.className = "cart-item-title";
      const heading = document.createElement("h2");
      heading.textContent = item.flavor;
      const lineTotal = document.createElement("strong");
      lineTotal.textContent = money(item.price * item.quantity);
      title.append(heading, lineTotal);
      const unit = document.createElement("p");
      unit.className = "unit-price";
      unit.textContent = STR("unitServing")(money(item.price), item.quantity);
      const details = document.createElement("dl");
      details.className = "order-details";
      appendDetail(details, STR("serviceLabel"), item.orderType, null, true);
      appendDetail(details, STR("sizeLabel"), item.size, "Size");
      appendDetail(details, STR("toppingLabel"), item.topping, "Toppings");
      appendDetail(details, STR("sauceLabel"), item.sauce, "Sauce");
      appendDetail(details, STR("extraLabel"), item.extra, "Extra");
      const controls = document.createElement("div");
      controls.className = "cart-item-controls";
      const quantity = document.createElement("div");
      quantity.className = "quantity-control";
      const decrease = document.createElement("button");
      decrease.type = "button";
      decrease.setAttribute("aria-label", `Decrease ${item.flavor} quantity`);
      decrease.textContent = "−";
      decrease.addEventListener("click", () => {
        item.quantity = Math.max(1, item.quantity - 1);
        saveOrder();
        renderCart();
      });
      const count = document.createElement("span");
      count.textContent = String(item.quantity);
      const increase = document.createElement("button");
      increase.type = "button";
      increase.setAttribute("aria-label", `Increase ${item.flavor} quantity`);
      increase.textContent = "+";
      increase.addEventListener("click", () => {
        item.quantity += 1;
        saveOrder();
        renderCart();
      });
      quantity.append(decrease, count, increase);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-item";
      remove.setAttribute("aria-label", `Remove ${item.flavor}`);
      const removeIcon = document.createElement("img");
      removeIcon.className = "remove-icon";
      removeIcon.src = ASSET_PATH("Delete.svg");
      removeIcon.alt = "";
      remove.append(removeIcon);
      remove.addEventListener("click", () => {
        state.items = state.items.filter((entry) => entry.id !== item.id);
        saveOrder();
        if (state.items.length === 0) {
          go("flavor.html");
          return;
        }
        renderCart();
      });
      controls.append(quantity, remove);
      main.append(title, unit, details, controls);
      card.append(art, main);
      list.append(card);
    });
    renderTotals($("#cart-totals"));
    refreshPointsUi();
    $("#checkout").setAttribute(
      "aria-disabled",
      String(state.items.length === 0),
    );
  }

  function refreshPointsUi() {
    const pointsApply = $("#points-apply");
    const pointsNote = $("#points-note");
    const applyPoints = $("#apply-points");
    const guestCreatePoints = $("#guest-create-points");
    if (!state.items.length) {
      if (pointsApply) pointsApply.hidden = true;
      return;
    }
    if (state.activeMember) {
      if (!pointsApply) return;
      pointsApply.hidden = false;
      if (state.redeemedPoints > 0) {
        if (applyPoints) {
          applyPoints.hidden = true;
          applyPoints.disabled = true;
        }
        if (guestCreatePoints) guestCreatePoints.hidden = true;
        if (pointsNote) {
          pointsNote.textContent = STR("pointsAppliedNote")(money(state.redeemedPoints));
        }
        return;
      }
      const hasPoints = state.member.points >= 50;
      if (applyPoints) {
        applyPoints.hidden = !hasPoints;
        applyPoints.disabled = !hasPoints;
      }
      if (guestCreatePoints) guestCreatePoints.hidden = true;
      if (pointsNote) {
        pointsNote.textContent = hasPoints
          ? STR("havePointsNote")(state.member.points)
          : STR("pointsRequired");
      }
      return;
    }
    if (!pointsApply) return;
    pointsApply.hidden = false;
    if (applyPoints) applyPoints.hidden = true;
    if (guestCreatePoints) guestCreatePoints.hidden = false;
    const subtotal = state.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const earned = calculateOrderPoints(subtotal);
    if (pointsNote) {
      pointsNote.textContent = STR("createAccountEarnNote")(earned);
    }
  }

  function renderTotals(container) {
    const subtotal = state.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const redeemed = Math.min(state.redeemedPoints || 0, subtotal);
    const discounted = subtotal - redeemed;
    const vat = discounted * 0.12;
    const total = discounted + vat;
    container.replaceChildren();
    const rows = [];
    if (redeemed > 0) rows.push([STR("pointsRow"), `-${money(redeemed)}`, "points"]);
    rows.push([STR("subtotalRow"), money(subtotal), ""]);
    rows.push([STR("vatRow"), money(vat), "vat"]);
    rows.push([STR("totalRow"), money(total), "grand"]);
    rows.forEach(([label, value, style]) => {
      const row = document.createElement("div");
      row.className = `total-row ${style}`.trim();
      const name = document.createElement("span");
      name.textContent = label;
      const amount = document.createElement("strong");
      amount.textContent = value;
      row.append(name, amount);
      container.append(row);
    });
  }

  let completingOrder = false;
  async function completeOrder(paymentMethod = "counter") {
    if (!state.items.length) return go("cart.html");
    if (completingOrder) return;
    completingOrder = true;

    const subtotal = state.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const redeemed = Math.min(state.redeemedPoints || 0, subtotal);

    try {
      const { order, member } = await apiRequest("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          orderType: state.orderType,
          items: state.items,
          memberId: state.activeMember?.id || null,
          redeemedPoints: redeemed,
          paymentMethod,
        }),
      });

      state.lastOrder = order;
      state.redeemedPoints = order.redeemedPoints;
      state.pointsEarned = order.pointsEarned;
      if (member) {
        persistMemberSession(member);
      }
      state.orderComplete = true;
      saveOrder();
      go("confirmed.html");
    } catch (error) {
      completingOrder = false;
      showModal(error.message || "Unable to complete order. Please try again.");
    }
  }

  function renderConfirmation() {
    const orderNumber =
      state.lastOrder?.orderNumber ||
      String(Math.floor(10000 + Math.random() * 90000));
    $("#order-number").textContent = `# ${orderNumber}`;
    if ($("#order-ticket-label")) {
      $("#order-ticket-label").textContent = STR("orderTicketLabel");
    }

    const subtotal = state.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const redeemed =
      state.lastOrder?.redeemedPoints !== undefined
        ? state.lastOrder.redeemedPoints
        : Math.min(state.redeemedPoints || 0, subtotal);
    const payable = Math.max(0, subtotal - redeemed);
    const totalAmount =
      state.lastOrder?.total !== undefined
        ? state.lastOrder.total
        : payable * 1.12;
    const orderTypeLabel = state.lastOrder?.orderType || state.orderType || "Dine-in";
    if ($("#order-ticket-meta")) {
      $("#order-ticket-meta").textContent = `${orderTypeLabel} · ${STR("totalRow")} ${money(totalAmount)}`;
    }

    const earned =
      state.lastOrder?.pointsEarned !== undefined
        ? state.lastOrder.pointsEarned
        : state.pointsEarned
          ? state.pointsEarned
          : state.activeMember
            ? calculateOrderPoints(payable)
            : 0;
    const pointsCard = $("#points-card");
    const usedWrap = $("#points-used-wrap");
    const used = $("#points-used");
    const earnedEl = $("#points-earned");
    const balance = $("#points-balance");
    const message = $("#points-message");

    if ($("#points-card-title")) $("#points-card-title").textContent = STR("rewardsTitle");
    if ($("#points-used-label")) $("#points-used-label").textContent = STR("pointsUsedLabel");
    if ($("#points-earned-label")) $("#points-earned-label").textContent = STR("pointsEarnedLabel");
    if ($("#points-balance-label")) $("#points-balance-label").textContent = STR("pointsBalanceLabel");

    if (state.activeMember) {
      const newBalance =
        state.lastOrder?.memberBalance !== undefined &&
        state.lastOrder?.memberBalance !== null
          ? state.lastOrder.memberBalance
          : state.member.points;
      if (pointsCard) pointsCard.hidden = false;
      if ($("#points-card-member")) {
        $("#points-card-member").textContent = `${state.activeMember.name} · ${state.activeMember.id}`;
      }
      if (usedWrap) usedWrap.hidden = redeemed <= 0;
      used.hidden = redeemed <= 0;
      used.textContent = redeemed > 0 ? STR("pointsUsed")(redeemed) : "";
      earnedEl.textContent = STR("pointsEarned")(earned);
      balance.textContent = STR("newBalance")(newBalance);
      message.hidden = true;
      message.textContent = STR("pointsTotalMsg")(earned, newBalance);
    } else {
      if (pointsCard) pointsCard.hidden = true;
      if (usedWrap) usedWrap.hidden = true;
      used.hidden = true;
      earnedEl.textContent = "";
      balance.textContent = "";
      message.hidden = true;
    }
  }

  function redirectForStep() {
    const index = STEP_PAGES.indexOf(PAGE);
    if (index > state.unlockedStep) {
      window.location.replace(
        `/frontend/src/${STEP_PAGES[state.unlockedStep]}.html`,
      );
      return true;
    }
    return false;
  }

  /* ---------- Attract / idle screen ---------- */
  if (PAGE === "attract") {
    const mascot = $("#attract-mascot");
    const title = $("#attract-title");
    const FEATURED = [
      "Choco-Straw Twirl",
      "Watermelon",
      "Winter Cane",
      "Banana Caramel",
    ];
    const applyFeatured = (name) => {
      const option = OPTIONS.Flavor.find((entry) => entry.name === name);
      if (option) mascot.src = ASSET_PATH(option.image);
      if (title) title.textContent = name;
    };
    applyFeatured(FEATURED[0]);
    let started = false;
    const startAttraction = () => {
      if (started) return;
      started = true;
      go("index.html");
    };
    $("#attract-start").addEventListener("click", (event) => {
      event.preventDefault();
      startAttraction();
    });
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (event.target.closest("#attract-start")) return;
        startAttraction();
      },
      { passive: true },
    );
  }

  if (["flavor", "size", "toppings", "sauce", "extra"].includes(PAGE)) {
    if (!redirectForStep()) renderStep();
    $("#continue-step").addEventListener("click", () => {
      const index = STEP_PAGES.indexOf(PAGE);
      if (!state.draft[STEPS[index]]) return;
      if (index === STEP_PAGES.length - 1) return addConfiguredItem();
      state.unlockedStep = Math.max(state.unlockedStep, index + 1);
      saveOrder();
      go(`${STEP_PAGES[index + 1]}.html`);
    });
  }

  if (PAGE === "home") {
    $("#guest-start").addEventListener("click", () => {
      state.activeMember = null;
      startNewOrder();
      go("preference.html");
    });
    $("#member-login").addEventListener("click", () => {
      go("login.html");
    });
  }

  if (PAGE === "register") {
    const initialGeneratedId = generateMemberId();
    $("#member-id").value = initialGeneratedId;
    $("#member-name").value = "";
    let userEditedId = false;
    apiRequest("/api/auth/next-id")
      .then((data) => {
        if (data?.id && !userEditedId && $("#member-id").value === initialGeneratedId) {
          $("#member-id").value = data.id;
        }
      })
      .catch(() => {});
    $("#member-id").addEventListener("input", (event) => {
      userEditedId = true;
      event.currentTarget.value = event.currentTarget.value
        .replace(/[^A-Z0-9-]/g, "")
        .slice(0, 12)
        .toUpperCase();
    });
    $("#member-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const id = $("#member-id").value.trim().toUpperCase();
      const name = $("#member-name").value.trim();
      const pin = $("#member-pin").value.trim();
      if (!/^MBR-\d{5}$/.test(id) || !name || !/^[0-9]{4,6}$/.test(pin)) {
        showModal(STR("registerInvalid"));
        return;
      }
      try {
        const { member, token } = await apiRequest("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ id, name, pin }),
        });
        persistMemberSession(member, token);
        state.justRegistered = true;
        const hadPendingItems = state.pendingGuestItems && state.items.length > 0;
        if (!hadPendingItems) startNewOrder();
        state.pendingGuestItems = false;
        state.draft = EMPTY_SELECTION();
        state.unlockedStep = 0;
        state.editingId = null;
        state.redeemedPoints = 0;
        saveOrder();
        go(hadPendingItems ? "payment.html" : "preference.html");
      } catch (error) {
        showModal(error.message || STR("registerInvalid"));
      }
    });
    const pinToggle = $("#pin-toggle");
    if (pinToggle) {
      pinToggle.addEventListener("click", () => {
        const pinInput = $("#member-pin");
        const nextType = pinInput.type === "password" ? "text" : "password";
        pinInput.type = nextType;
        pinToggle.setAttribute(
          "aria-label",
          nextType === "text" ? "Hide PIN" : "Show PIN",
        );
      });
    }
  }

  if (PAGE === "preference") {
    renderPreferenceBanner();
    if (state.activeMember) {
      syncActiveMember().then(() => renderPreferenceBanner());
    }
    document.querySelectorAll("[data-order-type]").forEach((button) =>
      button.addEventListener("click", () => {
        state.orderType = button.dataset.orderType;
        state.draft = EMPTY_SELECTION();
        state.unlockedStep = 0;
        state.editingId = null;
        saveOrder();
        go("flavor.html");
      }),
    );
  }

  if (PAGE === "cart") {
    if (!state.items.length)
      window.location.replace("/frontend/src/preference.html");
    renderCart();
    if (state.activeMember) {
      syncActiveMember().then(() => refreshPointsUi());
    }
    $("#add-another-order").addEventListener("click", (event) => {
      event.preventDefault();
      state.editingId = null;
      state.draft = EMPTY_SELECTION();
      state.unlockedStep = 0;
      saveOrder();
      go("flavor.html");
    });
    $("#edit-order").addEventListener("click", (event) => {
      event.preventDefault();
      const item = state.items[state.items.length - 1];
      if (!item) return;
      startEdit(item.id);
    });
    $("#apply-points").addEventListener("click", () => {
      if (!state.activeMember) return;
      if (state.redeemedPoints > 0) return;
      const subtotal = state.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );
      if (state.member.points < 50) {
        showModal(STR("pointsRequired"));
        return;
      }
      state.redeemedPoints = Math.min(state.member.points, subtotal);
      saveOrder();
      renderTotals($("#cart-totals"));
      refreshPointsUi();
    });
    $("#guest-create-points").addEventListener("click", () => {
      state.pendingGuestItems = true;
      go("register.html");
    });
    $("#checkout").addEventListener("click", (event) => {
      if (!state.items.length) {
        event.preventDefault();
        return;
      }
      const subtotal = state.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );
      const payable = subtotal - Math.min(state.redeemedPoints || 0, subtotal);
      if (state.activeMember && payable <= 0) {
        event.preventDefault();
        completeOrder("points");
        return;
      }
      event.preventDefault();
      go("payment.html");
    });
  }

  let renderLoginKeypadDisplay = null;
  if (PAGE === "login") {
    const keypadDisplay = $("#keypad-display");
    const keypadGrid = $("#keypad-grid");
    const keypadLogin = $("#keypad-login");
    let entry = "";
    let stage = "id";
    let memberId = "";

    const renderDisplay = () => {
      keypadDisplay.replaceChildren();

      const stageLabel = document.createElement("span");
      stageLabel.className = "keypad-stage-label";
      stageLabel.textContent =
        stage === "id"
          ? STR("loginStageId")
          : STR("loginStagePin")(memberId);

      const boxesRow = document.createElement("div");
      boxesRow.className = "pin-boxes";

      if (stage === "id") {
        const prefix = document.createElement("span");
        prefix.className = "pin-prefix";
        prefix.textContent = "MBR-";
        boxesRow.append(prefix);

        for (let i = 0; i < 5; i += 1) {
          const box = document.createElement("span");
          const isFilled = i < entry.length;
          const isActive = i === entry.length;
          box.className = `pin-box${isFilled ? " filled" : ""}${isActive ? " active" : ""}`;
          box.textContent = isFilled ? entry[i] : "";
          boxesRow.append(box);
        }
      } else {
        for (let i = 0; i < 6; i += 1) {
          const box = document.createElement("span");
          const isFilled = i < entry.length;
          const isActive = i === entry.length;
          box.className = `pin-box${isFilled ? " filled" : ""}${isActive ? " active" : ""}`;
          if (isFilled) {
            const dot = document.createElement("span");
            dot.className = "pin-dot";
            box.append(dot);
          }
          boxesRow.append(box);
        }
      }

      keypadDisplay.append(stageLabel, boxesRow);
    };
    renderLoginKeypadDisplay = renderDisplay;
    renderDisplay();

    const handleKeyInput = (key) => {
      if (key === "back") {
        if (stage === "pin" && entry.length === 0) {
          stage = "id";
          entry = memberId.slice(0, -1);
          memberId = "";
        } else {
          entry = entry.slice(0, -1);
        }
        renderDisplay();
        return;
      }
      if (key === "") return;
      if (stage === "id") {
        if (/^[0-9]$/.test(key)) {
          entry += key;
          if (entry.length >= 5) {
            memberId = entry;
            stage = "pin";
            entry = "";
          }
        }
        renderDisplay();
        return;
      }
      if (/^[0-9]$/.test(key) && entry.length < 6) entry += key;
      renderDisplay();
    };

    keypadGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-key]");
      if (!button) return;
      handleKeyInput(button.dataset.key);
    });

    document.addEventListener("keydown", (event) => {
      if (document.querySelector(".cb-modal-overlay")) return;
      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        handleKeyInput(event.key);
      } else if (event.key === "Backspace") {
        event.preventDefault();
        handleKeyInput("back");
      } else if (event.key === "Enter") {
        event.preventDefault();
        keypadLogin.click();
      }
    });
    keypadLogin.addEventListener("click", async () => {
      if (stage !== "pin") {
        showModal(STR("loginIdFirst"));
        return;
      }
      const pin = entry;
      if (pin.length < 4 || pin.length > 6) {
        showModal(STR("pinEnter"));
        return;
      }
      const fullId = `MBR-${memberId}`;
      try {
        const { member, token } = await apiRequest("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ id: fullId, pin }),
        });
        persistMemberSession(member, token);
        state.justRegistered = false;
        startNewOrder();
        saveOrder();
        go("preference.html");
      } catch (error) {
        if (error.code === "TOO_MANY_ATTEMPTS") {
          entry = "";
          renderDisplay();
          const sec = error.retryAfterSeconds || 60;
          showModal(STR("tooManyAttempts")(sec));
          return;
        }
        if (error.code === "NO_MEMBER") {
          stage = "id";
          memberId = "";
          entry = "";
          renderDisplay();
          showModal(STR("noMember"));
          return;
        }
        if (error.code === "INCORRECT_PIN") {
          entry = "";
          renderDisplay();
          showModal(STR("incorrectPin"));
          return;
        }
        showModal(error.message || STR("incorrectPin"));
      }
    });
  }

  if (PAGE === "payment") {
    if (!state.items.length) window.location.replace("/frontend/src/cart.html");
    renderTotals($("#payment-totals"));
    document.querySelectorAll("[data-pay]").forEach((link) =>
      link.addEventListener("click", (event) => {
        event.preventDefault();
        if (link.dataset.pay === "counter") completeOrder("counter");
        else go("cashless.html");
      }),
    );
  }

  if (PAGE === "cashless") {
    if (!state.items.length) window.location.replace("/frontend/src/cart.html");
    document.querySelectorAll("[data-complete]").forEach((link) =>
      link.addEventListener("click", (event) => {
        event.preventDefault();
        if (link.dataset.complete === "instapay") {
          go("qr.html");
          return;
        }
        completeOrder(link.dataset.complete || "cashless");
      }),
    );
  }

  if (PAGE === "qr") {
    if (!state.items.length) window.location.replace("/frontend/src/cart.html");
    $("#qr-complete").addEventListener("click", () => completeOrder("instapay"));
  }

  if (PAGE === "confirmed") {
    if (!state.orderComplete) window.location.replace("/frontend/src/");
    renderConfirmation();
    $("#back-home").addEventListener("click", (event) => {
      event.preventDefault();
      startNewOrder();
      saveOrder();
      go("preference.html");
    });
    $("#done").addEventListener("click", () => {
      state.activeMember = null;
      startNewOrder();
      saveOrder();
      go("index.html");
    });
  }

  document.querySelectorAll("[data-back], .back-button").forEach((link) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const index = STEP_PAGES.indexOf(PAGE);
      if (index >= 0)
        go(index === 0 ? "preference.html" : `${STEP_PAGES[index - 1]}.html`);
      else if (PAGE === "register" || PAGE === "preference") go("index.html");
      else if (PAGE === "login") go("index.html");
      else if (PAGE === "cart") go("preference.html");
      else if (PAGE === "payment") go("cart.html");
      else if (PAGE === "cashless") go("payment.html");
      else if (PAGE === "qr") go("cashless.html");
    }),
  );

  applyTranslations();
})();
