export const getFileExtension = (url: string): string => {
  const match = url.match(/\.[0-9a-z]+$/i);
  return match ? match[0] : ".png"; // 기본 확장자는 ".jpg"
};

export const removeValueInArray = (array: string[], value: string) => {
  return array.filter((_value) => _value !== value);
};
