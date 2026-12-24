export type DeliveryService = "belpost" | "europost";

export type OrderStatus =
  | "new"
  | "confirmed"
  | "in_batch"
  | "no_answer"
  | "shipped"
  | "arrived_ops"
  | "delivered"
  | "return_in_transit"
  | "return_ops"
  | "return_received"
  | "cancelled"
  | "trash"
  | string;

export type OrderItem = {
  name: string;
  qty: number;
  price: number;
};

export type Order = {
  id: number;
  createdAt: string;
  city: string;
  customerName: string;
  phone: string;
  source: string;
  items: OrderItem[];
  total: number;
  service: DeliveryService;
  tariff: string;
  landingAddress: string;
  directoryAddress: string;
  region: string;
  district: string;
  street: string;
  house: string;
  building: string;
  apartment: string;
  index: string;
  addressOk: boolean;
  posteRestante: boolean;
  opsQuery: string;
  opsId: string;
  codPayer: "recipient" | "sender";
  inspectContents: boolean;
  shippingPaidByRecipient: boolean;
  deliveryStatus: string;
  comment: string;
  landingNote: string;
  status: OrderStatus;
  statusLocked: boolean;
  track: string;
  batchId: string;
  printed: boolean;
  site: string;
  ip: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  fbclid: string;
  ttclid: string;
  landingUrl: string;
  deliveredAt?: string;
};

export type Shop = {
  id: number;
  name: string;
  ownerName: string;
  status: "beta" | "active" | "unpaid" | "suspended";
  plan: string;
  paidUntil: string;
};

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  role: "owner" | "operator";
};

export type OperatorPermissions = {
  settings: boolean;
  print: boolean;
  batch: boolean;
  hardDelete: boolean;
  trash: boolean;
  analytics: boolean;
  stock: boolean;
};

export type SmsTemplate = {
  id: string;
  title: string;
  trigger: string;
  text: string;
  auto: boolean;
  enabled: boolean;
};

export type Settings = {
  landingKeyMasked: string;
  landingKeyUsed: boolean;
  senderName: string;
  senderUnp: string;
  senderPhone: string;
  senderAddress: string;
  senderIndex: string;
  belpostEnabled: boolean;
  europostEnabled: boolean;
  qrBox: boolean;
  belpostApiKey: string;
  belpostContract: string;
  belpostEls: string;
  belpostStorageDays: number;
  belpostEmail: string;
  belpostWeightG: number;
  belpostPackaging: string;
  belpostTariffs: string[];
  commentOnBlank: boolean;
  europostApiUrl: string;
  europostToken: string;
  europostUnp: string;
  europostWeightKg: number;
  europostLabelFormat: string;
  europostDeclaredValue: boolean;
  europostOpsStart: string;
  smsEnabled: boolean;
  smsToken: string;
  smsAlpha: string;
  smsTemplates: SmsTemplate[];
  customStatuses: string[];
  permissions: OperatorPermissions;
  soundEnabled: boolean;
};

export type StockItem = {
  id: string;
  name: string;
  sku: string;
  qty: number;
};

export type WaybillItem = {
  name: string;
  unit: string;
  qty: number;
  price: number;
  note: string;
};

export type Waybill = {
  id: string;
  createdAt: string;
  seriesNumber: string;
  date: string;
  shipper: string;
  shipperAddress: string;
  shipperUnp: string;
  consignee: string;
  consigneeAddress: string;
  consigneeUnp: string;
  basis: string;
  vat: string;
  items: WaybillItem[];
  total: number;
};

export type Payment = {
  id: string;
  kind: "invoice" | "act";
  number: string;
  date: string;
  period: string;
  amount: number;
  status: string;
};

export type SmsLog = {
  id: string;
  at: string;
  orderId: number;
  phone: string;
  text: string;
  stub: true;
};

export type Store = {
  shop: Shop;
  users: User[];
  sessions: Record<string, { userId: string; expires: number }>;
  orders: Order[];
  settings: Settings;
  stock: StockItem[];
  waybills: Waybill[];
  payments: Payment[];
  smsLog: SmsLog[];
  nextOrderId: number;
  landingKey: string;
};
