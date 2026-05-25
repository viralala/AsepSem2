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
        // Allow AlphaFold EBI iframe embedding
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-src https://alphafold.ebi.ac.uk https://www.ncbi.nlm.nih.gov; connect-src * blob: data:; worker-src blob:;",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
