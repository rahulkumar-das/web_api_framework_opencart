
import {test, expect} from '@playwright/test';
import { json } from 'node:stream/consumers';

let AUTH_TOKEN = {
    "Authorization" : `Bearer ${process.env.API_TOKEN}`
}

test('get users test', async({request}) =>{
    
   let response = await request.get(`${process.env.API_BASE_URL}/users`, {
        headers: AUTH_TOKEN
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
    for(let ele of jsonBody){
        console.log(ele.id ,'---------', ele.name);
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
})