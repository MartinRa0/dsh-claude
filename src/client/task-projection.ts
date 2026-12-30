import type { ClaudeActivityEvent, ClaudeTaskInfo } from '../events.ts'

/** Older snapshots may identify an agent only by its role or DSH bridge. */
export function isSubagentTask(task: ClaudeTaskInfo): boolean {
  return task.taskType === 'local_agent' || task.taskType === 'in_process_teammate'
    || (task.taskType === undefined && (task.bridge === true || Boolean(task.subagentType?.trim())))
}

export function taskLabel(task: ClaudeTaskInfo): 'backgroundBash' | 'subagent' | 'backgroundTask' {
  if (task.taskType === 'local_bash') return 'backgroundBash'
  return isSubagentTask(task) ? 'subagent' : 'backgroundTask'
}

export function isProjectedTaskActivity(
  activity: ClaudeActivityEvent,
  tasks: ReadonlyMap<string, ClaudeTaskInfo>,
): boolean {
  if (activity.kind !== 'subagent' || activity.parentToolUseId !== undefined) return true
  if (activity.taskId === undefined) return false
  const task = tasks.get(activity.taskId)
  return task !== undefined && (task.backgrounded === true || isSubagentTask(task))
}
