
import React, { useRef, useEffect, useState } from 'react';
import { Destination } from '../types';

interface WheelProps {
  destinations: Destination[];
  onFinish: (winner: Destination) => void;
  spinning: boolean;
}

const COLORS = [
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', 
  '#F43F5E', '#F59E0B', '#10B981', '#06B6D4',
  '#2DD4BF', '#FACC15', '#FB923C', '#A78BFA'
];

const Wheel: React.FC<WheelProps> = ({ destinations, onFinish, spinning }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const rotationRef = useRef(0);
  const spinningRef = useRef(false);

  const drawWheel = (ctx: CanvasRenderingContext2D, currentRotation: number) => {
    if (destinations.length === 0) return;
    const rect = ctx.canvas.getBoundingClientRect();
    const size = rect.width;
    const center = size / 2;
    const radius = size / 2 - 15;
    const sliceAngle = (2 * Math.PI) / destinations.length;

    ctx.clearRect(0, 0, size, size);

    destinations.forEach((dest, i) => {
      const angle = i * sliceAngle + currentRotation;
      
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, angle, angle + sliceAngle);
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(angle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      
      // Adjust font size based on slice count
      const fontSize = destinations.length > 10 ? '11px' : '13px';
      ctx.font = `700 ${fontSize} "Plus Jakarta Sans"`;
      
      const displayName = dest.name.length > 14 ? dest.name.substring(0, 11) + '...' : dest.name;
      ctx.fillText(displayName, radius - 20, 4);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(center, center, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(center, center, 24, 0, 2 * Math.PI);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(center, center, 6, 0, 2 * Math.PI);
    ctx.fillStyle = '#fff';
    ctx.fill();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    drawWheel(ctx, rotation);
  }, [destinations, rotation]);

  useEffect(() => {
    if (spinning && !spinningRef.current) {
      startSpin();
    }
  }, [spinning]);

  const startSpin = () => {
    if (destinations.length === 0) return;
    spinningRef.current = true;
    const spins = 10 + Math.random() * 5; 
    const totalRotation = spins * 2 * Math.PI;
    const duration = 6000; 
    const start = performance.now();
    const initialRotation = rotationRef.current;

    const animate = (time: number) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      
      const easedProgress = 1 - Math.pow(1 - progress, 5);
      const currentRotation = initialRotation + totalRotation * easedProgress;
      
      rotationRef.current = currentRotation;
      setRotation(currentRotation);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        spinningRef.current = false;
        const sliceAngle = (2 * Math.PI) / destinations.length;
        const finalRotationNormalized = currentRotation % (2 * Math.PI);
        const adjustedPointer = (1.5 * Math.PI - finalRotationNormalized + 4 * Math.PI) % (2 * Math.PI);
        const index = Math.floor(adjustedPointer / sliceAngle) % destinations.length;
        
        onFinish(destinations[index]);
      }
    };

    requestAnimationFrame(animate);
  };

  return (
    <div className="relative w-full max-w-[460px] aspect-square mx-auto flex items-center justify-center p-4">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center">
        <div 
          className="w-10 h-14 bg-white shadow-[0_4px_30px_rgba(255,255,255,0.5)] relative" 
          style={{ clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }}
        >
          <div className="absolute inset-[2px] bg-neutral-900" style={{ clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }}></div>
          <div className="absolute inset-[8px] bg-white" style={{ clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }}></div>
        </div>
      </div>
      
      <canvas 
        ref={canvasRef} 
        className="w-full h-full rounded-full shadow-[0_0_100px_rgba(59,130,246,0.2)] bg-neutral-950 border-[14px] border-neutral-900"
      />
    </div>
  );
};

export default Wheel;
