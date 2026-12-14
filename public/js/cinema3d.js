
import * as THREE from './libs/three.module.js';

export function mountCinema3D(container, options = {}) {

    const {
        occupied = [],
        selected = [],
        onSeatClick = () => {}
    } = options;

    // ==========================================
    // CINEMA CONFIGURATION
    // ==========================================

    const rows = 'ABCDEFGHIJKL'.split('');

    const rowColumns = {
        A: 18, B: 18, C: 18,
        D: 18, E: 18, F: 18,
        G: 18, H: 18, I: 18,
        J: 18, K: 10, L: 10
    };

    const taken = new Set(occupied);
    const chosen = new Set(selected);

    const backendSeats = new Set();

    for (const row of 'ABCDEF') {
        for (let i = 1; i <= 8; i++) {
            backendSeats.add(`${row}${i}`);
        }
    }

    const colors = {
        front: 0x70202c,
        middle: 0x8c2638,
        rear: 0x591824,
        vip: 0x46121e,
        hover: 0xc5ad65,
        selected: 0xffce24,
        booked: 0x29252c,
        wall: 0x302933,
        carpet: 0x29232d
    };

    let hoveredSeat = null;

    const previewSelected = new Set();

    // ==========================================
    // USER INTERFACE
    // ==========================================

    const shell = document.createElement('div');

    shell.className = 'cv3d-shell';

    shell.innerHTML = `
        <canvas class="cv3d-canvas"></canvas>

        <div class="cv3d-top">
            <div class="cv3d-brand">
                <strong>CINEVERSE 3D</strong>
                <small class="cv3d-mode">
                    HALL OVERVIEW
                </small>
            </div>

            <div class="cv3d-actions">
                <button type="button" class="cv3d-reset">
                    See the whole hall
                </button>

                <button type="button" class="cv3d-fullscreen">
                    ⛶ Fullscreen
                </button>
            </div>
        </div>

        <div class="cv3d-instructions">
            Drag to rotate · Scroll to zoom · Click a seat
        </div>

        <div class="cv3d-bottom">
            <div class="cv3d-legend">
                <span>🔴 Available</span>
                <span>🟡 Selected</span>
                <span>⚫ Booked</span>
            </div>

            <div class="cv3d-status"></div>
        </div>
    `;

    container.replaceChildren(shell);

    const canvas = shell.querySelector('canvas');
    const status = shell.querySelector('.cv3d-status');
    const hint = shell.querySelector('.cv3d-instructions');
    const modeLabel = shell.querySelector('.cv3d-mode');

    const fullscreenButton =
        shell.querySelector('.cv3d-fullscreen');

    // ==========================================
    // RENDERER
    // ==========================================

    let renderer;

    try {

        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            powerPreference: 'high-performance'
        });

    } catch (error) {

        console.error(error);

        hint.textContent = '3D unavailable. Use the 2D Map.';

        return {
            available: false,
            resize() {},
            updateSeatState() {},
            previewSeat() {},
            dispose() {
                shell.remove();
            }
        };
    }

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.5)
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = 1.3;

    // ==========================================
    // SCENE AND CAMERA
    // ==========================================

    const scene = new THREE.Scene();

    scene.background = new THREE.Color(0x0b080d);

    const camera = new THREE.PerspectiveCamera(
        55, 1, 0.05, 200
    );

    const spacing = 0.88;
    const aisle = 1.15;
    const pitch = 1.42;
    const rise = 0.34;

    const firstZ = 6.2;

    const lastZ =
        firstZ + (rows.length - 1) * pitch;

    const topY =
        (rows.length - 1) * rise;

    const width = 21.5;
    const depth = lastZ + 2.8;
    const half = width / 2;
    const wallH = 9.2;

    const screenW = 15.8;
    const screenH = 6.2;

    const screenCenter =
        new THREE.Vector3(0, 4.8, 0.42);

    // ==========================================
    // MATERIALS
    // ==========================================

    function material(color, roughness = 0.85) {

        return new THREE.MeshStandardMaterial({
            color,
            roughness,
            metalness: 0
        });
    }

    const carpet = material(colors.carpet);

    const wallMaterial = material(colors.wall);

    const panelMaterial = material(0x413640);

    const curtainMaterial = material(0x4e0d1c);

    const blackMaterial = material(0x100e13);

    const lightMaterial =
        new THREE.MeshBasicMaterial({
            color: 0xe5b77e
        });

    const screenMaterial =
        new THREE.MeshBasicMaterial({
            color: 0xc2c7d1
        });

    const doorMaterial = material(0x34434a, 0.6);

    const trimMaterial =
        new THREE.MeshStandardMaterial({
            color: 0x87929b,
            roughness: 0.4,
            metalness: 0.45
        });

    const speakerMaterial = material(0x181a20);

    const ledMaterial =
        new THREE.MeshBasicMaterial({
            color: 0xffd69c
        });

    // ==========================================
    // EXIT SIGN TEXTURE
    // ==========================================

    const exitCanvas = document.createElement('canvas');

    exitCanvas.width = 512;
    exitCanvas.height = 160;

    const exitContext = exitCanvas.getContext('2d');

    exitContext.fillStyle = '#087d46';

    exitContext.fillRect(0, 0, 512, 160);

    exitContext.strokeStyle = '#d5ffe5';

    exitContext.lineWidth = 8;

    exitContext.strokeRect(8, 8, 496, 144);

    exitContext.fillStyle = '#ffffff';

    exitContext.font = 'bold 100px Arial';

    exitContext.textAlign = 'center';

    exitContext.textBaseline = 'middle';

    exitContext.fillText('EXIT', 256, 82);

    const exitTexture =
        new THREE.CanvasTexture(exitCanvas);

    exitTexture.colorSpace = THREE.SRGBColorSpace;

    const exitSignMaterial =
        new THREE.MeshBasicMaterial({
            map: exitTexture,
            toneMapped: false
        });

    const geometryCache = new Map();

    function box(parent, w, h, d, x, y, z, mat) {

        const key = `${w},${h},${d}`;

        if (!geometryCache.has(key)) {

            geometryCache.set(
                key,
                new THREE.BoxGeometry(w, h, d)
            );
        }

        const mesh = new THREE.Mesh(
            geometryCache.get(key),
            mat
        );

        mesh.position.set(x, y, z);

        parent.add(mesh);

        return mesh;
    }

    // ==========================================
    // ROUNDED SEAT GEOMETRY
    // ==========================================

    function roundedGeometry(w, h, d, radius = 0.06) {

        const r = Math.min(
            radius, w / 2, h / 2
        );

        const a = w / 2 - r;
        const b = h / 2 - r;

        const shape = new THREE.Shape();

        shape.moveTo(-a, -b - r);

        shape.lineTo(a, -b - r);

        shape.quadraticCurveTo(
            a + r, -b - r, a + r, -b
        );

        shape.lineTo(a + r, b);

        shape.quadraticCurveTo(
            a + r, b + r, a, b + r
        );

        shape.lineTo(-a, b + r);

        shape.quadraticCurveTo(
            -a - r, b + r, -a - r, b
        );

        shape.lineTo(-a - r, -b);

        shape.quadraticCurveTo(
            -a - r, -b - r, -a, -b - r
        );

        const geometry = new THREE.ExtrudeGeometry(
            shape,
            {
                depth: d,
                bevelEnabled: true,
                bevelThickness: 0.025,
                bevelSize: 0.025,
                bevelSegments: 2,
                curveSegments: 5,
                steps: 1
            }
        );

        geometry.translate(0, 0, -d / 2);

        return geometry;
    }

    // ==========================================
    // CINEMA ARCHITECTURE
    // ==========================================

    const leftWall = new THREE.Group();

    const rightWall = new THREE.Group();

    const backWall = new THREE.Group();

    const frontWall = new THREE.Group();

    const roof = new THREE.Group();

    scene.add(
        leftWall,
        rightWall,
        backWall,
        frontWall,
        roof
    );

    // Main floor

    box(
        scene,
        width, 0.25, depth,
        0, -0.125, depth / 2,
        carpet
    );

    // Front wall

    box(
        frontWall,
        width, wallH, 0.25,
        0, wallH / 2, 0,
        wallMaterial
    );

    // Left wall

    box(
        leftWall,
        0.25, wallH, depth,
        -half, wallH / 2, depth / 2,
        wallMaterial
    );

    // Right wall

    box(
        rightWall,
        0.25, wallH, depth,
        half, wallH / 2, depth / 2,
        wallMaterial
    );

    // Back wall

    box(
        backWall,
        width, wallH, 0.25,
        0, wallH / 2, depth,
        wallMaterial
    );

    // Ceiling

    box(
        roof,
        width, 0.25, depth,
        0, wallH, depth / 2,
        blackMaterial
    );

    // ==========================================
    // CINEMA SCREEN
    // ==========================================

    box(
        frontWall,
        screenW + 0.45,
        screenH + 0.45,
        0.2,
        0, screenCenter.y, 0.25,
        blackMaterial
    );

    const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(
            screenW,
            screenH
        ),
        screenMaterial
    );

    screen.position.copy(screenCenter);

    frontWall.add(screen);

    // Stage

    box(
        scene,
        width * 0.86, 0.3, 3.4,
        0, 0.15, 2,
        carpet
    );

    // ==========================================
    // DARK RED CURTAINS
    // ==========================================

    for (
        let x = -screenW / 2 - 0.8;
        x <= screenW / 2 + 0.8;
        x += 0.19
    ) {

        box(
            frontWall,
            0.16, 0.65, 0.24,
            x,
            screenCenter.y + screenH / 2 + 0.45,
            0.5,
            curtainMaterial
        );
    }

    for (const side of [-1, 1]) {

        for (let i = 0; i < 8; i++) {

            box(
                frontWall,
                0.15,
                screenH + 1.1,
                0.3,
                side * (
                    screenW / 2 + 0.3 + i * 0.17
                ),
                screenCenter.y,
                0.5,
                curtainMaterial
            );
        }
    }

    // ==========================================
    // IMPROVED CINEMATIC LIGHTING
    // ==========================================

    scene.add(
        new THREE.HemisphereLight(
            0xd4c9d4,
            0x786470,
            2.0
        )
    );

    const mainLight =
        new THREE.DirectionalLight(
            0xffe4d6,
            1.8
        );

    mainLight.position.set(
        -6,
        wallH + 4,
        depth * 0.6
    );

    scene.add(mainLight);

    // Fill lighting

    const fillLight =
        new THREE.DirectionalLight(
            0xdce8ff,
            0.85
        );

    fillLight.position.set(
        7, 8, -5
    );

    scene.add(fillLight);

    // Ambient lighting

    const ambient =
        new THREE.AmbientLight(
            0xffe5de,
            0.35
        );

    scene.add(ambient);

    // Screen lighting

    const screenLight =
        new THREE.PointLight(
            0xc6d8ff,
            85,
            30
        );

    screenLight.position.set(
        0,
        screenCenter.y,
        1.5
    );

    scene.add(screenLight);

    // ==========================================
    // EXIT DOORS AND WALL DETAILS
    // ==========================================

    for (const side of [-1, 1]) {

        const parent =
            side === -1
                ? leftWall
                : rightWall;

        const door = new THREE.Group();

        door.position.set(
            side * (half - 0.15),
            0,
            2.1
        );

        door.rotation.y =
            -side * Math.PI / 2;

        parent.add(door);

        // Door frame

        box(
            door,
            1.85, 2.85, 0.12,
            0, 1.425, 0.06,
            blackMaterial
        );

        // Door body

        box(
            door,
            1.62, 2.60, 0.12,
            0, 1.30, 0.15,
            doorMaterial
        );

        // Center division

        box(
            door,
            0.045, 2.60, 0.045,
            0, 1.30, 0.23,
            blackMaterial
        );

        // Metallic emergency push bars

        for (const x of [-0.4, 0.4]) {

            box(
                door,
                0.61, 0.085, 0.085,
                x, 1.05, 0.25,
                trimMaterial
            );
        }

        // EXIT sign frame

        box(
            door,
            1.2, 0.43, 0.14,
            0, 3.16, 0.10,
            blackMaterial
        );

        // Illuminated EXIT sign

        const sign = new THREE.Mesh(
            new THREE.PlaneGeometry(
                1.1,
                0.34
            ),
            exitSignMaterial
        );

        sign.position.set(
            0, 3.16, 0.18
        );

        door.add(sign);

        // ======================================
        // ACOUSTIC WALL PANELS
        // ======================================

        for (
            let z = 6.6;
            z < depth - 1;
            z += 3.6
        ) {

            box(
                parent,
                0.08,
                wallH * 0.76,
                3.1,
                side * (half - 0.18),
                wallH * 0.47,
                z,
                panelMaterial
            );

            // Decorative wall lights

            box(
                parent,
                0.12,
                0.65,
                0.22,
                side * (half - 0.27),
                4.8,
                z,
                lightMaterial
            );

            // Acoustic panel metallic trim

            box(
                parent,
                0.09,
                0.045,
                3.0,
                side * (half - 0.24),
                1.0,
                z,
                trimMaterial
            );

            // Cinema speakers

            if (z < depth - 3) {

                box(
                    parent,
                    0.30, 0.72, 0.44,
                    side * (half - 0.36),
                    6.1,
                    z,
                    speakerMaterial
                );

                box(
                    parent,
                    0.035, 0.60, 0.34,
                    side * (half - 0.53),
                    6.1,
                    z,
                    blackMaterial
                );
            }
        }

        // Wall LED strips

        box(
            parent,
            0.06,
            0.055,
            depth - 0.8,
            side * (half - 0.29),
            7.9,
            depth / 2,
            ledMaterial
        );
    }

    // ==========================================
    // WALL LIGHT SOURCES
    // ==========================================

    for (const side of [-1, 1]) {

        const lamp =
            new THREE.PointLight(
                0xffd1a0,
                45,
                22
            );

        lamp.position.set(
            side * (half - 1),
            5,
            depth * 0.55
        );

        scene.add(lamp);
    }

    // ==========================================
    // CEILING LIGHTS
    // ==========================================

    for (
        let z = 3;
        z < depth;
        z += 3.4
    ) {

        for (
            const x of [
                -half * 0.55,
                half * 0.55
            ]
        ) {

            box(
                roof,
                0.36,
                0.05,
                0.36,
                x,
                wallH - 0.15,
                z,
                lightMaterial
            );
        }
    }

    // ==========================================
    // BUILD 200 SEAT POSITIONS
    // ==========================================

    const seats = [];

    const byId = new Map();

    rows.forEach((row, rowIndex) => {

        const count = rowColumns[row];

        const isVIP = rowIndex >= 10;

        const z =
            firstZ + rowIndex * pitch;

        const y =
            rowIndex * rise;

        const seatSpacing =
            isVIP ? 1.28 : spacing;

        const cuts =
            isVIP ? [2, 8] : [4, 14];

        const rowWidth =
            count * seatSpacing + 2 * aisle;

        // Raised floor

        box(
            scene,
            width - 0.4,
            y + 0.12,
            pitch,
            0,
            (y - 0.12) / 2,
            z,
            carpet
        );

        // Improved LED staircase lighting

        cuts.forEach((cut, index) => {

            const x =
                -rowWidth / 2 +
                cut * seatSpacing +
                index * aisle +
                aisle / 2;

            box(
                scene,
                0.88,
                0.025,
                0.075,
                x,
                y + 0.02,
                z - 0.65,
                ledMaterial
            );
        });

        for (let col = 0; col < count; col++) {

            const id = `${row}${col + 1}`;

            const x =
                -rowWidth / 2 +
                (col + 0.5) * seatSpacing +
                cuts.filter(
                    cut => col >= cut
                ).length * aisle;

            let color;

            if (isVIP) {

                color = colors.vip;

            } else if (rowIndex < 3) {

                color = colors.front;

            } else if (rowIndex < 7) {

                color = colors.middle;

            } else {

                color = colors.rear;
            }

            const seat = {
                id,
                x,
                y,
                z,
                color,
                isVIP,
                index: seats.length
            };

            seats.push(seat);

            byId.set(id, seat);
        }
    });

    // ==========================================
    // INSTANCED MESHES
    // ==========================================

    const seatMaterial =
        material(0xffffff, 0.9);

    const seatMeshes = [];

    const coloredMeshes = [];

    const dummy = new THREE.Object3D();

    function createSeatPart(
        geometry,
        offset,
        mat,
        colored = true,
        rotationX = 0
    ) {

        const mesh =
            new THREE.InstancedMesh(
                geometry,
                mat,
                seats.length
            );

        seats.forEach((seat, index) => {

            const scale =
                seat.isVIP ? 1.18 : 1;

            dummy.position.set(
                seat.x + offset[0] * scale,
                seat.y + offset[1],
                seat.z + offset[2]
            );

            dummy.rotation.set(
                rotationX,
                0,
                0
            );

            dummy.scale.set(
                scale,
                1,
                1
            );

            dummy.updateMatrix();

            mesh.setMatrixAt(
                index,
                dummy.matrix
            );

            if (colored) {

                mesh.setColorAt(
                    index,
                    new THREE.Color(
                        seat.color
                    )
                );
            }
        });

        mesh.instanceMatrix.needsUpdate = true;

        if (mesh.instanceColor) {

            mesh.instanceColor.needsUpdate = true;
        }

        mesh.computeBoundingSphere();

        scene.add(mesh);

        seatMeshes.push(mesh);

        if (colored) {

            coloredMeshes.push(mesh);
        }

        return mesh;
    }

    // Backrest

    createSeatPart(
        roundedGeometry(
            0.65, 0.72, 0.17
        ),
        [0, 0.79, 0.25],
        seatMaterial,
        true,
        -0.1
    );

    // Headrest

    createSeatPart(
        roundedGeometry(
            0.59, 0.20, 0.12
        ),
        [0, 1.04, 0.14],
        seatMaterial
    );

    // Seat cushion

    createSeatPart(
        roundedGeometry(
            0.65, 0.19, 0.58
        ),
        [0, 0.4, -0.03],
        seatMaterial
    );

    // Seat base

    createSeatPart(
        new THREE.BoxGeometry(
            0.46, 0.31, 0.45
        ),
        [0, 0.16, 0.04],
        blackMaterial,
        false
    );

    // Left and right armrests

    for (const side of [-1, 1]) {

        createSeatPart(
            roundedGeometry(
                0.13, 0.15, 0.59
            ),
            [side * 0.38, 0.57, -0.02],
            seatMaterial
        );

        createSeatPart(
            new THREE.BoxGeometry(
                0.1, 0.36, 0.38
            ),
            [side * 0.38, 0.25, 0],
            blackMaterial,
            false
        );
    }

    // ==========================================
    // BOOKING SYNCHRONIZATION
    // ==========================================

    function refreshSeatColors() {

        const color = new THREE.Color();

        seats.forEach((seat, index) => {

            if (taken.has(seat.id)) {

                color.setHex(
                    colors.booked
                );

            } else if (
                chosen.has(seat.id) ||
                previewSelected.has(seat.id)
            ) {

                color.setHex(
                    colors.selected
                );

            } else if (
                hoveredSeat === seat.id
            ) {

                color.setHex(
                    colors.hover
                );

            } else {

                color.setHex(
                    seat.color
                );
            }

            for (const mesh of coloredMeshes) {

                mesh.setColorAt(
                    index,
                    color
                );
            }
        });

        for (const mesh of coloredMeshes) {

            mesh.instanceColor.needsUpdate = true;
        }
    }

    function updateSeatState(data = {}) {

        if (data.occupied !== undefined) {

            taken.clear();

            for (const id of data.occupied) {

                taken.add(id);

                previewSelected.delete(id);
            }
        }

        if (data.selected !== undefined) {

            chosen.clear();

            for (const id of data.selected) {

                chosen.add(id);
            }

            if (chosen.size === 0) {

                previewSelected.clear();
            }
        }

        refreshSeatColors();

        const bookedSelection =
            [...chosen].sort().join(', ') ||
            'None';

        const previewSelection =
            [...previewSelected].sort().join(', ');

        status.textContent =
            `Selected: ${bookedSelection}` +
            (
                previewSelection
                    ? ` | Preview: ${previewSelection}`
                    : ''
            );
    }

    updateSeatState({
        occupied,
        selected
    });

    // ==========================================
    // ORIGINAL CAMERA ANGLE
    // ==========================================

    const target = new THREE.Vector3(
        0,
        topY * 0.5 + 1.4,
        depth * 0.48
    );

    const originalYaw = 0.32;

    const originalPitch = 0.72;

    function fittedRadius() {

        const verticalFov =
            THREE.MathUtils.degToRad(
                camera.fov
            );

        const horizontalFov =
            2 * Math.atan(
                Math.tan(verticalFov / 2) *
                camera.aspect
            );

        const minFov = Math.min(
            verticalFov,
            horizontalFov
        );

        const bounds =
            Math.hypot(
                width,
                depth,
                wallH
            ) / 2;

        return bounds /
            Math.sin(minFov / 2) * 1.04;
    }

    // Approximately 10% larger overview.
    // Geometry and original camera angles unchanged.

    function overviewRadius() {

        return fittedRadius() / 1.20;
    }

    let orbitYaw = originalYaw;

    let orbitPitch = originalPitch;

    let radius = overviewRadius();

    let mode = 'hall';

    let transition = null;

    let focus = null;

    let lookYaw = 0;

    let lookPitch = 0;

    function orbitPose() {

        return new THREE.Vector3(

            target.x +
            radius *
            Math.sin(orbitYaw) *
            Math.cos(orbitPitch),

            target.y +
            radius *
            Math.sin(orbitPitch),

            target.z +
            radius *
            Math.cos(orbitYaw) *
            Math.cos(orbitPitch)
        );
    }

    camera.position.copy(
        orbitPose()
    );

    camera.lookAt(target);

    // ==========================================
    // FIRST PERSON LOOK CONTROLS
    // ==========================================

    function setLook() {

        const direction = new THREE.Vector3(

            Math.sin(lookYaw) *
            Math.cos(lookPitch),

            Math.sin(lookPitch),

            -Math.cos(lookYaw) *
            Math.cos(lookPitch)
        );

        camera.lookAt(
            camera.position.clone().add(
                direction
            )
        );
    }

    // ==========================================
    // PROFESSIONAL CAMERA TRANSITION
    // ==========================================

    const tempCamera =
        new THREE.PerspectiveCamera();

    function easeInOut(t) {

        return t * t * t *
            (t * (t * 6 - 15) + 10);
    }

    function tween(position, look, nextMode) {

        const start =
            camera.position.clone();

        const end =
            position.clone();

        tempCamera.position.copy(end);

        tempCamera.lookAt(look);

        const endQuaternion =
            tempCamera.quaternion.clone();

        const distance =
            start.distanceTo(end);

        const lift = Math.min(
            3.0,
            distance * 0.12
        );

        const control1 =
            start.clone().lerp(
                end,
                0.30
            );

        const control2 =
            start.clone().lerp(
                end,
                0.76
            );

        control1.y += lift;

        control2.y += lift * 0.65;

        const curve =
            new THREE.CubicBezierCurve3(
                start,
                control1,
                control2,
                end
            );

        transition = {

            start: performance.now(),

            duration: THREE.MathUtils.clamp(
                900 + distance * 32,
                1400,
                2400
            ),

            curve,

            fromQuaternion:
                camera.quaternion.clone(),

            toQuaternion:
                endQuaternion,

            nextMode
        };

        mode = 'moving';

        roof.visible = false;

        leftWall.visible = false;

        rightWall.visible = false;

        backWall.visible = false;

        frontWall.visible = true;
    }

    // ==========================================
    // MOVE TO SEAT POV
    // ==========================================

    function preview(id) {

        const seat = byId.get(id);

        if (!seat) return;

        focus = id;

        const eye = new THREE.Vector3(
            seat.x,
            seat.y + 1.34,
            seat.z - 0.14
        );

        const direction =
            screenCenter.clone()
                .sub(eye)
                .normalize();

        lookYaw = Math.atan2(
            direction.x,
            -direction.z
        );

        lookPitch = Math.asin(
            direction.y
        );

        modeLabel.textContent =
            `VIEW FROM ${id}`;

        hint.textContent =
            backendSeats.has(id)

                ? 'Drag to look around 360°'

                : 'Preview only · Booking not enabled for this seat yet';

        tween(
            eye,
            screenCenter,
            'seat'
        );
    }

    // ==========================================
    // RETURN TO ORIGINAL OVERVIEW
    // ==========================================

    function overview() {

        focus = null;

        orbitYaw = originalYaw;

        orbitPitch = originalPitch;

        radius = overviewRadius();

        modeLabel.textContent =
            'HALL OVERVIEW';

        hint.textContent =
            'Drag to rotate · Scroll to zoom · Click a seat';

        tween(
            orbitPose(),
            target,
            'hall'
        );
    }

    shell.querySelector('.cv3d-reset')
        .addEventListener(
            'click',
            overview
        );

    // ==========================================
    // FULLSCREEN MODE
    // ==========================================

    fullscreenButton.addEventListener(
        'click',
        async () => {

            try {

                if (
                    document.fullscreenElement === shell
                ) {

                    await document.exitFullscreen();

                } else {

                    await shell.requestFullscreen();
                }

            } catch (error) {

                console.error(error);

                hint.textContent =
                    'Fullscreen is unavailable in this browser.';
            }
        }
    );

    function fullscreenChanged() {

        fullscreenButton.textContent =

            document.fullscreenElement === shell

                ? '⛶ Exit fullscreen'

                : '⛶ Fullscreen';

        resize();
    }

    document.addEventListener(
        'fullscreenchange',
        fullscreenChanged
    );

    // ==========================================
    // SEAT CLICK DETECTION
    // ==========================================

    const raycaster =
        new THREE.Raycaster();

    const mouse =
        new THREE.Vector2();

    function getSeatUnderMouse(event) {

        const rect =
            canvas.getBoundingClientRect();

        mouse.set(

            ((event.clientX - rect.left) /
                rect.width) * 2 - 1,

            -((event.clientY - rect.top) /
                rect.height) * 2 + 1
        );

        raycaster.setFromCamera(
            mouse,
            camera
        );

        const hits =
            raycaster.intersectObjects(
                seatMeshes,
                false
            );

        if (!hits.length) return null;

        const index =
            hits[0].instanceId;

        if (index === undefined) return null;

        return seats[index] || null;
    }

    // ==========================================
    // HOVER EFFECT
    // ==========================================

    function clearHover() {

        if (hoveredSeat === null) return;

        hoveredSeat = null;

        refreshSeatColors();
    }

    canvas.addEventListener(
        'pointermove',
        event => {

            if (
                mode !== 'hall' ||
                drag
            ) {

                clearHover();

                return;
            }

            const seat =
                getSeatUnderMouse(event);

            const nextSeat =
                seat && !taken.has(seat.id)

                    ? seat.id

                    : null;

            if (
                hoveredSeat !== nextSeat
            ) {

                hoveredSeat = nextSeat;

                refreshSeatColors();
            }

            canvas.style.cursor = seat

                ? taken.has(seat.id)

                    ? 'not-allowed'

                    : 'pointer'

                : 'grab';
        }
    );

    canvas.addEventListener(
        'pointerleave',
        () => {

            clearHover();

            canvas.style.cursor = 'grab';
        }
    );

    canvas.addEventListener(
        'pointerdown',
        clearHover
    );

    // ==========================================
    // SELECT SEAT
    // ==========================================

    function pick(event) {

        if (mode !== 'hall') return;

        const seat =
            getSeatUnderMouse(event);

        if (!seat) return;

        if (taken.has(seat.id)) {

            hint.textContent =
                `Seat ${seat.id} is already booked.`;

            return;
        }

        clearHover();

        // Temporary selection for new seats.

        if (!backendSeats.has(seat.id)) {

            if (previewSelected.has(seat.id)) {

                previewSelected.delete(
                    seat.id
                );

            } else {

                previewSelected.add(
                    seat.id
                );
            }

            updateSeatState();

            if (previewSelected.has(seat.id)) {

                preview(seat.id);
            }

            return;
        }

        // Existing booking system.

        onSeatClick(seat.id);

        refreshSeatColors();

        if (chosen.has(seat.id)) {

            preview(seat.id);
        }
    }

    // ==========================================
    // ORIGINAL MOUSE AND TOUCH CONTROLS
    // ==========================================

    let drag = null;

    canvas.addEventListener(
        'pointerdown',
        event => {

            if (event.button !== 0) return;

            if (mode === 'moving') {

                if (
                    transition?.nextMode !== 'seat'
                ) {

                    return;
                }

                const progress =
                    (
                        performance.now() -
                        transition.start
                    ) / transition.duration;

                if (progress < 0.85) return;

                camera.position.copy(
                    transition.curve.getPoint(1)
                );

                camera.quaternion.copy(
                    transition.toQuaternion
                );

                transition = null;

                mode = 'seat';
            }

            drag = {

                x: event.clientX,

                y: event.clientY,

                travel: 0,

                id: event.pointerId
            };

            canvas.setPointerCapture(
                event.pointerId
            );

            canvas.style.cursor = 'grabbing';
        }
    );

    canvas.addEventListener(
        'pointermove',
        event => {

            if (
                !drag ||
                drag.id !== event.pointerId
            ) {

                return;
            }

            const dx =
                event.clientX - drag.x;

            const dy =
                event.clientY - drag.y;

            drag.travel += Math.hypot(
                dx,
                dy
            );

            drag.x = event.clientX;

            drag.y = event.clientY;

            if (mode === 'seat') {

                lookYaw -= dx * 0.004;

                lookPitch =
                    THREE.MathUtils.clamp(
                        lookPitch + dy * 0.004,
                        -1.5,
                        1.5
                    );

                setLook();

            } else if (mode === 'hall') {

                orbitYaw -= dx * 0.005;

                orbitPitch =
                    THREE.MathUtils.clamp(
                        orbitPitch + dy * 0.005,
                        0.30,
                        1.40
                    );

                camera.position.copy(
                    orbitPose()
                );

                camera.lookAt(target);
            }
        }
    );

    canvas.addEventListener(
        'pointerup',
        event => {

            if (!drag) return;

            const click =
                drag.travel < 5;

            drag = null;

            canvas.style.cursor = 'grab';

            if (click) {

                pick(event);
            }
        }
    );

    canvas.addEventListener(
        'pointercancel',
        () => {

            drag = null;

            canvas.style.cursor = 'grab';
        }
    );

    // ==========================================
    // ORIGINAL ZOOM CONTROLS
    // ==========================================

    canvas.addEventListener(
        'wheel',
        event => {

            event.preventDefault();

            if (mode !== 'hall') return;

            radius =
                THREE.MathUtils.clamp(

                    radius + event.deltaY * 0.018,

                    fittedRadius() * 0.48,

                    fittedRadius() * 1.65
                );

            camera.position.copy(
                orbitPose()
            );

            camera.lookAt(target);
        },
        {
            passive: false
        }
    );

    // ==========================================
    // RESPONSIVE CANVAS
    // ==========================================

    function resize() {

        const w = shell.clientWidth;

        const h = shell.clientHeight;

        if (!w || !h) return;

        camera.aspect = w / h;

        camera.updateProjectionMatrix();

        renderer.setSize(
            w,
            h,
            false
        );

        if (mode === 'hall') {

            radius = overviewRadius();

            camera.position.copy(
                orbitPose()
            );

            camera.lookAt(target);
        }
    }

    const observer =
        new ResizeObserver(resize);

    observer.observe(shell);

    resize();

    // ==========================================
    // ORIGINAL DYNAMIC WALL VISIBILITY
    // UNCHANGED AS REQUESTED
    // ==========================================

    function updateWalls() {

        if (mode === 'seat') {

            leftWall.visible = true;

            rightWall.visible = true;

            backWall.visible = true;

            frontWall.visible = true;

            roof.visible = true;

            return;
        }

        if (mode === 'moving') return;

        roof.visible = false;

        leftWall.visible =
            camera.position.x > 0;

        rightWall.visible =
            camera.position.x < 0;

        backWall.visible =
            camera.position.z < depth / 2;

        frontWall.visible =
            camera.position.z > 0;
    }

    // ==========================================
    // ANIMATION LOOP
    // ==========================================

    let frame;

    let disposed = false;

    function animate(now) {

        if (disposed) return;

        frame =
            requestAnimationFrame(animate);

        if (transition) {

            const t = Math.min(

                1,

                Math.max(
                    0,
                    (
                        now -
                        transition.start
                    ) / transition.duration
                )
            );

            const smooth =
                easeInOut(t);

            transition.curve.getPoint(
                smooth,
                camera.position
            );

            camera.quaternion.slerpQuaternions(

                transition.fromQuaternion,

                transition.toQuaternion,

                smooth
            );

            if (t >= 1) {

                mode = transition.nextMode;

                transition = null;
            }
        }

        updateWalls();

        if (
            !shell.hidden &&
            shell.getClientRects().length
        ) {

            renderer.render(
                scene,
                camera
            );
        }
    }

    frame =
        requestAnimationFrame(animate);

    // ==========================================
    // CLEANUP
    // ==========================================

    return {

        available: true,

        resize,

        updateSeatState,

        previewSeat: preview,

        dispose() {

            disposed = true;

            cancelAnimationFrame(frame);

            observer.disconnect();

            document.removeEventListener(
                'fullscreenchange',
                fullscreenChanged
            );

            if (
                document.fullscreenElement === shell
            ) {

                document.exitFullscreen()
                    .catch(() => {});
            }

            const materials =
                new Set();

            const geometries =
                new Set();

            scene.traverse(object => {

                if (object.material) {

                    materials.add(
                        object.material
                    );
                }

                if (object.geometry) {

                    geometries.add(
                        object.geometry
                    );
                }

                if (object.isInstancedMesh) {

                    object.dispose();
                }
            });

            exitTexture.dispose();

            materials.forEach(
                mat => mat.dispose()
            );

            geometries.forEach(
                geo => geo.dispose()
            );

            renderer.dispose();

            shell.remove();
        }
    };
}
