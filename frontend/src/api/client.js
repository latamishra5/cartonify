import { getFilePreviewUrl } from "./appwrite.js";

export const assetUrl = (pathOrFileId) => {
  if (!pathOrFileId) return "";
  if (pathOrFileId.startsWith("http") || pathOrFileId.startsWith("/")) {
    return pathOrFileId;
  }
  return getFilePreviewUrl(pathOrFileId);
};
