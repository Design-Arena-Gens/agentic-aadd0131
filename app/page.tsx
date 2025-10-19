'use client';

import { useEffect, useRef } from 'react';
import Game from './game/Game';

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);

  useEffect(() => {
    if (canvasRef.current && !gameRef.current) {
      gameRef.current = new Game(canvasRef.current);
      gameRef.current.start();
    }

    return () => {
      if (gameRef.current) {
        gameRef.current.stop();
      }
    };
  }, []);

  return (
    <main style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      padding: '20px'
    }}>
      <h1 style={{
        color: 'white',
        fontSize: '48px',
        fontWeight: 'bold',
        marginBottom: '20px',
        textShadow: '4px 4px 8px rgba(0,0,0,0.5)'
      }}>BRAWL FIGHTER</h1>

      <canvas
        ref={canvasRef}
        width={1200}
        height={700}
        style={{
          border: '4px solid #fff',
          borderRadius: '8px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
          backgroundColor: '#87CEEB'
        }}
      />

      <div style={{
        marginTop: '20px',
        padding: '20px',
        backgroundColor: 'rgba(0,0,0,0.7)',
        borderRadius: '8px',
        color: 'white',
        maxWidth: '1200px'
      }}>
        <h2 style={{ marginBottom: '10px', fontSize: '24px' }}>Controls</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <h3 style={{ color: '#ff6b6b', marginBottom: '8px' }}>Player 1 (Red)</h3>
            <p><strong>WASD</strong> - Move & Jump</p>
            <p><strong>G</strong> - Light Attack</p>
            <p><strong>H</strong> - Heavy Attack</p>
            <p><strong>J</strong> - Special Attack</p>
          </div>
          <div>
            <h3 style={{ color: '#4dabf7', marginBottom: '8px' }}>Player 2 (Blue)</h3>
            <p><strong>Arrow Keys</strong> - Move & Jump</p>
            <p><strong>1 (Numpad)</strong> - Light Attack</p>
            <p><strong>2 (Numpad)</strong> - Heavy Attack</p>
            <p><strong>3 (Numpad)</strong> - Special Attack</p>
          </div>
        </div>
        <p style={{ marginTop: '15px', textAlign: 'center', color: '#ffd43b' }}>
          First to lose all 3 stocks loses! Knock opponents off the stage!
        </p>
      </div>
    </main>
  );
}
