import { test, expect } from '../../src/fixtures/apifixtures';

const TOKEN = process.env.API_TOKEN!;
let AUTH_HEADER = {
    Authorization: `Bearer ${TOKEN}`
}

let userId: number; //save from PUT and use in delete request

//used to create a test suite...grouping test cases
test.describe.serial('running e2e go rest crud api test suite', () => { //run these test cases in serial mode only

    test('GET - get all the users test', async ({ apiHelper }) => {

        let response = await apiHelper.get('/public/v2/users', AUTH_HEADER);

        expect(response.status).toBe(200);
        expect(response.body.length).toBeGreaterThan(0);
    });

    test('POST - create a user test', async ({ apiHelper }) => {

        //user data: prepare payload - JS object
        let userData = {
            "name": "Rahul API",
            "email": `rahul_${Date.now()}@open.com`,
            "gender": "male",
            "status": "active"
        }

        let response = await apiHelper.post('/public/v2/users', userData, AUTH_HEADER);
        expect(response.status).toBe(201); //201- created
        expect(response.body.name).toBe(userData.name);

        userId = response.body.id;
        console.log(`created user id: ${userId}`);

    });

        test('PUT - update a user test', async ({ apiHelper }) => {

        //user data: prepare payload - JS object
        let updatedUserData = {
            "name": "Rahul API updated",
            "email": `rahul_${Date.now()}@open.com`,
            "gender": "male",
            "status": "inactive"
        }

        let response = await apiHelper.put(`/public/v2/users/${userId}`, updatedUserData, AUTH_HEADER);
        expect(response.status).toBe(200); //200 - OK
        expect(response.body.name).toBe(updatedUserData.name);
        expect(response.body.status).toBe(updatedUserData.status);
    });

    
        test('DELETE - delete a user test', async ({ apiHelper }) => {

        let response = await apiHelper.delete(`/public/v2/users/${userId}`, AUTH_HEADER);
        expect(response.status).toBe(204); //204 
    });

});
