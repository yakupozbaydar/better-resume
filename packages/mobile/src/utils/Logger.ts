const isDev = __DEV__;

const getTimestamp = () => new Date().toLocaleTimeString();

const info = (message: string, ...args: any[]) => {
  if (!isDev) return;
  const timestamp = getTimestamp();
  const prefix = `[${timestamp}] [INFO]`;
  // eslint-disable-next-line no-console
  console.info(`${prefix} ℹ️ ${message}`, ...args);
};

const warn = (message: string, ...args: any[]) => {
  if (!isDev) return;
  const timestamp = getTimestamp();
  const prefix = `[${timestamp}] [WARN]`;
  // eslint-disable-next-line no-console
  console.warn(`${prefix} ⚠️ ${message}`, ...args);
};

const error = (message: string, ...args: any[]) => {
  const timestamp = getTimestamp();
  const prefix = `[${timestamp}] [ERROR]`;
  // eslint-disable-next-line no-console
  console.error(`${prefix} ❌ ${message}`, ...args);
};

const Logger = {
  info,
  warn,
  error,
};

export default Logger;
