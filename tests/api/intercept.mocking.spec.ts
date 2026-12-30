
import {test, expect} from '@playwright/test';

//Interception:: intercept the network calls and log them

// we dont use much in practical world
//** = match all the URLs...

test('intercept and log api network calls', async({page}) =>{

    await page.route('**/*', async(route) =>{
        console.log(route.request().method(), route.request().url());
        await route.continue();
    });

    //navigate the web page:
    await page.goto('https://naveenautomationlabs.com/opencart/index.php?route=common/home');
});

test('mock api test with JSON data', async({page}) =>{

    let fakeProducts = [
        { name: 'Fake MacBook Pro',
          price: '$599'
        }, 
        {
          name: 'Fake iPhone',
          price: '$999'
        }
    ];

    await page.route('**/index.php?route=product/search&search=macbook', async(route) =>{
        await route.fulfill({ //used for mocking
            status:200,
            contentType: 'application/json',
            body: JSON.stringify(fakeProducts)
        });
    })

    await page.goto('https://naveenautomationlabs.com/opencart/index.php?route=product/search&search=macbook');
    /*
    when the code navigates to above url then do the mocking done above
    */

    await page.pause();


})

test('mock api test with Fake HTML data', async({page}) =>{


    await page.route('**/index.php?route=product/search&search=macbook', async(route) =>{
        await route.fulfill({ //used for mocking
            status:200,
            contentType: 'text/html',
            body: `  <html>
            <head><title>Fake Search</title></head>
            <body>
                <h1>Search - macbook</h1>

                <div class="product-layout">
                    <h4><a href="#">Fake MacBook Pro</a></h4>
                    <p class="price">$599.00</p>
                </div>

                <div class="product-layout">
                    <h4><a href="#">Fake iPhone</a></h4>
                    <p class="price">$999.00</p>
                </div>
            </body>
        </html>`
        });
    })

    await page.goto('https://naveenautomationlabs.com/opencart/index.php?route=product/search&search=macbook');
    /*
    when the code navigates to above url then do the mocking done above
    */

    await page.pause();


})