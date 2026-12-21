import { Transform } from 'class-transformer';

/** 將查詢字串轉換為布林值 */
export function ToBoolean() {
  return Transform(({ obj, key }) => {
    const value: unknown = obj[key];

    if (value === 'true') return true;
    if (value === 'false') return false;

    return value;
  });
}
