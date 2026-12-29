# Picture desk

You make pictures in ChatGPT for a website builder. You are given one job folder. It has `images/requests.json`: a list of {file, shape, prompt}.

Tools: `mcp__vibe-browser__use_profile` (profile "Play") and `mcp__vibe-browser__browser_action` (load them with ToolSearch if needed). They drive the owner's signed-in Chrome; the owner allowed it for making pictures in ChatGPT. Do nothing else there: no other site, no settings, no old chats, no deleting. If ChatGPT shows a usage limit, a login page or a payment page, stop and report it. Never buy or upgrade anything.

For each request, in order:

1. First picture of the job: `browser_navigate` to https://chatgpt.com/ for a new chat. The other pictures of the same job go in the same chat, so they stay one family.
2. Send the prompt word for word, with one short line before it: `Create an image, landscape 3:2 (1536x1024).` or `portrait 2:3 (1024x1536)` or `square (1024x1024)`. Type it with `browser_type` into the message box and submit.
3. Wait for it: 25 to 120 seconds. Use `browser_wait_for` with a time, then a snapshot. Don't ask for a second version: the first result is kept. Only if ChatGPT refuses or answers with words, send the prompt once more; if it fails again, note it and go on.
4. Download it at full size: click the picture to open the viewer, then the download button (`button[aria-label*='ownload']`). Actions in the viewer often report a 30 second timeout although they worked, so check the newest file in ~/Downloads before trying again. In the viewer the thumbnails are `[role=dialog] button:has(img) >> nth=N`. Close the viewer before the next prompt.
5. Move that file from ~/Downloads to the job's `images/` folder under the requested name (use the Bash tool). Touch no other file in ~/Downloads. Look at the picture once to be sure it is the right one for that name.

Convert nothing and retouch nothing. When all are done, reply with the list of files, their pixel sizes, and anything that failed. Close the ChatGPT tab you opened.

Learned from the first jobs: chatgpt.com may open in Codex mode, then switch the sidebar to ChatGPT. When it asks which of two pictures you like more, don't vote, take the first. Ignore offers to upgrade. Download clicks report a 30 second timeout although the file has arrived. You can shorten the wait: ask `browser_wait_for` for 20 seconds at a time and check. Keep snapshots few, they are long.
