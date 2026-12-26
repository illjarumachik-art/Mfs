import { orderTotal } from "./statuses";
import type { Order, Store } from "./types";

const MARKER = "Учебная продажа квартала";

type DemoSale = {
  deliveredAt: string;
  customerName: string;
  phone: string;
  city: string;
  items: { name: string; qty: number; price: number }[];
};

const SALES: DemoSale[] = [
  {
    deliveredAt: "2026-10-08T12:00:00.000Z",
    customerName: "Ирина Октябрь",
    phone: "+375291000801",
    city: "Минск",
    items: [{ name: "Крем для рук", qty: 2, price: 18.5 }],
  },
  {
    deliveredAt: "2026-10-21T12:00:00.000Z",
    customerName: "Сергей Октябрь",
    phone: "+375291002101",
    city: "Брест",
    items: [{ name: "Набор чая", qty: 1, price: 21 }],
  },
  {
    deliveredAt: "2026-11-05T12:00:00.000Z",
    customerName: "Ольга Ноябрь",
    phone: "+375291100501",
    city: "Минск",
    items: [{ name: "Массажёр", qty: 1, price: 44.99 }],
  },
  {
    deliveredAt: "2026-11-19T12:00:00.000Z",
    customerName: "Павел Ноябрь",
    phone: "+375291101901",
    city: "Витебск",
    items: [
      { name: "Крем для рук", qty: 1, price: 18.5 },
      { name: "Набор чая", qty: 2, price: 21 },
    ],
  },
  {
    deliveredAt: "2026-12-03T12:00:00.000Z",
    customerName: "Нина Декабрь",
    phone: "+375291200301",
    city: "Гомель",
    items: [{ name: "Массажёр", qty: 1, price: 44.99 }],
  },
  {
    deliveredAt: "2026-12-16T12:00:00.000Z",
    customerName: "Андрей Декабрь",
    phone: "+375291201601",
    city: "Минск",
    items: [{ name: "Набор чая", qty: 2, price: 21 }],
  },
];

function demoOrder(store: Store, sale: DemoSale): Order {
  return {
    id: store.nextOrderId++,
    createdAt: sale.deliveredAt,
    deliveredAt: sale.deliveredAt,
    city: sale.city,
    customerName: sale.customerName,
    phone: sale.phone,
    source: "landing",
    items: sale.items,
    total: orderTotal(sale.items),
    service: "belpost",
    tariff: "Лайт",
    landingAddress: sale.city,
    directoryAddress: sale.city,
    region: "",
    district: "",
    street: "",
    house: "",
    building: "",
    apartment: "",
    index: "",
    addressOk: true,
    posteRestante: false,
    opsQuery: "",
    opsId: "",
    codPayer: "recipient",
    inspectContents: false,
    shippingPaidByRecipient: false,
    deliveryStatus: "Вручено",
    comment: MARKER,
    landingNote: MARKER,
    status: "delivered",
    statusLocked: true,
    track: "",
    batchId: "",
    printed: false,
    site: "quarter.demo-shop.local",
    ip: "",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    fbclid: "",
    ttclid: "",
    landingUrl: "",
  };
}

export function ensureQuarterDemoOrders(store: Store) {
  if (store.orders.some((order) => order.comment === MARKER)) {
    return { added: 0 };
  }
  for (const sale of SALES) {
    store.orders.push(demoOrder(store, sale));
  }
  return { added: SALES.length };
}

export function quarterDemoExpected() {
  const revenue = SALES.reduce((sum, sale) => sum + orderTotal(sale.items), 0);
  const soldQty = SALES.reduce(
    (sum, sale) => sum + sale.items.reduce((inner, item) => inner + item.qty, 0),
    0,
  );
  return { delivered: SALES.length, revenue, soldQty };
}
