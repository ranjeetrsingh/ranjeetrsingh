
import { PassportSize } from '../types';
import jsPDF from 'jspdf';

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Resizes an image to a very small dimension (default 512px) for "instant" AI processing.
 * Using a smaller dimension and lower quality significantly reduces network latency.
 */
export const resizeImageForAI = async (base64: string, maxDim: number = 512): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxDim) {
          height *= maxDim / width;
          width = maxDim;
        }
      } else {
        if (height > maxDim) {
          width *= maxDim / height;
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      // High quality scaling settings
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);
      }
      
      // Use lower quality (0.5) for the AI-sent image. 
      // The AI doesn't need high bit-depth to see the subject's edges.
      resolve(canvas.toDataURL('image/jpeg', 0.5));
    };
  });
};

/**
 * Creates a high-resolution A4 canvas (2480x3508px) and draws the photo grid.
 */
const createA4Canvas = async (
  imageDataUrl: string,
  size: PassportSize,
  count: number,
  format: 'png' | 'jpg' = 'png'
): Promise<HTMLCanvasElement> => {
  const canvas = document.createElement('canvas');
  // Standard A4 at 300 DPI
  canvas.width = 2480;
  canvas.height = 3508;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // Background white for JPG compatibility
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const img = new Image();
  img.src = imageDataUrl;
  await new Promise((resolve) => {
    img.onload = resolve;
  });

  const pmm = 2480 / 210; // Pixels per mm for A4 width
  const photoW = size.widthMm * pmm;
  const photoH = size.heightMm * pmm;
  const margin = 10 * pmm;
  const spacing = 5 * pmm;

  let x = margin;
  let y = margin;

  for (let i = 0; i < count; i++) {
    ctx.drawImage(img, x, y, photoW, photoH);
    x += photoW + spacing;
    if (x + photoW > canvas.width - margin) {
      x = margin;
      y += photoH + spacing;
    }
    if (y + photoH > canvas.height - margin) break; // End if full
  }

  return canvas;
};

export const downloadA4Image = async (
  imageDataUrl: string,
  size: PassportSize,
  count: number,
  format: 'png' | 'jpg'
) => {
  const canvas = await createA4Canvas(imageDataUrl, size, count, format);
  const link = document.createElement('a');
  link.download = `passport-photos.${format}`;
  link.href = canvas.toDataURL(format === 'png' ? 'image/png' : 'image/jpeg', 0.95);
  link.click();
};

export const generateA4PDF = async (
  imageDataUrl: string,
  size: PassportSize,
  layout: 'horizontal' | 'vertical',
  count: number
) => {
  const canvas = await createA4Canvas(imageDataUrl, size, count, 'png');
  const imgData = canvas.toDataURL('image/png');
  
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4'
  });

  doc.addImage(imgData, 'PNG', 0, 0, 210, 297);
  doc.save('passport-photos.pdf');
};
