"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { Order } from "@/lib/types";

type Sender = {
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  senderIndex: string;
};

function recipientAddress(order: Order) {
  const address = order.directoryAddress || [order.city, order.street, order.house].filter(Boolean).join(", ");
  if (order.index && !address.includes(order.index)) return `${order.index}, ${address}`;
  return address;
}

function Labels() {
  const params = useSearchParams();
  const idsKey = params.get("ids") || "";
  const format = params.get("format") || "thermal-150";
  const [orders, setOrders] = useState<Order[]>([]);
  const [sender, setSender] = useState<Sender | null>(null);

  useEffect(() => {
    const ids = idsKey.split(",").map(Number).filter(Boolean);
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => {
        setOrders((data.orders || []).filter((order: Order) => ids.includes(order.id) && order.track));
        setSender({
          senderName: data.settings?.senderName || "",
          senderPhone: data.settings?.senderPhone || "",
          senderAddress: data.settings?.senderAddress || "",
          senderIndex: data.settings?.senderIndex || "",
        });
      });
  }, [idsKey]);

  const serviceLabel = format === "euro" ? "Европочта" : "Белпочта";

  return (
    <div className="bg-white p-6 print:p-0">
      <style>{`
        @media print {
          footer, .no-print { display: none !important; }
          .postal-label { break-after: page; border: 1px solid #111; }
        }
      `}</style>
      <div className="no-print">
        <h1 className="text-xl font-semibold">Почтовые этикетки · {serviceLabel}</h1>
        <p className="text-sm text-zinc-500">
          Локальный бланк отправления. Реальный кабинет почты не вызывается. Нажмите «Печать», чтобы открыть диалог печати.
        </p>
        <button
          className="mt-3 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white"
          onClick={() => window.print()}
        >
          Печать
        </button>
      </div>
      {orders.length === 0 ? (
        <p className="mt-6 text-sm text-zinc-500">Нет заказов с треком. Сначала отправьте заявку в партию Белпочты или Европочты.</p>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 print:mt-0 print:block">
          {orders.map((order) => (
            <article key={order.id} className="postal-label rounded-xl border border-zinc-800 p-4 print:mb-0 print:rounded-none">
              <div className="flex items-start justify-between gap-3 border-b border-zinc-300 pb-2">
                <div>
                  <div className="text-xs uppercase tracking-wide text-zinc-500">{order.service === "europost" ? "Европочта" : "Белпочта"}</div>
                  <div className="text-lg font-semibold">{order.track}</div>
                </div>
                <div className="text-right text-sm">
                  <div>Заказ #{order.id}</div>
                  <div>{order.tariff}</div>
                </div>
              </div>
              <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                <div>
                  <div className="text-xs text-zinc-500">Отправитель</div>
                  <div className="font-medium">{sender?.senderName || "—"}</div>
                  <div>{sender?.senderPhone}</div>
                  <div>
                    {sender?.senderIndex} {sender?.senderAddress}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500">Получатель</div>
                  <div className="font-medium">{order.customerName}</div>
                  <div>{order.phone}</div>
                  <div>
                    {order.service === "europost"
                      ? order.opsQuery || "ОПС не указан"
                      : recipientAddress(order)}
                  </div>
                </div>
              </div>
              <div className="mt-3 border-t border-zinc-200 pt-2 text-sm">
                {order.items.map((item) => `${item.name} × ${item.qty}`).join(", ")}
                <div className="mt-1 font-medium">Наложенный платёж: {order.total.toFixed(2)} BYN</div>
                <div className="text-xs text-zinc-500">Партия {order.batchId}</div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PrintLabelsPage() {
  return (
    <Suspense>
      <Labels />
    </Suspense>
  );
}
