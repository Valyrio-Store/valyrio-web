/**
 * Base de datos en memoria para el modo mock.
 *
 * Las formas de los objetos replican lo que devuelve valyrio-api
 * (ver valyrio-api/src/controllers/*), para que el día que se reconecte
 * la API real los componentes no tengan que cambiar.
 *
 * Campos extra que la API todavía no tiene (y conviene agregar al backend):
 *   - producto.categoria, producto.slug, producto.destacado, producto.etiqueta
 */
// Fotos reales de los productos (Instagram @valyrio_plus), recortadas 4:5 y optimizadas en WebP.
const PHOTOS = import.meta.glob("../../assets/store/products/*.webp", { eager: true, import: "default" });
import { deliveryWindow, unitPrice } from "../../store/lib/custom-order";

const photo = (...keys) => keys.map((key) => PHOTOS[`../../assets/store/products/${key}.webp`]).filter(Boolean);

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

// PRNG determinístico para que los datos sean estables entre recargas
const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const rand = mulberry32(20261205);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const int = (min, max) => Math.floor(rand() * (max - min + 1)) + min;
const daysAgo = (n, hour = 12) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, int(0, 59), 0, 0);
  return d;
};
const round2 = (n) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ */
/* Catálogo                                                            */
/* ------------------------------------------------------------------ */

export const CATEGORIES = [
  { id: "lentes", name: "Lentes", description: "Blue block para pantallas, fotocromáticos y de sol." },
  { id: "joyeria", name: "Joyería", description: "Anillos de plata 925, pulseras y collares de acero." },
  { id: "relojes", name: "Relojes", description: "Acero inoxidable, resistentes al agua, con su caja." },
  { id: "perfumes", name: "Perfumes", description: "Fragancias de diseñador, originales y selladas." },
  { id: "billeteras", name: "Billeteras", description: "Billeteras para caballero de cuero sintético." },
  { id: "camisetas", name: "Camisetas", description: "Camisetas de fútbol por encargo (Valyrio Store)." },
];

const LENTES = ["Blue block", "Fotocromático"];
const UNICA = ["Única"];
const TALLAS_CAMISETA = ["S", "M", "L", "XL", "XXL"];
// Por encargo no hay stock físico: el número solo limita la cantidad por pedido.
const encargo = () => sizes(TALLAS_CAMISETA, [10, 10, 10, 10, 10]);
const AMBAS = ["aficion", "jugador"];

let tallaSeq = 1;
const sizes = (names, stocks) =>
  names.map((name, i) => ({ id: tallaSeq++, name, stock: stocks[i] ?? 0 }));

