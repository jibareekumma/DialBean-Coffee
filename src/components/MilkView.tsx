import type { ReactElement } from "react";
import milkImage from "../assets/images/milk-oat-steaming.jpg";
import { MILK_PROFILES } from "../data/catalog";
import { sessionActions, useSession } from "../lib/data";
import { navigate } from "../lib/router";
import type { MilkProfile } from "../types/coffee";
import { Icon } from "./Icon";
import { PageHeader } from "./PageHeader";
import { ResilientImage } from "./ResilientImage";

const SCALE_MIN = 50;
const SCALE_MAX = 72;
const TICKS: readonly number[] = [50, 55, 60, 65, 70];

const position = function (temp: number): string {
  return `${((temp - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100}%`;
};

export const MilkView = function (): ReactElement {
  const session = useSession();

  const pair = function (milk: MilkProfile): void {
    sessionActions.patchPreferences({ milkChoice: milk.name });
    navigate("studio");
  };

  return (
    <>
      <PageHeader
        title="Milk"
        lead="Plant and dairy milks behave differently under steam. Compare where each one peaks, then pair it with your order."
      />

      <section className="milk-hero">
        <div className="milk-hero__photo">
          <ResilientImage
            src={milkImage}
            alt="Barista pouring silky steamed oat milk microfoam into espresso"
            fallbackTitle="Oat microfoam"
            className="milk-hero__img"
          />
        </div>
        <div className="milk-hero__facts">
          <p className="stat">
            <span className="stat__num mono">58–62°C</span>
            <span className="muted">Sweet spot for oat maltose</span>
          </p>
          <p className="stat">
            <span className="stat__num mono">65°C</span>
            <span className="muted">Ceiling before milk scorches</span>
          </p>
        </div>
      </section>

      <section className="panel" aria-labelledby="scale-title">
        <div className="panel__head">
          <h2 id="scale-title" className="panel__title">
            Target steaming temperature
          </h2>
        </div>
        <div className="thermo" aria-hidden="true">
          <span className="thermo__band" style={{ left: position(58), width: `calc(${position(62)} - ${position(58)})` }} />
          {TICKS.map((tick) => (
            <span key={tick} className="thermo__tick mono" style={{ left: position(tick) }}>
              {tick}°
            </span>
          ))}
        </div>
        <ul className="milks">
          {MILK_PROFILES.map((milk) => {
            const selected = session.preferences.milkChoice === milk.name;
            return (
              <li key={milk.id} className={`milk${selected ? " is-selected" : ""}`}>
                <div className="milk__head">
                  <h3 className="milk__name">{milk.name}</h3>
                  <span className="muted small">{milk.styleLabel}</span>
                </div>
                <div className="milk__track" role="img" aria-label={`${milk.name} target ${milk.idealTempC} degrees Celsius`}>
                  <span className="milk__dot" style={{ left: position(milk.idealTempC) }} />
                </div>
                <span className="mono milk__temp">{milk.idealTempC}°C</span>
                <dl className="milk__facts small">
                  <div>
                    <dt>Texture</dt>
                    <dd>{milk.foamTexture}</dd>
                  </div>
                  <div>
                    <dt>Sweetness</dt>
                    <dd>{milk.sweetness}</dd>
                  </div>
                  <div>
                    <dt>Pairs with</dt>
                    <dd>{milk.flavorAffinity}</dd>
                  </div>
                </dl>
                <p className="muted small milk__note">{milk.baristaNote}</p>
                <button type="button" className={`btn ${selected ? "btn--primary" : "btn--ghost"} milk__btn`} onClick={() => pair(milk)}>
                  {selected ? "Active, open Studio" : "Pair in Studio"}
                  <Icon name="arrow" size={15} />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
};
