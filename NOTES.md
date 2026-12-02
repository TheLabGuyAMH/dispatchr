# Dispatchr notes

Map of the project. One line per file, one line per server address, run commands.

## Files

- `server.js` — local server: temp page, POST /incoming, GET /state, reader queue.
- `reader.js` — the reader: prompt, reader code checks 1, 2, 3, 5 (check 4 later).
- `meta.js` — calls to Meta, the usage log, the daily cost limit.
- `data.js` — saved messages and settings in the data folder as JSON.
- `NOTES.md` — this map.

## Addresses

- `GET /` — temporary page: text box and Send button to /incoming, message list, log totals.
- `POST /incoming` — takes one new message (JSON: text, phone, sample), answers with its number.
- `GET /state` — whole state as JSON: messages, questions, plan, piles, settings, usage totals, version.

## Commands

- Run: `node server.js` (port 3000, or `PORT`).
- Check: `node --check server.js`, `node --check reader.js`, `node --check meta.js`, `node --check data.js`.
- Check run (no AI, no cost): `NO_AI=1 PORT=3998 DATA_DIR=data-check node server.js`.

## Choices made

- Piece 1: `/state` also carries a `usage` totals object computed from `usage.jsonl` (calls, tokensIn, tokensOut, cost), so the temporary page can show the totals from the log.
- Piece 1: the hazard field is stored as the model returns it; reader check 4 comes in a later piece.
- Piece 1: if Meta itself errors, the message becomes "Could not be read" with the same fallback reading as two bad readings.
- Piece 1: state key names are `messages`, `questions`, `plan`, `piles`, `settings` (`dailyLimit` default 0.50), `usage`, and `version` (goes up on every change).
- Piece 1: the live server check was skipped — the sandbox blocks listening sockets, so the server could not be started here (EPERM on listen). The data layer was verified directly instead; `.env` was never opened.

## Not done
