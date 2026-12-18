/**
 * Scoate emoticoanele dintr-un text, fără să atingă cuvintele.
 *
 * Textele site-ului stau în constants.tsx cu emoticoane în ele ("ARZI ȘI DUPĂ CE PLECI 🔥").
 * Le curățăm la afișare, ca textul sursă să rămână literă cu literă cum a fost scris.
 * După ce dispare emoticonul, strângem doar spațiul rămas în urma lui:
 * "Nu te înfometa 🍔🚫. Pune-ți" devine "Nu te înfometa. Pune-ți".
 * Un text fără emoticoane iese exact cum a intrat.
 */
let EMOJI: RegExp;
try {
    EMOJI = new RegExp('[\\p{Extended_Pictographic}\\u{1F3FB}-\\u{1F3FF}\\u{FE0F}\\u{200D}\\u{20E3}]', 'gu');
} catch {
    // browsere vechi, fără \p{Extended_Pictographic}: intervalele principale de emoticoane
    EMOJI = /[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu;
}

export function noEmoji(text: string): string {
    if (!text) return text;
    // ©, ® și ™ sunt și ele "pictografice" în Unicode: le păstrăm
    const stripped = text.replace(EMOJI, (ch) => (ch === '©' || ch === '®' || ch === '™' ? ch : ''));
    if (stripped === text) return text;
    return stripped
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/ +([.,;:!?)])/g, '$1')
        .replace(/\( +/g, '(')
        .trim();
}
