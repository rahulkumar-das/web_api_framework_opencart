import { Locator, Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ProductInfoPage extends BasePage {

    //Private Locator
    private readonly header: Locator;
    private readonly productImages: Locator;
    private readonly productMetaData: Locator;
    private readonly productPriceData: Locator;
    private readonly productInfoMap: Map<string, string | number>; //declaring Map

    //constructor
    constructor(page: Page){
        super(page);
        this.header = page.getByRole('heading', {level: 1});
        this.productImages = page.locator('div#content img');
        this.productMetaData = page.locator('div#content ul.list-unstyled:nth-of-type(1) li');
        this.productPriceData = page.locator('div#content ul.list-unstyled:nth-of-type(2) li');
        this.productInfoMap = new Map<string, string | number>(); //initialize the Map
    }

    //3. public page actions:
    async getProductHeader(): Promise<string> {
        await this.header.waitFor({state: 'visible'});
        return await this.header.innerText();
    }

    async getProductImagesCount(): Promise<number> {
        await this.productImages.first().waitFor({state: 'visible'});
        return await this.productImages.count();
    }


    async getProductInfo(){

        this.productInfoMap.set('productheader', await this.getProductHeader());
        this.productInfoMap.set('productimagescount', await this.getProductImagesCount());
        await this.getProductMetaData();
        await this.getProductPriceData();

        return this.productInfoMap;
    }


    private async getProductMetaData(): Promise<void> {
       let metaData = await this.productMetaData.allInnerTexts(); //will return string[]

       for(let data of metaData){
            let meta = data.split(':');
            let meataKey = meta[0].trim();
            let metaValue = meta[1].trim();

            this.productInfoMap.set(meataKey, metaValue); //adding values in Map<string, string>()

       }
    }

    private async getProductPriceData(): Promise<void> {
     let priceData = await this.productPriceData.allInnerTexts(); //will return string[]
     let productPrice = priceData[0].trim();
     let exTaxPrice = priceData[1].split(':')[1].trim();
     this.productInfoMap.set('productprice', productPrice); //adding values in Map<string, string>()
     this.productInfoMap.set('extaxprice', exTaxPrice);

    }
}