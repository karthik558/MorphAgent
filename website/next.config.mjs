const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
export default {
  trailingSlash:true,
  output: 'export',
  basePath,
  images: { unoptimized: true },
  devIndicators: false,
};
