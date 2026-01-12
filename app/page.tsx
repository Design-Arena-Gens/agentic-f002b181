'use client'

import { useEffect, useRef, useState } from 'react'

interface Position {
  x: number
  y: number
}

interface ArrowState {
  position: Position
  angle: number
  direction: Position
  speed: number
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [arrowState, setArrowState] = useState<ArrowState>({
    position: { x: 400, y: 300 },
    angle: 0,
    direction: { x: 1, y: 0.5 },
    speed: 2
  })

  const drawDoodleArrow = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    angle: number,
    wobble: number
  ) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)

    // Draw hand-drawn style arrow with wobble effect
    ctx.strokeStyle = '#2c3e50'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    // Arrow shaft with doodle effect
    ctx.beginPath()
    ctx.moveTo(-60, 0)

    // Create wavy line for hand-drawn effect
    for (let i = -60; i <= 40; i += 10) {
      const y_offset = Math.sin(i * 0.1 + wobble) * 2
      ctx.lineTo(i, y_offset)
    }
    ctx.stroke()

    // Arrow head (left side)
    ctx.beginPath()
    ctx.moveTo(40, 0)
    const wobbleOffset1 = Math.sin(wobble * 2) * 1.5
    ctx.lineTo(25 + wobbleOffset1, -15 + wobbleOffset1)
    ctx.stroke()

    // Arrow head (right side)
    ctx.beginPath()
    ctx.moveTo(40, 0)
    const wobbleOffset2 = Math.sin(wobble * 2 + 1) * 1.5
    ctx.lineTo(25 + wobbleOffset2, 15 + wobbleOffset2)
    ctx.stroke()

    // Add decorative doodle circles at the tail
    ctx.beginPath()
    ctx.arc(-60, 0, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#3498db'
    ctx.fill()
    ctx.stroke()

    ctx.restore()
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    let animationId: number
    let wobble = 0
    let time = 0

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw background
      ctx.fillStyle = '#ecf0f1'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Update wobble for hand-drawn animation effect
      wobble += 0.1

      // Update arrow position
      setArrowState(prev => {
        let newX = prev.position.x + prev.direction.x * prev.speed
        let newY = prev.position.y + prev.direction.y * prev.speed
        let newDirection = { ...prev.direction }
        let newAngle = prev.angle

        // Bounce off walls with new random direction
        if (newX < 80 || newX > canvas.width - 80) {
          newDirection.x = -prev.direction.x + (Math.random() - 0.5) * 0.5
          newDirection.y = prev.direction.y + (Math.random() - 0.5) * 0.5
          newX = Math.max(80, Math.min(canvas.width - 80, newX))
        }

        if (newY < 80 || newY > canvas.height - 80) {
          newDirection.y = -prev.direction.y + (Math.random() - 0.5) * 0.5
          newDirection.x = prev.direction.x + (Math.random() - 0.5) * 0.5
          newY = Math.max(80, Math.min(canvas.height - 80, newY))
        }

        // Normalize direction
        const magnitude = Math.sqrt(newDirection.x ** 2 + newDirection.y ** 2)
        newDirection.x /= magnitude
        newDirection.y /= magnitude

        // Add slight curve to movement
        time += 0.01
        newDirection.x += Math.sin(time) * 0.02
        newDirection.y += Math.cos(time * 0.7) * 0.02

        // Calculate angle based on direction
        newAngle = Math.atan2(newDirection.y, newDirection.x)

        return {
          position: { x: newX, y: newY },
          angle: newAngle,
          direction: newDirection,
          speed: prev.speed
        }
      })

      // Draw the arrow
      drawDoodleArrow(ctx, arrowState.position.x, arrowState.position.y, arrowState.angle, wobble)

      // Draw trail effect
      ctx.save()
      ctx.globalAlpha = 0.3
      for (let i = 1; i <= 5; i++) {
        const trailX = arrowState.position.x - arrowState.direction.x * i * 15
        const trailY = arrowState.position.y - arrowState.direction.y * i * 15
        ctx.globalAlpha = 0.3 / i
        drawDoodleArrow(ctx, trailX, trailY, arrowState.angle, wobble - i * 0.2)
      }
      ctx.restore()

      // Draw instructions
      ctx.fillStyle = '#34495e'
      ctx.font = '18px Arial'
      ctx.fillText('Click anywhere to change arrow direction!', 20, 30)
      ctx.fillText('Arrow moves with organic, hand-drawn animation', 20, 55)

      animationId = requestAnimationFrame(animate)
    }

    animate()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const clickY = e.clientY - rect.top

      setArrowState(prev => {
        const dx = clickX - prev.position.x
        const dy = clickY - prev.position.y
        const magnitude = Math.sqrt(dx ** 2 + dy ** 2)

        return {
          ...prev,
          direction: {
            x: dx / magnitude,
            y: dy / magnitude
          }
        }
      })
    }

    window.addEventListener('resize', handleResize)
    canvas.addEventListener('click', handleClick)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
      canvas.removeEventListener('click', handleClick)
    }
  }, [arrowState])

  return (
    <main>
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          cursor: 'crosshair'
        }}
      />
    </main>
  )
}
