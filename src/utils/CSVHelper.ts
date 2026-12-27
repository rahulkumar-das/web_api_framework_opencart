
//npm install csv-parse

import fs from 'fs';
import { parse } from 'csv-parse/sync';

export class CsvHelper {

    //Record is similar to HashMap in Java - key and value pair
    static readCsv(filePath: string): Record<string, string>[] {

        //readFileSync method so that reading is done in sync manner and does not gets locked out when other program is reading
        return parse(fs.readFileSync(filePath, 'utf-8'), {
            columns: true, //first row will always be column header
            skip_empty_lines: true, //if any empty lines, skip it
            trim: true, // remove any whitespaces
            relax_column_count: true //if any column value is missing, then its ok. RELAX
        }) as Record<string, string>[]; 

    }

}