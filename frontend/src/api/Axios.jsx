import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL
    || (import.meta.env.DEV ? "https://two3-project-chatgpt-ai.onrender.com/api/" : `${window.location.origin}/api`);

const api = axios.create({
    baseURL: apiBaseUrl.endsWith("/") ? apiBaseUrl : `${apiBaseUrl}/`,
    timeout: 15000,
    withCredentials: true,
});


api.interceptors.request.use(
    (config) => {
        // console.log("request sent:", config);
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }

);
api.interceptors.response.use(
    (config) => {
        // console.log("reponse sent:", config);
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }

);


export default api;