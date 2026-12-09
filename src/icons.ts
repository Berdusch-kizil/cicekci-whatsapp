export type IconName = "wa" | "arrow" | "arrow-ur" | "check" | "plus" | "close";

export function icon(name: IconName, extraClass = ""): string {
  return `<svg class="i ${extraClass}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
}
