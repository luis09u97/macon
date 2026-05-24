import React, { useEffect, useRef } from "react";
import Phaser from "phaser";
import { HorrorScene } from "../scenes/HorrorScene.js";

export function PhaserGame({ room, players, currentPlayer, onMove }) {
  const containerRef = useRef(null);
  const gameRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return undefined;

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: containerRef.current,
      backgroundColor: "#05060a",
      pixelArt: true,
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      physics: {
        default: "arcade",
        arcade: {
          debug: false
        }
      },
      scene: [HorrorScene]
    });

    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    const scene = gameRef.current?.scene.getScene("HorrorScene");
    if (scene?.syncState) {
      scene.syncState({ room, players, currentPlayer, onMove });
    }
  }, [room, players, currentPlayer, onMove]);

  return <div className="game-root" ref={containerRef} />;
}
