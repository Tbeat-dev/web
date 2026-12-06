import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  GRID_COLS,
  GRID_ROWS,
  LEVELS,
  PLANT_LIST,
  PLANT_TYPES,
  ZOMBIE_TYPES,
} from './levels.js';
import { drawPixelSprite, renderSpriteToDataUrl } from './sprites.js';
import { soundFX } from './sound.js';

const CANVAS_W = 560;
const CANVAS_H = 350;
const GRID_X = 64;
const GRID_Y = 50;
const CELL_W = 52;
const CELL_H = 56;
const HYBRID_REPO_URL = 'https://github.com/nextisme/Plants.vs.Zombies-hybrid/releases';

function createInitialEngineState(levelIndex) {
  const level = LEVELS[levelIndex] || LEVELS[0];
  const cooldowns = {};
  for (const p of PLANT_LIST) {
    cooldowns[p.id] = 0;
  }

  return {
    levelIndex,
    level,
    sun: level.startingSun,
    score: 0,
    kills: 0,
    elapsed: 0,
    skySunTimer: 3.2,
    waveIndex: 0,
    waveTimer: level.waves[0]?.delay ?? 4,
    spawnQueue: [],
    spawnSubTimer: 0,
    bannerText: level.name,
    bannerTimer: 2.6,
    shakeTimer: 0,
    plants: [],
    zombies: [],
    projectiles: [],
    zProjectiles: [],
    suns: [],
    particles: [],
    floatingTexts: [],
    mowers: Array.from({ length: GRID_ROWS }, (_, row) => ({
      row,
      x: 30,
      state: 'parked',
    })),
    cooldowns,
    nextEntityId: 1,
  };
}

