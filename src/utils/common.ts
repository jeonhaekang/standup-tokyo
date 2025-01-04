export const getFileExtension = (url: string): string => {
  const match = url.match(/\.[0-9a-z]+$/i);
  return match ? match[0] : ".png"; // 기본 확장자는 ".jpg"
};

export const removeValueInArray = (array: string[], value: string) => {
  return array.filter((_value) => _value !== value);
};

export const wrapTags = (html: string, targetTag: string, wrapperTag: string, wrapperClass?: string): string => {
  const wrapperStart = `<${wrapperTag}${wrapperClass ? ` class="${wrapperClass}"` : ""}>`;
  const wrapperEnd = `</${wrapperTag}>`;

  const regex = new RegExp(`<${targetTag}([\\s\\S]*?)<\/${targetTag}>`, "g");
  return html.replace(regex, (match) => {
    return `${wrapperStart}${match}${wrapperEnd}`;
  });
};

export const wrapMultipleTags = (
  html: string,
  actions: {
    targetTag: string;
    wrapperTag: string;
    wrapperClass?: string;
  }[]
): string => {
  return actions.reduce((currentHtml, action) => {
    const { targetTag, wrapperTag, wrapperClass } = action;
    const wrapperStart = `<${wrapperTag}${wrapperClass ? ` class="${wrapperClass}"` : ""}>`;
    const wrapperEnd = `</${wrapperTag}>`;

    const regex = new RegExp(`<${targetTag}([\\s\\S]*?)<\/${targetTag}>`, "g");
    return currentHtml.replace(regex, (match) => `${wrapperStart}${match}${wrapperEnd}`);
  }, html);
};

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string); // Base64 문자열
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export const filesToBase64 = (files: File[]): Promise<string[]> => {
  return Promise.all(
    files.map((file) => {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string); // Base64 문자열
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
      });
    })
  );
};

export const base64ToFile = (base64: string, filename: string, mimeType: string): File => {
  const byteString = atob(base64.split(",")[1]); // Base64 데이터 부분 추출
  const arrayBuffer = new ArrayBuffer(byteString.length);
  const uintArray = new Uint8Array(arrayBuffer);

  for (let i = 0; i < byteString.length; i++) {
    uintArray[i] = byteString.charCodeAt(i);
  }

  return new File([arrayBuffer], filename, { type: mimeType });
};

export const base64ToFiles = (base64Strings: string[], filenames: string[], mimeTypes: string[]): File[] => {
  return base64Strings.map((base64, index) => {
    const byteString = atob(base64.split(",")[1]); // Base64 데이터 부분 추출
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uintArray = new Uint8Array(arrayBuffer);

    for (let i = 0; i < byteString.length; i++) {
      uintArray[i] = byteString.charCodeAt(i);
    }

    return new File([arrayBuffer], filenames[index], { type: mimeTypes[index] });
  });
};

export const clickElement = (id: string) => {
  document.getElementById(id)?.click();
};
