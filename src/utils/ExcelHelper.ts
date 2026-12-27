
import XLSX from 'xlsx';
//npm install xlsx

export class ExcelHelper {

    static readExcel(filePath: string, sheetName: string): Record<string, string>[]{
      const workbook = XLSX.readFile(filePath); //read the excel
      const sheet = workbook.Sheets[sheetName]; //read the sheet in excel
      return XLSX.utils.sheet_to_json<Record<string, string>>(sheet, {defval: ""}); //<Record<string, string>> - Tells TypeScript what each row looks like

    }
}