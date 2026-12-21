---
title: "how i moved a production planetscale database to another region"
description: "how i planned and ran a cross-region move of a planetscale mysql database, with a next.js app on vercel reading from it: the plan, the cutover, checking every table, and what the latency looked like before and after"
date: "21 Dec 2026"
keywords: "planetscale region migration, change planetscale region, vercel function region, next.js database latency, move database to another region, preferredRegion deprecated, pscale dump restore, mysql migration, cross region latency, vercel instant rollback"
tags: ["tech", "mysql", "nextjs", "vercel"]
ogImage: "../../assets/blog/moving-planetscale/og.jpg"
---

When we first set up our database on PlanetScale, there was one region to pick: `us-east-1`. PlanetScale was new, the other regions came later. Our users are on the other side of the world, so we knew from day one that the database was far away, and that one day it would have to move.

![a dotted globe with a stream of data leaving the main branch in us-east-1 and crossing the horizon to main-new in the new region](../../assets/blog/moving-planetscale/globe.webp)

This is how I did it: a production MySQL database, moved to a different continent, with servers, workers, crons and a Next.js site on Vercel depending on it.

> Heads up: I've kept the product out of this. Branch and table names are made up, and the numbers are rounded.

## what the distance was costing

Our servers already ran close to the users, and so did the Vercel functions behind the site. The database was the one piece left on the other side.

That matters more than it sounds, because the distance isn't paid once per page. It's paid once per round trip to the database, and even tidy code makes a few of those. Take a normal paginated list:

```ts
const [projects, total] = await Promise.all([
  db.project.findMany({
    where: { ownerId },
    select: {
      id: true,
      name: true,
      plan: { select: { name: true } },
      members: { select: { user: { select: { name: true } } } },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  }),
  db.project.count({ where: { ownerId } }),
]);
```

There's no n+1 here. The count runs in parallel, and it's the same number of queries for 20 rows or 200. But by default, Prisma loads relations with separate queries: the projects first, then their plans and members, then the users behind those members. Each level needs the ids from the one before it, so it has to wait for a full round trip.

Next to the database, nobody would ever notice. At about 200ms per trip, a handful of them is a second, while MySQL itself is only busy for a few milliseconds. One of our busier lists looked like that: well indexed, batched, paginated, and still over a second.

You can save a trip here and there with joins or caching. But moving the database makes every trip short, for every query, without touching the code.

It also only works if the code and the database sit together:

| code runs | database is | a page with five round trips costs about |
| --- | --- | --- |
| near the database | far from users | 200ms, for the one request |
| near the users | far from users | 1000ms |
| near the users | near the users | a few ms |

We were in the second row, and I wanted the third.

## getting a number first

Before planning anything, I wrote a small script that runs on a production server, inside the same network and region as the real app. A laptop has its own distance to the database, so its numbers don't mean much here.

```js
await db.query("SELECT 1"); // open the connection first, don't time that

const times = [];
for (let i = 0; i < 30; i++) {
  const start = performance.now();
  await db.query("SELECT 1");
  times.push(performance.now() - start);
}
times.sort((a, b) => a - b);
console.log("p50", times[15]);
```

`SELECT 1` does no work, so what's left is the network. The script also timed the queries behind that busy list, because a faster ping is nice but the list is what people feel.

I ran it against staging too. Staging's database was already in the new region, so it told me what to expect after the move: a ping of about 3ms. That's a useful thing to have in your pocket. It turns "it should be faster" into a number you can check on the night.

## picking the approach

