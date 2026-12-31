import { Locator, Page } from '@playwright/test'
import { BasePage } from './BasePage';

//all actions here
export class LoginPage extends BasePage {

    //1.private Locators

    private readonly emailId: Locator;
    private readonly password: Locator;
    private readonly loginBtn: Locator;
    private readonly forgottenPassword: Locator;
    private readonly loginErrorMessage: Locator;


    //2.constructor of the page class: init these locators:

    constructor(page: Page){
        super(page);
        this.emailId = page.getByRole('textbox', {name: 'E-Mail Address'});
        this.password = page.getByRole('textbox', {name: 'Password'});
        this.loginBtn = page.getByRole('button', {name: 'Login'});
        this.forgottenPassword = page.getByRole('link', {name: 'Forgotten Password'}).first();
        this.loginErrorMessage = page.locator('div.alert.alert-danger.alert-dismissible');

    }

    //3. Public Page Actions(methods - Behaviour/ functionality): OOPs - Encapsulation

    async goToLoginPage(): Promise<void> {
        await this.page.goto('opencart/index.php?route=account/login'); //baseURL is set from playwright.config.ts
    }

    // async getLoginPageTitle(): Promise<string>{
    //    let title= await this.page.title();
    //    console.log(`Login Page title is: ${title}`);
    //    return title;
    // }

    async isForgottenPwdLinkExist(): Promise<boolean> {
        return await this.forgottenPassword.isVisible();
    }


    async doLogin(username: string, password: string): Promise<void> {

        console.log(`app user creds: ${username} - ${password}`);
        await this.emailId.fill(username);
        await this.password.fill(password);
        await this.loginBtn.click();
        
    }

    async isInvalidLoginErrorDisplayed(): Promise<boolean> {

        await this.loginErrorMessage.waitFor({state: 'visible'});
        return await this.loginErrorMessage.isVisible();

    }

}