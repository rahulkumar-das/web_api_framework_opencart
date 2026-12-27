
import{ test as baseTest, expect} from '@playwright/test';
import { BasePage } from '../pages/BasePage';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { ProductInfoPage } from '../pages/ProductInfoPage';
import { CsvHelper } from '../utils/CSVHelper';

type pageFixtures = {

    basePage: BasePage,
    loginPage: LoginPage,
    homePage: HomePage,
    searchResultsPage: SearchResultsPage,
    productInfoPage: ProductInfoPage,
    testData: Record<string,string>[] //if you want to access csv using fixtures

};

//extend the playwright test: using baseTest.extend(): Object Inheritance

export const test = baseTest.extend<pageFixtures>({
    
    //basePage is the expression name here
    basePage: async({page}, use) => { // use is a default method and it never comes in curly braces

    let basePage = new BasePage(page);
    await use(basePage);

    },

    //loginPage is the expression name here
    loginPage: async({page}, use) => { // use is a default method and it never comes in curly braces

    let loginPage = new LoginPage(page);
    await use(loginPage);

    },

    //homePage is the expression name here
    homePage: async({page}, use) => { // use is a default method and it never comes in curly braces

    let homePage = new HomePage(page);
    await use(homePage);

    },

    searchResultsPage: async({page}, use) => {

        let searchResultsPage = new SearchResultsPage(page);
        await use(searchResultsPage);
    },

    productInfoPage: async({page}, use) =>{

        let productInfoPage = new ProductInfoPage(page);
        await use(productInfoPage);
    },

    testData: async({}, use) =>{

       let testData = CsvHelper.readCsv('src/testdata/logindata.csv');
       await use(testData);
    }

});

export{expect}

