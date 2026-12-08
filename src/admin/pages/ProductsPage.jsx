import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { toast } from "react-toastify";
import { deleteProduct, getAllProuducs } from "../../Api/user/productsApi";
import { CATEGORY_LABELS } from "../../store/lib/format";
import ModalAgregarProducto from "../../Components/shared/ModalAgregarProducto";
import ModalEditarProduct from "../../Components/admin/ModalEditarProduct";
import { ConfirmDialog, PageHeader, Stat, Stats, Status } from "../components/ui";
import DataTable, { FilterSelect } from "../components/DataTable";
import { LOW_STOCK, money, stockRows, stockState, totalStock } from "../lib";
import { CountMoney, CountUp } from "../components/CountUp";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  bgcolor: "background.paper",
  border: "1px solid var(--a-border)",
  boxShadow: "0 20px 50px -12px rgb(0 0 0 / 0.25)",
  p: 4,
  width: { xs: "92%", sm: 600, md: 760, lg: 860 },
  borderRadius: "8px",
  maxHeight: "88vh",
  overflowY: "auto",
};

const ESTADOS = [
  ["todos", "Todos"],
  ["disponible", "Disponible"],
  ["bajo", "Stock bajo"],
  ["agotado", "Agotado"],
  ["encargo", "Por encargo"],
];

