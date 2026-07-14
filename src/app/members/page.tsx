import { db } from "@/db";
import { members } from "@/db/schema";
import { desc } from "drizzle-orm";
import MemberTable from "@/components/members/MemberTable";
import MemberModal from "@/components/members/MemberModal";

async function getMembers() {
  try {
    return await db.select().from(members).orderBy(desc(members.createdAt));
  } catch {
    return [];
  }
}

export default async function MembersPage() {
  const memberList = await getMembers();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-slate-500">
            {memberList.length} membre{memberList.length > 1 ? "s" : ""} inscrit{memberList.length > 1 ? "s" : ""}
          </p>
        </div>
        <MemberModal member={null} members={memberList} />
      </div>

      {/* Table */}
      <MemberTable members={memberList} />
    </div>
  );
}
