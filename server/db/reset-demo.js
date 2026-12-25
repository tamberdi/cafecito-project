import { drizzle } from "drizzle-orm/node-postgres";
import { and, eq, inArray, notInArray, or } from "drizzle-orm";
import pool from "./connection.js";
import { users, languages, partnerships, sessions, topics, sessionTopics, reports, blocks } from "./schema.js";
import { DEMO_PARTNERSHIP_IDS } from "./keep-demo-fresh.js";
import { daysAgo } from "../utils/dates.js";

const db = drizzle(pool);

// The sample people, exactly as a visitor should find them.
const SAMPLE_PEOPLE = [
  { id: 1, name: "Reina Vidal", timezone: "Europe/Madrid", speaks: "Spanish", learning: "English", level: "intermediate" },
  { id: 2, name: "Marco Rossi", timezone: "Europe/Rome", speaks: "Italian", learning: "Spanish", level: "beginner" },
  { id: 3, name: "Yuki Tanaka", timezone: "Asia/Tokyo", speaks: "Japanese", learning: "English", level: "advanced" },
  { id: 4, name: "Sofia Reyes", timezone: "America/Mexico_City", speaks: "Spanish", learning: "Italian", level: "intermediate" },
  { id: 5, name: "Ben Carter", timezone: "America/Chicago", speaks: "English", learning: "Spanish", level: "intermediate" },
];

// "days" is how many days ago each session happened, so the demo always looks recent.
const SAMPLE_SESSIONS = [
  // Reina & Ben
  { partnershipId: 1, days: 3, minutes: 45, topic: "past tense", notes: "Practiced past tense" },
  { partnershipId: 1, days: 10, minutes: 30, topic: "small talk", notes: "Talked about weekend plans" },
  { partnershipId: 1, days: 17, minutes: 40, topic: "food", notes: "Compared school lunches in Madrid and Chicago" },
  { partnershipId: 1, days: 24, minutes: 30, topic: "food", notes: "Ordering food: Ben can ask for the bill now" },
  { partnershipId: 1, days: 31, minutes: 35, topic: "small talk", notes: "First cafecito: introductions and hometowns" },
  // Sofia & Marco
  { partnershipId: 2, days: 1, minutes: 20, topic: "vocabulary", notes: "Quick vocabulary review" },
  { partnershipId: 2, days: 8, minutes: 25, topic: "vocabulary", notes: 'False friends: "burro" is butter in Italian, donkey in Spanish' },
  { partnershipId: 2, days: 15, minutes: 30, topic: "small talk", notes: "Marco described his town in Spanish" },
];

// Puts the sample people, pairs and sessions back to normal, and removes what visitors added.
// It only touches the five sample people, so it can't affect anyone else's data.
export async function resetDemo() {
  const peopleIds = SAMPLE_PEOPLE.map((person) => person.id);

  try {
    // A transaction is all or nothing: if any step fails, the database stays as it was.
    await db.transaction(async (tx) => {
      // Names, timezones and languages
      await tx.delete(languages).where(inArray(languages.userId, peopleIds));
      for (const { id, name, timezone, speaks, learning, level } of SAMPLE_PEOPLE) {
        await tx.update(users).set({ name, timezone }).where(eq(users.id, id));
        await tx.insert(languages).values([
          { userId: id, language: speaks, level: "fluent", isNative: true },
          { userId: id, language: learning, level, isNative: false },
        ]);
      }

      // Blocks, reports and partnerships that visitors made
      await tx.delete(blocks).where(or(inArray(blocks.blockerId, peopleIds), inArray(blocks.blockedId, peopleIds)));
      await tx.delete(reports).where(or(inArray(reports.reporterId, peopleIds), inArray(reports.reportedId, peopleIds)));
      await tx.delete(partnerships).where(
        and(
          notInArray(partnerships.id, DEMO_PARTNERSHIP_IDS),
          or(inArray(partnerships.userAId, peopleIds), inArray(partnerships.userBId, peopleIds))
        )
      );
      await tx.update(partnerships).set({ status: "active" }).where(inArray(partnerships.id, DEMO_PARTNERSHIP_IDS));

      // Sessions and their topics
      await tx.delete(sessions).where(inArray(sessions.partnershipId, DEMO_PARTNERSHIP_IDS));
      for (const { partnershipId, days, minutes, topic, notes } of SAMPLE_SESSIONS) {
        const [session] = await tx
          .insert(sessions)
          .values({ partnershipId, sessionDate: daysAgo(days), durationMinutes: minutes, notes })
          .returning();

        // Reuse the topic if it already exists
        const [savedTopic] = await tx
          .insert(topics)
          .values({ name: topic })
          .onConflictDoUpdate({ target: topics.name, set: { name: topic } })
          .returning();

        await tx.insert(sessionTopics).values({ sessionId: session.id, topicId: savedTopic.id });
      }

      // Topics that no session uses anymore
      await tx.delete(topics).where(
        notInArray(topics.id, tx.select({ id: sessionTopics.topicId }).from(sessionTopics))
      );
    });
    console.log("Demo: sample data is back to normal");
  } catch (err) {
    console.error("Could not reset the demo:", err);
  }
}

// Resets the demo now, then every night at 11:00 UTC (3 am in California, 4 am in summer).
export function startNightlyReset() {
  resetDemo();

  const next = new Date();
  next.setUTCHours(11, 0, 0, 0);
  if (next < new Date()) next.setUTCDate(next.getUTCDate() + 1);

  setTimeout(() => {
    resetDemo();
    setInterval(resetDemo, 24 * 60 * 60 * 1000);
  }, next - new Date());
}