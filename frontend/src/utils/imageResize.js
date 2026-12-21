/**
 * Downscale oversized photos in the browser before uploading to Appwrite Storage.
 */
export async function resizeImageIfNeeded(file, maxSide = 1600, quality = 0.9) {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;
  const longest = Math.max(width, height);

  if (longest <= maxSide) {
    bitmap.close();
    return { file, resized: false, width, height };
  }

  const scale = maxSide / longest;
  const targetWidth = Math.max(1, Math.round(width * scale));
  const targetHeight = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
  bitmap.close();

  const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("Failed to resize image."))),
      outputType,
      quality
    );
  });

  const baseName = file.name.replace(/\.[^.]+$/, "");
  const ext = outputType === "image/png" ? "png" : "jpg";
  const resizedFile = new File([blob], `${baseName}.${ext}`, { type: outputType });

  return {
    file: resizedFile,
    resized: true,
    width: targetWidth,
    height: targetHeight
  };
}
