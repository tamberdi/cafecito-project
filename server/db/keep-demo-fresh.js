import { drizzle } from "drizzle-orm/node-postgres";
import { eq, desc, sql } from "drizzle-orm";
import pool from "./connection.js";
import { sessions } from "./schema.js";
import { toDayNumber, utcToday } from "../utils/dates.js";

const db = drizzle(pool);

// The two sample pairs: Reina & Ben, and Sofia & Marco.
export const DEMO_PARTNERSHIP_IDS = [1, 2];

// When a sample pair's newest session is more than a week old, move all of that
// pair's sessions forward by whole weeks, so it lands within the last 7 days.
// This only changes dates. It never adds or deletes a session.
export async function keepDemoFresh() {
  try {
    for (const id of DEMO_PARTNERSHIP_IDS) {
      const [newest] = await db
        .select({ sessionDate: sessions.sessionDate })
        .from(sessions)
        .where(eq(sessions.partnershipId, id))
        .orderBy(desc(sessions.sessionDate))
        .limit(1);
      if (!newest) continue;

      const daysOld = toDayNumber(utcToday()) - toDayNumber(newest.sessionDate);
      const weeksToMove = Math.floor((daysOld - 1) / 7);
      if (weeksToMove < 1) continue;

      await db
        .update(sessions)
        .set({ sessionDate: sql`${sessions.sessionDate} + ${weeksToMove * 7}::int` })
        .where(eq(sessions.partnershipId, id));
      console.log(`Demo: moved partnership ${id}'s sessions forward ${weeksToMove} week(s)`);
    }
  } catch (err) {
    console.error("Could not refresh the demo sessions:", err);
  }
}