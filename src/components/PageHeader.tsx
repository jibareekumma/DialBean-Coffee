import type { ReactElement, ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  lead: string;
  aside?: ReactNode;
}

export const PageHeader = function ({ title, lead, aside }: PageHeaderProps): ReactElement {
  return (
    <header className="page-head">
      <div>
        <h1 className="page-head__title">{title}</h1>
        <p className="page-head__lead">{lead}</p>
      </div>
      {aside && <div className="page-head__aside">{aside}</div>}
    </header>
  );
};
