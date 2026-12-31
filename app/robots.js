export default function robots() {
  const rule = { allow: '/', disallow: ['/api/'] };       // a named crawler ignores the * group, so it needs its own disallow
  return {
    rules: [{ userAgent: '*', ...rule }, { userAgent: ['GPTBot', 'ChatGPT-User', 'PerplexityBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'Googlebot', 'Bingbot', 'cohere-ai', 'Bytespider', 'Applebot'], ...rule }],
    sitemap: 'https://wearesignalzero.tech/sitemap.xml', host: 'https://wearesignalzero.tech',
  };
}
