import {
  deliveryNote,
  emailLine,
  orderHeading,
  site,
  smallSconesNote,
  volumeNote,
} from "@/lib/content";
import { monthName, weekdayNames } from "@/lib/market-schedule";

export type Tier = {
  id: string;
  label: string;
  /** Per dozen. */
  price: number;
  /** For a half dozen, where that isn't half the dozen price. */
  six?: number;
};

export const retailTiers: readonly Tier[] = [
  { id: "standard", label: "Standard", price: 50, six: 30 },
  { id: "vegan", label: "Vegan", price: 50, six: 30 },
  { id: "gluten-free", label: "Gluten-free", price: 60, six: 36 },
  { id: "cheese", label: "Cheese filled", price: 60, six: 36 },
  { id: "sugar-free", label: "Sugar-free", price: 60, six: 36 },
  { id: "huckleberry", label: "Huckleberry", price: 75, six: 45 },
];

/** Same ids as retail, so a flavor keeps its price type when the slip changes hands. */
export const wholesaleTiers: readonly Tier[] = [
  { id: "standard", label: "Standard", price: 32 },
  { id: "vegan", label: "Vegan", price: 32 },
  { id: "gluten-free", label: "Gluten-free", price: 36 },
  { id: "cheese", label: "Cheese filled", price: 36 },
  { id: "sugar-free", label: "Sugar-free", price: 34 },
  { id: "huckleberry", label: "Huckleberry", price: 42 },
];

export type OrderMode = "retail" | "wholesale";

export const MIN_SCONES = 6;

export const DELIVERY_FEE = 6;
export const FREE_DELIVERY_SCONES = 24;

export function normalizeScones(value: number) {
  if (!Number.isFinite(value)) return MIN_SCONES;
  return Math.max(MIN_SCONES, Math.round(value / MIN_SCONES) * MIN_SCONES);
}

export type OrderLine = {
  key: string;
  name: string;
  tier: string;
  scones: number;
};

export type Customer = {
  name: string;
  phone: string;
  email: string;
  fulfillment: "pickup" | "delivery";
  address: string;
  note: string;
  cafe: string;
  /** "YYYY-MM-DD" from the date field, or "" when not given. */
  neededBy: string;
};

export const emptyCustomer: Customer = {
  name: "",
  phone: "",
  email: "",
  fulfillment: "pickup",
  address: "",
  note: "",
  cafe: "",
  neededBy: "",
};

/** On the owners' price sheet at the cheese price, though the name doesn't say cheese. */
const cheesePriced: readonly string[] = ["Greek Fetish", "Maple Bacon"];

export function isCheesePriced(name: string) {
  return cheesePriced.includes(name);
}

export function defaultTier(name: string) {
  if (/huckleberry/i.test(name)) return "huckleberry";
  if (/cheddar|cheese|feta|bleu/i.test(name) && !/cream cheese/i.test(name)) return "cheese";
  if (isCheesePriced(name)) return "cheese";
  return "standard";
}

export function tiersFor(mode: OrderMode) {
  return mode === "wholesale" ? wholesaleTiers : retailTiers;
}

export function tierFor(mode: OrderMode, id: string) {
  const tiers = tiersFor(mode);
  return tiers.find((tier) => tier.id === id) ?? tiers[0];
}

/** Full dozens at the dozen price, plus one half dozen at the six price: 18 standard is $50 + $30. */
export function lineTotal(mode: OrderMode, line: OrderLine) {
  const { price, six = price / 2 } = tierFor(mode, line.tier);
  const dozens = Math.floor(line.scones / 12);
  return dozens * price + (line.scones % 12 ? six : 0);
}

/** Free from two dozen scones up, counted across the whole slip. */
export function deliveryCost(lines: OrderLine[]) {
  const scones = lines.reduce((sum, line) => sum + line.scones, 0);
  return scones >= FREE_DELIVERY_SCONES ? 0 : DELIVERY_FEE;
}

export function slipTotal(mode: OrderMode, lines: OrderLine[], delivery: boolean) {
  const goods = lines.reduce((sum, line) => sum + lineTotal(mode, line), 0);
  return goods + (delivery ? deliveryCost(lines) : 0);
}

