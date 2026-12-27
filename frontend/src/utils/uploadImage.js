const cloudName =
  process.env.REACT_APP_CLOUDINARY_CLOUD_NAME || "dfyewpdn8";
const uploadPreset =
  process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET || "Culinary";

export const uploadImage = async (file) => {
  if (!file) throw new Error("Please choose an image to upload");
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files can be uploaded");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error("Image upload failed. Please try again.");
  }

  const data = await response.json();
  const uploadedUrl = data.secure_url || data.url;
  if (!uploadedUrl) {
    throw new Error("Image upload did not return a URL");
  }
  return uploadedUrl;
};
