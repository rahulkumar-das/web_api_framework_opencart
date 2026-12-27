import { Locator, Page } from '@playwright/test'

export class BasePage {

   protected readonly page: Page; //only child class can access this variable

   constructor(page: Page) {

        this.page = page; //this.local = global is the syntax
   }
    
}