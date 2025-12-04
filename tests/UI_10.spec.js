"use strict";
import { expect, test } from "@playwright/test";

test("Navigation", async ({ page }) => {
  await page.goto("https://rahulshettyacademy.com/AutomationPractice/");

  await page.goto("https://www.google.com/");
  await page.goBack();
  await page.goForward();
  await page.goBack();
  await page.reload();
});

test("Hidden element", async ({ page }) => {
  await page.goto("https://rahulshettyacademy.com/AutomationPractice/");

  await expect(page.locator("#displayed-text")).toBeVisible();
  await page.click("#hide-textbox");
  await expect(page.locator("#displayed-text")).toBeHidden();
});

test("Dialog popup", async ({ page }) => {
  await page.goto("https://rahulshettyacademy.com/AutomationPractice/");

  page.on("dialog", (dialog) => {
    console.log(dialog.message());
    dialog.accept();
  });
  await page.click("#confirmbtn");
});

test("Mouse hover", async ({ page }) => {
  await page.goto("https://rahulshettyacademy.com/AutomationPractice/");
  await page.locator("#mousehover").hover();
  await page.click("text=Top");
});

test("Iframe", async ({ page }) => {
  await page.goto("https://rahulshettyacademy.com/AutomationPractice/");

  //switch to iframe from normal page
  const framePage = page.frameLocator("#courses-iframe");
  // await page.pause();

  await framePage
    .locator("div[class*='hidden md'] a[href='/learning-paths']")
    .click();

  await expect(framePage.locator("h1 span.text-primary")).toHaveText(
    "Learning Journey"
  );

  // await page.pause();
  // await framePage.pause();
});
