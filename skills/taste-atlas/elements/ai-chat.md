# AI and chat

**Job** Start with a verb on the thing already open. Use a thread when the next question depends on the last answer.

## Ways to do it

| Way | What happens and where it is live | App | Web |
|---|---|---|---|
| Ask this book | [ElevenReader](https://refero.design/apps/242) names the book and keeps voice and text in one sheet. | Open a form sheet from the reading position. Share the conversation and book ID across input modes. | Use one dialog and return focus to the passage. |
| Ask the article | [Matter](https://refero.design/apps/249) offers related questions alongside a summary in progress. | Let a suggestion fill the editable composer. Preserve the reader's scroll offset. | Attach the summary panel to the article and use buttons for prompts. |
| Schedule from prose | [Tiimo](https://apps.apple.com/us/app/tiimo-to-do-list-planner/id1480220328) groups a brain dump into a plan. | Validate structured tasks and render editable timeline rows. | Show the proposed changes in an ordered list before saving. |
| Sources before answer | [Perplexity](https://refero.design/apps/73) shows the search query and source cards above the answer. | Put a horizontal FlatList before the prose. Open each citation at the corresponding source. | Link inline numbers to a source list. |
| Meeting in progress | [Granola](https://refero.design/apps/313) keeps the note visible above a waveform, elapsed time, pause and End. | Dock an expo-audio control under the editor. Distinguish paused from stopped. | Keep the recorder and elapsed time outside the editable region. |
| Audition a voice | [Pi](https://refero.design/apps/111) marks one voice with fill and a progress ring. | Play one sample at a time. Announce selection and stop on dismissal. | Pair radio choices with an audio preview. |
| Product voice | [CARROT Weather](https://refero.design/apps/56) carries its mascot's voice into replies above the usual tabs. | Reuse the app's message cells. Keep errors literal. | Keep the existing navigation and use an accessible conversation log. |
| Check before acting | [Cash App](https://designcompass.org/en/2025/12/03/cash-apps-new-design-language-and-ai-moneybot/) asks for confirmation on a money command. | Show validated recipient and amount in a native confirmation step. | Route the draft through the normal authenticated payment form. |

**What ordinary looks like** [Loóna](https://refero.design/apps/11) opens a help bot with four FAQ categories and a text field. For a known support path, those choices may be enough.

## Streaming without jumps

- Give the outgoing bubble a stable key. Reserve the next row for work in progress. Replace that status with the first answer block in place. Show only operations that actually happened.
- Keep completed paragraphs mounted. Buffer the incomplete tail and parse it once the block closes. Announce complete thoughts. See [the text demo](../native/INDEX.md#type-motion).
- Follow the end until the reader scrolls away. Offer Jump to latest, Stop and retry. Preserve partial text and the draft on failure. Never execute an action from generated text alone.

<!-- refs:start (generated from data/refs.json) -->
## References

- (candidate) [Tiimo · a plan you can watch shrink](../references/qualities/q-ambient-glance.md#tiimo--a-plan-you-can-watch-shrink): https://apps.apple.com/us/app/tiimo-to-do-list-planner/id1480220328
- (candidate) [Perplexity · sources before the answer](../references/qualities/q-control-state.md#perplexity--sources-before-the-answer): https://apps.apple.com/us/app/perplexity-ai-agent-search/id1668000334
- (candidate) [Granola · one tap into a meeting note](../references/qualities/q-ambient-glance.md#granola--one-tap-into-a-meeting-note): https://apps.apple.com/us/app/granola-ai-meeting-notes/id6739429409
<!-- refs:end -->
