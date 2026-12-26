"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { checkPostalToken, type PostalService } from "@/lib/postalToken";
import type { Settings } from "@/lib/types";

type SettingsPayload = Settings & {
  users: { firstName: string; lastName: string; email: string; role: string }[];
};

const TABS = [
  ["main", "Основные"],
  ["delivery", "Доставка"],
  ["sms", "SMS-уведомления"],
  ["ui", "Интерфейс"],
  ["team", "Команда"],
] as const;

export default function SettingsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("main");
  const [settings, setSettings] = useState<SettingsPayload | null>(null);
  const [notice, setNotice] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [issuedKey, setIssuedKey] = useState("");
  const [operator, setOperator] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [belpostApiKeyRaw, setBelpostApiKeyRaw] = useState("");
  const [europostTokenRaw, setEuropostTokenRaw] = useState("");
  const [smsTokenRaw, setSmsTokenRaw] = useState("");
  const [belpostTokenCheck, setBelpostTokenCheck] = useState("");
  const [europostTokenCheck, setEuropostTokenCheck] = useState("");
  const [belpostTokenOk, setBelpostTokenOk] = useState<boolean | null>(null);
  const [europostTokenOk, setEuropostTokenOk] = useState<boolean | null>(null);

  async function load() {
    const data = await fetch("/api/settings").then((r) => r.json());
    setSettings(data.settings);
  }

  useEffect(() => {
    void load();
  }, []);

  async function save() {
    if (!settings) return;
    if (belpostApiKeyRaw) {
      const belpost = checkPostalToken("belpost", belpostApiKeyRaw);
      setBelpostTokenCheck(belpost.message);
      setBelpostTokenOk(belpost.ok);
      if (!belpost.ok) {
        setNotice(belpost.message);
        return;
      }
    }
    if (europostTokenRaw) {
      const europost = checkPostalToken("europost", europostTokenRaw);
      setEuropostTokenCheck(europost.message);
      setEuropostTokenOk(europost.ok);
      if (!europost.ok) {
        setNotice(europost.message);
        return;
      }
    }
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...settings, belpostApiKeyRaw, europostTokenRaw, smsTokenRaw }),
    });
    setNotice("Настройки сохранены локально");
    setBelpostApiKeyRaw("");
    setEuropostTokenRaw("");
    setSmsTokenRaw("");
    await load();
  }

  function previewToken(service: PostalService, value: string) {
    if (!value) {
      if (service === "belpost") {
        setBelpostTokenCheck("");
        setBelpostTokenOk(null);
      } else {
        setEuropostTokenCheck("");
        setEuropostTokenOk(null);
      }
      return;
    }
    const result = checkPostalToken(service, value);
    if (service === "belpost") {
      setBelpostTokenCheck(result.message);
      setBelpostTokenOk(result.ok);
    } else {
      setEuropostTokenCheck(result.message);
      setEuropostTokenOk(result.ok);
    }
  }

  async function verifyToken(service: PostalService, value: string) {
    const data = await fetch("/api/stubs/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ service, token: value }),
    }).then((response) => response.json());
    if (service === "belpost") {
      setBelpostTokenCheck(data.message);
      setBelpostTokenOk(Boolean(data.success));
    } else {
      setEuropostTokenCheck(data.message);
      setEuropostTokenOk(Boolean(data.success));
    }
  }

  if (!settings) return <div>Загрузка…</div>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Link href="/dashboard" className="text-sm text-zinc-500">← Назад к заказам</Link>
        <h1 className="text-2xl font-semibold">Настройки CRM</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="rounded-2xl border bg-white p-2">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`mb-1 block w-full rounded-xl px-3 py-2 text-left text-sm ${tab === id ? "bg-zinc-900 text-white" : ""}`}
            >
              {label}
            </button>
          ))}
        </aside>
        <div className="space-y-4">
          {tab === "main" ? (
            <>
              <section className="rounded-2xl border bg-white p-5">
                <h2 className="font-medium">Ключ для лендинга</h2>
                <p className="mt-2 text-sm text-zinc-500">
                  Ключ передаётся с сервера сайта в заголовке x-api-key. Заявки попадают только в этот магазин. Ключ нельзя класть в HTML или JavaScript страницы.
                </p>
                <div className="mt-3 inline-block rounded-full bg-zinc-100 px-3 py-1 text-sm">
                  {settings.landingKeyMasked} · {settings.landingKeyUsed ? "уже использовался" : "ещё не использовался"}
                </div>
                <p className="mt-2 text-xs text-zinc-500">
                  Локальный ключ копии, не ключ боевого кабинета. Заявки принимаются на POST /api/leads. Повтор того же телефона в течение 10 минут отклоняется.
                </p>
                <div className="mt-3">
                  <button
                    className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-white"
                    onClick={async () => {
                      const data = await fetch("/api/landing-key", { method: "POST" }).then((r) => r.json());
                      setIssuedKey(data.key);
                      await load();
                    }}
                  >
                    Выпустить новый ключ
                  </button>
                </div>
                {issuedKey ? <p className="mt-2 text-sm">Новый локальный ключ: {issuedKey}</p> : null}
                <Link href="/dashboard/help/connect" className="mt-3 inline-block text-sm text-blue-700">Подключение сайта</Link>
              </section>
              <section className="rounded-2xl border bg-white p-5">
                <h2 className="font-medium">Реквизиты отправителя</h2>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <label className="text-sm">ФИО отправителя / ИП<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.senderName} onChange={(e) => setSettings({ ...settings, senderName: e.target.value })} /></label>
                  <label className="text-sm">УНП<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.senderUnp} onChange={(e) => setSettings({ ...settings, senderUnp: e.target.value })} /></label>
                  <label className="text-sm">Телефон отправителя<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.senderPhone} onChange={(e) => setSettings({ ...settings, senderPhone: e.target.value })} /></label>
                  <label className="text-sm">Адрес отправителя (возврата)<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.senderAddress} onChange={(e) => setSettings({ ...settings, senderAddress: e.target.value })} /></label>
                  <label className="text-sm">Индекс ОПС отправителя<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.senderIndex} onChange={(e) => setSettings({ ...settings, senderIndex: e.target.value })} /></label>
                </div>
              </section>
            </>
          ) : null}

          {tab === "delivery" ? (
            <>
              <section className="rounded-2xl border bg-white p-5 space-y-3">
                <h2 className="font-medium">Службы доставки</h2>
                <label className="flex items-center justify-between text-sm">Включить Белпочту<input type="checkbox" checked={settings.belpostEnabled} onChange={(e) => setSettings({ ...settings, belpostEnabled: e.target.checked })} /></label>
                <label className="flex items-center justify-between text-sm">Включить Европочту<input type="checkbox" checked={settings.europostEnabled} onChange={(e) => setSettings({ ...settings, europostEnabled: e.target.checked })} /></label>
                <label className="flex items-center justify-between text-sm">QR box в карточке заказа<input type="checkbox" checked={settings.qrBox} onChange={(e) => setSettings({ ...settings, qrBox: e.target.checked })} /></label>
              </section>
              <section className="rounded-2xl border bg-white p-5">
                <h2 className="font-medium">Белпочта — API и тарифы</h2>
                <p className="mt-1 text-xs text-zinc-500">В копии ключ хранится только локально. Реальный API Белпочты не вызывается.</p>
                {settings.belpostApiKey ? <p className="mt-2 text-sm">Ключ {settings.belpostApiKey}</p> : null}
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <label className="text-sm">API-ключ Белпочты (партии)<input className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="локальная строка, не боевой ключ" value={belpostApiKeyRaw} onChange={(e) => { setBelpostApiKeyRaw(e.target.value); previewToken("belpost", e.target.value); }} /></label>
                  <label className="text-sm">№ договора с Белпочтой<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.belpostContract} onChange={(e) => setSettings({ ...settings, belpostContract: e.target.value })} /></label>
                  <label className="text-sm">Номер счёта ЭЛС<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.belpostEls} onChange={(e) => setSettings({ ...settings, belpostEls: e.target.value })} /></label>
                  <label className="text-sm">Срок хранения на бланке<input type="number" className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.belpostStorageDays} onChange={(e) => setSettings({ ...settings, belpostStorageDays: Number(e.target.value) })} /></label>
                  <label className="text-sm">E-mail для уведомлений Белпочты<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.belpostEmail} onChange={(e) => setSettings({ ...settings, belpostEmail: e.target.value })} /></label>
                  <label className="text-sm">Вес по умолчанию (г)<input type="number" className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.belpostWeightG} onChange={(e) => setSettings({ ...settings, belpostWeightG: Number(e.target.value) })} /></label>
                  <label className="text-sm">Вид тарифа / упаковки<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.belpostPackaging} onChange={(e) => setSettings({ ...settings, belpostPackaging: e.target.value })} /></label>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-sm">
                  {["Лайт", "Оптима", "Стандарт", "Элит"].map((tariff) => (
                    <label key={tariff} className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={settings.belpostTariffs.includes(tariff)}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            belpostTariffs: e.target.checked
                              ? [...settings.belpostTariffs, tariff]
                              : settings.belpostTariffs.filter((item) => item !== tariff),
                          })
                        }
                      />
                      {tariff}
                    </label>
                  ))}
                </div>
                <label className="mt-3 flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={settings.commentOnBlank} onChange={(e) => setSettings({ ...settings, commentOnBlank: e.target.checked })} />
                  Комментарий на бланке Белпочты
                </label>
                {belpostTokenCheck ? (
                  <p className={`mt-3 text-sm ${belpostTokenOk ? "text-emerald-700" : "text-red-600"}`}>{belpostTokenCheck}</p>
                ) : null}
                <button
                  className="mt-3 rounded-full border px-4 py-2 text-sm"
                  onClick={() => void verifyToken("belpost", belpostApiKeyRaw)}
                >
                  Проверить токен Белпочты
                </button>
              </section>
              <section className="rounded-2xl border bg-white p-5">
                <h2 className="font-medium">Европочта — API и параметры</h2>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <label className="text-sm">URL API Европочты<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.europostApiUrl} onChange={(e) => setSettings({ ...settings, europostApiUrl: e.target.value })} /></label>
                  <label className="text-sm">API Token Европочты<input className="mt-1 w-full rounded-xl border px-3 py-2" placeholder="локальная строка" value={europostTokenRaw} onChange={(e) => { setEuropostTokenRaw(e.target.value); previewToken("europost", e.target.value); }} /></label>
                  <label className="text-sm">УНП для Европочты<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.europostUnp} onChange={(e) => setSettings({ ...settings, europostUnp: e.target.value })} /></label>
                  <label className="text-sm">Вес по умолчанию (кг)<input type="number" className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.europostWeightKg} onChange={(e) => setSettings({ ...settings, europostWeightKg: Number(e.target.value) })} /></label>
                  <label className="text-sm">Формат ярлыка<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.europostLabelFormat} onChange={(e) => setSettings({ ...settings, europostLabelFormat: e.target.value })} /></label>
                  <label className="text-sm">ОПС отправки<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.europostOpsStart} onChange={(e) => setSettings({ ...settings, europostOpsStart: e.target.value })} /></label>
                </div>
                {europostTokenCheck ? (
                  <p className={`mt-3 text-sm ${europostTokenOk ? "text-emerald-700" : "text-red-600"}`}>{europostTokenCheck}</p>
                ) : null}
                <button
                  className="mt-3 rounded-full border px-4 py-2 text-sm"
                  onClick={() => void verifyToken("europost", europostTokenRaw)}
                >
                  Проверить Token
                </button>
              </section>
            </>
          ) : null}

          {tab === "sms" ? (
            <section className="rounded-2xl border bg-white p-5">
              <label className="flex items-center justify-between text-sm">Включить SMS уведомления<input type="checkbox" checked={settings.smsEnabled} onChange={(e) => setSettings({ ...settings, smsEnabled: e.target.checked })} /></label>
              <p className="mt-1 text-xs text-zinc-500">Если выключено, SMS не отправляются и шаблоны скрыты. В копии SMS всегда остаются локальной заглушкой.</p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <label className="text-sm">Токен SMS.BY<input className="mt-1 w-full rounded-xl border px-3 py-2" value={smsTokenRaw} onChange={(e) => setSmsTokenRaw(e.target.value)} placeholder="необязательно для копии" /></label>
                <label className="text-sm">Альфа-имя SMS (ID)<input className="mt-1 w-full rounded-xl border px-3 py-2" value={settings.smsAlpha} onChange={(e) => setSettings({ ...settings, smsAlpha: e.target.value })} /></label>
              </div>
              <h3 className="mt-4 font-medium">Шаблоны SMS</h3>
              <p className="text-xs text-zinc-500">Переменные: {"{name} {id} {product} {count} {price} {track} {track_link} {ops} {index} {address} {city} {delivery} {phone}"}</p>
              {settings.smsTemplates.map((template, index) => (
                <div key={template.id} className="mt-3 rounded-xl border p-3">
                  <div className="font-medium">{template.title}</div>
                  <div className="text-xs text-zinc-500">{template.trigger}</div>
                  <textarea
                    className="mt-2 w-full rounded-xl border p-2 text-sm"
                    value={template.text}
                    onChange={(e) => {
                      const smsTemplates = settings.smsTemplates.map((item, i) => (i === index ? { ...item, text: e.target.value } : item));
                      setSettings({ ...settings, smsTemplates });
                    }}
                  />
                  <label className="mt-2 flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={template.enabled}
                      onChange={(e) => {
                        const smsTemplates = settings.smsTemplates.map((item, i) => (i === index ? { ...item, enabled: e.target.checked } : item));
                        setSettings({ ...settings, smsTemplates });
                      }}
                    />
                    {template.id === "remind" ? "Шаблон включён" : "Авто-SMS"}
                  </label>
                </div>
              ))}
            </section>
          ) : null}

          {tab === "ui" ? (
            <section className="rounded-2xl border bg-white p-5">
              <h2 className="font-medium">Статусы заказов</h2>
              {settings.customStatuses.length === 0 ? <p className="mt-2 text-sm text-zinc-500">Пока нет своих статусов</p> : null}
              <ul className="mt-2 text-sm">{settings.customStatuses.map((status) => <li key={status}>{status}</li>)}</ul>
              <div className="mt-3 flex gap-2">
                <input className="rounded-xl border px-3 py-2" placeholder="Название нового статуса" value={newStatus} onChange={(e) => setNewStatus(e.target.value)} />
                <button
                  className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-white"
                  onClick={() => {
                    if (!newStatus.trim()) return;
                    setSettings({ ...settings, customStatuses: [...settings.customStatuses, newStatus.trim()] });
                    setNewStatus("");
                  }}
                >
                  Добавить
                </button>
              </div>
            </section>
          ) : null}

          {tab === "team" ? (
            <>
              <section className="rounded-2xl border bg-white p-5">
                <h2 className="font-medium">Права операторов</h2>
                {(
                  [
                    ["settings", "Настройки магазина"],
                    ["print", "Печать этикеток"],
                    ["batch", "Отправка в партию"],
                    ["hardDelete", "Удаление насовсем"],
                    ["trash", "В корзину"],
                    ["analytics", "Аналитика продаж"],
                    ["stock", "Склад"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="mt-2 flex items-center justify-between text-sm">
                    {label}
                    <input
                      type="checkbox"
                      checked={settings.permissions[key]}
                      onChange={(e) => setSettings({ ...settings, permissions: { ...settings.permissions, [key]: e.target.checked } })}
                    />
                  </label>
                ))}
              </section>
              <section className="rounded-2xl border bg-white p-5">
                <h2 className="font-medium">Участники магазина</h2>
                <ul className="mt-2 text-sm">
                  {settings.users.map((user) => (
                    <li key={user.email}>
                      {user.firstName} {user.lastName} · {user.email} · {user.role === "owner" ? "Владелец" : "Оператор"}
                    </li>
                  ))}
                </ul>
                <h3 className="mt-4 font-medium">Добавить оператора</h3>
                <div className="mt-2 grid gap-2 md:grid-cols-2">
                  <input className="rounded-xl border px-3 py-2" placeholder="Имя" value={operator.firstName} onChange={(e) => setOperator({ ...operator, firstName: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="Фамилия" value={operator.lastName} onChange={(e) => setOperator({ ...operator, lastName: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="Email (логин)" value={operator.email} onChange={(e) => setOperator({ ...operator, email: e.target.value })} />
                  <input className="rounded-xl border px-3 py-2" placeholder="Пароль (≥8)" type="password" value={operator.password} onChange={(e) => setOperator({ ...operator, password: e.target.value })} />
                </div>
                <button
                  className="mt-3 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white"
                  onClick={async () => {
                    const data = await fetch("/api/team", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(operator) }).then((r) => r.json());
                    setNotice(data.success ? "Оператор создан локально" : data.error);
                    await load();
                  }}
                >
                  Создать логин
                </button>
              </section>
            </>
          ) : null}

          {notice ? <p className="text-sm text-emerald-700">{notice}</p> : null}
          <button className="rounded-full bg-zinc-900 px-4 py-2 text-sm text-white" onClick={save}>
            Сохранить настройки
          </button>
        </div>
      </div>
    </div>
  );
}
