export function Brand() {
    return (
        <span className="inline-flex items-center gap-2 text-[23px] font-semibold tracking-[-.055em]">
            <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden
            >
                <rect width="32" height="32" rx="10" fill="#127468" />
                <path d="m5 16 22-10-7 21-5-8 7-9-10 8z" fill="white" />
                <path fill="#8ae7c1" d="M12 18v7l3-6 7-9z" />
            </svg>
            Airmark
        </span>
    );
}

export function Horizon() {
    return (
        <svg
            className="size-full"
            viewBox="0 0 680 880"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden
        >
            <defs>
                <linearGradient id="sky" x2="0" y2="1">
                    <stop stopColor="#75c6c8" />
                    <stop offset=".43" stopColor="#c9e3d5" />
                    <stop offset=".65" stopColor="#ffeac9" />
                    <stop offset=".95" stopColor="#ffae89" />
                </linearGradient>
                <linearGradient id="sea" x2=".15" y2="1">
                    <stop stopColor="#fce2b5" />
                    <stop offset=".42" stopColor="#85b5a9" />
                    <stop offset="1" stopColor="#1a6566" />
                </linearGradient>
                <filter id="paper">
                    <feTurbulence
                        type="fractalNoise"
                        baseFrequency=".56"
                        numOctaves="3"
                        stitchTiles="stitch"
                    />
                </filter>
                <linearGradient id="wing" x2="1" y2="1">
                    <stop stopColor="#fff" />
                    <stop offset="1" stopColor="#deeae4" />
                </linearGradient>
            </defs>
            <path fill="url(#sky)" d="M0 0h680v880H0z" />
            <circle cx="437" cy="500" r="111" fill="#fff5cf" />
            <path
                fill="#ffb187"
                opacity=".65"
                d="M0 577l42-25 55-4 54 22 98-35 59 12 101 46 175-73 96 24v121H0z"
            />
            <path
                fill="#de937b"
                d="M0 499l93 56 68 8 33 16 83 22 89-2 142-31 108-13 64-34v145H0z"
            />
            <path fill="url(#sea)" d="M0 614h680v266H0z" />
            <path
                d="M322 622h220l-152 6 74 6-101 5 106 4-26 9 32 5-99 7 58-12-69-8 39-8-28-6z"
                fill="#fff6cd"
                opacity=".7"
            />
            <path
                fill="#548988"
                d="M0 540l52 32 77 12 60 21 133 28-322 8zm680-50-103 72-29 32-69 29 201 6z"
            />
            <path
                fill="#286668"
                d="M680 550l-75 49-18 34-83 21-20 9 196 3zM0 599l137 46 52 38 115 31-304 12z"
            />
            <path
                fill="#11474c"
                d="M0 658q92 30 200 92l126 27 199-37 155-88v228H0z"
            />
            <path
                fill="#092f37"
                d="M680 700 530 741l-76 37-144 16L0 725v155h680z"
            />
            <g fill="#092f37">
                {Array.from({ length: 85 }, (_, i) => {
                    const x = i * 8;
                    const y = 739 + 65 * Math.sin(x / 194);
                    const h = 15 + (((i * 43) % 55) * Math.abs(x - 340)) / 320;
                    return (
                        <path
                            key={i}
                            d={'M' + x + ' ' + y + 'l9 -' + h + ' 9 ' + h + 'Z'}
                        />
                    );
                })}
            </g>
            <path
                d="M-10 463C212 483 311 312 215 322S149 489 380 324"
                fill="none"
                stroke="#226460"
                strokeDasharray="6 8"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <g className="paper-flight">
                <path fill="#fffdf4" d="m267 302 268-90-174 119z" />
                <path fill="#6b9c9a" d="m361 331 174-119-157 166z" />
                <path fill="#275c61" d="m378 378 17-36 140-130z" />
                <path fill="url(#wing)" d="m381 327 154-115-59 164z" />
            </g>
            <path opacity=".19" filter="url(#paper)" d="M0 0h680v880H0z" />
        </svg>
    );
}
