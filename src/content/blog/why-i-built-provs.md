---
title: "i keep launching apps nobody asked for, so i built provs"
description: "after ranobe and ficgems, i wanted a place to launch small apps that tells me if anyone actually wants them. provs.app ranks launches by waitlist signups and people who'd pay, not upvotes."
date: "8 Dec 2026"
keywords: "provs, provs.app, launch platform, product hunt alternative, indie app launch, validate demand, waitlist"
tags: ["provs", "web", "personal"]
---

## the pattern

If you've read my posts about [ranobe](/blog/why-did-i-build-ranobe/) and [ficgems](/blog/why-i-built-ficgems/), you know how I build things. I get an idea, I spend my evenings on it, I ship it, and then I find out whether anyone cares.

Usually the answer comes late and it's not great. Ranobe downloader has made me about $5, ever. That's not really a complaint. I like building. But every time, I find out how much people want the thing *after* I've already built all of it.

## launching is weirdly hard to read

When you launch something, you get a burst of numbers: visits, upvotes, maybe a nice comment or two. It feels good for a day. But what does it actually tell you?

An upvote costs one click. Your friends will give you one. People scrolling past will give you one because the icon looks nice. And launch leaderboards mostly measure how big your audience already is and how hard you pushed on launch day, not whether strangers want the product.

What I wanted to know was simple:

- would anyone give me their email to hear when this is ready?
- would anyone pay for it, and how much?

Those are the questions that matter, and no launch site I used was built around them.

## so, provs

[Provs](https://provs.app/?utm_source=atulpatare.in&utm_medium=blog&utm_campaign=why-i-built-provs) (said "proves") is a weekly launch list for indie apps, ranked by proof instead of upvotes. The tagline is "launch it. prove it."

Every app gets a **proof score**, and each signal is worth more the more it costs the person giving it:

- **back it: +1.** one click, signed in. cheap, so it counts least.
- **i'll use it: +3.** join the waitlist with your email.
- **i'd pay: +6.** join the waitlist and pick a price.

So an app with 30 people saying they'd pay beats an app with 150 drive-by clicks. That's the whole idea. The formula is public on the [how ranking works](https://provs.app/ranking?utm_source=atulpatare.in&utm_medium=blog&utm_campaign=why-i-built-provs) page, because a ranking you can't explain is a ranking people will try to game.

A few other rules I cared about:

- **it's weekly, not daily.** launches run monday to sunday (US pacific), so you're not buried an hour later by the next launch. at the end of the week the order freezes and the top three win the week.
- **every app is reviewed by a human** before it goes live. no spam, no broken landing pages.
- **featured spots are labelled.** paying gets you pinned to the top with a badge, but your rank still comes from the same proof score as everyone else's.
- **founders can't back their own app.** obviously.

## the page keeps working after launch week

This is the part I wanted most for my own projects. Each app gets a proper product page with screenshots, features, an FAQ, a founder note and reviews, and the waitlist on it doesn't close when the week ends. It keeps collecting signups, and the founder can export the list and email those people.

I also spent more time than I'd like to admit on the SEO side: structured data, share images for every page, a sitemap, fast pages. A launch page that nobody can find a month later isn't worth much.

## how it's built

For the devs reading: it's Next.js with plain Postgres (no ORM, just SQL through postgres.js), hosted on vercel with supabase for the database.

A few bits I enjoyed:

- **images are compressed in your browser.** icons, screenshots and avatars are resized and turned into WebP before upload, so the server only ever gets small files. Safari can't encode WebP from a canvas, so there's a WASM fallback for that.
- **the proof score is one SQL function.** the live ranking and the frozen final ranking both read from it, so they can't drift apart.
- **launch weeks advance on their own.** a scheduled job moves apps from scheduled to live to launched as weeks start and end. I'm on vercel's hobby plan, so it runs once a day, and voting is closed by the week's end time, not by the job, so nobody can sneak in a vote in between.

And yes, Claude helped a lot, the same way I [wrote about before](/blog/learning-job-queues-with-claude/): to learn, not to vibe code. I still read every line, because if I didn't I wouldn't be able to fix it at 1am.

## why this one matters to me

I'm one person with a full-time job, building this in the evenings like everything else. Provs is partly a tool for me: the next time I have an idea, I want to put a page up and see whether people raise their hand *before* I spend three months on it.

If it helps other solo builders do the same, that's the win. I'd rather someone find out in one week that their idea needs a different audience than find out a year later with $5 in ad revenue, lol.

## what's next

Paid launch tiers, a waitlist report at the end of each launch week, badges you can put on your site, and better protection against vote rings. It's early, and I know it.

If you're building something, [launch it on provs](https://provs.app?utm_source=atulpatare.in&utm_medium=blog&utm_campaign=why-i-built-provs). Even if the app isn't finished, a page with a waitlist is enough to find out if anyone cares.

thanks for reading!
