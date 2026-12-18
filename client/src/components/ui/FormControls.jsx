import { useId } from 'react';

const baseInputClass =
  'w-full rounded-[10px] border bg-[var(--color-surface)] px-3.5 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/70 transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] disabled:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed';

export function Input({ label, error, helperText, id, className = '', ...props }) {
  const autoId = useId();
  const inputId = id || autoId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-[var(--color-text)]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={`${baseInputClass} ${
          error ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger)]/20' : 'border-[var(--color-border)]'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-medium text-[var(--color-danger)]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[var(--color-text-muted)]">{helperText}</p>
      )}
    </div>
  );
}

export function Select({ label, error, helperText, id, children, className = '', ...props }) {
  const autoId = useId();
  const selectId = id || autoId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-medium text-[var(--color-text)]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        className={`${baseInputClass} ${
          error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border)]'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs font-medium text-[var(--color-danger)]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[var(--color-text-muted)]">{helperText}</p>
      )}
    </div>
  );
}

export function Textarea({ label, error, helperText, id, rows = 3, className = '', ...props }) {
  const autoId = useId();
  const textareaId = id || autoId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="block text-sm font-medium text-[var(--color-text)]">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={`${baseInputClass} ${
          error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border)]'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-medium text-[var(--color-danger)]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[var(--color-text-muted)]">{helperText}</p>
      )}
    </div>
  );
}
