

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

export const authenticate = async function (
    endpoint: "register" | "login",
    payload: Record<string, FormDataEntryValue | null>,
    remember: boolean
): Promise<void> {
    const response = await fetch(`${API_URL}/${endpoint}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    }).catch(() => {
        throw new Error("Cannot reach the server. Check your connection.");
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) throw new Error(getErrorMessage(data));

    saveSession(data as Session, remember);
};