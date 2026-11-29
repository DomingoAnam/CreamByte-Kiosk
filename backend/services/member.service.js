// CreamByte backend — member & order persistence service (SQLite)
import crypto from "node:crypto";
import { db, withTransaction } from "../config/db.js";

export const MENU_OPTIONS = {
  Flavor: [
    { name: "Choco-Straw Twirl", price: 150, color: "#e8a4ac", kind: "scoop", group: "Limited Edition", image: "Choco-Straw Twirl.svg" },
    { name: "Watermelon", price: 135, color: "#f15b68", kind: "scoop", group: "Limited Edition", image: "Watermelon.svg" },
    { name: "Winter Cane", price: 140, color: "#e8ddd0", kind: "scoop", group: "Limited Edition", image: "Winter Cane.svg" },
    { name: "Banana Caramel", price: 135, color: "#e5a749", kind: "scoop", group: "Limited Edition", image: "Banana Caramel.svg" },
    { name: "Vanilla", price: 120, color: "#f2cd8b", kind: "scoop", group: "Limited Edition", image: "Vanilla.svg" },
    { name: "Ube", price: 135, color: "#a65bc0", kind: "scoop", group: "Limited Edition", image: "Ube.svg" },
    { name: "Chocolate", price: 120, color: "#744632", kind: "scoop", group: "Classic", image: "Chocolate.svg" },
    { name: "Blueberry", price: 135, color: "#7b7fd6", kind: "scoop", group: "Classic", image: "Blueberry.svg" },
    { name: "Caramel Crunch", price: 140, color: "#c98b4a", kind: "scoop", group: "Classic", image: "Caramel Crunch.svg" },
  ],
  Size: [
    { name: "Classic Cone", price: 0, color: "#e4a352", kind: "cup", image: "Classic Cone.svg" },
    { name: "Sugar Cone", price: 15, color: "#cc7d31", kind: "cup", image: "Sugar Cone.svg" },
    { name: "Medium Cup", price: 25, color: "#edc3c8", kind: "cup", image: "Medium Cup.svg" },
    { name: "Large Cup", price: 45, color: "#e8d6cd", kind: "cup", image: "Large Cup.svg" },
    { name: "Crepe Cup", price: 35, color: "#e6a43d", kind: "cup", image: "Crepe Cup.svg" },
  ],
  Toppings: [
    { name: "Oreo", price: 15, color: "#563c36", kind: "topping", image: "Oreo.svg" },
    { name: "Chocolate Chips", price: 20, color: "#754336", kind: "topping", image: "Chocolate Chips.svg" },
    { name: "Rainbow Sprinkles", price: 15, color: "#f48d9f", kind: "topping", image: "Rainbow Sprinkles.svg" },
    { name: "Mini Marshmallows", price: 15, color: "#f4c7d1", kind: "topping", image: "Mini Marshmallow.svg" },
    { name: "Crushed Peanuts", price: 15, color: "#c99046", kind: "topping", image: "Crushed Peanuts.svg" },
    { name: "No Topping", price: 0, color: "#fff1ec", kind: "topping" },
  ],
  Sauce: [
    { name: "Strawberry", price: 10, color: "#d83c4e", kind: "sauce", image: "Strawberry.svg" },
    { name: "Honey", price: 10, color: "#e8aa3d", kind: "sauce", image: "Honey.svg" },
    { name: "Chocolate", price: 10, color: "#543027", kind: "sauce", image: "Chocolate Sauce.svg" },
    { name: "Mango", price: 10, color: "#eca72a", kind: "sauce", image: "Mango.svg" },
    { name: "Caramel", price: 10, color: "#c87928", kind: "sauce", image: "Caramel.svg" },
    { name: "No Sauce", price: 0, color: "#fff1ec", kind: "sauce" },
  ],
  Extra: [
    { name: "Oreo", price: 15, color: "#563c36", kind: "topping", image: "Oreo.svg" },
    { name: "Chocolate Chips", price: 20, color: "#754336", kind: "topping", image: "Chocolate Chips.svg" },
    { name: "Rainbow Sprinkles", price: 15, color: "#f48d9f", kind: "topping", image: "Rainbow Sprinkles.svg" },
    { name: "Mini Marshmallows", price: 15, color: "#f4c7d1", kind: "topping", image: "Mini Marshmallow.svg" },
    { name: "Strawberry", price: 10, color: "#d83c4e", kind: "sauce", image: "Strawberry.svg" },
    { name: "Honey", price: 10, color: "#e8aa3d", kind: "sauce", image: "Honey.svg" },
    { name: "Chocolate Sauce", price: 10, color: "#543027", kind: "sauce", image: "Chocolate Sauce.svg" },
    { name: "Extra Scoop", price: 45, color: "#f28ca5", kind: "scoop" },
    { name: "No Extra", price: 0, color: "#fff1ec", kind: "topping" },
  ],
};

