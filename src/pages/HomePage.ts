import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";


export class HomePage extends BasePage {

    //1.private Locators
    private readonly logoutLink: Locator;
    private readonly headers: Locator;
    //private readonly searchBox: Locator; -- coming from BasePage as per update made on 12/31 to aggerate common locators there
    //private readonly searchIcon: Locator;-- coming from BasePage as per update made on 12/31 to aggerate common locators there

    //2.constructor of the page class: init these locators:
    constructor(page: Page) {
        super(page);
        this.logoutLink = page.getByRole('link', { name: 'Logout' });
        this.headers = page.getByRole('heading', { level: 2 });
        // this.searchBox = page.getByRole('textbox', {name: 'Search'});
        //this.searchIcon = page.locator('#search button');
    }

    //3. Public Page Actions(methods - Behaviour/ functionality): OOPs - Encapsulation

    // async getHomePageTitle(): Promise<string> {
    //     let title = await this.page.title();
    //     console.log(`Home Page title is: ${title}`);
    //     return title;
    // }

    async isLogoutLinkExist(): Promise<boolean> {
        return await this.logoutLink.isVisible();
    }

    async getHomePageHeaders(): Promise<string[]> {
        return await this.headers.allInnerTexts();
    }

    async doSearch(searchKey: string) {
        console.log(`The search is: ${searchKey}`);
        await this.searchBox.fill(searchKey);
        await this.searchIcon.click();
    }



}