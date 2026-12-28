import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { SearchMap } from "./CameraJourney";
import { clamp01 } from "./scroll";

/*
 * Scroll'a bağlı kamera yolculuğu. Teknik pmndrs/examples "camera-scroll"
 * örneğinden (MIT, © Poimandres) uyarlandı: scroll ilerlemesi kamerayı yumuşakça
 * sürer, nesneler süzülür ve üzerine gelince renk alır. Örnekteki .glb modeli
 * yerine sahne burada koddan üretilir.
 */

const INK = new THREE.Color("#11100e");
const GREEN = new THREE.Color("#13612f");
const SIGNAL = "#3ddc84";
const SURFACE = "#f4f2ee";

// Bölüm nesneleri: soldaki nesnenin metni sağda, sağdakinin metni solda.
const SCHEMA_AT = new THREE.Vector3(-1.9, 0.2, 0); //    01 Backend (JSON Schema)
const DB_AT = new THREE.Vector3(3.0, -0.4, -11); //       02 Veri ve kuyruklar
const CLOUD_AT = new THREE.Vector3(-2.4, 0.3, -22); //   03 AI & Search
const BOXES_AT = new THREE.Vector3(2.8, 0, -33); //       04 Test ve yayına alma
const DOCKER_AT = new THREE.Vector3(-1.75, -0.3, -44); // 05 Docker
const RINGS_AT = new THREE.Vector3(2.8, 0.2, -55); //   06 Açık kaynak

/**
 * Kamera kadrajları. `hold` aralığında kamera o kadrajda (hafifçe ilerleyerek) durur,
 * aralar yumuşak geçişle gezilir. `frame` geniş ekrandaki bakış noktası; dikey ekranda
 * kamera nesnenin kendisine (`focus`) bakar ve biraz geri çekilir.
 */
const TARGETS = [SCHEMA_AT, DB_AT, CLOUD_AT, BOXES_AT, DOCKER_AT, RINGS_AT];
const N = TARGETS.length + 1;
const SHOTS = [
  {
    hold: [0, 0.1] as [number, number],
    pos: new THREE.Vector3(0, 0.4, 18.5),
    frame: new THREE.Vector3(0, 0, 0),
    focus: new THREE.Vector3(0, 0, 0),
  },
  ...TARGETS.map((at, k) => {
    const i = k + 1;
    // Kamera nesneden metin tarafına kayar; schema paneli geniş olduğu için daha az.
    const fx = at === SCHEMA_AT ? at.x + 1.75 : at.x < 0 ? at.x + 2.3 : at.x - 1.9;
    return {
      hold: [i / N + 0.035, i === N - 1 ? 1 : (i + 1) / N - 0.04] as [number, number],
      pos: new THREE.Vector3(fx, 0.75, at.z + 7.5),
      frame: new THREE.Vector3(fx, 0.2, at.z),
      focus: at.clone(),
    };
  }),
];

const smoothstep = (t: number) => t * t * (3 - 2 * t);
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

/** Kadrajın p anındaki kamera konumu ve bakış noktası; portrait 0 (yatay) … 1 (dikey). */
function shotAt(p: number, portrait: number, pos: THREE.Vector3, look: THREE.Vector3) {
  const place = (i: number, drift: number, outPos: THREE.Vector3, outLook: THREE.Vector3) => {
    const shot = SHOTS[i];
    outLook.lerpVectors(shot.frame, shot.focus, portrait);
    outPos.copy(shot.pos);
    outPos.x += outLook.x - shot.frame.x;
    outPos.z += portrait * 3 - drift * 0.9;
    // Dikey ekranda metin kartı altta: nesneyi ekranın üst yarısına al.
    if (i > 0) outLook.y -= portrait * 0.9;
  };
  for (let i = 0; i < SHOTS.length; i++) {
    const [h0, h1] = SHOTS[i].hold;
    if (p <= h1) {
      if (p >= h0 || i === 0) return place(i, (p - h0) / (h1 - h0 || 1), pos, look);
      // Önceki kadrajdan bu kadraja geçiş; ortada hafifçe yükselen bir yay.
      const prevEnd = SHOTS[i - 1].hold[1];
      const raw = (p - prevEnd) / (h0 - prevEnd);
      const t = smoothstep(raw);
      place(i - 1, 1, pos, look);
      place(i, 0, _a, _b);
      pos.lerp(_a, t);
      look.lerp(_b, t);
      pos.y += Math.sin(Math.PI * raw) * 0.9;
      return;
    }
  }
  place(SHOTS.length - 1, 1, pos, look);
}

