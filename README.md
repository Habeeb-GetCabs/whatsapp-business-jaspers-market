# GET TAXI WhatsApp AI Sales Assistant

This repository adapts Meta's WhatsApp Business sample into a customer-facing GET TAXI AI sales assistant.

## Version 1 scope
- Receives inbound WhatsApp messages through the Meta webhook.
- Uses the OpenAI Responses API to draft customer replies.
- Welcomes customers in English and asks whether they prefer Tamil or English.
- Helps collect pickup and drop details with minimal questions.
- Encourages customers to call GET TAXI at **9043700334**.

## Human booking handoff
The assistant does not create bookings, allocate drivers, confirm availability, or confirm a fare. The GET TAXI team handles calls, availability checks, final fare confirmation, bookings, and special requests.

The assistant must never invent fares, distances, availability, discounts, or loyalty rewards. It does not calculate fares; the human team confirms the applicable tariff.

## Requirements
- Node.js 18.19 or later (native fetch is used for the OpenAI API).
- A Meta Developer app with WhatsApp Cloud API access.
- An OpenAI API key.
- A publicly reachable HTTPS server for the Meta webhook.

## Configuration
Copy `.sample.env` to `.env` and set:
- `ACCESS_TOKEN`: Meta WhatsApp system-user access token.
- `APP_SECRET`: Meta app secret used to verify webhook signatures.
- `VERIFY_TOKEN`: a random string chosen for webhook verification.
- `OPENAI_API_KEY`: OpenAI API key.
- `OPENAI_MODEL`: optional model override (default: `gpt-4.1-mini`).

Never commit `.env` or expose access tokens/API keys.

## Run locally
```bash
npm install
npm start
```

Set the Meta webhook callback URL to `https://YOUR-DOMAIN/webhook`, use the same verify token, and subscribe to the `messages` field.

## Before production
- Configure and test the Meta WhatsApp Cloud API number and webhook.
- Add persistent, privacy-conscious conversation storage if conversation history must survive restarts.
- Add webhook message-ID deduplication and operational logging.
- Test Tamil and English replies, message failures, and human handoff.
- Do not connect the live GET TAXI number until the team has completed end-to-end testing.

Conversation context is currently held in process memory and expires after 24 hours or when the server restarts.
