# Personal assistant — frontend feature

## Scope

The Angular admin page at `/assistant` streams assistant output from the existing
Laravel endpoint. It uses the existing `dashboard.view` permission and does not
call Gemini directly.

## Streaming contract

- Method: POST
- Path: `admin/ai/chat`
- Request JSON: `{ "message": "..." }`
- Response content type: `text/event-stream`
- Text event: `event: message\ndata: {"delta":"generated text"}\n\n`
- Completion event: `event: done\ndata: [DONE]\n\n`
- Error event: `event: error\ndata: {"message":"safe error"}\n\n`

The browser reads the response body as a stream and appends each `delta` to the
current assistant message. It reuses the configured API base URL, current tab
bearer token, and selected locale. A 401 expires the matching session. No API key
or provider SDK is exposed to Angular.

## Backend requirements

Laravel must validate and authorize before starting the stream, return the SSE
headers, emit one JSON `delta` event per generated text chunk, then emit the
completion event. On failure, log the provider exception server-side and emit a
safe error event if the stream has started. Disable reverse-proxy buffering and
compression for this route; flush each event. Configure a bounded provider timeout
and server/proxy duration appropriate for generation. Do not stream raw provider
exceptions or credentials.

## Conversation behavior

The UI currently sends only the current message. The backend must not assume prior
turns are available; conversation history requires an explicit, separately designed
request/storage contract.

## Local verification

Run `npm run typecheck`, `npm run build`, and `npm test`. The browser test mocks
an authenticated SSE response and checks the request body, bearer token, and
rendered final text. Live verification requires the matching Laravel SSE endpoint.
