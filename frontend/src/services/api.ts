import { supabase } from "./supabase";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


if (!API_BASE_URL) {
    throw new Error("Missing VITE_API_BASE_URL environment variable");
}

interface RequestOptions {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: unknown;
    headers?: HeadersInit;
}


class ApiClient {
    private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
        const { method = "GET", body, headers = {}, } = options;

        const { data: { session }, error: sessionError, } = await supabase.auth.getSession();

        if (sessionError) {
            throw sessionError;
        }

        if (!session) {
            throw new Error("Authentication required. Please log in.");
        }

        const isForm = body instanceof FormData;

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method,
            headers: {
                ...(isForm ? {} : { "Content-Type": "application/json" }),
                Authorization: `Bearer ${session.access_token}`,
                ...headers,
            },
            body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
        });

        // Handle API errors
        if (!response.ok) {
            const errorData = await response.json().catch(() => null);

            throw new Error(
                errorData?.detail || `API request failed: ${response.status}`
            );
        }

        // Handle empty responses
        if (response.status === 204) {
            return undefined as T;
        }

        return response.json() as Promise<T>;
    }

    get<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint);
    }

    post<T>(endpoint: string, body: unknown): Promise<T> {
        return this.request<T>(endpoint, {
            method: "POST",
            body,
        });
    }

    put<T>(endpoint: string, body: unknown): Promise<T> {
        return this.request<T>(endpoint, {
            method: "PUT",
            body,
        });
    }

    patch<T>(endpoint: string, body: unknown): Promise<T> {
        return this.request<T>(endpoint, {
            method: "PATCH",
            body,
        });
    }

    delete<T>(endpoint: string): Promise<T> {
        return this.request<T>(endpoint, {
            method: "DELETE",
        });
    }


}

export const apiClient = new ApiClient();