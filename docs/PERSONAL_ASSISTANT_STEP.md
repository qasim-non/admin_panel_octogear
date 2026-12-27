# Personal assistant — frontend feature

## Scope

The Angular admin adds a Personal assistant / مساعدك الشخصي page at /assistant.
It is visible to administrators with the existing dashboard.view permission.
This is a frontend-only integration; it does not change Laravel routes, Gemini
configuration, API keys, or business data.

## Request contract

The feature uses the existing ApiClient, so the configured API base URL, current
admin bearer token, and selected locale header are reused.

- Method: POST
- Path: admin/ai/chat
- JSON body: { "message": "..." }
- Expected success data: { "reply": "..." }

The frontend validates a non-empty message of at most 4,000 characters and displays
loading, validation, authorization, rate-limit, connection, and general error states.
The message is sent only to the Laravel API. No Gemini key or provider SDK is shipped
to the browser.

## Conversation behavior

The page displays successful user/assistant exchanges in the current page session.
Each request sends only the current message field. Previous messages are not sent
to Laravel, so the model receives no conversation history unless the backend endpoint
adds that capability separately. Clearing the chat clears only the local display.

## Local verification

From the frontend repository:

    npx --yes npm@11 ci
    npm run typecheck
    $env:NG_BUILD_MAX_WORKERS='2'
    npm run build
    npm test
    npm start

The Playwright test mocks the authenticated Laravel response and verifies that the
request body contains exactly the message and that the existing bearer token is sent.
A live end-to-end test still requires the Laravel endpoint to be running and accessible
to the local Angular app.
