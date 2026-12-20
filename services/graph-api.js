"use strict";

const { FacebookAdsApi } = require("facebook-nodejs-business-sdk");
const config = require("./config");

const api = new FacebookAdsApi(config.accessToken);

module.exports = class GraphApi {
  static async sendText(messageId, senderPhoneNumberId, recipientPhoneNumber, text) {
    if (messageId) {
      await api.call("POST", [String(senderPhoneNumberId), "messages"], {
        messaging_product: "whatsapp",
        status: "read",
        message_id: messageId,
        typing_indicator: { type: "text" }
      });
    }

    return api.call("POST", [String(senderPhoneNumberId), "messages"], {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: recipientPhoneNumber,
      type: "text",
      text: { preview_url: false, body: text }
    });
  }
};