function margin(p) {
  const price = Number(p.price) || 0;
  const cost = Number(p.precioFabricacion) || 0;
  return { value: price - cost, pct: price && cost ? ((price - cost) / price) * 100 : null };
}

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [categoria, setCategoria] = useState("todas");
  const [estado, setEstado] = useState("todos");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    getAllProuducs()
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);
  useEffect(load, [load]);

  const categorias = useMemo(() => [...new Set((products ?? []).map((p) => p.categoria).filter(Boolean))], [products]);
  const rows = useMemo(
    () =>
      (products ?? []).filter(
        (p) => (categoria === "todas" || p.categoria === categoria) && (estado === "todos" || stockState(p).id === estado)
      ),
    [products, categoria, estado]
  );

  const kpi = useMemo(() => {
    const list = products ?? [];
    const fisicos = list.filter((p) => !p.porEncargo);
    return {
      total: list.length,
      bajo: list.filter((p) => stockState(p).id === "bajo").length,
      agotado: list.filter((p) => stockState(p).id === "agotado").length,
      unidades: fisicos.reduce((s, p) => s + (totalStock(p) ?? 0), 0),
      venta: fisicos.reduce((s, p) => s + (totalStock(p) ?? 0) * (Number(p.price) || 0), 0),
      costo: fisicos.reduce((s, p) => s + (totalStock(p) ?? 0) * (Number(p.precioFabricacion) || 0), 0),
    };
  }, [products]);

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteProduct(deleting.id);
      toast.success(`"${deleting.name}" eliminado`);
      setDeleting(null);
      load();
    } catch {
      toast.error("No se pudo eliminar el producto");
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      id: "nombre",
      header: "Producto",
      primary: true,
      sort: (p) => p.name,
      cell: (p) => (
        <div className="adm-row">
          <img className="adm-thumb" src={p.path} alt="" loading="lazy" />
          <div style={{ minInlineSize: 0 }}>
            <div className="adm-cell-main">{p.name}</div>
            <div className="adm-cell-sub">{CATEGORY_LABELS[p.categoria] ?? "Sin categoría"}</div>
          </div>
        </div>
      ),
    },
    {
      id: "variantes",
      header: "Variantes",
      cell: (p) => (
        <span className="adm-row" style={{ flexWrap: "wrap", gap: 4, justifyContent: "inherit" }}>
          {stockRows(p).map((r) => (
            <span key={r.name} className={`adm-tag${!p.porEncargo && r.stock === 0 ? " adm-tag--strike" : ""}`}>
              {p.porEncargo || r.stock === null ? r.name : `${r.name} · ${r.stock}`}
            </span>
          ))}
        </span>
      ),
    },
    { id: "stock", header: "Stock", align: "end", sort: (p) => (p.porEncargo ? 1e6 : totalStock(p) ?? 1e6), cell: (p) => (p.porEncargo ? "—" : totalStock(p) ?? "—") },
    { id: "precio", header: "Precio", align: "end", sort: (p) => Number(p.price), cell: (p) => money(p.price) },
    { id: "costo", header: "Costo", align: "end", sort: (p) => Number(p.precioFabricacion) || 0, cell: (p) => <span className="muted">{Number(p.precioFabricacion) ? money(p.precioFabricacion) : "—"}</span> },
    {
      id: "margen",
      header: "Margen",
      align: "end",
      sort: (p) => margin(p).pct ?? -1,
      cell: (p) => {
        const m = margin(p);
        return m.pct === null ? (
          <span className="faint">—</span>
        ) : (
          <span title={`${money(m.value)} por unidad`} style={m.pct < 20 ? { color: "var(--a-bad)" } : undefined}>
            {m.pct.toFixed(0)}%
          </span>
        );
      },
    },
    {
      id: "estado",
      header: "Estado",
      sort: (p) => stockState(p).label,
      cell: (p) => {
        const s = stockState(p);
        return <Status tone={s.tone}>{s.label}</Status>;
      },
    },
    {
      id: "acciones",
      header: <span className="sr-only">Acciones</span>,
      align: "end",
      cell: (p) => (
        <span style={{ whiteSpace: "nowrap" }}>
          <button type="button" className="adm-icon-btn" title="Editar" aria-label={`Editar ${p.name}`} onClick={() => setEditing(p)}>
            <EditOutlinedIcon />
          </button>
          <button type="button" className="adm-icon-btn" title="Eliminar" aria-label={`Eliminar ${p.name}`} onClick={() => setDeleting(p)}>
            <DeleteOutlineRoundedIcon />
          </button>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Productos"
        subtitle="Inventario, precios y márgenes del catálogo."
        actions={
          <button type="button" className="adm-btn adm-btn--primary" onClick={() => setAdding(true)}>
            <AddRoundedIcon /> Añadir producto
          </button>
        }
      />

      <Stats label="Resumen de inventario">
        <Stat label="Productos" loading={!products} value={kpi.total} hint={<><CountUp value={kpi.unidades} /> unidades en tienda</>} />
        <Stat label="Valor a precio de venta" loading={!products} value={<CountMoney value={kpi.venta} />} hint={<>Costo <CountMoney value={kpi.costo} /></>} />
        <Stat label="Stock bajo" loading={!products} value={kpi.bajo} hint={`${LOW_STOCK} unidades o menos`} />
        <Stat label="Agotados" loading={!products} value={kpi.agotado} />
      </Stats>

      <DataTable
        caption="Inventario de productos"
        noun="productos"
        nounOne="producto"
        rows={rows}
        loading={!products}
        columns={columns}
        initialSort={{ id: "nombre", dir: "ascending" }}
        searchText={(p) => `${p.name} ${p.description ?? ""} ${CATEGORY_LABELS[p.categoria] ?? ""}`}
        searchPlaceholder="Buscar producto"
        query={params.get("q") ?? ""}
        onQueryChange={(v) => setParams(v ? { q: v } : {}, { replace: true })}
        filters={
          <>
            <FilterSelect
              label="Categoría"
              value={categoria}
              onChange={setCategoria}
              options={[["todas", "Todas"], ...categorias.map((c) => [c, CATEGORY_LABELS[c] ?? c])]}
            />
            <FilterSelect label="Estado" value={estado} onChange={setEstado} options={ESTADOS} />
          </>
        }
      />

      <ModalAgregarProducto
        style={modalStyle}
        open={adding}
        handleClose={() => setAdding(false)}
        onProductAdded={() => {
          setAdding(false);
          toast.success("Producto agregado");
          load();
        }}
      />
      <ModalEditarProduct
        open={Boolean(editing)}
        product={editing}
        handleClose={() => setEditing(null)}
        onProductAdded={load}
        showMessage={(msg, type = "success") => toast[type === "error" ? "error" : "success"](msg)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Eliminar producto"
        confirmLabel="Eliminar"
        danger
        busy={busy}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
      >
        {deleting && `"${deleting.name}" dejará de aparecer en la tienda. Esta acción no se puede deshacer.`}
      </ConfirmDialog>
    </>
  );
}
