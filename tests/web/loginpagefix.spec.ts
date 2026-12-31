import { test, expect } from '../../src/fixtures/pagefixtures';
import { CsvHelper } from '../../src/utils/CSVHelper';
import { ExcelHelper } from '../../src/utils/ExcelHelper';
import { JsonHelper } from '../../src/utils/JSONHelper';

import * as allure from "allure-js-commons";

test.beforeEach(async ({ loginPage }) => {
    await loginPage.goToLoginPage();
});

test('login page title test', async ({ loginPage }) => {

    let actualTitle = await loginPage.getPageTitle();
    expect(actualTitle).toBe('Account Login');

});

test('forgotten pwd link exist test', async ({ loginPage }) => {
    expect(await loginPage.isForgottenPwdLinkExist()).toBeTruthy();

});


//reading values from env file
test('user is able to login with valid credentials test', async ({ loginPage, homePage }) => {

    //adding allure reporting decoration options
    await allure.suite("Login Tests");
    await allure.severity("critical");
    await allure.feature("Authentication");
    await allure.story("Valid Login");
    await allure.description("Verify user can login with valid credentials");

    await loginPage.doLogin(process.env.APP_USERNAME!, process.env.APP_PASSWORD!);
    expect.soft(await homePage.getPageTitle()).toBe('My Account');
    expect.soft(await homePage.isLogoutLinkExist()).toBeTruthy();

});


//Data driven approach 1 - read data from csv file and loop the test row wise:

let testCSVData = CsvHelper.readCsv('src/testdata/logindata.csv');

for (let row of testCSVData) {

    test(`login to app with invalid user credentials with CSV data - ${row.username} - ${row.password}`, async ({ loginPage }) => {

        await loginPage.doLogin(row.username, row.password);
        expect(await loginPage.isInvalidLoginErrorDisplayed()).toBeTruthy();

    });


}


//DD_2: read the excel data
//Excel is not encouraged
let testExcelData = ExcelHelper.readExcel('src/testdata/opencarttestdata.xlsx', 'login');
for (let row of testExcelData) {
    test(`login to app with invalid credentials with Excel Data - ${row.username} - ${row.password}`, async ({ loginPage }) => {
        await loginPage.doLogin(row.username, row.password);
        expect(await loginPage.isInvalidLoginErrorDisplayed()).toBeTruthy();
    })
}


//DD_3: read the JSON data
//smaller set of test data
let testJsonData = JsonHelper.readJson('src/testdata/logindata.json');
for (let row of testJsonData) {
    test(`login to app with invalid credentials with JSON Data - ${row.username} - ${row.password}`, async ({ loginPage }) => {
        await loginPage.doLogin(row.username, row.password);
        expect(await loginPage.isInvalidLoginErrorDisplayed()).toBeTruthy();
    })
}


//DD_4: supply the test data from fixtures: limitation: ONLY SEQUENTIAL Execution

test('login to app with invalid credentials with fixture data', async ({ loginPage, testData }) => {

    //testData is coming from fixtures page. testData is being passed one by one
    //Does not work properly, do not use
    for (let row of testData) {
        await loginPage.doLogin(row.username, row.password);
        expect(await loginPage.isInvalidLoginErrorDisplayed()).toBeTruthy();
    }

})

//common test cases:
test('logo exists on the login page', async ({basePage}) =>{

    expect(await basePage.isLogoVisible()).toBeTruthy(); //toBeVisible is a better approach that can be implement

})

test('footer count should be 16 on the login page', async ({basePage}) =>{

    expect(await basePage.getPageFootersCount()).toBe(16); //not a good way
    
})