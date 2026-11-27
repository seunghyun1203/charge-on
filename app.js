
const stations = [
  {name:"팔용동 충전소",area:"의창구 팔용동",distance:2,power:100,available:3,total:4,waiting:0},
  {name:"중앙동 충전소",area:"성산구 중앙동",distance:4,power:50,available:2,total:6,waiting:1},
  {name:"석동 충전소",area:"진해구 석동",distance:6,power:100,available:4,total:5,waiting:0}
];

function showPage(id) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });
  document.getElementById(id).classList.add("active");
}

function updateBattery() {
  const value = Number(document.getElementById("soc").value);
  if (!Number.isFinite(value) || value < 0 || value > 100) return;
  document.getElementById("batteryValue").textContent = value + "%";
  document.getElementById("batteryBar").style.width = value + "%";
}

document.getElementById("soc").addEventListener("input", updateBattery);

function recommend() {
  const soc = Number(document.getElementById("soc").value);
  const capacity = Number(document.getElementById("capacity").value);
  const target = Number(document.getElementById("target").value);

  if (!Number.isFinite(soc) || !Number.isFinite(capacity) ||
      !Number.isFinite(target) || soc < 0 || soc > 100 ||
      target < 0 || target > 100 || capacity <= 0) {
    alert("차량 정보를 올바르게 입력해주세요.");
    return;
  }

  const list = stations
    .filter(s => s.available > 0)
    .map(s => {
      const energy = Math.max(0, capacity * (target-soc)/100);
      const charging = energy / (Math.min(s.power,100)*0.85)*60;
      const travel = s.distance * 2;
      const waiting = s.waiting * 15;

      return {...s, charging, travel, waiting,
        totalTime: charging + travel + waiting};
    })
    .sort((a,b) => a.totalTime-b.totalTime);

  const output = document.getElementById("recommendList");
  output.replaceChildren();

  if (!list.length) {
    output.textContent = "이용 가능한 충전소가 없습니다.";
    showPage("recommend");
    return;
  }

  list.forEach((s,i) => {
    const card = document.createElement("div");
    card.className = "result";

    const title = document.createElement("strong");
    title.textContent = `${i+1}위 ⚡ ${s.name}`;

    const details = document.createElement("p");
    details.textContent =
      `${s.area} · 충전기 ${s.power}kW · 이용 가능 ${s.available}대`;

    const times = document.createElement("p");
    times.textContent =
      `이동 ${s.travel.toFixed(1)}분 / 대기 추정 ${s.waiting}분 / 충전 추정 ${s.charging.toFixed(1)}분`;

    const total = document.createElement("p");
    total.textContent = `총 예상 소요시간 ${s.totalTime.toFixed(1)}분`;

    card.append(title, details, times, total);
    output.appendChild(card);
  });

  showPage("recommend");
}

function renderStations() {
  const list = document.getElementById("stationList");
  stations.forEach(s => {
    const card = document.createElement("div");
    card.className = "station";

    const name = document.createElement("strong");
    name.textContent = "⚡ " + s.name;

    const details = document.createElement("p");
    details.textContent = `${s.area} · ${s.power}kW`;

    const status = document.createElement("p");
    status.textContent = `이용 가능 ${s.available}/${s.total}대`;

    card.append(name, details, status);
    list.appendChild(card);
  });
}

function runSimulation() {
  const total = stations.reduce((sum,s)=>sum+s.total,0);
  const busy = stations.reduce((sum,s)=>sum+s.total-s.available,0);
  const rate = busy/total*100;

  document.getElementById("simulationResult").textContent =
    `예시 데이터 기준 이용률: ${rate.toFixed(1)}%`;
}

renderStations();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}
