/* Sezione "Infortunati" nella scheda squadra (tutti gli sport).
   Usa l'elenco degli indisponibili già caricato (ctx.injury): stato, parte del corpo, tipo di infortunio,
   rientro previsto (NBA: stima ESPN) e la notizia più recente. */
window.Injuries = (() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const PART = { Knee: "Ginocchio", Ankle: "Caviglia", Hamstring: "Bicipite femorale", Calf: "Polpaccio", Back: "Schiena",
    "Lower Back": "Zona lombare", Hip: "Anca", Foot: "Piede", Toe: "Dito del piede", Illness: "Malattia", Shoulder: "Spalla",
    Achilles: "Tendine d'Achille", Rest: "Riposo", Hand: "Mano", Heel: "Tallone", "Lower Leg": "Gamba", Leg: "Gamba",
    Groin: "Inguine", Thumb: "Pollice", Finger: "Dito della mano", Wrist: "Polso", Oblique: "Obliquo", Abdomen: "Addome",
    Elbow: "Gomito", Concussion: "Commozione cerebrale", Head: "Testa", Neck: "Collo", Face: "Viso", Eye: "Occhio",
    Nose: "Naso", Jaw: "Mascella", Chest: "Torace", Ribs: "Costole", Thigh: "Coscia", Quadriceps: "Quadricipite",
    Shin: "Tibia", Forearm: "Avambraccio", Pelvis: "Bacino", Glute: "Gluteo", Adductor: "Adduttore",
    Personal: "Motivi personali", "Not Injury Related": "Non per infortunio", Suspension: "Squalifica" };
  const KIND = { Sprain: "distorsione", Strain: "stiramento", Soreness: "dolore", Surgery: "operazione", Fracture: "frattura",
    Tear: "lesione", Contusion: "contusione", Bruise: "contusione", Inflammation: "infiammazione", Tendinitis: "tendinite",
    Tendinopathy: "tendinopatia", Tightness: "rigidità", Spasms: "spasmi", Dislocation: "lussazione", Rupture: "rottura",
    Discomfort: "fastidio", Impingement: "conflitto articolare", "Injury Management": "gestione del carico",
    Management: "gestione del carico", Bone: "problema osseo", Stress: "da stress", Torn: "lesione", Recovery: "recupero" };
  const SIDE = { Left: "sx", Right: "dx" };

  // stato → [etichetta, gravità] (0 = fuori, 1 = in dubbio, 2 = squalificato/altro)
  function state(s) {
    const t = String(s || "").toLowerCase();
    if (/^(out|injured|infortun|assente|indisponib)/.test(t)) return ["Fuori", 0, "out"];
    if (/doubt/.test(t)) return ["Molto in dubbio", 1, "q"];
    if (/day|question|dubbio|gtd/.test(t)) return ["In dubbio", 1, "q"];
    if (/susp|squalific/.test(t)) return ["Squalificato", 2, "out"];
    return [String(s || "—"), 2, "q"];
  }
  const z = n => String(n).padStart(2, "0");
  const DAYS = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
  function retLine(iso) {
    if (!iso) return "";
    const d = new Date(iso + "T12:00:00"), today = new Date(); today.setHours(12, 0, 0, 0);
    if (isNaN(d)) return "";
    const n = Math.round((d - today) / 864e5);
    const when = `${DAYS[d.getDay()]} ${z(d.getDate())}/${z(d.getMonth() + 1)}${d.getFullYear() !== today.getFullYear() ? "/" + String(d.getFullYear()).slice(2) : ""}`;
    const rel = n <= 0 ? "a breve" : n === 1 ? "domani" : n < 14 ? `tra ${n} giorni` : n < 60 ? `tra circa ${Math.round(n / 7)} settimane` : `tra circa ${Math.round(n / 30)} mesi`;
    return `Rientro previsto: <b>${when}</b> <small>(${rel})</small>`;
  }
  const upd = iso => { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? `${z(d.getDate())}/${z(d.getMonth() + 1)}` : ""; };

  /* o: { players: [pid], injury: pid => info|null, name: pid => nome, photo: (pid, nome) => html, sportName, none } */
  function block(o) {
    const list = [];
    for (const pid of o.players) {
      const i = o.injury(pid);
      if (i) list.push({ pid, i, st: state(i.status) });
    }
    if (!list.length) {
      return `<div class="card injc"><h3>Infortunati</h3><p class="injnone">${esc(o.none || "Nessun giocatore indisponibile al momento.")}</p></div>`;
    }
    list.sort((a, b) => a.st[1] - b.st[1] || String(b.i.ret || "").localeCompare(String(a.i.ret || "")));
    const rows = list.map(({ pid, i, st }) => {
      const part = i.part ? (PART[i.part] || i.part) + (i.side && SIDE[i.side] ? ` ${SIDE[i.side]}` : "") : "";
      const kind = i.detail ? (KIND[i.detail] || String(i.detail).toLowerCase()) : "";
      const what = [part, kind].filter(Boolean).join(" · ");
      const ret = retLine(i.ret);
      const u = upd(i.date);
      const more = i.long && i.long !== i.comment ? `<details><summary>più dettagli</summary><p>${esc(i.long)}</p></details>` : "";
      return `<div class="injr click" data-pid="${esc(pid)}" data-name="${esc(o.name(pid))}">
        <div class="injh">${o.photo(pid, o.name(pid))}<div class="injn"><b>${esc(o.name(pid))}</b>${what ? `<span>${esc(what)}</span>` : ""}</div>
          <span class="injb ${st[2]}">${esc(st[0])}</span></div>
        ${ret ? `<div class="injt">${ret}</div>` : ""}
        ${i.comment ? `<p class="injx">${esc(i.comment)}${u ? ` <small>· ${u}</small>` : ""}</p>` : ""}${more}</div>`;
    }).join("");
    const out = list.filter(x => x.st[1] === 0 || x.st[1] === 2).length, q = list.length - out;
    return `<div class="card injc"><h3>Infortunati <small class="nt">(${out} fuori${q ? `, ${q} in dubbio` : ""})</small></h3>${rows}
      ${o.note ? `<p class="injnone">${esc(o.note)}</p>` : ""}</div>`;
  }

  const css = document.createElement("style");
  css.textContent = `
  .injc h3 { margin-top: 0; }
  .injr { padding: 10px 0; border-top: 1px solid var(--line); }
  .injr:first-of-type { border-top: 0; }
  .injh { display: flex; align-items: center; gap: 10px; }
  .injn { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .injn b { font-size: 14px; } .injn span { color: var(--muted); font-size: 12px; }
  .injb { font-size: 11px; font-weight: 700; border-radius: 999px; padding: 3px 9px; white-space: nowrap; }
  .injb.out { background: #5a2525; color: #ffb4b4; } .injb.q { background: #4a3c12; color: #f3d77a; }
  .injt { margin: 6px 0 0 46px; font-size: 13px; } .injt b { color: var(--accent2); }
  .injx { margin: 4px 0 0 46px; color: var(--muted); font-size: 12px; line-height: 1.4; }
  .injr details { margin: 2px 0 0 46px; font-size: 12px; color: var(--muted); }
  .injr summary { cursor: pointer; color: var(--accent2); }
  .injnone { color: var(--muted); font-size: 13px; margin: 4px 0 0; }`;
  document.head.appendChild(css);

  return { block };
})();
