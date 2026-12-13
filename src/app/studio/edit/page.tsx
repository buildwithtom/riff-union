import { Studio } from "@/features/studio/Studio";
import { OpenEditor } from "@/features/studio/Editor";
export const metadata = {
  title: "Arrangement editor",
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; copy?: string }>;
}) {
  const { id, copy } = await searchParams;
  return (
    <Studio>
      <OpenEditor key={id || copy || "new"} id={id} copy={copy} />
    </Studio>
  );
}
