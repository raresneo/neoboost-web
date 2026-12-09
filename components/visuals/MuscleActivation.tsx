import React, { useState } from "react";

type Muscle = {
  id: string;
  name: string;
  activation: number;
  vsGym: number;
  tooltipX: number;
  tooltipY: number;
  shape: React.ReactNode;
};

const MUSCLES_FRONT: Muscle[] = [
  {
    id: "pectorali",
    name: "Pectorali",
    activation: 85,
    vsGym: 240,
    tooltipX: 100,
    tooltipY: 55,
    shape: <ellipse cx={100} cy={105} rx={28} ry={16} />,
  },
  {
    id: "bicepsi_stanga",
    name: "Bicepsi stanga",
    activation: 78,
    vsGym: 210,
    tooltipX: 30,
    tooltipY: 108,
    shape: <ellipse cx={52} cy={158} rx={10} ry={20} />,
  },
  {
    id: "bicepsi_dreapta",
    name: "Bicepsi dreapta",
    activation: 78,
    vsGym: 210,
    tooltipX: 130,
    tooltipY: 108,
    shape: <ellipse cx={148} cy={158} rx={10} ry={20} />,
  },
  {
    id: "abdomen",
    name: "Abdomen",
    activation: 92,
    vsGym: 280,
    tooltipX: 100,
    tooltipY: 105,
    shape: <rect x={83} y={128} width={34} height={52} rx={5} />,
  },
  {
    id: "cvadricepsi_stanga",
    name: "Cvadricepsi stanga",
    activation: 88,
    vsGym: 250,
    tooltipX: 50,
    tooltipY: 220,
    shape: <ellipse cx={76} cy={270} rx={14} ry={32} />,
  },
  {
    id: "cvadricepsi_dreapta",
    name: "Cvadricepsi dreapta",
    activation: 88,
    vsGym: 250,
    tooltipX: 108,
    tooltipY: 220,
    shape: <ellipse cx={124} cy={270} rx={14} ry={32} />,
  },
  {
    id: "deltoid_stanga",
    name: "Deltoid stanga",
    activation: 75,
    vsGym: 200,
    tooltipX: 20,
    tooltipY: 55,
    shape: <ellipse cx={60} cy={90} rx={12} ry={12} />,
  },
  {
    id: "deltoid_dreapta",
    name: "Deltoid dreapta",
    activation: 75,
    vsGym: 200,
    tooltipX: 120,
    tooltipY: 55,
    shape: <ellipse cx={140} cy={90} rx={12} ry={12} />,
  },
];

const MUSCLES_BACK: Muscle[] = [
  {
    id: "spate_lat",
    name: "Spate Lat",
    activation: 90,
    vsGym: 260,
    tooltipX: 100,
    tooltipY: 80,
    shape: <path d="M78 85 Q100 75 122 85 L128 165 Q100 175 72 165 Z" />,
  },
  {
    id: "fesieri_stanga",
    name: "Fesieri stanga",
    activation: 95,
    vsGym: 300,
    tooltipX: 50,
    tooltipY: 175,
    shape: <ellipse cx={82} cy={210} rx={20} ry={22} />,
  },
  {
    id: "fesieri_dreapta",
    name: "Fesieri dreapta",
    activation: 95,
    vsGym: 300,
    tooltipX: 100,
    tooltipY: 175,
    shape: <ellipse cx={118} cy={210} rx={20} ry={22} />,
  },
  {
    id: "ischiogambieri_stanga",
    name: "Ischiogambieri stanga",
    activation: 82,
    vsGym: 230,
    tooltipX: 50,
    tooltipY: 235,
    shape: <ellipse cx={76} cy={278} rx={13} ry={30} />,
  },
  {
    id: "ischiogambieri_dreapta",
    name: "Ischiogambieri dreapta",
    activation: 82,
    vsGym: 230,
    tooltipX: 108,
    tooltipY: 235,
    shape: <ellipse cx={124} cy={278} rx={13} ry={30} />,
  },
  {
    id: "tricepsi",
    name: "Tricepsi",
    activation: 72,
    vsGym: 190,
    tooltipX: 20,
    tooltipY: 118,
    shape: (
      <g>
        <ellipse cx={50} cy={155} rx={9} ry={18} />
        <ellipse cx={150} cy={155} rx={9} ry={18} />
      </g>
    ),
  },
];

