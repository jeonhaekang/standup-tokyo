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
