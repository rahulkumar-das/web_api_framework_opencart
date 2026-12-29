import { test, expect } from '../../src/fixtures/apifixtures';

const TOKEN = process.env.API_TOKEN!;
let AUTH_HEADER = {
    Authorization: `Bearer ${TOKEN}`
}

//helper generic function: create a fresh user -- use this method to run the test in parallel mode
async function createUser(apiHelper: any){

     //user data: prepare payload - JS object
    let userData = {
            "name": "Rahul API",
            "email": `rahul_${Date.now()}@open.com`,
            "gender": "male",
            "status": "active"
    }

   let response = await apiHelper.post('/public/v2/users', userData, AUTH_HEADER);
           expect(response.status).toBe(201); //201- created
           return response.body;


}

test('get a user with query params test', async({apiHelper}) =>{

    //building queryParams Record<string, string>
   let userQueryParams = {
    name: 'Rahul',
    status: 'active'
   }

   //2.get the user
   let response = await apiHelper.get(`/public/v2/users/`, AUTH_HEADER, userQueryParams); //use the above user id here and fetch it
   expect(response.status).toBe(200);
   console.log(response.body);
})

//Test case 1: Get a user + assertion
//POST -- userid ---> GET /userid -- verify
//AAA

test('get a user test', async({apiHelper}) =>{
    
    //1.create a user
   let userBody = await createUser(apiHelper);

   //2.get the user
   let response = await apiHelper.get(`/public/v2/users/${userBody.id}`, AUTH_HEADER); //use the above user id here and fetch it
   expect(response.status).toBe(200);
   expect(response.body.id).toBe(userBody.id);

})

//Test case 2: update the user
//POST -- userid -- update the user -- GET /userId -- verify


test('update a user test', async({apiHelper}) =>{

     let updatedUserData = {
            "name": "Rahul API",
            "email": `rahul_${Date.now()}@open.com`,
            "gender": "male",
            "status": "inactive"
        }
    
    //1.create a user
   let userBody = await createUser(apiHelper);

   //2.update the user
   let putResponse = await apiHelper.put(`/public/v2/users/${userBody.id}`,updatedUserData, AUTH_HEADER );
   expect(putResponse.status).toBe(200);
   expect(putResponse.body.name).toBe(updatedUserData.name);
   expect(putResponse.body.status).toBe(updatedUserData.status);


   //3. get the same user
   let getResponse = await apiHelper.get(`/public/v2/users/${userBody.id}`, AUTH_HEADER); //use the above user id here and fetch it
   expect(getResponse.status).toBe(200);
   expect(getResponse.body.id).toBe(userBody.id);
expect(getResponse.body.status).toBe(updatedUserData.status);

});

//TC3 - Delete a user

test('delete a user test', async({apiHelper}) =>{
    
    //1.create a user
   let userBody = await createUser(apiHelper);

   //2.delete the user
   let deleteResponse = await apiHelper.delete(`/public/v2/users/${userBody.id}`, AUTH_HEADER );
   expect(deleteResponse.status).toBe(204);


   //3. get the same user
   let getResponse = await apiHelper.get(`/public/v2/users/${userBody.id}`, AUTH_HEADER); //use the above user id here and fetch it
   expect(getResponse.status).toBe(404);
   expect(getResponse.body.message).toBe('Resource not found');

});