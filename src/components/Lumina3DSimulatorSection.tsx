import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Eye, EyeOff, FileText, Moon, RotateCcw, Sun, Sunset, Sunrise } from 'lucide-react';
import { LUMINA_MEDIA } from '../data/luminaProject';
import {
  DEFAULT_3D_HEIGHT_CONFIG,
  evaluateDayNightLighting,
  LIGHTING_PRESET_STOPS,
  LUMINA_A1_FLOORS,
  LUMINA_A1_SIMULATOR_ROOMS,
  type LuminaA1FloorCode,
  type SimulatorRoomHotspot,
} from '../data/lumina3DArchitecture';
import { buildLuminaApartmentScene } from '../three/buildLuminaApartment';
import { LuminaRoomPreviewOverlay } from './LuminaRoomPreviewOverlay';

interface Lumina3DSimulatorSectionProps {
  selectedFloor: LuminaA1FloorCode;
  onSelectFloor: (floor: LuminaA1FloorCode) => void;
  onBookViewing: (room: SimulatorRoomHotspot, floor: LuminaA1FloorCode) => void;
  onOpenIn2DPlanner: (roomId: string) => void;
}

function detectSoftwareWebGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

const DEFAULT_CAMERA_POS = new THREE.Vector3(7.8, 11.2, 11.6);
const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0.0, 0.15, 0.45);

