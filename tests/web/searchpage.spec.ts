
import {test, expect } from '../../src/fixtures/pagefixtures';
import { CsvHelper } from '../../src/utils/CSVHelper';


test.beforeEach(async ({loginPage})=>{
  
    await loginPage.goToLoginPage();
    await loginPage.doLogin(process.env.APP_USERNAME!, process.env.APP_PASSWORD!);
});

//Data driven approach 1 - read data from csv file and loop the test row wise:
let productData = CsvHelper.readCsv('src/testdata/productdata.csv');

for(let row of productData){
    test(`search results count test - ${row.searchkey} - ${row.productname}`, async({homePage, searchResultsPage}) =>{

    await homePage.doSearch(row.searchkey);
    let actualResultCount = await searchResultsPage.getProductResultsCount();
    console.log(`Search results count: ${actualResultCount}`);
    expect(actualResultCount).toBe(Number(row.resultcount)); //whatever read from csv is string, so converting it to number

    });
}


for(let row of productData){
    test(`user is able to land on the product page test - ${row.searchkey} - ${row.productname}`, async({homePage, searchResultsPage, productInfoPage}) =>{

        await homePage.doSearch(row.searchkey);

        if(row.productname !== 'null'){
            await searchResultsPage.selectProduct(row.productname);
            expect(await productInfoPage.getProductHeader()).toBe(row.productname);
        } else {
            let actualResultCount = await searchResultsPage.getProductResultsCount();
            console.log(`Search results count: ${actualResultCount}`);
            expect(actualResultCount).toBe(Number(row.resultcount)); //whatever read from csv is string, so converting it to number

        }

       
        


    });
}