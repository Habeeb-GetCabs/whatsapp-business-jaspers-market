"use strict";

const crypto = require("crypto");
const { urlencoded, json } = require("body-parser");
require("dotenv").config();
const express = require("express");

const config = require("./services/config");
const Conversation = require("./services/conversation");
const app = express();

// In-memory webhook deduplication. Meta may retry webhook deliveries.
const seenMessageIds = new Map();
const MESSAGE_DEDUPE_TTL_MS = 24 * 60 * 60 * 1000;

function isDuplicateMessage(messageId) {
  if (!messageId) return false;
  const now = Date.now();

  for (const [id, seenAt] of seenMessageIds) {
    if (now - seenAt > MESSAGE_DEDUPE_TTL_MS) seenMessageIds.delete(id);
  }

  if (seenMessageIds.has(messageId)) return true;
  seenMessageIds.set(messageId, now);
  return false;
}

app.use(urlencoded({ extended: true }));
app.use(json({ verify: verifyRequestSignature }));

app.get("/webhook", function (req, res) {
  if (
    req.query["hub.mode"] !== "subscribe" ||
    req.query["hub.verify_token"] !== config.verifyToken
  ) {
    return res.sendStatus(403);
  }
  return res.status(200).send(req.query["hub.challenge"]);
});

app.post("/webhook", (req, res) => {
  if (req.body.object === "whatsapp_business_account") {
    for (const entry of req.body.entry || []) {
      for (const change of entry.changes || []) {
        const value = change.value;
        if (!value || !value.metadata) continue;

        const phoneNumberId = value.metadata.phone_number_id;
        for (const status of value.statuses || []) {
          Conversation.handleStatus(phoneNumberId, status)
            .catch(error => console.error("WhatsApp status handling failed:", error.message));
        }
        for (const message of value.messages || []) {
          if (isDuplicateMessage(message.id)) {
            console.log("Skipping duplicate WhatsApp message:", message.id);
            continue;
          }
          Conversation.handleMessage(phoneNumberId, message)
            .catch(error => console.error("WhatsApp message handling failed:", error.message));
        }
      }
    }
  }
  res.sendStatus(200);
});

app.get("/", (req, res) => {
  res.json({
    message: "GET TAXI WhatsApp AI assistant is running",
    endpoints: ["POST /webhook - WhatsApp webhook endpoint"]
  });
});

config.checkEnvVariables();

function verifyRequestSignature(req, res, buf) {
  const signature = req.headers["x-hub-signature-256"];
  if (!config.appSecret) return;
  if (!signature) {
    throw new Error('Missing "x-hub-signature-256" header.');
  }

  const expected = "sha256=" + crypto
    .createHmac("sha256", config.appSecret)
    .update(buf)
    .digest("hex");

  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    actualBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    throw new Error("Invalid WhatsApp webhook signature.");
  }
}

const listener = app.listen(config.port, () => {
  console.log(`GET TAXI assistant listening on port ${listener.address().port}`);
});
