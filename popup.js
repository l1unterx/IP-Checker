const byId = (id) => document.getElementById(id);
const refresh = byId("refresh");
const copy = byId("copy");
const details = document.querySelector("dl");
const error = byId("error");
const ip = byId("ip");

const ipFlag = byId("ipFlag");

async function check() {
  ipFlag.hidden = true;
  refresh.disabled = true;
  details.hidden = copy.hidden = error.hidden = true;
  copy.textContent = "Copy";
  ip.textContent = "Checking…";
  try {
    const response = await fetch("https://ipwho.is/", {
      cache: "no-store",
      credentials: "omit",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (!data.success || !data.ip) throw new Error();
    ip.textContent = data.ip;
    if (data.flag?.emoji) {
      ipFlag.textContent = data.flag.emoji;
      ipFlag.title = data.country || data.country_code;
      ipFlag.hidden = false;
    }
    for (const key of ["city", "region", "country"])
      byId(key).textContent = data[key] || "Unknown";
    byId("isp").textContent =
      data.connection?.isp || data.connection?.org || "Unknown";
    byId("zone").textContent = data.timezone?.id || "Unknown";
    details.hidden = copy.hidden = false;
  } catch {
    ip.textContent = "Unavailable";
    error.textContent =
      "Could not reach the IP lookup service. Check your connection and try refreshing in a minute.";
    error.hidden = false;
  } finally {
    refresh.disabled = false;
  }
}

copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(ip.textContent);
    copy.textContent = "Copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(ip);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    copy.textContent = "Selected";
  }
};
refresh.onclick = check;
check();
