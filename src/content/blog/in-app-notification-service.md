---
title: "building an in-app notification service: a simpler knock and novu alternative"
description: "how an in-app notification service works: inbox, unread counts, live updates with sse, web push and postgres. plus knock vs novu pricing, and a lightweight self-hosted alternative"
date: "07 Dec 2026"
keywords: "in-app notification service, notification service, notification inbox api, in-app notifications, knock alternative, novu alternative, knock vs novu, self-hosted notification service, open source notification service, web push notifications, server-sent events, sse, postgres, redis, graphile-worker"
tags: ["tech", "redis", "postgres", "tinypush"]
---

You've built this before. Maybe more than once.

A `notifications` table. An unread count. A bell icon with a red dot. "Mark all as read". Then someone asks why the dot doesn't update until you refresh, so you add WebSockets. Then someone opens two tabs and reads a notification in one, and the other tab still says unread. Then product asks for browser push when the tab is closed.

None of it is hard. All of it is tedious, and almost none of it changes from one app to the next. That's why in-app notification services like <a href="https://knock.app?utm_source=atulpatare.in&amp;utm_medium=blog&amp;utm_campaign=in-app-notification-service" target="_blank" rel="noopener">Knock</a> and <a href="https://novu.co?utm_source=atulpatare.in&amp;utm_medium=blog&amp;utm_campaign=in-app-notification-service" target="_blank" rel="noopener">Novu</a> exist. I've been learning how this works under the hood, starting from a tiny Server-Sent Events example that didn't work, and ended up wanting to build a simpler notification service: the thing I keep rebuilding, minus everything I don't need.

> Heads up: I'm building a product out of this, called **tinypush**. It lives at [tinypush.app](https://tinypush.app). Most of this post is how the pieces work, which is useful whether you use it or build your own.

## what an in-app notification service actually does

When a team says "we need notifications", this is what they end up building:

- **storage**: who got what, and when
- **read state**: unread, seen (badge cleared), read (clicked), archived
- **counts**: the unread number, on every single page load
- **live delivery**: show it now if the user is online
- **catch-up**: show what they missed if they weren't
- **sync**: read it on the laptop, it's read on the phone and in the other tab
- **web push**: reach them when the tab is closed

The first three are CRUD. The rest is where it gets interesting.

## notification services today: knock vs novu vs building your own

**Build it yourself.** The first version takes a few days. A table, an endpoint, a bell. Then you maintain it forever, and the edge cases (reconnects, multiple tabs, dead push subscriptions) show up one support ticket at a time.

**<a href="https://knock.app?utm_source=atulpatare.in&amp;utm_medium=blog&amp;utm_campaign=in-app-notification-service" target="_blank" rel="noopener">Knock</a>.** Developers who use it love it, and it deserves that. Its pricing is per message, defined as one message delivered to one user on one channel. The free plan covers up to 10,000 messages a month, and the first paid plan is $250/month with 50,000 messages, then $0.005 each (<a href="https://knock.app/pricing?utm_source=atulpatare.in&amp;utm_medium=blog&amp;utm_campaign=in-app-notification-service" target="_blank" rel="noopener">pricing</a>). That's fine for a funded team. For a side project or a small SaaS, it's a lot for a bell icon.

**<a href="https://novu.co?utm_source=atulpatare.in&amp;utm_medium=blog&amp;utm_campaign=in-app-notification-service" target="_blank" rel="noopener">Novu</a>.** Open source, with a cheaper cloud plan starting at $30/month, billed on workflow runs (<a href="https://novu.co/pricing?utm_source=atulpatare.in&amp;utm_medium=blog&amp;utm_campaign=in-app-notification-service" target="_blank" rel="noopener">pricing</a>). Self-hosting is where it gets heavy. The <a href="https://docs.novu.co/community/self-hosting-novu/overview?utm_source=atulpatare.in&amp;utm_medium=blog&amp;utm_campaign=in-app-notification-service" target="_blank" rel="noopener">self-hosting docs</a> list an API, a worker, a WebSocket service and a dashboard, plus MongoDB, Redis and S3-compatible storage. The recommended production setup is 3 VMs per service. That's not a flaw: Novu does workflows, digests and multi-channel orchestration, and that needs moving parts. But if you only want a notification inbox, it's a lot to run.

