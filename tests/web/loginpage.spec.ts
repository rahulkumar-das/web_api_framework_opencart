
import {test, expect} from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { HomePage } from '../../src/pages/HomePage';

let loginPage: LoginPage;
let homePage: HomePage;

test.beforeEach(async({page}) => {
    loginPage = new LoginPage(page);
    await loginPage.goToLoginPage();
    homePage = new HomePage(page);
})

//skipping since we have fixture for these test cases
//all assertions here
test.skip('login page title test', async()=>{
 
    let actualTitle = await loginPage.getLoginPageTitle();
    expect(actualTitle).toBe('Account Login');

});

test.skip('forgotten pwd link exist test', async()=>{  
    expect (await loginPage.isForgottenPwdLinkExist()).toBeTruthy();

});


test.skip('user is able to login with valid credentials test', async()=>{

    await loginPage.doLogin(process.env.APP_USERNAME!, process.env.APP_PASSWORD!);
    expect.soft(await homePage.getHomePageTitle()).toBe('My Account');
    expect.soft(await homePage.isLogoutLinkExist()).toBeTruthy();

});
