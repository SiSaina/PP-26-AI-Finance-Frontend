/** Provides shared interface icons used throughout FinSight AI. */
import type { SVGProps } from "react";

const paths = {
  help: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm-3-13a3 3 0 1 1 5.3 1.9C12.8 12 12 12.5 12 14m0 3h.01",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM10 2h4l1 3 3 1 3 3-2 3 2 3-3 3-3 1-1 3h-4l-1-3-3-1-3-3 2-3-2-3 3-3 3-1Z",
  "arrow-left": "M20 12H4m7-7-7 7 7 7",
  transfer: "M3 7h18l-5-5M21 17H3l5 5",
  pie: "M10 3a9 9 0 1 0 11 11H10zM14 2v8h8a9 9 0 0 0-8-8Z",
  scan: "M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1v-4M2 12h20M8 8h8M8 16h5",
  report: "M3 3v18h18M8 16v-5m5 5V4m5 12V8",
  exit: "M10 4H4v16h6M9 12h12l-4-4m4 4-4 4",
  target: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
  dashboard: "M3.5 3.5h7v7h-7zM13.5 3.5h7v7h-7zM3.5 13.5h7v7h-7zM13.5 13.5h7v7h-7z",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  wallet: "M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h14a1 1 0 0 1 1 1v1m-18-5v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-1m-4-5h5v5h-5a2.5 2.5 0 0 1 0-5Z",
  "arrow-down-left": "M17 7 7 17m0-9v9h9",
  "arrow-up-right": "M7 17 17 7m-9 0h9v9",
  "chevron-down": "m6 9 6 6 6-6",
  "chevron-right": "m9 6 6 6-6 6",
  calendar: "M8 3v4m8-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
  bag: "M5 8h14l1 13H4L5 8Zm4 2V6a3 3 0 0 1 6 0v4",
  briefcase: "M8 6V4h8v2M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm-1 6c3 2 15 2 18 0m-9 0v3",
  bus: "M5 17h14M6 20v1m12-1v1M4 12h16m-1 7H5a1 1 0 0 1-1-1V7c0-2 2-3 8-3s8 1 8 3v11a1 1 0 0 1-1 1ZM8 15h.01M16 15h.01",
  home: "m3 10 9-7 9 7M5 9v11h14V9m-9 11v-6h4v6",
  coffee: "M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Zm13 1h2a2 2 0 1 1 0 4h-2M3 21h16M8 3v2m4-2v2",
  card: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Zm0 3h18M7 15h3",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z",
  monitor: "M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm7 13v4m-4 0h8",
  lock: "M7 10V7a5 5 0 0 1 10 0v3M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Zm7 4v3",
  check: "m5 12 4 4L19 6",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d={paths[name]} />
    </svg>
  );
}
