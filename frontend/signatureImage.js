// Prepares a signature picture for upload: shrinks it and (optionally) turns the white paper transparent,
// so the signature can sit on the result sheet without a white box around it.
const MAX_W = 600, MAX_H = 200;

// Pixel step, kept separate so it can be tested. Near-white becomes transparent, light grey fades out.
export function removeWhite(data) {
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (lum > 235) data[i + 3] = 0;
    else if (lum > 170) data[i + 3] = Math.round(data[i + 3] * (235 - lum) / 65);
  }
  return data;
}

export async function processSignature(file, { transparent = true } = {}) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => reject(new Error('That file is not a readable image')); i.src = url; });
    const scale = Math.min(1, MAX_W / img.naturalWidth, MAX_H / img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    if (transparent) { const px = ctx.getImageData(0, 0, canvas.width, canvas.height); removeWhite(px.data); ctx.putImageData(px, 0, 0); }
    return canvas.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
}
