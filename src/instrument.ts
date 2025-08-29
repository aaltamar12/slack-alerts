import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV ?? "development",
  tracesSampleRate: 0.1,
});

export function captureSlackError(
  err: unknown,
  context: { channel?: string; action?: string }
): void {
  Sentry.withScope((scope) => {
    if (context.channel) scope.setTag("slack.channel", context.channel);
    if (context.action) scope.setTag("slack.action", context.action);
    Sentry.captureException(err);
  });
}
