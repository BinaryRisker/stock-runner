// 简化版本的 clsx
export type ClassValue = string | number | boolean | undefined | null | ClassValue[] | Record<string, any>

export function clsx(...inputs: ClassValue[]): string {
  const classes: string[] = []
  
  for (const input of inputs) {
    if (!input) continue
    
    if (typeof input === 'string' || typeof input === 'number') {
      classes.push(String(input))
    } else if (Array.isArray(input)) {
      const nested = clsx(...input)
      if (nested) classes.push(nested)
    } else if (typeof input === 'object') {
      for (const [key, value] of Object.entries(input)) {
        if (value) classes.push(key)
      }
    }
  }
  
  return classes.join(' ')
}

// 简化版本的 tailwind-merge
export function twMerge(...classes: string[]): string {
  // 简单的去重逻辑，实际的 tailwind-merge 更复杂
  const classSet = new Set()
  const result: string[] = []
  
  for (const cls of classes.join(' ').split(' ')) {
    if (cls && !classSet.has(cls)) {
      classSet.add(cls)
      result.push(cls)
    }
  }
  
  return result.join(' ')
}
