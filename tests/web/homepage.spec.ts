import {test, expect} from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { HomePage } from '../../src/pages/HomePage';

let loginPage: LoginPage;
let homePage: HomePage


test.beforeEach(async ({page})=>{
    loginPage = new LoginPage(page); // loginPage (ref variable in stack) & new LoginPage(page) ->object in heap
    await loginPage.goToLoginPage();
    await loginPage.doLogin(process.env.APP_USERNAME!, process.env.APP_PASSWORD!);

    homePage = new HomePage(page);
});

//skipping since we have fixture for these test cases
test.skip('home page title test', async()=>{
    expect(await homePage.getHomePageTitle()).toBe('My Account');
});

test.skip('logout link exist test', async()=>{
    expect(await homePage.isLogoutLinkExist()).toBeTruthy();
});

test.skip('home page headers exist test', async()=>{

    let allHeaders = await homePage.getHomePageHeaders();
    console.log(`Home Page headers: ${allHeaders}`);

    expect.soft(allHeaders).toHaveLength(4);
    expect.soft(allHeaders).toEqual([
        'My Account',
        'My Orders',
        'My Affiliate Account',
        'Newsletter'
    ]);

});