import { Studio } from "@/features/studio/Studio";
export const metadata = {
  title: "Song Studio",
  robots: { index: false, follow: false },
};
export default function Page() {
  return <Studio />;
}
