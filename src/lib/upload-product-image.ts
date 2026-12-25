import { getProductUploadSignatureAction } from "@/actions/products";
import { validateImageUploadFile } from "@/lib/image-upload-policy";

type UploadResult = { imageUrl: string } | { error: string };

export async function uploadProductImage(file: File): Promise<UploadResult> {
  const validationError = validateImageUploadFile(file);
  if (validationError) {
    return { error: validationError };
  }

  try {
    const { error, signature } = await getProductUploadSignatureAction();
    if (error || !signature) {
      return { error: error ?? "No hemos podido iniciar la subida." };
    }

    const body = new FormData();
    body.set("file", file);
    body.set("api_key", signature.apiKey);
    body.set("timestamp", String(signature.timestamp));
    body.set("folder", signature.folder);
    body.set("allowed_formats", signature.allowedFormats.join(","));
    body.set("max_bytes", String(signature.maxBytes));
    body.set("signature", signature.signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
      { method: "POST", body },
    );

    if (!response.ok) {
      return {
        error: "Cloudinary ha rechazado la imagen. Prueba con otro archivo.",
      };
    }

    const data: { secure_url?: unknown } = await response.json();
    if (typeof data.secure_url !== "string" || !data.secure_url) {
      return { error: "No hemos podido obtener la imagen subida." };
    }

    return { imageUrl: data.secure_url };
  } catch {
    return { error: "Ha fallado la subida. Inténtalo de nuevo." };
  }
}
