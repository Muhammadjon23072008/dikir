import type { Accessory, Fur } from "../core/types";

export type Mood = "happy" | "cheer" | "think" | "oops";

const FURS: Record<Fur, { body: string; dark: string; belly: string }> = {
  sand: { body: "#F3B562", dark: "#D98E36", belly: "#FFF1D6" },
  ginger: { body: "#F08A4B", dark: "#CC6328", belly: "#FFE9D8" },
  grey: { body: "#A9B4CC", dark: "#7F8CAB", belly: "#F3F6FC" },
  cocoa: { body: "#B07B5A", dark: "#875639", belly: "#F8E6D8" },
};

interface Props {
  mood?: Mood;
  fur?: Fur;
  accessory?: Accessory;
  size?: number;
  className?: string;
}

/** Dikir, the jerboa: huge ears, long hopping legs and a tufted tail. */
export function Mascot({ mood = "happy", fur = "sand", accessory = "none", size = 140, className = "" }: Props) {
  const c = FURS[fur];
  const armsUp = mood === "cheer";
  return (
    <svg className={`mascot mascot--${mood} ${className}`} width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <path d="M128 158 C172 168 188 138 172 104" fill="none" stroke={c.dark} strokeWidth="7" strokeLinecap="round" />
      <path d="M172 112 C156 94 162 72 176 62 C190 76 190 98 172 112Z" fill="#2B2F55" />
      <path d="M169 84 C164 74 168 67 176 62 C183 69 185 77 181 86Z" fill="#fff" />

      <g className="mascot__ears">
        <path d="M78 72 C50 52 44 16 60 6 C80 6 94 38 94 66Z" fill={c.body} />
        <path d="M79 62 C61 46 56 24 63 16 C75 20 85 42 87 60Z" fill="#FFB3A6" />
        <path d="M122 72 C150 52 156 16 140 6 C120 6 106 38 106 66Z" fill={c.body} />
        <path d="M121 62 C139 46 144 24 137 16 C125 20 115 42 113 60Z" fill="#FFB3A6" />
      </g>

      <path d="M70 150 C50 154 46 178 58 184 L84 184 C90 184 90 177 84 175 L74 173Z" fill={c.dark} />
      <path d="M130 150 C150 154 154 178 142 184 L116 184 C110 184 110 177 116 175 L126 173Z" fill={c.dark} />
      <ellipse cx="100" cy="142" rx="38" ry="36" fill={c.body} />
      <ellipse cx="100" cy="148" rx="24" ry="27" fill={c.belly} />

      {armsUp ? (
        <g stroke={c.dark} strokeWidth="10" strokeLinecap="round">
          <path d="M66 132 L46 112" /><path d="M134 132 L154 112" />
        </g>
      ) : (
        <g stroke={c.dark} strokeWidth="10" strokeLinecap="round" fill="none">
          <path d="M70 130 Q74 144 86 144" />
          <path d={mood === "think" ? "M130 130 Q138 122 122 114" : "M130 130 Q126 144 114 144"} />
        </g>
      )}

      <ellipse cx="100" cy="90" rx="43" ry="37" fill={c.body} />
      <ellipse cx="100" cy="103" rx="22" ry="16" fill={c.belly} />
      <circle cx="66" cy="102" r="7" fill="#FF8F7E" opacity=".55" />
      <circle cx="134" cy="102" r="7" fill="#FF8F7E" opacity=".55" />

      {armsUp ? (
        <g fill="none" stroke="#2B2F55" strokeWidth="5" strokeLinecap="round">
          <path d="M72 88 Q80 77 88 88" /><path d="M112 88 Q120 77 128 88" />
        </g>
      ) : (
        <g className="mascot__eyes">
          <circle cx="80" cy="86" r="10.5" fill="#2B2F55" /><circle cx="120" cy="86" r="10.5" fill="#2B2F55" />
          <circle cx={mood === "think" ? 84 : 83} cy="82" r="3.8" fill="#fff" />
          <circle cx={mood === "think" ? 124 : 123} cy="82" r="3.8" fill="#fff" />
        </g>
      )}
      {mood === "oops" && (
        <g stroke={c.dark} strokeWidth="4" strokeLinecap="round"><path d="M70 72 L84 68" /><path d="M130 72 L116 68" /></g>
      )}
      <path d="M94 95 Q100 91 106 95 Q104 102 100 102 Q96 102 94 95Z" fill="#2B2F55" />
      {armsUp && <path d="M90 105 Q100 122 110 105Z" fill="#C8434B" />}
      {mood === "happy" && <path d="M91 106 Q100 114 109 106" fill="none" stroke="#2B2F55" strokeWidth="3.5" strokeLinecap="round" />}
      {mood === "think" && <path d="M95 109 H106" stroke="#2B2F55" strokeWidth="3.5" strokeLinecap="round" />}
      {mood === "oops" && <path d="M94 111 Q100 106 106 111" fill="none" stroke="#2B2F55" strokeWidth="3.5" strokeLinecap="round" />}

      {accessory === "cap" && (
        <g>
          <path d="M70 62 L78 40 Q100 30 122 40 L130 62 Q100 50 70 62Z" fill="#1F2A5A" />
          <path d="M70 62 Q100 50 130 62 L129 56 Q100 44 72 56Z" fill="#fff" />
          <path d="M100 36 q7 6 0 12 q-7 -6 0 -12Z M84 41 q6 5 1 10 q-7 -4 -1 -10Z M116 41 q6 6 -1 10 q-5 -5 1 -10Z" fill="#fff" />
        </g>
      )}
      {accessory === "scarf" && (
        <g fill="#19B5C4">
          <path d="M66 117 Q100 138 134 117 L136 128 Q100 148 64 128Z" />
          <path d="M118 130 L136 126 L140 158 L124 158Z" fill="#0E8E9B" />
        </g>
      )}
    </svg>
  );
}
