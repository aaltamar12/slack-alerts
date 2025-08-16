# slack-alerts

Slack notifier with rich Block Kit messages, deploy notifications, and interactive slash commands.

## Setup

```bash
npm install
cp .env.example .env
```

## Environment Variables

| Variable | Description |
|---|---|
| `SLACK_BOT_TOKEN` | Slack Bot OAuth token (`xoxb-...`) |
| `SLACK_SIGNING_SECRET` | Signing secret for request verification |
| `SLACK_DEFAULT_CHANNEL` | Default channel for alerts |

## Usage

```ts
import { sendAlert } from "./src/notifier";

await sendAlert({
  channel: "#deployments",
  title: "Deploy started",
  text: "v2.4.1 deploying to production",
  level: "info",
});
```