type Progress = RefObject<number>;

// Paralaks yalnızca fareyle: dokunmatikte parmağın değdiği yer "imleç" sayılır ve
// her dokunuşta kamera o noktaya sıçrar.
const finePointer = typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
// Telefonda daha düşük çözünürlük: GPU kare atlamadan çizebilsin.
const touchScreen = typeof window !== "undefined" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;

function CameraRig({ progress }: { progress: Progress }) {
  const smooth = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, delta) => {
    // Örnekteki lerp(..., 0.05) yerine kare hızından bağımsız damp.
    smooth.current = THREE.MathUtils.damp(smooth.current, progress.current ?? 0, 2.6, delta);
    const portrait = THREE.MathUtils.clamp((1.1 - state.viewport.aspect) / 0.5, 0, 1);
    shotAt(smooth.current, portrait, state.camera.position, look);
    // Fareyle hafif paralaks.
    if (finePointer) {
      state.camera.position.x += state.pointer.x * 0.3;
      state.camera.position.y += state.pointer.y * 0.18;
    }
    state.camera.lookAt(look);
  });
  return null;
}

/** Üzerine gelince yeşile dönen, yoksa kendi renginde kalan malzeme. */
function useHoverTint(base: THREE.Color) {
  const [hovered, setHovered] = useState(false);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(() => {
    material.current?.color.lerp(hovered ? GREEN : base, hovered ? 0.12 : 0.06);
  });
  const handlers: Pick<ThreeElements["mesh"], "onPointerOver" | "onPointerOut"> = {
    onPointerOver: (e) => (e.stopPropagation(), setHovered(true)),
    onPointerOut: () => setHovered(false),
  };
  return { material, handlers };
}

/* ---------- Giriş: derinlikte süzülen kod pencereleri ---------- */

type Snippet = { title: string; lines: string[]; terminal?: boolean };

/** Girişte süzülen pencereler: JWT kimlik doğrulamaya dair basit, genel örnekler. */
const HERO_SNIPPETS: Snippet[] = [
  {
    title: "auth.controller.ts",
    lines: [
      "@Controller('auth')",
      "export class AuthController {",
      "  constructor(private auth: AuthService) {}",
      "",
      "  @Post('login')",
      "  login(@Body() body: LoginDto) {",
      "    return this.auth.login(body);",
      "  }",
      "}",
    ],
  },
  {
    title: "token.ts",
    lines: [
      "const token = jwt.sign(",
      "  { sub: user.id },",
      "  SECRET,",
      "  { expiresIn: '1h' },",
      ");",
    ],
  },
  {
    title: "auth.middleware.ts",
    lines: [
      "function auth(req, res, next) {",
      "  const token = req.headers.authorization?.slice(7);",
      "  if (!token) return res.sendStatus(401);",
      "  req.user = jwt.verify(token, SECRET);",
      "  next();",
      "}",
    ],
  },
  {
    title: "profile.controller.ts",
    lines: [
      "@UseGuards(JwtGuard)",
      "@Get('profile')",
      "getProfile(@Req() req) {",
      "  return req.user;",
      "}",
    ],
  },
];

/** 01 Backend bölümünün nesnesi: basit bir JSON Schema örneği. */
const SCHEMA_SNIPPET: Snippet = {
  title: "user.schema.json",
  lines: [
    "{",
    '  "title": "User",',
    '  "type": "object",',
    '  "required": ["email", "password"],',
    '  "properties": {',
    '    "email": { "type": "string", "format": "email" },',
    '    "password": { "type": "string", "minLength": 8 },',
    '    "name": { "type": "string" }',
    "  }",
    "}",
  ],
};

/** 04 Test ve yayına alma bölümü: test dosyası, terminaldeki sonucu ve Dockerfile. */
const TEST_SNIPPET: Snippet = {
  title: "auth.service.spec.ts",
  lines: [
    "describe('AuthService', () => {",
    "  it('returns a token', async () => {",
    "    const result = await auth.login(validUser);",
    "    expect(result.token).toBeDefined();",
    "  });",
    "",
    "  it('rejects a wrong password', async () => {",
    "    await expect(auth.login(wrongPassword))",
    "      .rejects.toThrow(UnauthorizedException);",
    "  });",
    "});",
  ],
};

