/** @type {import('next').NextConfig} */
const nextConfig = {
  // Next.js 15: serverExternalPackages replaces experimental.serverComponentsExternalPackages
  serverExternalPackages: ['@prisma/client', 'bcryptjs'],
  // Explicitly tell Next.js the app is inside src/
  // (Next.js auto-detects this but being explicit prevents build errors)
  distDir: '.next',
}
module.exports = nextConfig
