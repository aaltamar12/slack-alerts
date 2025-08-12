import { WebClient } from "@slack/web-api";

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);

export interface AlertPayload {
  level: "info" | "warning" | "error" | "success";
  title: string;
  message: string;
  fields?: Array<{ label: string; value: string }>;
  channel?: string;
}

const COLORS = { info: "#4f46e5", warning: "#f59e0b", error: "#ef4444", success: "#10b981" };

export async function sendAlert(payload: AlertPayload): Promise<void> {
  const channel = payload.channel ?? process.env.SLACK_ALERT_CHANNEL!;
  await slack.chat.postMessage({
    channel,
    attachments: [{
      color: COLORS[payload.level],
      blocks: [
        { type: "header", text: { type: "plain_text", text: payload.title } },
        { type: "section", text: { type: "mrkdwn", text: payload.message } },
        ...(payload.fields?.length
          ? [{ type: "section", fields: payload.fields.map((f) => ({ type: "mrkdwn", text: `*${f.label}*\n${f.value}` })) }]
          : []),
      ],
    }],
  });
}
