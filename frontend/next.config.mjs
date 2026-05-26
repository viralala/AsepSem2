/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "alphafold.ebi.ac.uk" },
      { protocol: "https", hostname: "www.uniprot.org" },
    ],
  },
  env: {
    BACKEND_URL: process.env.BACKEND_URL || "http://localhost:8000",
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            // Allow Spline embed + AlphaFold + NCBI iframes
            value: [
              "frame-src https://my.spline.design https://viewer.spline.design https://prod.spline.design https://alphafold.ebi.ac.uk https://www.ncbi.nlm.nih.gov https://www.ebi.ac.uk",
              "connect-src * blob: data:",
              "worker-src blob:",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