const TEST_RUN_SNIPPET: Snippet = {
  title: "terminal",
  terminal: true,
  lines: [
    "$ npm test",
    "PASS  src/auth/auth.service.spec.ts",
    "  ✓ returns a token (12 ms)",
    "  ✓ rejects a wrong password (8 ms)",
    "PASS  src/users/users.service.spec.ts",
    "  ✓ creates a user (15 ms)",
    "",
    "Tests:  3 passed, 3 total",
  ],
};

const DOCKER_SNIPPET: Snippet = {
  title: "Dockerfile",
  lines: [
    "FROM node:22-alpine",
    "WORKDIR /app",
    "COPY package*.json ./",
    "RUN npm ci",
    "COPY . .",
    "RUN npm run build",
    'CMD ["node", "dist/main.js"]',
  ],
};

const KEYWORDS =
  /^(export|class|constructor|private|return|const|function|if|new|extends|async|await|describe|it|expect|FROM|WORKDIR|COPY|RUN|CMD)$/;
const TOKEN = /('[^']*'|"[^"]*"|@\w+|\b\d+\b|\w+|\s+|.)/g;

function terminalColor(token: string): { color: string; bold?: boolean } {
  if (token === "PASS" || token === "✓" || token === "passed") return { color: SIGNAL, bold: true };
  if (token === "$" || token === "ms" || /^\(|\)$/.test(token)) return { color: "#8a877f" };
  if (token === "Tests") return { color: "#f4f2ee", bold: true };
  return { color: "#d9d6cf" };
}

function tokenColor(token: string): { color: string; bold?: boolean } {
  if (token.startsWith("'") || token.startsWith('"')) return { color: "#3d7a50" };
  if (token.startsWith("@")) return { color: "#13612f", bold: true };
  if (/^\d+$/.test(token)) return { color: "#a15c00" };
  if (KEYWORDS.test(token)) return { color: "#13612f", bold: true };
  if (/^[A-Z]\w*$/.test(token)) return { color: "#11100e", bold: true };
  return { color: "#11100e" };
}

const FONT = '"Space Mono", ui-monospace, monospace';
const W = 1024;
const PAD = 44;
const LINE = 42;
const BAR = 64;

