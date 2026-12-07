/**
 * Silueta EMS din hero: un corp din puncte de lumină, generat matematic.
 * Fără model 3D descărcat și fără texturi, deci zero bytes în plus pe rețea.
 * Aici e doar geometria (numere), ca fișierul să nu depindă de three.js:
 * lumea 3D (CinematicWorld) transformă aceste buffere în obiecte.
 *
 * Unități: metri aproximativi, tălpile la y = 0, fața spre +z.
 * Cele 10 canale ale aparatului: piept, abdomen, trapez, dorsali, lombari,
 * fesieri, cvadriceps, femurali, biceps, triceps. Câte un electrod stânga și dreapta.
 */
export type FigureData = {
    /** xyz pentru punctele corpului */
    body: Float32Array;
    /** perechi de puncte xyz: contururile costumului (LineSegments) */
    suit: Float32Array;
    /** xyz pentru punctele electrozilor */
    pads: Float32Array;
    /** canalul (0..9) al fiecărui punct de electrod */
    padChannel: Uint8Array;
    /** înălțimea siluetei, în aceleași unități */
    height: number;
};

type V3 = [number, number, number];

export const CHANNELS = 10;
const TAU = Math.PI * 2;

/** Generator determinist: silueta arată la fel la fiecare încărcare. */
function mulberry32(seed: number) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const smooth = (p: number) => p * p * (3 - 2 * p);

/** Trunchiul: secțiuni eliptice (y, rază pe x, rază pe z), de la șold la baza gâtului. */
const TORSO: V3[] = [
    [0.9, 0.15, 0.1],
    [0.98, 0.178, 0.112],
    [1.12, 0.138, 0.092],
    [1.3, 0.172, 0.118],
    [1.41, 0.196, 0.104],
    [1.47, 0.12, 0.078],
    [1.5, 0.056, 0.056],
];

function torsoAt(y: number): [number, number] {
    for (let i = 0; i < TORSO.length - 1; i++) {
        const a = TORSO[i];
        const b = TORSO[i + 1];
        if (y <= b[0]) {
            const p = smooth(Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))));
            return [mix(a[1], b[1], p), mix(a[2], b[2], p)];
        }
    }
    const last = TORSO[TORSO.length - 1];
    return [last[1], last[2]];
}

/** Punct pe trunchi: unghiul 0 e în față (+z), PI e în spate. */
function torsoPoint(y: number, angle: number): V3 {
    const [rx, rz] = torsoAt(y);
    return [Math.sin(angle) * rx, y, Math.cos(angle) * rz];
}

type Limb = { a: V3; b: V3; r0: number; r1: number; bulge: number };

