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

- The sample messages, and the shop name the app starts with, are fictional.
- Only the web inquiry form is connected. Calls, voicemail, texts and email are not connected.
- The app sends nothing by itself. The owner sends every reply.
- The AI model reads messages, drafts replies and proposes links. Plain code makes the truck plan.
- The gas and carbon monoxide wording is fixed text that the model does not write.
- Typed questions to Greenhand are answered by the AI model from the day's messages and plan, and an answer can be wrong; the two tap questions are answered by plain code.

## How this was built

Every line of this app's code was written by Meta's Muse Ember model (muse-ember-1.0) working in Muse Code, on December 2, 2026, during the Muse Ember Hackathon.

- Ember built the app in 20 pieces, one piece per session. Each session was fresh and ran by itself from one written request. A script that is not part of this repository started each session and tested the app between pieces.
- That script was started twice by mistake, so two Ember sessions overlapped for about three minutes. Piece 2 was built by two Ember sessions and piece 3 was worked on by two at once, which is why some pieces have more than one commit. Every one of those sessions was Ember.
- Ember worked from a written brief, design pictures and one written request per piece. The owner prepared those with a different AI model (Claude). They are in the kit folder as their own commits, which say they were not written by Ember. The kit is written instructions and pictures. It includes the colour values, the fixed safety wording, the names of the server's addresses, and the shapes and measurements of the two picture files (Greenhand and the Dispatchr mark). The script that ran the build was also written with Claude.
- Pieces 12 to 20, and the commits named "Review round 3" and later, came after the owner looked at the app himself and asked for changes. Claude wrote his requests down in plain words, in kit/6-owner-changes.md, kit/7-second-look.md and kit/8-third-look.md, and Ember wrote all of the code, including both picture files. For the look, the Greenhand character and the movement, Ember read the written advice of a published design skill called frontend-design. It was told not to open that skill's example files and to copy no code.
- A second, different AI model (GPT-6.2 Sol, in Codex) reviewed and tested the app after piece 11. It was told to write no code and to change no file. Its written reports went to Ember, and Ember wrote every fix. Claude also checked the app in a browser under the same rule, and what it found went to Ember in writing. The commits named "Review round" are Ember's fixes and changes from those written reports.
- Before the owner knew that only Muse Ember may write the code, he built an earlier app for the same idea with other AI models. None of that code is in this repository. That app's calls to the Muse Ember API used the same hackathon credit.
- The record of each Ember session is kept outside this repository and is turned in with the entry.
