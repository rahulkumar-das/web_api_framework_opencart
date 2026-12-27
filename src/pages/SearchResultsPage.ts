
import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class SearchResultsPage extends BasePage {

    //1. Private Locator
    private readonly searchResults: Locator;

    //constructor
    constructor(page: Page){
        super(page);
        this.searchResults = page.locator('div.product-layout');
    }

    //Public page action
    async getProductResultsCount(): Promise<number>{

        return await this.searchResults.count();
    }

    async selectProduct(productName: string) {

       await this.page.getByRole('link', {name: productName, exact: true}).first().click(); //dynamic locator 

    }
}
