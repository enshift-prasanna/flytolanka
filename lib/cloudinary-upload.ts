const CLOUDINARY_URL = "https://api.cloudinary.com/v1_1/dgyxftryr/upload";
const CLOUDINARY_UPLOAD_PRESET = "ftl_main";

export async function uploadAdminImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
  const res = await fetch(CLOUDINARY_URL, { method: "POST", body: formData });
  const data = await res.json();
  return data.secure_url || "";
}
