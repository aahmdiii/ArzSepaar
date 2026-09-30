import { FC, useEffect, useRef, useState } from 'react';
import { LANGS, Lang } from '@checkout/app/modules/invoice/core/i18n';
import { IconGlobe, IconChevron } from '@checkout/app/modules/invoice/core/icons';

interface Props {
  current: Lang;
  onChange: (lang: Lang) => void;
}

// Globe language menu — same behavior as the payment page's switcher (the two
// modules stay independent, hence the local copy with .zi-* class names).
const LangSwitcher: FC<Props> = ({ current, onChange }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="zi-langwrap" ref={wrapRef}>
      <button
        type="button"
        className="zi-lang"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Language"
        onClick={() => setOpen((o) => !o)}
      >
        <IconGlobe />
        <span>{current.toUpperCase()}</span>
        <IconChevron />
      </button>
      {open && (
        <div className="zi-langmenu" role="listbox">
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              role="option"
              aria-selected={l.code === current}
              className={l.code === current ? 'on' : ''}
              onClick={() => {
                onChange(l.code);
                setOpen(false);
              }}
            >
              <span>{l.native}</span>
              <span className="lc">{l.code.toUpperCase()}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LangSwitcher;
