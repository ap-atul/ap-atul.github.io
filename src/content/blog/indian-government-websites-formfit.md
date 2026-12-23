---
title: "indian government websites made me build an app"
description: "slow portals, painful uploads, random 200kb limits and blurry id photos. after one too many admission forms, i built formfit, an offline photo and signature resizer that never uploads your documents anywhere."
date: "27 Nov 2026"
keywords: "government website slow india, image size must be under 200kb, compress photo for form, resize photo for government form, msbte admission documents, compress documents for admission, photo resize app offline, formfit"
tags: ["formfit", "android", "personal", "hot-take"]
---

## the upload button that never works

If you've ever filled in a form on an Indian government website, you know how it goes.

The site takes a minute to load. You fill in ten pages of details. Then you reach the upload step, pick your photo, and get this:

> Image size must be less than 200 KB.

Fine. You compress it, try again, wait for the upload bar to crawl along, and the page times out. Your session has expired. Back to page one.

I've been through this more times than I can count: exam forms, ID cards, scholarship portals and, worst of all, college admission portals. This post is me finally complaining about it properly, and explaining the small app I built because of it.

## slow everything

Government sites in India are slow. Not "a bit sluggish" slow, but "did my internet die?" slow. Pages take forever to load, especially near a deadline when everyone in the state is trying to apply at once. The upload step is the worst part. A 150 KB file can take longer to upload than a whole video on WhatsApp.

And when something fails, you rarely get a useful error. You get a blank page, a generic "something went wrong", or the form quietly resets and you lose everything you typed.

## every site has its own rules

The part that annoys me most is the file restrictions. Every portal picks its own numbers:

- one site wants the photo **under 1 MB**
- another wants it **under 200 KB**
- some want it **between 20 KB and 50 KB**, with a minimum as well as a maximum
- the signature has its own limit, usually even smaller
- some want exact pixel sizes, a specific format like JPG only, or a certain DPI

None of them agree with each other, and most of them don't tell you all the rules until after you've failed the upload once.

## good photos in, awful photos out

Here's the absurd part. Our phones take great photos now. You click a clear, sharp photo, and then you have to crush it down to 50 KB to fit the form. Most people do that with whatever tool they find first, and it turns the photo into a smudgy, blocky mess.

That compressed photo then ends up **printed on your ID card**, your admit card, your certificate. Look at almost anyone's government ID in India and the photo is terrible. It's not because the camera was bad. It's because the system forced it through a tiny file limit, and nobody had a good tool to do it properly.

In 2026, storage is cheap. There is no good reason for a portal to reject a 400 KB photo.

## we pay for this

We pay a lot of tax in this country: income tax, GST on almost everything we buy, fees on top of that for most applications. And the online services we get in return often feel like they were built once, years ago, and never touched again.

I'm not saying nothing has improved. Some services, like DigiLocker and UPI, are genuinely good. But for every one of those, there are dozens of portals where the experience is just painful, and it doesn't feel like anyone is responsible for fixing them.

## the admission portal experience

The worst for me has been college admission portals, especially the state ones run under **MSBTE** in Maharashtra. If you or someone in your family has done diploma admissions there, you'll know.

You need to upload a pile of documents: mark sheets, leaving certificate, caste certificate, domicile, income certificate, Aadhaar, photo, signature. Every single one has to be scanned or photographed, **compressed under the limit**, and uploaded through a slow portal, usually right before the deadline, when the servers are at their worst.

Students and parents who aren't comfortable with technology have a really hard time with this. Many end up paying a cyber café to do it for them. The rest search "compress image to 200kb" and use the first site they find.

## where do your documents go?

That last part worries me the most.

When you search for "compress photo online", you get a list of free websites. You upload your Aadhaar, your PAN card, your mark sheets, your photo and your signature to them, and they hand you back a smaller file.

But you've now sent your most sensitive documents to a server you know nothing about. Who runs it? Do they delete your files afterwards? Do they keep them? Do they sell them? You have no way of knowing. A photo of your face, your signature and your Aadhaar number together is exactly what someone needs to commit identity fraud, open loans in your name, or get a SIM card issued.

Some of these sites are probably fine. But "probably fine" isn't good enough for your Aadhaar.

## so i built formfit

I got tired of all of it, so I built [FormFit](/formfit/). It's a small Android app that does one thing: it makes your photo and signature fit whatever the form asks for.

What it does:

- **exam presets** for SSC, UPSC, IBPS / SBI, Railway RRB, NEET / JEE, state PSCs, PAN card and passport photos, so you don't have to look up the sizes
- **custom sizes** for any portal that doesn't have a preset: set the KB limit, the pixel size and the format yourself
- **meets the KB limit, minimum and maximum**, without blurring the photo more than it needs to
- **smart crop** that keeps your face in frame at exact sizes like 200×230 px
- a **signature cleaner** that turns a phone photo of your signature on paper into dark ink on clean white
- **batch mode** for when you have a pile of documents to get through, like an admission form
- **English and Hindi**
- **no ads, no watermark, no login**

The part I care about most: **FormFit is completely offline.** It doesn't even ask for internet permission, so it *can't* send your photos anywhere, even if it wanted to. Everything happens on your phone, and the results are saved in `Pictures/FormFit`. You can read the [privacy policy](/formfit/privacy-policy/). It's short, because there's nothing to collect.

The presets use commonly published values, but exam rules do change, so always check the official notification for your exam. If it's different, just set a custom size.

## what i actually want

Honestly, I'd rather FormFit didn't need to exist. What I'd really like:

- portals that **accept normal phone photos** and resize them on their side
- **one consistent standard** for photo and signature sizes across government sites
- servers that can **handle the deadline rush**
- **clear error messages** that tell you what's wrong before you upload, not after

Until then, at least you don't have to hand your Aadhaar to a random website to fill in a form.

**[Get FormFit on the Play Store](https://play.google.com/store/apps/details?id=in.atulpatare.compress&referrer=utm_source%3Datulpatare.in%26utm_medium%3Dblog%26utm_campaign%3Dindian-government-websites-formfit)**. It's free. If a portal you use has rules it doesn't handle well, tell me and I'll add a preset.
