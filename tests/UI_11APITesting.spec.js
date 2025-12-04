"use strict";
import { expect, test, request } from "@playwright/test";

//getting from on request under the Newtwork tab in dev tools
const loginPayload = {
  userEmail: "mali7yurt@gmail.com",
  userPassword: "test01",
};

const orderPayload = {
  orders: [{ country: "Cuba", productOrderedId: "68a961959320a140fe1ca57e" }],
};

// url for login API: https://rahulshettyacademy.com/api/ecom/auth/login getting from headers in the Network tab in dev tools

let token;
let orderId;

test.beforeAll(async () => {
  const apiContext = await request.newContext();
  const loginResponse = await apiContext.post(
    "https://rahulshettyacademy.com/api/ecom/auth/login",
    {
      data: loginPayload,
    }
  );
  expect(loginResponse.ok()).toBeTruthy();
  console.log("loginResponse.status() = " + loginResponse.status());
  //reading the response body as json

  const loginResponseJson = await loginResponse.json();
  console.log("loginResponseJson= " + loginResponseJson);
  //Json editor tool can be used to format the json response to be more readable (https://jsoneditoronline.org/)
  token = loginResponseJson.token;
  console.log("Token: " + token);

  //Product order Api call to create an order

  const responseOrder = await apiContext.post(
    "https://rahulshettyacademy.com/api/ecom/order/create-order",
    {
      data: orderPayload,
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
    }
  );

  const orderResponseJson = await responseOrder.json();
  console.log(orderResponseJson);
  orderId = await orderResponseJson.orders[0];
  console.log("Order id: " + orderId);
});

// test.beforeEach(async ({ page }) => {
//   //browser window local storage to set the token before the page loads (Ask to Developer where token, cookies or session storage to be set)
//   //key value pair to be set in the local storage
//   await page.addInitScript((value) => {
//     window.localStorage.setItem("token", value);
//   }, token);

//   await page.goto("https://rahulshettyacademy.com/client");
// });

test("Login API testing", async ({ page }) => {
  //Login Api call to get the token

  await page.addInitScript((value) => {
    //browser window local storage to set the token before the page loads
    //key value pair to be set in the local storage
    window.localStorage.setItem("token", value);
  }, token);

  await page.goto("https://rahulshettyacademy.com/client");

  const getAllfProductsLocators = page.locator("div.card-body");
  const expectedProductName = "ADIDAS ORIGINAL";

  const titlesOfProducts = page.locator("div.card-body b"); // get list of product as an locator
  await titlesOfProducts.first().waitFor(); // to wait until first product is visible

  console.log(await titlesOfProducts.first().textContent()); // get first product name as an string
  console.log(await titlesOfProducts.first().allTextContents()); // get first product name as an array of strings

  console.log(await titlesOfProducts.allTextContents()); // get all product names as an array of strings

  const count = await getAllfProductsLocators.count(); // get count of products
  for (let i = 0; i < count; i++) {
    const productName = await getAllfProductsLocators
      .nth(i)
      .locator("b")
      .textContent();
    if (productName === expectedProductName) {
      // await getAllfProductsLocators
      //   .nth(i)
      //   .locator("button.btn.w-10.rounded")
      //   .click();
      await getAllfProductsLocators.nth(i).locator("text= Add To Cart").click();
      break;
    }
  }

  await page.locator("[routerlink*='cart']").click();
  await page.locator("div.infoWrap").nth(0).waitFor();

  const prodVisible = await page
    .locator("h3:has-text('ADIDAS ORIGINAL')")
    .isVisible();

  expect(prodVisible).toBeTruthy();

  await page.getByRole("button", { name: "Checkout" }).click();

  //Entering the card details
  await page.locator("div.field input.input.txt.text-validated").clear();
  await page
    .locator("div.field input.input.txt.text-validated")
    .fill("6666 7777 8888 9999");
  await page.locator("select.input.ddl:nth-child(2)").click();

  await page.locator("select.input.ddl:nth-child(2)").selectOption("12");

  await page.locator("select.input.ddl:nth-child(3)").click();

  await page.locator("select.input.ddl:nth-child(3)").selectOption("12");

  await page
    .locator("div.field.small [type='text'][class='input txt']")
    .fill("999");

  await page
    .locator("//div[text()='Name on Card ']/..//input")
    .fill("Mali Yurt");

  await page.locator("input[name='coupon']").fill("CODE2022");

  await page.getByRole("button", { name: "Apply Coupon" }).click();

  await page.locator("[placeholder*='Country']").clear();
  await page.locator("[placeholder*='Country']").click();
  await page
    .getByPlaceholder("Select Country")
    .pressSequentially("ind", { delay: 150 });
  const dropdown = page.locator(".ta-results");
  await dropdown.waitFor();
  const optionsCount = await dropdown.locator("button").count();
  for (let i = 0; i < optionsCount; ++i) {
    const text = await dropdown.locator("button").nth(i).textContent();
    if (text === " India") {
      await dropdown.locator("button").nth(i).click();
      break;
    }
  }

  await page.locator("a:has-text('Place Order')").click();
  expect(
    await page.locator("tr td[align='center'] h1").textContent()
  ).toContain("Thankyou for the order.");

  const orderId = await page
    .locator("td.em-spacer-1 label.ng-star-inserted")
    .textContent();

  console.log("orderId = " + orderId);

  await page.locator("button", { hasText: "ORDERS" }).click();

  await page.locator("tbody").waitFor();

  const orderIds = await page.locator("tr.ng-star-inserted");
  const numOfOrderId = await orderIds.count();

  for (let i = 0; i < numOfOrderId; i++) {
    const singleOrderId = await orderIds.nth(i).locator("th").textContent();
    if (orderId.trim().includes(singleOrderId.trim())) {
      await orderIds.nth(i).locator("button.btn.btn-primary").click();
      await expect(
        page.locator("div.email-container div.col-text.-main")
      ).toContainText(singleOrderId.trim());
      break;
    }
  }
});

//Verify if order created is showing in history page
//Precondition: User should be logged in and order should be created

test("Product order API testing", async ({ page }) => {
  //Login Api call to get the token

  await page.addInitScript((value) => {
    //browser window local storage to set the token before the page loads
    //key value pair to be set in the local storage
    window.localStorage.setItem("token", value);
  }, token);

  await page.goto("https://rahulshettyacademy.com/client");

  await page.locator("button", { hasText: "ORDERS" }).click();

  await page.locator("tbody").waitFor();

  const orderIds = await page.locator("tr.ng-star-inserted");
  const numOfOrderId = await orderIds.count();
  //   await page.pause();
  for (let i = 0; i < numOfOrderId; i++) {
    const singleOrderId = await orderIds.nth(i).locator("th").textContent();
    if (orderId.trim().includes(singleOrderId.trim())) {
      await orderIds.nth(i).locator("button.btn.btn-primary").click();
      await expect(
        page.locator("div.email-container div.col-text.-main")
      ).toContainText(singleOrderId.trim());
      console.log("i = " + i);
      break;
    }
  }
});
