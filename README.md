# OpenCart Playwright Framework: Notes

A Playwright + TypeScript test framework for the [OpenCart demo site](https://naveenautomationlabs.com/opencart/), built with the Page Object Model, custom fixtures, data-driven tests and API tests. The first two sections explain the project. The rest are my revision notes: **what it is**, **the code to remember**, and an **interview line**.

---

## Contents

1. [Setup and running tests](#1-setup-and-running-tests)
2. [Framework structure](#2-framework-structure)
3. [Page Object Model](#3-page-object-model)
4. [Fixtures](#4-fixtures)
5. [Environments and dotenv](#5-environments-and-dotenv)
6. [Data-driven tests](#6-data-driven-tests)
7. [Locators](#7-locators)
8. [Waits](#8-waits)
9. [When the element is not there](#9-when-the-element-is-not-there)
10. [Assertions](#10-assertions)
11. [Grouping: describe and tags](#11-grouping-describe-and-tags)
12. [Parallel tests and workers](#12-parallel-tests-and-workers)
13. [Multi-device testing](#13-multi-device-testing)
14. [Reports](#14-reports)
15. [localStorage vs storageState](#15-localstorage-vs-storagestate)
16. [API testing](#16-api-testing)
17. [Schema validation with ajv](#17-schema-validation-with-ajv)
18. [Network interception and mocking](#18-network-interception-and-mocking)
19. [TypeScript collections](#19-typescript-collections)
20. [Objects, references and scope](#20-objects-references-and-scope)
21. [JSON vs JavaScript object](#21-json-vs-javascript-object)
22. [Project files](#22-project-files)
23. [Git basics](#23-git-basics)
24. [Errors I hit and how I fixed them](#24-errors-i-hit-and-how-i-fixed-them)
25. [Still to learn](#25-still-to-learn)

---

## 1. Setup and running tests

```bash
npm install                                  # install packages
npx playwright install                       # download the browsers
cp config/.env.example config/.env.qa        # then fill in your own values
npx playwright test                          # runs on qa by default
```

The real `config/.env.*` files are not in Git because they hold login details.

| Variable | Used for |
|---|---|
| `BASE_URL` | The website, for web tests |
| `APP_USERNAME`, `APP_PASSWORD` | Website login |
| `API_BASE_URL`, `API_TOKEN` | The users API and its Bearer token |
| `HTTP_BIN_BASE_URL` | The echo API used for the large JSON payload test |

| Shortcut | What it does |
|---|---|
| `npm test` | Run all tests |
| `npm run test:headed` | Run with the browser visible |
| `npm run test:chrome` | Run the `chromium` project (Playwright's Chromium, not Google Chrome) |
| `npm run test:firefox` | Run the `firefox` project |
| `npm run codegen` | Record actions on the register page and generate code |
| `npm run allure:report` | Build and open the Allure report (needs Java) |
| `npm run allure:clean` | Delete old Allure results and reports |

| Full command | What it does |
|---|---|
| `npx playwright test tests/web/searchpage.spec.ts` | Run one file |
| `npx playwright test --project=api` | Run only the `api` project |
| `npx playwright test -g "search results"` | Run tests whose name matches |
| `npx playwright test --list` | List tests without running them |
| `npx playwright --version` | Show the installed Playwright version |
| `npm test -- --grep "product header"` | Pass options through a shortcut: they go after `--` |

**Choosing the environment** depends on the terminal:

| Terminal | Command |
|---|---|
| PowerShell | `$env:ENV = 'stage'; npx playwright test` |
| Command Prompt | `set "ENV=stage" && npx playwright test` |
| Git Bash, Mac, Linux | `ENV=stage npx playwright test` |

> In PowerShell and Command Prompt the value stays set until you change it or close the terminal.

---

## 2. Framework structure

```
config/              one .env file per environment
src/
  api/               ApiHelper.ts (GET, POST, PUT, DELETE) and apidata/ with JSON payloads
  fixtures/          pagefixtures.ts (page objects) and apifixtures.ts (API helpers)
  pages/             one class per page (locators + actions)
  testdata/          CSV, Excel and JSON test data
  utils/             helpers that read the test data
tests/api/           API spec files
tests/web/           web spec files
playwright.config.ts
reporting-labs.config.ts      reportingLabs report settings
reporting-labs.history.json   past runs, used for its trend chart
```

| Web spec | What it covers |
|---|---|
| [loginpagefix.spec.ts](tests/web/loginpagefix.spec.ts) | Login, plus invalid logins from CSV, Excel and JSON |
| [homepagefix.spec.ts](tests/web/homepagefix.spec.ts) | Title, logout link and headings after login |
| [searchpage.spec.ts](tests/web/searchpage.spec.ts) | Result count and opening a product, driven by CSV |
| [productpage.spec.ts](tests/web/productpage.spec.ts) | Product heading, images, details and price |

| API spec | What it covers |
|---|---|
| [users.api.practice.spec.ts](tests/api/users.api.practice.spec.ts) | First version, using the `request` fixture directly |
| [users.api.group.spec.ts](tests/api/users.api.group.spec.ts) | GET, POST, PUT, DELETE in order with `describe.serial` |
| [users.api.AAA.spec.ts](tests/api/users.api.AAA.spec.ts) | Independent tests: each one creates its own user |
| [users.post.api.json.spec.ts](tests/api/users.post.api.json.spec.ts) | POST with the payload read from a JSON file |
| [users.api.schema.spec.ts](tests/api/users.api.schema.spec.ts) | Response schema validation with ajv |
| [intercept.mocking.spec.ts](tests/api/intercept.mocking.spec.ts) | Logging the network calls a page makes |

`loginpage.spec.ts` and `homepage.spec.ts` are the older versions without fixtures. Their tests are skipped and kept for comparison.

`RegisterPage.ts` and `DBHelper.ts` are empty for now. `spotify.oauth2.api.spec.ts` has no test yet, because the Spotify API needs a premium account.

---

## 3. Page Object Model

Each page is a class with **private locators**, a **constructor** that sets them, and **public actions**. Assertions stay in the tests.

```ts
export class HomePage extends BasePage {

    private readonly logoutLink: Locator;               // 1. private locators

    constructor(page: Page) {                           // 2. constructor
        super(page);                                    //    calls BasePage's constructor
        this.logoutLink = page.getByRole('link', { name: 'Logout' });
    }

    async isLogoutLinkExist(): Promise<boolean> {       // 3. public actions
        return await this.logoutLink.isVisible();
    }
}
```

- **Encapsulation:** locators are private, so tests can only use the public methods.
- **Inheritance:** every page extends `BasePage`, which holds `page`.
- `protected` means the class and its child classes can use it.

> **Interview line:** "Page classes hold locators and actions, tests hold assertions, so when the UI changes I fix one class, not every test."

---

## 4. Fixtures

A fixture creates something a test needs, hands it over, and can clean up afterwards.

### Built-in fixtures

| Testing | Fixture | What it gives you |
|---|---|---|
| Web | `browser` | The browser, shared by the tests in a worker |
| Web | `context` | A clean browser session for each test, like a new incognito window |
| Web | `page` | A tab inside that context |
| API | `request` | Sends HTTP requests (GET, POST, PUT, DELETE) without opening a browser |

- `request` has its own cookies. `page.request` shares cookies with the page, so it can use the page's login.
- `request` also uses `baseURL` from the config.

### Custom fixtures: [pagefixtures.ts](src/fixtures/pagefixtures.ts)

```ts
export const test = baseTest.extend<pageFixtures>({
    loginPage: async ({ page }, use) => {
        let loginPage = new LoginPage(page);  // setup
        await use(loginPage);                 // give it to the test and wait for the test to finish
                                              // code here runs as cleanup
    }
});
```

```ts
import { test, expect } from '../../src/fixtures/pagefixtures';   // not from '@playwright/test'

test('logout link', async ({ homePage }) => {
    expect(await homePage.isLogoutLinkExist()).toBeTruthy();
});
```

- **Export the result.** Without `export const test =`, no test can use the fixtures.
- `use` is the **second parameter**, so it is not inside the curly braces. The braces pick fixtures out of the first parameter.
- Fixtures are **lazy**: only the ones a test asks for are created.
- Within one test, all page objects share the same `page`, so a login done by `loginPage` is seen by `homePage`.

### Browser, context and page

```
Browser (Chromium)
 ├── Context 1 (test A, logged in)      own cookies and localStorage
 │     ├── Page (tab 1)
 │     └── Page (tab 2)                 shares the login with tab 1
 └── Context 2 (test B, not logged in)
```

Each test gets a **new context**, so tests don't share logins and can run in parallel. To test two users at once, create two contexts: two tabs would share one login.

### Fixture scope

| Scope | Created | Example |
|---|---|---|
| Test (default) | For each test | `loginPage`, `apiHelper` |
| `{ scope: 'worker' }` | Once per worker | A login or token shared by many tests |

**Fixtures vs hooks:** a fixture can be reused in any file, runs only when a test asks for it, and keeps setup and cleanup together. A `beforeEach` runs for every test in its file or group.

> **Interview line:** "I extend the base test with my page objects as fixtures, so tests just ask for the pages they need and never call `new`."

---

## 5. Environments and dotenv

```ts
const ENV = process.env.ENV || 'qa';              // default is qa
dotenv.config({ path: `config/.env.${ENV}` });    // loads the file into process.env
```

```
config/.env.qa  →  dotenv.config()  →  process.env.APP_USERNAME  →  doLogin(...)
```

### Why the `!` in `process.env.APP_USERNAME!`

TypeScript cannot see inside the `.env` file, so the type is `string | undefined`. The `!` says "this has a value".

| Code | Meaning |
|---|---|
| `value!` | Not null or undefined (TypeScript only, **no check at runtime**) |
| `!value` | NOT: turns true into false |
| `a !== b` | Not equal |

> **Interview line:** "Each environment has its own .env file, and I pick one with an ENV variable, so the same tests run anywhere without code changes."

---

## 6. Data-driven tests

Read the rows, then create **one test per row** in a loop:

```ts
let productData = CsvHelper.readCsv('src/testdata/productdata.csv');

for (let row of productData) {
    test(`search count - ${row.searchkey} - ${row.productname}`, async ({ homePage, searchResultsPage }) => {
        await homePage.doSearch(row.searchkey);
        expect(await searchResultsPage.getProductResultsCount()).toBe(Number(row.resultcount));
    });
}
```

| Source | Helper | Remember |
|---|---|---|
| CSV | [CSVHelper.ts](src/utils/CSVHelper.ts) | Every value is a string, so use `Number(...)` for numbers |
| Excel | [ExcelHelper.ts](src/utils/ExcelHelper.ts) | Empty cells are left out unless you pass `defval: ''`; number cells stay numbers unless you pass `raw: false` |
| JSON | [JSONHelper.ts](src/utils/JSONHelper.ts) | Must be valid JSON: double quotes, no trailing commas |

- **Titles must be unique within a file**, so put row data (or the row number) in the title.
- The loop runs while Playwright collects tests, so a wrong file path stops **every** test in that file.
- **Loop outside `test()`**, so each row is its own test. If you loop inside one test, the first failure stops the remaining rows.

### What `sheet_to_json<Record<string, string>>(sheet)` means

`Record<string, string>` is an object with string keys and string values, like `Map<String, String>` in Java. It tells TypeScript the row type. It does **not** convert the data.

> **Interview line:** "I keep test data in CSV or JSON and generate one test per row, so each row passes or fails on its own in the report."

---

## 7. Locators

A `Locator` is a **saved search, not an element**. Nothing is searched until you use it, and it looks at the page again each time.

```ts
this.headers = page.getByRole('heading', { level: 2 });   // no search yet

await this.headers.count();              // number of matches
await this.headers.allInnerTexts();      // string[] with every match's text
await this.headers.first().innerText();  // first match
await this.headers.nth(1).innerText();   // second match (starts at 0)
await this.headers.click();              // more than one match: strict mode violation
```

- `exact: true` is **case-sensitive** and matches the whole name: `Macbook Pro` does not match `MacBook Pro`.
- `listitem` is the ARIA role of an `<li>`. Filter it by text, not name:
  `page.getByRole('listitem').filter({ hasText: 'Laptops' })`

### Narrowing down with `filter()`

`filter()` is the method. `hasText` and `has` are the conditions you give it.

```ts
let cards = page.locator('.product-thumb');

cards.filter({ hasText: 'MacBook Pro' });              // cards that contain this text
cards.filter({ has: page.locator('.sale-badge') });    // cards that contain this element

await cards.filter({ hasText: 'MacBook Pro' })
    .getByRole('button', { name: 'Add to Cart' }).click();   // the button inside that card
```

- `hasText` matches **part** of the text and ignores case. For an exact match, use `has` with an `exact: true` locator.
- The opposites are `hasNotText` and `hasNot`.
- This is not the array `filter()`, which works on data, not on elements.

### Reading text

| Method | Returns |
|---|---|
| `textContent()` | All text in the HTML, including nested elements and extra spaces. Type is `string \| null` |
| `innerText()` | Text as shown on screen. Always a `string` |

> **Interview line:** "Locators are lazy and strict: they search when used, and single-element actions fail if more than one element matches."

---

## 8. Waits

| | What it is | Waits for |
|---|---|---|
| `page.waitForTimeout(3000)` | Hard pause | A fixed time. Debugging only |
| `locator.waitFor()` | Method on a locator | An element to reach a state |
| `waitUntil` | **Option** of `goto`, `reload`, `waitForURL` | A page-load stage |

### `waitFor` options

```ts
await locator.waitFor({ state: 'visible', timeout: 5000 });
```

| State | Waits until the element is |
|---|---|
| `visible` (default) | On the page and visible |
| `hidden` | Not visible, or not on the page |
| `attached` | In the HTML, even if not visible |
| `detached` | Removed from the HTML |

`waitFor` works on **one** element, so use `.first()` when the locator matches several.

### `waitUntil` options

| Value | Navigation is finished when |
|---|---|
| `commit` | The response has been received |
| `domcontentloaded` | The HTML is parsed |
| `load` (default) | Images, stylesheets and other resources have loaded |
| `networkidle` | No network activity for 500 ms (discouraged for tests) |

### Auto-waiting

Before a `click()`, Playwright checks that the element is **visible**, **stable** (not moving), **enabled** and **not covered** by something else. That is why explicit waits are rarely needed.

### `waitForSelector()` vs `toBeVisible()`

| | What it does |
|---|---|
| `page.waitForSelector('.alert')` | Only waits. Older style, now discouraged |
| `await expect(locator).toBeVisible()` | Waits **and** checks. Use this in tests |
| `await locator.waitFor()` | Only waits. Use this when there is nothing to check |

### Timeouts

```ts
timeout: 60_000,               // each test (default 30 seconds). Top level of the config, not inside use
expect: { timeout: 10_000 },   // each retrying expect (default 5 seconds)
globalTimeout: 600_000,        // the whole run (no limit by default)
```

- `timeout` is for **each test**, not for the whole `describe`. `beforeEach` and fixture setup count towards it.
- For one test: `test.setTimeout(90_000)`, or `test.slow()` for three times the normal timeout.

> **Interview line:** "Playwright waits automatically for actions and `expect`, so I only add `waitFor` before methods that don't wait, like `count()`."

---

## 9. When the element is not there

| Method | Result |
|---|---|
| `count()` | `0` immediately |
| `isVisible()` | `false` immediately |
| `allInnerTexts()` | `[]` immediately |
| `click()`, `fill()`, `innerText()`, `waitFor()` | Waits, then fails with a timeout |

- There is no null pointer error: a locator is always an object, even with no matches.
- A `0` can mean "nothing found" **or** "not loaded yet". Wait for something on the new page before counting.
- TypeScript's version of `NullPointerException` is `TypeError: Cannot read properties of undefined`.

---

## 10. Assertions

```ts
expect(count).toBe(3);                       // exact value
expect(count).toBeGreaterThan(1);            // 2 or more
expect(count).toBeGreaterThanOrEqual(1);     // 1 or more
expect(headers).toEqual(['A', 'B']);         // arrays: same values, same order
expect(message).toContain('No match');       // part of the text
expect.soft(title).toBe('My Account');       // on failure, record it and carry on

await expect(locator).toHaveText('MacBook Pro');   // retries until it passes or times out
await expect(locator).toBeVisible();
```

### A common cause of flaky tests

```ts
expect(await locator.isVisible()).toBe(true);   // checks once, right now
await expect(locator).toBeVisible();            // keeps checking for up to 5 seconds
```

> The specs here still use the first style (`expect(await ...)`). See [Still to learn](#25-still-to-learn).

> **Interview line:** "Assertions on a locator retry automatically. Assertions on a plain value check once, so I prefer locator assertions for anything on the page."

---

## 11. Grouping: describe and tags

### `test.describe`

Groups related tests. A `beforeEach` inside it applies only to that group.

```ts
test.describe('Login page', () => {          // this callback cannot be async
    test.beforeEach(async ({ loginPage }) => { await loginPage.goToLoginPage(); });
    test('title test', async ({ loginPage }) => { /* ... */ });
});
```

`describe.only` runs just that group, `describe.skip` skips it, and `describe.serial` runs its tests in order and skips the rest after a failure.

### When tests depend on each other

With `fullyParallel: true`, tests in one file can run in different workers, and **each worker has its own copy of the variables**. If POST saves `userId` and PUT needs it, PUT may see `undefined`. Two ways to solve it:

| Way | How | Used in |
|---|---|---|
| Run in order | `test.describe.serial(...)` | [users.api.group.spec.ts](tests/api/users.api.group.spec.ts) |
| Independent tests (better) | Each test creates its own data | [users.api.AAA.spec.ts](tests/api/users.api.AAA.spec.ts) |

### Running only some tests

```bash
npx playwright test tests/api/users.api.group.spec.ts --project=api --grep "POST|PUT"
```

`|` means "or". Keep the quotes, because `|` has its own meaning in the terminal. In code, `test.only(...)` does the same, but remove it before committing.

### Tags, like in Cucumber

Two ways to add a tag. Both work with `--grep`, but the `tag` option keeps the title clean:

```ts
test('update a user test', { tag: ['@sanity', '@api', '@smoke'] }, async ({ apiHelper }) => { /* ... */ });   // recommended
test('@regression get a user test', async ({ apiHelper }) => { /* ... */ });                                 // in the title
```

- One tag does not need an array: `{ tag: '@smoke' }`. The `@` is required.
- A tag on a `describe` applies to every test inside: `test.describe('users API', { tag: '@api' }, () => { ... })`.

**Run by tag:** `--grep` runs the matching tests, `--grep-invert` runs everything **except** them.

| Command | Runs |
|---|---|
| `npx playwright test --grep "@smoke"` | Tests tagged `@smoke` |
| `npx playwright test --grep-invert "@smoke"` | All tests **not** tagged `@smoke` |
| `npx playwright test --grep "@api" --grep-invert "@sanity"` | `@api` tests that are not `@sanity` |
| `npx playwright test --project=api --grep "@smoke"` | Smoke tests in the `api` project only |

**Either tag (OR):** `|` means "or", so this runs tests tagged `@smoke` **or** `@regression`:

```bash
npx playwright test --grep "@smoke|@regression"
```

**Both tags (AND):** each `(?=.*@tag)` means "this tag must be there", so this runs tests that have `@sanity` **and** `@api`, in any order:

```bash
npx playwright test --grep "(?=.*@sanity)(?=.*@api)"
```

- `-g` is the short form of `--grep`.
- It is `--grep-invert`, with a single dash before `invert`.
- Always quote tags in PowerShell. Without quotes, `@smoke` is treated as a variable.
- Add `--list --reporter=list` to see which tests match without running them.

> **Interview line:** "I tag tests as smoke, sanity or regression, run a group with `--grep`, and leave a group out with `--grep-invert`."

---

## 12. Parallel tests and workers

A **worker** is a separate process with its own browser. It runs one test at a time, so 6 workers means up to 6 tests at once.

| Setting | What it does |
|---|---|
| `fullyParallel` | Whether tests in the **same file** can also run in parallel |
| `workers` | The maximum number of tests running at once |
| `testDir` in each project | Which folder that project runs. Without it, every project runs every test |

```bash
npx playwright test --workers=8      # change it for one run
npx playwright test --workers=1      # one at a time, useful for debugging
```

### How many workers?

```ts
workers: process.env.CI ? 1 : undefined,    // CI: 1 worker. My PC: Playwright's default
```

- **`undefined` means the default: half the logical CPU cores.** 12 cores gives 6 workers.
- That is the maximum. Running only 2 tests starts only 2 workers.
- It can also be a number (`4`) or a percentage of the logical cores (`'75%'`). `--workers` in the terminal overrides the config.

**Why not one worker per core?**
- Each worker is Node.js plus a whole browser, and the browser has several processes of its own.
- The operating system, editor and other apps need some CPU and memory too.
- Logical cores are not all full cores: one physical core can count as two.

Half is a safe default, not a rule. Time a run with 6 and 8 workers, and keep the higher number only if it is clearly faster and no test becomes flaky.

### What `fullyParallel` changes

| Setting | Tests in the same file | Different files |
|---|---|---|
| `fullyParallel: true` | In parallel | In parallel |
| `fullyParallel: false` (default) | One after another | **Still in parallel** |
| `workers: 1` | One after another | One after another |

So `fullyParallel: false` does not turn off parallel running completely. To run everything one at a time, use `workers: 1`.

**Workers vs sharding:** workers run tests in parallel on one machine. Sharding (`--shard=1/3`) splits the tests across several machines.

> **Interview line:** "By default Playwright uses half the logical CPU cores, because each worker runs its own browser. I adjust it based on run time and stability."

---

## 13. Multi-device testing

Run the same tests on different screen sizes by adding one project per device in `playwright.config.ts`.

### Way 1: a built-in device (recommended)

```ts
projects: [
    { name: 'chromium', testDir: './tests/web', use: { ...devices['Desktop Chrome'] } },
    { name: 'Mobile Chrome', testDir: './tests/web', use: { ...devices['Pixel 5'] } },
    { name: 'Mobile Safari', testDir: './tests/web', use: { ...devices['iPhone 13'] } },
    { name: 'Tablet', testDir: './tests/web', use: { ...devices['iPad Mini'] } },
]
```

| Device | Viewport | Browser engine |
|---|---|---|
| `Desktop Chrome` | 1280 × 720 | Chromium |
| `Pixel 5` | 393 × 727 | Chromium |
| `iPhone 13` | 390 × 664 | WebKit |
| `iPad Mini` | 768 × 1024 | WebKit |

### Way 2: your own viewport

```ts
{
    name: 'Custom mobile',
    testDir: './tests/web',
    use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 400, height: 915 },   // after the spread, so it replaces the default size
        isMobile: true,
        hasTouch: true,
    },
}
```

For one file or `describe` only: `test.use({ viewport: { width: 400, height: 915 } })`.

### Viewport only, or a full device?

| | `viewport` only | `devices['Pixel 5']` |
|---|---|---|
| Screen size | Yes | Yes |
| Mobile user agent (the site sees a phone) | No | Yes |
| Touch, and mobile page layout (`isMobile`) | No | Yes |

A viewport on its own is enough to check a responsive layout. Use a device when the site treats phones differently.

```bash
npx playwright test --project="Mobile Chrome"     # quotes are needed because of the space
```

- Give each device project its own `testDir`, or it runs the API tests too.
- On small screens, links may move into a menu, so a test may need to open the menu first.
- `isMobile` does not work in Firefox.
- This is **emulation**, not a real phone. For real devices, use a cloud service such as BrowserStack, or Appium for native apps.

> **Interview line:** "I add a project for each device using Playwright's built-in `devices` list, so the same tests run on desktop, phone and tablet. It is emulation, so I use real devices for final checks."

---

## 14. Reports

| Report | Where | How to open it |
|---|---|---|
| List | Terminal | Shown during the run |
| Playwright HTML | `reports/html-report` | `npx playwright show-report reports/html-report` |
| reportingLabs | `reporting-labs/index.html` and `report.pdf` | Open the file. By default it opens by itself when a test fails |
| Allure | `allure-results`, then `allure-report` | `npm run allure:report` |

### Allure

Allure works in two steps: the tests write raw results, then a command builds the report. Old results stay in `allure-results` and get mixed into the next report, so clean first:

```bash
npm run allure:clean
npm test
npm run allure:report
```

Add details to a test (used in [loginpagefix.spec.ts](tests/web/loginpagefix.spec.ts)):

```ts
import * as allure from 'allure-js-commons';

await allure.severity('critical');
await allure.feature('Authentication');
await allure.story('Valid Login');
```

### reportingLabs

Settings are in [reporting-labs.config.ts](reporting-labs.config.ts). Use `meta()` to say who owns a test and how important it is (not used in the tests yet):

```ts
import { meta } from 'reporting-labs';

meta({ priority: 'P0', owner: 'name', feature: 'login' });   // inside the test
```

- Run the tests at least twice to see trends and flaky tests.
- Listing tests with `--list` also runs the reporters and can overwrite the last report. Add `--reporter=line` to avoid that.

### Taking a screenshot whenever I want

The config takes screenshots automatically (`screenshot: 'on'` or `'only-on-failure'`). To capture a **specific moment**, use `page.screenshot()`. [BasePage.ts](src/pages/BasePage.ts) has a method for it, so every page object can use it:

```ts
async takeScreenshot(name: string) {
    let screenshot = await this.page.screenshot({
        fullPage: true,                                // the whole page, not just the visible part
        path: `reports/screenshot/${name}.png`         // save it as a file
    });
    await test.info().attach(name, { body: screenshot, contentType: 'image/png' });   // show it in the report
}
```

```ts
await homePage.doSearch('macbook');
await homePage.takeScreenshot('search-results');       // in the test
```

| Part | What it does |
|---|---|
| `page.screenshot()` | Takes the picture and returns it as a `Buffer` (image data) |
| `path` | Also saves it to a file. The folder is created if needed. Leave it out if the report is enough |
| `test.info().attach()` | Adds it to the test in the report. Works only while a test is running |

- To capture one element: `await locator.screenshot({ path: 'cart.png' })`.
- Use a different name each time, because the same name **overwrites** the file. This also happens when two browsers run the same test, so add `test.info().project.name` to the file name.
- `page.screenshot()` only takes a picture. `await expect(page).toHaveScreenshot()` **compares** the page with a saved picture.

> **Interview line:** "Failures are captured automatically from the config. For a specific step I call a `takeScreenshot()` method in BasePage, which saves the image and attaches it to the report."

### Adding logs or data to the report

`console.log` is easy to miss in a long run. `test.info().attach()` puts the data inside that test in the report. Used in [users.api.schema.spec.ts](tests/api/users.api.schema.spec.ts) to show why a schema check failed:

```ts
if (!isSchemaValid) {
    await test.info().attach('Schema Errors', {              // the name shown in the report
        body: JSON.stringify(validate.errors, null, 2),      // must be text or a Buffer, not an object
        contentType: 'application/json'
    });
}
expect(isSchemaValid).toBeTruthy();                          // attach first, then assert
```

| To attach | `body` | `contentType` |
|---|---|---|
| An object, such as an API response | `JSON.stringify(obj, null, 2)` | `'application/json'` |
| A message | `'some text'` | `'text/plain'` |
| A screenshot | `await page.screenshot()` | `'image/png'` |
| A file on disk | Use `path: 'file.pdf'` instead of `body` | Worked out from the file name |

- **Attach before the `expect`.** A failed `expect` stops the test, so nothing after it runs.
- Do not forget the `await`.
- Never attach tokens or passwords, because anyone who opens the report can read them.

> **Interview line:** "I attach API responses and schema errors to the report with `test.info().attach()`, so a failure can be understood without running the test again."

---

## 15. localStorage vs storageState

- **`localStorage`** is a place **in the browser** where a website keeps key-value data.
- **`storageState`** is **Playwright's copy** of the browser's cookies and `localStorage`, saved so other tests can start logged in.

Think of a hotel room: cookies are the room key, `localStorage` is a drawer with notes, and `storageState` is a photocopy of both.

```ts
// capture: browser → file
await context1.storageState({ path: 'playwright/.auth/user.json' });

// reuse: file → browser
const context2 = await browser.newContext({ storageState: 'playwright/.auth/user.json' });

// reuse for a whole spec file
test.use({ storageState: 'playwright/.auth/user.json' });
```

- `sessionStorage` is **not** saved.
- Wait for the login to finish before capturing.
- The saved state logs you in but does not open a page, so you still need `page.goto(...)`.
- Never commit the file: it may let someone use that login.

### Logging in once, not before every test

| | Setup project | Worker fixture |
|---|---|---|
| Logins | Once per run | Once per worker |
| Where | `playwright.config.ts`, with `dependencies: ['setup']` | The fixtures file, no config change |
| Good for | One shared account | A different account for each worker |

The worker fixture version:

```ts
type LoginState = Awaited<ReturnType<BrowserContext['storageState']>>;

export const test = baseTest.extend<pageFixtures, { loginState: LoginState }>({

    loginState: [async ({ browser }, use) => {                 // once per worker
        let page = await browser.newPage({ baseURL: process.env.BASE_URL });
        let loginPage = new LoginPage(page);
        await loginPage.goToLoginPage();
        await loginPage.doLogin(process.env.APP_USERNAME!, process.env.APP_PASSWORD!);
        await expect(page).toHaveTitle('My Account');          // login finished
        let state = await page.context().storageState();       // kept in memory, no file
        await page.close();
        await use(state);
    }, { scope: 'worker' }],

    storageState: async ({ loginState }, use) => {             // every test starts logged in
        await use(loginState);
    },
});
```

Login page tests must start logged out:

```ts
test.use({ storageState: { cookies: [], origins: [] } });
```

> This framework does not use `storageState` yet. It logs in before each test.

> **Interview line:** "I log in once, save the storageState, and reuse it, so the other tests skip the login screen. For login tests I reset the state."

---

## 16. API testing

API tests use the `request` fixture, so no browser is needed.

### What you can send

```ts
let response = await request.post(`${baseURL}/public/v2/users`, {
    headers: { Authorization: `Bearer ${process.env.API_TOKEN}` },
    data: { name: 'Rahul', status: 'active' }      // a JS object: Playwright sends it as JSON
});

response.status();         // 201
await response.json();     // response body as a JS object
```

| Need | How |
|---|---|
| Headers | `headers: { ... }` |
| JSON body | `data: { ... }` |
| Form body | `form: { ... }` |
| Query params (`?status=active`) | `params: { status: 'active' }` |
| Path params (`/users/101`) | No option for this. Put it in the URL: `/users/${userId}` |

### [ApiHelper.ts](src/api/ApiHelper.ts) and [apifixtures.ts](src/fixtures/apifixtures.ts)

`ApiHelper` keeps the base URL and the four methods in one place. Each returns `{ status, body }`, except `delete`, which returns only `{ status }` because a 204 response has no body to read.

```ts
test('get a user test', async ({ apiHelper }) => {
    let user = await createUser(apiHelper);                                          // Arrange
    let response = await apiHelper.get(`/public/v2/users/${user.id}`, AUTH_HEADER);  // Act
    expect(response.status).toBe(200);                                               // Assert
    expect(response.body.id).toBe(user.id);
});
```

- **AAA** means Arrange, Act, Assert. Each test creates its own user, so tests can run in parallel and in any order.
- Using the result of one call in the next (POST gives the id, GET uses it) is called **API chaining**.
- Putting `Date.now()` in the email gives a new email each time, because the API rejects duplicates.
- `headers?` is optional: if it is not passed it is `undefined`, and Playwright ignores it. Optional parameters come after required ones.
- One helper class can serve several APIs: `apiHelper` and `httpBinApiHelper` only differ in base URL.

### Status codes and methods

| Code | Meaning | | Code | Meaning |
|---|---|---|---|---|
| 200 | OK | | 401 | Not authenticated (missing or wrong token) |
| 201 | Created | | 403 | Authenticated, but not allowed |
| 204 | Done, no body (DELETE) | | 404 | Not found |
| 400 | Bad request | | 422 | Data failed validation |

- **PUT** replaces the whole record, **PATCH** changes part of it.
- **Idempotent** means repeating the call leaves the same result. GET, PUT and DELETE are, POST is not.

### OAuth 2.0 token

The token comes back in the **response body**, not in cookies, so `storageState` does not save it. Get it once and reuse it:

```ts
let accessToken: string;

test.beforeAll(async ({ request }) => {
    let response = await request.post(tokenUrl, {
        form: {                                         // form data, not JSON
            grant_type: 'client_credentials',
            client_id: process.env.CLIENT_ID!,
            client_secret: process.env.CLIENT_SECRET!
        }
    });
    accessToken = (await response.json()).access_token;
});
```

Tokens expire, so create a new one for each run. An OAuth login done **in the browser** is different: `storageState` can save that one.

> **Interview line:** "I have an ApiHelper class for the HTTP methods, passed to tests through a fixture. Each test creates its own data, so the API tests are independent and run in parallel."

---

## 17. Schema validation with ajv

Checks the **structure and data types** of a response, not just a few values. ajv is a separate package: `npm install ajv`.

```ts
import Ajv from 'ajv';
let ajv = new Ajv();

let userSchema = {
    type: 'object',
    properties: {
        id:     { type: 'integer' },
        name:   { type: 'string' },
        email:  { type: 'string' },
        gender: { enum: ['male', 'female'] },
        status: { enum: ['active', 'inactive'] }     // only these values
    },
    required: ['id', 'name', 'email', 'gender', 'status'],
    additionalProperties: false                      // no unexpected fields
};
let userArraySchema = { type: 'array', items: userSchema };   // a list of users

let validate = ajv.compile(userSchema);
let isValid = validate(response.body);
if (!isValid) console.log(validate.errors);          // what is wrong
expect(isValid).toBeTruthy();
```

- Without `required`, a missing field still passes. Without `additionalProperties: false`, extra fields still pass.
- `format: 'email'` needs one more package, `ajv-formats`, and `addFormats(ajv)`.
- The schema can live in its own JSON file and be read with `JsonHelper.readJson()`, because `ajv.compile()` takes a JavaScript object.

> **Interview line:** "I validate the response against a JSON schema with ajv, so a missing field or a changed data type fails the test even if I don't check that field."

---

## 18. Network interception and mocking

`page.route()` catches a request **the page** is about to send. Then choose what happens to it:

| Method | What it does |
|---|---|
| `route.continue()` | Let it go to the real server |
| `route.fulfill({ ... })` | Reply with a fake response (mocking) |
| `route.abort()` | Block it, for example images |

**Log every call** (used in [intercept.mocking.spec.ts](tests/api/intercept.mocking.spec.ts)):

```ts
await page.route('**/*', async (route) => {           // **/* matches every URL
    console.log(route.request().method(), route.request().url());
    await route.continue();                           // without this, the request hangs
});
```

**Fake a server error** to check what the page shows (example, not in the project yet):

```ts
await page.route('**/api/orders', async (route) => {
    await route.fulfill({ status: 500, json: { error: 'Internal error' } });
});
await page.goto('/orders');
await expect(page.getByText('Something went wrong')).toBeVisible();
```

### Waiting for a call

```ts
let responsePromise = page.waitForResponse('**/api/orders');       // 1. start listening, no await
await page.getByRole('button', { name: 'Place Order' }).click();   // 2. do the action
let response = await responsePromise;                              // 3. get the response
expect(response.status()).toBe(201);
```

| Method | Use it to |
|---|---|
| `page.route()` | Change or fake the call |
| `page.waitForRequest()` | Check what was **sent** |
| `page.waitForResponse()` | Check what **came back** |

- Set up `page.route()` **before** the `goto()` or `click()` that sends the request.
- These only see calls made by the page, not calls made with the `request` fixture.
- A mocked test does not test the real API, so keep some tests that use it.

> **Interview line:** "I use `page.route()` with `fulfill()` to mock responses, so I can test a 500 error or an empty list without depending on the backend."

---

## 19. TypeScript collections

| Java | TypeScript | Keeps order? |
|---|---|---|
| `ArrayList<String>` | `string[]` | Yes |
| `HashMap<String, Integer>` | `Map<string, number>` | Yes, insertion order |
| `HashSet<String>` | `Set<string>` | Yes, insertion order |
| No direct match | Plain object `{}` | Yes, except number-like keys, which come first in ascending order |

```ts
const map = new Map<string, string | number>();
map.set('Brand', 'Apple');     // put()
map.get('Brand');              // 'Apple', or undefined if missing
map.has('Brand');              // containsKey()
map.size;                      // a property, no ()

for (const [key, value] of map) { console.log(key, value); }
```

[ProductInfoPage.ts](src/pages/ProductInfoPage.ts) uses a `Map` to collect the product details.

### Reading an array of objects

An API often returns an array of objects. `{ }` is an object, so use a **dot**. `[ ]` is an array, so use an **index or a loop**.

```ts
for (let user of users) { console.log(user.name); }

users[0].name;                                           // first one
users.find(u => u.name.includes('Rahul'));               // first match, or undefined
users.filter(u => u.status === 'active');                // all matches
users.map(u => u.name);                                  // one value from each: ['Rahul', ...]
```

- `for...of` gives the **values**. `for...in` gives the **keys** (`"0"`, `"1"`), so use `for...of` for arrays.
- `is not iterable` means you are looping over an object, not the array inside it, such as `body.artists`.

---

## 20. Objects, references and scope

```ts
let loginPage: LoginPage;             // variable declared, undefined for now
loginPage = new LoginPage(page);      // object created in the heap, reference stored
```

- Objects live in the **heap**. A local variable holding the reference is on the **stack** in the simple model.
- A variable shared by several functions (like a file-level `let` used in `beforeEach` and tests) is kept in the heap too. This is a **closure**.
- **Shadowing:** writing `let loginPage` again inside a test creates a new variable that hides the file-level one.

### Shallow copy and deep copy

| | Top level | Inner objects |
|---|---|---|
| `let b = a` | Shared (only the reference is copied) | Shared |
| `let b = { ...a }` (shallow) | Copied | **Shared** |
| `let b = structuredClone(a)` (deep) | Copied | Copied |

```ts
let newUserData = structuredClone(userData);            // userData from user.json stays unchanged
newUserData.email = `rahul_${Date.now()}@open.com`;
```

---

## 21. JSON vs JavaScript object

JSON is **text** for storing or sending data. A JavaScript object is a **value in memory**.

| | JSON | JavaScript object |
|---|---|---|
| Keys | Must be in double quotes | Quotes usually optional |
| Strings | Double quotes only | Single, double or backticks |
| Functions, `undefined`, comments | Not allowed | Allowed |

```ts
const user = JSON.parse('{"username": "test"}');   // text → object
user.username;                                     // 'test'

const text = JSON.stringify(user);                 // object → text
text;                                              // '{"username":"test"}'
```

> **Memory trick:** `parse` when reading, `stringify` when writing.

- **Quoted keys do not make it JSON.** `{ "name": "Rahul" }` written in a `.ts` file is still a JavaScript object. It is JSON only as a string or in a `.json` file.
- Keys with a hyphen need quotes: `{ "Content-Type": "application/json" }`.
- A JSON file already contains JSON text, so reading it needs `parse`, not `stringify`.

### Serialization and deserialization

**Serialization** turns an object into text so it can be sent or saved. **Deserialization** turns the text back into an object.

| Code | What happens |
|---|---|
| `JSON.parse(fs.readFileSync(...))` | Deserialization: file → object |
| `data: userData` in a request | Serialization: Playwright does it |
| `await response.json()` | Deserialization: response → object |

---

## 22. Project files

| File | Purpose |
|---|---|
| `package.json` | The packages you **want**, usually as a range. `^1.66.1` allows newer `1.x` versions, not `2.0.0` |
| `package-lock.json` | The **exact** versions installed. Never edit by hand, always commit |
| `tsconfig.json` | TypeScript settings for the project. `"types": ["node"]` makes `process` known |
| `node_modules/` | The installed packages. Never commit |

`npm install` uses the lock file and updates it when `package.json` changes. `npm ci` installs exactly what is in the lock file, which is best for CI.

---

## 23. Git basics

```bash
git status                           # what changed
git add .                            # stage everything that is not ignored
git commit -m "what I changed"       # save it locally
git push                             # send it to GitHub
```

- **Commit** saves on your PC. **Push** uploads it to GitHub.
- **`.gitignore`** lists what Git should skip. Here that is `node_modules`, the generated reports and the `.env` files with login details.
- It does not affect files that are already committed. To stop tracking one: `git rm --cached <file>`.
- Create the GitHub repository **empty** (no README) when you already have a project, or the first push is rejected.
- A **pull request** proposes merging one branch into another. **Merged** means the changes went in, **closed** means they did not.
- HTTPS links use your saved GitHub login. SSH links (`git@github.com:...`) need an SSH key set up first.

---

## 24. Errors I hit and how I fixed them

| Error | Cause | Fix |
|---|---|---|
| `Cannot find name 'process'` | No `tsconfig.json`, so the Node types were not loaded | Add `tsconfig.json` with `"types": ["node"]`, then restart the TS server |
| `ENV=qa` command not working | That syntax is not for PowerShell | `$env:ENV = 'qa'; npx playwright test` |
| `duplicate test title` | Same title for every row, or a title copied from another loop | Put row data and the data source in the title |
| `types 'boolean' and 'string' have no overlap` | `!row.productname === 'null'` applies `!` first, so it is always false | `row.productname !== 'null'` |
| Click times out on `Macbook Pro` | `exact: true` is case-sensitive and the site says `MacBook Pro` | Correct the test data |
| `ENOENT: no such file or directory` | Typo in the file path | Check the path passed to the helper |
| `strict mode violation` on `waitFor()` | The locator matched 4 images | `.first().waitFor()` |
| `Unsupported token ";"` in a CSS selector | Typo in the selector | `ul.list-unstyled:nth-of-type(1)` |
| `'rm' is not recognized` in an npm script | npm uses Command Prompt on Windows, which has no `rm` | Use the `rimraf` package |
| `Permission denied (publickey)` on push | SSH link, but no SSH key on this PC | Use the HTTPS link |
| An API test ran 3 times | It ran once for each project | Give each project its own `testDir` |
| `reporting-labs.history.json` still shows as changed after adding it to `.gitignore` | Git was already tracking it | `git rm --cached reporting-labs.history.json`, then commit |

---

## 25. Still to learn

- [ ] Change `expect(await ...)` to retrying assertions such as `toHaveText()` and `toHaveURL()`
- [ ] Use `storageState` in the framework
- [ ] Mock a response with `route.fulfill()`
- [ ] One test that uses the API and the UI together
- [ ] Negative API tests: missing token (401), invalid data (422)
- [ ] Delete the users that API tests create
- [ ] UI mode (`--ui`), `--debug` and the trace viewer
- [ ] Tabs, iframes, alerts, file upload and download
- [ ] GitHub Actions
