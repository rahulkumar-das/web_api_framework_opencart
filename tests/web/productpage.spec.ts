import { test, expect } from '../../src/fixtures/pagefixtures';

test.beforeEach(async ({loginPage})=>{
  
    await loginPage.goToLoginPage();
    await loginPage.doLogin(process.env.APP_USERNAME!, process.env.APP_PASSWORD!);
});


test('product header test', async ({homePage, searchResultsPage, productInfoPage}) =>{

    await homePage.doSearch('macbook');
    await searchResultsPage.selectProduct('MacBook Pro');
    let actualHeader = await productInfoPage.getProductHeader();
    expect(actualHeader).toBe('MacBook Pro');
});

test('product images count test', async ({homePage, searchResultsPage, productInfoPage}) =>{

    await homePage.doSearch('macbook');
    await searchResultsPage.selectProduct('MacBook Pro');
    let actualImagesCount = await productInfoPage.getProductImagesCount();
    expect(actualImagesCount).toBe(4); //Hardcoded here but dont do it in actual working
});

test('product information./data count test', async ({homePage, searchResultsPage, productInfoPage}) =>{

    await homePage.doSearch('macbook');
    await searchResultsPage.selectProduct('MacBook Pro');

    let actProdInfoMap = await productInfoPage.getProductInfo();
    console.log('Actual Product Info: ', actProdInfoMap);

    expect.soft(actProdInfoMap.get('Brand')).toBe('Apple');
    expect.soft(actProdInfoMap.get('Product Code')).toBe('Product 18');
    expect.soft(actProdInfoMap.get('Reward Points')).toBe('800');
    expect.soft(actProdInfoMap.get('Availability')).toBe('Out Of Stock');

    expect.soft(actProdInfoMap.get('productprice')).toBe('$2,000.00');
    expect.soft(actProdInfoMap.get('extaxprice')).toBe('$2,000.00');
   
});