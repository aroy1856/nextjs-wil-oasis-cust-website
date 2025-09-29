import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      new URL(
        "https://agwgcdpqfjnzngccmibq.supabase.co/storage/v1/object/public/cabins-images/**"
      ),
      new URL("https://lh3.googleusercontent.com/a/**"),
    ],
  },
};

export default nextConfig;
