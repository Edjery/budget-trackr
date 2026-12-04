const API_BASE = (import.meta as any).env?.VITE_CLOUD_API_URL || "";

export interface CloudSavePayload {
    settings: any;
    transactions: any;
}

export interface CloudSaveResult {
    accessKey: string;
    createdAt: string;
    updatedAt: string;
}

async function request(path: string, options: RequestInit = {}) {
    if (!API_BASE) {
        throw new Error("Cloud service is not configured. Set VITE_CLOUD_API_URL.");
    }
    const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
    });
    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.message || `Request failed (${res.status})`);
    }
    return res.json();
}

export const cloudSaveService = {
    async createNew(payload: CloudSavePayload): Promise<CloudSaveResult> {
        return request("/api/cloud-saves", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    async overwrite(accessKey: string, payload: CloudSavePayload): Promise<CloudSaveResult> {
        return request(`/api/cloud-saves/${encodeURIComponent(accessKey)}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    async load(accessKey: string): Promise<CloudSavePayload & { createdAt: string; updatedAt: string }> {
        return request(`/api/cloud-saves/${encodeURIComponent(accessKey)}`, {
            method: "GET",
        });
    },
};
