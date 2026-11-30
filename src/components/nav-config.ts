// The Neural Nexus microsite is a static folder served next to this app, so it is
// linked with a plain <a> (a next/link would try to client-route into it)
export const NEURAL_NEXUS_HREF = "/neural-nexus/";

export const navItems = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Gallery", href: "/gallery" },
  { name: "Team", href: "/team" },
  { name: "Contact", href: "/contact" },
  { 
    name: "Other ACM Chapters",
    href: "#",
    subItems: [
      { name: "RAIT ACM Student Chapter", href: "https://rait.acm.org/" },
      { name: "RAIT ACM - W Student Chapter", href: "https://rait-w.acm.org/" }
    ]
  },
];

// Strip the trailing slash that `trailingSlash: true` adds so routes compare cleanly
export const normalizePath = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);
