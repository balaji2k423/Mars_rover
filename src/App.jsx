import React, { useState } from 'react';
import { Rocket, Target, Mountain, Zap } from 'lucide-react';

const MarsRoverGame = () => {
  const [gridWidth, setGridWidth] = useState(10);
  const [gridHeight, setGridHeight] = useState(8);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [roverX, setRoverX] = useState(0);
  const [roverY, setRoverY] = useState(0);
  const [commands, setCommands] = useState('');
  const [executionLog, setExecutionLog] = useState([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [targetX, setTargetX] = useState(null);
  const [targetY, setTargetY] = useState(null);
  const [obstacles, setObstacles] = useState([]);
  const [score, setScore] = useState(0);

  const isValidPosition = (x, y) => {
    return x >= 0 && x < gridWidth && y >= 0 && y < gridHeight;
  };

  const isObstacle = (x, y) => {
    return obstacles.some(obs => obs.x === x && obs.y === y);
  };

  const startGame = () => {
    setRoverX(startX);
    setRoverY(startY);
    setExecutionLog([]);
    setCurrentStep(0);
    setGameStarted(true);
    
    // Generate random target
    let tx, ty;
    do {
      tx = Math.floor(Math.random() * gridWidth);
      ty = Math.floor(Math.random() * gridHeight);
    } while (tx === startX && ty === startY);
    setTargetX(tx);
    setTargetY(ty);
    
    // Generate random obstacles
    const newObstacles = [];
    const numObstacles = Math.floor((gridWidth * gridHeight) * 0.1);
    for (let i = 0; i < numObstacles; i++) {
      let ox, oy;
      do {
        ox = Math.floor(Math.random() * gridWidth);
        oy = Math.floor(Math.random() * gridHeight);
      } while ((ox === startX && oy === startY) || (ox === tx && oy === ty) || 
               newObstacles.some(o => o.x === ox && o.y === oy));
      newObstacles.push({ x: ox, y: oy });
    }
    setObstacles(newObstacles);
  };

  const executeCommands = () => {
    const commandList = commands.toUpperCase().replace(/\s+/g, '').split('');
    let x = roverX;
    let y = roverY;
    const log = [];
    let validMoves = true;

    for (let cmd of commandList) {
      let newX = x;
      let newY = y;

      switch (cmd) {
        case 'U':
          newY = y + 1;
          break;
        case 'D':
          newY = y - 1;
          break;
        case 'L':
          newX = x - 1;
          break;
        case 'R':
          newX = x + 1;
          break;
        default:
          log.push({ cmd, x, y, valid: false, msg: 'Invalid command' });
          continue;
      }

      if (!isValidPosition(newX, newY)) {
        log.push({ cmd, x, y, valid: false, msg: 'Out of bounds!' });
        validMoves = false;
      } else if (isObstacle(newX, newY)) {
        log.push({ cmd, x, y, valid: false, msg: 'Obstacle hit!' });
        validMoves = false;
      } else {
        x = newX;
        y = newY;
        log.push({ cmd, x, y, valid: true });
      }
    }

    setExecutionLog(log);
    setIsExecuting(true);
    setCurrentStep(0);
    
    // Animate execution
    let step = 0;
    const interval = setInterval(() => {
      if (step < log.length) {
        if (log[step].valid) {
          setRoverX(log[step].x);
          setRoverY(log[step].y);
        }
        setCurrentStep(step + 1);
        step++;
      } else {
        clearInterval(interval);
        setIsExecuting(false);
        
        // Check if reached target
        if (x === targetX && y === targetY && validMoves) {
          setScore(score + 100);
          setTimeout(() => {
            alert('🎉 Target Reached! +100 Points!');
            startGame();
          }, 500);
        }
      }
    }, 500);
  };

  const reset = () => {
    setRoverX(startX);
    setRoverY(startY);
    setCommands('');
    setExecutionLog([]);
    setCurrentStep(0);
    setIsExecuting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-black p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-orange-400 mb-2 flex items-center justify-center gap-3">
            <Rocket className="w-12 h-12" />
            MARS ROVER MISSION
            <Rocket className="w-12 h-12" />
          </h1>
          <p className="text-orange-200 text-lg">Navigate your rover to the target!</p>
          <div className="text-3xl font-bold text-yellow-400 mt-2">Score: {score}</div>
        </div>

        {!gameStarted ? (
          <div className="bg-black bg-opacity-50 rounded-lg p-8 backdrop-blur-sm border-2 border-orange-500">
            <h2 className="text-2xl font-bold text-orange-300 mb-6">Mission Setup</h2>
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-orange-200 mb-2">Grid Width</label>
                <input
                  type="number"
                  value={gridWidth}
                  onChange={(e) => setGridWidth(Math.max(5, parseInt(e.target.value) || 5))}
                  className="w-full bg-gray-900 text-orange-100 border-2 border-orange-600 rounded px-4 py-2"
                  min="5"
                  max="20"
                />
              </div>
              <div>
                <label className="block text-orange-200 mb-2">Grid Height</label>
                <input
                  type="number"
                  value={gridHeight}
                  onChange={(e) => setGridHeight(Math.max(5, parseInt(e.target.value) || 5))}
                  className="w-full bg-gray-900 text-orange-100 border-2 border-orange-600 rounded px-4 py-2"
                  min="5"
                  max="20"
                />
              </div>
              <div>
                <label className="block text-orange-200 mb-2">Start X</label>
                <input
                  type="number"
                  value={startX}
                  onChange={(e) => setStartX(Math.max(0, Math.min(gridWidth - 1, parseInt(e.target.value) || 0)))}
                  className="w-full bg-gray-900 text-orange-100 border-2 border-orange-600 rounded px-4 py-2"
                  min="0"
                  max={gridWidth - 1}
                />
              </div>
              <div>
                <label className="block text-orange-200 mb-2">Start Y</label>
                <input
                  type="number"
                  value={startY}
                  onChange={(e) => setStartY(Math.max(0, Math.min(gridHeight - 1, parseInt(e.target.value) || 0)))}
                  className="w-full bg-gray-900 text-orange-100 border-2 border-orange-600 rounded px-4 py-2"
                  min="0"
                  max={gridHeight - 1}
                />
              </div>
            </div>
            <button
              onClick={startGame}
              className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold py-4 rounded-lg hover:from-orange-600 hover:to-red-700 transform hover:scale-105 transition-all text-xl"
            >
              🚀 START MISSION
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Mars Grid */}
            <div className="lg:col-span-2 bg-black bg-opacity-50 rounded-lg p-6 backdrop-blur-sm border-2 border-orange-500">
              <h2 className="text-xl font-bold text-orange-300 mb-4">Mars Surface</h2>
              <div className="inline-block bg-orange-950 p-4 rounded-lg">
                <div
                  className="grid gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${gridWidth}, minmax(0, 1fr))`,
                  }}
                >
                  {Array.from({ length: gridHeight }).reverse().map((_, rowIdx) => {
                    const y = gridHeight - 1 - rowIdx;
                    return Array.from({ length: gridWidth }).map((_, colIdx) => {
                      const x = colIdx;
                      const isRover = x === roverX && y === roverY;
                      const isTarget = x === targetX && y === targetY;
                      const isObs = isObstacle(x, y);

                      return (
                        <div
                          key={`${x}-${y}`}
                          className={`w-12 h-12 flex items-center justify-center rounded border-2 transition-all duration-300 ${
                            isRover
                              ? 'bg-blue-500 border-blue-300 shadow-lg shadow-blue-500/50 scale-110'
                              : isTarget
                              ? 'bg-green-500 border-green-300 animate-pulse'
                              : isObs
                              ? 'bg-red-900 border-red-700'
                              : 'bg-orange-800 border-orange-700 hover:bg-orange-700'
                          }`}
                        >
                          {isRover && <Rocket className="w-6 h-6 text-white" />}
                          {isTarget && <Target className="w-6 h-6 text-white" />}
                          {isObs && <Mountain className="w-6 h-6 text-red-300" />}
                          {!isRover && !isTarget && !isObs && (
                            <span className="text-xs text-orange-400">
                              {x},{y}
                            </span>
                          )}
                        </div>
                      );
                    });
                  })}
                </div>
              </div>
            </div>

            {/* Control Panel */}
            <div className="space-y-6">
              <div className="bg-black bg-opacity-50 rounded-lg p-6 backdrop-blur-sm border-2 border-orange-500">
                <h2 className="text-xl font-bold text-orange-300 mb-4">Mission Control</h2>
                <div className="mb-4">
                  <div className="text-orange-200 mb-2">Position: ({roverX}, {roverY})</div>
                  <div className="text-green-200 mb-2">Target: ({targetX}, {targetY})</div>
                </div>
                
                <div className="mb-4">
                  <label className="block text-orange-200 mb-2">Commands</label>
                  <input
                    type="text"
                    value={commands}
                    onChange={(e) => setCommands(e.target.value.toUpperCase())}
                    placeholder="e.g., RRUURL"
                    className="w-full bg-gray-900 text-orange-100 border-2 border-orange-600 rounded px-4 py-2 mb-2"
                    disabled={isExecuting}
                  />
                  <div className="text-xs text-orange-300">
                    U=Up | D=Down | L=Left | R=Right
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={executeCommands}
                    disabled={isExecuting || !commands}
                    className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    <Zap className="w-5 h-5" />
                    EXECUTE
                  </button>
                  <button
                    onClick={reset}
                    disabled={isExecuting}
                    className="w-full bg-yellow-600 text-white font-bold py-3 rounded-lg hover:bg-yellow-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all"
                  >
                    RESET
                  </button>
                  <button
                    onClick={startGame}
                    className="w-full bg-purple-600 text-white font-bold py-3 rounded-lg hover:bg-purple-700 transition-all"
                  >
                    NEW MISSION
                  </button>
                </div>
              </div>

              {/* Execution Log */}
              {executionLog.length > 0 && (
                <div className="bg-black bg-opacity-50 rounded-lg p-6 backdrop-blur-sm border-2 border-orange-500 max-h-80 overflow-y-auto">
                  <h2 className="text-xl font-bold text-orange-300 mb-4">Execution Log</h2>
                  {executionLog.map((log, idx) => (
                    <div
                      key={idx}
                      className={`text-sm mb-2 p-2 rounded ${
                        idx < currentStep
                          ? log.valid
                            ? 'bg-green-900 text-green-200'
                            : 'bg-red-900 text-red-200'
                          : 'bg-gray-800 text-gray-400'
                      }`}
                    >
                      {log.valid
                        ? `${log.cmd} → (${log.x}, ${log.y})`
                        : `${log.cmd} → ${log.msg}`}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarsRoverGame;