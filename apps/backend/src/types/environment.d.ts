declare global {
  namespace NodeJS {
    interface ProcessEnv {
      API_HOST: string;
      API_PORT: string;
      API_JWT_SECRET: string;
      API_VALIDATE_RESPONSE: string;
      NODE_ENV: string;
      DATABASE_URL: string;
      DATABASE_LOGGING: string;
      DATABASE_SSL: string;
      REDIS_CACHE_URL: string;
      REDIS_SOCKET_URL: string;
      EMAIL_HOST: string;
      EMAIL_PORT: string;
      EMAIL_USER: string;
      EMAIL_PASSWORD: string;
      EMAIL_SENDER: string;
      QUEUE_URLS: string;
      ACTIVITY_QUEUE_NAME: string;
      LOGS_ENV: string;
      BYPASS_OTP?: string;
      CLOUDINARY_CLOUD_NAME: string;
      CLOUDINARY_API_KEY;
      CLOUDINARY_API_SECRET;
    }
  }
}
export {};
