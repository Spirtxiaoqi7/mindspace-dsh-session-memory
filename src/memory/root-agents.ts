import type { Agent } from '@deepseek-ai/dsh-agent'

/** Older hosts expose roots directly. New hosts mark delegated sessions in the header. */
export function rootAgents(registry: { roots(): Agent[] } | { list(): Agent[] }): Agent[] {
  if ('roots' in registry) return registry.roots()
  return registry.list().filter(agent => agent.session.header.origin !== 'subagent')
}
