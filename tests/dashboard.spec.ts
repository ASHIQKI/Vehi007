import { test, expect, type Page } from "@playwright/test";

/** Validates and returns a non-empty numeric telemetry value from a data-testid. */
async function readNumericValue(page: Page, testId: string): Promise<number> {
  const value = page.getByTestId(testId);
  await expect(value).toBeVisible();
  const text = (await value.textContent())?.trim() ?? "";
  const parsed = Number.parseFloat(text);
  expect(Number.isFinite(parsed)).toBeTruthy();
  return parsed;
}

/** Waits until a telemetry field changes from an initial value. */
async function expectValueToChange(page: Page, testId: string, initial: string): Promise<void> {
  await expect.poll(async () => {
    const text = (await page.getByTestId(testId).textContent())?.trim() ?? "";
    return text;
  }).not.toBe(initial);
}

/** Returns trimmed text content for a data-testid element. */
async function readText(page: Page, testId: string): Promise<string> {
  const text = (await page.getByTestId(testId).textContent())?.trim() ?? "";
  expect(text.length > 0).toBeTruthy();
  return text;
}

test.describe("Vehicle telemetry dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Vehicle Telemetry" })).toBeVisible();
  });

  test.afterEach(async ({ page }, testInfo) => {
    await page.screenshot({
      path: `test-results/screenshots/${testInfo.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.png`,
      fullPage: true,
    });
    await page.context().clearCookies();
  });

  test("shows critical telemetry cards and map container on first load", async ({ page }) => {
    await expect(page.getByTestId("card-speed")).toBeVisible();
    await expect(page.getByTestId("card-fuel")).toBeVisible();
    await expect(page.getByTestId("card-temp")).toBeVisible();
    await expect(page.getByTestId("card-battery")).toBeVisible();
    await expect(page.getByTestId("map-canvas")).toBeVisible();
    await expect(page.getByTestId("alerts-card")).toBeVisible();
    await expect(page.getByTestId("gps-status")).toHaveText("GPS Locked");
  });

  test("renders telemetry values in expected numeric ranges", async ({ page }) => {
    const speed = await readNumericValue(page, "speed-value");
    const fuel = await readNumericValue(page, "fuel-value");
    const temp = await readNumericValue(page, "temp-value");
    const battery = await readNumericValue(page, "battery-value");

    expect(speed).toBeGreaterThanOrEqual(0);
    expect(speed).toBeLessThanOrEqual(140);
    expect(fuel).toBeGreaterThanOrEqual(0);
    expect(fuel).toBeLessThanOrEqual(100);
    expect(temp).toBeGreaterThanOrEqual(60);
    expect(temp).toBeLessThanOrEqual(115);
    expect(battery).toBeGreaterThanOrEqual(10.5);
    expect(battery).toBeLessThanOrEqual(14.4);
  });

  test("updates live telemetry values after refresh interval", async ({ page }) => {
    const initialSpeed = (await page.getByTestId("speed-value").textContent())?.trim() ?? "";
    const initialCoords = (await page.getByTestId("coords-value").textContent())?.trim() ?? "";

    await expectValueToChange(page, "speed-value", initialSpeed);
    await expectValueToChange(page, "coords-value", initialCoords);
    await expect(page.getByTestId("last-sync")).toHaveText("Last updated just now");
  });

  test("shows secondary telemetry cards with valid odometer, trip, tire, and engine values", async ({ page }) => {
    const odometer = await readNumericValue(page, "odometer-value");
    const trip = await readNumericValue(page, "trip-value");
    const tire = await readNumericValue(page, "tire-value");
    const engineStatus = await readText(page, "engine-status");

    expect(odometer).toBeGreaterThan(0);
    expect(trip).toBeGreaterThanOrEqual(0);
    expect(tire).toBeGreaterThanOrEqual(20);
    expect(tire).toBeLessThanOrEqual(40);
    expect(["Idle", "Driving"]).toContain(engineStatus);
  });

  test("renders formatted location and fuel range telemetry", async ({ page }) => {
    const coords = await readText(page, "coords-value");
    const range = await readText(page, "fuel-range");

    expect(coords).toMatch(/^-?\d+\.\d{5},\s-?\d+\.\d{5}$/);
    expect(range).toMatch(/^\d+ km range$/);
    await expect(page.getByTestId("alerts-list")).toBeVisible();
  });
});
