interface IconProps { size?: number; color?: string; className?: string; }

export const IconCoin = ({ size = 16, color = "#ffe600" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <polygon points="8,1 10.5,3.5 14,4 11.5,6.5 12,10 8,8.5 4,10 4.5,6.5 2,4 5.5,3.5" fill={color} opacity="0.95"/>
  </svg>
);

export const IconPlay = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill={color}>
    <polygon points="4,2 14,8 4,14"/>
  </svg>
);

export const IconBack = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
    <polyline points="10,3 4,8 10,13"/>
  </svg>
);

export const IconSettings = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);

export const IconRetry = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round">
    <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);

export const IconHome = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z"/><polyline points="9,22 9,13 15,13 15,22"/>
  </svg>
);

export const IconShop = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
  </svg>
);

export const IconTrophy = ({ size = 16, color = "#ffe600" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="8 2 8 8 5 8 2 5 2 2 8 2"/><polyline points="16 2 22 2 22 5 19 8 16 8 16 2"/><path d="M12 16v4"/><line x1="8" y1="20" x2="16" y2="20"/><path d="M8 8c0 4.4 1.8 8 4 8s4-3.6 4-8"/>
  </svg>
);

export const IconLock = ({ size = 16, color = "rgba(255,255,255,0.4)" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

export const IconCheck = ({ size = 16, color = "#a855f7" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round">
    <polyline points="2,8 6,12 14,4"/>
  </svg>
);

export const IconSkull = ({ size = 16, color = "#ff0033" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="10" r="8"/><path d="M8 20h8"/><path d="M9.5 20v-4"/><path d="M14.5 20v-4"/><path d="M9 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" fill={color}/><path d="M15 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" fill={color}/>
  </svg>
);

export const IconStar = ({ size = 16, color = "#ffe600" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"/>
  </svg>
);

export const IconWarning = ({ size = 16, color = "#ff6600" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

export const IconMusic = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
    <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
  </svg>
);

export const IconSfx = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
  </svg>
);

export const IconEasy = ({ size = 16 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="7" fill="#22c55e" opacity="0.9"/>
    <circle cx="8" cy="8" r="4" fill="#4ade80"/>
  </svg>
);

export const IconMedium = ({ size = 16 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="7" fill="#eab308" opacity="0.9"/>
    <circle cx="8" cy="8" r="4" fill="#fde047"/>
  </svg>
);

export const IconHard = ({ size = 16 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="7" fill="#ef4444" opacity="0.9"/>
    <circle cx="8" cy="8" r="4" fill="#f87171"/>
  </svg>
);

export const IconBreakdown = ({ size = 16 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="7" fill="#a855f7" opacity="0.9"/>
    <text x="8" y="11" textAnchor="middle" fontSize="8" fill="white">!!!</text>
  </svg>
);

export const IconAchievement = ({ size = 16, color = "#ffe600" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>
  </svg>
);

export const IconSensitivity = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
  </svg>
);

export const IconGraphics = ({ size = 16, color = "#fff" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
    <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>
  </svg>
);

export const IconStreak = ({ size = 16, color = "#ff6600" }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M12 2c-0.5 3-2 5-2 7 0 2.2 1.8 4 4 4-0.5-1.5-0.5-3 0.5-4.5C15.5 10 17 12.5 17 15c0 2.8-2.2 5-5 5S7 17.8 7 15c0-4 3-8 5-13z"/>
  </svg>
);
