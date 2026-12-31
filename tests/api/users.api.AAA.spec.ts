import { StatusCode } from '../../src/api/statusCodes';
import { ENDPOINTS } from '../../src/api/endpoints';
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

   let response = await apiHelper.post(ENDPOINTS.GOREST.USERS, userData, AUTH_HEADER);
           expect(response.status).toBe(StatusCode.CREATED); //201- created
           return response.body;


}

test('@smoke @api get a user with query params test', async({apiHelper}) =>{

    //building queryParams Record<string, string>
   let userQueryParams = {
    name: 'Rahul',
    status: 'active'
   }

   //2.get the user
   let response = await apiHelper.get(ENDPOINTS.GOREST.USERS, AUTH_HEADER, userQueryParams); //use the above user id here and fetch it
   expect(response.status).toBe(StatusCode.OK);
   console.log(response.body);
})

//Test case 1: Get a user + assertion
//POST -- userid ---> GET /userid -- verify
//AAA

test('@regression get a user test', async({apiHelper}) =>{
    
    //1.create a user
   let userBody = await createUser(apiHelper);

   //2.get the user
   let response = await apiHelper.get(`${ENDPOINTS.GOREST.USERS}/${userBody.id}`, AUTH_HEADER); //use the above user id here and fetch it
   expect(response.status).toBe(StatusCode.OK);
   expect(response.body.id).toBe(userBody.id);

})

//Test case 2: update the user
//POST -- userid -- update the user -- GET /userId -- verify


test('update a user test', {tag: ['@sanity', '@api', '@smoke']} ,async({apiHelper}) =>{

     let updatedUserData = {
            "name": "Rahul API",
            "email": `rahul_${Date.now()}@open.com`,
            "gender": "male",
            "status": "inactive"
        }
    
    //1.create a user
   let userBody = await createUser(apiHelper);

   //2.update the user
   let putResponse = await apiHelper.put(`${ENDPOINTS.GOREST.USERS}/${userBody.id}`,updatedUserData, AUTH_HEADER );
   expect(putResponse.status).toBe(StatusCode.OK);
   expect(putResponse.body.name).toBe(updatedUserData.name);
   expect(putResponse.body.status).toBe(updatedUserData.status);


   //3. get the same user
   let getResponse = await apiHelper.get(`${ENDPOINTS.GOREST.USERS}/${userBody.id}`, AUTH_HEADER); //use the above user id here and fetch it
   expect(getResponse.status).toBe(StatusCode.OK);
   expect(getResponse.body.id).toBe(userBody.id);
expect(getResponse.body.status).toBe(updatedUserData.status);

});

//TC3 - Delete a user

test('delete a user test', async({apiHelper}) =>{
    
    //1.create a user
   let userBody = await createUser(apiHelper);

   //2.delete the user
   let deleteResponse = await apiHelper.delete(`${ENDPOINTS.GOREST.USERS}/${userBody.id}`, AUTH_HEADER );
   expect(deleteResponse.status).toBe(StatusCode.NO_CONTENT);


   //3. get the same user
   let getResponse = await apiHelper.get(`${ENDPOINTS.GOREST.USERS}/${userBody.id}`, AUTH_HEADER); //use the above user id here and fetch it
   expect(getResponse.status).toBe(StatusCode.NOT_FOUND);
   expect(getResponse.body.message).toBe('Resource not found');

});