/** Punct pe un membru (trunchi de con cu o ușoară umflătură de mușchi). */
function limbPoint(l: Limb, u: number, theta: number): V3 {
    const dx = l.b[0] - l.a[0];
    const dy = l.b[1] - l.a[1];
    const dz = l.b[2] - l.a[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    const d: V3 = [dx / len, dy / len, dz / len];
    // ex = d × Z (lateral), ez = ex × d (față/spate). Membrele nu sunt niciodată paralele cu Z.
    let ex: V3 = [d[1], -d[0], 0];
    const exLen = Math.hypot(ex[0], ex[1]) || 1;
    ex = [ex[0] / exLen, ex[1] / exLen, 0];
    const ez: V3 = [ex[1] * d[2] - 0 * d[1], 0 * d[0] - ex[0] * d[2], ex[0] * d[1] - ex[1] * d[0]];
    const r = mix(l.r0, l.r1, u) + l.bulge * Math.sin(Math.PI * u);
    const c = Math.cos(theta) * r;
    const s = Math.sin(theta) * r;
    // semnul lui ez: +z trebuie să însemne „în față”
    const sign = ez[2] >= 0 ? 1 : -1;
    return [
        l.a[0] + dx * u + ex[0] * c + ez[0] * s * sign,
        l.a[1] + dy * u + ex[1] * c + ez[1] * s * sign,
        l.a[2] + dz * u + ex[2] * c + ez[2] * s * sign,
    ];
}

function side(sign: number) {
    const s = sign;
    const upperArm: Limb = { a: [0.218 * s, 1.405, 0], b: [0.292 * s, 1.13, -0.012], r0: 0.054, r1: 0.04, bulge: 0.008 };
    const foreArm: Limb = { a: [0.292 * s, 1.13, -0.012], b: [0.325 * s, 0.875, 0.05], r0: 0.041, r1: 0.027, bulge: 0.006 };
    const hand: Limb = { a: [0.325 * s, 0.875, 0.05], b: [0.332 * s, 0.775, 0.07], r0: 0.03, r1: 0.018, bulge: 0.006 };
    const thigh: Limb = { a: [0.092 * s, 0.94, 0], b: [0.112 * s, 0.52, 0.02], r0: 0.09, r1: 0.056, bulge: 0.01 };
    const shin: Limb = { a: [0.112 * s, 0.52, 0.02], b: [0.12 * s, 0.085, -0.012], r0: 0.054, r1: 0.034, bulge: 0.012 };
    const foot: Limb = { a: [0.12 * s, 0.05, -0.04], b: [0.132 * s, 0.028, 0.15], r0: 0.042, r1: 0.028, bulge: 0.004 };
    return { upperArm, foreArm, hand, thigh, shin, foot };
}

export function buildFigure(bodyPoints: number, seed = 7): FigureData {
    const rnd = mulberry32(seed);
    const body: number[] = [];
    const L = side(-1);
    const R = side(1);

    // ponderi aproximativ proporționale cu suprafața fiecărei părți
    const parts: { w: number; fn: () => V3 }[] = [
        { w: 0.27, fn: () => torsoPoint(mix(0.9, 1.5, rnd()), rnd() * TAU) },
        {
            w: 0.085,
            fn: () => {
                // cap: elipsoid, eșantionat uniform pe sferă
                const z = rnd() * 2 - 1;
                const a = rnd() * TAU;
                const k = Math.sqrt(1 - z * z);
                return [Math.cos(a) * k * 0.082, 1.665 + z * 0.112, 0.012 + Math.sin(a) * k * 0.094];
            },
        },
        { w: 0.02, fn: () => limbPoint({ a: [0, 1.48, 0], b: [0, 1.58, 0.005], r0: 0.052, r1: 0.048, bulge: 0 }, rnd(), rnd() * TAU) },
    ];
    for (const S of [L, R]) {
        const sx = S.upperArm.a[0] > 0 ? 1 : -1;
        parts.push(
            {
                w: 0.022,
                fn: () => {
                    // umăr (deltoid)
                    const z = rnd() * 2 - 1;
                    const a = rnd() * TAU;
                    const k = Math.sqrt(1 - z * z);
                    return [0.205 * sx + Math.cos(a) * k * 0.066, 1.415 + z * 0.062, Math.sin(a) * k * 0.07];
                },
            },
            { w: 0.05, fn: () => limbPoint(S.upperArm, rnd(), rnd() * TAU) },
            { w: 0.04, fn: () => limbPoint(S.foreArm, rnd(), rnd() * TAU) },
            { w: 0.012, fn: () => limbPoint(S.hand, rnd(), rnd() * TAU) },
            { w: 0.09, fn: () => limbPoint(S.thigh, rnd(), rnd() * TAU) },
            { w: 0.06, fn: () => limbPoint(S.shin, rnd(), rnd() * TAU) },
            { w: 0.016, fn: () => limbPoint(S.foot, rnd(), rnd() * TAU) }
        );
    }
    const total = parts.reduce((s, p) => s + p.w, 0);
    for (const part of parts) {
        const n = Math.max(1, Math.round((part.w / total) * bodyPoints));
        for (let i = 0; i < n; i++) {
            const p = part.fn();
            body.push(p[0], p[1], p[2]);
        }
    }

    // --- Contururile costumului: inele pe trunchi și membre + fermoarul din față
    const suit: number[] = [];
    const ring = (at: (theta: number) => V3, steps: number) => {
        let prev = at(0);
        for (let i = 1; i <= steps; i++) {
            const cur = at((i / steps) * TAU);
            suit.push(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2]);
            prev = cur;
        }
    };
    for (const y of [0.96, 1.05, 1.14, 1.23, 1.32, 1.4]) ring((th) => torsoPoint(y, th), 36);
    for (const S of [L, R]) {
        for (const u of [0.22, 0.62]) ring((th) => limbPoint(S.thigh, u, th), 20);
        ring((th) => limbPoint(S.shin, 0.3, th), 16);
        ring((th) => limbPoint(S.upperArm, 0.5, th), 16);
        ring((th) => limbPoint(S.foreArm, 0.35, th), 14);
    }
    {
        let prev = torsoPoint(0.96, 0);
        for (let i = 1; i <= 12; i++) {
            const cur = torsoPoint(mix(0.96, 1.45, i / 12), 0);
            suit.push(prev[0], prev[1], prev[2], cur[0], cur[1], cur[2]);
            prev = cur;
        }
    }

    // --- Electrozii: mici petice dreptunghiulare de puncte, pe suprafața corpului
    const pads: number[] = [];
    const padChannel: number[] = [];
    const G = 3; // 3 x 3 puncte pe electrod
    const torsoPad = (ch: number, y: number, angle: number, dy: number, da: number) => {
        for (let i = 0; i < G; i++) {
            for (let j = 0; j < G; j++) {
                const p = torsoPoint(y + (i / (G - 1) - 0.5) * dy, angle + (j / (G - 1) - 0.5) * da);
                // un fir în afara corpului, ca să nu se „bată” cu punctele siluetei
                pads.push(p[0] * 1.04, p[1], p[2] * 1.04);
                padChannel.push(ch);
            }
        }
    };
    const limbPad = (ch: number, l: Limb, u: number, theta: number, du: number, dth: number) => {
        for (let i = 0; i < G; i++) {
            for (let j = 0; j < G; j++) {
                const p = limbPoint({ ...l, r0: l.r0 * 1.06, r1: l.r1 * 1.06 }, u + (i / (G - 1) - 0.5) * du, theta + (j / (G - 1) - 0.5) * dth);
                pads.push(p[0], p[1], p[2]);
                padChannel.push(ch);
            }
        }
    };
    const FRONT = Math.PI / 2; // pe membre: theta = PI/2 e în față, -PI/2 în spate
    for (const s of [-1, 1]) {
        torsoPad(0, 1.33, 0.48 * s, 0.07, 0.5); // piept
        torsoPad(1, 1.12, 0.42 * s, 0.1, 0.42); // abdomen
        torsoPad(2, 1.4, Math.PI + 0.5 * s, 0.05, 0.5); // trapez
        torsoPad(3, 1.26, Math.PI + 0.72 * s, 0.1, 0.5); // dorsali
        torsoPad(4, 1.09, Math.PI + 0.4 * s, 0.08, 0.45); // lombari
        torsoPad(5, 0.97, Math.PI + 0.62 * s, 0.07, 0.6); // fesieri
    }
    for (const S of [L, R]) {
        limbPad(6, S.thigh, 0.42, FRONT, 0.24, 0.9); // cvadriceps
        limbPad(7, S.thigh, 0.48, -FRONT, 0.24, 0.9); // femurali
        limbPad(8, S.upperArm, 0.45, FRONT, 0.3, 1.0); // biceps
        limbPad(9, S.upperArm, 0.5, -FRONT, 0.3, 1.0); // triceps
    }

    return {
        body: new Float32Array(body),
        suit: new Float32Array(suit),
        pads: new Float32Array(pads),
        padChannel: new Uint8Array(padChannel),
        height: 1.78,
    };
}
