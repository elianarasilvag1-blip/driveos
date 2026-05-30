import type { FileUIPart } from "ai";

export const CONNECT_AI_MAX_FILES = 6;
export const CONNECT_AI_MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

const SUPPORTED_IMAGE_PREFIX = "image/";
const SUPPORTED_TYPES = new Set([
  "application/pdf",
  "text/plain",
  "text/csv",
  "text/markdown",
  "application/json",
]);

function isSupportedFile(file: File): boolean {
  if (file.type.startsWith(SUPPORTED_IMAGE_PREFIX)) return true;
  if (SUPPORTED_TYPES.has(file.type)) return true;
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ext === "pdf" || ext === "txt" || ext === "md" || ext === "csv";
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error ?? new Error("Falha ao ler arquivo"));
    reader.readAsDataURL(file);
  });
}

export type ProcessFilesResult = {
  parts: FileUIPart[];
  errors: string[];
};

/**
 * Converte arquivos do usuário em partes multimodais para o Gemini (imagens, PDF, texto).
 */
export async function processFilesForConnectAi(
  files: FileList | File[],
  currentCount = 0,
): Promise<ProcessFilesResult> {
  const list = Array.from(files instanceof FileList ? files : files);
  const parts: FileUIPart[] = [];
  const errors: string[] = [];

  if (currentCount + list.length > CONNECT_AI_MAX_FILES) {
    errors.push(`Máximo de ${CONNECT_AI_MAX_FILES} anexos por mensagem.`);
    return { parts, errors };
  }

  for (const file of list) {
    if (file.size > CONNECT_AI_MAX_FILE_BYTES) {
      errors.push(`"${file.name}" excede 10 MB.`);
      continue;
    }

    if (!isSupportedFile(file)) {
      errors.push(
        `"${file.name}": formato não suportado. Use fotos (JPG, PNG, WEBP), PDF ou TXT/CSV/MD.`,
      );
      continue;
    }

    try {
      const url = await readFileAsDataUrl(file);
      const mediaType =
        file.type ||
        (file.name.toLowerCase().endsWith(".pdf")
          ? "application/pdf"
          : "application/octet-stream");

      parts.push({
        type: "file",
        mediaType,
        filename: file.name,
        url,
      });
    } catch {
      errors.push(`Não foi possível ler "${file.name}".`);
    }
  }

  return { parts, errors };
}

export function isImageAttachment(part: { mediaType: string }): boolean {
  return part.mediaType.startsWith("image/");
}
