import { useState } from "react";
import type { ReactElement } from "react";
import { CURATED_BEANS } from "../data/catalog";
import { sessionActions, useSession } from "../lib/data";
import { navigate } from "../lib/router";
import type { BeanProfile } from "../types/coffee";
import { Icon } from "./Icon";
import { PageHeader } from "./PageHeader";
import { ResilientImage } from "./ResilientImage";

const Meter = function ({ label, value }: { label: string; value: number }): ReactElement {
  return (
    <div className="scale">
      <span className="scale__label">{label}</span>
      <span className="scale__track" aria-hidden="true">
        <span className="scale__fill" style={{ width: `${value * 10}%` }} />
      </span>
      <span className="mono scale__value">{value}/10</span>
    </div>
  );
};

export const BeansView = function (): ReactElement {
  const session = useSession();
  const [selectedId, setSelectedId] = useState<string>(CURATED_BEANS[0]?.id ?? "");
  const bean: BeanProfile | undefined = CURATED_BEANS.find((item) => item.id === selectedId) ?? CURATED_BEANS[0];

  const brewWith = function (target: BeanProfile): void {
    sessionActions.patchPreferences({ beanChoice: target.name, roastLevel: target.roastLevel });
    navigate("studio");
  };

  if (!bean) {
    return <PageHeader title="Beans" lead="No beans are available." />;
  }

  const inStudio = session.preferences.beanChoice === bean.name;

  return (
    <>
      <PageHeader title="Beans" lead="Six origins sorted by acidity and body. Choose one and it loads straight into your order." />
      <div className="split">
        <ul className="picker" aria-label="Beans">
          {CURATED_BEANS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="picker__item"
                aria-current={item.id === bean.id ? "true" : undefined}
                onClick={() => setSelectedId(item.id)}
              >
                <span className="picker__name">{item.name}</span>
                <span className="picker__meta">
                  {item.origin} · {item.roastLevel}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <article className="detail" aria-labelledby="bean-detail-title">
          <div className="detail__media">
            <ResilientImage
              src={bean.imageUrl}
              alt={`${bean.name} coffee beans from ${bean.origin}`}
              fallbackTitle={bean.name}
              className="detail__img"
            />
          </div>
          <div className="detail__body">
            <p className="detail__kicker">
              {bean.roastLevel} roast · {bean.process}
            </p>
            <h2 id="bean-detail-title" className="detail__title">
              {bean.name}
            </h2>
            <p className="muted">{bean.description}</p>

            <div className="scales">
              <Meter label="Body" value={bean.scores.body} />
              <Meter label="Sweetness" value={bean.scores.sweetness} />
              <Meter label="Bitterness" value={bean.scores.bitterness} />
              <Meter label="Acidity" value={bean.scores.acidity} />
            </div>

            <dl className="kv">
              <div>
                <dt>Origin</dt>
                <dd>{bean.origin}</dd>
              </div>
              <div>
                <dt>Elevation</dt>
                <dd className="mono">{bean.elevation}</dd>
              </div>
              <div>
                <dt>Notes</dt>
                <dd>{bean.tastingNotes.join(", ")}</dd>
              </div>
              <div>
                <dt>Character</dt>
                <dd>
                  {bean.acidityLevel} acidity, {bean.bodyLevel.toLowerCase()} body
                </dd>
              </div>
              <div>
                <dt>Best for</dt>
                <dd>{bean.bestFor}</dd>
              </div>
            </dl>

            <button type="button" className="btn btn--primary" onClick={() => brewWith(bean)}>
              {inStudio ? "Selected in Studio, open it" : "Brew with this bean"}
              <Icon name="arrow" size={16} />
            </button>
          </div>
        </article>
      </div>
    </>
  );
};
