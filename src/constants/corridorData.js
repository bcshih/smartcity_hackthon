export const CONSTANTS = {
  EC_per_m: 8.334,       // tCO2/m — embodied carbon (elevated)
  CS_per_m: 0.6135,      // tCO2/m/yr — annual solar carbon saving (elevated)
  Solar_per_m: 1000,     // kWh/m/yr
  Sink_per_m: 0.00143,   // tCO2/m/yr — carbon sink (ground/trees)
}

export const NODES = [
  { id: 'N_00', name: '台南車站', W: 0,  POI: 0,   Vc: 0,  TC_ground: null, TC_elevated: null },
  { id: 'N_01', name: '民族路',   W: 34, POI: 193, Vc: 45, TC_ground: 0.8,  TC_elevated: 0.3 },
  { id: 'N_02', name: '衛民街',   W: 9,  POI: 161, Vc: 45, TC_ground: 0.7,  TC_elevated: 0.3 },
  { id: 'N_03', name: '青年路',   W: 15, POI: 136, Vc: 45, TC_ground: 0.7,  TC_elevated: 0.3 },
  { id: 'N_04', name: '東門圓環', W: 19, POI: 61,  Vc: 45, TC_ground: 0.6,  TC_elevated: 0.2 },
  { id: 'N_05', name: '府東街',   W: 9,  POI: 49,  Vc: 45, TC_ground: 0.8,  TC_elevated: 0.4 },
  { id: 'N_06', name: '樹林街',   W: 15, POI: 44,  Vc: 45, TC_ground: 0.8,  TC_elevated: 0.4 },
  { id: 'N_07', name: '府連路',   W: 15, POI: 30,  Vc: 45, TC_ground: 0.7,  TC_elevated: 0.3 },
  { id: 'N_08', name: '大同接林森', W: 9, POI: 26, Vc: 45, TC_ground: 0.7,  TC_elevated: 0.3 },
]

export const EDGES = [
  { id: 'E_01', from: 'N_00', to: 'N_01', length: 292, label: '車站→民族路' },
  { id: 'E_02', from: 'N_01', to: 'N_02', length: 200, label: '民族路→衛民街' },
  { id: 'E_03', from: 'N_02', to: 'N_03', length: 132, label: '衛民街→青年路' },
  { id: 'E_04', from: 'N_03', to: 'N_04', length: 330, label: '青年路→東門圓環' },
  { id: 'E_05', from: 'N_04', to: 'N_05', length: 109, label: '東門圓環→府東街' },
  { id: 'E_06', from: 'N_05', to: 'N_06', length: 93,  label: '府東街→樹林街' },
  { id: 'E_07', from: 'N_06', to: 'N_07', length: 176, label: '樹林街→府連路' },
  { id: 'E_08', from: 'N_07', to: 'N_08', length: 127, label: '府連路→大同林森' },
]

export const AGENT_GROUPS = [
  { id: 'commuter', label: '通勤者', count: 3500, Wp: 0.2,  Wt: 0.9, Te: 0.8, color: '#60A5FA' },
  { id: 'student',  label: '學生',   count: 3000, Wp: 0.8,  Wt: 0.5, Te: 0.9, color: '#A78BFA' },
  { id: 'resident', label: '居民',   count: 2000, Wp: 0.6,  Wt: 0.2, Te: 0.4, color: '#34D399' },
  { id: 'tourist',  label: '遊客',   count: 1500, Wp: 0.95, Wt: 0.1, Te: 0.3, color: '#F472B6' },
]

export const THRESHOLDS = {
  minElevatedUsageRate: 0.40,
  maxCarbonPaybackYears: 10,
}

export const DEFAULT_SEGMENT_TYPES = Object.fromEntries(
  EDGES.map(e => [e.id, 'ground'])
)
