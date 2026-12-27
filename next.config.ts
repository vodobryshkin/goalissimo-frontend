import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  devIndicators: false,
  // TypeScript 6 позволяет проверять типы без отдельного процесса tsc.
  experimental: { useTypeScriptCli: false, serverActions: { bodySizeLimit: '2mb' } },
}

export default nextConfig
