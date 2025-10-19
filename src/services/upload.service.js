import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

  import path from "path";
  import { fileURLToPath } from "url";

const usingCloudinary = !!process.env.CLOUDINARY_CLOUD_NAME;

let upload;
if (usingCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  const storage = new CloudinaryStorage({
    cloudinary,
    params: { folder: "healthmate", resource_type: "auto" }
  });
  upload = multer({ storage });
} else {
  // Dev-only local storage (NOT for production)

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const dest = path.join(__dirname, "../../uploads");
  upload = multer({ dest });
}

export { upload, usingCloudinary, cloudinary };
