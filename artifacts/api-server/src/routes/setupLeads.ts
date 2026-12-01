import { ReplitConnectors } from "@replit/connectors-sdk";
import { SubmitSetupLeadBody, SubmitSetupLeadResponse } from "@workspace/api-zod";
import { Router } from "express";
import { isValidSetupContact, setupIdempotencyKey, setupMail, singleLine } from "../lib/setupLead";

const router = Router();
// Bounded, short-lived abuse counters only; never store submitted contact data.
const windows = new Map<string, { start: number; count: number }>();
const WINDOW_MS = 15 * 60 * 1000;

router.post("/setup-leads", async (req, res): Promise<void> => {
  const parsed = SubmitSetupLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please check your details and privacy consent." });
    return;
  }
  const input = parsed.data;
  const contact = input.contact.trim();
  if (singleLine(input.propertyName).length < 2 || !isValidSetupContact(contact)) {
    res.status(400).json({ error: "Enter a property name and a valid email or phone number." });
    return;
  }

  const now = Date.now();
  const ip = req.ip ?? "unknown";
  for (const [key, value] of windows) {
    if (now - value.start >= WINDOW_MS) windows.delete(key);
  }
  let entry = windows.get(ip);
  if (!entry) {
    if (windows.size >= 10000) windows.delete(windows.keys().next().value!);
    entry = { start: now, count: 0 };
    windows.set(ip, entry);
  }
  if (entry.count >= 5) {
    res.set("Retry-After", String(Math.ceil((WINDOW_MS-(now-entry.start))/1000)));
    res.status(429).json({ error: "Too many requests. Please retry in a few minutes." });
    return;
  }
  entry.count += 1;

  const from = process.env["CONTACT_FROM_EMAIL"];
  if (!from) {
    req.log.error("Assisted setup sender is not configured");
    res.status(503).json({ error: "Email temporarily unavailable. Your details have not been sent." });
    return;
  }

  const payload = setupMail({ ...input, contact }, from);
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    const send = new ReplitConnectors().proxy("resend", "/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": setupIdempotencyKey(input.requestId, payload),
      },
      body: JSON.stringify(payload),
    });
    // The connectors SDK has no AbortSignal option. A provider idempotency key
    // makes a retry safe even if its first response arrives after our timeout.
    const response = await Promise.race([
      send,
      new Promise<never>((_, reject) => {
        timeout = setTimeout(() => reject(new Error("Email timeout")), 10000);
      }),
    ]);
    const result = await response.json().catch(() => null) as { id?: string } | null;
    if (!response.ok || !result?.id) {
      req.log.error({ statusCode: response.status }, "Assisted setup email rejected");
      res.status(503).json({ error: "Unable to send. Please keep your details and try again." });
      return;
    }
    req.log.info({ messageId: result.id }, "Assisted setup email accepted");
    res.json(SubmitSetupLeadResponse.parse({ ok: true, messageId: result.id }));
  } catch {
    req.log.error("Assisted setup email could not be sent");
    res.status(503).json({ error: "Unable to send. Please keep your details and try again." });
  } finally {
    clearTimeout(timeout);
  }
});

export default router;
