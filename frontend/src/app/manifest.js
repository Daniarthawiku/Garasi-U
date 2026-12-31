export default function manifest() {
  return {
    name: "GarasiU - Digital Garage & Fuel Analytics",
    short_name: "GarasiU",
    description:
      "Track car and motorcycle service history, component wear, and full-to-full fuel efficiency in one cockpit.",
    start_url: "/",
    display: "standalone",
    background_color: "#0A0D12",
    theme_color: "#0A0D12",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