/** Kodu, sitenin kendi fontuyla bir canvas'a çizer (editör penceresi görünümünde). */
function drawCode(canvas: HTMLCanvasElement, snippet: Snippet) {
  const ctx = canvas.getContext("2d")!;
  const h = canvas.height;
  const term = snippet.terminal ?? false;
  ctx.clearRect(0, 0, W, h);
  ctx.fillStyle = term ? "#11100e" : "#ffffff";
  ctx.strokeStyle = term ? "#11100e" : "#dcd9d3";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(2, 2, W - 4, h - 4, 22);
  ctx.fill();
  ctx.stroke();
  // Başlık çubuğu
  ctx.fillStyle = term ? "#252420" : "#f4f2ee";
  ctx.beginPath();
  ctx.roundRect(2, 2, W - 4, BAR, [22, 22, 0, 0]);
  ctx.fill();
  [term ? "#4a4842" : "#dcd9d3", term ? "#4a4842" : "#dcd9d3", SIGNAL].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(PAD + i * 30, BAR / 2 + 2, 9, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = term ? "#8a877f" : "#5c5a56";
  ctx.font = `400 24px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText(snippet.title, PAD + 100, BAR / 2 + 2);
  // Kod satırları
  ctx.font = `400 26px ${FONT}`;
  snippet.lines.forEach((line, row) => {
    const y = BAR + PAD + row * LINE;
    let x = PAD;
    if (!term) {
      ctx.fillStyle = "#b8b5ae";
      ctx.textAlign = "right";
      ctx.font = `400 22px ${FONT}`;
      ctx.fillText(String(row + 1), PAD + 24, y);
      ctx.textAlign = "left";
      x += 52;
    }
    for (const token of line.match(TOKEN) ?? []) {
      const { color, bold } = term ? terminalColor(token) : tokenColor(token);
      if (token === "✓") {
        // Space Mono'da ✓ yok: onay işaretini çizgiyle çiz.
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x + 2, y);
        ctx.lineTo(x + 8, y + 7);
        ctx.lineTo(x + 19, y - 8);
        ctx.stroke();
        x += 22;
        continue;
      }
      ctx.font = `${bold ? 700 : 400} 26px ${FONT}`;
      ctx.fillStyle = color;
      ctx.fillText(token, x, y);
      x += ctx.measureText(token).width;
    }
  });
}

function CodePanel({
  snippet,
  width = 3.2,
  ...props
}: ThreeElements["group"] & { snippet: Snippet; width?: number }) {
  const { texture, height } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = BAR + PAD * 2 + snippet.lines.length * LINE - LINE / 2;
    drawCode(canvas, snippet);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { texture: tex, height: canvas.height };
  }, [snippet]);

  // Web fontu yüklendiğinde yeniden çiz (ilk çizim yedek fontla olabilir).
  useEffect(() => {
    let live = true;
    document.fonts.load(`700 26px ${FONT}`).then(() => {
      if (!live) return;
      drawCode(texture.image as HTMLCanvasElement, snippet);
      texture.needsUpdate = true;
    });
    return () => {
      live = false;
      texture.dispose();
    };
  }, [texture, snippet]);

  return (
    <group {...props}>
      <Float speed={1.1} rotationIntensity={0.15} floatIntensity={0.5}>
        <mesh>
          <planeGeometry args={[width, (width * height) / W]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </Float>
    </group>
  );
}

function CodeField() {
  const portrait = useThree((state) => state.viewport.aspect < 0.9);
  if (portrait) {
    // Dar ekranda ismin üstündeki boşlukta iki pencere.
    return (
      <>
        <CodePanel snippet={HERO_SNIPPETS[0]} width={1.8} position={[-0.1, 1.75, 12.5]} rotation={[0, 0.2, 0]} />
        <CodePanel snippet={HERO_SNIPPETS[1]} width={2} position={[1.1, 2.9, 8.5]} rotation={[0, -0.25, 0]} />
      </>
    );
  }
  return (
    <>
      {/* Öndeki ikisi ismin çaprazında, arkadaki ikisi sise karışarak derinlik verir. */}
      <CodePanel snippet={HERO_SNIPPETS[0]} width={2.2} position={[-2.1, 1.25, 11.5]} rotation={[0, 0.45, 0]} />
      <CodePanel snippet={HERO_SNIPPETS[1]} width={2.2} position={[2.4, -1.05, 11]} rotation={[0, -0.45, 0]} />
      <CodePanel snippet={HERO_SNIPPETS[2]} width={2.6} position={[-3.4, -1.9, 7.5]} rotation={[0, 0.35, 0]} />
      <CodePanel snippet={HERO_SNIPPETS[3]} width={2.6} position={[3.4, 2, 7]} rotation={[0, -0.35, 0]} />
    </>
  );
}

/* ---------- 01 Backend: JSON Schema ---------- */

function SchemaPanel() {
  return <CodePanel snippet={SCHEMA_SNIPPET} width={2.8} position={SCHEMA_AT} rotation={[0.04, 0.25, 0]} />;
}

/* ---------- 02 Veri ve kuyruklar: veritabanı + içine akan iş kuyruğu ---------- */

function Disk({ y, accent }: { y: number; accent?: boolean }) {
  const { material, handlers } = useHoverTint(accent ? GREEN : INK);
  return (
    <mesh position={[0, y, 0]} {...handlers}>
      <cylinderGeometry args={[1, 1, 0.5, 64]} />
      <meshStandardMaterial ref={material} color={accent ? GREEN : INK} roughness={0.3} metalness={0.2} />
    </mesh>
  );
}

function QueueJobs() {
  const COUNT = 6;
  const jobs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.35;
    jobs.current.forEach((job, i) => {
      if (!job) return;
      // 0 → 1: kuyruğun tepesinden veritabanının üstüne iner, orada küçülerek kaybolur.
      const u = (t + i / COUNT) % 1;
      job.position.y = 2.6 - u * 1.2;
      job.rotation.y = u * Math.PI;
      job.scale.setScalar(Math.min(1, u * 6, (1 - u) * 6) * 0.26);
    });
  });
  return (
    <>
      {Array.from({ length: COUNT }, (_, i) => (
        <mesh key={i} ref={(m) => void (jobs.current[i] = m)}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color={i % 3 === 0 ? GREEN : INK} roughness={0.4} />
        </mesh>
      ))}
    </>
  );
}

function DataLayer() {
  return (
    <group position={DB_AT} rotation={[0.18, -0.3, 0]} scale={0.8}>
      <Float speed={1} rotationIntensity={0.15} floatIntensity={0.4}>
        <Disk y={0} />
        <Disk y={0.6} accent />
        <Disk y={1.2} />
      </Float>
      <QueueJobs />
    </group>
  );
}

/* ---------- 03 AI & Search: embedding uzayı ---------- */

const RED = "#c2412d";
const NEAR_RADIUS = 0.8;
const LABEL_SCALE: [number, number, number] = [0.95, 0.24, 1];

/** Haritada etiketli bir nokta: küre + kameraya dönük etiket. */
function MapPoint({
  at,
  text,
  color,
  pill,
  textColor,
}: {
  at: THREE.Vector3;
  text: string;
  color: THREE.ColorRepresentation;
  pill: { bg: string; border?: string };
  textColor: string;
}) {
  const label = useLabel(text, textColor, pill);
  return (
    <group position={at}>
      <mesh>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <sprite position={[0, 0.22, 0]} scale={LABEL_SCALE} renderOrder={10}>
        <spriteMaterial map={label} transparent depthTest={false} toneMapped={false} />
      </sprite>
    </group>
  );
}

/** "kırmızı" sorgusu: anlamca yakın olanlar (elma, araba, çilek) sorgunun yeşil komşuluğunda. */
function SearchExample({ map }: { map: SearchMap }) {
  const root = useRef<THREE.Group>(null);
  const camera = useThree((state) => state.camera);
  const query = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const near = useMemo(
    () => [new THREE.Vector3(-0.65, -0.2, 0.3), new THREE.Vector3(0.65, -0.2, 0.3), new THREE.Vector3(0, -0.68, 0.25)],
    [],
  );
  const queryLabel = useLabel(map.query, "#ffffff", { bg: "#13612f" });
  // Etiketler her zaman en üstte çizilir; bu yüzden kamera 02'nin nesnelerini geçtikten sonra belirirler,
  // önceki bölümün nesnelerinin üstüne binmezler.
  useFrame(() => {
    const group = root.current;
    if (!group) return;
    const opacity = clamp01(DB_AT.z + 0.5 - camera.position.z);
    group.visible = opacity > 0;
    group.traverse((o) => {
      if (o instanceof THREE.Sprite) o.material.opacity = opacity;
    });
  });
  return (
    <group ref={root}>
      <sprite position={[0, 0.34, 0]} scale={[0.9, 0.225, 1]} renderOrder={11}>
        <spriteMaterial map={queryLabel} transparent depthTest={false} toneMapped={false} />
      </sprite>
      {near.map((p, i) => (
        <group key={i}>
          <Segment from={query} to={p} />
          <MapPoint at={p} text={map.near[i] ?? ""} color={RED} textColor="#13612f" pill={{ bg: "#ffffff", border: "#3ddc84" }} />
        </group>
      ))}
    </group>
  );
}

function VectorCloud({ map }: { map: SearchMap }) {
  const COUNT = 260;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const { points, colors } = useMemo(() => {
    const rand = mulberry32(7);
    const pts: THREE.Vector3[] = [];
    const cols = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const r = 1.6 * Math.cbrt(rand());
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      pts.push(new THREE.Vector3(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)));
      // Sorgu vektörüne en yakın komşular yeşil.
      (pts[i].length() < NEAR_RADIUS ? GREEN : INK).toArray(cols, i * 3);
    }
    return { points: pts, colors: cols };
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame((state) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    points.forEach((p, i) => {
      dummy.position.set(p.x, p.y + Math.sin(t * 0.6 + i) * 0.04, p.z);
      dummy.scale.setScalar(p.length() < NEAR_RADIUS ? 0.06 : 0.035);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={CLOUD_AT}>
      <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]}>
        <sphereGeometry args={[1, 12, 12]}>
          <instancedBufferAttribute attach="attributes-color" args={[colors, 3]} />
        </sphereGeometry>
        <meshStandardMaterial vertexColors roughness={0.4} />
      </instancedMesh>
      <mesh>
        <octahedronGeometry args={[0.18, 0]} />
        <meshStandardMaterial color={GREEN} emissive={GREEN} emissiveIntensity={0.4} roughness={0.2} />
      </mesh>
      <SearchExample map={map} />
    </group>
  );
}

/* ---------- 04 Test ve yayına alma: test dosyası → geçen testler → Dockerfile ---------- */

/** Yatay CI pipeline: aşama kartları soldan sağa sırayla çalışır ve geçer; aynı aşamadaki işler birlikte koşar. */
const PIPELINE: { stage: string; jobs: string[] }[] = [
  { stage: "build", jobs: ["npm ci", "npm run build"] },
  { stage: "test", jobs: ["unit tests", "integration"] },
  { stage: "docker", jobs: ["docker build"] },
  { stage: "deploy", jobs: ["deploy"] },
];
const PIPE_W = 1600;
const PIPE_H = 270;
const STAGE_SECONDS = 1.4;
const PIPE_CYCLE = PIPELINE.length * STAGE_SECONDS + 2.2; // sonda hepsi yeşil bekler

type JobState = "pending" | "running" | "passed";

function drawStatus(ctx: CanvasRenderingContext2D, x: number, y: number, state: JobState) {
  const r = 22;
  if (state === "passed") {
    ctx.fillStyle = "#13612f";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 1);
    ctx.lineTo(x - 3, y + 8);
    ctx.lineTo(x + 11, y - 8);
    ctx.stroke();
  } else if (state === "running") {
    ctx.strokeStyle = "#dcd9d3";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, r - 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#3ddc84";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x, y, r - 3, -Math.PI / 2, Math.PI);
    ctx.stroke();
  } else {
    ctx.strokeStyle = "#cfccc5";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, r - 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#cfccc5";
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** current: çalışan aşamanın sırası (PIPELINE.length = hepsi geçti). */
function drawPipeline(canvas: HTMLCanvasElement, current: number) {
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, PIPE_W, PIPE_H);
  const cardW = 340;
  const gap = 60;
  const x0 = 30;
  const y0 = 20;
  const titleY = y0 + 50;
  PIPELINE.forEach(({ stage, jobs }, i) => {
    const x = x0 + i * (cardW + gap);
    const h = 84 + jobs.length * 66;
    const state: JobState = i < current ? "passed" : i === current ? "running" : "pending";
    // Önceki karttan gelen bağlantı çizgisi
    if (i > 0) {
      ctx.strokeStyle = i <= current ? "#3ddc84" : "#dcd9d3";
      ctx.lineWidth = 5;
      ctx.lineCap = "butt";
      ctx.beginPath();
      ctx.moveTo(x - gap, titleY);
      ctx.lineTo(x, titleY);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = state === "running" ? "#3ddc84" : "#dcd9d3";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y0, cardW, h, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#11100e";
    ctx.font = `700 36px ${FONT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(stage, x + 28, titleY);
    jobs.forEach((job, j) => {
      const y = y0 + 118 + j * 66;
      drawStatus(ctx, x + 50, y, state);
      ctx.fillStyle = state === "pending" ? "#8a877f" : "#11100e";
      ctx.font = `400 28px ${FONT}`;
      ctx.fillText(job, x + 90, y + 1);
    });
  });
}

