// CreamByte backend — auth & member controller
import { memberService } from "../services/member.service.js";
import { signToken } from "../middleware/auth.middleware.js";

export const authController = {
  nextId: async (_req, res) => {
    try {
      const id = await memberService.generateNextId();
      return res.json({ id });
    } catch (error) {
      return res.status(500).json({
        error: "SERVER_ERROR",
        message: error.message || "Failed to generate Member ID.",
      });
    }
  },

  register: async (req, res) => {
    try {
      const { id, name, pin } = req.body || {};
      const member = await memberService.register({ id, name, pin });
      const token = signToken({ id: member.id, name: member.name });
      return res.status(201).json({ member, token });
    } catch (error) {
      return res.status(error.status || 400).json({
        error: error.code || "REGISTER_FAILED",
        message: error.message || "Unable to register member.",
      });
    }
  },

  login: async (req, res) => {
    try {
      const { id, pin } = req.body || {};
      const member = await memberService.authenticate({ id, pin });
      const token = signToken({ id: member.id, name: member.name });
      return res.json({ member, token });
    } catch (error) {
      if (error.retryAfterSeconds) {
        res.set("Retry-After", String(error.retryAfterSeconds));
      }
      return res.status(error.status || 401).json({
        error: error.code || "LOGIN_FAILED",
        message: error.message || "Unable to log in.",
        retryAfterSeconds: error.retryAfterSeconds,
        remainingAttempts: error.remainingAttempts,
      });
    }
  },

  verify: async (req, res) => {
    try {
      const memberId = req.user?.id;
      if (!memberId) {
        return res.status(401).json({
          error: "UNAUTHORIZED",
          message: "No authenticated member session.",
        });
      }
      const record = await memberService.findById(memberId);
      if (!record) {
        return res.status(404).json({
          error: "NO_MEMBER",
          message: "Member not found.",
        });
      }
      return res.json({ member: memberService.toPublicMember(record) });
    } catch (error) {
      return res.status(500).json({
        error: "SERVER_ERROR",
        message: error.message || "Failed to verify member session.",
      });
    }
  },

  getMember: async (req, res) => {
    try {
      const record = await memberService.findById(req.params.id);
      if (!record) {
        return res.status(404).json({
          error: "NO_MEMBER",
          message: "No member found for that ID.",
        });
      }
      const ledger = await memberService.getPointsLedger(record.id);
      return res.json({
        member: memberService.toPublicMember(record),
        ledger,
      });
    } catch (error) {
      return res.status(500).json({
        error: "SERVER_ERROR",
        message: error.message || "Failed to fetch member.",
      });
    }
  },
};
