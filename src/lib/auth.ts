

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/auth";

type Session = {
    user: { id: number; email: string; full_name: string };
    access: string;
    refresh: string;
};

const getErrorMessage = function (data: unknown): string {
    if (data && typeof data === "object") {
        const first = Object.values(data)[0];
        if (Array.isArray(first)) return String(first[0]);
        if (typeof first === "string") return first;
    }
    return "Something went wrong. Please try again.";
};

const saveSession = function (session: Session, remember: boolean): void {
    localStorage.removeItem("session");
    sessionStorage.removeItem("session");
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem("session", JSON.stringify(session));
};

const post = async function (
    endpoint: string,
    payload: object,
    headers: Record<string, string> = {}
): Promise<unknown> {
    const response = await fetch(`${API_URL}/${endpoint}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(payload),
    }).catch(() => {
        throw new Error("Cannot reach the server. Check your connection.");
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) throw new Error(getErrorMessage(data));

    return data;
};

export const authenticate = async function (
    endpoint: "register" | "login",
    payload: Record<string, FormDataEntryValue | null>,
    remember: boolean
): Promise<void> {
    const data = await post(endpoint, payload);
    saveSession(data as Session, remember);
};

export const authenticateWithGoogle = async function (code: string, remember: boolean): Promise<void> {
    const data = await post("google", { code }, { "X-Requested-With": "XmlHttpRequest" });
    saveSession(data as Session, remember);
};

export const getSession = function (): Session | null {
    const raw = localStorage.getItem("session") ?? sessionStorage.getItem("session");
    if (!raw) return null;
    try {
        return JSON.parse(raw) as Session;
    } catch {
        return null;
    }
};

export const signOut = async function (): Promise<void> {
    const session = getSession();
    localStorage.removeItem("session");
    sessionStorage.removeItem("session");
    if (session) await post("logout", { refresh: session.refresh }).catch(() => null);
};