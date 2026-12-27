/** The picture and slogan beside the auth forms. */
import '../styles/scene.css'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { paths } from '@/config/paths'
import { site } from '@/config/site'
import { Logo } from '@/shared/components/Logo'
import { startDunes } from '../utils/dunes'

/** The left panel: the dunes (or site.panelImage), the logo and the tagline. */
export function ScenePanel() {
  const scene = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (site.panelImage || !scene.current) return
    return startDunes(scene.current)
  }, [])

  return (
    <aside className="panel" aria-label={`About ${site.brand}`}>
      {/* The CSS gradient on .scene shows through whenever WebGL isn't available. */}
      <div className="scene" ref={scene} aria-hidden="true">
        {site.panelImage && <img src={site.panelImage} alt="" />}
      </div>
      <Link className="brand" to={paths.home}>
        <Logo animated />
      </Link>
      <div className="pitch">
        <p className="headline">
          {site.headline[0]}
          <em className="accent-text">{site.headline[1]}</em>
        </p>
        <p className="tagline">{site.tagline}</p>
      </div>
    </aside>
  )
}
