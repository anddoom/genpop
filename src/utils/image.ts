const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

const MAX_INPUT_BYTES = 5 * 1024 * 1024; // 5 MB antes da compressão local
const MAX_LOGO_DIMENSION = 440;

export async function processLogoFileToBase64(file: File): Promise<{
  ok: true;
  dataUrl: string;
} | {
  ok: false;
  error: string;
}> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Formato não suportado. Utilize imagens PNG, JPG, WEBP ou GIF.',
    };
  }

  if (file.size > MAX_INPUT_BYTES) {
    return {
      ok: false,
      error: 'A imagem excede 5 MB. Selecione um logotipo mais leve.',
    };
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Erro de leitura local do arquivo.'));
    reader.readAsDataURL(file);
  }).catch(() => '');

  if (!rawDataUrl) {
    return { ok: false, error: 'Não foi possível ler o arquivo selecionado.' };
  }

  // Redimensiona localmente via Canvas para preservar espaço no localStorage
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { width, height } = img;
      if (width <= MAX_LOGO_DIMENSION && height <= MAX_LOGO_DIMENSION) {
        resolve({ ok: true, dataUrl: rawDataUrl });
        return;
      }
      const scale = Math.min(MAX_LOGO_DIMENSION / width, MAX_LOGO_DIMENSION / height);
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ ok: true, dataUrl: rawDataUrl });
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      const outputMime = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
      resolve({ ok: true, dataUrl: canvas.toDataURL(outputMime, 0.9) });
    };
    img.onerror = () => {
      resolve({ ok: false, error: 'Arquivo de imagem inválido ou corrompido.' });
    };
    img.src = rawDataUrl;
  });
}