What I want sits in the gap: **one service and Postgres**, that stores notifications and pushes them. That's it.

## real-time notifications with sse, not websockets

Notifications only go one way: server to browser. That's exactly what [Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) are for. It's plain HTTP, the browser reconnects on its own, and there's no protocol upgrade to fight with proxies about.

My first SSE server looked like this, and the client never received a thing:

```js
res.setHeader("Content-Type", "text/event-stream");
res.write(`data hi bro`);
res.write(`data hi bro`);
```

On the wire, that's `data hi brodata hi bro`. Two problems. The format is `field: value`, and without the colon the browser reads `data hi bro` as a field *name*, which it ignores, since only `event`, `data`, `id` and `retry` mean anything. And an event isn't dispatched until a blank line ends it. Fixed:

```js
res.write(`data: hi bro\n\n`);
```

The full set of things you can send:

```
id: 01JEX4V7Q2
event: notification.created
data: {"title":"Bob commented on your post"}
retry: 5000

: this is a comment, the client ignores it
```

- `event` names the event, so the client uses `addEventListener("notification.created", ...)` instead of `onmessage`
- `id` is remembered by the client, and sent back as the `Last-Event-ID` header when it reconnects
- `retry` tells the client how long to wait before reconnecting
- a line starting with `:` is a comment, perfect for heartbeats that keep proxies from closing idle connections

### two catches

**The browser's `EventSource` can't send custom headers.** No `Authorization: Bearer ...`. Its only option is `withCredentials`, for cookies. If your SSE server is on a different domain from the app (and for a hosted service, it always is), third-party cookies are out too. So either pass a short-lived token in the query string, or build the client on `fetch` and read the stream yourself, which lets you send any header.

In Node, the [`eventsource`](https://www.npmjs.com/package/eventsource) package takes a custom `fetch`, so adding a header is easy:

```js
import { EventSource } from "eventsource";

const events = new EventSource("http://localhost:3000/stream", {
  fetch: (input, init) =>
    fetch(input, {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${token}` },
    }),
});
```

It runs on every reconnect too, so a refreshed token gets picked up.

**Six connections per domain on HTTP/1.1.** Per [MDN](https://developer.mozilla.org/en-US/docs/Web/API/EventSource), that limit is per browser and domain, and it's been marked "Won't fix" in Chrome and Firefox. Every tab with a stream open uses one. Serve SSE over HTTP/2 and the problem goes away.

## keeping track of connections

An SSE connection is just a response you never end. To send to a user, you need their response object, so keep a map:

```js
// userId -> Set of open responses (one user, many tabs)
const clients = new Map();

app.get("/stream", (req, res) => {
  const userId = verifyToken(req); // never trust a user id from the browser
  if (!userId) return res.status(401).end();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.flushHeaders();

  if (!clients.has(userId)) clients.set(userId, new Set());
  clients.get(userId).add(res);

  const heartbeat = setInterval(() => res.write(`: ping\n\n`), 15_000);

  req.on("close", () => {
    clearInterval(heartbeat);
    const set = clients.get(userId);
    set.delete(res);
    if (set.size === 0) clients.delete(userId);
  });
});

