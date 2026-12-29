

import { test, expect } from '../../src/fixtures/apifixtures';
import fs from 'fs';

const TOKEN = process.env.API_TOKEN!;
let AUTH_HEADER = {
    Authorization: `Bearer ${TOKEN}`
}

test('create a user test - SMALL payload from json file', async ({ apiHelper }) => {

    let userData = JSON.parse(fs.readFileSync('src/api/apidata/user.json', 'utf-8'));

    let newUserData = structuredClone(userData);
    newUserData.email = `rahul_${Date.now()}@open.com`;

    let postResponse = await apiHelper.post('/public/v2/users', newUserData, AUTH_HEADER);
    expect(postResponse.status).toBe(201);
    console.log(postResponse.body);

});

test('create a user test - HUGE payload from json file', async ({ httpBinApiHelper }) => {

    let productData = JSON.parse(fs.readFileSync('src/api/apidata/product.json', 'utf-8'));

    let apiHeaders = {
        "Content-Type": "application/json"
    }

    let postResponse = await httpBinApiHelper.post('/post', productData, apiHeaders);
    expect(postResponse.status).toBe(200);
    console.log(postResponse.body.json.brand.brandName);
    console.log(postResponse.body.json.tags);

});