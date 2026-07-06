import React, { useEffect, useRef, useState } from 'react';
import { AssistantState } from '../types';

interface ThreeDGirlProps {
  assistantState: AssistantState;
  modelAudioLevel: number;
  userAudioLevel: number;
  micActive: boolean;
  className?: string;
}

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

export default function ThreeDGirl({
  assistantState,
  modelAudioLevel,
  userAudioLevel,
  micActive,
  className = '',
}: ThreeDGirlProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Mouse coordinates for tracking (parallaxes)
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const mouseRef = useRef({ x: 0, y: 0, currentX: 0, currentY: 0 });

  // Animation states & spring metrics
  const animationRef = useRef<number | null>(null);
  const blinkTimerRef = useRef<number>(0);
  const isBlinkingRef = useRef<boolean>(false);
  const blushOpacityRef = useRef<number>(0.2);
  const pigtailSwingRef = useRef<number>(0);
  const breathingOffsetRef = useRef<number>(0);
  const eyeHighlightXRef = useRef<number>(0);

  // Smooth audio level interpolation for mouth lip-sync
  const smoothAudioLevelRef = useRef<number>(0);

  // Track state transitions to trigger expression changes
  const lastStateRef = useRef<AssistantState>(assistantState);

  // Hover/Interact state
  const isHoveredRef = useRef<boolean>(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      // Normalize mouse coordinates to [-1, 1] relative to center
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      mouseRef.current.x = Math.max(-1, Math.min(1, x));
      mouseRef.current.y = Math.max(-1, Math.min(1, y));
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Set up resize observer for crisp canvas quality
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      // Ensure squared aspect ratio matching the visualizer bounds
      const size = Math.min(rect.width, rect.height) || 240;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
    };

    const observer = new ResizeObserver(() => {
      resizeCanvas();
    });

    observer.observe(containerRef.current);
    resizeCanvas();

    return () => {
      observer.disconnect();
    };
  }, []);

  // Main high-fidelity drawing loops
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;

    const render = () => {
      time += 0.05;
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Center and scale calculations
      const cx = width / 2;
      const cy = height / 2;
      const baseScale = (width / 2.8) / dpr; // Adapt projection scale based on container size

      // Mouse smoothing / interpolation
      const mouseData = mouseRef.current;
      mouseData.currentX += (mouseData.x - mouseData.currentX) * 0.12;
      mouseData.currentY += (mouseData.y - mouseData.currentY) * 0.12;

      // Continuous breathing bob
      const breathing = Math.sin(time * 0.8) * 3;
      breathingOffsetRef.current = breathing;

      // Pigtail swaying physics simulation (swinging offset)
      const targetSwing = Math.sin(time * 1.5) * 8 + mouseData.currentX * 12;
      pigtailSwingRef.current += (targetSwing - pigtailSwingRef.current) * 0.1;

      // Handle blink state timers
      blinkTimerRef.current += 1;
      if (isBlinkingRef.current) {
        if (blinkTimerRef.current > 8) {
          isBlinkingRef.current = false;
          blinkTimerRef.current = 0;
        }
      } else {
        // Random blink interval (approx 3-5 seconds)
        if (blinkTimerRef.current > 200 + Math.random() * 200) {
          isBlinkingRef.current = true;
          blinkTimerRef.current = 0;
        }
      }

      // Smooth audio levels for mouth
      const targetAudio = (assistantState === 'speaking' || assistantState === 'singing') ? modelAudioLevel : 0;
      smoothAudioLevelRef.current += (targetAudio - smoothAudioLevelRef.current) * 0.35;

      // Define 3D Rotation Angles based on mouse & assistantState
      let targetPitch = mouseData.currentY * 0.28; // looking up/down
      let targetYaw = mouseData.currentX * 0.38;   // looking left/right
      let targetRoll = mouseData.currentX * 0.08;  // head roll tilt

      // Adjust angles slightly for expressions
      if (assistantState === 'thinking') {
        // Tilt head upwards and to the side slightly
        targetPitch = -0.15 + Math.sin(time * 0.4) * 0.04;
        targetYaw = -0.12 + Math.cos(time * 0.4) * 0.03;
        targetRoll = -0.05;
      } else if (assistantState === 'singing') {
        // Energetic head sway and rhythmic bop matching original female melody
        targetPitch = -0.04 + Math.sin(time * 1.6) * 0.06;
        targetYaw = Math.sin(time * 0.8) * 0.15;
        targetRoll = Math.sin(time * 0.8) * 0.05;
      } else if (assistantState === 'sleeping') {
        // Drop head forward slightly
        targetPitch = 0.08 + Math.sin(time * 0.3) * 0.02;
        targetYaw = Math.sin(time * 0.15) * 0.03;
        targetRoll = 0;
      } else if (assistantState === 'interrupted') {
        // Head jerks back / up in surprise
        targetPitch = -0.12;
        targetYaw = mouseData.currentX * 0.15;
        targetRoll = Math.sin(time * 5) * 0.02;
      }

      // Projection function that applies 3D transforms
      const project = (pt: Point3D): ProjectedPoint => {
        // Apply Head Bob/Breathing translation first
        const bx = pt.x;
        const by = pt.y + breathing * 0.2; // Translate up and down slightly
        const bz = pt.z;

        // Yaw (Rotation around Y axis)
        const cosY = Math.cos(targetYaw);
        const sinY = Math.sin(targetYaw);
        const x1 = bx * cosY - bz * sinY;
        const z1 = bx * sinY + bz * cosY;

        // Pitch (Rotation around X axis)
        const cosX = Math.cos(targetPitch);
        const sinX = Math.sin(targetPitch);
        const y1 = by * cosX - z1 * sinX;
        const z2 = by * sinX + z1 * cosX;

        // Roll (Rotation around Z axis)
        const cosZ = Math.cos(targetRoll);
        const sinZ = Math.sin(targetRoll);
        const x2 = x1 * cosZ - y1 * sinZ;
        const y2 = x1 * sinZ + y1 * cosZ;

        // Perspective scaling calculation
        const focalLength = 320;
        const pScale = focalLength / (focalLength + z2);

        return {
          x: x2 * pScale * baseScale * dpr + cx,
          y: y2 * pScale * baseScale * dpr + cy,
          z: z2,
          scale: pScale * baseScale * dpr
        };
      };

      // Theme color declarations depending on ARYA's current state
      let primaryGlow = 'rgba(6, 182, 212, 0.45)'; // cyan
      let accentGlow = 'rgba(168, 85, 247, 0.45)'; // purple
      let outlineColor = '#06b6d4';
      let headphoneGlow = 'rgba(6, 182, 212, 0.6)';

      if (assistantState === 'listening') {
        primaryGlow = 'rgba(34, 197, 94, 0.45)'; // green
        accentGlow = 'rgba(6, 182, 212, 0.4)';  // cyan
        outlineColor = '#22c55e';
        headphoneGlow = 'rgba(34, 197, 94, 0.6)';
      } else if (assistantState === 'thinking') {
        primaryGlow = 'rgba(234, 179, 8, 0.45)'; // yellow
        accentGlow = 'rgba(147, 51, 234, 0.35)'; // purple
        outlineColor = '#eab308';
        headphoneGlow = 'rgba(234, 179, 8, 0.6)';
      } else if (assistantState === 'speaking') {
        primaryGlow = 'rgba(6, 182, 212, 0.55)'; // high glowing cyan
        accentGlow = 'rgba(147, 51, 234, 0.5)';  // high glowing purple
        outlineColor = '#22d3ee';
        headphoneGlow = `rgba(34, 211, 238, ${0.5 + Math.sin(time * 3) * 0.25})`;
      } else if (assistantState === 'singing') {
        primaryGlow = 'rgba(236, 72, 153, 0.6)'; // beautiful bright pink/fuchsia glow
        accentGlow = 'rgba(168, 85, 247, 0.65)';  // glowing purple
        outlineColor = '#ec4899'; // gorgeous pink outline
        headphoneGlow = `rgba(236, 72, 153, ${0.6 + Math.sin(time * 3) * 0.25})`;
      } else if (assistantState === 'interrupted') {
        primaryGlow = 'rgba(239, 68, 68, 0.5)';   // red
        accentGlow = 'rgba(249, 115, 22, 0.4)';  // orange
        outlineColor = '#ef4444';
        headphoneGlow = 'rgba(239, 68, 68, 0.7)';
      } else if (assistantState === 'sleeping' || !micActive) {
        primaryGlow = 'rgba(147, 51, 234, 0.25)'; // muted purple
        accentGlow = 'rgba(30, 41, 59, 0.3)';    // slate
        outlineColor = '#a855f7';
        headphoneGlow = 'rgba(168, 85, 247, 0.3)';
      }

      // DRAWING LAYER 0: FUTURISTIC HUD RING / BACK CIRCLE
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 110 * dpr, 0, Math.PI * 2);
      ctx.strokeStyle = outlineColor + '12';
      ctx.lineWidth = 3 * dpr;
      ctx.stroke();

      // Rotating dashed HUD ring
      ctx.beginPath();
      ctx.arc(cx, cy, 118 * dpr, time * 0.2, time * 0.2 + Math.PI * 1.5);
      ctx.strokeStyle = outlineColor + '20';
      ctx.setLineDash([12 * dpr, 24 * dpr]);
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();
      ctx.restore();

      // DRAWING LAYER 1: BACK HAIR (Flowing Behind)
      const bhPoints = [
        project({ x: -45, y: -25, z: -15 }),
        project({ x: -50, y: 35, z: -15 }),
        project({ x: -25, y: 65, z: -10 }),
        project({ x: 0, y: 70, z: -10 }),
        project({ x: 25, y: 65, z: -10 }),
        project({ x: 50, y: 35, z: -15 }),
        project({ x: 45, y: -25, z: -15 }),
      ];

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bhPoints[0].x, bhPoints[0].y);
      for (let i = 1; i < bhPoints.length; i++) {
        ctx.lineTo(bhPoints[i].x, bhPoints[i].y);
      }
      ctx.closePath();
      const hairGrad = ctx.createLinearGradient(cx, cy - 60 * dpr, cx, cy + 90 * dpr);
      hairGrad.addColorStop(0, '#10062a');
      hairGrad.addColorStop(0.6, '#200e52');
      hairGrad.addColorStop(1, outlineColor + '80'); // glowing tips!
      ctx.fillStyle = hairGrad;
      ctx.fill();
      ctx.strokeStyle = outlineColor + '30';
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();
      ctx.restore();

      // DRAWING LAYER 2: TWIN-TAILS / PIGTAILS (WITH PHYSICAL SPRING SWING)
      const drawPigtail = (side: number) => {
        const tie = project({ x: 45 * side, y: -30, z: -5 });
        const swingX = pigtailSwingRef.current * side;
        const middle = {
          x: tie.x + 18 * dpr * side + swingX * 0.6,
          y: tie.y + 35 * dpr + breathing * 0.1,
        };
        const end = {
          x: tie.x + 35 * dpr * side + swingX * 1.2,
          y: tie.y + 80 * dpr,
        };

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(tie.x, tie.y);
        ctx.quadraticCurveTo(middle.x, middle.y, end.x, end.y);
        ctx.lineTo(end.x - 6 * dpr * side, end.y);
        ctx.quadraticCurveTo(middle.x - 4 * dpr * side, middle.y - 2 * dpr, tie.x - 4 * dpr * side, tie.y);
        ctx.closePath();
        
        const ptGrad = ctx.createLinearGradient(tie.x, tie.y, end.x, end.y);
        ptGrad.addColorStop(0, '#1a054a');
        ptGrad.addColorStop(0.5, '#40157d');
        ptGrad.addColorStop(1, outlineColor);
        ctx.fillStyle = ptGrad;
        ctx.fill();

        // High-glowing accent stroke for sci-fi look
        ctx.strokeStyle = outlineColor + 'cc';
        ctx.lineWidth = 1.5 * dpr;
        ctx.stroke();
        ctx.restore();

        // Glowing hair ties
        ctx.save();
        ctx.beginPath();
        ctx.arc(tie.x, tie.y, 6 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = outlineColor;
        ctx.shadowBlur = 10 * dpr;
        ctx.shadowColor = outlineColor;
        ctx.fill();
        ctx.restore();
      };
      drawPigtail(-1); // Left Pigtail
      drawPigtail(1);  // Right Pigtail

      // DRAWING LAYER 3: NECK & BODY
      const nTopLeft = project({ x: -14, y: 35, z: 5 });
      const nTopRight = project({ x: 14, y: 35, z: 5 });
      const nBottomLeft = project({ x: -16, y: 65, z: 8 });
      const nBottomRight = project({ x: 16, y: 65, z: 8 });

      // Drawing neck
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(nTopLeft.x, nTopLeft.y);
      ctx.lineTo(nTopRight.x, nTopRight.y);
      ctx.lineTo(nBottomRight.x, nBottomRight.y);
      ctx.lineTo(nBottomLeft.x, nBottomLeft.y);
      ctx.closePath();
      const neckGrad = ctx.createLinearGradient(cx, nTopLeft.y, cx, nBottomLeft.y);
      neckGrad.addColorStop(0, '#e5ebff');
      neckGrad.addColorStop(1, '#bec7eb');
      ctx.fillStyle = neckGrad;
      ctx.fill();
      ctx.restore();

      // Cyber Neck Choker collar with glowing led
      const collarLeft = project({ x: -15, y: 50, z: 7 });
      const collarRight = project({ x: 15, y: 50, z: 7 });
      const collarMid = project({ x: 0, y: 52, z: 12 });
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(collarLeft.x, collarLeft.y);
      ctx.quadraticCurveTo(collarMid.x, collarMid.y, collarRight.x, collarRight.y);
      ctx.strokeStyle = '#1a2035';
      ctx.lineWidth = 5 * dpr;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Glowing LED on choker
      ctx.beginPath();
      ctx.arc(collarMid.x, collarMid.y, 2.5 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = outlineColor;
      ctx.shadowBlur = 8 * dpr;
      ctx.shadowColor = outlineColor;
      ctx.fill();
      ctx.restore();

      // Cybernetic Body/Jacket shoulders
      const bodyL = project({ x: -45, y: 80, z: 10 });
      const bodyR = project({ x: 45, y: 80, z: 10 });
      const chestCenter = project({ x: 0, y: 110, z: 15 });

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(nBottomLeft.x, nBottomLeft.y);
      ctx.lineTo(bodyL.x, bodyL.y);
      ctx.quadraticCurveTo(chestCenter.x - 10 * dpr, chestCenter.y, chestCenter.x, chestCenter.y);
      ctx.quadraticCurveTo(chestCenter.x + 10 * dpr, chestCenter.y, bodyR.x, bodyR.y);
      ctx.lineTo(nBottomRight.x, nBottomRight.y);
      ctx.closePath();

      const suitGrad = ctx.createLinearGradient(cx, nBottomLeft.y, cx, chestCenter.y);
      suitGrad.addColorStop(0, '#101428');
      suitGrad.addColorStop(1, '#050710');
      ctx.fillStyle = suitGrad;
      ctx.fill();

      // Neon collar glow lines
      ctx.beginPath();
      ctx.moveTo(bodyL.x, bodyL.y);
      ctx.quadraticCurveTo(chestCenter.x - 8 * dpr, chestCenter.y - 12 * dpr, chestCenter.x, chestCenter.y - 10 * dpr);
      ctx.quadraticCurveTo(chestCenter.x + 8 * dpr, chestCenter.y - 12 * dpr, bodyR.x, bodyR.y);
      ctx.strokeStyle = outlineColor;
      ctx.shadowBlur = 12 * dpr;
      ctx.shadowColor = outlineColor;
      ctx.lineWidth = 2 * dpr;
      ctx.stroke();
      ctx.restore();

      // DRAWING LAYER 4: FACE SKIN (Jaw contour)
      const jawPoints = [
        project({ x: -32, y: -25, z: 12 }), // L temple
        project({ x: -37, y: 5, z: 15 }),  // L cheek
        project({ x: -25, y: 32, z: 15 }), // L jaw
        project({ x: 0, y: 44, z: 18 }),   // Chin
        project({ x: 25, y: 32, z: 15 }),  // R jaw
        project({ x: 37, y: 5, z: 15 }),   // R cheek
        project({ x: 32, y: -25, z: 12 }), // R temple
      ];

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(jawPoints[0].x, jawPoints[0].y);
      for (let i = 1; i < jawPoints.length; i++) {
        ctx.lineTo(jawPoints[i].x, jawPoints[i].y);
      }
      ctx.closePath();
      const faceGrad = ctx.createLinearGradient(cx, jawPoints[0].y, cx, jawPoints[3].y);
      faceGrad.addColorStop(0, '#f9faff');
      faceGrad.addColorStop(1, '#e3e8fc');
      ctx.fillStyle = faceGrad;
      ctx.fill();
      ctx.restore();

      // Soft Holographic blush cheeks
      const blushL = project({ x: -20, y: 4, z: 18 });
      const blushR = project({ x: 20, y: 4, z: 18 });
      const blushRadius = 11 * dpr;

      ctx.save();
      ctx.globalAlpha = assistantState === 'speaking' ? 0.35 + Math.sin(time * 2) * 0.1 : 0.2;
      const blushGradL = ctx.createRadialGradient(blushL.x, blushL.y, 0, blushL.x, blushL.y, blushRadius);
      blushGradL.addColorStop(0, outlineColor);
      blushGradL.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = blushGradL;
      ctx.beginPath();
      ctx.arc(blushL.x, blushL.y, blushRadius, 0, Math.PI * 2);
      ctx.fill();

      const blushGradR = ctx.createRadialGradient(blushR.x, blushR.y, 0, blushR.x, blushR.y, blushRadius);
      blushGradR.addColorStop(0, outlineColor);
      blushGradR.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = blushGradR;
      ctx.beginPath();
      ctx.arc(blushR.x, blushR.y, blushRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // DRAWING LAYER 5: EYES (With Blinking)
      const drawEye = (side: number) => {
        const eyeCenter = project({ x: 15 * side, y: -7, z: 18 });
        const eyeWidth = 14 * dpr;
        const eyeHeight = 15 * dpr;

        ctx.save();
        
        // If blinking or sleeping, draw gorgeous sleeping cyber lashes
        if (isBlinkingRef.current || assistantState === 'sleeping') {
          const lOuter = project({ x: 23 * side, y: -7, z: 18 });
          const lInner = project({ x: 8 * side, y: -7, z: 18 });
          const lMid = project({ x: 15.5 * side, y: -5, z: 20 });

          ctx.beginPath();
          ctx.moveTo(lInner.x, lInner.y);
          ctx.quadraticCurveTo(lMid.x, lMid.y, lOuter.x, lOuter.y);
          ctx.strokeStyle = '#1e1c3a';
          ctx.lineWidth = 3.5 * dpr;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Cute bottom lash curve
          ctx.beginPath();
          ctx.moveTo(lInner.x, lInner.y + 2 * dpr);
          ctx.quadraticCurveTo(lMid.x, lMid.y + 1 * dpr, lOuter.x, lOuter.y + 1 * dpr);
          ctx.strokeStyle = outlineColor + '80';
          ctx.lineWidth = 1 * dpr;
          ctx.stroke();
          ctx.restore();
          return;
        }

        // Draw regular open eyes
        // Draw white eye bases (clipping mask path for the iris)
        ctx.beginPath();
        const lOuter = project({ x: 23.5 * side, y: -8, z: 18 });
        const lInner = project({ x: 7 * side, y: -8, z: 18 });
        const lTop = project({ x: 15.2 * side, y: -13, z: 19 });
        const lBottom = project({ x: 15.2 * side, y: -3, z: 19 });

        ctx.moveTo(lInner.x, lInner.y);
        ctx.quadraticCurveTo(lTop.x, lTop.y, lOuter.x, lOuter.y);
        ctx.quadraticCurveTo(lBottom.x, lBottom.y, lInner.x, lInner.y);
        ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.clip(); // clip iris to eye boundaries

        // DRAW IRIS
        // Iris shifts direction slightly depending on mouse coordinates (eye focus)
        const eyeLookX = mouseData.currentX * 3.5 * dpr;
        const eyeLookY = mouseData.currentY * 2.2 * dpr;

        // Custom iris direction if thinking
        const activeLookX = assistantState === 'thinking' ? -3.5 * dpr : eyeLookX;
        const activeLookY = assistantState === 'thinking' ? -4 * dpr : eyeLookY;

        ctx.beginPath();
        ctx.arc(eyeCenter.x + activeLookX, eyeCenter.y + activeLookY, 7.5 * dpr, 0, Math.PI * 2);
        const irisGrad = ctx.createRadialGradient(
          eyeCenter.x + activeLookX, eyeCenter.y + activeLookY, 0,
          eyeCenter.x + activeLookX, eyeCenter.y + activeLookY, 7.5 * dpr
        );
        
        // Dynamic cyber eye colors matching theme!
        irisGrad.addColorStop(0, '#0a0d24');
        irisGrad.addColorStop(0.55, outlineColor);
        irisGrad.addColorStop(1, '#1b053d');
        ctx.fillStyle = irisGrad;
        ctx.fill();

        // Draw dynamic star glow or vertical pupil lines inside cyber eyes
        ctx.beginPath();
        ctx.rect(eyeCenter.x + activeLookX - 1.5 * dpr, eyeCenter.y + activeLookY - 4 * dpr, 3 * dpr, 8 * dpr);
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 6 * dpr;
        ctx.shadowColor = '#fff';
        ctx.globalAlpha = 0.8;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // Draw white glossy reflection dots
        ctx.beginPath();
        ctx.arc(eyeCenter.x + activeLookX - 3 * dpr, eyeCenter.y + activeLookY - 3 * dpr, 2.5 * dpr, 0, Math.PI * 2);
        ctx.arc(eyeCenter.x + activeLookX + 2 * dpr, eyeCenter.y + activeLookY + 2 * dpr, 1.2 * dpr, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 0;
        ctx.fill();

        ctx.restore(); // remove clip and shadows

        // Draw solid upper black eyelash frame
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(lInner.x - 1 * dpr * side, lInner.y);
        ctx.quadraticCurveTo(lTop.x, lTop.y - 1 * dpr, lOuter.x + 1 * dpr * side, lOuter.y);
        ctx.strokeStyle = '#100f24';
        ctx.lineWidth = 3.5 * dpr;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Glowing eyeliner accent
        ctx.beginPath();
        ctx.moveTo(lInner.x, lInner.y - 1.5 * dpr);
        ctx.quadraticCurveTo(lTop.x, lTop.y - 2.5 * dpr, lOuter.x, lOuter.y - 1.5 * dpr);
        ctx.strokeStyle = outlineColor + 'a5';
        ctx.lineWidth = 1 * dpr;
        ctx.stroke();
        ctx.restore();
      };
      drawEye(-1); // Left Eye
      drawEye(1);  // Right Eye

      // DRAWING LAYER 6: EYEBROWS (Slight emoting)
      const drawEyebrow = (side: number) => {
        let browOffset = 0;
        let browRotate = 0;

        if (assistantState === 'thinking') {
          browOffset = -3 * dpr; // raise slightly
          browRotate = -0.06 * side; // tilt
        } else if (assistantState === 'interrupted') {
          browOffset = -5 * dpr; // raise high in surprise
          browRotate = -0.15 * side;
        } else if (assistantState === 'speaking') {
          // animated eyebrow bounce
          browOffset = (Math.sin(time * 2.5) * 1.5 - 1) * dpr;
        }

        const browL = project({ x: 8 * side, y: -20, z: 18 });
        const browR = project({ x: 23 * side, y: -19, z: 18 });
        const browMid = project({ x: 15.5 * side, y: -22, z: 20 });

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(browL.x, browL.y + browOffset);
        ctx.quadraticCurveTo(browMid.x, browMid.y + browOffset, browR.x, browR.y + browOffset);
        ctx.strokeStyle = '#22194d';
        ctx.lineWidth = 2 * dpr;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      };
      drawEyebrow(-1); // Left Eyebrow
      drawEyebrow(1);  // Right Eyebrow

      // DRAWING LAYER 7: NOSE (Minimalistic)
      const noseTip = project({ x: 0, y: 7, z: 24 });
      const noseBridge = project({ x: 0, y: 1, z: 23 });
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(noseBridge.x, noseBridge.y);
      ctx.lineTo(noseTip.x, noseTip.y);
      ctx.strokeStyle = '#bec5e0';
      ctx.lineWidth = 1.8 * dpr;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // DRAWING LAYER 8: MOUTH (LIP SYNC / TALKING REPLY)
      const mLeft = project({ x: -10, y: 22, z: 18 });
      const mRight = project({ x: 10, y: 22, z: 18 });
      const mCenter = project({ x: 0, y: 22.5, z: 21 });

      const audioLevel = smoothAudioLevelRef.current; // ranges 0 to 1

      ctx.save();

      if ((assistantState === 'speaking' || assistantState === 'singing') && audioLevel > 0.05) {
        // OPEN TALKING MOUTH (Dynamically syncs to voice peak audio!)
        // The vertical open scale responds perfectly to Gemini's volume!
        const openHeight = 3 * dpr + audioLevel * 16 * dpr;
        const mTopCurveY = mCenter.y - 1 * dpr;
        const mBotCurveY = mCenter.y + openHeight;

        // Draw mouth cavity shape
        ctx.beginPath();
        ctx.moveTo(mLeft.x, mLeft.y);
        ctx.bezierCurveTo(cx - 5 * dpr, mTopCurveY, cx + 5 * dpr, mTopCurveY, mRight.x, mRight.y);
        ctx.bezierCurveTo(cx + 6 * dpr, mBotCurveY, cx - 6 * dpr, mBotCurveY, mLeft.x, mLeft.y);
        ctx.closePath();

        const cavityGrad = ctx.createLinearGradient(cx, mTopCurveY, cx, mBotCurveY);
        cavityGrad.addColorStop(0, '#590a2a');
        cavityGrad.addColorStop(1, '#941144');
        ctx.fillStyle = cavityGrad;
        ctx.fill();

        // WHITE TEETH (Cute upper fang / line)
        ctx.beginPath();
        ctx.moveTo(mLeft.x + 2 * dpr, mLeft.y + 0.5 * dpr);
        ctx.quadraticCurveTo(cx, mTopCurveY + 3.5 * dpr, mRight.x - 2 * dpr, mRight.y + 0.5 * dpr);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 * dpr;
        ctx.stroke();

        // TONGUE (At the bottom of open cavity)
        if (openHeight > 7 * dpr) {
          ctx.save();
          // clip within mouth cavity
          ctx.beginPath();
          ctx.moveTo(mLeft.x, mLeft.y);
          ctx.bezierCurveTo(cx - 5 * dpr, mTopCurveY, cx + 5 * dpr, mTopCurveY, mRight.x, mRight.y);
          ctx.bezierCurveTo(cx + 6 * dpr, mBotCurveY, cx - 6 * dpr, mBotCurveY, mLeft.x, mLeft.y);
          ctx.closePath();
          ctx.clip();

          ctx.beginPath();
          ctx.arc(cx, mBotCurveY, 6 * dpr, 0, Math.PI, true);
          ctx.fillStyle = '#ff6b91';
          ctx.fill();
          ctx.restore();
        }

        // GLOWING NEON LIP SHINE OUTLINE
        ctx.beginPath();
        ctx.moveTo(mLeft.x, mLeft.y);
        ctx.bezierCurveTo(cx - 5 * dpr, mTopCurveY, cx + 5 * dpr, mTopCurveY, mRight.x, mRight.y);
        ctx.bezierCurveTo(cx + 6 * dpr, mBotCurveY, cx - 6 * dpr, mBotCurveY, mLeft.x, mLeft.y);
        ctx.closePath();
        ctx.strokeStyle = outlineColor + 'cc';
        ctx.shadowBlur = 8 * dpr;
        ctx.shadowColor = outlineColor;
        ctx.lineWidth = 1 * dpr;
        ctx.stroke();

      } else {
        // CLOSED MOUTH (Sleeping, thinking, listening, or quiet standby)
        let smirkOffset = 0;
        let puckerOffset = 0;

        if (assistantState === 'sleeping') {
          smirkOffset = 0.5 * dpr; // gentle relaxation
        } else if (assistantState === 'thinking') {
          smirkOffset = -1 * dpr; // ponder bite
          puckerOffset = -1.5 * dpr; // slight tilt left
        } else if (assistantState === 'interrupted') {
          // Small surprised 'o' mouth shape
          ctx.beginPath();
          ctx.ellipse(cx, mCenter.y, 3 * dpr, 4 * dpr, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#4a0b22';
          ctx.fill();
          ctx.strokeStyle = '#ff6b91';
          ctx.lineWidth = 1.2 * dpr;
          ctx.stroke();
          ctx.restore();
          return;
        } else {
          // Cute subtle standard smile
          smirkOffset = 2.5 * dpr; 
        }

        ctx.beginPath();
        ctx.moveTo(mLeft.x, mLeft.y);
        ctx.quadraticCurveTo(mCenter.x + puckerOffset, mCenter.y + smirkOffset, mRight.x, mRight.y);
        ctx.strokeStyle = '#1e1a3d';
        ctx.lineWidth = 2 * dpr;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      ctx.restore();

      // DRAWING LAYER 9: HEADSET / HEADPHONES (Glowing earcups on sides)
      const earcupL = project({ x: -44, y: -4, z: -2 });
      const earcupR = project({ x: 44, y: -4, z: -2 });
      const bandPoints = [];
      
      // Arc points for headband
      for (let i = 0; i <= 10; i++) {
        const theta = Math.PI + (i / 10) * Math.PI;
        const hx = Math.cos(theta) * 44;
        const hy = Math.sin(theta) * 25 - 20;
        bandPoints.push(project({ x: hx, y: hy, z: -5 }));
      }

      // Draw headband over hair
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bandPoints[0].x, bandPoints[0].y);
      for (let i = 1; i < bandPoints.length; i++) {
        ctx.lineTo(bandPoints[i].x, bandPoints[i].y);
      }
      ctx.strokeStyle = '#16192d';
      ctx.lineWidth = 4 * dpr;
      ctx.stroke();
      ctx.strokeStyle = outlineColor + '60';
      ctx.lineWidth = 1.2 * dpr;
      ctx.stroke();
      ctx.restore();

      // Draw left & right glowing neon earcups
      const drawEarcup = (pt: ProjectedPoint, side: number) => {
        ctx.save();
        
        // Earcup base oval rotated matching perspective
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, 8 * dpr * pt.scale, 16 * dpr * pt.scale, targetRoll + 0.1 * side, 0, Math.PI * 2);
        ctx.fillStyle = '#0f111c';
        ctx.fill();
        ctx.strokeStyle = '#1c2135';
        ctx.lineWidth = 1.5 * dpr;
        ctx.stroke();

        // Glowing outer holographic LED ring on headphones!
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, 6 * dpr * pt.scale, 13 * dpr * pt.scale, targetRoll + 0.1 * side, 0, Math.PI * 2);
        ctx.strokeStyle = headphoneGlow;
        ctx.shadowBlur = 12 * dpr;
        ctx.shadowColor = outlineColor;
        ctx.lineWidth = 2 * dpr;
        ctx.stroke();

        // Inner core earpiece
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, 3 * dpr * pt.scale, 7 * dpr * pt.scale, targetRoll + 0.1 * side, 0, Math.PI * 2);
        ctx.fillStyle = outlineColor;
        ctx.fill();

        ctx.restore();
      };
      drawEarcup(earcupL, -1);
      drawEarcup(earcupR, 1);

      // DRAWING LAYER 10: FRONT HAIR BANGS (Framing face, overlapping eyes with 3D Parallax!)
      const bangs = [
        // L Side Bang strand
        {
          pts: [
            { x: -35, y: -45, z: 20 },
            { x: -41, y: -10, z: 22 },
            { x: -44, y: 22, z: 18 },
            { x: -37, y: 20, z: 16 },
            { x: -34, y: -15, z: 16 }
          ]
        },
        // L Middle Bang strand
        {
          pts: [
            { x: -28, y: -48, z: 24 },
            { x: -25, y: -20, z: 26 },
            { x: -18, y: -3, z: 27 },
            { x: -13, y: -5, z: 25 },
            { x: -18, y: -25, z: 22 }
          ]
        },
        // Center Bang strand (dangles right in front)
        {
          pts: [
            { x: -10, y: -50, z: 28 },
            { x: -5, y: -15, z: 30 },
            { x: -2, y: 2, z: 30 },
            { x: 3, y: 0, z: 29 },
            { x: 2, y: -20, z: 25 }
          ]
        },
        // R Middle Bang strand
        {
          pts: [
            { x: 28, y: -48, z: 24 },
            { x: 25, y: -20, z: 26 },
            { x: 18, y: -3, z: 27 },
            { x: 13, y: -5, z: 25 },
            { x: 18, y: -25, z: 22 }
          ]
        },
        // R Side Bang strand
        {
          pts: [
            { x: 35, y: -45, z: 20 },
            { x: 41, y: -10, z: 22 },
            { x: 44, y: 22, z: 18 },
            { x: 37, y: 20, z: 16 },
            { x: 34, y: -15, z: 16 }
          ]
        },
      ];

      bangs.forEach((bang) => {
        const projPts = bang.pts.map(p => project(p));
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(projPts[0].x, projPts[0].y);
        for (let i = 1; i < projPts.length; i++) {
          ctx.lineTo(projPts[i].x, projPts[i].y);
        }
        ctx.closePath();
        
        // Hair shades gradient
        const bGrad = ctx.createLinearGradient(cx, projPts[0].y, cx, projPts[2].y);
        bGrad.addColorStop(0, '#1d0c4d');
        bGrad.addColorStop(0.55, '#351280');
        bGrad.addColorStop(1, '#0e0324');
        ctx.fillStyle = bGrad;
        ctx.fill();

        // Sleek cyan hair highlight outline to matching ARYA cyan-neon style
        ctx.strokeStyle = outlineColor + '40';
        ctx.lineWidth = 1 * dpr;
        ctx.stroke();
        ctx.restore();
      });

      // DRAWING LAYER 11: HUD TARGET SCANNER/MATRIX FX
      ctx.save();
      // Draw scan matrix bars or floating sparks
      ctx.globalCompositeOperation = 'screen';
      
      // 1. Horizontal scan line overlaying the avatar face
      const scanY = cy + Math.sin(time * 0.4) * 85 * dpr;
      ctx.beginPath();
      ctx.moveTo(cx - 110 * dpr, scanY);
      ctx.lineTo(cx + 110 * dpr, scanY);
      const lineGrad = ctx.createLinearGradient(cx - 100 * dpr, scanY, cx + 100 * dpr, scanY);
      lineGrad.addColorStop(0, 'rgba(6, 182, 212, 0)');
      lineGrad.addColorStop(0.5, outlineColor + '80');
      lineGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 1.5 * dpr;
      ctx.stroke();

      // Horizontal tracking target box overlay
      if (assistantState === 'speaking') {
        const boxSize = 88 * dpr;
        ctx.strokeStyle = outlineColor + '18';
        ctx.strokeRect(cx - boxSize, cy - boxSize, boxSize * 2, boxSize * 2);
        
        // Corner bracket lines
        const clen = 10 * dpr;
        ctx.strokeStyle = outlineColor + 'dd';
        ctx.lineWidth = 1.5 * dpr;
        
        // Top Left
        ctx.beginPath();
        ctx.moveTo(cx - boxSize, cy - boxSize + clen);
        ctx.lineTo(cx - boxSize, cy - boxSize);
        ctx.lineTo(cx - boxSize + clen, cy - boxSize);
        ctx.stroke();
        // Top Right
        ctx.beginPath();
        ctx.moveTo(cx + boxSize, cy - boxSize + clen);
        ctx.lineTo(cx + boxSize, cy - boxSize);
        ctx.lineTo(cx + boxSize - clen, cy - boxSize);
        ctx.stroke();
        // Bottom Left
        ctx.beginPath();
        ctx.moveTo(cx - boxSize, cy + boxSize - clen);
        ctx.lineTo(cx - boxSize, cy + boxSize);
        ctx.lineTo(cx - boxSize + clen, cy + boxSize);
        ctx.stroke();
        // Bottom Right
        ctx.beginPath();
        ctx.moveTo(cx + boxSize, cy + boxSize - clen);
        ctx.lineTo(cx + boxSize, cy + boxSize);
        ctx.lineTo(cx + boxSize - clen, cy + boxSize);
        ctx.stroke();
      }

      ctx.restore();

      // Trigger next animation frame loop
      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [assistantState, modelAudioLevel, userAudioLevel, micActive]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full flex items-center justify-center pointer-events-auto ${className}`}
      onMouseEnter={() => { isHoveredRef.current = true; }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        // reset target mouse center gently
        mouseRef.current.x = 0;
        mouseRef.current.y = 0;
      }}
    >
      <canvas
        ref={canvasRef}
        className="block bg-transparent cursor-pointer rounded-full transition-all duration-300 select-none pointer-events-none"
        style={{
          boxShadow: assistantState === 'speaking' 
            ? '0 0 35px rgba(34, 211, 238, 0.15), inset 0 0 25px rgba(34, 211, 238, 0.05)'
            : 'none'
        }}
      />
    </div>
  );
}
