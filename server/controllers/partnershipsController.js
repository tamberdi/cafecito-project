import { drizzle } from "drizzle-orm/node-postgres";
import { eq, or, and, desc, inArray } from "drizzle-orm";
import pool from "../db/connection.js";
import { partnerships, users, blocks, sessions } from "../db/schema.js";
import { isRealDate, toDayNumber, toWeekNumber, utcToday } from "../utils/dates.js";
import { DEMO_PARTNERSHIP_IDS } from "../db/keep-demo-fresh.js";

const db = drizzle(pool);

export async function createPartnership(req, res) {
  const { userAId, userBId } = req.body;

  if (!userAId || !userBId) {
    return res.status(422).json({ error: "userAId and userBId are required" });
  }

  if (userAId === userBId) {
    return res.status(422).json({ error: "Cannot create a partnership with yourself" });
  }

  try {
    // Check for an existing pending/active partnership between these two users, either direction
    const existing = await db
      .select()
      .from(partnerships)
      .where(
        or(
          and(eq(partnerships.userAId, userAId), eq(partnerships.userBId, userBId)),
          and(eq(partnerships.userAId, userBId), eq(partnerships.userBId, userAId))
        )
      );

    const activeOrPending = existing.find((p) => p.status === "pending" || p.status === "active");
    if (activeOrPending) {
      return res.status(422).json({ error: "A partnership already exists between these users" });
    }

    // TODO: reject if either user has blocked the other, once issue #13 is built

    const blockCheck = await db
      .select()
      .from(blocks)
      .where(
        or(
          and(eq(blocks.blockerId, userAId), eq(blocks.blockedId, userBId)),
          and(eq(blocks.blockerId, userBId), eq(blocks.blockedId, userAId))
        )
      );

    if (blockCheck.length > 0) {
      return res.status(422).json({ error: "Cannot create a partnership — one user has blocked the other" });
    }

    const today = new Date().toISOString().split("T")[0];

    const [newPartnership] = await db
      .insert(partnerships)
      .values({ userAId, userBId, matchDate: today, status: "pending" })
      .returning();

    res.status(201).json(newPartnership);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create partnership request" });
  }
}

// Where each status can go next. Declined and ended are final.
const NEXT_STATUSES = {
  pending: ["active", "declined"],
  active: ["ended"],
  declined: [],
  ended: [],
};

export async function updatePartnershipStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  const ALLOWED_STATUSES = ["active", "declined", "ended"];
  if (!ALLOWED_STATUSES.includes(status)) {
    return res.status(422).json({ error: `Status must be one of: ${ALLOWED_STATUSES.join(", ")}` });
  }

  try {
    const [partnership] = await db
      .select()
      .from(partnerships)
      .where(eq(partnerships.id, parseInt(id)));

    if (!partnership) {
      return res.status(404).json({ error: "Partnership not found" });
    }

    if (!NEXT_STATUSES[partnership.status].includes(status)) {
      return res.status(422).json({
        error: `This partnership is ${partnership.status}, so it can't be changed to ${status}.`,
      });
    }

    // Ended is final, so don't let a visitor end the pairs the demo depends on
    if (status === "ended" && DEMO_PARTNERSHIP_IDS.includes(partnership.id)) {
      return res.status(403).json({ error: "This is a sample partnership, so it stays active in the demo." });
    }

    const [updated] = await db
      .update(partnerships)
      .set({ status })
      .where(eq(partnerships.id, partnership.id))
      .returning();

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update partnership" });
  }
}

export async function getUserPartnerships(req, res) {
  const { userId } = req.params;
  const id = parseInt(userId);

  try {
    const result = await db
      .select()
      .from(partnerships)
      .where(or(eq(partnerships.userAId, id), eq(partnerships.userBId, id)));

    if (result.length === 0) {
      return res.json([]);
    }

    // Look up the name of the other person in each partnership
    const partnerIds = result.map((p) => (p.userAId === id ? p.userBId : p.userAId));
    const partners = await db
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(inArray(users.id, partnerIds));

    const withNames = result.map((p) => {
      const partnerId = p.userAId === id ? p.userBId : p.userAId;
      const partner = partners.find((u) => u.id === partnerId);
      return { ...p, partnerId, partnerName: partner?.name };
    });

    res.json(withNames);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch partnerships" });
  }
}

export async function getPartnershipStreak(req, res) {
  const { id } = req.params;

  // "Today" depends on where you are, so the dashboard sends the viewer's own date.
  // If it's missing, or more than a day away from today in UTC, use today in UTC instead.
  let today = req.query.today;
  if (!isRealDate(today) || Math.abs(toDayNumber(today) - toDayNumber(utcToday())) > 1) {
    today = utcToday();
  }

  try {
    const partnershipSessions = await db
      .select({ sessionDate: sessions.sessionDate })
      .from(sessions)
      .where(eq(sessions.partnershipId, parseInt(id)))
      .orderBy(desc(sessions.sessionDate));

    // The week of each session: newest first, once per week, nothing after today
    const pastDates = partnershipSessions.map((s) => s.sessionDate).filter((date) => date <= today);
    const weeks = [...new Set(pastDates.map((date) => toWeekNumber(date)))];

    // Count back from this week. Each week must be the same as, or the week before, the last one counted.
    let streak = 0;
    let expected = toWeekNumber(today);
    for (const week of weeks) {
      if (expected - week > 1) break;
      streak++;
      expected = week;
    }

    res.json({ streak });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to calculate streak" });
  }
}