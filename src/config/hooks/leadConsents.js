/*
 * Consensi dei lead nel gestionale (01/12/2026): Privacy e Newsletter con la loro data.
 *   - Privacy parte accesa nei nuovi lead (default in tables.json), Newsletter spenta.
 *   - Accendere un consenso salva data e ora di adesso; se era già acceso la data resta.
 *   - Spegnerlo svuota la data.
 * Le date non si scrivono a mano (campi disattivati nel form): le mette solo questo file, da
 * preInsert e preUpdate. Nella modifica in blocco (senza il record di prima) un consenso acceso
 * lascia la data com'è, perché non si sa se era già acceso; spento la svuota comunque.
 * I form del sito scrivono gli stessi campi dal backend (SiteForm.php, upsertLead).
 */

const CONSENTS = [
    ['privacy', 'privacyDate'],
    ['newsletter', 'newsletterDate'],
];

const isOn = (value) => value === true || value === 1 || value === '1' || value === 'true';

/** Data e ora locali nel formato del database: "2026-12-01 16:05:00" */
function now() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

/** Nuovo lead: data dove il consenso è acceso, vuota dove è spento */
export function leadConsentsOnInsert(data) {
    const d = { ...data };
    for (const [flag, date] of CONSENTS) {
        if (!(flag in d)) continue;
        d[date] = isOn(d[flag]) ? now() : null;
    }
    return d;
}

/** Modifica: data nuova solo se il consenso si accende ora, vuota se si spegne */
export function leadConsentsOnUpdate(data, previous = null) {
    const d = { ...data };
    for (const [flag, date] of CONSENTS) {
        if (!(flag in d)) continue;
        if (!isOn(d[flag])) {
            d[date] = null;
        } else if (previous && (!isOn(previous[flag]) || !previous[date])) {
            d[date] = now();
        } else {
            // Già acceso (o record di prima sconosciuto): la data resta quella salvata
            delete d[date];
        }
    }
    return d;
}
