import { useEffect, useRef } from 'react'

const useScrolling = (callback: (amount: number) => void, delimitMs = 100) => {
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    let lastRun = 0
    let timer: ReturnType<typeof setTimeout> | null = null

    const run = () => {
      lastRun = Date.now()
      timer = null
      callbackRef.current(window.scrollY)
    }

    const onScroll = () => {
      const remaining = delimitMs - (Date.now() - lastRun)
      if (remaining <= 0) {
        run()
      } else if (!timer) {
        timer = setTimeout(run, remaining)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (timer) clearTimeout(timer)
    }
  }, [delimitMs])
}

export default useScrolling
