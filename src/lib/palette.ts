/** Colour schemes. Each is a whole palette (background, cards, surfaces, text
 *  and accent) for light and dark; the colours live in globals.css under
 *  [data-palette]. `preview` is [page, card, primary] for the picker. */
export const PALETTES = [
    { id: 'volt', label: 'Volt', preview: ['#0a0c09', '#181c15', '#a3e635'] },
    { id: 'ocean', label: 'Ocean', preview: ['#06101b', '#111d2f', '#38bdf8'] },
    { id: 'ember', label: 'Ember', preview: ['#110b07', '#201610', '#fb923c'] },
    { id: 'grape', label: 'Grape', preview: ['#0c0915', '#1a1428', '#a78bfa'] },
    {
        id: 'forest',
        label: 'Forest',
        preview: ['#07100b', '#122018', '#34d399'],
    },
    { id: 'rose', label: 'Rose', preview: ['#13090c', '#23141a', '#fb7185'] },
    { id: 'mono', label: 'Mono', preview: ['#09090b', '#18181b', '#fafafa'] },
] as const;

export type PaletteId = (typeof PALETTES)[number]['id'];

export const PALETTE_KEY = 'justlift:palette';

/** Second colours for section labels and muscle names, picked on top of any
 *  scheme; `swatch` is for the picker. With none picked, each scheme uses its
 *  own pairing. The colours live in globals.css under [data-accent]. */
export const ACCENTS = [
    { id: 'violet', label: 'Violet', swatch: '#8b5cf6' },
    { id: 'coral', label: 'Coral', swatch: '#fb7185' },
    { id: 'sky', label: 'Sky', swatch: '#38bdf8' },
    { id: 'teal', label: 'Teal', swatch: '#14b8a6' },
    { id: 'blue', label: 'Blue', swatch: '#3b82f6' },
    { id: 'amber', label: 'Amber', swatch: '#f59e0b' },
    { id: 'orange', label: 'Orange', swatch: '#f97316' },
    { id: 'pink', label: 'Pink', swatch: '#ec4899' },
] as const;

export type AccentId = (typeof ACCENTS)[number]['id'];

export const ACCENT_KEY = 'justlift:accent';

/** Runs in <head> before first paint, so a saved scheme or accent never
 *  flashes the default. */
export const PALETTE_SCRIPT = `try{var d=document.documentElement,p=localStorage.getItem("${PALETTE_KEY}"),a=localStorage.getItem("${ACCENT_KEY}");if(p)d.dataset.palette=p;if(a)d.dataset.accent=a}catch(e){}`;
