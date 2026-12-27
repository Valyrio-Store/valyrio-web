import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { deleteZone, getAdminZones, updateZone } from "../../api/shipping-admin";
import { PageHeader, ConfirmDialog, Status } from "../components/ui";
import DataTable from "../components/data-table/data-table";
import FilterSelect from "../components/filter-select";
import ZoneDialog from "../components/shipping/zone-dialog";
import { money } from "../lib/format";

/** Zonas de entrega y su costo: lo que el cliente elige en el checkout. */
export default function ShippingPage() {
  const [zones, setZones] = useState(null);
  const [error, setError] = useState("");
  const [group, setGroup] = useState("todos");
  const [editing, setEditing] = useState(undefined); // undefined: cerrado, null: nueva, objeto: editar
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    getAdminZones().then(setZones).catch((e) => setError(e.message || "No se pudieron cargar las zonas"));
  }, []);
  useEffect(load, [load]);

  // Solo zonas que entrega la tienda; las de Cargo Trans llegarán con su tabla de precios.
  const local = useMemo(() => (zones ?? []).filter((z) => z.carrier === "local"), [zones]);
  const groups = useMemo(() => [...new Set(local.map((z) => z.group))], [local]);
  const rows = useMemo(() => local.filter((z) => group === "todos" || z.group === group), [local, group]);

  const saved = (zone) => setZones((list) => (list.some((z) => z.id === zone.id) ? list.map((z) => (z.id === zone.id ? zone : z)) : [...list, zone]));

  const toggle = async (zone) => {
    try {
      saved(await updateZone(zone.id, { active: !zone.active }));
    } catch (e) {
      toast.error(e.message || "No se pudo cambiar el estado");
    }
  };

  const confirmRemove = async () => {
    setBusy(true);
    try {
      await deleteZone(removing.id);
      setZones((list) => list.filter((z) => z.id !== removing.id));
      toast.success("Zona eliminada");
      setRemoving(null);
    } catch (e) {
      toast.error(e.message || "No se pudo eliminar");
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { id: "name", header: "Barrio o municipio", primary: true, sort: (z) => z.name, cell: (z) => <span className="adm-cell-main">{z.name}</span> },
    { id: "group", header: "Distrito", sort: (z) => z.group, cell: (z) => <span className="muted">{z.group}</span> },
    { id: "price", header: "Envío", align: "end", sort: (z) => z.priceNio ?? 0, cell: (z) => money(z.priceNio ?? 0) },
    { id: "active", header: "Estado", sort: (z) => z.active, cell: (z) => <Status tone={z.active ? "ok" : undefined}>{z.active ? "Activa" : "Pausada"}</Status> },
    {
      id: "actions",
      header: <span className="adm-sr">Acciones</span>,
      align: "end",
      cell: (z) => (
        <span className="adm-row" style={{ justifyContent: "flex-end", gap: 8 }}>
          <button type="button" className="adm-btn" onClick={() => setEditing(z)}>Editar</button>
          <button type="button" className="adm-btn" onClick={() => toggle(z)}>{z.active ? "Pausar" : "Activar"}</button>
          <button type="button" className="adm-btn adm-btn--danger" onClick={() => setRemoving(z)}>Eliminar</button>
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Envíos" subtitle="Zonas de Managua donde entregas y cuánto cobras. Los cambios se ven al instante en el checkout." />
      {error && <p className="adm-empty" role="alert">{error}</p>}
      <DataTable
        caption="Zonas de envío"
        noun="zonas"
        nounOne="zona"
        rows={rows}
        loading={!zones && !error}
        columns={columns}
        getRowKey={(z) => z.id}
        initialSort={{ id: "name", dir: "ascending" }}
        searchText={(z) => `${z.name} ${z.group}`}
        searchPlaceholder="Buscar barrio o distrito"
        toolbarEnd={<button type="button" className="adm-btn adm-btn--primary" onClick={() => setEditing(null)}>Agregar zona</button>}
        filters={<FilterSelect label="Distrito" value={group} onChange={setGroup} options={[["todos", "Todos"], ...groups.map((g) => [g, g])]} />}
      />
      <ZoneDialog open={editing !== undefined} zone={editing ?? null} groups={groups} onClose={() => setEditing(undefined)} onSaved={saved} />
      <ConfirmDialog open={Boolean(removing)} title="Eliminar zona" confirmLabel="Eliminar" danger busy={busy} onConfirm={confirmRemove} onClose={() => setRemoving(null)}>
        {removing && <>Se quitará «{removing.name}» del checkout. Los pedidos anteriores conservan su envío. Si solo quieres dejar de entregar ahí, usa «Pausar».</>}
      </ConfirmDialog>
    </>
  );
}
