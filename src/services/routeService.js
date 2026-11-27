// Simple Dijkstra's algorithm for route finding
// Roads marked 'closed' are excluded; 'restricted' get a penalty

// Demo road graph for Pune (replace with your city's roads)
const roadGraph = {
  'Shivajinagar':  { 'FC Road': 1.2,      'JM Road': 2.1,       'Deccan': 1.8      },
  'FC Road':       { 'Shivajinagar': 1.2, 'MG Road': 2.3,       'Deccan': 1.5      },
  'JM Road':       { 'Shivajinagar': 2.1, 'Karve Road': 1.9,    'Deccan': 1.3      },
  'Deccan':        { 'FC Road': 1.5,      'JM Road': 1.3,        'Swargate': 2.4   },
  'MG Road':       { 'FC Road': 2.3,      'Swargate': 1.7,       'Koregaon Park': 2.1 },
  'Karve Road':    { 'JM Road': 1.9,      'Swargate': 2.2,       'Kothrud': 3.1    },
  'Swargate':      { 'MG Road': 1.7,      'Karve Road': 2.2,     'Deccan': 2.4     },
  'Koregaon Park': { 'MG Road': 2.1 },
  'Kothrud':       { 'Karve Road': 3.1 },
}

// Dijkstra's algorithm
// W = distance + (risk_penalty if restricted)
export const findRoute = (start, end, blockedRoads = [], restrictedRoads = []) => {
  const distances = {}
  const previous = {}
  const unvisited = new Set(Object.keys(roadGraph))

  // Initialize distances
  for (const node of unvisited) distances[node] = Infinity
  distances[start] = 0

  while (unvisited.size > 0) {
    // Pick unvisited node with smallest distance
    let current = null
    for (const node of unvisited) {
      if (current === null || distances[node] < distances[current]) current = node
    }

    if (current === end || distances[current] === Infinity) break
    unvisited.delete(current)

    for (const [neighbor, dist] of Object.entries(roadGraph[current] || {})) {
      if (blockedRoads.includes(neighbor)) continue // Skip closed roads

      let cost = dist
      if (restrictedRoads.includes(neighbor)) cost += 2.0 // Penalty for restricted roads

      const totalDist = distances[current] + cost
      if (totalDist < distances[neighbor]) {
        distances[neighbor] = totalDist
        previous[neighbor] = current
      }
    }
  }

  // Reconstruct path
  const path = []
  let current = end
  while (current) {
    path.unshift(current)
    current = previous[current]
  }

  return {
    path,
    totalDistance: distances[end] === Infinity ? null : distances[end].toFixed(1),
    reachable: distances[end] !== Infinity,
  }
}
