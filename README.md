# Dispatchr

Dispatchr is a web app for the owner of a small plumbing and air-conditioning shop. Customer messages from the web inquiry form are read by an AI model that fills in a ticket and drafts a reply for the owner. Plain code then puts the jobs on today's trucks, and the owner answers yes-or-no questions about messages that look like the same job before anything is joined.

## How to run it

1. You need Node 18 or later.
2. Put a Meta Model API key in a file named `.env` as `EMBER_API_KEY=` followed by the key.
3. Run `node server.js`.
4. Open http://localhost:3000 in a browser.
5. Load the sample morning from Settings.
6. Open `/inquiry` in a second window to send a message.

## How to run the checks

Run `node checks.js` in the project folder. The checks run on made-up lists, call no AI, and print "pass" or "fail" for each check.

## Record of AI use

Every call to the model is written to the file `usage.jsonl` in the `data/` folder, one line per call, with the time, the purpose, the message numbers, the cost, and whether the call worked. The same record is shown on the page at `/usage`.

## The kit folder

The `kit/` folder holds the owner's written instructions and design pictures that the app was built from.

## What is real and what is not

- the sample messages, and the shop name the app starts with, are fictional.
- Only the web inquiry form is connected. Calls, voicemail, texts and email are not connected.
- The app sends nothing by itself. The owner sends every reply.
- The AI model reads messages, drafts replies and proposes links. Plain code makes the truck plan.
- The gas and carbon monoxide wording is fixed text that the model does not write.
- typed questions to Greenhand are answered by the AI model from the day's messages and plan, and an answer can be wrong; the two tap questions are answered by plain code.

## How this was built

To be written by the owner.
