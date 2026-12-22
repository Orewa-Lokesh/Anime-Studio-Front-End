const data = [28, 34, 31, 46, 52, 49, 64, 71, 66, 82, 91, 108];

type Point = [number, number];

const points: Point[] = data.map((value, index) => [
    40 + (index * 750) / (data.length - 1),
    220 - (value / 120) * 200,
]);

const line = points
    .map(([x, y], index) => {
        if (index === 0) return `M${x},${y}`;

        const [previousX, previousY] = points[index - 1];
        const mid = (previousX + x) / 2;

        return `C${mid},${previousY} ${mid},${y} ${x},${y}`;
    })
    .join(" ");

export default function ProductionChart() {
    return (
        <section className="rounded-2xl border bg-card p-8">
            <h2 className="font-heading text-2xl font-semibold">
                Production Overview
            </h2>

            <p className="mt-1 text-muted-foreground">
                Monthly generated scenes, keyframes & script milestones
            </p>

            <svg
                viewBox="0 0 800 230"
                className="mt-8 w-full"
                role="img"
                aria-label="Monthly output rising from 28 to 108"
            >
                <defs>
                    <linearGradient id="stroke">
                        <stop stopColor="#38bdf8" />
                        <stop offset="1" stopColor="#a855f7" />
                    </linearGradient>
                </defs>

                {[30, 60, 90, 120].map((value) => (
                    <g key={value} className="text-muted-foreground">
                        <line
                            x1="40"
                            x2="790"
                            y1={220 - (value / 120) * 200}
                            y2={220 - (value / 120) * 200}
                            stroke="currentColor"
                            strokeOpacity="0.2"
                            strokeDasharray="4 6"
                        />

                        <text
                            x="0"
                            y={224 - (value / 120) * 200}
                            fill="currentColor"
                            fontSize="12"
                        >
                            {value}
                        </text>
                    </g>
                ))}

                <path
                    d={`${line} L790,220 L40,220 Z`}
                    fill="url(#stroke)"
                    opacity="0.18"
                />

                <path
                    d={line}
                    fill="none"
                    stroke="url(#stroke)"
                    strokeWidth="3"
                />
            </svg>
        </section>
    );
}