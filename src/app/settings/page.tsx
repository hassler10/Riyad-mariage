import { db } from "@/db";
import { members, couples, meetings, settings } from "@/db/schema";
import { desc, count, eq } from "drizzle-orm";
import SettingsForm from "@/components/settings/SettingsForm";

async function getData() {
  try {
    const [membersList, couplesList, meetingsList, settingsData, membersCount, couplesCount, meetingsCount] = await Promise.all([
      db.select().from(members).orderBy(desc(members.createdAt)),
      db.select().from(couples).orderBy(desc(couples.createdAt)),
      db.select().from(meetings).orderBy(desc(meetings.createdAt)),
      db.select().from(settings).limit(1),
      db.select({ count: count() }).from(members),
      db.select({ count: count() }).from(couples),
      db.select({ count: count() }).from(meetings),
    ]);

    return {
      members: membersList,
      couples: couplesList,
      meetings: meetingsList,
      settings: settingsData[0] || null,
      stats: {
        totalMembers: membersCount[0]?.count || 0,
        totalCouples: couplesCount[0]?.count || 0,
        totalMeetings: meetingsCount[0]?.count || 0,
      }
    };
  } catch {
    return {
      members: [],
      couples: [],
      meetings: [],
      settings: null,
      stats: { totalMembers: 0, totalCouples: 0, totalMeetings: 0 }
    };
  }
}

export default async function SettingsPage() {
  const data = await getData();

  return (
    <div className="space-y-6">
      <SettingsForm 
        settings={data.settings} 
        stats={data.stats}
        members={data.members}
        couples={data.couples}
        meetings={data.meetings}
      />
    </div>
  );
}
