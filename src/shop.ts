import { categories, flowers, sizesFor } from "./data";
import type { Category, Flower, Size } from "./types";
import { esc, formatPrice, roundPrice } from "./format";
import { icon } from "./icons";
import { photoImg } from "./photo";
import { buildOrderUrl } from "./whatsapp";
import { inView } from "motion";
import { bindCards, cardsIn, cardsOut, confirmTick, dialogIn, dialogOut, initPress, placePill } from "./motion";

type Filter = Category | "Tümü";
type Sort = "default" | "asc" | "desc";

const tints: Record<Category, string> = {
  Buket: "#e3cdbd",
  "Kutuda Çiçek": "#dcc6bd",
  Aranjman: "#d9d4bf",
  Orkide: "#e0cfd2",
  Saksı: "#cdd6bd",
};

function el<T extends HTMLElement>(selector: string): T {
  const node = document.querySelector<T>(selector);
  if (!node) throw new Error(`${selector} bulunamadı`);
  return node;
}

const grid = el<HTMLElement>("#product-grid");
const filterBar = el<HTMLElement>("#filters");
const sortSelect = el<HTMLSelectElement>("#sort");

const state: { filter: Filter; sort: Sort } = { filter: "Tümü", sort: "default" };

const priceOf = (flower: Flower, size?: Size): number => roundPrice(flower.price * (size?.multiplier ?? 1));

function photoBlock(flower: Flower, ratio: string): string {
  return `
    <div class="photo" style="--ph:${tints[flower.category]};--ar:${ratio}">
      ${photoImg(flower.image, { alt: flower.name, width: 800, height: 1000 })}
      <span class="photo__tag">${esc(flower.image)}</span>
    </div>`;
}

function cardHtml(flower: Flower): string {
  const badge = flower.badge ? `<span class="card__badge">${esc(flower.badge)}</span>` : "";
  const quickUrl = buildOrderUrl({ name: flower.name, price: flower.price });

  return `
    <article class="card">
      <div class="card__media">
        ${photoBlock(flower, "4/5")}
        ${badge}
        <a class="card__quick" href="${quickUrl}" target="_blank" rel="noopener noreferrer"
           aria-label="${esc(flower.name)} için WhatsApp’tan sipariş ver" title="Hızlı sipariş">
          ${icon("wa", "i--fill")}
        </a>
      </div>
      <div class="card__body">
        <div>
          <p class="card__cat">${esc(flower.category)}</p>
          <h3 class="card__name"><button type="button" class="card__open" data-id="${flower.id}">${esc(flower.name)}</button></h3>
        </div>
        <p class="card__price">${formatPrice(flower.price)}</p>
      </div>
    </article>`;
}

function visibleFlowers(): Flower[] {
  const list = state.filter === "Tümü" ? [...flowers] : flowers.filter((f) => f.category === state.filter);
  if (state.sort === "asc") list.sort((a, b) => a.price - b.price);
  if (state.sort === "desc") list.sort((a, b) => b.price - a.price);
  return list;
}

let unbindCards: VoidFunction = () => {};
let renderToken = 0;

function renderGrid(): void {
  unbindCards();
  grid.innerHTML = visibleFlowers().map((flower) => cardHtml(flower)).join("");
  unbindCards = bindCards(grid);
}

async function refreshGrid(): Promise<void> {
  const token = ++renderToken;
  await cardsOut(grid);
  if (token !== renderToken) return;
  renderGrid();
  cardsIn(grid);
}

let pill: HTMLElement | null = null;

function activeTab(): HTMLElement | null {
  return filterBar.querySelector<HTMLElement>('.tab[aria-pressed="true"]');
}

function syncPill(instant = false): void {
  const tab = activeTab();
  if (pill && tab) placePill(pill, tab, instant);
}

function renderFilters(): void {
  const options: Filter[] = ["Tümü", ...categories];
  filterBar.innerHTML =
    options
      .map((option) => {
        const count = option === "Tümü" ? flowers.length : flowers.filter((f) => f.category === option).length;
        return `<button type="button" class="tab" data-filter="${esc(option)}" aria-pressed="${option === state.filter}">${esc(option)}<sup>${count}</sup></button>`;
      })
      .join("") + `<span class="tabs__pill" aria-hidden="true"></span>`;
  pill = filterBar.querySelector<HTMLElement>(".tabs__pill");
  syncPill(true);
}

