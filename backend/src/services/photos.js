import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import { HttpError } from "../middleware/errors.js";

const FIVE_MB = 5 * 1024 * 1024;

// Reads one uploaded file called "photo" into memory. Nothing is saved on our server.
export const readPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: FIVE_MB, files: 1 },
}).single("photo");

// Looks at the first bytes of the file. The file name and type that the browser
// sends can be faked, but these bytes show what the file really is.
export function isImage(buffer) {
  const hex = buffer.subarray(0, 12).toString("hex");
  const isJpeg = hex.startsWith("ffd8ff");
  const isPng = hex.startsWith("89504e470d0a1a0a");
  const isWebp = hex.startsWith("52494646") && hex.endsWith("57454250");
  return isJpeg || isPng || isWebp;
}

// Sends the photo to Cloudinary and returns its web address.
export async function uploadPhoto(buffer) {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new HttpError(503, "Photo upload is not set up yet. Add the Cloudinary keys to backend/.env");
  }
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });

  return new Promise((resolve, reject) => {
    const options = {
      folder: "food-portal",
      resource_type: "image",
      allowed_formats: ["jpg", "png", "webp"],
      transformation: { width: 1600, height: 1200, crop: "limit", quality: "auto" },
    };
    cloudinary.uploader
      .upload_stream(options, (error, result) => (error ? reject(error) : resolve(result.secure_url)))
      .end(buffer);
  });
}
