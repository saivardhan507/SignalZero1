module.exports = {
  async redirects() { return [{ source: '/:path*', has: [{ type: 'host', value: 'www.wearesignalzero.tech' }], destination: 'https://wearesignalzero.tech/:path*', permanent: true }]; },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' }, { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }, { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
    ] }];
  },
};
