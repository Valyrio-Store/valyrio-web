import { Api } from "./base-api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export const getAllOrdenes = async () => {
  try {
    const usuarioId = localStorage.getItem("user");
    const response = await Api.get(`/orders/all/${usuarioId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};


export const getResumeOrdenes = async () => {
  try {
    const response = await Api.get('/orders/all/')
    console.log(response.data);
    
    return response.data
  } catch (error) {
    throw error
  }
}
// La API real todavía no guarda etapas de encargo (falta un campo "etapa" en ORDENES y su endpoint).
export const getEncargos = async () => {
  throw new Error("Encargos: la API real todavía no guarda la etapa de producción");
};
export const updateEncargo = async () => {
  throw new Error("Encargos: la API real todavía no guarda la etapa de producción");
};

// En la API real la orden se crea en el flujo de PayPal (routes/payments/checkout.route).
export const createOrden = async () => {
  throw new Error("createOrden: usar el flujo de checkout de PayPal con la API real");
};
