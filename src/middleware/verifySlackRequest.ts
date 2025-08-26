import { createHmac } from "crypto";
import { Request, Response, NextFunction } from "express";

const MAX_AGE_SECONDS = 300;

/**
 * Verify Slack request signature per official spec.
 * Without the timestamp check, an attacker could replay a valid signed request.
 */
export function verifySlackRequest(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const timestamp = req.headers["x-slack-request-timestamp"];
  const signature = req.headers["x-slack-signature"];

  if (!timestamp || !signature) {
    res.status(400).json({ error: "Missing Slack signature headers" });
    return;
  }

  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (age > MAX_AGE_SECONDS) {
    res.status(400).json({ error: "Request timestamp too old — possible replay attack" });
    return;
  }

  const baseString = `v0:${timestamp}:${(req as Request & { rawBody?: string }).rawBody ?? ""}`;
  const expected = `v0=${createHmac("sha256", process.env.SLACK_SIGNING_SECRET!)
    .update(baseString)
    .digest("hex")}`;

  if (expected !== signature) {
    res.status(401).json({ error: "Invalid signature" });
    return;
  }

  next();
}
