// tests/e2e/browser.selenium.test.js — Real browser E2E tests using Selenium WebDriver (headless Chrome)
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

process.env.NODE_ENV = 'test'; // use the in-memory test database

const app = require('../../src/app');
const Database = require('../../src/config/db');
const seedDatabase = require('../../db/seed');

describe('Selenium browser tests', () => {
  let server;
  let driver;
  let baseUrl;

  beforeAll(async () => {
    Database.getInstance();
    seedDatabase();

    // start the app on a free port
    await new Promise((resolve) => {
      server = app.listen(0, resolve);
    });
    baseUrl = `http://localhost:${server.address().port}`;

    // headless Chrome so it also runs in GitHub Actions
    const options = new chrome.Options().addArguments(
      '--headless=new',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--window-size=1280,900'
    );
    // optional: use a specific Chrome binary (e.g. CHROME_BIN=/path/to/chrome)
    if (process.env.CHROME_BIN) options.setChromeBinaryPath(process.env.CHROME_BIN);
    driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  });

  afterAll(async () => {
    if (driver) await driver.quit();
    if (server) await new Promise((resolve) => server.close(resolve));
    Database.resetInstance();
  });

  // helper: fill the login form and submit
  async function login(username, password) {
    await driver.get(`${baseUrl}/login`);
    await driver.findElement(By.css('[data-testid="input-username"]')).sendKeys(username);
    await driver.findElement(By.css('[data-testid="input-password"]')).sendKeys(password);
    await driver.findElement(By.css('[data-testid="btn-login-submit"]')).click();
  }

  it('shows an error message for a wrong password', async () => {
    await login('admin', 'wrongpassword');
    const error = await driver.wait(
      until.elementLocated(By.css('[data-testid="login-error"]')),
      5000
    );
    expect(await error.isDisplayed()).toBe(true);
  });

  it('logs in with correct credentials and opens the patients page', async () => {
    await login('admin', 'admin123');
    await driver.wait(until.urlContains('/patients'), 5000);
    expect(await driver.getCurrentUrl()).toContain('/patients');
  });

  it('registers a new patient through the form and shows it in the list', async () => {
    await driver.get(`${baseUrl}/patients/new`);
    await driver
      .findElement(By.css('[data-testid="input-patient-name"]'))
      .sendKeys('Selenium Test Patient');
    await driver.findElement(By.css('[data-testid="input-patient-phone"]')).sendKeys('01799887766');

    // date inputs depend on browser locale, so set the value directly
    const dob = await driver.findElement(By.css('[data-testid="input-patient-dob"]'));
    await driver.executeScript("arguments[0].value = '1995-03-21';", dob);

    await driver.findElement(By.css('[data-testid="btn-submit-patient"]')).click();

    await driver.wait(until.urlContains('/patients'), 5000);
    const body = await driver.findElement(By.css('body')).getText();
    expect(body).toContain('Selenium Test Patient');
  });
});
