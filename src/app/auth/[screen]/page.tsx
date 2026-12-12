import { notFound } from "next/navigation";
import { AuthScreen } from "@/features/auth/AuthScreen";
import { screens, type Screen } from "@/features/auth/flows";
export function generateStaticParams() {
  return Object.keys(screens).map((screen) => ({ screen }));
}
export const dynamicParams = false;
type Props = { params: Promise<{ screen: string }> };
function resolve(value: string): Screen {
  if (!Object.hasOwn(screens, value)) notFound();
  return value as Screen;
}
export async function generateMetadata({ params }: Props) {
  return {
    title: screens[resolve((await params).screen)],
    referrer: "no-referrer" as const,
  };
}
export default async function Page({ params }: Props) {
  const screen = resolve((await params).screen);
  return <AuthScreen key={screen} screen={screen} />;
}