function sendToUser(userId, event, data) {
  for (const res of clients.get(userId) ?? []) {
    res.write(`id: ${data.id}\nevent: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }
}
```

Two details matter here. Responding with a non-200 like `401` makes the client give up instead of reconnecting forever. And cleaning up on `close` isn't optional: forget it and the map leaks, one dead connection at a time.

## store first, push second

Here's the most important design decision: **the live push is not the notification.** The row in the database is. The push is just a fast way to tell an open tab about it.

Connections drop all the time. Deploys, laptops going to sleep, phones switching networks. If a notification only exists as an SSE message, a dropped connection means a lost notification. If it's a row, the client just asks for what it missed.

```sql
CREATE TABLE notifications (
  id          uuid PRIMARY KEY,  -- uuidv7 / ulid: sorts by time
  tenant_id   uuid NOT NULL,
  user_id     text NOT NULL,
  category    text,
  payload     jsonb NOT NULL,    -- what to show
  metadata    jsonb NOT NULL DEFAULT '{}',  -- what it's about
  created_at  timestamptz NOT NULL DEFAULT now(),
  seen_at     timestamptz,
  read_at     timestamptz,
  archived_at timestamptz
);

CREATE INDEX ON notifications (tenant_id, user_id, id DESC);
```

Ids that sort by time make catch-up a cheap indexed query. On reconnect, `Last-Event-ID` (or a `?since=` param) is the last id the client saw:

```sql
SELECT * FROM notifications
WHERE tenant_id = $1 AND user_id = $2 AND id > $3
ORDER BY id;
```

### payload vs metadata

`payload` is what gets rendered: title, body, icon. The service never looks inside it. `metadata` is context: what it's about, who did it, where clicking goes.

```json
{
  "user_id": "alice",
  "category": "comment",
  "payload": { "title": "Bob commented on your post", "body": "ship it!" },
  "metadata": {
    "context": { "post_id": "123" },
    "actor": { "id": "bob", "name": "Bob" },
    "action": { "url": "/posts/123" }
  }
}
```

With a GIN index, metadata becomes queryable, which unlocks things like "mark everything about post 123 as read when the user opens post 123":

```sql
CREATE INDEX ON notifications USING GIN (metadata jsonb_path_ops);

UPDATE notifications SET read_at = now()
WHERE tenant_id = $1 AND user_id = $2 AND read_at IS NULL
  AND metadata @> '{"context": {"post_id": "123"}}';
```

## the dual write problem

Saving a notification and queueing its delivery are two writes. If the insert succeeds and the queue call fails, the notification is stored but never pushed. I wrote about this exact problem in my [achievement system post](/blog/achievement-system-with-bullmq/), where the fix was an outbox.

With Postgres there's a neater option. [graphile-worker](https://github.com/graphile/worker) is a job queue that lives *in* Postgres. It uses `SKIP LOCKED` to hand each job to one worker and `LISTEN`/`NOTIFY` to wake workers up as jobs come in. Since jobs are rows, adding one can be part of the same transaction:

```sql
BEGIN;

INSERT INTO notifications (id, tenant_id, user_id, payload, metadata)
VALUES ($1, $2, $3, $4, $5);

SELECT graphile_worker.add_job('deliver', json_build_object('id', $1));

COMMIT;
```

Both commit, or neither does. No outbox table, no sweeper.

## more than one server

The `Map` above lives in one process. Run two servers and alice might be connected to server A while her notification gets processed on server B.

A job queue doesn't fix this on its own, because a queue gives each job to **one** consumer. If the job lands on the wrong server, nobody's holding alice's connection. Fan-out needs pub/sub, where **every** subscriber gets every message:

```js
// every server
await sub.subscribe("notifications", (msg) => {
  const { userId, notification } = JSON.parse(msg);
  sendToUser(userId, "notification.created", notification); // no-op if not here
});

// whoever delivers
await pub.publish("notifications", JSON.stringify({ userId, notification }));
```

Redis pub/sub is fire and forget: if nobody's listening, the message is gone. That's fine here, because the database already has it. A missed push is a missed shortcut, not a missed notification.

You could also use Postgres `LISTEN`/`NOTIFY` and skip Redis entirely, at small scale. Keep in mind the [payload limit](https://www.postgresql.org/docs/current/sql-notify.html) is under 8000 bytes by default, so send ids, not whole notifications.

So the full picture:

```
backend ──POST /notify──▶ api ──▶ postgres (row + job, one transaction)
                                      │
                               graphile-worker
                               ├──▶ redis pub/sub ──▶ sse servers ──▶ open tabs
                               └──▶ web push ──▶ closed tabs
```

## web push notifications are a different thing

In-app notifications reach open tabs. Web push reaches the user when the tab is closed, and it works completely differently: you never hold a connection.

The browser gives you a subscription, an endpoint URL plus keys. The endpoint already points at the right push service (Google's for Chrome, Mozilla's for Firefox, Apple's for Safari). You encrypt the payload, sign the request with your [VAPID](https://www.rfc-editor.org/rfc/rfc8292) keys and POST it there. No FCM project, no APNs certificates. Those are for native mobile apps.

```js
import webpush from "web-push";

webpush.setVapidDetails("mailto:you@example.com", VAPID_PUBLIC, VAPID_PRIVATE);

try {
  await webpush.sendNotification(subscription, JSON.stringify({ title, url }));
} catch (err) {
  if (err.statusCode === 404 || err.statusCode === 410) {
    await deleteSubscription(subscription); // dead, don't retry
  } else {
    throw err; // let the queue retry
  }
}
```

The bits that bite:

- **Keep payloads small.** A push service [isn't required to accept more than 4096 bytes](https://www.rfc-editor.org/rfc/rfc8291), and after encryption overhead that's about 3993 bytes of your data. Send a title and a url, or an id the service worker fetches.
- **Dead subscriptions.** A `404` or `410` means the subscription is gone; [delete it and don't retry](https://web.dev/articles/push-notifications-common-issues-and-reporting-bugs). Not every push service reports it reliably, so clean up subscriptions that haven't worked in a while too.
- **iOS only does it for installed web apps.** Web push arrived in [iOS and iPadOS 16.4](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/), for web apps added to the Home Screen. A regular Safari tab on an iPhone gets nothing.
- **The service worker has to be on the app's own domain.** A hosted service can't serve it for you, so it's a file the app has to include.

And one nice trick once you have both channels: wait a little before sending web push. If the user reads it in the app within 30 seconds, skip the push.

## so i'm building tinypush, a self-hosted notification service

Everything above is what I'd want from a service, without running four services to get it. Here's the shape I'm going for:

```
POST  /v1/notifications             { userIds, category, payload, metadata, webPush }
GET   /v1/inbox/notifications       ?cursor=&status=unread
GET   /v1/inbox/count               { unread, unseen }
PATCH /v1/inbox/notifications/:id   { read: true }
POST  /v1/inbox/mark-all            { action: "read" }
GET   /v1/inbox/stream              sse
```

Your backend calls `send({ userIds, payload })`. Tinypush stores it, pushes it to open tabs, and tracks sent, seen and read. Add `webPush: true` and it goes out as web push too. Your frontend gets a tiny headless client and renders it however it wants. If you'd rather not build the UI, there's a ready-made inbox you can drop in.

Under the hood it's what this post describes, minus Redis: Node to start, Postgres with graphile-worker, and Postgres `LISTEN`/`NOTIFY` to get live updates to every server. Redis pub/sub only comes in if it outgrows that. The SSE gateway is the part I want to move to Rust later, since that's where memory per connection actually matters (and I'm learning Rust anyway).

Just as important is what it **won't** do:

- no workflow builder
- no template engine, the payload is your JSON
- no email or SMS, at least not at first
- no multi-step orchestration

Those are all real features, and Knock and Novu do them well. Tinypush is for when you don't need them.

It's early. You can follow along at [tinypush.app](https://tinypush.app), and the first real user is the project I'm working on at my company. If you've built this yourself and hit a problem I didn't mention, I'd really like to hear it.

## if you build your own notification system

Plenty of you will, and that's a fine call. What I'd tell you:

- **Store first, push second.** The row is the notification; the push is a hint.
- **Use SSE** unless the browser also needs to send things over the same connection. Serve it over HTTP/2.
- **Never trust a user id from the browser.** Sign a token on your backend.
- **Clean up on `close`**, and send heartbeats.
- **Use ids that sort by time**, so catch-up is one indexed query.
- **Write the job in the same transaction as the row.** With Postgres, graphile-worker makes that one line.
- **A queue is not fan-out.** More than one server needs pub/sub.
- **Treat `404` and `410` from push services as final.** Delete the subscription.
