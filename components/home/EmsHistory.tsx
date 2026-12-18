/**
 * Istoria EMS, readusă pe home din varianta din mai 2026 (components/sections/EMSEducation.tsx, șters între timp).
 * Textele sunt cele de atunci, fără emoticoane. Rândul de final cu „locațiile noastre” și butonul GetFit a fost scos:
 * sala GetFit e închisă, iar secțiunea de locații vine oricum mai jos pe pagină.
 * Cele trei carduri cu echipamentul (PowerBox, DrySuit, tabletă) sunt pe /science, în „Echipamentul nostru”.
 */
import React from 'react';
import { Section, Heading } from './index';

const STAGES = [
    {
        year: '1780',
        title: 'Geneza',
        text: 'Luigi Galvani descoperă bioelectricitatea. Începutul studiului impulsurilor nervoase.',
        image: '/ems_1780.webp',
    },
    {
        year: '1960',
        title: 'Știința',
        text: 'Cercetătorii ruși folosesc EMS pentru atleții olimpici, obținând creșteri de 40% în forță.',
        image: '/ems_1960_bw.webp',
    },
    {
        year: '2010',
        title: 'Standard',
        text: 'Apar primele sisteme comerciale, dar limitate de cabluri și necesitatea apei.',
        image: '/ems_2010_generated.webp',
    },
    {
        year: '2024+',
        title: 'Revoluția',
        text: 'NeoBoost introduce Drysuit Wireless: libertate totală fără apă sau fire.',
        image: '/neoboost_2024_pro.webp',
    },
];

export const EmsHistory: React.FC = () => (
    <Section id="istoria-ems">
        <Heading eyebrow="Evoluția antrenamentului" title={<>Cum funcționează magia?</>} />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STAGES.map((stage) => (
                <li
                    key={stage.year}
                    className="flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-primary)]"
                >
                    <div className="aspect-[4/3] w-full bg-[var(--bg-tertiary)]">
                        <img
                            src={stage.image}
                            alt={`EMS în ${stage.year}`}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                        />
                    </div>
                    <div className="p-6">
                        <p className="font-display text-3xl font-black tabular-nums text-[var(--accent-primary)]">{stage.year}</p>
                        <h3 className="mt-1 font-display text-lg font-bold uppercase text-[var(--text-primary)]">{stage.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{stage.text}</p>
                    </div>
                </li>
            ))}
        </ol>
        <div className="mx-auto mt-14 max-w-3xl text-center">
            <h3 className="font-display text-2xl font-black uppercase leading-tight text-[var(--text-primary)] md:text-3xl">
                Tehnologia din spatele rezultatelor.
            </h3>
            <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)] md:text-lg">
                Am adus la Oradea cea mai nouă tehnologie wireless. Nu mai depinzi de cabluri care te blochează și nu mai îmbraci veste ude și
                reci. E doar cel mai inovator costum, tableta antrenorului și voința ta.
            </p>
        </div>
    </Section>
);
