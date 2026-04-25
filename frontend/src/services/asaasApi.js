import axios from "axios";

export const asaasApi = axios.create({
    baseURL: "http://localhost:3001/api/asaas",
});