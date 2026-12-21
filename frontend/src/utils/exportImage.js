const MIME_BY_FORMAT = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp"
};

/**
 * Fetch an unlocked Appwrite image, optionally center-crop 1:1, and download in PNG/JPG/WEBP.
 */
export async function exportCartoonImage(
  imageUrl,
  { format = "png", aspect = "original", filename = "toonify-art" } = {}
) {
  const response = await fetch(imageUrl, { credentials: "include" });
  if (!response.ok) {
    throw new Error("Unable to fetch unlocked image for export.");
  }

  const sourceBlob = await response.blob();
  const bitmap = await createImageBitmap(sourceBlob);

  const srcWidth = bitmap.width;
  const srcHeight = bitmap.height;

  let sx = 0;
  let sy = 0;
  let sWidth = srcWidth;
  let sHeight = srcHeight;

  if (aspect === "square") {
    const side = Math.min(srcWidth, srcHeight);
    sx = Math.floor((srcWidth - side) / 2);
    sy = Math.floor((srcHeight - side) / 2);
    sWidth = side;
    sHeight = side;
  }

  const canvas = document.createElement("canvas");
  canvas.width = sWidth;
  canvas.height = sHeight;

  const ctx = canvas.getContext("2d");
  if (format === "jpg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sWidth, sHeight);
  }
  ctx.drawImage(bitmap, sx, sy, sWidth, sHeight, 0, 0, sWidth, sHeight);
  bitmap.close();

  const mimeType = MIME_BY_FORMAT[format] || "image/png";
  const outBlob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error("Export failed."))),
      mimeType,
      0.92
    );
  });

  const objectUrl = URL.createObjectURL(outBlob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `${filename}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
