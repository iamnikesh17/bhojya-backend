export const configuration = () => ({
  apiOptions: {
    host: process.env.API_HOST,
    port: process.env.API_PORT,
    jwtSecret: process.env.API_JWT_SECRET,
    validateResponse: process.env.API_VALIDATE_RESPONSE,
    env: process.env.NODE_ENV,
  },
  database: {
    url: process.env.DATABASE_URL,
    logging: process.env.DATABASE_LOGGING,
    ssl: process.env.DATABASE_SSL,
    synchronize: false, // migrations own the schema — never auto-sync in this project
  },
  redis: {
    cacheUrl: process.env.REDIS_CACHE_URL,
    socketUrl: process.env.REDIS_SOCKET_URL,
  },
  email: {
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASSWORD,
    senderMail: process.env.EMAIL_SENDER,
  },
  messageQueue: {
    urls: process.env.QUEUE_URLS ? JSON.parse(process.env.QUEUE_URLS) : [],
    activityQueueName: process.env.ACTIVITY_QUEUE_NAME,
  },
});
