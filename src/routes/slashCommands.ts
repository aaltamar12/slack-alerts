import { App } from "@slack/bolt";

export function registerSlashCommands(app: App): void {
  app.command("/deploy", async ({ command, ack, respond }) => {
    await ack();
    const [env, version] = command.text.trim().split(" ");
    if (!env || !version) { await respond("Usage: /deploy <env> <version>"); return; }
    await respond({
      response_type: "in_channel",
      blocks: [
        { type: "section", text: { type: "mrkdwn", text: `Deploying *${version}* to *${env}*…` } },
        { type: "actions", elements: [
          { type: "button", text: { type: "plain_text", text: "Confirm" }, style: "primary", value: JSON.stringify({ env, version }), action_id: "confirm_deploy" },
          { type: "button", text: { type: "plain_text", text: "Cancel" }, style: "danger", action_id: "cancel_deploy" },
        ]},
      ],
    });
  });
  app.action("confirm_deploy", async ({ ack, respond }) => { await ack(); await respond("Deploy confirmed!"); });
  app.action("cancel_deploy", async ({ ack, respond }) => { await ack(); await respond("Deploy cancelled."); });
}
