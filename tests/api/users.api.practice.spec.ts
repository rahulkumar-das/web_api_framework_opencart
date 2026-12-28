
import { test, expect } from '@playwright/test';
import { clearScreenDown } from 'node:readline';
import { json } from 'node:stream/consumers';

let AUTH_TOKEN = {
    "Authorization": `Bearer ${process.env.API_TOKEN}`
}

test('GET - get users test', async ({ request }) => {

    let response = await request.get(`${process.env.API_BASE_URL}/public/v2/users`, {
        headers: AUTH_TOKEN //supplying auth header object
    });

    expect(response.status()).toBe(200);
    console.log(response.statusText()); // prints the status code

    let jsonBody = await response.json()
    console.log(jsonBody); //always returns the JSON representation of the response

    //total users count
    console.log(`Total users count: ${jsonBody.length}`);

    //first user data
    console.log(jsonBody[0].id); //prints the id of first user
    console.log(jsonBody[0]); //prints the first user

    //last user data
    console.log(jsonBody[jsonBody.length - 1].id); //prints the id of last user
    console.log(jsonBody[jsonBody.length - 1]); //prints the last user

    //fetch user id of all user
    for (let ele of jsonBody) {
        console.log(ele.id, '---------', ele.name);
    }

    //only active users
    let activeUsers = jsonBody.filter((ele: any) => ele.status === 'active');
    console.log(activeUsers);

    //give the user where name is Rahul Desai
    let rahulUserData = jsonBody.find((ele: any) => ele.name === 'Tara Agarwal');
    console.log(rahulUserData);

    //----------------ASSERTIONS EXAMPLE--------------------------------//**
    expect(jsonBody[0].id).toBeDefined();
    expect(jsonBody[0]).toHaveProperty('email');
    expect(jsonBody[0].status).toBe('inactive')
});


test('GET - get users test with QUERY PARAMETER', async ({ request }) => {

    let response = await request.get(`${process.env.API_BASE_URL}/public/v2/users`, {
        headers: AUTH_TOKEN, //supplying auth header object
        params: {
            name: 'Rahul',
            status: 'active'
        }
    });

    expect(response.status()).toBe(200);
    console.log(response.statusText()); // prints the status code

    let jsonBody = await response.json()
    console.log(jsonBody); //always returns the JSON representation of the response
    console.log(jsonBody.length)

    
});

test('GET - get a user test', async ({ request }) => {

    let response = await request.get(`${process.env.API_BASE_URL}/public/v2/users/8331709`, {
        headers: AUTH_TOKEN //supplying auth header object
    });

    expect(response.status()).toBe(200);
    console.log(response.statusText()); // prints the status code

    let jsonBody = await response.json()
    console.log(jsonBody); //always returns the JSON representation of the response

    
});

test('POST - create a user test', async ({ request }) => {

    //user data: prepare payload - JS object
    let userData = {
        "name": "Rahul API",
        "email": `rahul_${Date.now()}@open.com`, 
        "gender": "male",
        "status": "active"
    }


    let response = await request.post(`${process.env.API_BASE_URL}/public/v2/users`, {
        headers: AUTH_TOKEN, //supplying auth header object
        data: userData //payload
    });

    console.log(response);
    console.log(response.status(), response.statusText());

    let jsonBody = await response.json();

    console.log(jsonBody);

    expect(response.status()).toBe(201);

});


test('PUT - update a user test', async ({ request }) => {

    //user data: prepare payload - JS object
    let userData = {
        "name": "Rahul API",
        "email": `rahul_${Date.now()}@open.com`, 
        "gender": "male",
        "status": "active"
    }


    let responsePOST = await request.post(`${process.env.API_BASE_URL}/public/v2/users`, {
        headers: AUTH_TOKEN, //supplying auth header object
        data: userData //payload
    });

    let jsonBody = await responsePOST.json();

    console.log(jsonBody);

    expect(responsePOST.status()).toBe(201);
    let userId = jsonBody.id;

    let responsePUT = await request.put(`${process.env.API_BASE_URL}/public/v2/users/${userId}`,{
         headers: AUTH_TOKEN, //supplying auth header object
        data: userData //payload
    })

    expect(await responsePUT.status()).toBe(200);

    let updatedJsonBody = await responsePUT.json();
    console.log(updatedJsonBody);


});

test('DELETE - update a user test', async ({ request }) => {

    //user data: prepare payload - JS object
    let userData = {
        "name": "Rahul API",
        "email": `rahul_${Date.now()}@open.com`, 
        "gender": "male",
        "status": "active"
    }


    let responsePOST = await request.post(`${process.env.API_BASE_URL}/public/v2/users`, {
        headers: AUTH_TOKEN, //supplying auth header object
        data: userData //payload
    });


    let jsonBody = await responsePOST.json();

    console.log(jsonBody);

    expect(responsePOST.status()).toBe(201);
    let userId = jsonBody.id;

    let responseDelete = await request.delete(`${process.env.API_BASE_URL}/public/v2/users/${userId}`,{
         headers: AUTH_TOKEN //supplying auth header object
    })

    expect(await responseDelete.status()).toBe(204);


});



