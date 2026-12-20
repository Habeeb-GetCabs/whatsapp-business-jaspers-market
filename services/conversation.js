"use strict";

const GraphApi = require("./graph-api");
const Message = require("./message");
const Assistant = require("./ai-assistant");

module.exports = class Conversation {
  static async handleMessage(senderPhoneNumberId, rawMessage) {
    const message = new Message(rawMessage);
    if (!message.senderPhoneNumber) return;

    let replyText;
    if (message.textBody && message.textBody.trim()) {
      try {
        replyText = await Assistant.reply(message.senderPhoneNumber, message.textBody.trim());
      } catch (error) {
        console.error("GET TAXI AI reply failed:", error.message);
        replyText = "Thanks for contacting GET TAXI. Our team can help you directly. Please call 9043700334 for booking assistance.";
      }
    } else {
      replyText = "Welcome to GET TAXI! Would you prefer Tamil or English? You can also call us at 9043700334.";
    }

    await GraphApi.sendText(
      message.id,
      senderPhoneNumberId,
      message.senderPhoneNumber,
      replyText
    );
  }

  static async handleStatus() {
    // Delivery and read receipts do not trigger automated follow-up messages.
  }
};
