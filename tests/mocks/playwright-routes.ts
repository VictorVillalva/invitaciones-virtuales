import type { Page } from "@playwright/test";
import {
  syntheticAdminGuestList,
  syntheticGuestWithKids,
  syntheticUser,
} from "../fixtures/synthetic-data";

export async function mockExternalApis(
  page: Page,
  options?: {
    guestStatus?: number;
    guestData?: unknown;
    confirmStatus?: number;
    loginStatus?: number;
    adminGuests?: unknown[];
  }
) {
  const {
    guestStatus = 200,
    guestData = syntheticGuestWithKids,
    confirmStatus = 200,
    loginStatus = 200,
    adminGuests = syntheticAdminGuestList,
  } = options ?? {};

  await page.route("**/api/invitation/sign-in", async (route) => {
    if (loginStatus !== 200) {
      await route.fulfill({
        status: loginStatus,
        contentType: "application/json",
        body: JSON.stringify({ message: "Credenciales inválidas" }),
      });
      return;
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ data: syntheticUser }),
    });
  });

  await page.route("**/api/guests/invitation/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ data: { guestList: adminGuests } }),
    });
  });

  await page.route("**/api/rsvp/*", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({
        status: confirmStatus,
        contentType: "application/json",
        body: JSON.stringify({ data: { ok: confirmStatus === 200 } }),
      });
      return;
    }
    await route.fulfill({
      status: guestStatus,
      contentType: "application/json",
      body: JSON.stringify(
        guestStatus === 200 ? { data: guestData } : { error: "Invitación no disponible." }
      ),
    });
  });
}
