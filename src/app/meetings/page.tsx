import { db } from "@/db";
import { meetings } from "@/db/schema";
import { desc } from "drizzle-orm";
import MeetingTable from "@/components/meetings/MeetingTable";
import MeetingModal from "@/components/meetings/MeetingModal";

async function getMeetings() {
  try {
    return await db.select().from(meetings).orderBy(desc(meetings.createdAt));
  } catch {
    return [];
  }
}

export default async function MeetingsPage() {
  const meetingsList = await getMeetings();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-slate-500">
            {meetingsList.length} rencontre{meetingsList.length > 1 ? "s" : ""} enregistrée{meetingsList.length > 1 ? "s" : ""}
          </p>
        </div>
        <MeetingModal meeting={null} />
      </div>

      {/* Table */}
      <MeetingTable meetings={meetingsList} />
    </div>
  );
}
