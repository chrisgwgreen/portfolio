import type { Material, Object3D } from 'three'

export type UpAxis = 'y' | 'z'

interface Options {
  url: string
  // CAD tools often export with Z up; three.js expects Y
  upAxis: UpAxis
  // Turn slowly while nobody is exploring it
  autoRotate: boolean
}

export interface ModelScene {
  // Hands drag, pinch and wheel to the model, or back to the page
  setActive: (isActive: boolean) => void
  setWireframe: (isWireframe: boolean) => void
  // Turns the view around the model, in degrees
  rotate: (degrees: number) => void
  // Turns the view as if the model were grabbed and moved, by fractions of the screen
  orbit: (dx: number, dy: number) => void
  reset: () => void
  dispose: () => void
}

// The site's look: matte white with dark edges, like a technical drawing
const SURFACE = '#f4f4f4'
const INK = '#333333'
const GRID = '#cccccc'
// Edges sharper than this angle, in degrees, are drawn as lines
const EDGE_ANGLE = 30

const getExtension = (url: string) => {
  try {
    // Firebase Storage links keep the file name, encoded, in the path
    const path = decodeURIComponent(new URL(url, window.location.href).pathname)
    return path.split('.').pop()?.toLowerCase() ?? ''
  } catch {
    return ''
  }
}

// Loads three.js, its add-ons and the model only when a viewer is needed
const loadModel = async (url: string): Promise<Object3D> => {
  const THREE = await import('three')

  if (getExtension(url) === 'stl') {
    const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js')
    const geometry = await new STLLoader().loadAsync(url)
    return new THREE.Mesh(geometry)
  }

  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
  const { MeshoptDecoder } = await import('three/examples/jsm/libs/meshopt_decoder.module.js')
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)

  return (await loader.loadAsync(url)).scene
}

export const createModelScene = async (
  container: HTMLElement,
  { url, upAxis, autoRotate }: Options
): Promise<ModelScene> => {
  const THREE = await import('three')
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js')
  const model = await loadModel(url)

  const scene = new THREE.Scene()
  const materials: Material[] = []
  const surface = new THREE.MeshStandardMaterial({
    color: SURFACE,
    roughness: 0.65,
    metalness: 0,
    polygonOffset: true,
    // Pushes the faces back a touch, so the edge lines draw cleanly over them
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  })
  const edgeMaterial = new THREE.LineBasicMaterial({ color: INK })
  materials.push(surface, edgeMaterial)

  // Every mesh in the site's style, whatever it was exported with
  const edges: Object3D[] = []
  model.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return

    object.material = surface
    const outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(object.geometry, EDGE_ANGLE),
      edgeMaterial
    )
    object.add(outline)
    edges.push(outline)
  })

  if (upAxis === 'z') model.rotation.x = -Math.PI / 2

  // Centre the model over the origin, sitting on the grid
  const holder = new THREE.Group()
  holder.add(model)
  const box = new THREE.Box3().setFromObject(holder)
  const centre = box.getCenter(new THREE.Vector3())
  model.position.sub(new THREE.Vector3(centre.x, box.min.y, centre.z))
  const size = box.getSize(new THREE.Vector3())
  const radius = size.length() / 2
  holder.position.y = -size.y / 2
  scene.add(holder)

  const grid = new THREE.GridHelper(radius * 4, 16, GRID, GRID)
  grid.position.y = -size.y / 2
  scene.add(grid)

  scene.add(new THREE.HemisphereLight('#ffffff', '#b0b0b0', 2.2))
  const key = new THREE.DirectionalLight('#ffffff', 1.6)
  key.position.set(1, 2, 1.5)
  scene.add(key)

  // Far enough back to fit the whole model, looking down from a corner
  const camera = new THREE.PerspectiveCamera(35, 1, radius / 100, radius * 100)
  const distance = radius / Math.sin(THREE.MathUtils.degToRad(35 / 2)) * 1.1
  const home = new THREE.Vector3(1, 0.7, 1).normalize().multiplyScalar(distance)
  camera.position.copy(home)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.domElement.setAttribute('aria-hidden', 'true')
  container.appendChild(renderer.domElement)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.minDistance = radius * 1.2
  controls.maxDistance = radius * 6
  // Stops just above the grid, so the model is never seen from underneath the floor
  controls.maxPolarAngle = Math.PI / 2 - 0.05
  controls.autoRotate = autoRotate
  controls.autoRotateSpeed = 1.5
  controls.enabled = false

  // OrbitControls claims every touch on the canvas. While it's not in use,
  // let vertical swipes scroll the page instead
  const setTouchAction = (isActive: boolean) => {
    renderer.domElement.style.touchAction = isActive ? 'none' : 'pan-y'
  }
  setTouchAction(false)

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container
    if (!width || !height) return
    renderer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  resize()

  // Only draws while it's on screen
  let frame = 0
  const tick = () => {
    controls.update()
    renderer.render(scene, camera)
    frame = requestAnimationFrame(tick)
  }
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) frame = requestAnimationFrame(tick)
  })
  visibility.observe(container)

  // Any interaction stops it turning on its own, for good
  const stopTurning = () => {
    controls.autoRotate = false
  }

  return {
    setActive: isActive => {
      controls.enabled = isActive
      setTouchAction(isActive)
      if (isActive) stopTurning()
    },
    setWireframe: isWireframe => {
      // Inked in, as pale lines on the light background barely show
      surface.wireframe = isWireframe
      surface.color.set(isWireframe ? INK : SURFACE)
      edges.forEach(edge => (edge.visible = !isWireframe))
    },
    rotate: degrees => {
      stopTurning()
      const offset = camera.position.clone().sub(controls.target)
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(degrees))
      camera.position.copy(controls.target).add(offset)
    },
    orbit: (dx, dy) => {
      stopTurning()
      const offset = camera.position.clone().sub(controls.target)
      const spherical = new THREE.Spherical().setFromVector3(offset)
      // A move across the whole screen turns it once, as a drag across the canvas does
      spherical.theta -= dx * Math.PI * 2
      spherical.phi = THREE.MathUtils.clamp(
        spherical.phi - dy * Math.PI * 2,
        0.05,
        controls.maxPolarAngle
      )
      offset.setFromSpherical(spherical)
      camera.position.copy(controls.target).add(offset)
    },
    reset: () => {
      stopTurning()
      controls.target.set(0, 0, 0)
      camera.position.copy(home)
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      resizeObserver.disconnect()
      controls.dispose()
      model.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          object.geometry.dispose()
        }
      })
      grid.dispose()
      materials.forEach(material => material.dispose())
      renderer.dispose()
      // Frees the WebGL context straight away, as phones only allow a few
      renderer.forceContextLoss()
      renderer.domElement.remove()
    }
  }
}