const BodyOutline: React.FC = () => (
  <g stroke="currentColor" strokeOpacity={0.28} strokeWidth={2} fill="none">
    {/* Head */}
    <circle cx={100} cy={38} r={28} />
    {/* Torso */}
    <rect x={72} y={68} width={56} height={122} rx={10} />
    {/* Left arm */}
    <path d="M72,80 C60,100 50,130 44,198" />
    <path d="M72,90 C62,108 54,138 48,198" />
    {/* Right arm */}
    <path d="M128,80 C140,100 150,130 156,198" />
    <path d="M128,90 C138,108 146,138 152,198" />
    {/* Left leg */}
    <path d="M80,188 C76,220 72,260 70,320 L68,380" />
    <path d="M90,190 C88,222 86,262 84,322 L82,380" />
    {/* Right leg */}
    <path d="M120,188 C124,220 128,260 130,320 L132,380" />
    <path d="M110,190 C112,222 114,262 116,322 L118,380" />
  </g>
);

/**
 * Harta activării: silueta în stânga, lista mușchilor în dreapta.
 * Selecția merge la hover, la click și la atingere (înainte mergea doar cu mouse-ul).
 * Cifrele sunt cele existente, neschimbate.
 */
export const MuscleActivation: React.FC = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [view, setView] = useState<"front" | "back">("front");

  const muscles = view === "front" ? MUSCLES_FRONT : MUSCLES_BACK;

  return (
    <div className="mx-auto w-full max-w-4xl rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 text-[var(--text-primary)] md:p-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-primary)]">
            EMS · Activare Musculara
          </p>
          <h3 className="font-display text-2xl font-bold md:text-3xl">Harta Activarii</h3>
        </div>

        <div className="flex gap-2">
          {(["front", "back"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => {
                setView(v);
                setActiveId(null);
              }}
              className={`rounded-[var(--radius-sm)] border px-4 py-2 text-xs font-semibold tracking-[0.06em] transition-colors ${
                view === v
                  ? "border-[var(--accent-primary)] text-[var(--accent-primary)]"
                  : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {v === "front" ? "Frontal" : "Posterior"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[minmax(0,240px)_1fr] md:items-start">
        <svg
          viewBox="0 0 200 400"
          className="mx-auto block w-full max-w-[220px] text-[var(--text-primary)]"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Harta Activarii"
        >
          <BodyOutline />
          {muscles.map((muscle) => {
            const isActive = activeId === muscle.id;
            const dimmed = activeId !== null && !isActive;
            return (
              <g
                key={muscle.id}
                style={{
                  cursor: "pointer",
                  opacity: dimmed ? 0.35 : 1,
                  transition: "opacity 0.2s, fill-opacity 0.2s",
                  fill: "var(--accent-primary)",
                  stroke: "var(--accent-primary)",
                }}
                fillOpacity={isActive ? 0.9 : 0.22}
                strokeOpacity={isActive ? 1 : 0.55}
                strokeWidth={1}
                onMouseEnter={() => setActiveId(muscle.id)}
                onClick={() => setActiveId(muscle.id)}
              >
                {muscle.shape}
              </g>
            );
          })}
        </svg>

        <ul className="grid gap-2">
          {muscles.map((muscle) => {
            const isActive = activeId === muscle.id;
            return (
              <li key={muscle.id}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onMouseEnter={() => setActiveId(muscle.id)}
                  onFocus={() => setActiveId(muscle.id)}
                  onClick={() => setActiveId(isActive ? null : muscle.id)}
                  className={`w-full rounded-[var(--radius-md)] border px-4 py-3 text-left transition-colors ${
                    isActive
                      ? "border-[var(--accent-primary)] bg-[var(--bg-tertiary)]"
                      : "border-[var(--border-subtle)] hover:border-[var(--text-muted)]"
                  }`}
                >
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="text-sm font-semibold">{muscle.name}</span>
                    <span className="text-sm text-[var(--text-secondary)]">
                      Activare EMS:{" "}
                      <span className="font-bold text-[var(--accent-primary)]">{muscle.activation}%</span>
                    </span>
                  </span>
                  <span className="mt-2 block h-1 overflow-hidden rounded-full bg-[var(--bg-tertiary)]">
                    <span
                      className="block h-full rounded-full bg-[var(--accent-primary)]"
                      style={{ width: `${muscle.activation}%`, opacity: isActive ? 1 : 0.55 }}
                    />
                  </span>
                  {isActive && (
                    <span className="mt-2 block text-xs text-[var(--text-muted)]">
                      vs. sala:{" "}
                      <span className="font-bold text-[var(--text-primary)]">+{muscle.vsGym - 100}% mai mult</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
        Apasă pe un mușchi pentru detalii
      </p>
    </div>
  );
};

export default MuscleActivation;
