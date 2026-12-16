import { Check, Palette } from 'lucide-react';
import { useLayoutEffect, useState } from 'react';
import { Modal } from './core';
import { applyColor, defaultColor, readColor } from './theme-color';

const colors = [
    ['Sunrise', defaultColor], ['Coral', '#ee644a'], ['Berry', '#bd2466'],
    ['Violet', '#7044cc'], ['Ocean', '#225cd0'], ['Lagoon', '#007d85'],
    ['Forest', '#20734d'], ['Slate', '#41516b'],
];

export default function ThemePicker() {
    const [open, setOpen] = useState(false);
    const [color, setColor] = useState(readColor);
    const [saved, setSaved] = useState(true);
    useLayoutEffect(() => {
        applyColor(color);
    }, [color]);

    function choose(value: string) {
        setColor(value);
        setSaved(applyColor(value, true));
    }
    return (
        <>
            <button type="button" className="icon" aria-label="Theme color"
                title="Theme color" onClick={() => setOpen(true)}>
                <Palette size={18} />
            </button>
            {open && (
                <Modal title="Theme color" close={() => setOpen(false)}>
                    <div className="grid grid-cols-4 gap-2" role="group" aria-label="Color presets">
                        {colors.map(([name, value]) => (
                            <button key={name} type="button" aria-pressed={color === value}
                                className="mail-swatch" onClick={() => choose(value)}>
                                <span style={{ background: value }}>
                                    {color === value && <Check size={19} color="var(--mail-contrast)" />}
                                </span>
                                {name}
                            </button>
                        ))}
                    </div>
                    <label className="mail-custom">
                        <input type="color" aria-label="Custom color" value={color}
                            onChange={e => choose(e.target.value)} />
                        Custom color <code className="ml-auto">{color.toUpperCase()}</code>
                    </label>
                    <p className="text-sm text-muted-foreground" role="status">
                        {saved ? 'Saved in this browser for light and dark mode.' : 'Storage is unavailable. This color applies until you reload.'}
                    </p>
                    <div className="flex justify-between gap-2">
                        <button className="soft" type="button" onClick={() => choose(defaultColor)}>Reset to default</button>
                        <button className="primary" type="button" onClick={() => setOpen(false)}>Done</button>
                    </div>
                </Modal>
            )}
        </>
    );
}