/** "Saturday, November 21" from "2026-11-21"; "" if the value isn't a date. */
export function formatNeededBy(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return "";
  const [year, month, day] = match.slice(1).map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return `${weekdayNames[weekday]}, ${monthName(month)} ${day}`;
}

export function orderText(mode: OrderMode, lines: OrderLine[], customer: Customer) {
  const delivery = customer.fulfillment === "delivery";
  const neededBy = formatNeededBy(customer.neededBy);
  const itemLines = lines.map((line) => {
    const { label, price } = tierFor(mode, line.tier);
    return `${line.name} — ${line.scones} scones — ${label} ($${price}/dozen) — $${lineTotal(mode, line)}`;
  });

  const blocks = [
    orderHeading,
    "",
    mode === "wholesale" ? "Wholesale order" : "Scone order",
    customer.cafe && mode === "wholesale" ? `Café: ${customer.cafe}` : "",
    `Name: ${customer.name}`,
    customer.phone ? `Phone: ${customer.phone}` : "",
    customer.email ? `Email: ${customer.email}` : "",
    `Pickup or delivery: ${delivery ? "Delivery" : "Pickup"}`,
    delivery && customer.address ? `Address: ${customer.address}` : "",
    neededBy ? `Needed by: ${neededBy}` : "",
    "",
    ...itemLines,
    "",
    mode === "wholesale" ? "Wholesale prices:" : "Retail prices:",
    ...tiersFor(mode).map(
      ({ label, price, six }) => `${label}: $${price}/dozen${six === undefined ? "" : `, $${six} for ${MIN_SCONES}`}`,
    ),
    deliveryNote,
    smallSconesNote,
    volumeNote,
    "",
    `Estimated total: $${slipTotal(mode, lines, delivery)}`,
    customer.note ? "" : "",
    customer.note ? `Note: ${customer.note}` : "",
    "",
    `${emailLine}`,
    `Call or text: ${site.phoneDisplay}`,
  ].filter((line) => line !== "");

  return blocks.join("\n");
}

export function mailtoHref(mode: OrderMode, lines: OrderLine[], customer: Customer) {
  const subject =
    mode === "wholesale"
      ? `Wholesale scone order — ${customer.cafe || customer.name}`
      : `Scone order — ${customer.name}`;
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(orderText(mode, lines, customer))}`;
}

/**
 * The order as a text message: just what the bakery needs to reply,
 * without the price list the email carries.
 */
export function orderMessage(mode: OrderMode, lines: OrderLine[], customer: Customer) {
  const delivery = customer.fulfillment === "delivery";
  const neededBy = formatNeededBy(customer.neededBy);
  const head = [
    mode === "wholesale" ? `Wholesale order${customer.cafe ? ` for ${customer.cafe}` : ""}` : "Scone order",
    `From: ${customer.name}`,
    neededBy ? `Needed by: ${neededBy}` : "",
    delivery ? `Delivery${customer.address ? ` to ${customer.address}` : ""}` : "Pickup",
  ];
  const items = lines.map(
    (line) => `${line.name}: ${line.scones} scones (${tierFor(mode, line.tier).label}) $${lineTotal(mode, line)}`,
  );
  const fee = deliveryCost(lines);
  const deliveryPart = fee > 0 ? ` incl. $${fee} delivery` : ", free delivery";
  const foot = [
    `Estimated total: $${slipTotal(mode, lines, delivery)}${delivery ? deliveryPart : ""}`,
    customer.note ? `Note: ${customer.note}` : "",
  ];
  return [head, items, foot]
    .map((block) => block.filter(Boolean).join("\n"))
    .filter(Boolean)
    .join("\n\n");
}

/** Opens Messages with the order filled in. "?&body=" is the form both iOS and Android read. */
export function smsHref(mode: OrderMode, lines: OrderLine[], customer: Customer) {
  return `${site.smsHref}?&body=${encodeURIComponent(orderMessage(mode, lines, customer))}`;
}
