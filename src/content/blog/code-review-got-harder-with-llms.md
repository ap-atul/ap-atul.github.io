---
title: "llms made writing code faster, and reviewing it harder"
description: "generating a 400 line pr now costs nothing, but reading it costs the same as ever. llm code looks clean and confident, the author can't always explain it, and the reviewer ends up being the first person to actually read it."
date: "03 Dec 2026"
keywords: "llm code review, ai generated code review, reviewing ai code, vibe coding pull requests, claude code review, ai pull requests, code review llms"
tags: ["hot-take", "llms", "tech"]
draft: false
---

Everyone says LLMs make developers faster, and for writing code they do. You describe what you want, and a few seconds later you have a feature, tests and a nice commit message.

But code doesn't ship once it's written. Someone has to review it. That part didn't get faster. If anything, it got a lot harder.

## the cost moved, it didn't go away

Before LLMs, a 400 line PR meant someone spent a day or two writing 400 lines. The size of the PR roughly matched the effort behind it, and people kept PRs small because writing big ones was tiring.

Now generating 400 lines takes a minute. Reading 400 lines still takes the same time it always did. So PRs got bigger, there are more of them, and all the effort the author saved landed on the reviewer's desk.

A while back I got a PR for what should have been a small feature: export a list of sessions to CSV. It was close to 600 lines. There was a new date helper that did the same thing as one we already had, a query that loaded every row into memory before writing the file, and a test file that mocked the database so thoroughly it wasn't testing anything. Each piece looked fine on its own. It took me longer to review than it would have taken me to write the feature myself.

## it looks right

Bad code used to look bad. Messy names, copy pasted blocks, no tests, weird formatting. Those were the signals that told you to slow down and read carefully.

LLM code has none of those signals. It's well named, nicely formatted, has comments and comes with tests. It reads like it was written by someone who knows what they're doing. And that's exactly the problem, because the bugs are still there, they're just hidden inside confident looking code.

The bugs I worry about aren't syntax errors, those get caught anyway. They're things like:

- a retry wrapped around a call that isn't safe to run twice
- a missing `await` that only matters under load
- an `if` that handles the happy path and quietly ignores everything else
- a query that works on 100 rows and falls over on 10 million

I wrote about [an achievement system that pays real money](/blog/achievement-system-with-bullmq/), where a job running twice means paying someone twice. An LLM will happily add a retry there, because retries look like good engineering. Spotting why that's dangerous needs someone who understands the whole system, not just the diff.

## the author can't answer questions

Code review used to be a conversation between two people who understood the code. I ask "why did you do it this way?", you explain, and one of us learns something.

Now the answer is sometimes "that's what Claude wrote". Which means the person who opened the PR hasn't really read it either, and the reviewer is the **first human to actually read the code**. That isn't a review anymore, that's me doing the author's job.

## the tests agree with the code

When the same model writes the code and the tests, the tests check what the code does, not what it should do. If the code has a bug, the test often has the same bug baked in. Everything is green, coverage looks great, and nothing was really tested.

Add a lot of mocking on top and you get tests that would pass even if you deleted half the function.

## nobody owns it

When you write code yourself, you defend it in review. You know why every line is there, and you care if someone pokes a hole in it. Writing it is what makes it yours.

Generated code doesn't feel like that. Nobody's attached to it, so review comments don't get a discussion, they get a regenerated version. And now I have to review the whole thing again, because something else probably changed too.

## what i think should change

I'm not saying don't use LLMs. I use Claude every day. But a few rules would make reviews bearable again:

- **read every line before you open the PR.** If you can't explain a line, it isn't ready for review.
- **write the PR description yourself**, in your own words. If you can't explain the change without asking the model, you don't understand it yet.
- **keep PRs small**, even if generating a big one is easy. Review effort hasn't changed, so the size limits shouldn't either.
- **reviewers should ask "walk me through this"** more often, and it's fine to block a PR the author can't explain.
- **an LLM reviewer is a good first pass**, it catches typos and obvious stuff. It doesn't replace someone who knows why the system works the way it does.

The best use of LLMs I've found is the opposite of "write it for me". When I wanted to understand job queues, I used Claude to [learn how bullmq works under the hood](/blog/learning-job-queues-with-claude/) and then wrote my own. That kind of use makes you a better reviewer, not a worse one.

I also wrote about the other side of this: [what happens to us when we stop writing code ourselves](/blog/llms-making-devs-forget-how-to-code/).

Writing code got cheap. Understanding it didn't. Somebody has to do that part, and right now it's mostly the reviewer.
