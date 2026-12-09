import React from 'react';

/**
 * Cadre video pentru echipament. Clipurile sunt cele folosite și înainte.
 * Scoase: grila de fundal, filtrul colorat, liniile de scanare, osciloscopul,
 * înclinarea după mouse și ecranul de aplicație desenat (date inventate).
 */

const VideoFrame: React.FC<{ src: string; title: string; scale?: number }> = ({ src, title, scale = 1.05 }) => (
    <div className="relative h-full w-full overflow-hidden rounded-[var(--radius-md)] bg-black">
        <iframe
            src={src}
            title={title}
            loading="lazy"
            className="pointer-events-none absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            style={{ border: 0, transform: `scale(${scale})` }}
        />
    </div>
);

export const PowerBoxLifestyle = () => (
    <VideoFrame
        title="PowerBox"
        src="https://www.youtube.com/embed/zelq4lbvDnw?autoplay=1&mute=1&controls=0&loop=1&playlist=zelq4lbvDnw"
    />
);

export const TabletReal = () => (
    <VideoFrame
        title="Tableta de control"
        scale={1.5}
        src="https://www.youtube.com/embed/HhxM2OteZNE?autoplay=1&mute=1&controls=0&loop=1&playlist=HhxM2OteZNE"
    />
);

export const DrysuitLifestyle = () => (
    <VideoFrame
        title="Costumul Uscat"
        src="https://www.youtube.com/embed/Zm-QlF8dA4M?autoplay=1&mute=1&loop=1&playlist=Zm-QlF8dA4M"
    />
);

export const TiltImage: React.FC<{ src: string; alt: string; isPowerBox?: boolean; isControlApp?: boolean; isDrysuit?: boolean }> = ({ src, alt, isPowerBox, isControlApp, isDrysuit }) => {
    if (isPowerBox) return <PowerBoxLifestyle />;
    if (isControlApp) return <TabletReal />;
    if (isDrysuit) return <DrysuitLifestyle />;
    return (
        <div className="relative h-full w-full overflow-hidden rounded-[var(--radius-md)] bg-black">
            <img src={src} alt={alt} className="h-full w-full object-contain" loading="lazy" />
        </div>
    );
};