PlanetScale branches [can't change region](https://planetscale.com/docs/plans/regions) once they're created. Their recommended route is a new branch in the new region, then dump, restore, promote, and swap the credentials. It needs some downtime, because anything written after the dump wouldn't be in the copy.

There were two other options I ruled out:

- **[Read-only regions](https://planetscale.com/docs/vitess/scaling/read-only-regions)** put a replica near your users. Writes still travel to the primary though, and it's a cost every month. It fits when your users are spread over continents. Ours aren't.
- **The [import tool](https://planetscale.com/docs/vitess/imports/database-imports)** moves a database in with no downtime, but it's documented for external MySQL databases, not for going from one PlanetScale branch to another.

Our database is small enough to dump and restore in minutes, so a short window in the quietest hour was the simplest thing that works. Simple also means that at every step I can say exactly what state things are in.

## the plan

I wrote the whole thing down as a runbook: every command in order, what to check after each one, and how to go back. These are the parts that needed actual thinking.

### who writes to the database

I listed every password on the production branch and who uses it. That list decided the shape of the whole night.

Only one app writes: the backend, with its servers, worker and crons. The Next.js site only reads. So stopping the backend stops every write, and the site can **stay up** the whole time, reading from the old database, and switch over afterwards. The downtime only touches one app.

### paying for two production branches

PlanetScale's Base plan [includes one production branch](https://planetscale.com/docs/planetscale-plans.md), and a database must always have at least one. So you can't demote the old one first, and there has to be some overlap.

But a new branch starts as a development branch, and you can restore into it and check it like that. I only promoted it at the end, and demoted the old one the same night. The overlap was well under an hour, which costs cents.

### picking the hour

Low traffic is the obvious part. I also went through the cron schedules, and sorted them into two groups. Jobs that run every few minutes or every hour catch up by themselves. Daily jobs don't, so you need to know which ones are near your window, and whether waiting a day is fine. Watch the timezones here, since "midnight" for your users is some odd hour in UTC.

Webhooks got the same treatment. Most providers retry failed deliveries, some don't. For the ones that don't, the plan was to not trigger anything during the window and check them afterwards.

### the way back

Until writes are turned on again, the old database is untouched. Going back is just starting the app with the old connection string, and nothing is lost.

After the first write lands in the new database, going back would lose data, so from there you only fix forward. That line was marked in the runbook, so everything worth checking had a place on the right side of it.

## the cutover

The new branch, created from the old one:

```sh
pscale branch create my-db main-new --from main --region <new-region> --wait
```

This copies the schema, so the restore only needs to bring the data. From here until the end, no schema changes get deployed.

Then stop the backend, dump and restore:

```sh
pscale database dump my-db main --output ./dump
pscale database restore-dump my-db main-new --dir ./dump --data-only --threads 8
```

The restore uses a single thread by default, so `--threads` makes a real difference to how long you're down.

One thing to know if your backend runs on a container platform: many of them start a stopped machine again when a request comes in. So "stopped" needs checking more than once, and I didn't want to rely on it alone. After the dump, I also checked the old database for any row created or updated after the dump began. There were none, so the copy was complete.

Next, promote the new branch at the size production needs, and turn on safe migrations:

```sh
pscale branch promote my-db main-new --cluster-size PS-10
pscale branch safe-migrations enable my-db main-new
```

A new branch starts on the small development size, so the size is worth setting explicitly. `--cluster-size` needs a recent `pscale`, so update the CLI first. Safe migrations go on after the restore, because they block direct schema changes.

Last, the credentials. PlanetScale passwords belong to a single branch, so the new branch gets its own set, with the same roles as before. The new connection string goes into the app's secrets, a deploy applies it, and the backend comes back up on the new database.

Then the same script, on the same server. The ping was **3ms**, just like staging said it would be.

## checking that nothing was lost

Row counts are a good first check, but two tables can have the same number of rows and different contents. So I compared the contents too, without downloading either database. MySQL can boil a whole table down to three numbers:

```sql
SELECT COUNT(*), BIT_XOR(crc), SUM(crc)
FROM (
  SELECT CRC32(CONCAT_WS('|',
    IFNULL(id, '<NULL>'),
    IFNULL(title, '<NULL>'),
    IFNULL(updated_at, '<NULL>')
  )) AS crc
  FROM projects
) t;
```

Every row becomes one checksum over all of its columns, and then:

- **`COUNT`** catches missing rows.
- **`BIT_XOR`** catches changed values, and doesn't care what order the rows come back in.
- **`SUM`** covers a blind spot in XOR. Two identical rows cancel each other out, so XOR can't see a duplicate pair go missing. The sum can.
- **The `<NULL>` marker** is there because `CONCAT_WS` skips nulls. Without it, a null that became an empty string could go unnoticed.

A small script builds this query for every table from `information_schema.COLUMNS`, runs it on both branches and prints the tables that differ. `pscale connect` gives you a local port for each branch, so there are no passwords to pass around. The old database is frozen, which means you can run this whenever you like: any difference has to be a write that came after the switch.

And that's what it showed. Everything matched, apart from a couple of rows that had been updated on the new database since. The schema was a one-liner, and it printed nothing:

```sh
diff <(pscale branch schema my-db main) <(pscale branch schema my-db main-new)
```

## the next.js side

With the backend done, the site was next. Because it only reads, there was no rush and no downtime. It needed two things to be true: functions in the right region, and the new connection string.

**The region.** Ours was already set. If yours isn't, new Vercel projects run in `iad1`, which is the same place as AWS `us-east-1`. It's one line in `vercel.json`:

```json
{
  "regions": ["<your-region>"]
}
```

Vercel's own [recommendation](https://vercel.com/docs/regions) is to run functions in the same region as the database, or as close as possible. Some older code sets this per route with `export const preferredRegion`. That's [deprecated in Next.js](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/preferredRegion) now, so it's better to keep the region in one place.

**The connection string.** Changing `DATABASE_URL` in the project settings doesn't affect what's already live, because [existing deployments keep their original values](https://vercel.com/docs/environment-variables). You need a new deployment. I like that, because it makes the switch one clear moment. If you're moving the functions as well, put the region and the new URL in the same deployment, so they never end up apart.

Preview deployments have their own variables. Ours point at staging, so there was nothing to change.

If you want to confirm which database a deployment uses, look at the **username** in the connection string. With PlanetScale's default hostname, the host is the same for every region, and the username decides which branch you reach.

### instant rollback remembers the old database

This one is worth planning for. If deployments keep their old variables, then an Instant Rollback next week, for some unrelated bug, brings back a deployment that still has the old connection string.

So deleting the old branch's passwords is part of the cleanup. After that, a rollback that far fails right away with a clear error, instead of quietly using a retired database.

## closing it out

Once both apps were on the new database, I set the new branch as the default and demoted the old one:

```sh
pscale branch demote my-db main
pscale backup create my-db main-new
```

The backup is there because a new branch doesn't come with the old one's backups. It gets its own schedule, but I wanted one from that night and not from whenever the schedule first ran.

Then the checks outside the database: webhook deliveries during the window, error tracking, and the cron monitors. Those flag the runs that were skipped while the backend was down, which is what you'd expect them to do.

The old branch stays for about a week as a development branch, along with the dump. When it goes, there are two things to be careful with:

- **The new branch is a child of the old one**, because it was created from it. `pscale branch delete` has a `--delete-descendants` flag that would take production along with it. So production gets deletion protection (`pscale branch update my-db main-new --deletion-protected`) and gets moved out from under the old branch first.
- **The dump is the whole production database in plain text.** Keep it out of git, and delete it when the week is over.

And one change to the daily workflow: deploy requests now target the new branch, and new development branches need `--region`, so they don't end up in the old one.

## before and after

Same server, same script, same code:

| | before | after |
| --- | --- | --- |
| one round trip | ~200ms | ~3ms |
| the busy list | over a second | under 50ms |

Not one query was rewritten to get there. The queries were fine all along, they just don't travel as far now.

If you're planning the same move, most of the work is before the night. Know who writes to your database, know what you can still undo at each step, and have a number from before to compare with. After that, the cutover is a list of commands you've already thought about.
