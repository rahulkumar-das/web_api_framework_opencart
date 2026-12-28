# OpenCart Playwright Framework: Notes

A Playwright + TypeScript test framework for the [OpenCart demo site](https://naveenautomationlabs.com/opencart/), built with the Page Object Model, custom fixtures and data-driven tests. The first two sections explain the project. The rest are my revision notes: **what it is**, **the code to remember**, and an **interview line**.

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
13. [Reports](#13-reports)
14. [localStorage vs storageState](#14-localstorage-vs-storagestate)
15. [TypeScript collections](#15-typescript-collections)
16. [Objects, references and scope](#16-objects-references-and-scope)
17. [JSON vs JavaScript object](#17-json-vs-javascript-object)
18. [Project files](#18-project-files)
19. [Git basics](#19-git-basics)
20. [Errors I hit and how I fixed them](#20-errors-i-hit-and-how-i-fixed-them)

---

## 1. Setup and running tests

```bash
npm install                                  # install packages
npx playwright install                       # download the browsers
cp config/.env.example config/.env.qa        # then fill in your own values
npx playwright test                          # runs on qa by default
```

The real `config/.env.*` files are not in Git because they hold login details.

| Shortcut | What it does |
|---|---|
| `npm test` | Run all tests |
| `npm run test:headed` | Run with the browser visible |
| `npm run test:chrome` | Run the `chromium` project (Playwright's Chromium, not Google Chrome) |
| `npm run codegen` | Record actions on the register page and generate code |
| `npm run allure:report` | Build and open the Allure report (needs Java) |
| `npm run allure:clean` | Delete old Allure results and reports |

`npm run test:firefox` needs the `firefox` project in `playwright.config.ts`, which is commented out for now.

| Full command | What it does |
|---|---|
| `npx playwright test tests/web/searchpage.spec.ts` | Run one file |
| `npx playwright test -g "search results"` | Run tests whose name matches |
| `npx playwright test --list` | List tests without running them |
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
  fixtures/          pagefixtures.ts: creates page objects for the tests
  pages/             one class per page (locators + actions)
  testdata/          CSV, Excel and JSON test data
  utils/             helpers that read the test data
tests/web/           spec files (assertions live here)
playwright.config.ts
reporting-labs.config.ts      reportingLabs report settings
reporting-labs.history.json   past runs, used for its trend chart
```

| Spec file | What it covers |
|---|---|
| [loginpagefix.spec.ts](tests/web/loginpagefix.spec.ts) | Login, plus invalid logins from CSV, Excel and JSON |
| [homepagefix.spec.ts](tests/web/homepagefix.spec.ts) | Title, logout link and headings after login |
| [searchpage.spec.ts](tests/web/searchpage.spec.ts) | Result count and opening a product, driven by CSV |
| [productpage.spec.ts](tests/web/productpage.spec.ts) | Product heading, images, details and price |

`loginpage.spec.ts` and `homepage.spec.ts` are the older versions without fixtures. Their tests are skipped and kept for comparison.

`RegisterPage.ts`, `DBHelper.ts` and `createuserapi.spec.ts` are empty placeholders for now.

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

### Tags, like in Cucumber

```ts
test('header test', { tag: '@smoke' }, async ({ homePage }) => { /* ... */ });
test('images test', { tag: ['@regression', '@product'] }, async ({ homePage }) => { /* ... */ });
```

```bash
npx playwright test --grep "@smoke"                          # one tag
npx playwright test --grep "@smoke|@product"                 # either tag
npx playwright test --grep "(?=.*@smoke)(?=.*@product)"      # both tags
npx playwright test --grep-invert "@slow"                    # exclude a tag
```

> Always quote tags in PowerShell. Without quotes, `@smoke` is treated as a variable.

---

## 12. Parallel tests and workers

A **worker** is a separate process with its own browser. It runs one test at a time, so 6 workers means up to 6 tests at once.

| Setting | What it does |
|---|---|
| `fullyParallel: true` | Tests in the **same file** can also run in parallel. Without it, only different files do |
| `workers` | The maximum number of tests running at once |

```bash
npx playwright test --workers=8      # change it for one run
npx playwright test --workers=1      # one at a time, useful for debugging
```

**Default:** half the logical CPU cores, so 12 cores gives 6 workers. This config uses 1 worker on CI.

**Why not one worker per core?**
- Each worker is Node.js plus a whole browser, and the browser has several processes of its own.
- The operating system, editor and other apps need some CPU and memory too.
- Logical cores are not all full cores: one physical core can count as two.

Half is a safe default, not a rule. Time a run with 6 and 8 workers, and keep the higher number only if it is clearly faster and no test becomes flaky.

> **Interview line:** "By default Playwright uses half the logical CPU cores, because each worker runs its own browser. I adjust it based on run time and stability."

---

## 13. Reports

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

---

## 14. localStorage vs storageState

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

> This framework does not use `storageState` yet. It logs in before each test.

> **Interview line:** "I log in once, save the storageState, and reuse it, so the other tests skip the login screen."

---

## 15. TypeScript collections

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

---

## 16. Objects, references and scope

```ts
let loginPage: LoginPage;             // variable declared, undefined for now
loginPage = new LoginPage(page);      // object created in the heap, reference stored
```

- Objects live in the **heap**. A local variable holding the reference is on the **stack** in the simple model.
- A variable shared by several functions (like a file-level `let` used in `beforeEach` and tests) is kept in the heap too. This is a **closure**.
- **Shadowing:** writing `let loginPage` again inside a test creates a new variable that hides the file-level one.

---

## 17. JSON vs JavaScript object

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

---

## 18. Project files

| File | Purpose |
|---|---|
| `package.json` | The packages you **want**, usually as a range. `^1.66.1` allows newer `1.x` versions, not `2.0.0` |
| `package-lock.json` | The **exact** versions installed. Never edit by hand, always commit |
| `tsconfig.json` | TypeScript settings for the project. `"types": ["node"]` makes `process` known |
| `node_modules/` | The installed packages. Never commit |

`npm install` uses the lock file and updates it when `package.json` changes. `npm ci` installs exactly what is in the lock file, which is best for CI.

---

## 19. Git basics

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

## 20. Errors I hit and how I fixed them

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
