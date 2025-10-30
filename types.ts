export interface Port {
  id: number;
  name: string;
  state: string;
  lat: number;
  lon: number;
  capacityTEU: number;
  availableCapacityTEU: number;
  status: 'active' | 'shutdown';
}

export interface RedirectionPlan {
  portName: string;
  redirectedCapacity: number;
  reasoning: string;
}

export interface FullRedirectionPlan {
  summary: string;
  plan: RedirectionPlan[];
}
