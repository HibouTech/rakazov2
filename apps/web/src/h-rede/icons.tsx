import type { ReactNode } from "react";

export function Icon({ s, children }: { s?: string; children: ReactNode }) {
  return (
    <svg className={s ? `i ${s}` : "i"} viewBox="0 0 24 24" aria-hidden={Boolean(1)}>
      {children}
    </svg>
  );
}

export function IconHome() {
  return (
    <Icon>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
    </Icon>
  );
}

export function IconAgents() {
  return (
    <Icon>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </Icon>
  );
}

export function IconPlug() {
  return (
    <Icon>
      <path d="M9 3v5M15 3v5" />
      <path d="M6 8h12v3a6 6 0 0 1-12 0V8Z" />
      <path d="M12 17v4" />
    </Icon>
  );
}

export function IconPlus({ s = "s14" }: { s?: string }) {
  return (
    <Icon s={s}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}

export function IconLock({ s = "s13" }: { s?: string }) {
  return (
    <Icon s={s}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

export function IconRefresh({ s = "s14" }: { s?: string }) {
  return (
    <Icon s={s}>
      <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" />
      <path d="M20 20v-4h-4" />
    </Icon>
  );
}

export function IconStop({ s = "s13" }: { s?: string }) {
  return (
    <Icon s={s}>
      <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function IconCheck({ s = "s13" }: { s?: string }) {
  return (
    <Icon s={s}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  );
}

export function IconMic() {
  return (
    <Icon s="s18">
      <rect x="9" y="3.5" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" />
    </Icon>
  );
}

export function IconSend() {
  return (
    <Icon s="s18">
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Icon>
  );
}

export function IconBack() {
  return (
    <Icon s="s20">
      <path d="M15 5l-7 7 7 7" />
    </Icon>
  );
}

export function IconChat({ s = "s14" }: { s?: string }) {
  return (
    <Icon s={s}>
      <path d="M5 18.5V6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H8l-3 2.5Z" />
    </Icon>
  );
}

export function IconArrow() {
  return (
    <Icon>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Icon>
  );
}

export function IconSearch() {
  return (
    <Icon s="s18">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4-4" />
    </Icon>
  );
}

export function IconChevron() {
  return (
    <Icon s="s14">
      <path d="m6 9 6 6 6-6" />
    </Icon>
  );
}

export function IconPause() {
  return (
    <Icon s="s13">
      <path d="M9 6v12M15 6v12" />
    </Icon>
  );
}

export function IconPlay() {
  return (
    <Icon s="s13">
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function IconClock() {
  return (
    <Icon s="s13">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </Icon>
  );
}

export function IconPencil() {
  return (
    <Icon s="s13">
      <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
      <path d="m13.5 6.5 4 4" />
    </Icon>
  );
}

export function IconShield() {
  return (
    <Icon s="s14">
      <path d="M12 3.5 5 6v5.5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6l-7-2.5Z" />
    </Icon>
  );
}

export function IconHash() {
  return (
    <Icon s="s14">
      <path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16" />
    </Icon>
  );
}

export function IconHomeTab() {
  return (
    <Icon s="s20">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
    </Icon>
  );
}

export function IconAgentsTab() {
  return (
    <Icon s="s20">
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </Icon>
  );
}

export function IconPlugTab() {
  return (
    <Icon s="s20">
      <path d="M9 3v5M15 3v5" />
      <path d="M6 8h12v3a6 6 0 0 1-12 0V8Z" />
      <path d="M12 17v4" />
    </Icon>
  );
}
