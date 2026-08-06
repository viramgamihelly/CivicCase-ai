import type { Config } from "tailwindcss";
export default { content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"], theme: { extend: { colors: { navy: "#102A43", teal: "#087E8B", mist: "#F4F8FA" }, boxShadow: { civic: "0 8px 24px rgba(16,42,67,.08)" } } }, plugins: [] } satisfies Config;
