/* eslint-disable @typescript-eslint/no-explicit-any */
import axios from "axios";

export const uploadImage = async (base64Image: string) => {
  // Tạo FormData thay vì gửi JSON body
  const formData = new FormData();
  formData.append("file", base64Image); // Gửi nguyên chuỗi base64 kèm data:image/...
  formData.append(
    "upload_preset",
    process.env.NEXT_PUBLIC_CLOUDINARY_PRESET || "mangadev",
  );

  try {
    const { data } = await axios.post(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_NAME}/image/upload`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" }, // Thêm header này
      },
    );
    return data.secure_url;
  } catch (error: any) {
    // Log chi tiết lỗi từ Cloudinary để biết chính xác sai ở đâu
    console.error("Cloudinary Error Log:", error.response?.data);
    throw error;
  }
};
