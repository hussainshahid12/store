// Tiny event-based notifier. API-compatible with the subset of
// react-hot-toast we used: toast.success / toast.error / toast.info.
let listeners = [];
let items = [];
let counter = 0;

const emit = () => listeners.forEach((l) => l(items));

export const subscribe = (fn) => {
  listeners.push(fn);
  fn(items);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
};

export const dismiss = (id) => {
  items = items.filter((i) => i.id !== id);
  emit();
};

const push = (type, message, opts = {}) => {
  const text = typeof message === "string" ? message : message?.message;
  if (!text) return;
  // Avoid stacking identical alerts
  if (items.some((i) => i.type === type && i.message === text)) return;
  const id = ++counter;
  const duration = opts.duration ?? (type === "error" ? 5000 : 3500);
  items = [...items.slice(-3), { id, type, message: text, duration }];
  emit();
  setTimeout(() => dismiss(id), duration);
  return id;
};

export const toast = Object.assign((m, o) => push("info", m, o), {
  success: (m, o) => push("success", m, o),
  error: (m, o) => push("error", m, o),
  info: (m, o) => push("info", m, o),
  dismiss,
});

// Kept so existing <Toaster /> usages compile; the real host lives in layout.
export const Toaster = () => null;
export default toast;