export function Lumina3DSimulatorSection({
  selectedFloor,
  onSelectFloor,
  onBookViewing,
  onOpenIn2DPlanner,
}: Lumina3DSimulatorSectionProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const markerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [activeRoom, setActiveRoom] = useState<SimulatorRoomHotspot | null>(null);
  const [hoveredRoomId, setHoveredRoomId] = useState<string | null>(null);
  const [lightingT, setLightingT] = useState<number>(0.33); // Default Daylight
  const [showMarkers, setShowMarkers] = useState<boolean>(true);
  const [webglReady, setWebglReady] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const lightingTRef = useRef<number>(lightingT);
  const hoveredRoomIdRef = useRef<string | null>(hoveredRoomId);
  const activeRoomIdRef = useRef<string | null>(null);

  const applyLightingRef = useRef<((t: number) => void) | null>(null);
  const applyHighlightsRef = useRef<(() => void) | null>(null);
  const resetCameraRef = useRef<(() => void) | null>(null);

  const lightingState = evaluateDayNightLighting(lightingT);

  useEffect(() => {
    lightingTRef.current = lightingT;
    applyLightingRef.current?.(lightingT);
  }, [lightingT]);

  useEffect(() => {
    hoveredRoomIdRef.current = hoveredRoomId;
    activeRoomIdRef.current = activeRoom?.id ?? null;
    applyHighlightsRef.current?.();
  }, [hoveredRoomId, activeRoom]);

  useEffect(() => {
    const container = viewportRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let gltfOverrideRoot: THREE.Object3D | null = null;

    const isSoftwareGl = detectSoftwareWebGl();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 400);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initLight = evaluateDayNightLighting(lightingTRef.current);
    scene.background = new THREE.Color(initLight.backgroundHex);
    scene.fog = new THREE.Fog(initLight.fogHex, 24, 52);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = initLight.environmentIntensity;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    let userMovedCamera = false;

    function applyDefaultCameraPose(aspect: number) {
      const distScale = aspect < 1 ? Math.min(1.85, 1.05 / Math.max(aspect, 0.45)) : 1;
      const offset = DEFAULT_CAMERA_POS.clone().sub(DEFAULT_CAMERA_TARGET).multiplyScalar(distScale);
      camera.position.copy(DEFAULT_CAMERA_TARGET).add(offset);
    }

    applyDefaultCameraPose(width / height);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.target.copy(DEFAULT_CAMERA_TARGET);
    controls.minDistance = 5.2;
    controls.maxDistance = 28;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minPolarAngle = 0.18;
    controls.update();
    controls.addEventListener('start', () => {
      userMovedCamera = true;
    });

    const hemiLight = new THREE.HemisphereLight(
      initLight.hemiSkyHex,
      initLight.hemiGroundHex,
      initLight.hemiIntensity
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(initLight.sunHex, initLight.sunIntensity);
    sunLight.position.set(...initLight.sunPosition);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 42;
      sunLight.shadow.camera.left = -9;
      sunLight.shadow.camera.right = 9;
      sunLight.shadow.camera.top = 9;
      sunLight.shadow.camera.bottom = -9;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    // Subtle soft ambient ground plane matching theme horizon
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#DFD9CE',
      roughness: 0.96,
      metalness: 0.0,
    });
    const groundMesh = new THREE.Mesh(new THREE.CircleGeometry(36, 48), groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = -0.26;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    const apartment = buildLuminaApartmentScene(isSoftwareGl, DEFAULT_3D_HEIGHT_CONFIG);
    scene.add(apartment.root);

    // Optional architect GLB swap if LUMINA_MEDIA.modelGlbAvailable is true
    if (LUMINA_MEDIA.modelGlbAvailable) {
      const loader = new GLTFLoader();
      loader.load(
        LUMINA_MEDIA.modelGlbPath,
        (gltf) => {
          if (disposed) return;
          gltfOverrideRoot = gltf.scene;
          apartment.root.visible = false;
          scene.add(gltfOverrideRoot);
          requestRender();
        },
        undefined,
        () => {
          // Keep procedural architectural model visible if GLB is unavailable
        }
      );
    }

    // Pre-allocated vector for 3D -> 2D marker screen projection (zero per-frame allocations)
    const projVec = new THREE.Vector3();
    let cachedW = width;
    let cachedH = height;

    function updateProjectedMarkers() {
      for (const room of LUMINA_A1_SIMULATOR_ROOMS) {
        const btn = markerRefs.current.get(room.id);
        if (!btn) continue;
        projVec.set(room.markerWorld.x, room.markerWorld.y, room.markerWorld.z);
        projVec.project(camera);
        const px = (projVec.x * 0.5 + 0.5) * cachedW;
        const py = (-projVec.y * 0.5 + 0.5) * cachedH;
        const outOfBounds =
          projVec.z > 1 || px < 14 || px > cachedW - 14 || py < 14 || py > cachedH - 14;
        if (outOfBounds) {
          btn.style.opacity = '0';
          btn.style.pointerEvents = 'none';
          btn.style.transform = 'translate3d(-9999px, -9999px, 0)';
          continue;
        }
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        btn.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 64);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 64);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const dampingActive = controls.update();
        renderer.render(scene, camera);
        updateProjectedMarkers();

        const done = () => {
          renderBusy = false;
          if ((renderDirty || (!isSoftwareGl && dampingActive)) && !disposed) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    applyLightingRef.current = (t: number) => {
      const s = evaluateDayNightLighting(t);
      (scene.background as THREE.Color).set(s.backgroundHex);
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.set(s.fogHex);
      }
      scene.environmentIntensity = s.environmentIntensity;
      hemiLight.color.set(s.hemiSkyHex);
      hemiLight.groundColor.set(s.hemiGroundHex);
      hemiLight.intensity = s.hemiIntensity;

      sunLight.color.set(s.sunHex);
      sunLight.intensity = s.sunIntensity;
      sunLight.position.set(...s.sunPosition);

      groundMat.color.set(s.isDarkTheme ? '#23201F' : '#DFD9CE');

      for (const pt of apartment.interiorPointLights) {
        pt.intensity = s.interiorLightIntensity;
      }
      apartment.materials.lampShadeEmissive.emissiveIntensity = s.lampEmissiveIntensity;
      apartment.materials.glassPane.emissive.set(s.windowGlowHex);
      apartment.materials.glassPane.emissiveIntensity = s.windowGlowIntensity;

      requestRender();
    };

    applyHighlightsRef.current = () => {
      apartment.setHighlightedRoom(hoveredRoomIdRef.current, activeRoomIdRef.current);
      requestRender();
    };

    resetCameraRef.current = () => {
      userMovedCamera = false;
      applyDefaultCameraPose(cachedW / cachedH);
      controls.target.copy(DEFAULT_CAMERA_TARGET);
      controls.update();
      requestRender();
    };

    controls.addEventListener('change', requestRender);

    // Raycast room floor click & hover inside 3D canvas
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos: { x: number; y: number } | null = null;

    function pickRoomAtClientXY(clientX: number, clientY: number): string | null {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(apartment.roomRaycastTargets, false);
      return (hits[0]?.object.userData?.roomId as string | undefined) ?? null;
    }

    function onPointerDown(e: PointerEvent) {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    }

    function onPointerMove(e: PointerEvent) {
      if (e.buttons !== 0) return;
      const roomId = pickRoomAtClientXY(e.clientX, e.clientY);
      renderer.domElement.style.cursor = roomId ? 'pointer' : 'grab';
      if (roomId !== hoveredRoomIdRef.current) {
        setHoveredRoomId(roomId);
      }
    }

    function onPointerUp(e: PointerEvent) {
      if (!pointerDownPos) return;
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (moved > 6) return;

      const roomId = pickRoomAtClientXY(e.clientX, e.clientY);
      if (roomId) {
        const found = LUMINA_A1_SIMULATOR_ROOMS.find((r) => r.id === roomId);
        if (found) setActiveRoom(found);
      }
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      cachedW = Math.max(container.clientWidth, 320);
      cachedH = Math.max(container.clientHeight, 400);
      camera.aspect = cachedW / cachedH;
      if (!userMovedCamera) {
        applyDefaultCameraPose(camera.aspect);
        controls.target.copy(DEFAULT_CAMERA_TARGET);
        controls.update();
      }
      camera.updateProjectionMatrix();
      renderer.setSize(cachedW, cachedH);
      requestRender();
    });
    resizeObserver.observe(container);

    // Initial render + ready signal
    applyLightingRef.current(lightingTRef.current);
    setWebglReady(true);
    requestRender();

    return () => {
      disposed = true;
      applyLightingRef.current = null;
      applyHighlightsRef.current = null;
      resetCameraRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      groundMesh.geometry.dispose();
      groundMat.dispose();
      apartment.dispose();
      if (gltfOverrideRoot) {
        gltfOverrideRoot.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => m?.dispose());
          }
        });
      }
      envTarget.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  function handleCycleRoom(delta: number) {
    if (!activeRoom) return;
    const idx = LUMINA_A1_SIMULATOR_ROOMS.findIndex((r) => r.id === activeRoom.id);
    if (idx === -1) return;
    const nextIdx =
      (idx + delta + LUMINA_A1_SIMULATOR_ROOMS.length) % LUMINA_A1_SIMULATOR_ROOMS.length;
    setActiveRoom(LUMINA_A1_SIMULATOR_ROOMS[nextIdx]);
  }

  return (
    <section
      id="simulator"
      aria-label="THE LUMINA — A(1) 3D Interactive Apartment Simulator"
      data-simulator-ready={webglReady ? 'true' : 'false'}
      data-lighting-preset={lightingState.nearestPresetId}
      data-selected-floor={selectedFloor}
      className="scroll-mt-20 overflow-x-hidden border-b border-[#231F20]/12 bg-[#EAE7E1]"
    >
      {/* Full-bleed Architectural 3D Dollhouse Viewport */}
      <div className="relative mx-auto max-w-[1440px]">
        <div
          ref={viewportRef}
          data-testid="lumina-3d-viewport"
          className="relative h-[540px] w-full overflow-hidden sm:h-[620px] lg:h-[680px]"
        >
          {webglFailed && (
            <div className="flex h-full w-full items-center justify-center bg-[#F2EFE9] px-6 text-center text-[#231F20]">
              <p className="max-w-md text-base font-medium">
                3D interactive view requires WebGL support. Use the 2D floor plan explorer below to
                inspect every room in THE LUMINA — A(1).
              </p>
            </div>
          )}

          {/* Unified Top Architectural HUD (wraps cleanly on mobile with zero overlap) */}
          <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex flex-wrap items-start justify-between gap-2 sm:top-6 sm:right-6 sm:left-6">
            <div className="flex min-w-0 flex-col gap-2">
              <div className="pointer-events-auto border border-[#231F20]/15 bg-[#FFFFFF]/94 px-3 py-2 text-[#231F20] shadow-sm sm:px-4 sm:py-3">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#176D68] uppercase sm:text-[12px]">
                  Interactive 3D Residence
                </p>
                <h2 className="mt-0.5 font-serif text-lg font-bold tracking-tight text-[#231F20] sm:text-2xl">
                  THE LUMINA — A(1)
                </h2>
                <p className="mt-0.5 text-[12px] font-medium text-[#44403C] sm:text-[13px]">
                  3 BHK · Floor {selectedFloor} · 1,141 sq. ft. Carpet
                </p>
              </div>

              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => resetCameraRef.current?.()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#231F20]/15 bg-[#FFFFFF]/94 px-2.5 py-1.5 text-[12px] font-semibold text-[#231F20] shadow-sm transition-colors hover:border-[#176D68] hover:text-[#176D68] sm:min-h-[38px] sm:px-3 sm:text-[13px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset View</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowMarkers((prev) => !prev)}
                  aria-pressed={showMarkers}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#231F20]/15 bg-[#FFFFFF]/94 px-2.5 py-1.5 text-[12px] font-semibold text-[#231F20] shadow-sm transition-colors hover:border-[#176D68] hover:text-[#176D68] sm:min-h-[38px] sm:px-3 sm:text-[13px]"
                >
                  {showMarkers ? (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{showMarkers ? 'Hide Numbers' : 'Show Numbers'}</span>
                </button>

                <a
                  href="#floor-plan-explorer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#231F20]/15 bg-[#FFFFFF]/94 px-2.5 py-1.5 text-[12px] font-semibold text-[#231F20] shadow-sm transition-colors hover:border-[#176D68] hover:text-[#176D68] sm:min-h-[38px] sm:px-3 sm:text-[13px]"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>CAD Plan</span>
                </a>
              </div>
            </div>

            {/* Floor Selector (Floors 04–12) */}
            <div className="pointer-events-auto flex shrink-0 items-center gap-2 border border-[#231F20]/15 bg-[#FFFFFF]/94 px-3 py-1.5 shadow-sm sm:px-3.5 sm:py-2">
              <label
                htmlFor="simulator-floor-select"
                className="text-[12px] font-semibold tracking-wide text-[#44403C] uppercase sm:text-[13px]"
              >
                Floor
              </label>
              <select
                id="simulator-floor-select"
                value={selectedFloor}
                onChange={(e) => onSelectFloor(e.target.value as LuminaA1FloorCode)}
                className="min-h-[32px] border border-[#231F20]/20 bg-[#F2EFE9] px-2 py-1 text-[13px] font-bold text-[#231F20] tabular-nums focus-visible:outline-2 focus-visible:outline-[#176D68] sm:min-h-[34px] sm:px-2.5 sm:text-[14px]"
              >
                {LUMINA_A1_FLOORS.map((floor) => (
                  <option key={floor} value={floor}>
                    {floor}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 15 Projected Numbered Room Markers (01..15) */}
          {showMarkers && !webglFailed && (
            <div
              data-testid="simulator-room-markers"
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
            >
              {LUMINA_A1_SIMULATOR_ROOMS.map((room) => {
                const isSelected = activeRoom?.id === room.id;
                const isHovered = hoveredRoomId === room.id;
                return (
                  <button
                    key={room.id}
                    ref={(el) => {
                      if (el) markerRefs.current.set(room.id, el);
                      else markerRefs.current.delete(room.id);
                    }}
                    type="button"
                    data-testid={`sim-marker-${room.number}`}
                    aria-label={`${room.number} ${room.name} (${room.dimensionsLabel})`}
                    aria-pressed={isSelected}
                    onMouseEnter={() => setHoveredRoomId(room.id)}
                    onMouseLeave={() =>
                      setHoveredRoomId((prev) => (prev === room.id ? null : prev))
                    }
                    onClick={() => setActiveRoom(room)}
                    className={`group pointer-events-auto absolute top-0 left-0 flex h-8 w-8 items-center justify-center rounded-full border-2 text-[12px] font-bold tabular-nums shadow-md transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ED1C2E] sm:h-9 sm:w-9 sm:text-[13px] ${
                      isSelected || isHovered
                        ? 'z-20 scale-110 border-white bg-[#ED1C2E] text-white'
                        : 'border-white/90 bg-[#231F20]/90 text-white hover:border-white hover:bg-[#ED1C2E]'
                    }`}
                    style={{ opacity: 0 }}
                  >
                    <span>{room.number}</span>
                    <span
                      className={`pointer-events-none absolute bottom-full mb-1.5 whitespace-nowrap border border-white/15 bg-[#231F20] px-2 py-0.5 text-[12px] font-semibold text-white shadow transition-opacity ${
                        isHovered || isSelected
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                      }`}
                    >
                      {room.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Bottom-Center Day-to-Night Real-Time Lighting Slider */}
          <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-10 flex justify-center sm:bottom-6">
            <div className="pointer-events-auto flex w-full max-w-xl flex-col gap-2 border border-[#231F20]/15 bg-[#FFFFFF]/95 px-4 py-3 text-[#231F20] shadow-md">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#231F20]">
                  {lightingState.nearestPresetId === 'morning' && (
                    <Sunrise className="h-4 w-4 text-[#C5A36A]" aria-hidden="true" />
                  )}
                  {lightingState.nearestPresetId === 'daylight' && (
                    <Sun className="h-4 w-4 text-[#C5A36A]" aria-hidden="true" />
                  )}
                  {lightingState.nearestPresetId === 'sunset' && (
                    <Sunset className="h-4 w-4 text-[#ED1C2E]" aria-hidden="true" />
                  )}
                  {lightingState.nearestPresetId === 'night' && (
                    <Moon className="h-4 w-4 text-[#176D68]" aria-hidden="true" />
                  )}
                  <span>Lighting · {lightingState.nearestPresetLabel}</span>
                </div>

                <div
                  role="group"
                  aria-label="Lighting presets"
                  className="flex flex-wrap items-center gap-1"
                >
                  {LIGHTING_PRESET_STOPS.map((preset) => {
                    const isCurrent = lightingState.nearestPresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setLightingT(preset.t)}
                        aria-pressed={isCurrent}
                        className={`px-2 py-1 text-[12px] font-semibold transition-colors ${
                          isCurrent
                            ? 'bg-[#231F20] text-white'
                            : 'text-[#44403C] hover:bg-[#F2EFE9] hover:text-[#231F20]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label htmlFor="day-night-slider" className="sr-only">
                  Day to night lighting time
                </label>
                <input
                  id="day-night-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(lightingT * 100)}
                  onChange={(e) => setLightingT(Number(e.target.value) / 100)}
                  className="h-2 w-full cursor-pointer accent-[#ED1C2E]"
                />
              </div>
            </div>
          </div>

          {/* Immersive Room Preview Overlay */}
          {activeRoom && (
            <LuminaRoomPreviewOverlay
              room={activeRoom}
              selectedFloor={selectedFloor}
              totalRooms={LUMINA_A1_SIMULATOR_ROOMS.length}
              onClose={() => setActiveRoom(null)}
              onPrevious={() => handleCycleRoom(-1)}
              onNext={() => handleCycleRoom(1)}
              onBookViewing={(room, floor) => {
                setActiveRoom(null);
                onBookViewing(room, floor);
              }}
              onOpenIn2DPlanner={(roomId) => {
                setActiveRoom(null);
                onOpenIn2DPlanner(roomId);
              }}
            />
          )}
        </div>

        {/* Clean Quick Room Directory Strip under 3D Viewport */}
        <div className="border-t border-[#231F20]/10 bg-white px-4 py-3 sm:px-6">
          <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0">
            {LUMINA_A1_SIMULATOR_ROOMS.map((room) => {
              const isSelected = activeRoom?.id === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onMouseEnter={() => setHoveredRoomId(room.id)}
                  onMouseLeave={() =>
                    setHoveredRoomId((prev) => (prev === room.id ? null : prev))
                  }
                  onClick={() => setActiveRoom(room)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border px-2.5 py-1.5 text-[13px] font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#ED1C2E] bg-[#ED1C2E] text-white'
                      : 'border-[#231F20]/12 bg-[#F2EFE9]/60 text-[#231F20] hover:border-[#176D68] hover:bg-white'
                  }`}
                >
                  <span
                    className={`tabular-nums ${
                      isSelected ? 'text-white' : 'text-[#ED1C2E]'
                    }`}
                  >
                    {room.number}
                  </span>
                  <span>{room.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
