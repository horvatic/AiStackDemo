---
name: draft-checklist
description: Draft a Markdown checklist in chat from a goal or rough notes. Use for planning from supplied text when the user wants a list they can review or copy.
---

Use only the goal, notes and constraints supplied in the conversation. Do not call tools, read the live task list, or write files or tasks.

Use the goal as a short heading. Turn each concrete action into a Markdown checkbox starting with a verb. Combine duplicates, put prerequisites first, and retain any explicit owners or deadlines. If only a goal is supplied, propose a short sequence of useful steps.

Preserve the user's distinction between finished and remaining work with `- [x]` and `- [ ]`. Leave new suggestions unchecked. If an unresolved decision affects the plan, add a short question below the checklist. Do not claim the items were saved.
