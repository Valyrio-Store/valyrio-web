import { Link } from "react-router-dom";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { Panel, Status } from "../ui";
import { Num } from "./figures";

/** Pendientes del día, cada uno enlaza a la sección donde se resuelve. */
export default function TasksPanel({ tareas, paused }) {
  return (
    <Panel title="Pendientes" action={<span className="muted num"><Num paused={paused} v={tareas.length} /></span>} flush>
      {tareas.length === 0 ? (
        <p className="adm-empty">Sin pendientes por ahora.</p>
      ) : (
        <ul className="adm-list" style={{ maxBlockSize: 300, overflowY: "auto", overflowX: "hidden" }}>
          {tareas.map((t, i) => (
            <li key={i}>
              <Link to={t.to}>
                <Status tone={t.tone}>
                  <span className="adm-clamp" style={{ WebkitLineClamp: 1 }}>
                    {t.text}
                  </span>
                </Status>
                <span className="adm-list__meta muted">{t.meta}</span>
                <ChevronRightRoundedIcon fontSize="small" className="faint" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
