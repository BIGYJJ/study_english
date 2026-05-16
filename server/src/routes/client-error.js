import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validation.js";
import { logger } from "../lib/logger.js";

const clientErrorSchema = z.object({
  message: z.string().min(1, "错误信息不能为空").max(2000),
  stack: z.string().max(5000).optional(),
  location: z.string().max(200).optional(),
});

const router = Router();

router.post("/", validate(clientErrorSchema), (req, res) => {
  const { message, stack, location } = req.body;

  logger.error({ location, stack }, `Client error: ${message}`);

  res.status(201).json({ ok: true });
});

export default router;
