module.exports = {
  port: process.env.PORT || 5000,
  db: {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || "joineazy",
    password: process.env.DB_PASSWORD || "joineazy_pass",
    database: process.env.DB_NAME || "joineazydb"
  },
  jwtSecret: process.env.JWT_SECRET || "supersecret_jwt_key"
}
