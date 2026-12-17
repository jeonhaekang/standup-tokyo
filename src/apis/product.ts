import { toBoolean } from "@/app/order/create/utils";
import { openai } from "@/configs/openai";
import { supabase } from "@/configs/supabase";
import { ProductFormType, ProductTable } from "@/types/common";
import { saveAs } from "file-saver";
import JSZip from "jszip";

export const getAllProduct = async ({
  page,
  limit,
  keyword,
  uploaded,
}: {
  page: number;
  limit: number;
  keyword?: string;
  uploaded?: string;
}) => {
  const query = supabase
    .from("products")
    .select("*")
    .order("id", { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (uploaded) {
    query.eq("uploaded", toBoolean(uploaded));
  }

  if (keyword) {
    query.or(
      `originTitle.ilike.%${keyword}%,source.ilike.%${keyword}%,title.ilike.%${keyword}%,brand.ilike.%${keyword}%`
    );
  }

  const { data, error } = await query;

  if (error) throw error;

  return data;
};

export const insertProduct = async ({ images, ...product }: ProductFormType) => {
  if (!images || images.length === 0) throw new Error("상품 이미지를 선택해 주세요.");
  // Database identity allocation works for the first product and concurrent registrations.
  const fields = { ...product };
  delete fields.id;
  const { data, error } = await supabase.from("products").insert({ ...fields, mainImage: "" }).select("id").single();
  if (error) throw error;
  const id = data.id;
  try {
    const urls = await uploadImages(images, "product", `thumbnails/${id}`);
    const { error: updateError } = await supabase.from("products").update({
      mainImage: urls[0], subImages: urls.slice(1).join("\n")
    }).eq("id", id);
    if (updateError) throw updateError;
    return id;
  } catch (uploadError) {
    const folder = `thumbnails/${id}`;
    const { data: files } = await supabase.storage.from("product").list(folder);
    if (files?.length) await supabase.storage.from("product").remove(files.map(file => `${folder}/${file.name}`));
    await supabase.from("products").delete().eq("id", id);
    throw uploadError;
  }
};

export const getProduct = async (productId: number) => {
  const { data, error } = await supabase.from("products").select("*").eq("id", productId).single();
  if (error) throw error;

  return data;
};

export const updateProduct = async ({ id, product }: { id: number; product: ProductTable["Update"] }) => {
  const { error } = await supabase.from("products").update(product).eq("id", id);
  if (error) throw error;
};

export const updateProducts = async ({ ids, product }: { ids: number[]; product: ProductTable["Update"] }) => {
  const { error } = await supabase.from("products").update(product).in("id", ids);
  if (error) throw error;
};

export const deleteProduct = async (productId: number) => {
  const { error } = await supabase.from("products").delete().eq("id", productId);

  if (error) throw error;

  const { data: files, error: getFileListError } = await supabase.storage
    .from("product")
    .list(`thumbnails/${productId}`);

  if (getFileListError) throw getFileListError;

  const filePaths = files.map((file) => `thumbnails/${productId}/${file.name}`);

  const { error: removeError } = await supabase.storage.from("product").remove(filePaths);

  if (removeError) throw removeError;
};

export const deleteProducts = async (productIds: number[]) => {
  const { error } = await supabase.from("products").delete().in("id", productIds);
  if (error) throw error;
};

export const convertImageToJpg = async (blob: Blob): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = () => {
      img.src = reader.result as string;
    };

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) return reject(new Error("Failed to get canvas context"));

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      canvas.toBlob((jpgBlob) => {
        if (jpgBlob) resolve(jpgBlob);
        else reject(new Error("Failed to convert image to jpg"));
      }, "image/jpeg");
    };

    img.onerror = reject;
    reader.onerror = reject;

    reader.readAsDataURL(blob);
  });
};

// 이미지 다운로드 및 압축 파일 생성 함수
export const downloadImages = async ({ urls, fileName }: { urls: string[]; fileName: string }): Promise<void> => {
  const zip = new JSZip(); // JSZip 인스턴스 생성
  const imgFolder = zip.folder(fileName); // 압축 파일 내 폴더 생성

  // 이미지 다운로드 및 변환
  const downloadPromises = urls.map(async (url, index) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to fetch ${url}`);

      const blob = await response.blob();
      const jpgBlob = await convertImageToJpg(blob); // JPG로 변환
      const outputFileName = `image-${index + 1}.jpg`; // 확장자를 JPG로 설정
      imgFolder?.file(outputFileName, jpgBlob); // 폴더에 파일 추가
    } catch (error) {
      console.error(`Error downloading or converting image from ${url}:`, error);
    }
  });

  // 모든 다운로드 및 변환 완료 후 압축
  await Promise.all(downloadPromises);

  // 압축 파일 생성 및 다운로드
  const zipBlob = await zip.generateAsync({ type: "blob" });
  saveAs(zipBlob, `${fileName}.zip`);
};

export const uploadImages = async (files: FileList, bucketName: string, folderName: string): Promise<string[]> => {
  const fileArray = Array.from(files);

  const uploadPromises = fileArray.map(async (file, index) => {
    const fileName = `${folderName}/image-${Date.now()}-${index}.${file.name.split(".").pop()}`;

    const { error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, file, { contentType: file.type, upsert: true });

    if (error) throw error;

    const { data } = supabase.storage.from(bucketName).getPublicUrl(fileName);

    return data.publicUrl;
  });

  const results = await Promise.all(uploadPromises);

  return results;
};

export const translateToGPT = async ({ command, content }: { command: string; content: string }) => {
  const { choices } = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: command,
      },
      { role: "user", content },
    ],
  });

  return choices[0].message.content;
};

export const translateDescription = async (content: string) => {
  const result = await translateToGPT({
    content,
    command: "이 문서를 html양식을 유지하며 한국어로 번역해주세요, 쇼핑몰에 설명글로 사용될 예정이에요. 어투는 친절하게 해주세요.",
  });

  return result;
};

export const translateTitle = async (content: string) => {
  const result = await translateToGPT({
    content,
    command: "이 제목을 한국어로 번역해주세요. 쇼핑몰에 상품 제목으로 등록될 예정이에요.",
  });

  return result;
};
