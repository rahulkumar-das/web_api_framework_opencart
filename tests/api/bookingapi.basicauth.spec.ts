

import { test, expect } from '../../src/fixtures/apifixtures'

let accessToken: string;
let header = {
    "Content-Type": "application/json"
}


test.beforeEach('generate a basic auth token', async ({ bookingApiHelper }) => {


    let creds = {
        username: process.env.BOOKING_BASIC_AUTH_USERNAME!,
        password: process.env.BOOKING_BASIC_AUTH_PASSWORD!
    }
    let authResponse = await bookingApiHelper.post('/auth', creds, header);
    expect(authResponse.status).toBe(200);
    accessToken = authResponse.body.token
    //console.log(accessToken);

});

test('booking CRUD with token test', async ({ bookingApiHelper }) => {

    //1. create a booking first
    let bookingData = {
        "firstname": "Jim",
        "lastname": "Brown",
        "totalprice": 111,
        "depositpaid": true,
        "bookingdates": {
            "checkin": "2018-01-01",
            "checkout": "2019-01-01"
        },
        "additionalneeds": "Breakfast"
    }

    let createBookingResponse = await bookingApiHelper.post('/booking', bookingData, header);
    expect(createBookingResponse.status).toBe(200);
    console.log(createBookingResponse.body);

    let bookingId = await createBookingResponse.body.bookingid;
    console.log(`Booking id =====> ${bookingId}`);

    //2.update the booking

    let bookingUpdateData = {
        "firstname": "Jim",
        "lastname": "Sharma",
        "totalprice": 111,
        "depositpaid": true,
        "bookingdates": {
            "checkin": "2018-01-01",
            "checkout": "2019-01-01"
        },
        "additionalneeds": "Lunch"
    }

    let AUTH_HEADER = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        'Cookie': `token=${accessToken}`
    }
    let updatedResponse = await bookingApiHelper.put(`/booking/${bookingId}`, bookingUpdateData, AUTH_HEADER);
    expect(updatedResponse.status).toBe(200);
    console.log(`Updated booking =====> ${updatedResponse.body.lastname}`);
    console.log('updated booking ===>', updatedResponse.body);

    //3.delete the booking: NEEDS TOKEN

   let deleteResponse = await bookingApiHelper.delete(`/booking/${bookingId}`, AUTH_HEADER);
   expect(deleteResponse.status).toBe(201)
})