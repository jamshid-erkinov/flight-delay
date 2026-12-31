const form = $("#form"), f = form.elements;
const AIRLINE = { AA: "American Airlines", AS: "Alaska Airlines", B6: "JetBlue", DL: "Delta Air Lines", F9: "Frontier", G4: "Allegiant Air", HA: "Hawaiian Airlines", MQ: "Envoy Air", NK: "Spirit Airlines", OH: "PSA Airlines", OO: "SkyWest", UA: "United Airlines", WN: "Southwest Airlines", YX: "Republic Airways" };
const tone = p => p < .15 ? "#1d8a4a" : p < .3 ? "#c98500" : "#e2551b", lamp = p => p < .15 ? "#4ade80" : p < .3 ? "#ffc53d" : "#ff7a3d";
let data, weekday = 5, turn = 0;
const list = (values, chosen, name) => values.map(v => `<option value="${v}"${v === chosen ? " selected" : ""}>${name(v)}</option>`).join("");
const city = a => (data.cities[a] ?? a).replace("/", ", ");
const byCity = codes => codes.sort((a, b) => city(a).localeCompare(city(b)));

// Only real routes can be chosen: first the airport, then where it flies, then who flies there.
function fill_dest(chosen) { f.dest.innerHTML = list(byCity(Object.keys(data.routes[f.origin.value])), chosen, a => `${city(a)} (${a})`); fill_air(f.airline.value); }
function fill_air(chosen) { f.airline.innerHTML = list(data.routes[f.origin.value][f.dest.value].map(i => data.airlines[i]), chosen, a => AIRLINE[a] ?? a); }

async function update() {
  const mine = ++turn, hour = +f.hour.value;
  $("#o").textContent = f.origin.value; $("#d").textContent = f.dest.value;
  $("output", form).textContent = `${String(Math.floor(hour)).padStart(2, "0")}:${hour % 1 ? "30" : "00"}`;
  $("#days").innerHTML = t("days").split(" ").map((d, i) => `<button type="button" value="${i + 1}" aria-pressed="${i + 1 === weekday}">${d}</button>`).join("");
  const r = await api("api/predict", { origin: f.origin.value, dest: f.dest.value, airline: f.airline.value, hour, weekday });
  if (mine !== turn) return;
  $("#risk").textContent = num(r.risk * 100) + "%"; $("#risk").style.setProperty("--tone", tone(r.risk));
  $("#say").innerHTML = t("say") + " <b>" + t(r.risk < .15 ? "low" : r.risk < .3 ? "usual" : "high") + "</b>";
  const top = Math.max(.35, ...r.day.map(d => d.risk));
  $("#day").innerHTML = r.day.map(d => `<button type="button" value="${d.hour}" class="${d.hour === Math.floor(hour) ? "on" : ""}" aria-label="${d.hour}:00, ${num(d.risk * 100)}%"><i style="--c:${lamp(d.risk)};height:${d.risk / top * 78}%"></i><small>${d.hour % 3 ? "" : d.hour}</small></button>`).join("");
}

$("#day").onclick = e => { const b = e.target.closest("button"); if (b) { f.hour.value = b.value; update(); } };
$("#days").onclick = e => { if (e.target.value) { weekday = +e.target.value; update(); $(`#days [value="${weekday}"]`).focus(); } };
form.oninput = e => { if (e.target === f.origin) fill_dest(f.dest.value); if (e.target === f.dest) fill_air(f.airline.value); update(); };
form.onsubmit = e => e.preventDefault();
start(async () => {
  if (!data) {
    data = await api("api/routes");
    f.origin.innerHTML = list(byCity(Object.keys(data.routes)), "JFK", a => `${city(a)} (${a})`);
    fill_dest("LAX"); fill_air("DL");
  }
  update();
});
