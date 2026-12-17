import { Inject, Injectable } from "@nestjs/common";
import { v2 as cloudinary } from "cloudinary";
import { STORAGE_OPTIONS } from "./constants";
import { StorageModuleOptions } from "./interfaces";

export type UploadSignature = {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
};

@Injectable()
export class StorageService {
  constructor(@Inject(STORAGE_OPTIONS) private options: StorageModuleOptions) {
    cloudinary.config({
      cloud_name: options.cloudName,
      api_key: options.apiKey,
      api_secret: options.apiSecret,
    });
  }

  /** Sign an upload so the client can upload directly to Cloudinary. */
  getUploadSignature(folder: string): UploadSignature {
    const timestamp = Math.round(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder },
      this.options.apiSecret,
    );
    return {
      signature,
      timestamp,
      apiKey: this.options.apiKey,
      cloudName: this.options.cloudName,
      folder,
    };
  }

  /** Delete an asset by its public_id (used when an image is replaced/removed). */
  async deleteAsset(publicId: string): Promise<void> {
    await cloudinary.uploader.destroy(publicId);
  }
}
