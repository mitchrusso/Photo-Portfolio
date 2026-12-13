export type TimeoutScheduler = {
  clearTimeout: (handle: ReturnType<typeof setTimeout>) => void
  setTimeout: (callback: () => void, delayMs: number) => ReturnType<typeof setTimeout>
}

const defaultTimeoutScheduler: TimeoutScheduler = {
  clearTimeout: (handle) => globalThis.clearTimeout(handle),
  setTimeout: (callback, delayMs) => globalThis.setTimeout(callback, delayMs),
}

export function settleWithin<T>(
  promise: PromiseLike<T>,
  timeoutMs: number,
  timeoutMessage: string,
  scheduler: TimeoutScheduler = defaultTimeoutScheduler,
) {
  return new Promise<T>((resolve, reject) => {
    let finished = false
    const finish = (callback: () => void) => {
      if (finished) return
      finished = true
      scheduler.clearTimeout(timeoutHandle)
      callback()
    }
    const timeoutHandle = scheduler.setTimeout(
      () => finish(() => reject(new Error(timeoutMessage))),
      timeoutMs,
    )

    promise.then(
      (value) => finish(() => resolve(value)),
      (error) => finish(() => reject(error)),
    )
  })
}
