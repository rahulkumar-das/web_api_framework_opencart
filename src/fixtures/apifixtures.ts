
import {test as baseTest } from '@playwright/test';
import { ApiHelper } from '../api/ApiHelper';

type apiFixutres = {
    apiHelper: ApiHelper,
    httpBinApiHelper: ApiHelper,
    bookingApiHelper: ApiHelper
}

export let test = baseTest.extend<apiFixutres>({

   apiHelper: async({ request}, use) =>{
        let apiHelper = new ApiHelper(request, process.env.API_BASE_URL!)
        await use(apiHelper);
    },

    httpBinApiHelper: async({ request}, use) =>{
        let httpBinApiHelper = new ApiHelper(request, process.env.HTTP_BIN_BASE_URL!)
        await use(httpBinApiHelper);
    },

     bookingApiHelper: async({ request}, use) =>{
        let bookingApiHelper = new ApiHelper(request, process.env.BOOKING_BASE_URL!)
        await use(bookingApiHelper);
    }

});

export { expect } from '@playwright/test';