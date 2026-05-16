// Simple hash-based router
// Routes are { path: string, component: (params) => JSX, requireAuth?: boolean }
// Paths can have :params like "#/reading/:id"

const { useState, useEffect, createElement } = React;

function matchRoute(hash, routes) {
  // hash is like "#/vocab" or "#/reading/3"
  const path = hash.replace(/^#/, "") || "/";
  const parts = path.split("/").filter(Boolean);

  for (const route of routes) {
    const routeParts = route.path.replace(/^\//, "").split("/").filter(Boolean);

    if (routeParts.length !== parts.length && !route.path.includes(":")) continue;
    if (routeParts.length === 0 && parts.length === 0) return { route, params: {} };

    let match = true;
    const params = {};
    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(":")) {
        params[routeParts[i].slice(1)] = parts[i];
      } else if (routeParts[i] !== parts[i]) {
        match = false;
        break;
      }
    }
    if (match) return { route, params };
  }
  return null;
}

function Router({ routes }) {
  const [hash, setHash] = useState(window.location.hash || "#/");

  useEffect(() => {
    function onHashChange() {
      setHash(window.location.hash || "#/");
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const match = matchRoute(hash, routes);
  if (!match) {
    return <div className="lumen" style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: 18, color: "var(--ink-3)" }}>404 — 页面不存在</div>;
  }

  return createElement(match.route.component, match.params);
}

// Helper: navigate to a hash route
function navigate(path) {
  window.location.hash = path;
}
