import crypto from "crypto";

export interface UploadResult {
  url: string;
  provider: "cloudinary" | "supabase";
}

export function getConfiguredStorageProvider(): "cloudinary" | "supabase" | null {
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    return "cloudinary";
  }

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return "supabase";
  }

  return null;
}

export async function uploadImageBuffer(
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string,
  folder = "fitroot"
): Promise<UploadResult> {
  const provider = getConfiguredStorageProvider();

  if (provider === "cloudinary") {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME!;
    const apiKey = process.env.CLOUDINARY_API_KEY!;
    const apiSecret = process.env.CLOUDINARY_API_SECRET!;
    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash("sha1")
      .update(paramsToSign + apiSecret)
      .digest("hex");

    const formData = new FormData();
    const blob = new Blob([new Uint8Array(fileBuffer)], { type: mimeType });
    formData.append("file", blob, fileName);
    formData.append("api_key", apiKey);
    formData.append("timestamp", String(timestamp));
    formData.append("folder", folder);
    formData.append("signature", signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error("Cloudinary upload failed");
    }

    const data = (await response.json()) as { secure_url: string };
    return { url: data.secure_url, provider: "cloudinary" };
  }

  if (provider === "supabase") {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "fitroot-media";
    const safeName = `${folder}/${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, "")}`;

    const response = await fetch(
      `${supabaseUrl}/storage/v1/object/${bucket}/${safeName}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": mimeType,
          "x-upsert": "true",
        },
        body: new Uint8Array(fileBuffer),
      }
    );

    if (!response.ok) {
      throw new Error("Supabase Storage upload failed");
    }

    return {
      url: `${supabaseUrl}/storage/v1/object/public/${bucket}/${safeName}`,
      provider: "supabase",
    };
  }

  throw new Error(
    "No external image storage configured. Set Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) or Supabase Storage (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) environment variables."
  );
}
