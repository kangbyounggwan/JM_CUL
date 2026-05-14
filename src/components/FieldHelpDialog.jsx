import { createPortal } from 'react-dom';
import { getFieldHelp } from '../data/fieldHelp.js';
import useBodyScrollLock from '../hooks/useBodyScrollLock.js';

export default function FieldHelpDialog({ helpKey, onClose }) {
  const help = helpKey ? getFieldHelp(helpKey) : null;
  useBodyScrollLock(!!help);
  if (!help) return null;

  return createPortal((
    <div className="help-overlay" onClick={onClose}>
      <div className="help-dialog" onClick={e => e.stopPropagation()}>
        <div className="help-header">
          <div>
            <h2>{help.title}</h2>
            {help.subtitle && <span className="help-subtitle">{help.subtitle}</span>}
          </div>
          <button className="upload-close" onClick={onClose} aria-label="닫기">×</button>
        </div>
        <div className="help-body">
          {help.sections.map((s, i) => <HelpSection key={i} section={s} />)}
          {help.sources && help.sources.length > 0 && (
            <div className="help-sources">
              <h4>참고 자료</h4>
              <ul>
                {help.sources.map((src, i) => (
                  <li key={i}>
                    <a href={src.url} target="_blank" rel="noopener noreferrer">{src.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  ), document.body);
}

function HelpSection({ section }) {
  switch (section.kind) {
    case 'text':
      return <p className="help-text">{section.body}</p>;
    case 'list':
      return (
        <div className="help-list-block">
          {section.title && <h4>{section.title}</h4>}
          <ul className="help-list">
            {section.items.map((item, i) => (
              <li key={i}>
                <strong>{item.label}</strong>
                <span>{item.body}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    case 'table':
      return (
        <div className="help-table-block">
          {section.title && <h4>{section.title}</h4>}
          <div className="help-table-scroll">
            <table className="help-table">
              <thead>
                <tr>{section.rows[0].map((c, i) => <th key={i}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {section.rows.slice(1).map((row, ri) => (
                  <tr key={ri}>{row.map((c, ci) => <td key={ci}>{c}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case 'compare':
      return (
        <div className="help-compare">
          {section.items.map((item, i) => (
            <div key={i} className="help-compare-card">
              <h5>{item.title}</h5>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      );
    case 'callout':
      return (
        <div className={'help-callout help-callout-' + (section.tone || 'info')}>
          {section.body}
        </div>
      );
    case 'svg':
      return (
        <div className="help-svg-block">
          {section.title && <h4>{section.title}</h4>}
          <figure className="help-figure">
            <div className="help-figure-svg"
                 dangerouslySetInnerHTML={{ __html: section.svg }} />
            {section.caption && <figcaption>{section.caption}</figcaption>}
          </figure>
        </div>
      );
    case 'swatches':
      return (
        <div className="help-swatches-block">
          {section.title && <h4>{section.title}</h4>}
          <div className="help-swatches">
            {section.items.map((sw, i) => (
              <div key={i} className="help-swatch">
                <div
                  className={'help-swatch-color' + (sw.dark ? ' dark' : '')}
                  style={{ background: sw.color }}
                />
                <span className="help-swatch-label">{sw.label}</span>
                {sw.sub && <span className="help-swatch-sub">{sw.sub}</span>}
              </div>
            ))}
          </div>
        </div>
      );
    case 'image':
      return (
        <figure className="help-figure">
          <img src={section.src} alt={section.alt || ''} loading="lazy" />
          {section.caption && <figcaption>{section.caption}</figcaption>}
        </figure>
      );
    default:
      return null;
  }
}