export default function PvzPixelGame({ onFullscreenChange, onPlayingChange }) {
  const [gameState, setGameState] = useState('TITLE_MENU'); // 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER'
  const [levelIndex, setLevelIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [speedMult, setSpeedMult] = useState(1);
  const [muted, setMuted] = useState(false);
  const [selectedSeed, setSelectedSeed] = useState('peasunflower');
  const [shovelActive, setShovelActive] = useState(false);

  const [hud, setHud] = useState({
    sun: LEVELS[0].startingSun,
    score: 0,
    kills: 0,
    wave: 1,
    totalWaves: LEVELS[0].waves.length,
    cooldowns: {},
  });

  const canvasRef = useRef(null);
  const stateRef = useRef(createInitialEngineState(0));
  const gameStateRef = useRef(gameState);
  const speedRef = useRef(speedMult);
  const selectedSeedRef = useRef(selectedSeed);
  const shovelRef = useRef(shovelActive);
  const hoverCellRef = useRef(null);

  gameStateRef.current = gameState;
  speedRef.current = speedMult;
  selectedSeedRef.current = selectedSeed;
  shovelRef.current = shovelActive;

  useEffect(() => {
    onFullscreenChange?.(isFullscreen);
  }, [isFullscreen, onFullscreenChange]);

  useEffect(() => {
    onPlayingChange?.(gameState === 'PLAYING' || gameState === 'PAUSED' || isFullscreen);
  }, [gameState, isFullscreen, onPlayingChange]);

  const seedIcons = useMemo(() => {
    if (typeof document === 'undefined') return {};
    const icons = {};
    for (const p of PLANT_LIST) {
      icons[p.id] = renderSpriteToDataUrl(`${p.spriteBase}_0`, p.id, 3);
    }
    icons.sun = renderSpriteToDataUrl('sun_0', 'sun', 3);
    icons.shovel = renderSpriteToDataUrl('shovel', 'shovel', 3);
    return icons;
  }, []);

  const syncHudFromEngine = useCallback(() => {
    const s = stateRef.current;
    setHud({
      sun: s.sun,
      score: s.score,
      kills: s.kills,
      wave: Math.max(1, Math.min(s.waveIndex, s.level.waves.length)),
      totalWaves: s.level.waves.length,
      cooldowns: { ...s.cooldowns },
    });
  }, []);

  const startLevel = useCallback(
    (idx) => {
      const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, idx));
      setLevelIndex(safeIdx);
      stateRef.current = createInitialEngineState(safeIdx);
      setSelectedSeed('peasunflower');
      setShovelActive(false);
      setGameState('PLAYING');
      syncHudFromEngine();
      soundFX.play('wave');
    },
    [syncHudFromEngine]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFX.muted = next;
      return next;
    });
  }, []);

  const spawnParticles = (s, x, y, color, count = 8, speed = 70) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
      const spd = speed * (0.4 + Math.random() * 0.8);
      s.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 20,
        size: 3 + Math.floor(Math.random() * 3),
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let hudTick = 0;

    const firePea = (s, row, x, y, def) => {
      s.projectiles.push({
        id: s.nextEntityId++,
        row,
        x,
        y,
        damage: def.damage,
        slow: !!def.slow,
        fire: !!def.fire,
        speed: def.fire ? 280 : 255,
      });
    };

    const updateSimulation = (dt) => {
      const s = stateRef.current;
      const lvl = s.level;
      s.elapsed += dt;
      if (s.bannerTimer > 0) s.bannerTimer = Math.max(0, s.bannerTimer - dt);
      if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);

      for (const p of PLANT_LIST) {
        if (s.cooldowns[p.id] > 0) {
          s.cooldowns[p.id] = Math.max(0, s.cooldowns[p.id] - dt);
        }
      }

      // Sky Sun drops
      s.skySunTimer -= dt;
      if (s.skySunTimer <= 0) {
        s.skySunTimer = lvl.skySunInterval;
        const col = Math.floor(Math.random() * GRID_COLS);
        const row = Math.floor(Math.random() * GRID_ROWS);
        s.suns.push({
          id: s.nextEntityId++,
          x: GRID_X + col * CELL_W + CELL_W / 2,
          y: 12,
          targetY: GRID_Y + row * CELL_H + CELL_H * 0.58,
          vy: 42,
          life: 10.5,
          collecting: false,
          value: 25,
        });
      }

      // Wave spawning
      if (s.waveIndex < lvl.waves.length && s.spawnQueue.length === 0) {
        s.waveTimer -= dt;
        if (s.waveTimer <= 0) {
          const wave = lvl.waves[s.waveIndex];
          const shuffledRows = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
          s.spawnQueue = wave.spawns.map((zType, idx) => ({
            type: zType,
            row: shuffledRows[idx % GRID_ROWS],
          }));
          s.spawnSubTimer = 0.2;
          if (wave.flag) {
            s.bannerText = 'Đợt Cuối Bản Lai Đang Tới!';
            s.bannerTimer = 2.8;
            soundFX.play('wave');
          } else if (s.waveIndex === 0) {
            s.bannerText = 'Binh Đoàn Zombie Đang Tiến Vào!';
            s.bannerTimer = 2.2;
          }
          s.waveIndex += 1;
          if (s.waveIndex < lvl.waves.length) {
            s.waveTimer = lvl.waves[s.waveIndex].delay;
          }
        }
      }

      if (s.spawnQueue.length > 0) {
        s.spawnSubTimer -= dt;
        if (s.spawnSubTimer <= 0) {
          const next = s.spawnQueue.shift();
          const def = ZOMBIE_TYPES[next.type];
          s.zombies.push({
            id: s.nextEntityId++,
            type: next.type,
            row: next.row,
            x: CANVAS_W + 14 + Math.random() * 14,
            hp: def.hp,
            maxHp: def.hp,
            armor: def.armor || 0,
            maxArmor: def.armor || 0,
            armorType: def.armorType || null,
            speed: def.speed,
            rageSpeed: def.rageSpeed || null,
            enraged: false,
            dps: def.dps,
            shootInterval: def.shootInterval || 0,
            shootTimer: def.shootInterval ? 2.2 + Math.random() : 0,
            shootDamage: def.shootDamage || 0,
            score: def.score,
            isBoss: !!def.isBoss,
            slowTimer: 0,
            hitFlash: 0,
            chompTimer: 0,
            animTime: Math.random() * 2,
          });
          s.spawnSubTimer = 1.15 + Math.random() * 0.85;
        }
      }

      // Plants update (Hybrid abilities!)
      const survivingPlants = [];
      for (const p of s.plants) {
        if (p.hp <= 0) continue;
        p.animTime += dt;
        const def = PLANT_TYPES[p.type];

        // Sun generation (Pea-Sunflower & Ice-Sunflower)
        if (def.sunInterval) {
          p.sunTimer -= dt;
          if (p.sunTimer <= 0) {
            p.sunTimer = def.sunInterval;
            const px = GRID_X + p.col * CELL_W + CELL_W / 2;
            const py = GRID_Y + p.row * CELL_H + CELL_H / 2 - 12;
            s.suns.push({
              id: s.nextEntityId++,
              x: px + (Math.random() - 0.5) * 14,
              y: py,
              targetY: py + 12,
              vy: -16,
              life: 10,
              collecting: false,
              value: def.sunAmount || 25,
            });
          }
        }

        // Sun Cherry Bomb detonation
        if (p.type === 'suncherry') {
          p.actionTimer -= dt;
          if (p.actionTimer <= 0) {
            const cx = GRID_X + p.col * CELL_W + CELL_W / 2;
            const cy = GRID_Y + p.row * CELL_H + CELL_H / 2;
            soundFX.play('boom');
            s.shakeTimer = 0.35;
            spawnParticles(s, cx, cy, '#ef4444', 18, 135);
            spawnParticles(s, cx, cy, '#fde047', 14, 105);
            s.floatingTexts.push({
              x: cx,
              y: cy - 10,
              text: 'BÙM NẮNG!',
              color: '#fde047',
              life: 0.95,
            });

            let hits = 0;
            for (const z of s.zombies) {
              if (Math.abs(z.row - p.row) <= 1 && Math.abs(z.x - cx) <= CELL_W * 1.8) {
                hits += 1;
                let dmg = def.damage;
                if (z.armor > 0) {
                  const absorbed = Math.min(z.armor, dmg);
                  z.armor -= absorbed;
                  dmg -= absorbed;
                }
                z.hp -= dmg;
                z.hitFlash = 0.2;
                if (z.hp <= 0) {
                  s.suns.push({
                    id: s.nextEntityId++,
                    x: Math.min(CANVAS_W - 24, z.x),
                    y: GRID_Y + z.row * CELL_H + 22,
                    targetY: GRID_Y + z.row * CELL_H + 34,
                    vy: -18,
                    life: 10,
                    collecting: false,
                    value: 25,
                  });
                }
              }
            }
            if (hits === 0) {
              s.suns.push({
                id: s.nextEntityId++,
                x: cx,
                y: cy - 8,
                targetY: cy + 8,
                vy: -14,
                life: 10,
                collecting: false,
                value: 25,
              });
            }
            continue;
          }
        } else if (def.fireRate) {
          p.actionTimer -= dt;
          const minX = GRID_X + p.col * CELL_W;
          const targetRows = def.multiLane
            ? [p.row - 1, p.row, p.row + 1].filter((r) => r >= 0 && r < GRID_ROWS)
            : [p.row];

          const hasTarget = s.zombies.some(
            (z) => targetRows.includes(z.row) && z.hp > 0 && z.x > minX && z.x < CANVAS_W + 12
          );

          if (hasTarget && p.actionTimer <= 0) {
            p.actionTimer = def.fireRate;
            p.shootFlash = 0.14;
            const startX = GRID_X + p.col * CELL_W + CELL_W * 0.72;

            for (const r of targetRows) {
              const startY = GRID_Y + r * CELL_H + CELL_H * 0.38;
              firePea(s, r, startX, startY, def);
            }
            soundFX.play('shoot');

            if (def.burst && def.burst > 1) {
              p.burstRemaining = def.burst - 1;
              p.burstTimer = 0.14;
            }
          }

          if (p.burstRemaining > 0) {
            p.burstTimer -= dt;
            if (p.burstTimer <= 0) {
              p.burstRemaining -= 1;
              p.burstTimer = 0.14;
              const startX = GRID_X + p.col * CELL_W + CELL_W * 0.72;
              const startY = GRID_Y + p.row * CELL_H + CELL_H * 0.38;
              firePea(s, p.row, startX, startY, def);
              soundFX.play('shoot');
            }
          }
          if (p.shootFlash > 0) p.shootFlash = Math.max(0, p.shootFlash - dt);
        }

        survivingPlants.push(p);
      }
      s.plants = survivingPlants;

      // Plant Projectiles update
      const activeProjectiles = [];
      for (const proj of s.projectiles) {
        proj.x += proj.speed * dt;
        if (proj.x > CANVAS_W + 16) continue;

        let hitZombie = null;
        for (const z of s.zombies) {
          if (z.row === proj.row && z.hp > 0 && Math.abs(z.x - proj.x) < 16) {
            if (!hitZombie || z.x < hitZombie.x) hitZombie = z;
          }
        }

        if (hitZombie) {
          let dmg = proj.damage;
          const hadArmor = hitZombie.armor > 0;
          const armorTypeBefore = hitZombie.armorType;
          if (hitZombie.armor > 0) {
            const absorbed = Math.min(hitZombie.armor, dmg);
            hitZombie.armor -= absorbed;
            dmg -= absorbed;
            if (hitZombie.armor <= 0 && armorTypeBefore) {
              spawnParticles(
                s,
                hitZombie.x,
                GRID_Y + hitZombie.row * CELL_H + 14,
                armorTypeBefore === 'icebucket'
                  ? '#94a3b8'
                  : armorTypeBefore === 'newspaper'
                  ? '#f8fafc'
                  : '#a855f7',
                7,
                65
              );
              if (armorTypeBefore === 'newspaper' && hitZombie.rageSpeed && !hitZombie.enraged) {
                hitZombie.enraged = true;
                hitZombie.speed = hitZombie.rageSpeed;
                s.floatingTexts.push({
                  x: hitZombie.x,
                  y: GRID_Y + hitZombie.row * CELL_H + 6,
                  text: 'CUỒNG NỘ!',
                  color: '#f87171',
                  life: 0.9,
                });
              }
            }
          }
          if (dmg > 0) hitZombie.hp -= dmg;
          hitZombie.hitFlash = 0.1;

          if (proj.slow && !(hitZombie.armor > 0 && hitZombie.armorType === 'icebucket')) {
            hitZombie.slowTimer = 4.2;
            soundFX.play('ice');
            spawnParticles(s, proj.x, proj.y, '#67e8f9', 5, 45);
          } else if (proj.fire) {
            hitZombie.slowTimer = 0; // fire melts chill
            soundFX.play(hadArmor && armorTypeBefore === 'icebucket' ? 'clang' : 'hit');
            spawnParticles(s, proj.x, proj.y, '#f97316', 6, 55);
          } else {
            soundFX.play(hadArmor && armorTypeBefore === 'icebucket' ? 'clang' : 'hit');
            spawnParticles(s, proj.x, proj.y, '#4ade80', 4, 40);
          }
          continue;
        }

        activeProjectiles.push(proj);
      }
      s.projectiles = activeProjectiles;

      // Zombie Projectiles (from Pea-Conehead Zombie)
      const activeZProj = [];
      for (const zp of s.zProjectiles) {
        zp.x -= zp.speed * dt;
        if (zp.x < GRID_X - 10) continue;

        let hitPlant = null;
        for (const p of s.plants) {
          if (p.row === zp.row && p.hp > 0 && p.type !== 'suncherry') {
            const px = GRID_X + p.col * CELL_W + CELL_W / 2;
            if (Math.abs(px - zp.x) < 16) {
              hitPlant = p;
              break;
            }
          }
        }

        if (hitPlant) {
          hitPlant.hp -= zp.damage;
          spawnParticles(s, zp.x, zp.y, '#a855f7', 4, 35);
          continue;
        }

        activeZProj.push(zp);
      }
      s.zProjectiles = activeZProj;

      // Lawnmowers
      for (const m of s.mowers) {
        if (m.state === 'active') {
          m.x += 340 * dt;
          if (Math.random() < 0.45) {
            spawnParticles(s, m.x - 8, GRID_Y + m.row * CELL_H + 38, '#4ade80', 2, 35);
          }
          for (const z of s.zombies) {
            if (z.row === m.row && z.hp > 0 && Math.abs(z.x - m.x) < 26) {
              z.armor = 0;
              z.hp = 0;
              spawnParticles(s, z.x, GRID_Y + z.row * CELL_H + 28, '#84a98c', 8, 75);
            }
          }
          if (m.x > CANVAS_W + 30) m.state = 'gone';
        }
      }

      // Zombies update
      const remainingZombies = [];
      let breachLoss = false;

      for (const z of s.zombies) {
        if (z.hp <= 0) {
          s.kills += 1;
          s.score += z.score;
          spawnParticles(s, z.x, GRID_Y + z.row * CELL_H + 26, '#52796f', 10, 70);
          s.floatingTexts.push({
            x: z.x,
            y: GRID_Y + z.row * CELL_H + 12,
            text: `+${z.score}`,
            color: '#f3e0aa',
            life: 0.75,
          });
          continue;
        }

        z.animTime += dt * (z.slowTimer > 0 ? 0.5 : z.enraged ? 1.8 : 1);
        if (z.slowTimer > 0) z.slowTimer = Math.max(0, z.slowTimer - dt);
        if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);

        // Pea-Conehead shoots zombie peas while cone armor is active
        if (z.shootInterval > 0 && z.armor > 0 && z.x < CANVAS_W - 10) {
          z.shootTimer -= dt * (z.slowTimer > 0 ? 0.5 : 1);
          if (z.shootTimer <= 0) {
            z.shootTimer = z.shootInterval;
            const hasPlantInRow = s.plants.some(
              (p) => p.row === z.row && p.hp > 0 && GRID_X + p.col * CELL_W < z.x
            );
            if (hasPlantInRow) {
              s.zProjectiles.push({
                id: s.nextEntityId++,
                row: z.row,
                x: z.x - 14,
                y: GRID_Y + z.row * CELL_H + 16,
                damage: z.shootDamage,
                speed: 175,
              });
            }
          }
        }

        let blockingPlant = null;
        for (const p of s.plants) {
          if (p.row === z.row && p.hp > 0 && p.type !== 'suncherry') {
            const px = GRID_X + p.col * CELL_W + CELL_W / 2;
            if (z.x >= px - 8 && z.x <= px + 24) {
              blockingPlant = p;
              break;
            }
          }
        }

        if (blockingPlant) {
          const factor = z.slowTimer > 0 ? 0.5 : 1;
          blockingPlant.hp -= z.dps * factor * dt;

          // Spike Wall-nut reflects thorns damage!
          const pDef = PLANT_TYPES[blockingPlant.type];
          if (pDef?.thornsDps) {
            let reflect = pDef.thornsDps * dt;
            if (z.armor > 0) {
              const absorbed = Math.min(z.armor, reflect);
              z.armor -= absorbed;
              reflect -= absorbed;
            }
            if (reflect > 0) z.hp -= reflect;
          }

          z.chompTimer -= dt;
          if (z.chompTimer <= 0) {
            z.chompTimer = 0.55;
            soundFX.play('chomp');
            spawnParticles(
              s,
              GRID_X + blockingPlant.col * CELL_W + CELL_W / 2,
              GRID_Y + blockingPlant.row * CELL_H + 28,
              '#4ade80',
              3,
              30
            );
          }
        } else {
          const spd = z.speed * (z.slowTimer > 0 ? 0.5 : 1);
          z.x -= spd * dt;
        }

        if (z.x <= 48) {
          const mower = s.mowers[z.row];
          if (mower && mower.state === 'parked') {
            mower.state = 'active';
            soundFX.play('mower');
            s.bannerText = 'Máy Cắt Cỏ Kích Hoạt!';
            s.bannerTimer = 1.6;
          } else if (z.x <= 18 && (!mower || mower.state === 'gone')) {
            breachLoss = true;
          }
        }

        remainingZombies.push(z);
      }
      s.zombies = remainingZombies;

      // Suns update
      const activeSuns = [];
      for (const sun of s.suns) {
        if (sun.collecting) {
          const dx = 28 - sun.x;
          const dy = 22 - sun.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 14) continue;
          sun.x += (dx / dist) * 440 * dt;
          sun.y += (dy / dist) * 440 * dt;
          activeSuns.push(sun);
          continue;
        }

        if (sun.vy < 0) {
          sun.y += sun.vy * dt;
          sun.vy += 65 * dt;
          if (sun.y >= sun.targetY && sun.vy > 0) {
            sun.vy = 0;
            sun.y = sun.targetY;
          }
        } else if (sun.y < sun.targetY) {
          sun.y = Math.min(sun.targetY, sun.y + sun.vy * dt);
        }

        sun.life -= dt;
        if (sun.life > 0) activeSuns.push(sun);
      }
      s.suns = activeSuns;

      s.particles = s.particles.filter((pt) => {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 150 * dt;
        pt.life -= dt;
        return pt.life > 0;
      });
      s.floatingTexts = s.floatingTexts.filter((ft) => {
        ft.y -= 24 * dt;
        ft.life -= dt;
        return ft.life > 0;
      });

      if (breachLoss) {
        soundFX.play('lose');
        setGameState('GAME_OVER');
        syncHudFromEngine();
        return;
      }

      if (
        s.waveIndex >= lvl.waves.length &&
        s.spawnQueue.length === 0 &&
        s.zombies.length === 0
      ) {
        soundFX.play('win');
        setGameState('ROUND_SUMMARY');
        syncHudFromEngine();
      }
    };

    const drawScene = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const s = stateRef.current;
      const lvl = s.level;

      ctx.save();
      ctx.imageSmoothingEnabled = false;

      if (s.shakeTimer > 0) {
        const mag = 4 * (s.shakeTimer / 0.35);
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      // 1. Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, GRID_Y);
      skyGrad.addColorStop(0, lvl.skyTop);
      skyGrad.addColorStop(1, lvl.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_W, GRID_Y);

      if (lvl.theme === 'night' || lvl.theme === 'blood' || lvl.theme === 'boss') {
        ctx.fillStyle = lvl.theme === 'blood' ? '#fca5a5' : '#fef08a';
        ctx.fillRect(460, 8, 22, 22);
        ctx.fillStyle = lvl.skyTop;
        ctx.fillRect(466, 8, 16, 16);
        for (let i = 0; i < 16; i++) {
          const sx = (i * 73 + 29) % CANVAS_W;
          const sy = (i * 19 + 7) % 34;
          ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#cbd5e1';
          ctx.fillRect(sx, sy, 2, 2);
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        [80, 240, 410].forEach((cx, i) => {
          const drift = ((cx + s.elapsed * (6 + i * 2)) % (CANVAS_W + 60)) - 30;
          ctx.fillRect(Math.round(drift), 10 + (i % 2) * 8, 34, 10);
          ctx.fillRect(Math.round(drift) + 6, 5 + (i % 2) * 8, 20, 6);
        });
      }

      // Fence
      ctx.fillStyle = '#4a2e16';
      ctx.fillRect(0, GRID_Y - 12, CANVAS_W, 12);
      for (let fx = 4; fx < CANVAS_W; fx += 24) {
        ctx.fillStyle = '#7c4d25';
        ctx.fillRect(fx, GRID_Y - 16, 14, 14);
        ctx.fillStyle = '#9c6334';
        ctx.fillRect(fx + 2, GRID_Y - 14, 10, 4);
      }

      // 2. Porch & Soil
      ctx.fillStyle = lvl.soil;
      ctx.fillRect(0, GRID_Y, CANVAS_W, CANVAS_H - GRID_Y);
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, GRID_Y, 24, GRID_ROWS * CELL_H);
      ctx.fillStyle = '#64748b';
      for (let py = GRID_Y; py < GRID_Y + GRID_ROWS * CELL_H; py += 14) {
        ctx.fillRect(2, py + 2, 20, 10);
      }
      ctx.fillStyle = '#334155';
      ctx.fillRect(24, GRID_Y, 40, GRID_ROWS * CELL_H);

      // 3. Grass Grid
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const x = GRID_X + c * CELL_W;
          const y = GRID_Y + r * CELL_H;
          ctx.fillStyle = (r + c) % 2 === 0 ? lvl.grassA : lvl.grassB;
          ctx.fillRect(x, y, CELL_W, CELL_H);
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(x + 8, y + 12, 4, 2);
          ctx.fillRect(x + 34, y + 38, 4, 2);
        }
      }
      ctx.fillStyle = lvl.soil;
      ctx.fillRect(
        GRID_X + GRID_COLS * CELL_W,
        GRID_Y,
        CANVAS_W - (GRID_X + GRID_COLS * CELL_W),
        GRID_ROWS * CELL_H
      );

      // Hover Preview
      if (gameStateRef.current === 'PLAYING' && hoverCellRef.current) {
        const { row, col } = hoverCellRef.current;
        const hx = GRID_X + col * CELL_W;
        const hy = GRID_Y + row * CELL_H;
        const occupied = s.plants.some((p) => p.row === row && p.col === col);
        if (shovelRef.current) {
          ctx.fillStyle = occupied ? 'rgba(239, 68, 68, 0.35)' : 'rgba(255, 255, 255, 0.1)';
          ctx.fillRect(hx + 1, hy + 1, CELL_W - 2, CELL_H - 2);
          ctx.strokeStyle = occupied ? '#ef4444' : '#94a3b8';
          ctx.lineWidth = 2;
          ctx.strokeRect(hx + 1, hy + 1, CELL_W - 2, CELL_H - 2);
        } else if (!occupied && selectedSeedRef.current) {
          const def = PLANT_TYPES[selectedSeedRef.current];
          const canAfford = s.sun >= def.cost && (s.cooldowns[def.id] ?? 0) <= 0;
          ctx.fillStyle = canAfford ? 'rgba(253, 224, 71, 0.22)' : 'rgba(239, 68, 68, 0.18)';
          ctx.fillRect(hx + 1, hy + 1, CELL_W - 2, CELL_H - 2);
          drawPixelSprite(ctx, `${def.spriteBase}_0`, def.id, hx + 8, hy + 10, 36, 36, {
            alpha: canAfford ? 0.55 : 0.25,
          });
        }
      }

      // 4. Lawnmowers
      for (const m of s.mowers) {
        if (m.state === 'gone') continue;
        drawPixelSprite(ctx, 'lawnmower', 'lawnmower', m.x, GRID_Y + m.row * CELL_H + 17, 34, 24);
      }

      // 5. Plants
      for (const p of s.plants) {
        const def = PLANT_TYPES[p.type];
        const px = GRID_X + p.col * CELL_W + 7;
        const py = GRID_Y + p.row * CELL_H + 9;
        let frameKey = `${def.spriteBase}_${Math.floor(p.animTime * 3) % 2}`;
        let scaleBoost = 0;

        if (p.type === 'spikewallnut') {
          const ratio = p.hp / p.maxHp;
          if (ratio < 0.35) frameKey = 'spikewallnut_2';
          else if (ratio < 0.7) frameKey = 'spikewallnut_1';
          else frameKey = 'spikewallnut_0';
        } else if (p.type === 'suncherry') {
          const progress = 1 - Math.max(0, p.actionTimer / def.fuseTime);
          frameKey = `suncherry_${Math.floor(p.animTime * 10) % 2}`;
          scaleBoost = Math.round(progress * 8);
        } else if (p.shootFlash > 0) {
          frameKey = `${def.spriteBase}_1`;
        }

        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(px + 6, py + 34, 26, 5);

        drawPixelSprite(
          ctx,
          frameKey,
          p.type,
          px - scaleBoost / 2,
          py - scaleBoost / 2,
          38 + scaleBoost,
          38 + scaleBoost
        );

        if (p.hp < p.maxHp && p.type !== 'suncherry') {
          const bw = 34;
          const bx = px + 2;
          const by = py - 5;
          ctx.fillStyle = 'rgba(0,0,0,0.65)';
          ctx.fillRect(bx, by, bw, 4);
          ctx.fillStyle = p.hp / p.maxHp > 0.4 ? '#22c55e' : '#ef4444';
          ctx.fillRect(bx, by, Math.max(2, Math.round((bw * p.hp) / p.maxHp)), 4);
        }
      }

      // 6. Zombies
      const sortedZombies = [...s.zombies].sort((a, b) => a.row - b.row || a.x - b.x);
      for (const z of sortedZombies) {
        const def = ZOMBIE_TYPES[z.type];
        const frame = Math.floor(z.animTime * (z.isBoss ? 2.5 : 3.6)) % 2;
        let spriteBase = def.spriteBase;
        if (
          (z.type === 'peacone' || z.type === 'icebucket' || z.type === 'newspaper') &&
          z.armor <= 0
        ) {
          spriteBase = 'zombie';
        }
        const spriteKey = `${spriteBase}_${frame}`;
        const paletteKey = def.palette || 'zombie';
        const w = z.isBoss ? 56 : 40;
        const h = z.isBoss ? 52 : 42;
        const zx = Math.round(z.x - w / 2);
        const zy = Math.round(GRID_Y + z.row * CELL_H + (z.isBoss ? 2 : 9));

        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(zx + 8, zy + h - 4, w - 16, 5);

        let tint = null;
        if (z.hitFlash > 0) tint = 'rgba(255, 255, 255, 0.55)';
        else if (z.slowTimer > 0) tint = 'rgba(56, 189, 248, 0.35)';
        else if (z.enraged) tint = 'rgba(239, 68, 68, 0.25)';

        drawPixelSprite(ctx, spriteKey, paletteKey, zx, zy, w, h, { tint });

        const totalMax = z.maxHp + z.maxArmor;
        const totalNow = Math.max(0, z.hp) + Math.max(0, z.armor);
        if (totalNow < totalMax || z.isBoss) {
          const bw = z.isBoss ? 44 : 28;
          const bx = Math.round(z.x - bw / 2);
          const by = zy - 6;
          ctx.fillStyle = 'rgba(0,0,0,0.75)';
          ctx.fillRect(bx, by, bw, 4);
          ctx.fillStyle = z.isBoss ? '#f59e0b' : '#ef4444';
          ctx.fillRect(bx, by, Math.max(2, Math.round((bw * totalNow) / totalMax)), 4);
        }
      }

      // 7. Plant Projectiles (Peas, Ice Peas, Fireballs)
      for (const proj of s.projectiles) {
        const px = Math.round(proj.x);
        const py = Math.round(proj.y);
        if (proj.fire) {
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(px - 6, py - 6, 12, 12);
          ctx.fillStyle = '#f97316';
          ctx.fillRect(px - 5, py - 5, 10, 10);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(px - 2, py - 3, 5, 5);
        } else {
          ctx.fillStyle = proj.slow ? '#0c4a6e' : '#14532d';
          ctx.fillRect(px - 5, py - 5, 10, 10);
          ctx.fillStyle = proj.slow ? '#67e8f9' : '#4ade80';
          ctx.fillRect(px - 4, py - 4, 8, 8);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px - 2, py - 3, 3, 3);
        }
      }

      // 8. Zombie Projectiles (Purple Zombie Peas)
      for (const zp of s.zProjectiles) {
        const px = Math.round(zp.x);
        const py = Math.round(zp.y);
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(px - 4, py - 4, 8, 8);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(px - 3, py - 3, 6, 6);
      }

      // 9. Suns
      for (const sun of s.suns) {
        const blink = !sun.collecting && sun.life < 2.5 && Math.floor(sun.life * 8) % 2 === 0;
        const frame = Math.floor(s.elapsed * 4) % 2;
        const sw = 30;
        const sh = 24;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
        ctx.fillRect(Math.round(sun.x - 17), Math.round(sun.y - 14), 34, 28);
        drawPixelSprite(
          ctx,
          `sun_${frame}`,
          'sun',
          sun.x - sw / 2,
          sun.y - sh / 2,
          sw,
          sh,
          { alpha: blink ? 0.45 : 1 }
        );
      }

      // 10. Particles & Floating Texts
      for (const pt of s.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      for (const ft of s.floatingTexts) {
        ctx.globalAlpha = Math.min(1, ft.life * 1.4);
        ctx.fillStyle = '#000000';
        ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      }
      ctx.globalAlpha = 1;

      if (s.bannerTimer > 0 && s.bannerText) {
        const alpha = Math.min(1, s.bannerTimer * 1.5);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(CANVAS_W / 2 - 145, 10, 290, 26);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.strokeRect(CANVAS_W / 2 - 145, 10, 290, 26);
        ctx.font = 'bold 12px "Philosopher", sans-serif';
        ctx.fillStyle = '#fde047';
        ctx.fillText(s.bannerText, CANVAS_W / 2, 27);
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    };

    const loop = (now) => {
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (gameStateRef.current === 'PLAYING') {
        const dt = rawDt * speedRef.current;
        updateSimulation(dt);
        hudTick += rawDt;
        if (hudTick >= 0.08) {
          hudTick = 0;
          syncHudFromEngine();
        }
      }

      drawScene();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [syncHudFromEngine]);

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handleCanvasMove = (e) => {
    const pt = getCanvasCoords(e);
    if (!pt) {
      hoverCellRef.current = null;
      return;
    }
    const col = Math.floor((pt.x - GRID_X) / CELL_W);
    const row = Math.floor((pt.y - GRID_Y) / CELL_H);
    if (col >= 0 && col < GRID_COLS && row >= 0 && row < GRID_ROWS) {
      hoverCellRef.current = { row, col };
    } else {
      hoverCellRef.current = null;
    }
  };

  const handleCanvasClick = (e) => {
    if (gameState !== 'PLAYING') return;
    const pt = getCanvasCoords(e);
    if (!pt) return;
    const s = stateRef.current;

    for (let i = s.suns.length - 1; i >= 0; i--) {
      const sun = s.suns[i];
      if (!sun.collecting && Math.hypot(pt.x - sun.x, pt.y - sun.y) <= 24) {
        sun.collecting = true;
        s.sun += sun.value;
        s.score += 5;
        soundFX.play('sun');
        s.floatingTexts.push({
          x: sun.x,
          y: sun.y - 10,
          text: `+${sun.value}`,
          color: '#fde047',
          life: 0.7,
        });
        syncHudFromEngine();
        return;
      }
    }

    const col = Math.floor((pt.x - GRID_X) / CELL_W);
    const row = Math.floor((pt.y - GRID_Y) / CELL_H);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return;

    const existingIdx = s.plants.findIndex((p) => p.row === row && p.col === col);

    if (shovelActive) {
      if (existingIdx !== -1) {
        s.plants.splice(existingIdx, 1);
        soundFX.play('dig');
        spawnParticles(
          s,
          GRID_X + col * CELL_W + CELL_W / 2,
          GRID_Y + row * CELL_H + CELL_H / 2,
          '#92400e',
          6,
          45
        );
        setShovelActive(false);
      }
      return;
    }

    if (!selectedSeed || existingIdx !== -1) return;
    const def = PLANT_TYPES[selectedSeed];
    if (!def) return;
    if (s.sun < def.cost || (s.cooldowns[def.id] ?? 0) > 0) return;

    s.sun -= def.cost;
    s.cooldowns[def.id] = def.cooldown;
    s.plants.push({
      id: s.nextEntityId++,
      type: def.id,
      row,
      col,
      hp: def.hp,
      maxHp: def.hp,
      sunTimer: def.sunInterval ? def.sunInterval * 0.55 : 0,
      actionTimer: def.id === 'suncherry' ? def.fuseTime : 0.4,
      burstRemaining: 0,
      burstTimer: 0,
      shootFlash: 0,
      animTime: Math.random() * 2,
    });
    soundFX.play('plant');
    spawnParticles(
      s,
      GRID_X + col * CELL_W + CELL_W / 2,
      GRID_Y + row * CELL_H + CELL_H - 10,
      '#4ade80',
      6,
      40
    );
    syncHudFromEngine();
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (gameState !== 'PLAYING' && gameState !== 'PAUSED' && !isFullscreen) return;
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (shovelRef.current || selectedSeedRef.current) {
          setShovelActive(false);
        }
        if (isFullscreen) {
          e.stopPropagation();
          setIsFullscreen(false);
        }
        return;
      }

      if (e.key.toLowerCase() === 'f') {
        setIsFullscreen((prev) => !prev);
        return;
      }

      if (e.key.toLowerCase() === 'x') {
        setShovelActive((prev) => !prev);
        return;
      }

      if (e.key === ' ' && (gameState === 'PLAYING' || gameState === 'PAUSED')) {
        e.preventDefault();
        setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
        return;
      }

      if (/^[1-6]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const plant = PLANT_LIST[idx];
        if (plant && levelIndex + 1 >= plant.unlockLevel) {
          setShovelActive(false);
          setSelectedSeed(plant.id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [gameState, isFullscreen, levelIndex]);

  const currentLevel = LEVELS[levelIndex] || LEVELS[0];
  const waveNumber = Math.max(1, Math.min(currentLevel.waves.length, stateRef.current.waveIndex || 1));

  const gameView = (
    <div
      className={`pvz-shell ${isFullscreen ? 'pvz-fullscreen' : ''}`}
      onContextMenu={(e) => {
        e.preventDefault();
        setShovelActive(false);
        setSelectedSeed('');
      }}
    >
      <div className="pvz-topbar">
        <div className="pvz-title-group">
          <strong className="pvz-title">PvZ Bản Lai · Pixel</strong>
          <span className="pvz-stage-label">{currentLevel.name}</span>
        </div>

        <div className="pvz-controls">
          {gameState === 'PLAYING' || gameState === 'PAUSED' ? (
            <>
              <button
                type="button"
                className="pvz-btn"
                onClick={() => setSpeedMult((s) => (s === 1 ? 2 : 1))}
                title="Tốc độ game"
              >
                {speedMult}x
              </button>
              <button
                type="button"
                className="pvz-btn"
                onClick={() =>
                  setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'))
                }
              >
                {gameState === 'PAUSED' ? 'Tiếp Tục' : 'Tạm Dừng'}
              </button>
            </>
          ) : null}

          <button
            type="button"
            className="pvz-btn"
            onClick={toggleMute}
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {muted ? 'Tắt Tiếng' : 'Âm Thanh'}
          </button>

          <button
            type="button"
            className="pvz-btn pvz-btn-accent"
            onClick={() => setIsFullscreen((prev) => !prev)}
          >
            {isFullscreen ? 'Thu Nhỏ' : 'Toàn Màn Hình'}
          </button>
        </div>
      </div>

      <div className="pvz-hud-bar">
        <div className="pvz-sun-counter" aria-label={`Mặt trời: ${hud.sun}`}>
          {seedIcons.sun ? (
            <img src={seedIcons.sun} alt="Sun" className="pvz-pixel-img" />
          ) : null}
          <span className="pvz-num">{hud.sun}</span>
        </div>

        <div className="pvz-seeds" role="group" aria-label="Chọn cây lai">
          {PLANT_LIST.map((plant) => {
            const unlocked = levelIndex + 1 >= plant.unlockLevel;
            const cd = hud.cooldowns[plant.id] || 0;
            const affordable = hud.sun >= plant.cost;
            const active = !shovelActive && selectedSeed === plant.id;
            const disabled = !unlocked || cd > 0 || !affordable || gameState !== 'PLAYING';

            return (
              <button
                key={plant.id}
                type="button"
                disabled={!unlocked}
                className={`pvz-seed-card ${active ? 'active' : ''} ${
                  disabled ? 'dim' : ''
                }`}
                onClick={() => {
                  if (!unlocked) return;
                  setShovelActive(false);
                  setSelectedSeed((prev) => (prev === plant.id ? '' : plant.id));
                }}
                title={`${plant.name} (${plant.cost} Mặt Trời) — ${plant.role}`}
              >
                <span className="pvz-seed-key">{plant.keyHint}</span>
                {seedIcons[plant.id] ? (
                  <img
                    src={seedIcons[plant.id]}
                    alt={plant.name}
                    className="pvz-pixel-img pvz-seed-sprite"
                  />
                ) : null}
                <span className="pvz-seed-cost pvz-num">
                  {unlocked ? plant.cost : `M${plant.unlockLevel}`}
                </span>

                {cd > 0 && unlocked ? (
                  <span
                    className="pvz-cooldown-mask"
                    style={{ height: `${Math.min(100, (cd / plant.cooldown) * 100)}%` }}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`pvz-shovel-btn ${shovelActive ? 'active' : ''}`}
          onClick={() => setShovelActive((prev) => !prev)}
          disabled={gameState !== 'PLAYING'}
          title="Xẻng đào cây (Phím X)"
        >
          {seedIcons.shovel ? (
            <img src={seedIcons.shovel} alt="Xẻng" className="pvz-pixel-img" />
          ) : null}
          <span>Xẻng</span>
        </button>
      </div>

      <div className="pvz-stage-wrap">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="pvz-canvas"
          onMouseMove={handleCanvasMove}
          onMouseLeave={() => {
            hoverCellRef.current = null;
          }}
          onClick={handleCanvasClick}
        />

        {gameState === 'TITLE_MENU' && (
          <div className="pvz-overlay">
            <div className="pvz-overlay-card">
              <h3 className="pvz-overlay-title">PvZ Bản Lai · Pixel 2D</h3>
              <p className="pvz-overlay-sub">
                Cây lai song hành hai kỹ năng! Trồng Đậu Hướng Dương, Óc Chó Gai Thép và Súng Máy Hỏa Đậu qua 5 màn.
              </p>

              <div className="pvz-level-grid" role="group" aria-label="Chọn màn chơi">
                {LEVELS.map((lvl, idx) => {
                  const selected = idx === levelIndex;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      className={`pvz-level-pill ${selected ? 'active' : ''}`}
                      onClick={() => {
                        setLevelIndex(idx);
                        stateRef.current = createInitialEngineState(idx);
                        syncHudFromEngine();
                      }}
                    >
                      Màn {lvl.id}
                    </button>
                  );
                })}
              </div>

              <p className="pvz-level-desc">{currentLevel.subtitle}</p>

              <div className="pvz-overlay-actions">
                <button
                  type="button"
                  className="factory-btn-primary"
                  onClick={() => startLevel(levelIndex)}
                >
                  Bắt Đầu Màn {currentLevel.id}
                </button>
                <a
                  href={HYBRID_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="factory-btn-ghost"
                >
                  Bản Windows (.exe) ↗
                </a>
              </div>
            </div>
          </div>
        )}

        {gameState === 'PAUSED' && (
          <div className="pvz-overlay">
            <div className="pvz-overlay-card">
              <h3 className="pvz-overlay-title">Tạm Dừng</h3>
              <p className="pvz-overlay-sub">
                Đợt {waveNumber}/{currentLevel.waves.length} · Điểm {hud.score}
              </p>
              <div className="pvz-overlay-actions">
                <button
                  type="button"
                  className="factory-btn-primary"
                  onClick={() => setGameState('PLAYING')}
                >
                  Chơi Tiếp
                </button>
                <button
                  type="button"
                  className="factory-btn-ghost"
                  onClick={() => startLevel(levelIndex)}
                >
                  Chơi Lại
                </button>
                <button
                  type="button"
                  className="factory-btn-ghost"
                  onClick={() => setGameState('TITLE_MENU')}
                >
                  Chọn Màn
                </button>
              </div>
            </div>
          </div>
        )}

        {gameState === 'ROUND_SUMMARY' && (
          <div className="pvz-overlay">
            <div className="pvz-overlay-card">
              <h3 className="pvz-overlay-title">
                {levelIndex === LEVELS.length - 1 ? 'Toàn Thắng Bản Lai!' : `Qua Màn ${currentLevel.id}!`}
              </h3>
              <p className="pvz-overlay-sub">
                Đã hạ {hud.kills} Zombie · Điểm số: {hud.score} · Mặt Trời dư: {hud.sun}
              </p>
              <div className="pvz-overlay-actions">
                {levelIndex < LEVELS.length - 1 ? (
                  <button
                    type="button"
                    className="factory-btn-primary"
                    onClick={() => startLevel(levelIndex + 1)}
                  >
                    Màn Tiếp Theo
                  </button>
                ) : null}
                <button
                  type="button"
                  className="factory-btn-ghost"
                  onClick={() => startLevel(levelIndex)}
                >
                  Chơi Lại
                </button>
                <button
                  type="button"
                  className="factory-btn-ghost"
                  onClick={() => setGameState('TITLE_MENU')}
                >
                  Chọn Màn
                </button>
              </div>
            </div>
          </div>
        )}

        {gameState === 'GAME_OVER' && (
          <div className="pvz-overlay">
            <div className="pvz-overlay-card">
              <h3 className="pvz-overlay-title" style={{ color: '#f87171' }}>
                Zombie Đã Phá Vỡ Phòng Tuyến!
              </h3>
              <p className="pvz-overlay-sub">
                Đợt {waveNumber}/{currentLevel.waves.length} · Đã hạ {hud.kills} Zombie · Điểm {hud.score}
              </p>
              <div className="pvz-overlay-actions">
                <button
                  type="button"
                  className="factory-btn-primary"
                  onClick={() => startLevel(levelIndex)}
                >
                  Thử Lại
                </button>
                <button
                  type="button"
                  className="factory-btn-ghost"
                  onClick={() => setGameState('TITLE_MENU')}
                >
                  Chọn Màn
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="pvz-footer">
        <span className="pvz-num">
          Đợt {waveNumber}/{currentLevel.waves.length} · Hạ {hud.kills} · Điểm {hud.score}
        </span>
        <span className="pvz-hint-text">
          Phím 1-6: Chọn cây · X: Xẻng · Space: Dừng · F: Toàn màn hình
        </span>
      </div>
    </div>
  );

  if (isFullscreen && typeof document !== 'undefined') {
    return createPortal(gameView, document.body);
  }

  return gameView;
}
