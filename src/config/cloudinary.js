import { v2 as cloudinary } from "cloudinary";

console.log(
  "Cloudinary cloud name loaded:",
  !!process.env.CLOUDINARY_CLOUD_NAME,
);
console.log("Cloudinary api key loaded:", !!process.env.CLOUDINARY_API_KEY);
console.log(
  "Cloudinary api secret loaded:",
  !!process.env.CLOUDINARY_API_SECRET,
);

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;