function selectFilter(filter: Filter): void {
  state.filter = filter;
  filterBar.querySelectorAll<HTMLButtonElement>(".tab").forEach((tab) => {
    tab.setAttribute("aria-pressed", String(tab.dataset.filter === filter));
  });
  syncPill();
}

const dialog = el<HTMLDialogElement>("#product-dialog");
const dlgMedia = el<HTMLElement>("#dlg-media");
const dlgCat = el<HTMLElement>("#dlg-cat");
const dlgTitle = el<HTMLElement>("#dlg-title");
const dlgPrice = el<HTMLElement>("#dlg-price");
const dlgDesc = el<HTMLElement>("#dlg-desc");
const dlgSizes = el<HTMLElement>("#dlg-sizes");
const dlgSizeRow = el<HTMLElement>("#dlg-size-row");
const dlgNote = el<HTMLTextAreaElement>("#dlg-note");
const dlgCount = el<HTMLElement>("#dlg-count");
const dlgOrder = el<HTMLAnchorElement>("#dlg-order");

let current: Flower | null = null;
let currentSizes: Size[] = [];
let currentSize: Size | undefined;

function syncDialog(): void {
  if (!current) return;
  const price = priceOf(current, currentSize);
  const showSize = currentSizes.length > 1 ? currentSize?.label : undefined;

  dlgPrice.textContent = formatPrice(price);
  dlgCount.textContent = `${dlgNote.value.length} / ${dlgNote.maxLength}`;
  dlgOrder.href = buildOrderUrl({ name: current.name, price, size: showSize, note: dlgNote.value });
}

function openProduct(id: number): void {
  const flower = flowers.find((f) => f.id === id);
  if (!flower) return;

  current = flower;
  currentSizes = sizesFor(flower.category);
  currentSize = currentSizes[0];

  dlgMedia.innerHTML = photoBlock(flower, "4/5");
  dlgCat.textContent = flower.category;
  dlgTitle.textContent = flower.name;
  dlgDesc.textContent = flower.description;
  dlgNote.value = "";

  dlgSizes.hidden = currentSizes.length <= 1;
  dlgSizeRow.innerHTML = currentSizes
    .map((size, i) => {
      const price = formatPrice(priceOf(flower, size));
      return `
        <label class="size">
          <input type="radio" name="size" value="${esc(size.id)}" ${i === 0 ? "checked" : ""}>
          <span><b>${esc(size.label)}</b><small>${price}</small></span>
        </label>`;
    })
    .join("");

  syncDialog();
  closing = false;
  dialog.showModal();
  document.documentElement.classList.add("is-locked");
  initPress(dialog);
  dialogIn(dialog);
}

let closing = false;

async function closeProduct(): Promise<void> {
  if (!dialog.open || closing) return;
  closing = true;
  await dialogOut(dialog);
  if (closing) dialog.close();
  closing = false;
}

export function initShop(): void {
  renderFilters();
  renderGrid();
  grid.querySelectorAll<HTMLElement>(".card").forEach((card) => (card.style.opacity = "0"));
  inView(grid, () => cardsIn(grid), { amount: 0.05 });
  initPress(filterBar);

  document.fonts?.ready.then(() => syncPill(true));
  new ResizeObserver(() => syncPill(true)).observe(filterBar);

  filterBar.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>(".tab");
    if (!button) return;
    const next = button.dataset.filter as Filter;
    if (next === state.filter) return;
    selectFilter(next);
    void refreshGrid();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value as Sort;
    void refreshGrid();
  });

  grid.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>(".card__open");
    if (button) {
      openProduct(Number(button.dataset.id));
      return;
    }
    const quick = (event.target as HTMLElement).closest<HTMLElement>(".card__quick");
    if (quick) confirmTick(quick);
  });

  dlgOrder.addEventListener("click", () => confirmTick(dlgOrder));

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    void closeProduct();
  });

  dlgSizeRow.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    currentSize = currentSizes.find((s) => s.id === input.value);
    syncDialog();
  });

  dlgNote.addEventListener("input", syncDialog);

  dialog.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    if (target === dialog || target.closest("[data-close]")) void closeProduct();
  });

  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("is-locked");
    current = null;
  });
}