// Productos y precios (en córdobas) tomados de las publicaciones de @valyrio_plus.
// Donde la publicación no indica precio, el valor es de ejemplo. El stock es de ejemplo.
const RAW_PRODUCTS = [
  /* ---------- Lentes ---------- */
  {
    name: "Lentes Blue Block Octagon",
    categoria: "lentes",
    description:
      "Armazón octagonal negro mate, ligero y resistente, con filtro de luz azul para trabajar frente a la pantalla sin cansar la vista. Incluye estuche y lanilla.",
    price: 500, cost: 180, images: photo("lentes-octagon-black", "lentes-octagon-black-2", "lentes-octagon-black-3"),
    tallas: sizes(["Blue block"], [12]), destacado: true, etiqueta: "Más vendido", published: 2,
  },
  {
    name: "Lentes Square Black",
    categoria: "lentes",
    description: "Montura cuadrada de marco negro con bisagras metálicas. Un clásico que combina con todo.",
    price: 480, cost: 170, images: photo("lentes-square-black"),
    tallas: sizes(LENTES, [8, 4]), destacado: true, published: 39,
  },
  {
    name: "Lentes Blue Block Doble Puente",
    categoria: "lentes",
    description:
      "Armazón metálico negro con doble puente y aros geométricos. Micas blue block, ideales para la oficina y largas jornadas frente a la computadora.",
    price: 520, cost: 190, images: photo("lentes-doble-puente", "lentes-doble-puente-2", "lentes-doble-puente-3"),
    tallas: sizes(["Blue block"], [6]), etiqueta: "Nuevo", published: 3,
  },
  {
    name: "Lentes Clubmaster Fotocromáticos",
    categoria: "lentes",
    description:
      "Marco negro estilo clubmaster con micas fotocromáticas: claras en interiores y oscuras bajo el sol, según la radiación UV.",
    price: 480, cost: 170, images: photo("lentes-clubmaster-foto"),
    tallas: sizes(["Fotocromático"], [9]), destacado: true, etiqueta: "Fotocromático", published: 40,
  },

  /* ---------- Joyería ---------- */
  {
    name: "Anillo Infinito Plata 925",
    categoria: "joyeria",
    description:
      "Anillo de plata esterlina 925 con nudo infinito. Talla ajustable y antialérgico: el regalo perfecto con dedicatoria.",
    price: 680, cost: 260, images: photo("anillo-infinito-925", "anillo-infinito-925-2", "anillo-infinito-925-3"),
    tallas: sizes(["Ajustable"], [9]), destacado: true, etiqueta: "Plata 925", published: 2,
  },
  {
    name: "Anillo Cruzado con Circonias",
    categoria: "joyeria",
    description: "Anillo para dama de banda cruzada con línea de circonias. Aleación de cobre con baño plateado, unitalla.",
    price: 380, cost: 120, images: photo("anillo-circonias", "anillo-circonias-2"),
    tallas: sizes(["Unitalla"], [6]), destacado: true, published: 40,
  },
  {
    name: "Collar Anillo Colgante",
    categoria: "joyeria",
    description: "Collar para caballero de acero inoxidable: cadena tipo box con dije de anillo grabado.",
    price: 350, cost: 110, images: photo("collar-anillo-colgante"),
    tallas: sizes(UNICA, [7]), etiqueta: "Para él", published: 39,
  },
  {
    name: "Pulsera de Eslabones",
    categoria: "joyeria",
    description: "Pulsera de eslabones de acero inoxidable color plateado, con cierre de seguridad. Elegante con camisa o casual.",
    price: 350, cost: 110, images: photo("pulsera-cadena"),
    tallas: sizes(UNICA, [10]), published: 40,
  },

  /* ---------- Relojes ---------- */
  {
    name: "Reloj Pablo Raez Dial Negro",
    categoria: "relojes",
    description:
      "Reloj para caballero en acero plateado con dial negro y calendario. Resistente al agua hasta 50 m. Incluye caja de presentación, batería extra y ajustador de correa.",
    price: 950, cost: 420, images: photo("reloj-pablo-raez", "reloj-pablo-raez-2"),
    tallas: sizes(UNICA, [4]), destacado: true, etiqueta: "Más vendido", published: 40,
  },
  {
    name: "Reloj Silver Dial",
    categoria: "relojes",
    description:
      "Reloj para caballero plateado con esfera de acabado rayos de sol y calendario. Incluye caja de presentación, batería extra y ajustador de correa.",
    price: 900, cost: 400, images: photo("reloj-silver-dial"),
    tallas: sizes(UNICA, [3]), destacado: true, published: 40,
  },

  /* ---------- Perfumes ---------- */
  {
    name: "Versace Dylan Blue Pour Homme",
    categoria: "perfumes",
    description: "Eau de toilette 100 ml. Fresca y aromática, con notas de bergamota, pomelo y almizcle.",
    price: 3200, cost: 2300, images: photo("perfume-dylan-blue"),
    tallas: sizes(["100 ml"], [5]), destacado: true, etiqueta: "Nuevo", published: 1,
  },
  {
    name: "Paco Rabanne 1 Million Parfum",
    categoria: "perfumes",
    description: "Parfum 100 ml. Cuero, canela y notas ambaradas en su icónico frasco dorado.",
    price: 3600, cost: 2600, images: photo("perfume-1-million"),
    tallas: sizes(["100 ml"], [3]), etiqueta: "Nuevo", published: 1,
  },
  {
    name: "Bleu de Chanel Parfum",
    categoria: "perfumes",
    description: "Parfum 100 ml. Amaderado y elegante, con cedro, sándalo y un toque cítrico.",
    price: 4500, cost: 3400, images: photo("perfume-bleu-chanel"),
    tallas: sizes(["100 ml"], [2]), destacado: true, published: 1,
  },
  {
    name: "Paco Rabanne Pure XS Night",
    categoria: "perfumes",
    description: "Eau de parfum 100 ml. Intensa y seductora, con jengibre, vainilla y cacao.",
    price: 3400, cost: 2450, images: photo("perfume-pure-xs"),
    // Agotado a propósito: así el admin muestra el estado "Agotado" con datos mock.
    tallas: sizes(["100 ml"], [0]), published: 1,
  },
  {
    name: "Paco Rabanne Invictus",
    categoria: "perfumes",
    description: "Eau de toilette 100 ml. Fresca y deportiva, con pomelo, notas marinas y laurel.",
    price: 3300, cost: 2350, images: photo("perfume-invictus"),
    tallas: sizes(["100 ml"], [4]), published: 1,
  },
  {
    name: "Armaf Club de Nuit Intense Man",
    categoria: "perfumes",
    description: "Eau de toilette 105 ml. Frutal y ahumada, con piña, abedul y almizcle. Gran duración.",
    price: 1900, cost: 1250, images: photo("perfume-club-de-nuit"),
    tallas: sizes(["105 ml"], [6]), etiqueta: "Top ventas", published: 1,
  },

  /* ---------- Billeteras ---------- */
  {
    name: "Billetera Caballero Azul",
    categoria: "billeteras",
    description: "Billetera para caballero estilo azul con textura cepillada, compartimentos para tarjetas y billetes.",
    price: 550, cost: 200, images: photo("billetera-azul", "billetera-azul-2"),
    tallas: sizes(UNICA, [6]), etiqueta: "Nuevo", published: 0,
  },
  {
    name: "Billetera Caballero Negra",
    categoria: "billeteras",
    description: "Billetera para caballero color negro con textura cepillada, compartimentos para tarjetas y billetes.",
    price: 550, cost: 200, images: photo("billetera-negra", "billetera-negra-2"),
    tallas: sizes(UNICA, [8]), destacado: true, etiqueta: "Nuevo", published: 0,
  },
  {
    name: "Billetera Negra con Broche",
    categoria: "billeteras",
    description: "Billetera color negro con broche y monedero. ¡Alcanzan hasta 13 tarjetas!",
    price: 550, cost: 210, images: photo("billetera-broche", "billetera-broche-2", "billetera-broche-3"),
    tallas: sizes(UNICA, [5]), etiqueta: "13 tarjetas", published: 0,
  },

  /* ---------- Camisetas por encargo (@valyrio_store) ---------- */
  // Fotos reales de la cuenta; precios de ejemplo porque las publicaciones no los indican.
  {
    name: "Camiseta FC Barcelona Local 25/26",
    categoria: "camisetas",
    description: "Equipación local de la temporada 25/26 con parches de Champions. Disponible en versión afición o jugador.",
    price: 1200, cost: 650, images: photo("camiseta-barcelona-2526", "camiseta-barcelona-2526-2", "camiseta-barcelona-2526-3"),
    tallas: encargo(), versiones: AMBAS, destacado: true, etiqueta: "Temporada 25/26", published: 20,
  },
  {
    name: "Camiseta Real Madrid Local",
    categoria: "camisetas",
    description: "Equipación local blanca del Real Madrid con escudo y parches de Champions.",
    price: 1200, cost: 650, images: photo("camiseta-real-madrid-local", "camiseta-real-madrid-local-2"),
    tallas: encargo(), versiones: AMBAS, destacado: true, etiqueta: "Versión jugador", published: 0,
  },
  {
    name: "Camiseta Alemania Local Mundial 2026",
    categoria: "camisetas",
    description: "Primera equipación de Alemania para el Mundial 2026, con el diseño de franjas en el pecho.",
    price: 1200, cost: 650, images: photo("camiseta-alemania"),
    tallas: encargo(), versiones: AMBAS, etiqueta: "Mundial 2026", published: 30,
  },
  {
    name: "Camiseta FC Barcelona Entrenamiento",
    categoria: "camisetas",
    description: "Camiseta de entrenamiento morada del FC Barcelona. Ligera y cómoda para el día a día.",
    price: 950, cost: 500, images: photo("camiseta-barcelona-entreno", "camiseta-barcelona-entreno-2"),
    tallas: encargo(), versiones: ["aficion"], published: 33,
  },
  {
    name: "Retro AC Milan 2006/07",
    categoria: "camisetas",
    description: "La rossonera de la temporada de la séptima Champions. Reedición retro con parches de la época.",
    price: 1400, cost: 750, images: photo("camiseta-milan-0607", "camiseta-milan-0607-2"),
    tallas: encargo(), versiones: ["aficion"], destacado: true, etiqueta: "Retro", published: 0,
  },
  {
    name: "Retro FC Barcelona 2019/20",
    categoria: "camisetas",
    description: "Segunda equipación celeste de la temporada 19/20, con parches de Champions.",
    price: 1400, cost: 750, images: photo("camiseta-barcelona-1920", "camiseta-barcelona-1920-2", "camiseta-barcelona-1920-3"),
    tallas: encargo(), versiones: ["aficion"], etiqueta: "Retro", published: 0,
  },
  {
    name: "Retro Real Madrid 2022/23",
    categoria: "camisetas",
    description: "Equipación local de la temporada 22/23. Puedes pedirla con nombre y número.",
    price: 1400, cost: 750, images: photo("camiseta-real-madrid-2223", "camiseta-real-madrid-2223-2"),
    tallas: encargo(), versiones: ["aficion"], etiqueta: "Retro", published: 22,
  },
  {
    name: "Retro Argentina Mundial 2006",
    categoria: "camisetas",
    description: "Camiseta suplente azul de Argentina del Mundial 2006.",
    price: 1400, cost: 750, images: photo("camiseta-argentina-2006", "camiseta-argentina-2006-2"),
    tallas: encargo(), versiones: ["aficion"], destacado: true, etiqueta: "Retro", published: 6,
  },
  {
    name: "Retro Argentina Visita 2014",
    categoria: "camisetas",
    description: "Segunda equipación de Argentina del Mundial 2014, azul con franjas.",
    price: 1400, cost: 750, images: photo("camiseta-argentina-2014", "camiseta-argentina-2014-2"),
    tallas: encargo(), versiones: ["aficion"], etiqueta: "Retro", published: 22,
  },
];

