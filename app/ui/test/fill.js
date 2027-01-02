import userEvent from '@testing-library/user-event'

// Replaces what `field` holds with `text` in one input event, as a paste does. Typing a long value key by key
// re-renders a large form once per key, which takes seconds on a busy machine: type only what is about the keys.
export const fill = async (field, text) => {
  await userEvent.clear(field)
  await userEvent.paste(text)
}
