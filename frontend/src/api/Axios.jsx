import axios from "axios";

const api = axios.create({
    baseURL: "https://two3-project-chatgpt-ai.onrender.com/api/",
    timeout: 5000,
    withCredentials: true,
})


api.interceptors.request.use(
    (config) => {
        // console.log("request sent:", config);
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }

)
api.interceptors.response.use(
    (config) => {
        // console.log("reponse sent:", config);
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }

)


export default api;