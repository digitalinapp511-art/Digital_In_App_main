import axios from "axios";

const API = (import.meta.env.VITE_API_URL || "https://areenamarketing.com/api").replace(/\/+$/, "");

export default API;