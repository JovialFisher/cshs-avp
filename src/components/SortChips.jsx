import { SORT_OPTIONS } from '../lib/videos.js';

// The same four sort chips in the search popover and in the browse toolbar.
export function SortChips({ value, onChange }) {
  return SORT_OPTIONS.map((option) => (
    <button
      key={option.id}
      type="button"
      className={`filter-chip ${value === option.id ? 'active' : ''}`}
      aria-pressed={value === option.id}
      onClick={() => onChange(option.id)}
    >
      {option.label}
    </button>
  ));
}
