"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { Order } from "@/lib/types";

function Labels() {
  const params = useSearchParams();
  const ids = (params.get("ids") || "").split(",").map(Number).filter(Boolean);
  const format = params.get("format") || "thermal-150";
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((data) => setOrders((data.orders || []).filter((order: Order) => ids.includes(order.id))));
  }, [params]);

  return (
    <div className="bg-white p-6">
      <h1 className="text-xl font-semibold">Локальные бланки · {format}</h1>
      <p className="text-sm text-zinc-500">Предпросмотр my CRM. Задание на принтер не отправляется.</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border p-4">
            <div className="text-sm text-zinc-500">Заказ #{order.id}</div>
            <div className="text-lg font-semibold">{order.track || "без трека"}</div>
            <div>{order.customerName}</div>
            <div>{order.phone}</div>
            <div>{order.directoryAddress || order.opsQuery || order.city}</div>
            <div>{order.items.map((item) => `${item.name} × ${item.qty}`).join(", ")}</div>
          </div>
        ))}
      </div>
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
