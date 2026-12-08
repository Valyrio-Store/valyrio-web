import { Api } from "./base-api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const getUserOrders = async () => {
  try {
    const usuarioId = localStorage.getItem("user");
    const response = await Api.get(`/orders/all/${usuarioId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};


export const getAllOrders = async () => {
  try {
    const response = await Api.get('/orders/all/')
    console.log(response.data);
    
    return response.data
  } catch (error) {
    throw error
  }
}
// La API real todavía no guarda etapas de encargo (falta un campo "etapa" en ORDENES y su endpoint).
export const getCustomOrders = async () => {
  throw new Error("Encargos: la API real todavía no guarda la etapa de producción");
};
export const updateCustomOrder = async () => {
  throw new Error("Encargos: la API real todavía no guarda la etapa de producción");
};

// En la API real la orden se crea en el flujo de PayPal (routes/payments/checkout.route).
export const createOrder = async () => {
  throw new Error("createOrder: usar el flujo de checkout de PayPal con la API real");
};
