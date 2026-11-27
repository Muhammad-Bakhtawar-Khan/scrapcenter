export const crawlerPolicy = {
  discovery: [
    'Googlebot',
    'Googlebot-Image',
    'Bingbot',
    'Applebot',
    'OAI-SearchBot',
    'PerplexityBot',
  ],
  // Conservative initial training policy; the publisher can opt in independently.
  trainingBlocked: ['GPTBot', 'ClaudeBot', 'Google-Extended'],
  // Crawl control, not access control. Private records are protected by Payload access.
  excludedSpaces: ['/admin', '/api/', '/knowledge-base/search', '/published-registry.json', '/*?*'],
}
