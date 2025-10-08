// eslint-disable-next-line no-unused-vars
import React, { useState, useMemo } from 'react';
import { Plus, Minus, Play, Trash2 } from 'lucide-react';

export default function RoundRobinSimulator() {
  const [processes, setProcesses] = useState([
    { arrival: 0, burst: 5 },
    { arrival: 1, burst: 7 },
    { arrival: 3, burst: 4 },
    { arrival: 5, burst: 6 }
  ]);
  const [timeQuantum, setTimeQuantum] = useState(10);
  const [results, setResults] = useState(null);

  const addProcess = () => {
    setProcesses([...processes, { arrival: 0, burst: 1 }]);
  };

  const removeProcess = (index) => {
    if (processes.length > 1) {
      setProcesses(processes.filter((_, i) => i !== index));
    }
  };

  const updateProcess = (index, field, value) => {
    const newProcesses = [...processes];
    newProcesses[index][field] = parseInt(value) || 0;
    setProcesses(newProcesses);
  };

  const calculateRoundRobin = () => {
    if (timeQuantum <= 0) {
      alert('Time Quantum must be greater than 0');
      return;
    }

    const proc = processes.map((p, i) => ({
      id: i,
      name: `P${i + 1}`,
      arrival: p.arrival,
      burst: p.burst,
      remaining: p.burst,
      completion: 0,
      turnaround: 0,
      waiting: 0,
      response: -1
    }));

    const gantt = [];
    let currentTime = 0;
    const queue = [];
    let completed = 0;
    const n = proc.length;
    const visited = new Array(n).fill(false);

    while (completed < n) {
      // Add newly arrived processes to queue
      for (let i = 0; i < n; i++) {
        if (!visited[i] && proc[i].arrival <= currentTime && proc[i].remaining > 0) {
          if (!queue.includes(i)) {
            queue.push(i);
            visited[i] = true;
          }
        }
      }

      if (queue.length === 0) {
        // No process in queue, jump to next arrival
        const nextArrival = Math.min(
          ...proc.filter(p => p.remaining > 0).map(p => p.arrival)
        );
        if (nextArrival > currentTime) {
          currentTime = nextArrival;
        }
        continue;
      }

      const idx = queue.shift();
      const p = proc[idx];

      // Record response time (first time process runs)
      if (p.response === -1) {
        p.response = currentTime - p.arrival;
      }

      // Execute process
      const execTime = Math.min(timeQuantum, p.remaining);
      gantt.push({
        name: p.name,
        start: currentTime,
        end: currentTime + execTime
      });

      currentTime += execTime;
      p.remaining -= execTime;

      // Add newly arrived processes after execution
      for (let i = 0; i < n; i++) {
        if (!visited[i] && proc[i].arrival <= currentTime && proc[i].remaining > 0) {
          if (!queue.includes(i)) {
            queue.push(i);
            visited[i] = true;
          }
        }
      }

      // If process still has remaining time, add back to queue
      if (p.remaining > 0) {
        queue.push(idx);
      } else {
        // Process completed
        p.completion = currentTime;
        p.turnaround = p.completion - p.arrival;
        p.waiting = p.turnaround - p.burst;
        completed++;
      }
    }

    const avgTurnaround = proc.reduce((sum, p) => sum + p.turnaround, 0) / n;
    const avgWaiting = proc.reduce((sum, p) => sum + p.waiting, 0) / n;
    const avgResponse = proc.reduce((sum, p) => sum + p.response, 0) / n;

    setResults({
      processes: proc,
      gantt,
      avgTurnaround,
      avgWaiting,
      avgResponse
    });
  };

  const reset = () => {
    setResults(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Round Robin Scheduling Simulator
          </h1>
          <p className="text-gray-600 mb-8">
            Configure processes and visualize CPU scheduling with Gantt chart
          </p>

          {/* Time Quantum Input */}
          <div className="mb-8 p-6 bg-indigo-50 rounded-xl">
            <label className="block text-lg font-semibold text-gray-700 mb-3">
              Time Quantum (ms)
            </label>
            <input
              type="number"
              value={timeQuantum}
              onChange={(e) => setTimeQuantum(parseInt(e.target.value) || 0)}
              className="w-full md:w-64 px-4 py-3 border-2 border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-lg"
              min="1"
            />
          </div>

          {/* Process Table */}
          <div className="mb-8 overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white">
                  <th className="border-2 border-indigo-700 px-6 py-4 text-left font-semibold">
                    Process
                  </th>
                  <th className="border-2 border-indigo-700 px-6 py-4 text-left font-semibold">
                    Arrival Time (ms)
                  </th>
                  <th className="border-2 border-indigo-700 px-6 py-4 text-left font-semibold">
                    Burst Time (ms)
                  </th>
                  <th className="border-2 border-indigo-700 px-6 py-4 text-center font-semibold">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {processes.map((proc, index) => (
                  <tr
                    key={index}
                    className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
                  >
                    <td className="border-2 border-gray-300 px-6 py-4 font-medium text-gray-700">
                      P{index + 1}
                    </td>
                    <td className="border-2 border-gray-300 px-6 py-4">
                      <input
                        type="number"
                        value={proc.arrival}
                        onChange={(e) =>
                          updateProcess(index, 'arrival', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        min="0"
                      />
                    </td>
                    <td className="border-2 border-gray-300 px-6 py-4">
                      <input
                        type="number"
                        value={proc.burst}
                        onChange={(e) =>
                          updateProcess(index, 'burst', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        min="1"
                      />
                    </td>
                    <td className="border-2 border-gray-300 px-6 py-4 text-center">
                      <button
                        onClick={() => removeProcess(index)}
                        disabled={processes.length <= 1}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 mb-8">
            <button
              onClick={addProcess}
              className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold shadow-lg"
            >
              <Plus size={20} /> Add Process
            </button>
            <button
              onClick={calculateRoundRobin}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold shadow-lg"
            >
              <Play size={20} /> Calculate
            </button>
            {results && (
              <button
                onClick={reset}
                className="flex items-center gap-2 px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-semibold shadow-lg"
              >
                <Minus size={20} /> Reset Results
              </button>
            )}
          </div>

          {/* Results */}
          {results && (
            <div className="space-y-8">
              {/* Gantt Chart */}
              <div className="p-6 bg-gray-50 rounded-xl">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  Gantt Chart
                </h2>
                <div className="overflow-x-auto pb-4">
                  <div className="inline-flex items-center min-w-full">
                    <div className="flex border-2 border-gray-400">
                      {results.gantt.map((g, i) => (
                        <div
                          key={i}
                          className="border-r-2 border-gray-400 last:border-r-0 relative"
                          style={{
                            width: `${(g.end - g.start) * 8}px`,
                            minWidth: '60px'
                          }}
                        >
                          <div className="h-16 flex items-center justify-center bg-gradient-to-br from-indigo-400 to-blue-500 text-white font-bold text-lg">
                            {g.name}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="inline-flex mt-1 min-w-full">
                    <div className="flex">
                      {results.gantt.map((g, i) => (
                        <div
                          key={i}
                          className="relative"
                          style={{
                            width: `${(g.end - g.start) * 8}px`,
                            minWidth: '60px'
                          }}
                        >
                          <div className="absolute left-0 text-sm font-semibold text-gray-700">
                            {g.start}
                          </div>
                          {i === results.gantt.length - 1 && (
                            <div className="absolute right-0 text-sm font-semibold text-gray-700">
                              {g.end}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-center mt-4 text-sm text-gray-600">
                    Time (ms) - TQ = {timeQuantum}
                  </div>
                </div>
              </div>

              {/* Process Details Table */}
              <div className="overflow-x-auto">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  Process Details
                </h2>
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                      <th className="border-2 border-purple-700 px-4 py-3 text-left">
                        Process
                      </th>
                      <th className="border-2 border-purple-700 px-4 py-3 text-center">
                        Arrival
                      </th>
                      <th className="border-2 border-purple-700 px-4 py-3 text-center">
                        Burst
                      </th>
                      <th className="border-2 border-purple-700 px-4 py-3 text-center">
                        Completion
                      </th>
                      <th className="border-2 border-purple-700 px-4 py-3 text-center">
                        Turnaround
                      </th>
                      <th className="border-2 border-purple-700 px-4 py-3 text-center">
                        Waiting
                      </th>
                      <th className="border-2 border-purple-700 px-4 py-3 text-center">
                        Response
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.processes.map((p, i) => (
                      <tr
                        key={i}
                        className={i % 2 === 0 ? 'bg-purple-50' : 'bg-white'}
                      >
                        <td className="border-2 border-gray-300 px-4 py-3 font-semibold">
                          {p.name}
                        </td>
                        <td className="border-2 border-gray-300 px-4 py-3 text-center">
                          {p.arrival}
                        </td>
                        <td className="border-2 border-gray-300 px-4 py-3 text-center">
                          {p.burst}
                        </td>
                        <td className="border-2 border-gray-300 px-4 py-3 text-center">
                          {p.completion}
                        </td>
                        <td className="border-2 border-gray-300 px-4 py-3 text-center">
                          {p.turnaround}
                        </td>
                        <td className="border-2 border-gray-300 px-4 py-3 text-center">
                          {p.waiting}
                        </td>
                        <td className="border-2 border-gray-300 px-4 py-3 text-center">
                          {p.response}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Average Times */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl text-white shadow-lg">
                  <h3 className="text-lg font-semibold mb-2">
                    Average Turnaround Time
                  </h3>
                  <p className="text-3xl font-bold">
                    {results.avgTurnaround.toFixed(2)} ms
                  </p>
                </div>
                <div className="p-6 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-xl text-white shadow-lg">
                  <h3 className="text-lg font-semibold mb-2">
                    Average Waiting Time
                  </h3>
                  <p className="text-3xl font-bold">
                    {results.avgWaiting.toFixed(2)} ms
                  </p>
                </div>
                <div className="p-6 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl text-white shadow-lg">
                  <h3 className="text-lg font-semibold mb-2">
                    Average Response Time
                  </h3>
                  <p className="text-3xl font-bold">
                    {results.avgResponse.toFixed(2)} ms
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}