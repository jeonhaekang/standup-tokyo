import { supabase } from "@/configs/supabase";
import { OptionTable } from "@/types/common";
import { getFileExtension } from "@/utils/common";
import { saveAs } from "file-saver";
import JSZip from "jszip";

const productQuery = "*, options:productOptions(id, name, group, translatedName), images:productImages(*)";

export const getAllProduct = async () => {
  const { data, error } = await supabase
    .from("products")
    .select("*, options:productOptions(*), images:productImages(*)");

  if (error) throw error;

  return data;
};

export const getProduct = async (productId: string | number) => {
  const { data, error } = await supabase.from("products").select(productQuery).eq("id", productId).single();
  if (error) throw error;

  return data;
};

export const deleteOption = async (optionId: number) => {
  const { error } = await supabase.from("productOptions").delete().eq("id", optionId);
  if (error) throw error;
};

export const insertOption = async (data: OptionTable["Insert"]) => {
  const { error } = await supabase.from("productOptions").insert(data);
  if (error) throw error;
};

export const downloadImages = async ({ urls, fileName }: { urls: string[]; fileName: string }): Promise<void> => {
  const zip = new JSZip(); // JSZip 인스턴스 생성
  const imgFolder = zip.folder("images"); // 압축 파일 내 폴더 생성

  // 이미지 다운로드 및 압축
  const downloadPromises = urls.map(async (url, index) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to fetch ${url}`);

      const blob = await response.blob();
      const fileName = `image-${index + 1}${getFileExtension(url)}`;
      imgFolder?.file(fileName, blob); // 폴더에 파일 추가
    } catch (error) {
      console.error(`Error downloading image from ${url}:`, error);
    }
  });

  // 모든 다운로드 완료 후 압축
  await Promise.all(downloadPromises);

  // 압축 파일 생성 및 다운로드
  const zipBlob = await zip.generateAsync({ type: "blob" });
  saveAs(zipBlob, fileName);
};
