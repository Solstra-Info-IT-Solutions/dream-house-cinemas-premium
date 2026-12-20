import { WorksPage } from "@/components/site";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Our Works | Dream House Cinemas",
  description: "Featured ad films, documentaries, corporate films, brand films and promotional work.",
};

export default async function Page() {
  const categories = await db.workCategory.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: {
      projects: {
        where: { published: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, coverImage: true },
      },
    },
  });

  return <WorksPage initialCategories={categories} />;
}