const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const db = {
  products: RAW_PRODUCTS.map((p, i) => {
    const stock = p.tallas.reduce((s, t) => s + t.stock, 0);
    return {
      id: i + 1,
      slug: slugify(p.name),
      name: p.name,
      categoria: p.categoria,
      description: p.description,
      price: p.price,
      precioFabricacion: p.cost,
      estado: stock > 0 ? "Disponible" : "Agotado",
      path: p.images[0],
      hoverPath: p.images[1] || "",
      images: p.images,
      fecha_de_publicacion: daysAgo(p.published).toISOString(),
      tallas: p.tallas,
      destacado: Boolean(p.destacado),
      etiqueta: p.etiqueta || null,
      porEncargo: p.categoria === "camisetas",
      versiones: p.versiones ?? null,
    };
  }),
  users: [],
  orders: [],
  invoices: [],
  carts: {},
};

/* ------------------------------------------------------------------ */
/* Usuarios                                                            */
/* ------------------------------------------------------------------ */

const NOMBRES = [
  ["María José", "Rivas"],
  ["Carlos", "Méndez"],
  ["Ana Lucía", "Castillo"],
  ["Jorge", "Pérez Lacayo"],
  ["Valeria", "Solórzano"],
  ["Diego", "Arana"],
  ["Fernanda", "Chamorro"],
  ["Luis", "Gutiérrez"],
  ["Camila", "Obando"],
  ["Andrés", "Mairena"],
  ["Sofía", "Téllez"],
  ["Ricardo", "Zamora"],
];
const BARRIOS = [
  "Los Robles, Managua",
  "Altamira, Managua",
  "Bolonia, Managua",
  "Centro, León",
  "Calle La Calzada, Granada",
  "Barrio San Felipe, Masaya",
  "Las Colinas, Managua",
  "Reparto San Juan, Managua",
];

