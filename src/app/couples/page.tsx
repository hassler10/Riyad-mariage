import { db } from "@/db";
import { couples, members } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import CoupleTable from "@/components/couples/CoupleTable";
import CoupleModal from "@/components/couples/CoupleModal";

async function getCouples() {
  try {
    const couplesList = await db.select().from(couples).orderBy(desc(couples.createdAt));
    const membersList = await db.select().from(members);
    return { couples: couplesList, members: membersList };
  } catch {
    return { couples: [], members: [] };
  }
}

export default async function CouplesPage() {
  const { couples: couplesList, members: membersList } = await getCouples();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-slate-500">
            {couplesList.length} couple{couplesList.length > 1 ? "s" : ""} enregistré{couplesList.length > 1 ? "s" : ""}
          </p>
        </div>
        <CoupleModal couple={null} members={membersList} />
      </div>

      {/* Table */}
      <CoupleTable couples={couplesList} members={membersList} />
    </div>
  );
}
