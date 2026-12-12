type IconName = "back" | "expand" | "collapse" | "down" | "stop";
const paths: Record<IconName, string> = {
  back: "m11 5-7 7 7 7M4 12h16",
  expand: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  collapse: "M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4",
  down: "M6 5l6 5 6-5M6 12l6 5 6-5",
  stop: "M6 6h12v12H6z",
};
export function ReaderIcon({ name }: { name: IconName }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  );
}
