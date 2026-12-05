import api from "./api/axios";

export const testBackend = async () => {
    try {
        const { data } = await api.get("/health");
        return data;
    } catch (error) {
        console.error("Backend connection failed:", error);
    }
};
