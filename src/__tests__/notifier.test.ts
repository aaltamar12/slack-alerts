import { sendAlert } from "../notifier";

jest.mock("@slack/web-api", () => ({
  WebClient: jest.fn().mockImplementation(() => ({
    chat: {
      postMessage: jest.fn().mockResolvedValue({ ok: true, ts: "1234567890.000001" }),
    },
  })),
}));

describe("notifier", () => {
  describe("sendAlert", () => {
    it("posts a message and returns the timestamp", async () => {
      const result = await sendAlert({
        channel: "#test",
        title: "Test alert",
        text: "Everything is fine",
        level: "info",
      });
      expect(result.ts).toBe("1234567890.000001");
    });

    it("throws when Slack API returns ok=false", async () => {
      const { WebClient } = require("@slack/web-api");
      WebClient.mockImplementationOnce(() => ({
        chat: {
          postMessage: jest.fn().mockResolvedValue({ ok: false, error: "channel_not_found" }),
        },
      }));
      await expect(
        sendAlert({ channel: "#missing", title: "t", text: "t", level: "info" })
      ).rejects.toThrow("channel_not_found");
    });
  });
});