// Prepared SQLite statements
const stmts = {
  selectMemberById: db.prepare(`
    SELECT id, name, points, pin_hash AS pinHash, created_at AS createdAt, updated_at AS updatedAt
    FROM members
    WHERE id = ?
  `),
  insertMember: db.prepare(`
    INSERT INTO members (id, name, points, pin_hash, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `),
  updateMember: db.prepare(`
    UPDATE members
    SET name = ?, points = ?, pin_hash = ?, updated_at = ?
    WHERE id = ?
  `),
  updateMemberPoints: db.prepare(`
    UPDATE members
    SET points = ?, updated_at = ?
    WHERE id = ?
  `),
  insertLedger: db.prepare(`
    INSERT INTO points_ledger (id, member_id, order_id, delta, balance_after, reason, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `),
  selectLedgerByMember: db.prepare(`
    SELECT id, member_id AS memberId, order_id AS orderId, delta, balance_after AS balanceAfter, reason, created_at AS createdAt
    FROM points_ledger
    WHERE member_id = ?
    ORDER BY created_at DESC
  `),
  selectOrderByNumber: db.prepare(`
    SELECT id FROM orders WHERE order_number = ?
  `),
  insertOrder: db.prepare(`
    INSERT INTO orders (
      id, order_number, order_type, payment_method, member_id,
      subtotal, redeemed_points, discounted_subtotal, vat, total,
      points_earned, member_balance, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),
  insertOrderItem: db.prepare(`
    INSERT INTO order_items (
      order_id, item_index, order_type, flavor, size, topping, sauce, extra,
      unit_price, quantity, line_total
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),
  selectAllOrders: db.prepare(`
    SELECT
      id, order_number AS orderNumber, order_type AS orderType,
      payment_method AS paymentMethod, member_id AS memberId,
      subtotal, redeemed_points AS redeemedPoints,
      discounted_subtotal AS discountedSubtotal, vat, total,
      points_earned AS pointsEarned, member_balance AS memberBalance,
      created_at AS createdAt
    FROM orders
    ORDER BY created_at DESC
  `),
  selectOrdersByMember: db.prepare(`
    SELECT
      id, order_number AS orderNumber, order_type AS orderType,
      payment_method AS paymentMethod, member_id AS memberId,
      subtotal, redeemed_points AS redeemedPoints,
      discounted_subtotal AS discountedSubtotal, vat, total,
      points_earned AS pointsEarned, member_balance AS memberBalance,
      created_at AS createdAt
    FROM orders
    WHERE member_id = ?
    ORDER BY created_at DESC
  `),
  selectOrderByIdOrNumber: db.prepare(`
    SELECT
      id, order_number AS orderNumber, order_type AS orderType,
      payment_method AS paymentMethod, member_id AS memberId,
      subtotal, redeemed_points AS redeemedPoints,
      discounted_subtotal AS discountedSubtotal, vat, total,
      points_earned AS pointsEarned, member_balance AS memberBalance,
      created_at AS createdAt
    FROM orders
    WHERE id = ? OR order_number = ?
    LIMIT 1
  `),
  selectOrderItems: db.prepare(`
    SELECT
      item_index AS id, order_type AS orderType, flavor, size, topping, sauce, extra,
      unit_price AS price, quantity, line_total AS lineTotal
    FROM order_items
    WHERE order_id = ?
    ORDER BY item_index ASC
  `),
};

function hashPin(pin, salt = crypto.randomBytes(16).toString("hex")) {
  const derived = crypto.scryptSync(String(pin), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPin(pin, storedHash) {
  if (!storedHash || typeof storedHash !== "string") return false;
  if (!storedHash.includes(":")) {
    return String(pin) === storedHash;
  }
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(String(pin), salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function normalizeMemberId(rawId) {
  const cleaned = String(rawId || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  if (/^MBR\d{5}$/.test(cleaned)) {
    return `MBR-${cleaned.slice(3)}`;
  }
  if (/^\d{5}$/.test(cleaned)) {
    return `MBR-${cleaned}`;
  }
  return String(rawId || "").trim().toUpperCase();
}

function toPublicMember(member) {
  if (!member) return null;
  return {
    id: member.id,
    name: member.name,
    points: Number(member.points) || 0,
    createdAt: member.createdAt,
    updatedAt: member.updatedAt,
  };
}

function getOptionPrice(step, name) {
  const list = MENU_OPTIONS[step] || [];
  const found = list.find((entry) => entry.name === name);
  return found ? found.price : null;
}

function calculateItemPrice(item) {
  const flavorPrice = getOptionPrice("Flavor", item.flavor);
  if (flavorPrice === null) {
    return Math.max(0, Number(item.price) || 0);
  }
  const sizePrice = getOptionPrice("Size", item.size) ?? 0;
  const toppingPrice = getOptionPrice("Toppings", item.topping) ?? 0;
  const saucePrice = getOptionPrice("Sauce", item.sauce) ?? 0;
  const extraPrice = getOptionPrice("Extra", item.extra) ?? 0;
  return flavorPrice + sizePrice + toppingPrice + saucePrice + extraPrice;
}

function attachItemsToOrder(orderRow) {
  if (!orderRow) return null;
  const items = stmts.selectOrderItems.all(orderRow.id).map((item) => ({ ...item }));
  return {
    ...orderRow,
    items,
  };
}

// Loyalty points formula: 1 point per ₱25 spent, minimum 5 points
export function calculateOrderPoints(spendAmount) {
  const numeric = Math.max(0, Number(spendAmount) || 0);
  return Math.max(5, Math.floor(numeric / 25));
}

// Keypad login rate-limiter: 5 failed PIN attempts -> 60-second cooldown per Member ID
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_COOLDOWN_MS = 60 * 1000;
const loginAttempts = new Map();

function getRateLimitState(memberId) {
  const now = Date.now();
  const entry = loginAttempts.get(memberId);
  if (!entry) return null;
  if (entry.lockedUntil && entry.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000)),
    };
  }
  if (entry.lockedUntil && entry.lockedUntil <= now) {
    loginAttempts.delete(memberId);
    return null;
  }
  if (now - entry.lastAttemptAt > LOGIN_COOLDOWN_MS) {
    loginAttempts.delete(memberId);
    return null;
  }
  return { locked: false, count: entry.count };
}

function recordFailedLoginAttempt(memberId) {
  const now = Date.now();
  const current = loginAttempts.get(memberId);
  const count =
    current && now - current.lastAttemptAt <= LOGIN_COOLDOWN_MS
      ? current.count + 1
      : 1;
  if (count >= MAX_LOGIN_ATTEMPTS) {
    const lockedUntil = now + LOGIN_COOLDOWN_MS;
    loginAttempts.set(memberId, { count, lastAttemptAt: now, lockedUntil });
    return {
      locked: true,
      retryAfterSeconds: Math.ceil(LOGIN_COOLDOWN_MS / 1000),
      remainingAttempts: 0,
    };
  }
  loginAttempts.set(memberId, { count, lastAttemptAt: now, lockedUntil: 0 });
  return {
    locked: false,
    retryAfterSeconds: 0,
    remainingAttempts: MAX_LOGIN_ATTEMPTS - count,
  };
}

function clearLoginAttempts(memberId) {
  loginAttempts.delete(memberId);
}

export const memberService = {
  normalizeMemberId,
  toPublicMember,
  calculateOrderPoints,
  clearLoginAttempts,

  getMenu: async () => MENU_OPTIONS,

  generateNextId: async () => {
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const candidate = `MBR-${10000 + Math.floor(Math.random() * 90000)}`;
      const existing = stmts.selectMemberById.get(candidate);
      if (!existing) {
        return candidate;
      }
    }
    return `MBR-${Date.now().toString().slice(-5)}`;
  },

  findById: async (id) => {
    const normalized = normalizeMemberId(id);
    const row = stmts.selectMemberById.get(normalized);
    return row ? { ...row } : null;
  },

  save: async (member) => {
    const normalized = normalizeMemberId(member.id);
    const now = new Date().toISOString();
    const existing = stmts.selectMemberById.get(normalized);

    const name = member.name !== undefined ? String(member.name).trim() : existing?.name || "";
    const points = Number.isFinite(member.points) ? Number(member.points) : existing?.points ?? 0;
    const pinHash = member.pin
      ? hashPin(member.pin)
      : member.pinHash || existing?.pinHash || hashPin("0000");

    if (existing) {
      stmts.updateMember.run(name, points, pinHash, now, normalized);
    } else {
      stmts.insertMember.run(normalized, name, points, pinHash, now, now);
    }
    const updated = stmts.selectMemberById.get(normalized);
    return toPublicMember(updated);
  },

  register: async ({ id, name, pin }) => {
    const normalizedId = normalizeMemberId(id);
    const trimmedName = String(name || "").trim();
    const trimmedPin = String(pin || "").trim();

    if (!/^MBR-\d{5}$/.test(normalizedId) || !trimmedName || !/^[0-9]{4,6}$/.test(trimmedPin)) {
      const err = new Error("Enter a valid Member ID, your name, and a 4–6 digit PIN.");
      err.status = 400;
      err.code = "REGISTER_INVALID";
      throw err;
    }

    return withTransaction(() => {
      const now = new Date().toISOString();
      const existing = stmts.selectMemberById.get(normalizedId);

      if (existing) {
        if (!verifyPin(trimmedPin, existing.pinHash)) {
          const err = new Error("Member ID already exists. Please log in or enter a different Member ID.");
          err.status = 409;
          err.code = "MEMBER_EXISTS";
          throw err;
        }
        stmts.updateMember.run(trimmedName, existing.points, existing.pinHash, now, normalizedId);
        const updated = stmts.selectMemberById.get(normalizedId);
        return toPublicMember(updated);
      }

      const initialPoints = 10;
      const pinHash = hashPin(trimmedPin);

      stmts.insertMember.run(normalizedId, trimmedName, initialPoints, pinHash, now, now);
      stmts.insertLedger.run(
        crypto.randomUUID(),
        normalizedId,
        null,
        initialPoints,
        initialPoints,
        "welcome_bonus",
        now,
      );

      const created = stmts.selectMemberById.get(normalizedId);
      return toPublicMember(created);
    });
  },

  authenticate: async ({ id, pin }) => {
    const normalizedId = normalizeMemberId(id);
    const trimmedPin = String(pin || "").trim();

    if (!/^MBR-\d{5}$/.test(normalizedId)) {
      const err = new Error("Enter your Member ID first.");
      err.status = 400;
      err.code = "LOGIN_ID_FIRST";
      throw err;
    }
    if (!/^[0-9]{4,6}$/.test(trimmedPin)) {
      const err = new Error("Enter your 4–6 digit PIN.");
      err.status = 400;
      err.code = "PIN_INVALID";
      throw err;
    }

    const limitState = getRateLimitState(normalizedId);
    if (limitState?.locked) {
      const err = new Error(
        `Too many failed PIN attempts. Please wait ${limitState.retryAfterSeconds}s before trying again.`,
      );
      err.status = 429;
      err.code = "TOO_MANY_ATTEMPTS";
      err.retryAfterSeconds = limitState.retryAfterSeconds;
      throw err;
    }

    const member = stmts.selectMemberById.get(normalizedId);
    if (!member) {
      const err = new Error("No member found for that ID.");
      err.status = 404;
      err.code = "NO_MEMBER";
      throw err;
    }

    if (!verifyPin(trimmedPin, member.pinHash)) {
      const attemptResult = recordFailedLoginAttempt(normalizedId);
      if (attemptResult.locked) {
        const err = new Error(
          `Too many failed PIN attempts. Please wait ${attemptResult.retryAfterSeconds}s before trying again.`,
        );
        err.status = 429;
        err.code = "TOO_MANY_ATTEMPTS";
        err.retryAfterSeconds = attemptResult.retryAfterSeconds;
        throw err;
      }
      const err = new Error("Incorrect PIN. Please try again.");
      err.status = 401;
      err.code = "INCORRECT_PIN";
      err.remainingAttempts = attemptResult.remainingAttempts;
      throw err;
    }

    clearLoginAttempts(normalizedId);
    return toPublicMember(member);
  },

  createOrder: async ({
    orderType = "Dine-in",
    items = [],
    memberId = null,
    redeemedPoints = 0,
    paymentMethod = "counter",
  }) => {
    if (!Array.isArray(items) || items.length === 0) {
      const err = new Error("Order must contain at least one item.");
      err.status = 400;
      err.code = "EMPTY_ORDER";
      throw err;
    }

    return withTransaction(() => {
      const now = new Date().toISOString();

      const normalizedItems = items.map((item, idx) => {
        const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
        const unitPrice = calculateItemPrice(item);
        return {
          id: item.id ?? idx + 1,
          orderType: item.orderType || orderType || "Dine-in",
          flavor: String(item.flavor || ""),
          size: String(item.size || "Classic Cone"),
          topping: String(item.topping || "No Topping"),
          sauce: String(item.sauce || "No Sauce"),
          extra: String(item.extra || "No Extra"),
          price: unitPrice,
          quantity,
          lineTotal: Number((unitPrice * quantity).toFixed(2)),
        };
      });

      const subtotal = Number(
        normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2),
      );

      const normalizedMemberId = memberId ? normalizeMemberId(memberId) : null;
      const member = normalizedMemberId ? stmts.selectMemberById.get(normalizedMemberId) : null;

      let appliedPoints = 0;
      const requestedPoints = Math.max(0, Math.floor(Number(redeemedPoints) || 0));
      if (member && requestedPoints > 0) {
        if (member.points < 50) {
          const err = new Error("You need 50 points or more to apply them.");
          err.status = 400;
          err.code = "POINTS_MINIMUM";
          throw err;
        }
        appliedPoints = Math.min(member.points, requestedPoints, subtotal);
      }

      const discountedSubtotal = Math.max(0, Number((subtotal - appliedPoints).toFixed(2)));
      const vat = Number((discountedSubtotal * 0.12).toFixed(2));
      const total = Number((discountedSubtotal + vat).toFixed(2));
      const pointsEarned = member ? calculateOrderPoints(discountedSubtotal) : 0;

      let orderNumber = String(10000 + Math.floor(Math.random() * 90000));
      for (let i = 0; i < 20 && stmts.selectOrderByNumber.get(orderNumber); i += 1) {
        orderNumber = String(10000 + Math.floor(Math.random() * 90000));
      }

      const orderId = crypto.randomUUID();
      let newMemberBalance = member ? member.points : null;

      if (member) {
        newMemberBalance = member.points - appliedPoints + pointsEarned;
      }

      stmts.insertOrder.run(
        orderId,
        orderNumber,
        orderType || "Dine-in",
        paymentMethod || "counter",
        member ? member.id : null,
        subtotal,
        appliedPoints,
        discountedSubtotal,
        vat,
        total,
        pointsEarned,
        newMemberBalance,
        now,
      );

      normalizedItems.forEach((item, index) => {
        stmts.insertOrderItem.run(
          orderId,
          index + 1,
          item.orderType,
          item.flavor,
          item.size,
          item.topping,
          item.sauce,
          item.extra,
          item.price,
          item.quantity,
          item.lineTotal,
        );
      });

      if (member) {
        let runningBalance = member.points;
        if (appliedPoints > 0) {
          runningBalance -= appliedPoints;
          stmts.insertLedger.run(
            crypto.randomUUID(),
            member.id,
            orderId,
            -appliedPoints,
            runningBalance,
            "order_redemption",
            now,
          );
        }
        if (pointsEarned > 0) {
          runningBalance += pointsEarned;
          stmts.insertLedger.run(
            crypto.randomUUID(),
            member.id,
            orderId,
            pointsEarned,
            runningBalance,
            "order_reward",
            now,
          );
        }
        stmts.updateMemberPoints.run(runningBalance, now, member.id);
      }

      const savedOrder = attachItemsToOrder(
        stmts.selectOrderByIdOrNumber.get(orderId, orderId),
      );
      const updatedMember = member
        ? toPublicMember(stmts.selectMemberById.get(member.id))
        : null;

      return {
        order: savedOrder,
        member: updatedMember,
      };
    });
  },

  listOrders: async ({ memberId } = {}) => {
    const rows = memberId
      ? stmts.selectOrdersByMember.all(normalizeMemberId(memberId))
      : stmts.selectAllOrders.all();
    return rows.map((row) => attachItemsToOrder({ ...row }));
  },

  getOrderById: async (idOrNumber) => {
    const target = String(idOrNumber || "").trim();
    const row = stmts.selectOrderByIdOrNumber.get(target, target);
    return row ? attachItemsToOrder({ ...row }) : null;
  },

  getPointsLedger: async (memberId) => {
    const normalized = normalizeMemberId(memberId);
    return stmts.selectLedgerByMember.all(normalized).map((row) => ({ ...row }));
  },
};