export const ADMIN_ID = 1;
export const CURRENT_CUSTOMER_ID = 2;

db.users.push({
  usuario_pk: ADMIN_ID,
  correo: "admin@valyrioplus.com",
  telefono: "+505 8145 0473",
  rol: "Admin",
  estado: "Activo",
  ultimoAcceso: daysAgo(0, 8).toISOString(),
  persona: {
    persona_pk: ADMIN_ID,
    nombres: "Yasser",
    apellidos: "Admin",
    direccion: "Altamira, Managua",
    imagenPerfil: null,
  },
});

NOMBRES.forEach(([nombres, apellidos], i) => {
  const id = i + 2;
  db.users.push({
    usuario_pk: id,
    correo: `${slugify(nombres).split("-")[0]}.${slugify(apellidos).split("-")[0]}@correo.com`,
    telefono: `+505 ${int(5000, 8999)} ${int(1000, 9999)}`,
    rol: "User",
    estado: i === 7 || i === 10 ? "Inactivo" : "Activo",
    ultimoAcceso: daysAgo(int(0, 30), int(8, 22)).toISOString(),
    persona: {
      persona_pk: id,
      nombres,
      apellidos,
      direccion: pick(BARRIOS),
      imagenPerfil: null,
    },
  });
});

/* ------------------------------------------------------------------ */
/* Órdenes + facturas (últimos 60 días)                                */
/* ------------------------------------------------------------------ */

