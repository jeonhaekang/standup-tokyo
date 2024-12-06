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
