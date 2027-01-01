import { expect, test } from "@playwright/test";

test.describe("Messages two-pane chat interface", () => {
  test("navigates grouped channels and chronological transcripts on desktop and mobile", async ({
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

    if (isMobile) {
      const channelSelect = messagesView.getByLabel("CHANNEL", { exact: true });
      await expect(channelSelect).toBeVisible();

      await channelSelect.selectOption("ch-admin-pr-zev");
      await expect(transcript).toContainText("Admin PR Chat — Zev");
      await expect(transcript).toContainText("Borant scrutiny over Katia");

      await channelSelect.selectOption("ch-external-brandon");
      await expect(transcript).toContainText("Brandon");
      await expect(transcript).toContainText("DECEASED");

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(hasOverflow).toBe(false);
    } else {
      const channelRail = messagesView.getByRole("complementary", { name: "Chat channels" });
      await expect(channelRail).toBeVisible();
      await expect(channelRail.getByRole("heading", { name: "PARTY & MANAGER", exact: true })).toBeVisible();
      await expect(channelRail.getByRole("heading", { name: "GROUP & QUEST ROOMS", exact: true })).toBeVisible();
      await expect(channelRail.getByRole("heading", { name: "DIRECT MESSAGES", exact: true })).toBeVisible();
      await expect(channelRail.getByRole("heading", { name: "ADMIN / PR", exact: true })).toBeVisible();

      // Switch to Zev Admin PR thread (unified across Floors 2 and 4)
      await channelRail.getByRole("button", { name: /Admin PR Chat — Zev/i }).click();
      await expect(transcript.getByRole("heading", { level: 2 })).toContainText(
        "Admin PR Chat — Zev",
      );
      await expect(transcript).toContainText("Borant scrutiny over Katia");

      // Switch to Brandon's deceased thread
      await channelRail.getByRole("button", { name: /Brandon/i }).click();
      await expect(transcript.getByRole("heading", { level: 2 })).toContainText("Brandon");
      await expect(transcript).toContainText("DECEASED");

      // Return to All Messages feed
      await channelRail.getByRole("button", { name: /ALL MESSAGES/i }).click();
      await expect(transcript.getByRole("heading", { level: 2 })).toContainText("All Messages");
    }
  });
});
