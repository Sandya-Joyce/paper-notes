const ACCOUNTS_KEY = "papernotes-demo-accounts";
const SESSION_KEY = "papernotes-demo-session";

const readAccounts = () => {
  try {
    const accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY));
    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
};

const createSalt = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
};

const hashPassword = async (password, salt) => {
  const value = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", value);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

const setSession = (email) => {
  const session = { email, createdAt: new Date().toISOString() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
};

export const getLocalSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    return typeof session?.email === "string" ? session : null;
  } catch {
    return null;
  }
};

export const registerLocalAccount = async (emailValue, password) => {
  const email = emailValue.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("Enter a valid email address.");
  if (password.length < 8) throw new Error("Use a password with at least 8 characters.");

  const accounts = readAccounts();
  if (accounts.some((account) => account.email === email)) {
    throw new Error("An account with this email already exists on this device.");
  }
  const salt = createSalt();
  accounts.push({ email, salt, passwordHash: await hashPassword(password, salt) });
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  return setSession(email);
};

export const loginLocalAccount = async (emailValue, password) => {
  const email = emailValue.trim().toLowerCase();
  const account = readAccounts().find((entry) => entry.email === email);
  if (!account || (await hashPassword(password, account.salt)) !== account.passwordHash) {
    throw new Error("Email or password is incorrect.");
  }
  return setSession(email);
};

export const logoutLocalAccount = () => {
  localStorage.removeItem(SESSION_KEY);
};