let ordenItemSeq = 1;
let facturaItemSeq = 1;
const customers = db.users.filter((u) => u.rol === "User");

// Los primeros pedidos son del cliente de ejemplo, con fechas recientes para ver cada etapa del envío.
// Los encargos (camisetas) llevan su propia etapa: en producción, listo para entregar o entregado.
const MY_ORDERS = [
  { day: 0, estado: "Pendiente" },
  { day: 2, estado: "COMPLETED" },
  { day: 4, estado: "COMPLETED", etapa: "produccion" },
  { day: 5, estado: "COMPLETED" },
  { day: 12, estado: "COMPLETED" },
  { day: 17, estado: "COMPLETED", etapa: "listo" },
  { day: 33, estado: "COMPLETED" },
  { day: 44, estado: "COMPLETED", etapa: "entregado" },
  { day: 51, estado: "FAILED" },
];
const TIENDA = () => db.products.filter((p) => !p.porEncargo);
const CAMISETAS = () => db.products.filter((p) => p.porEncargo);
const DORSALES = [["MESSI", 10], ["", ""], ["YASSER", 7], ["", ""], ["BENZEMA", 9]];

for (let n = 0; n < 70; n++) {
  const mine = MY_ORDERS[n];
  const day = mine ? mine.day : int(0, 59);
  const user = mine ? db.users[CURRENT_CUSTOMER_ID - 1] : pick(customers);
  const createdAt = daysAgo(day, int(8, 21));
  if (createdAt > new Date()) createdAt.setTime(Date.now() - 45 * 60 * 1000);
  const estado = mine ? mine.estado : rand() < 0.88 ? "COMPLETED" : rand() < 0.5 ? "Pendiente" : "FAILED";
  // Alrededor de 1 de cada 4 pedidos de otros clientes es un encargo de camisetas.
  const etapa = mine ? mine.etapa : estado === "COMPLETED" && rand() < 0.25 ? (day > 20 ? "entregado" : day > 12 ? "listo" : day > 4 ? "produccion" : "confirmado") : undefined;
  const esEncargo = Boolean(etapa);
  const lines = esEncargo ? int(1, 2) : int(1, 3);
  const usados = new Set();
  const ordenItem = [];
  for (let l = 0; l < lines; l++) {
    const producto = pick(esEncargo ? CAMISETAS() : TIENDA());
    if (usados.has(producto.id)) continue;
    usados.add(producto.id);
    const talla = pick(producto.tallas);
    const cantidad = esEncargo ? 1 : int(1, 2);
    let personalizacion;
    if (esEncargo) {
      const [nombre, numero] = pick(DORSALES);
      personalizacion = { version: pick(producto.versiones), nombre, numero };
    }
    const precio = esEncargo ? unitPrice(producto.price, personalizacion) : producto.price;
    ordenItem.push({
      orden_item_pk: ordenItemSeq++,
      producto_fk: producto.id,
      talla_fk: talla.id,
      cantidad,
      precio_unitario_usd: precio,
      subtotal_usd: round2(precio * cantidad),
      personalizacion,
      producto: {
        producto_pk: producto.id,
        nombre: producto.name,
        descripcion: producto.description,
        estado: producto.estado,
        precioVenta: producto.price,
        path: producto.path,
        hoverPath: producto.hoverPath,
      },
      talla: { talla_pk: talla.id, nombre: talla.name, cantidad: talla.stock },
    });
  }
  const total = round2(ordenItem.reduce((s, i) => s + i.subtotal_usd, 0));
  const orden_pk = n + 1;
  const orden = {
    orden_pk,
    orderId: `${int(1, 9)}${Math.floor(rand() * 1e15).toString(36).toUpperCase()}`.slice(0, 17),
    usuario_fk: user.usuario_pk,
    estado,
    payerEmail: user.correo,
    payerName: `${user.persona.nombres} ${user.persona.apellidos}`,
    total,
    moneda: "NIO",
    createdAt: createdAt.toISOString(),
    ordenItem,
    usuario: {
      persona: { nombres: user.persona.nombres, apellidos: user.persona.apellidos },
    },
    factura: null,
    tipo: esEncargo ? "encargo" : "tienda",
  };
  if (esEncargo) {
    // Pagó la mitad al pedir; el saldo se cobra al entregar.
    const [desde, hasta] = deliveryWindow(createdAt);
    Object.assign(orden, {
      etapa,
      pago: "anticipo",
      anticipo: round2(total / 2),
      saldo: etapa === "entregado" ? 0 : round2(total / 2),
      entregaDesde: desde.toISOString(),
      entregaHasta: hasta.toISOString(),
    });
  }

  if (estado === "COMPLETED") {
    const factura_pk = db.invoices.length + 1;
    const factura = {
      factura_pk,
      orden_id: orden_pk,
      fecha: createdAt.toISOString(),
      nombreCliente: orden.payerName,
      direccion: user.persona.direccion,
      metodoPago: rand() < 0.7 ? "PayPal" : "Tarjeta",
      total,
      folio: `F-${String(1000 + factura_pk)}`,
      telefono: user.telefono,
      orden_fk: {
        orden_pk,
        orderId: orden.orderId,
        estado,
        payerEmail: orden.payerEmail,
        payerName: orden.payerName,
        total,
        moneda: "NIO",
        createdAt: orden.createdAt,
      },
      facItems: ordenItem.map((item) => ({
        factura_item_pk: facturaItemSeq++,
        factura_id: factura_pk,
        orden_item_id: item.orden_item_pk,
        orden_item_fk: {
          orden_item_pk: item.orden_item_pk,
          cantidad: item.cantidad,
          precio_unitario_usd: item.precio_unitario_usd,
          subtotal_usd: item.subtotal_usd,
          producto: item.producto,
          talla: item.talla,
        },
      })),
    };
    db.invoices.push(factura);
    orden.factura = { factura_pk };
  }
  db.orders.push(orden);
}

db.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

/* ------------------------------------------------------------------ */
/* Helpers compartidos por los mocks                                   */
/* ------------------------------------------------------------------ */

export const delay = (ms = 250) =>
  new Promise((resolve) => setTimeout(resolve, ms + Math.random() * 150));

export const clone = (v) => structuredClone(v);

export const currentUserId = () =>
  Number(localStorage.getItem("user")) || CURRENT_CUSTOMER_ID;
