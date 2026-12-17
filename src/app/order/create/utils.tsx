import { NaverOrderSheet } from "@/types/common";
import { decrypt } from "officecrypto-tool";
import * as XLSX from "xlsx";

export const excelToJson = async (file: File) => {
  const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      if (e.target && e.target.result) {
        resolve(e.target.result as ArrayBuffer);
      } else {
        reject(new Error("파일 읽기 실패"));
      }
    };

    reader.onerror = () => {
      reject(new Error("FileReader 오류"));
    };

    reader.readAsArrayBuffer(file);
  });

  const buffer = Buffer.from(arrayBuffer);

  const password = window.prompt("주문 엑셀 파일의 암호를 입력해 주세요.");
  if (!password) throw new Error("엑셀 파일 암호 입력이 취소되었습니다.");
  const decryptedData = await decrypt(buffer, { password });

  const workbook = XLSX.read(decryptedData, { type: "buffer" });

  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  // 시트 데이터를 순회하며 조건에 맞는 행을 찾음
  const range = XLSX.utils.decode_range(sheet["!ref"]!);

  let startRow = range.s.r; // 시작 행
  const endRow = range.e.r; // 끝 행

  for (let row = startRow; row <= endRow; row++) {
    const cellAddress = XLSX.utils.encode_cell({ r: row, c: 0 }); // A열의 셀 주소
    const cellValue = sheet[cellAddress]?.v; // 셀 값

    if (cellValue === "상품주문번호") {
      startRow = row; // 찾은 행을 시작 행으로 설정
      break;
    }
  }

  // 새 범위 설정
  range.s.r = startRow;
  sheet["!ref"] = XLSX.utils.encode_range(range);

  const jsonData = XLSX.utils.sheet_to_json(sheet);

  return jsonData as NaverOrderSheet[];
};

export const excelDateToJSDate = (excelDate: number): Date => {
  // Excel 기준 시작 날짜 (1900년 1월 1일)
  const excelEpoch = new Date(1899, 11, 30); // 1900년 1월 1일은 0이 아님
  // 밀리초로 변환
  return new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000);
};

export const toBoolean = (str: string) => str === "true";
