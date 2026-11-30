import { NextResponse } from "next/server";
import { ApiError, handle, requireAdminApi } from "@/lib/admin-api";
import { MAX_UPLOAD_BYTES, saveImage } from "@/lib/uploads";

// Upload one or more images: multipart/form-data with field "files".
export const POST = handle(async (request: Request) => {
  await requireAdminApi();
  const form = await request.formData().catch(() => null);
  const files = form?.getAll("files").filter((f): f is File => f instanceof File) ?? [];
  if (!files.length) throw new ApiError(400, "Choose at least one image.");
  if (files.length > 12) throw new ApiError(400, "Upload at most 12 images at once.");
  const urls: string[] = [];
  for (const file of files) {
    if (file.size > MAX_UPLOAD_BYTES) throw new ApiError(400, `${file.name} is larger than 8 MB.`);
    try {
      urls.push(await saveImage(Buffer.from(await file.arrayBuffer())));
    } catch (error: any) {
      throw new ApiError(400, `${file.name}: ${error.message}`);
    }
  }
  return NextResponse.json({ urls }, { status: 201 });
});
