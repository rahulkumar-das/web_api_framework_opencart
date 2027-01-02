
//schema validation:
//ajv: node lib for schema validation
//npm install ajv

import {test, expect } from '../../src/fixtures/apifixtures';
import Ajv from 'ajv';

const TOKEN = process.env.API_TOKEN!;
let AUTH_HEADER = { Authorization: `Bearer ${TOKEN}`};

//setup the ajv:
let ajv = new Ajv();

/*
sample response
{
    "id": 8748628,
    "name": "Rahul API",
    "email": "rahul_1798562797782@open.com",
    "gender": "male",
    "status": "active"
}
*/

//define the JSON schema:
let userSchema = {
  
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "email": {
      "type": "string"
    },
    "gender": {
      "type": "string"
    },
    "status": {
      "type": "string"
    }
  },
  "required": [
    "id",
    "name",
    "email",
    "gender",
    "status"
  ]
};

let userArraySchema = {
    "type": "array",
    "items": userSchema
}

test('get a user response schema test', async({apiHelper}) =>{

    //create a user:
    let userData = {
        name: 'api schema test',
        email: `schema_${Date.now()}@open.com`,
        gender: 'male',
        status: 'active'
    };

    let postResponse = await apiHelper.post('/public/v2/users', userData, AUTH_HEADER);
    expect(postResponse.status).toBe(201);

    let userId = postResponse.body.id;
    console.log(userId);

    //get a user:
    let getResponse = await apiHelper.get(`/public/v2/users/${userId}`, AUTH_HEADER);
    expect(getResponse.status).toBe(200);

    //schema validation code: using the ajv lib:

    let validate = ajv.compile(userSchema);
    let isSchemaValid = validate(getResponse.body);

    if(!isSchemaValid) {
        console.log('Schema errors: ', validate.errors);

        //to put some logs in reports - use await test.info()
        await test.info().attach('Schema Errors', {
            body: JSON.stringify(validate.errors, null, 2),
            contentType: 'application/json'
        })
    }

    expect(isSchemaValid).toBeTruthy();

});

test('get all user response schema test', async({apiHelper}) =>{


    //get all user:
    let getResponse = await apiHelper.get(`/public/v2/users`, AUTH_HEADER);
    expect(getResponse.status).toBe(200);

    //schema validation code: using the ajv lib:
    let validate = ajv.compile(userArraySchema);
    let isSchemaValid = validate(getResponse.body);

    if(!isSchemaValid) {
        console.log('Schema errors: ', validate.errors);
    }

    expect(isSchemaValid).toBeTruthy();

});

