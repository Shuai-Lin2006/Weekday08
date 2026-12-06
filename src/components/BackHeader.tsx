import type { ReactNode } from 'react';
import { ArrowLeftIcon } from './Icons';

export function BackHeader({
  href,
  backLabel = '返回',
  kicker,
  title,
  titleId,
  right,
}: {
  href: string;
  backLabel?: string;
  kicker?: string;
  title: string;
  titleId?: string;
  right?: ReactNode;
}) {
  return (
    <header className="subpage-header">
      <div className="subpage-nav-row">
        <a className="back-pill" href={href} aria-label={backLabel}>
          <ArrowLeftIcon size={18} />
          <span>{backLabel}</span>
        </a>
        {right && <div className="subpage-right">{right}</div>}
      </div>
      {kicker && (
        <span className="hub-kicker" lang="en">
          {kicker}
        </span>
      )}
      <h1 id={titleId} className="subpage-title">
        {title}
      </h1>
    </header>
  );
}
