export interface TaskEmojiOption {
  emoji: string;
  label: string;
}

/** Predefined, selectable icons for tasks — shown in the create/edit pickers. */
export const TASK_EMOJI_OPTIONS: [TaskEmojiOption, ...TaskEmojiOption[]] = [
  { emoji: "🗑", label: "Trash" },
  { emoji: "♻️", label: "Recycling" },
  { emoji: "🚽", label: "Bathroom" },
  { emoji: "🧹", label: "Sweeping" },
  { emoji: "🍽️", label: "Dishes" },
  { emoji: "🧺", label: "Laundry" },
  { emoji: "🧽", label: "Scrubbing" },
  { emoji: "🪣", label: "Mopping" },
  { emoji: "🧴", label: "Bathroom supplies" },
  { emoji: "🌿", label: "Plants" },
  { emoji: "🛏️", label: "Bedroom" },
  { emoji: "🧻", label: "Toilet paper" },
];

export const DEFAULT_TASK_EMOJI = TASK_EMOJI_OPTIONS[0].emoji;
