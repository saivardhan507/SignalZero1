export default function sitemap() {
  return ['', '/privacy', '/impressum'].map(path => ({ url: `https://wearesignalzero.tech${path}`, changeFrequency: path ? 'yearly' : 'monthly', priority: path ? 0.2 : 1 }));
}
