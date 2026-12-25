// Shared by AppInput, AppSelect and AppTextarea, so that fields side by side always line up.
const FIELD =
  'min-h-17 min-w-0 bg-lilac-50 pt-3.5 pr-4.5 pb-2.5 pl-6 focus-within:outline-[2.5px] focus-within:-outline-offset-[2.5px] focus-within:outline-ink'

export function fieldClasses(error: string | undefined): string {
  return `${FIELD} ${error ? 'border-b-[2.5px] border-danger' : 'border-b-[1.5px] border-dim'}`
}

export function labelClasses(error: string | undefined): string {
  return `mb-px block text-xs ${error ? 'text-danger' : 'text-ink-muted'}`
}

export const CONTROL =
  'block bg-transparent text-field font-medium text-ink outline-none disabled:cursor-not-allowed disabled:opacity-60'

// Spreads the control to the edges of its field without moving the text.
export const COVER = '-mb-2.5 -ml-6 w-[calc(100%+2.625rem)] pb-2.5 pl-6'

// And below the label too, so a finger opens the options or the calendar from anywhere in the field.
// Not in a textarea, whose text would scroll over the label.
export const COVER_LABEL = '-mt-7.5 pt-7.5'
