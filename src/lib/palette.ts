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

/** Runs in <head> before first paint, so a saved scheme never flashes Volt. */
export const PALETTE_SCRIPT = `try{var p=localStorage.getItem("${PALETTE_KEY}");if(p)document.documentElement.dataset.palette=p}catch(e){}`;