function PipelineBoard({ width = 3.4, ...props }: ThreeElements["group"] & { width?: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = PIPE_W;
    canvas.height = PIPE_H;
    drawPipeline(canvas, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);
  const drawn = useRef(-1);

  useEffect(() => {
    let live = true;
    document.fonts.load(`700 36px ${FONT}`).then(() => {
      if (live) drawn.current = -1; // bir sonraki karede yeni fontla yeniden çiz
    });
    return () => {
      live = false;
      texture.dispose();
    };
  }, [texture]);

  // Yalnızca durum değişince yeniden çiz (her karede değil).
  useFrame((state) => {
    const t = state.clock.elapsedTime % PIPE_CYCLE;
    const current = Math.min(PIPELINE.length, Math.floor(t / STAGE_SECONDS));
    if (current === drawn.current) return;
    drawn.current = current;
    drawPipeline(texture.image as HTMLCanvasElement, current);
    texture.needsUpdate = true;
  });

  return (
    <group {...props}>
      <Float speed={1} rotationIntensity={0.08} floatIntensity={0.3}>
        <mesh>
          <planeGeometry args={[width, (width * PIPE_H) / PIPE_W]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      </Float>
    </group>
  );
}

function TestAndDocker() {
  const portrait = useThree((state) => state.viewport.aspect < 0.9);
  return (
    <group position={BOXES_AT} scale={portrait ? 0.72 : 1}>
      {/* Üstte yatay CI pipeline, altında test dosyası, Dockerfile ve terminal. */}
      <PipelineBoard width={3.1} position={[-0.15, 1.45, 0.2]} rotation={[0, -0.1, 0]} />
      <CodePanel snippet={TEST_SNIPPET} width={1.7} position={[-0.95, 0.1, 0]} rotation={[0, -0.1, 0]} />
      <CodePanel snippet={DOCKER_SNIPPET} width={1.35} position={[0.75, 0.28, -0.3]} rotation={[0, -0.14, 0]} />
      <CodePanel snippet={TEST_RUN_SNIPPET} width={1.6} position={[0.3, -1.12, 0.25]} rotation={[0, -0.1, 0]} />
    </group>
  );
}

/* ---------- 06 Açık kaynak: birbirine bağlı halkalar ---------- */

function Ring(props: ThreeElements["mesh"] & { accent?: boolean }) {
  const { accent, ...rest } = props;
  const { material, handlers } = useHoverTint(accent ? GREEN : INK);
  return (
    <mesh {...rest} {...handlers}>
      <torusGeometry args={[1.1, 0.16, 24, 96]} />
      <meshStandardMaterial ref={material} color={accent ? GREEN : INK} roughness={0.25} metalness={0.3} />
    </mesh>
  );
}

function LinkedRings() {
  return (
    <group position={RINGS_AT}>
      <Float speed={1.4} rotationIntensity={0.6} floatIntensity={0.8}>
        <group rotation={[0.3, 0.4, 0]} scale={0.8}>
          <Ring position={[-1.1, 0, 0]} />
          <Ring position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} accent />
          <Ring position={[1.1, 0, 0]} />
        </group>
      </Float>
    </group>
  );
}

/* ---------- 05 Docker: host üzerinde etiketli konteynerler ve aralarındaki ağ ---------- */

function useLabel(text: string, color: string, pill?: { bg: string; border?: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);
  useEffect(() => {
    let live = true;
    const draw = () => {
      const canvas = texture.image as HTMLCanvasElement;
      const ctx = canvas.getContext("2d")!;
      ctx.clearRect(0, 0, 512, 128);
      ctx.font = `700 ${pill ? 50 : 64}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (pill) {
        const w = Math.min(500, ctx.measureText(text).width + 56);
        ctx.beginPath();
        ctx.roundRect(256 - w / 2, 22, w, 84, 42);
        ctx.fillStyle = pill.bg;
        ctx.fill();
        if (pill.border) {
          ctx.lineWidth = 4;
          ctx.strokeStyle = pill.border;
          ctx.stroke();
        }
      }
      ctx.fillStyle = color;
      ctx.fillText(text, 256, 66);
      texture.needsUpdate = true;
    };
    draw();
    document.fonts.load(`700 64px ${FONT}`).then(() => live && draw());
    return () => {
      live = false;
    };
  }, [texture, text, color, pill?.bg, pill?.border]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

const BOX = { w: 1.15, h: 0.55, d: 0.6 };

function Container({ name, position, accent }: { name: string; position: [number, number, number]; accent?: boolean }) {
  const base = accent ? GREEN : INK;
  const { material, handlers } = useHoverTint(base);
  const label = useLabel(name, "#ffffff");
  const ribs = [-0.42, -0.21, 0, 0.21, 0.42];
  return (
    <group position={position}>
      <mesh {...handlers}>
        <boxGeometry args={[BOX.w, BOX.h, BOX.d]} />
        <meshStandardMaterial ref={material} color={base} roughness={0.45} metalness={0.15} />
      </mesh>
      {/* Konteyner nervürleri (ön ve arka yüz) */}
      {ribs.map((x) =>
        [1, -1].map((side) => (
          <mesh key={`${x}${side}`} position={[x, 0, (side * BOX.d) / 2]}>
            <boxGeometry args={[0.035, BOX.h * 0.86, 0.03]} />
            <meshStandardMaterial color={accent ? "#0e4a24" : "#2a2925"} roughness={0.5} />
          </mesh>
        )),
      )}
      {/* Üst yüzde servis adı */}
      <mesh position={[0, BOX.h / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.0, 0.25]} />
        <meshBasicMaterial map={label} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

/** İki nokta arasında ince bir hat. (drei Line sise uymadığı için uzaktan da görünüyordu; mesh sise uyar.) */
function Segment({ from, to, color = "#13612f" }: { from: THREE.Vector3; to: THREE.Vector3; color?: string }) {
  const { position, quaternion, length } = useMemo(() => {
    const dir = to.clone().sub(from);
    return {
      position: from.clone().add(to).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
      length: dir.length(),
    };
  }, [from, to]);
  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[0.012, 0.012, length, 8]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

/** api'den diğer servislere giden bağlantılar ve üzerlerinde akan istekler. */
function Network({ from, to }: { from: THREE.Vector3; to: THREE.Vector3[] }) {
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.55;
    pulses.current.forEach((m, i) => {
      if (!m) return;
      const u = (t + i / to.length) % 1;
      m.position.lerpVectors(from, to[i], u);
      m.scale.setScalar(Math.min(1, u * 8, (1 - u) * 8));
    });
  });
  return (
    <>
      {to.map((p, i) => (
        <Segment key={i} from={from} to={p} />
      ))}
      {to.map((_, i) => (
        <mesh key={i} ref={(m) => void (pulses.current[i] = m)}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshBasicMaterial color={SIGNAL} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

function DockerHost() {
  const portrait = useThree((state) => state.viewport.aspect < 0.9);
  const hostLabel = useLabel("docker host", "#5c5a56");
  const y = 0.06 + BOX.h / 2;
  const top = 0.06 + BOX.h + 0.12;
  const api = new THREE.Vector3(-0.68, top, 0.5);
  return (
    <group position={DOCKER_AT} scale={portrait ? 0.72 : 0.8}>
      <Float speed={1} rotationIntensity={0.12} floatIntensity={0.4}>
        <group rotation={[0.5, -0.55, 0]}>
          {/* Host platformu */}
          <mesh>
            <boxGeometry args={[3.0, 0.12, 2.1]} />
            <meshStandardMaterial color="#e9e6df" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.062, 0.86]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.0, 0.25]} />
            <meshBasicMaterial map={hostLabel} transparent toneMapped={false} />
          </mesh>
          <Container name="api" position={[-0.68, y, 0.5]} accent />
          <Container name="worker" position={[0.68, y, 0.5]} />
          <Container name="postgres" position={[-0.68, y, -0.38]} />
          <Container name="queue" position={[0.68, y, -0.38]} />
          <Network
            from={api}
            to={[new THREE.Vector3(-0.68, top, -0.38), new THREE.Vector3(0.68, top, -0.38), new THREE.Vector3(0.68, top, 0.5)]}
          />
        </group>
      </Float>
    </group>
  );
}

/** Derinlik hissi için rota boyunca dağılmış küçük gövdeler. */
function Debris() {
  const items = useMemo(() => {
    const rand = mulberry32(42);
    return Array.from({ length: 44 }, () => ({
      // |x| ≥ 4.6: kamera koridorunun ve bölüm nesnelerinin dışında.
      position: [(rand() > 0.5 ? 1 : -1) * (4.6 + rand() * 4), (rand() - 0.5) * 7, 10 - rand() * 72] as [number, number, number],
      scale: 0.12 + rand() * 0.3,
      accent: rand() > 0.82,
    }));
  }, []);
  return (
    <>
      {items.map((item, i) => (
        <group key={i} position={item.position}>
          <Float speed={1 + (i % 4) * 0.3} rotationIntensity={1.2} floatIntensity={1}>
            <mesh scale={item.scale}>
              <icosahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color={item.accent ? GREEN : INK} roughness={0.5} flatShading />
            </mesh>
          </Float>
        </group>
      ))}
    </>
  );
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function JourneyScene({
  progress,
  active,
  eventSource,
  searchMap,
  chapters,
}: {
  progress: Progress;
  active: boolean;
  eventSource: RefObject<HTMLElement | null>;
  searchMap: SearchMap;
  chapters: number;
}) {
  if (import.meta.env.DEV && chapters !== TARGETS.length) {
    console.error(`JourneyScene: ${chapters} metin bölümü var ama sahnede ${TARGETS.length} bölüm nesnesi var.`);
  }
  // Sahne (ve kod panellerinin fontu) hazır olunca yumuşakça belir; birden "patlamasın".
  const [ready, setReady] = useState(false);
  return (
    <Canvas
      style={{ position: "absolute", inset: 0, opacity: ready ? 1 : 0, transition: "opacity 1.2s ease" }}
      onCreated={() => {
        document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => setReady(true))));
      }}
      frameloop={active ? "always" : "never"}
      dpr={touchScreen ? [1, 1.5] : [1, 1.75]}
      camera={{ fov: 35, near: 0.1, far: 40, position: [0, 0.4, 18.5] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      eventSource={eventSource as RefObject<HTMLElement>}
      eventPrefix="client"
      aria-hidden
    >
      {/* Sis yüzey rengiyle aynı: nesneler sayfa zeminine doğru eriyor; bir sonraki bölümün nesnesi sisin ardında kalır. */}
      <fog attach="fog" args={[SURFACE, 6, 17]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[6, 8, 6]} intensity={2.2} />
      {/* Ağdan HDR indirmeden, prosedürel yansıma ortamı. */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2} position={[0, 4, 6]} scale={[10, 4, 1]} />
        <Lightformer intensity={1} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={0.8} color="#bfe3c9" position={[6, -2, -4]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
      </Environment>
      <CameraRig progress={progress} />
      <CodeField />
      <SchemaPanel />
      <DataLayer />
      <VectorCloud map={searchMap} />
      <TestAndDocker />
      <LinkedRings />
      <DockerHost />
      <Debris />
    </Canvas>
  );
}
