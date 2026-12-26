export type Landing = {
  slug: string;
  title: string;
  lead: string;
  product: string;
  price: number;
  site: string;
};

export const LANDINGS: Landing[] = [
  {
    slug: "krem",
    title: "Крем для рук",
    lead: "Лёгкий крем на каждый день. Заявка с этого лендинга сразу попадает в my CRM.",
    product: "Крем для рук",
    price: 18.5,
    site: "krem.demo-shop.local",
  },
  {
    slug: "massazher",
    title: "Массажёр",
    lead: "Домашний массажёр для вечернего ритуала. Заявка уходит в кабинет магазина.",
    product: "Массажёр",
    price: 44.99,
    site: "massazher.demo-shop.local",
  },
  {
    slug: "chay",
    title: "Набор чая",
    lead: "Подарочный набор чая. Оставьте телефон, и заказ появится в my CRM.",
    product: "Набор чая",
    price: 21,
    site: "chay.demo-shop.local",
  },
];

export function landingBySlug(slug: string) {
  return LANDINGS.find((item) => item.slug === slug) ?? null;
}
