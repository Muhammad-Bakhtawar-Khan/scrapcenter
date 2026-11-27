import { buildFigmaConfig } from '@payloadcms/figma'
import type { Config } from 'payload'

// Make's existing content, media and editor logins stay on the managed backend.
export function configureMake(config: Omit<Config, 'db' | 'secret'>) {
  return buildFigmaConfig({ ...config, figma: {} })
}
