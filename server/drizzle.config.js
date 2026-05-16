export default {
  schema: "./src/db/schema.js",
  out: "./migrations",
  dialect: "sqlite",
  dbCredentials: {
    url: process.env.DATABASE_URL || "./data/lumen.db",
  },
};
