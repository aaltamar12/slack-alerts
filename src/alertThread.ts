import { WebClient } from "@slack/web-api";
import { createClient } from "redis";

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);
const redis = createClient({ url: process.env.REDIS_URL ?? "redis://localhost:6379" });
redis.connect().catch(console.error);

const THREAD_TTL = 60 * 60 * 6; // 6 hours

/**
 * Post a message into an existing alert thread, or start a new thread.
 * Threads are keyed by (channel, alertKey) in Redis.
 * This keeps noisy recurring alerts tidy in the Slack channel.
 */
export async function postThreaded(
  channel: string,
  alertKey: string,
  text: string
): Promise<void> {
  const key = `slack:thread:${channel}:${alertKey}`;
  const existingTs = await redis.get(key);

  const result = await slack.chat.postMessage({
    channel,
    text,
    thread_ts: existingTs ?? undefined,
  });

  if (!result.ok) throw new Error(result.error ?? "Slack API error");

  if (!existingTs && result.ts) {
    await redis.set(key, result.ts, { EX: THREAD_TTL });
  }
}
