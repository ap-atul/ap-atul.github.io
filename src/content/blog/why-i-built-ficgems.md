---
title: "from scraping stories to building ficgems"
description: "after years of building scraper apps like ranobe, i built ficgems.com, a small tracker for web fiction on royal road and wattpad that sends readers back to the real sites."
date: "27 Nov 2026"
keywords: "ficgems, web fiction tracker, royal road, wattpad, web novel directory, ranobe"
tags: ["ficgems", "web", "personal"]
---

## where i'm coming from

If you read my [ranobe post](/blog/why-did-i-build-ranobe/), you already know my history. I've been scraping stories for years. Ranobe pulls light novel chapters off other sites and shows them inside my app. That's what I know how to build, and I've been doing it on android for a long time.

## the thing about scraping

When an app scrapes a site and shows the content itself, the reader never visits that site. They don't see the author's page, they don't leave a comment, they don't follow, and they don't see the ads or the patreon link that keep the author and the site going. The site still pays for the traffic, and the writer doesn't get much out of it.

Google doesn't like it either. That's why ranobe was never on the play store, and why I had to make a downloader version just to get something listed.

I love reading web fiction. Some of the best stories I've read were written by someone posting a chapter a week on royal road, for free, after their day job. So this time I wanted to build something that helps those people too, not just the readers.

## so, ficgems

[FicGems](https://ficgems.com/?utm_source=atulpatare.in&utm_medium=blog&utm_campaign=why-i-built-ficgems) is the thing I wanted to build instead. It's a tracker and a directory for web fiction. Right now it covers royal road and wattpad, and I want to add more sites later.

The rule is simple: **ficgems doesn't host a single chapter.** Each story gets a page with the cover, the description, the rating, the chapter count, the tags and whether it's ongoing or finished. Then there's a big button that takes you to the original site to read it. The reading, the comments and the follows all happen on the author's page, where they should.

What you can do on it:

- browse around 2,200 stories by genre, tag, author, rating, length and status
- find "books like" something you just finished and loved
- keep your own list (reading, want to read, finished), track which chapter you're on, and hit "continue reading" to jump back to the source

The list lives in your browser. There are no accounts and no sign-ups, and I don't want your email.

## yes, there's still a scraper

I won't pretend there isn't. Something has to collect the titles and covers. But I wrote it differently this time. It's a small browser extension that only reads listing pages, through my own browser, slowly: one request every few seconds, and it stops the moment a site pushes back. It collects metadata, the stuff that's already on a book's back cover, never the chapters.

And every page on ficgems points back to where the story actually lives. If an author wants their listing fixed or taken down, they can ask and I'll do it.

It's the same skill I've been using for years, just pointed the other way. Ranobe brings stories into an app. Ficgems sends readers out to the sites and the writers.

## why this one matters to me

I'm one person with a full-time job, building this in the evenings like I build everything else. Ficgems won't make me rich, and I already know how my apps do on that front (ranobe downloader has made me about $5, ever, and it's at zero now, lol).

But this is a project I can explain to anyone without adding "well, technically..." at the end. If someone finds a story through ficgems, reads all of it on royal road, and leaves the author a comment saying it made their week, that's a win. It's a small one, but it's the kind I want.

## what's next

More sites, better recommendations, and an easier way for authors to add their own stories. It's still basic and I know it. I'm going to keep working on it.

If you read web fiction, give it a try. And if you write it, thank you, really. I hope ficgems sends a few new readers your way.

thanks for reading!
