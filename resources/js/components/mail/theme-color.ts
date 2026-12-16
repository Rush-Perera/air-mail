export const defaultColor = '#ffad28';
const storageKey = 'air-mail:accent:v1';

export function readColor() {
    try {
        const color = localStorage.getItem(storageKey);
        if (color && /^#[0-9a-f]{6}$/i.test(color)) return color;
    } catch {
        // Storage can be unavailable in private browsing.
    }
    return defaultColor;
}

export function applyColor(color: string, save = false) {
    const root = document.documentElement;
    const custom = color !== defaultColor;
    root.toggleAttribute('data-mail-color', custom);
    root.style.setProperty('--mail-color', color);
    const [r, g, b] = [1, 3, 5].map(i => {
        const n = parseInt(color.slice(i, i + 2), 16) / 255;
        return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    });
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    root.style.setProperty('--mail-contrast', luminance > 0.179 ? '#000' : '#fff');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', custom ? color : '#e67309');
    if (save) {
        try {
            localStorage.setItem(storageKey, color);
        } catch {
            return false;
        }
    }
    return true;
}
