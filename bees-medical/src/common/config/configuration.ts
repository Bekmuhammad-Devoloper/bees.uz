export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '5432', 10),
    username: process.env.DATABASE_USERNAME || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',
    database: process.env.DATABASE_NAME || 'bees_medical',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'bees-medical-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  sms: {
    apiKey: process.env.SMS_API_KEY || '',
    apiUrl: process.env.SMS_API_URL || '',
  },
  oneId: {
    clientId: process.env.ONE_ID_CLIENT_ID || '',
    clientSecret: process.env.ONE_ID_CLIENT_SECRET || '',
    redirectUri: process.env.ONE_ID_REDIRECT_URI || '',
  },
});
