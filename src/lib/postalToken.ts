export type PostalService = "belpost" | "europost";

export type TokenCheck = {
  ok: boolean;
  message: string;
};

const SERVICE_LABEL: Record<PostalService, string> = {
  belpost: "Белпочты",
  europost: "Европочты",
};

export function checkPostalToken(service: PostalService, raw: string): TokenCheck {
  const token = raw.trim();
  const label = SERVICE_LABEL[service];

  if (!token) {
    return { ok: false, message: `Введите токен ${label}.` };
  }
  if (/\s/.test(raw)) {
    return { ok: false, message: `В токене ${label} не должно быть пробелов.` };
  }
  if (token.length < 8) {
    return { ok: false, message: `Токен ${label} слишком короткий: нужно не меньше 8 символов.` };
  }
  if (!/^[A-Za-z0-9._-]+$/.test(token)) {
    return { ok: false, message: `Токен ${label} может содержать только латиницу, цифры, точку, дефис и подчёркивание.` };
  }

  return {
    ok: true,
    message: `Токен ${label} принят локальной проверкой, последние символы: ${token.slice(-4)}. Реальный API почты не вызывался.`,
  };
}
