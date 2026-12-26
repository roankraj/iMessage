import cloudinary from '../config/cloudinary.js';
import { Readable } from 'stream';
import type { UploadApiResponse } from 'cloudinary';

const uploadToCloudinary = (buffer: Buffer): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'iMesssage/profile-pics',
        resource_type: 'image',
        transformation: [
          {
            width: 300,
            height: 300,
            crop: 'fill',
            gravity: 'auto',
            quality: 'auto',
            fetch_format: 'auto',
          },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result) return reject(new Error('Upload failed'));

        resolve(result);
      },
    );

    Readable.from(buffer).pipe(stream);
  });
};

export default uploadToCloudinary;
