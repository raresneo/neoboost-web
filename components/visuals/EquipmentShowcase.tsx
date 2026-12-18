import React from 'react';
import { EMS_MILESTONES } from '../../constants';
import { PowerBoxLifestyle, DrysuitLifestyle, TabletReal } from './TechVisuals';

/** Textele vin din constants (EMS_MILESTONES); aici doar se afișează fără emoticoane. */
const plain = (s: string) => s.replace(/\s*[\p{Extended_Pictographic}\uFE0F]+/gu, '');

/** Aceeași ordine ca în EMS_MILESTONES: PowerBox, costum, tabletă. */
const MEDIA = [PowerBoxLifestyle, DrysuitLifestyle, TabletReal];

export const EquipmentShowcase: React.FC = () => {
    const neo = EMS_MILESTONES.find((m) => m.isNeo);
    if (!neo || !neo.details) return null;

    return (
        <section className="mx-auto w-full max-w-6xl px-4 py-12 text-[var(--text-primary)]">
            <h2 className="font-display text-3xl font-bold md:text-4xl">Echipamentul nostru</h2>
            <p className="mt-3 max-w-2xl text-[var(--text-secondary)]">{plain(neo.description)}</p>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
                {neo.details.map((detail, i) => {
                    const Media = MEDIA[i];
                    return (
                        <article
                            key={detail.name}
                            className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
                        >
                            {Media && (
                                <div className="aspect-video w-full">
                                    <Media />
                                </div>
                            )}
                            <div className="p-5">
                                <h3 className="font-display text-lg font-bold">{detail.name}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{plain(detail.description)}</p>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
};

export default EquipmentShowcase;
