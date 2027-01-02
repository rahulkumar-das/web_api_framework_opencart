import { defineConfig, devices } from '@playwright/test';

import dotenv from 'dotenv';
import reportingLabs from './reporting-labs.config';

//npm install dotenv
//ENV=qa npx playwright test

const ENV = process.env.ENV || 'qa'; //if someone is not passing anything to ENV then default is qa
console.log(`Running tests on Environment: ${ENV}`);
dotenv.config({path: `config/.env.${ENV}`}) // this line says that pick the values from location config/.env{variable value entered by user from CLI}

//$env:ENV='qa'; npx playwright test

//to maximize the window - ONLY FOR CHROMIUM BASED BROWSERS
const maximized = {
  viewport: null,
  deviceScaleFactor: undefined,
  launchOptions: {args: ['--start-maximized']}
};

//size for the Firefox and Webkit:
const fullHD = {
  width: 1920,
  height: 1080
};

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [

      ["list"], //list report in terminal

      ["html", { outputFolder: "reports/html-report", open: "never" }], //html report in reports/html-report
      ['reporting-labs', reportingLabs], //reportingLabs by NaveenAutomation

      ["allure-playwright", { //allure-reports in allure-results folder

      outputFolder: "allure-results",

      suiteTitle: true,

      }],
  ],
  
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    baseURL: process.env.BASE_URL, //pick the BASE_URL value from the env file passed from CLI/ Terminal

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    headless: false,
    video: 'on',
    screenshot: 'on'
  },

  /* Configure projects for major browsers */
  projects: [
     {
      name: 'api',
      testDir: './tests/api',
    },

    {
      name: 'chromium',
      testDir: './tests/web',
      use: { ...devices['Desktop Chrome'], ...maximized },
    },

    // {
    //   name: 'firefox',
    //   testDir: './tests/web',
    //   use: { ...devices['Desktop Firefox'], viewport: fullHD },
    // },

    // {
    //   name: 'webkit',
    //   use: { ...devices['Desktop Safari'], viewport: fullHD },
    // },

    /* Test against mobile viewports. */
    //  {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge', ...maximized },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome', ...maximized },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
