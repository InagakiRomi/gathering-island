import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import ExcelJS from 'exceljs';

// 取得目前TS檔案所在的資料夾
const scriptPath = import.meta.dirname;

// Excel資料夾路徑
const inputPath = join(scriptPath, '..', '..', 'excel-data');

// 輸出路徑
const outputPath = inputPath;

// 活動日期欄位
const gatheringDateFields = ['startTime', 'deadline', 'createdAt', 'updatedAt'];

// 參與者日期欄位
const participantDateFields = ['joinedAt'];

// 批次更新Excel日期
async function bulkUpdateDates() {
  const readline = createInterface({
    input: stdin,
    output: stdout,
  });

  const answer = await readline.question(
    '請輸入要增加或減少的年數（例如 1 或 -1）：',
  );

  readline.close();

  const years = Number(answer.trim());

  // 檢查是否為有效整數
  if (!answer.trim() || !Number.isInteger(years)) {
    throw new Error('請輸入有效的整數年數');
  }

  // 更新活動日期
  await updateExcelDates('gatherings.xlsx', gatheringDateFields, years);

  // 更新參與者日期
  await updateExcelDates('participants.xlsx', participantDateFields, years);

  console.log('Excel日期批次更新完成！');
}

await bulkUpdateDates();

// 讀取Excel、調整日期並匯出新檔案
async function updateExcelDates(
  fileName: string,
  fields: string[],
  years: number,
) {
  const workbook = new ExcelJS.Workbook();

  // 讀取Excel檔案
  await workbook.xlsx.readFile(join(inputPath, fileName));

  // 取得第一個工作表
  const worksheet = workbook.worksheets[0];

  // 儲存欄位名稱及欄位索引
  const headers: Record<string, number> = {};

  worksheet.getRow(2).eachCell((cell, colNumber) => {
    headers[cell.text.trim()] = colNumber;
  });

  // 檢查指定欄位是否存在
  for (const field of fields) {
    if (!headers[field]) {
      throw new Error(`${fileName} 找不到欄位：${field}`);
    }
  }

  // 從第三列開始更新資料
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber < 3) return;

    fields.forEach((field) => {
      const cell = row.getCell(headers[field]);
      const value = cell.value;

      // 略過空白欄位
      if (value == null || value === '') return;

      // 轉換日期
      const date =
        value instanceof Date
          ? new Date(value.getTime())
          : new Date(
              String(value).replace(' ', 'T') +
                (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(String(value))
                  ? 'Z'
                  : ''),
            );

      // 檢查日期是否有效
      if (Number.isNaN(date.getTime())) {
        throw new Error(
          `${fileName} 第 ${rowNumber} 列，欄位 ${field} 的日期無效：${value}`,
        );
      }

      // 計算目標年份
      let year = date.getUTCFullYear() + years;

      // 如果是2月29日，持續增加年份直到閏年
      if (date.getUTCMonth() === 1 && date.getUTCDate() === 29) {
        while (year % 4 !== 0 || (year % 100 === 0 && year % 400 !== 0)) {
          year++;
        }
      }

      // 更新日期年份
      date.setUTCFullYear(year);

      // 設定Excel儲存格格式為文字
      cell.numFmt = '@';

      // 將日期轉換成字串後寫入
      cell.value = date.toISOString().slice(0, 19).replace('T', ' ');
      cell.numFmt = 'yyyy-mm-dd hh:mm:ss';
    });
  });

  // 產生新的檔案名稱
  const newFileName = fileName.replace(/\.xlsx$/i, '_add_year.xlsx');

  // 匯出Excel檔案
  await workbook.xlsx.writeFile(join(outputPath, newFileName));

  console.log(`匯出成功：${newFileName}`);
}

bulkUpdateDates();
