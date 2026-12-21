import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface ThemeSelectOption<T extends string = string> {
  value: T;
  label: string;
  count?: number;
  dotColor?: string;
  dotClassName?: string;
}

interface ThemeSelectProps<T extends string> {
  value: T;
  options: readonly ThemeSelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'md' | 'compact';
  showDot?: boolean;
  mono?: boolean;
  className?: string;
  menuMinWidth?: number;
}

interface MenuPosition {
  style: CSSProperties;
  placement: 'bottom' | 'top';
}

export function ThemeSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  size = 'md',
  showDot,
  mono = false,
  className,
  menuMinWidth,
}: ThemeSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const resolvedShowDot = showDot ?? size === 'md';
  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    setMenuPos(null);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const pad = 12;
    const maxAllowedWidth = Math.max(120, vw - pad * 2);
    const minWidth = Math.min(
      maxAllowedWidth,
      Math.max(rect.width, menuMinWidth ?? (size === 'compact' ? 148 : 210)),
    );
    const renderedWidth = menuRef.current
      ? Math.min(maxAllowedWidth, Math.max(minWidth, menuRef.current.getBoundingClientRect().width))
      : minWidth;
    const spaceBelow = vh - rect.bottom - gap - pad;
    const spaceAbove = rect.top - gap - pad;
    const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
    const maxHeight = Math.min(340, Math.max(140, openUp ? spaceAbove : spaceBelow));
    const left = Math.max(pad, Math.min(rect.left, vw - pad - renderedWidth));

    setMenuPos({
      placement: openUp ? 'top' : 'bottom',
      style: {
        left,
        minWidth,
        maxWidth: maxAllowedWidth,
        maxHeight,
        ...(openUp ? { bottom: vh - rect.top + gap } : { top: rect.bottom + gap }),
      },
    });
  }, [menuMinWidth, size]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, options.length, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      closeMenu(false);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      }
    };

    const onViewportChange = (event: Event) => {
      if (event.type === 'scroll' && menuRef.current?.contains(event.target as Node)) return;
      closeMenu(false);
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [open, closeMenu]);

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (options.length === 0) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      const idx = Math.max(0, options.findIndex((opt) => opt.value === value));
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      const next = options[(idx + delta + options.length) % options.length];
      if (next) onChange(next.value);
    } else if (event.key === 'Home' && open) {
      event.preventDefault();
      onChange(options[0].value);
    } else if (event.key === 'End' && open) {
      event.preventDefault();
      onChange(options[options.length - 1].value);
    }
  };

  const renderDot = (opt: ThemeSelectOption<T>) => {
    if (!resolvedShowDot && !opt.dotColor && !opt.dotClassName) return null;
    return (
      <span
        className={`theme-select-dot ${opt.dotClassName ?? ''}`.trim()}
        style={opt.dotColor ? { backgroundColor: opt.dotColor } : undefined}
        aria-hidden="true"
      />
    );
  };

  const triggerClasses = [
    'theme-select-trigger',
    size === 'compact' ? 'is-compact' : '',
    mono ? 'is-mono' : '',
    open ? 'is-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`theme-select-wrap ${size === 'compact' ? 'is-compact' : ''} ${className ?? ''}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        className={triggerClasses}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        onClick={() => (open ? closeMenu(false) : setOpen(true))}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="theme-select-value">
          {selectedOption && renderDot(selectedOption)}
          <span className="theme-select-text">{selectedOption?.label ?? ''}</span>
        </span>
        <ChevronDown size={14} className="theme-select-chevron" aria-hidden="true" />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            className={`theme-select-menu ${mono ? 'is-mono' : ''}`.trim()}
            role="listbox"
            aria-label={ariaLabel}
            data-placement={menuPos?.placement ?? 'bottom'}
            style={menuPos?.style ?? { visibility: 'hidden', left: 12, top: 12 }}
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`theme-select-option ${isSelected ? 'is-selected' : ''}`.trim()}
                  onClick={() => {
                    onChange(option.value);
                    closeMenu(true);
                  }}
                >
                  <span className="theme-select-option-label">
                    {renderDot(option)}
                    <span>{option.label}</span>
                  </span>
                  <span className="theme-select-option-meta">
                    {option.count !== undefined && (
                      <span className="theme-select-count mono-num">{option.count}</span>
                    )}
                    {isSelected && <Check size={14} className="theme-select-check" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
