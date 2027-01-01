import { expect, test } from "@playwright/test";

test.describe("Messages thread-first shadcn-chat interface", () => {
  test("navigates grouped channels and renders chat bubbles on desktop and mobile", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/crawler-command-interface/");
    const nav = page.getByRole("navigation", { name: "Main Navigation" });
    await nav.getByRole("button", { name: /^MESSAGES\b/ }).click();

    const messagesView = page.getByTestId("messages-view");
    await expect(messagesView).toBeVisible();
    await expect(messagesView.getByRole("heading", { level: 1, name: "MESSAGES" })).toBeVisible();

    const transcript = page.getByTestId("messages-transcript");
    await expect(transcript).toBeVisible();

    // Thread-first default opens directly on Party Chat (no redundant "Party Chat —" prefix)
    await expect(transcript.getByRole("heading", { level: 2 })).toContainText(
      "The Royal Court of Princess Donut",
    );
    await expect(transcript).toContainText("→ Mordecai (Manager)");

    if (isMobile) {
      const channelSelect = messagesView.getByLabel("CHANNEL", { exact: true });
      await expect(channelSelect).toBeVisible();

      await channelSelect.selectOption("ch-admin-pr-zev");
      await expect(transcript.getByRole("heading", { level: 2 })).toContainText(
        "Zev (Borant Outreach)",
      );
      await expect(transcript).toContainText("Borant scrutiny over Katia");

      await channelSelect.selectOption("ch-external-brandon");
      await expect(transcript.getByRole("heading", { level: 2 })).toContainText("Brandon");
      await expect(transcript).toContainText("DECEASED");

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);
    } else {
      const channelRail = messagesView.getByRole("complementary", { name: "Chat channels" });
      await expect(channelRail).toBeVisible();
      // No redundant "ALL MESSAGES" item in the channel rail
      await expect(channelRail.getByRole("button", { name: /ALL MESSAGES/i })).toHaveCount(0);
      await expect(
        channelRail.getByRole("heading", { name: "PARTY & MANAGER", exact: true }),
      ).toBeVisible();
      await expect(
        channelRail.getByRole("heading", { name: "GROUP & QUEST ROOMS", exact: true }),
      ).toBeVisible();
      await expect(
        channelRail.getByRole("heading", { name: "DIRECT MESSAGES", exact: true }),
      ).toBeVisible();
      await expect(
        channelRail.getByRole("heading", { name: "ADMIN / PR", exact: true }),
      ).toBeVisible();

      // Switch to Zev Admin PR thread (clean prefix-free label)
      await channelRail.getByRole("button", { name: /Zev \(Borant Outreach\)/i }).click();
      await expect(transcript.getByRole("heading", { level: 2 })).toContainText(
        "Zev (Borant Outreach)",
      );
      await expect(transcript).toContainText("Borant scrutiny over Katia");

      // Switch to Brandon's deceased thread
      await channelRail.getByRole("button", { name: /Brandon/i }).click();
      await expect(transcript.getByRole("heading", { level: 2 })).toContainText("Brandon");
      await expect(transcript).toContainText("DECEASED");
      await expect(transcript).toContainText("archived final thread");

      // Top-right category filter narrows rail and auto-selects first matching thread
      const filterGroup = messagesView.getByRole("group", {
        name: "Filter messages by channel type",
      });
      await filterGroup.getByRole("button", { name: /^ADMIN \/ PR/i }).click();
      await expect(transcript.getByRole("heading", { level: 2 })).toContainText(
        "Zev (Borant Outreach)",
      );
    }
  });
});
