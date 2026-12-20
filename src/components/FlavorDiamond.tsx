import type { ReactElement } from "react";
import type { FlavorProfile } from "../types/coffee";

interface FlavorDiamondProps {
  profile: FlavorProfile;
}

const CENTER = 110;
const RADIUS = 78;

const point = function (axis: number, value: number): string {
  const ratio = Math.max(1, Math.min(10, value)) / 10;
  const angle = -Math.PI / 2 + axis * (Math.PI / 2);
  const x = CENTER + Math.cos(angle) * RADIUS * ratio;
  const y = CENTER + Math.sin(angle) * RADIUS * ratio;
  return `${x.toFixed(1)},${y.toFixed(1)}`;
};

const ring = function (value: number): string {
  return [0, 1, 2, 3].map((axis) => point(axis, value)).join(" ");
};

export const FlavorDiamond = function ({ profile }: FlavorDiamondProps): ReactElement {
  const shape = [
    point(0, profile.body),
    point(1, profile.sweetness),
    point(2, profile.bitterness),
    point(3, profile.acidity),
  ].join(" "); 
  return (
    <svg
      viewBox="0 0 220 220"
      className="diamond"
      role="img"
      aria-label={`Flavor balance: body ${profile.body}, sweetness ${profile.sweetness}, bitterness ${profile.bitterness}, acidity ${profile.acidity}, each out of 10`}
    >
      {[10, 7, 4].map((level) => (
        <polygon key={level} points={ring(level)} className="diamond__ring" />
      ))}
      <line x1={CENTER} y1={CENTER - RADIUS} x2={CENTER} y2={CENTER + RADIUS} className="diamond__axis" />
      <line x1={CENTER - RADIUS} y1={CENTER} x2={CENTER + RADIUS} y2={CENTER} className="diamond__axis" />
      <polygon points={shape} className="diamond__shape" />
      <text x={CENTER} y="16" textAnchor="middle" className="diamond__label">
        Body
      </text>
      <text x="212" y={CENTER + 4} textAnchor="end" className="diamond__label">
        Sweet
      </text>
      <text x={CENTER} y="214" textAnchor="middle" className="diamond__label">
        Bitter
      </text>
      <text x="8" y={CENTER + 4} textAnchor="start" className="diamond__label">
        Acid
      </text>
    </svg>
  );
};
