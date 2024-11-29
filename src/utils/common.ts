export const getFileExtension = (url: string): string => {
  const match = url.match(/\.[0-9a-z]+$/i);
  return match ? match[0] : ".jpg"; // 기본 확장자는 ".jpg"
};
