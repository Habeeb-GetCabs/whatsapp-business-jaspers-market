"use strict";

require("dotenv").config();

const REQUIRED_ENV_VARS = [
  "ACCESS_TOKEN",
  "APP_SECRET",
  "VERIFY_TOKEN",
  "OPENAI_API_KEY"
];

module.exports = Object.freeze({
  appSecret: process.env.APP_SECRET,
  accessToken: process.env.ACCESS_TOKEN,
  verifyToken: process.env.VERIFY_TOKEN,
  port: Number(process.env.PORT || 8080),
  openAiModel: process.env.OPENAI_MODEL || "gpt-4.1-mini",

  checkEnvVariables: function () {
    const missing = REQUIRED_ENV_VARS.filter(key =>
      !process.env[key] || !process.env[key].trim()
    );
    if (missing.length) {
      console.warn("WARNING: Missing required environment variables: " + missing.join(", "));
    }
  }
});
