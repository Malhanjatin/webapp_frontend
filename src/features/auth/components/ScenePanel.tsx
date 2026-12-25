import { useEffect, useRef } from 'react'
import { config } from '@/config'
import { LogoMark } from '@/shared/components/Icons'
import { startDunes } from './dunes'

export function ScenePanel() {
  const scene = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (config.panelImage || !scene.current) return
    return startDunes(scene.current)
  }, [])

  return (
    <aside className="panel" aria-label={`About ${config.brand}`}>
      {/* The CSS gradient on .scene shows through whenever WebGL isn't available. */}
      <div className="scene" ref={scene} aria-hidden="true">
        {config.panelImage && <img src={config.panelImage} alt="" />}
      </div>
      <p className="brand">
        <LogoMark />
        {config.brand}
      </p>
      <div className="pitch">
        <p className="headline">
          {config.headline.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <p className="tagline">{config.tagline}</p>
      </div>
    </aside>
  )
}
