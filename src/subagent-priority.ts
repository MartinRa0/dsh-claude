/** Task labels describe intent only. DSH still resolves permissions and presets. */
export const SUBAGENT_TYPES = ['explore', 'implement', 'complex-implement', 'architect', 'review', 'general'] as const
export type SubagentType = typeof SUBAGENT_TYPES[number]

/** Annotate discovered routes, never add a route or change the model on dispatch. */
export function preferredFor({ provider, model }: { provider: string; model: string }): readonly SubagentType[] {
  if ((provider === 'deepseek-official' || provider === 'deepseek-account') && model === 'deepseek-flash') {
    return ['implement']
  }
  if (provider === 'openai-codex' && model === 'gpt-6.2-sol') return ['architect', 'review']
  if (provider === 'claude' && model === 'haiku') return ['explore', 'general']
  if (provider === 'claude' && model === 'sonnet') return ['complex-implement']
  return []
}

// Both discovery and dispatch use the same effective delegation default.
// A model can expose a smaller set of levels than its provider normally offers.
export function defaultSubagentEffort(
  { provider, model }: { provider: string; model: string },
  efforts: readonly { id: string }[] | undefined,
): string | undefined {
  let preferred: string
  if (provider === 'deepseek-official' || provider === 'deepseek-account') preferred = 'max'
  else if (provider === 'claude' || (provider === 'openai-codex' && model.startsWith('gpt-'))) preferred = 'high'
  else return undefined
  return efforts?.some(level => level.id === preferred) ? preferred : undefined
}

export const PRIORITY_INSTRUCTIONS = `For DSH delegation, set subagent_type by the work: explore for searching and reading, implement for routine coding and tests, complex-implement for intricate feature implementation, multi-module changes or substantial refactoring with a defined goal, architect for complex reasoning, design or difficult debugging, review for code review, general for summaries, small one-off tasks or other work.
Use subagentTypes and preferredFor from the latest list_models result, including after resuming a session. If an earlier tool definition disagrees, refresh the delegate definition before calling it.
For an independent review of an implementation, prefer a different model from the one that wrote the code when an appropriate authorized model is available.
Omit reasoning_effort to use the listed delegation default unless the user specifies a supported effort for that task.
Honor the user's explicit model choice within the available authorized routes. If unavailable, tell the user instead of silently substituting.
Otherwise prefer available routes whose preferredFor includes the task type. Break equivalent ties in list order. These are soft preferences: use another available authorized route when better suited. If no preference is listed, choose by task fit. Never automatically replay work after a failure.`
