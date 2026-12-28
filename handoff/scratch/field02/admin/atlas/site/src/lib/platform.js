import "../styles/platform.css";

export function platformSwitch(current) {
  const nav = document.createElement("nav");
  nav.className = "platform-switch";
  nav.setAttribute("aria-label", "Atlas platform");
  const mobile = current === "mobile";
  nav.innerHTML = `
    <a href="${mobile ? "../" : "./"}" ${mobile ? "" : 'aria-current="page"'}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="1.5" y="3" width="17" height="12" rx="2"/><path d="M7 18h6M10 15v3"/></svg>Web
    </a>
    <a href="${mobile ? "./" : "./mobile/"}" ${mobile ? 'aria-current="page"' : ""}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4.5" y="1" width="11" height="18" rx="2.5"/><path d="M9 16.5h2"/></svg>Mobile
    </a>`;
  return nav;
}
