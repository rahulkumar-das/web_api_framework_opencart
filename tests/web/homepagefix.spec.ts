import { test, expect } from '../../src/fixtures/pagefixtures';

test.beforeEach(async ({loginPage, page})=>{
  
    await loginPage.goToLoginPage();
    await loginPage.takeScreenshot(`loginPage_${Date.now()}`)
    await loginPage.doLogin(process.env.APP_USERNAME!, process.env.APP_PASSWORD!);
    await expect(page).toHaveTitle('My Account');  
      await loginPage.takeScreenshot(`homePage_${Date.now()}`)
});

test('home page title test', async({basePage})=>{
    expect(await basePage.getPageTitle()).toBe('My Account');
});

test('logout link exist test', async({homePage})=>{
    expect(await homePage.isLogoutLinkExist()).toBeTruthy();
});

test('home page headers exist test', async({homePage})=>{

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


//common test cases:
test('logo exists on the home page', async ({basePage}) =>{

    expect(await basePage.isLogoVisible()).toBeTruthy(); //toBeVisible is a better approach that can be implement

})

test('footer count should be 16 on the home page', async ({basePage}) =>{


    expect(await basePage.getPageFootersCount()).toBe(16); //not a good way
    
})