import axios from "axios";

const baseURL = 'http://localhost:4000'

const userData = JSON.parse(localStorage.getItem("user")) || {};
const tokenType = userData?.tokenType || "Bearer";
const token = userData?.token || "";

export const instance = axios.create({
    baseURL: baseURL,
    headers: {
         Authorization: token ? `${tokenType} ${token}` : "",
    },
})
