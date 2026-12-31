type Parameter = [label: string, min: number, max: number, step: number, initial: number]
export interface Experiment {
  name: string
  hint: string
  controls: [Parameter, Parameter]
}
export const experiments: Experiment[] = [
  { name: 'Particles', hint: 'Move to attract the embers. Hold to push them away.', controls: [['Attraction', .1, 2, .1, 1], ['Particles', 100, 2000, 100, 1000]] },
  { name: 'Galaxy', hint: 'Move to tilt the spiral. Regenerate for a new distribution of stars.', controls: [['Spiral arms', 2, 8, 1, 4], ['Winding', 1, 9, .1, 5.2]] },
  { name: 'Shader', hint: 'Move the lens to bend a field of luminous interference patterns.', controls: [['Distortion', 0, 4, .1, 1.6], ['Frequency', 1, 12, .1, 6]] },
  { name: 'Architecture', hint: 'Route requests through a load balancer. Select a service to inspect its role.', controls: [['API replicas', 1, 5, 1, 3], ['Requests / s', 1, 25, 1, 7]] },
  { name: 'Neural net', hint: 'Move to change the input signal. Node intensity represents activation after each layer.', controls: [['Hidden neurons', 3, 12, 1, 7], ['Signal gain', .1, 3, .1, 1.3]] },
  { name: 'Gravity', hint: 'Move the second gravity well. Hold to strengthen its pull on the orbiting bodies.', controls: [['Central mass', 1, 10, .1, 5], ['Secondary mass', 0, 6, .1, 1.4]] },
]
