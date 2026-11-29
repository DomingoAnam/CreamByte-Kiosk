// CreamByte backend — API routes
import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { memberService } from "../services/member.service.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "creambyte-backend" });
});

apiRouter.get("/menu", async (_req, res) => {
  const options = await memberService.getMenu();
  res.json({ options });
});

// Auth routes
apiRouter.get("/auth/next-id", authController.nextId);
apiRouter.post("/auth/register", authController.register);
apiRouter.post("/auth/login", authController.login);
apiRouter.get("/auth/me", authMiddleware.verifyToken, authController.verify);
apiRouter.get("/auth/verify", authMiddleware.verifyToken, authController.verify);

// Member profile & points ledger
apiRouter.get("/members/:id", authController.getMember);

// Order routes
apiRouter.post("/orders", authMiddleware.optionalAuth, async (req, res) => {
  try {
    const {
      orderType,
      items,
      memberId,
      redeemedPoints,
      paymentMethod,
    } = req.body || {};

    const resolvedMemberId =
      memberId !== undefined ? memberId : req.user?.id || null;

    const result = await memberService.createOrder({
      orderType,
      items,
      memberId: resolvedMemberId,
      redeemedPoints,
      paymentMethod,
    });

    return res.status(201).json(result);
  } catch (error) {
    return res.status(error.status || 400).json({
      error: error.code || "ORDER_FAILED",
      message: error.message || "Unable to complete order.",
    });
  }
});

apiRouter.get("/orders", authMiddleware.optionalAuth, async (req, res) => {
  try {
    const memberId = req.query.memberId || null;
    const orders = await memberService.listOrders({ memberId });
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({
      error: "SERVER_ERROR",
      message: error.message || "Failed to list orders.",
    });
  }
});

apiRouter.get("/orders/:id", async (req, res) => {
  try {
    const order = await memberService.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({
        error: "ORDER_NOT_FOUND",
        message: "Order not found.",
      });
    }
    return res.json({ order });
  } catch (error) {
    return res.status(500).json({
      error: "SERVER_ERROR",
      message: error.message || "Failed to fetch order.",
    });
  }
});

export default apiRouter;
