import * as XLSX from "xlsx";

export const findLastRowWithData = (worksheet: XLSX.WorkSheet) => {
  const range = XLSX.utils.decode_range(worksheet["!ref"] as string);
  let lastRowWithData = range.s.r; // 기본값: 시작 행

  for (let row = range.s.r; row <= range.e.r; row++) {
    let hasData = false;

    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
      const cell = worksheet[cellAddress];
      if (cell && cell.v !== undefined && cell.v !== null && cell.v !== "") {
        hasData = true;
        break;
      }
    }

    if (hasData) {
      lastRowWithData = row; // 데이터가 있는 마지막 행 갱신
    }
  }

  return lastRowWithData;
};

export const setCellValues = (
  workSheet: XLSX.WorkSheet,
  values: { r: number; c: number; value: string | number | null }[]
) => {
  values.forEach(({ r, c, value }) => {
    const cellAddress = XLSX.utils.encode_cell({ r, c });

    workSheet[cellAddress] = {
      v: value,
      t: "s",
    };
  });

  return workSheet;
};

export const excelDateToJSDate = (excelDate: number): Date => {
  const baseDate = new Date(1900, 0, 1); // 1900년 1월 1일 기준
  const msPerDay = 24 * 60 * 60 * 1000; // 하루를 밀리초로 변환
  const days = excelDate - 2; // 1900년 2월 29일 누락 보정
  const excelTime = (excelDate % 1) * msPerDay; // 시간 계산

  return new Date(baseDate.getTime() + days * msPerDay + excelTime);
};
