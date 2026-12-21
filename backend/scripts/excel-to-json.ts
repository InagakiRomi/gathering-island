import { join, parse } from 'node:path';
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import ExcelJS from 'exceljs';

// 取得目前TS檔案所在的資料夾
const scriptPath = import.meta.dirname;

// Excel資料夾路徑
const inputPath = join(scriptPath, '..', '..', 'excel-data');

// 輸出路徑
const outputPath = join(scriptPath, '..', 'src/seeders/data');

async function readExcelFiles() {
  // 讀取資料夾內所有檔案
  const files = await readdir(inputPath);

  // 篩選出excel檔案
  const excelFiles = files.filter(
    (file) => file.toLowerCase().endsWith('.xlsx') && !file.startsWith('~$'),
  );

  // 建立JSON輸出資料夾
  await mkdir(outputPath, { recursive: true });

  // 讀取Excel檔案
  for (const file of excelFiles) {
    const filePath = join(inputPath, file);

    // 建立Excel工作簿物件
    const workbook = new ExcelJS.Workbook();

    // 讀取Excel檔案
    await workbook.xlsx.readFile(filePath);

    // 取得第一個工作表
    const worksheet = workbook.worksheets[0];

    // 若無工作表則跳過此檔案
    if (!worksheet) {
      console.warn(`${file} 沒有工作表`);
      continue;
    }

    // 取得第二列的欄位名稱
    const headerRow = worksheet.getRow(2);
    const headers: string[] = [];

    headerRow.eachCell((cell, colNumber) => {
      headers[colNumber] = cell.text.trim();
    });

    const rows: Record<string, ExcelJS.CellValue>[] = [];

    // 從第三列開始讀取資料
    worksheet.eachRow((row, rowNumber) => {
      // 跳過前兩列
      if (rowNumber < 3) return;

      const data: Record<string, ExcelJS.CellValue> = {};

      // 根據欄位名稱取得對應的值
      headers.forEach((header, colNumber) => {
        if (!header) return;

        data[header] = row.getCell(colNumber).value;
      });

      // 將資料加入陣列
      rows.push(data);
    });

    // 將資料陣列轉換成 JSON 字串
    const json = JSON.stringify(rows, null, 2);

    // 取得原始檔名，不包含副檔名
    const fileName = parse(file).name;

    // 組合JSON檔名
    const jsonFileName = `${fileName}.json`;

    // 組合JSON輸出路徑
    const jsonFilePath = join(outputPath, jsonFileName);

    // 寫入JSON檔案
    await writeFile(jsonFilePath, json, 'utf8');

    console.log(`${file} 轉換成功：${jsonFileName}`);
  }
}

readExcelFiles();
