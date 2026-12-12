import type { ReactNode } from "react";

const line = (d: string) => (
  <path d={d} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
);

const ICONS = {
  trophy: <><path d="M7 3h10v6a5 5 0 0 1-10 0Z" fill="currentColor" />{line("M7 5H4c0 4 1 5 3.4 5M17 5h3c0 4-1 5-3.4 5M12 14v4M8 20.5h8")}</>,
  crown: <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.7 10.5H4.7Z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  flame: <path d="M12.5 2c.8 4 6 6 6 12a6.5 6.5 0 0 1-13 0c0-3 1.6-4.600 2.800-6.600.8 1.300 1.200 2 2.200 2.600C11.500 7.500 11 4.500 12.500 2Z" fill="currentColor" />,
  bell: <><path d="M12 3a6 6 0 0 0-6 6c0 5-2 6-2 8h16c0-2-2-3-2-8a6 6 0 0 0-6-6Z" fill="currentColor" />{line("M10 20.500h4")}</>,
  home: <path d="M12 3 3 11h2.500v9h5v-5.500h3V20h5v-9H21Z" fill="currentColor" stroke="currentColor" strokeWidth="1.200" strokeLinejoin="round" />,
  path: <><circle cx="6" cy="19" r="3" fill="currentColor" /><circle cx="18" cy="5" r="3" fill="currentColor" />{line("M9 19h6.500a3.500 3.500 0 0 0 0-7h-7a3.500 3.500 0 0 1 0-7H14")}</>,
  chart: <><rect x="3.500" y="12" width="4.500" height="8.500" rx="1.500" fill="currentColor" /><rect x="9.800" y="4" width="4.500" height="16.500" rx="1.500" fill="currentColor" /><rect x="16" y="8.500" width="4.500" height="12" rx="1.500" fill="currentColor" /></>,
  user: <><circle cx="12" cy="8" r="4.500" fill="currentColor" /><path d="M3.500 21c0-5 4-7 8.500-7s8.500 2 8.500 7Z" fill="currentColor" /></>,
  heart: <path d="M12 20.500C4 15 2.500 11 3.200 7.800 4.200 3.800 9.500 3 12 7c2.500-4 7.800-3.200 8.800.8.7 3.200-.8 7.200-8.800 12.700Z" fill="currentColor" />,
  bolt: <path d="M13.500 2 4.500 13.500H11L9.500 22l10-12.500H13Z" fill="currentColor" stroke="currentColor" strokeWidth="1.200" strokeLinejoin="round" />,
  calendar: <><rect x="3.500" y="5" width="17" height="15.500" rx="3" fill="none" stroke="currentColor" strokeWidth="2.400" />{line("M3.500 10h17M8 2.800v4M16 2.800v4M9 15l2.200 2 4-3.800")}</>,
  list: <>{line("M10 6h10M10 12h10M10 18h10M3.500 6l1.300 1.300L7 5M3.500 12l1.300 1.300L7 11M3.500 18l1.300 1.300L7 17")}</>,
  close: line("M6 6l12 12M18 6 6 18"),
  back: line("M15 5l-7 7 7 7"),
  check: line("M5 12.500l4.800 4.800L19.500 7"),
  star: <path d="m12 2.500 2.900 6.200 6.800.8-5 4.600 1.300 6.700-6-3.400-6 3.400 1.300-6.700-5-4.600 6.800-.8Z" fill="currentColor" />,
  lock: <><rect x="4.500" y="10.500" width="15" height="10.500" rx="3" fill="currentColor" />{line("M8 10V7.500a4 4 0 0 1 8 0V10")}</>,
  erase: <>{line("M9 5h11v14H9l-6-7ZM12 9.500l5 5M17 9.500l-5 5")}</>,
  soundOn: <><path d="M4 9v6h4l5 4.500v-15L8 9Z" fill="currentColor" />{line("M16.500 8.500a5 5 0 0 1 0 7M19 5.500a9 9 0 0 1 0 13")}</>,
  soundOff: <><path d="M4 9v6h4l5 4.500v-15L8 9Z" fill="currentColor" />{line("M16.500 9.500l5 5M21.500 9.500l-5 5")}</>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">{ICONS[name]}</svg>;
}
