/**
 * Step-by-Step Guided Repair & Learning Challenges
 * Tracks user disassembly & inspection steps in real time.
 */

export const REPAIR_CHALLENGES = {
  'washing-machine': {
    title: 'Challenge: Inspect & Service Tub Bearings',
    steps: [
      { nodeName: 'wm_motor_assembly', prompt: '1. Select & separate the Motor Assembly' },
      { nodeName: 'wm_rotor', prompt: '2. Expand the Rotor to expose the shaft' },
      { nodeName: 'wm_motor_bearings', prompt: '3. Select Bearings to inspect races & balls' },
      { nodeName: 'wm_bearing_balls', prompt: '4. Inspect the Steel Ball & Cage Assembly' }
    ]
  },
  refrigerator: {
    title: 'Challenge: Diagnose Warm Fresh-Food Section',
    steps: [
      { nodeName: 'rf_cooling_loop', prompt: '1. Separate the Cooling Loop' },
      { nodeName: 'rf_evaporator_assembly', prompt: '2. Expand Evaporator & Defrost Assembly' },
      { nodeName: 'rf_defrost_heater', prompt: '3. Inspect the Automatic Defrost Heater' }
    ]
  },
  television: {
    title: 'Challenge: Trace No-Backlight Display Fault',
    steps: [
      { nodeName: 'tv_display_stack', prompt: '1. Separate the Layered Display Optical Stack' },
      { nodeName: 'tv_backlight_array', prompt: '2. Expand the LED Backlight Array' },
      { nodeName: 'tv_led_strips', prompt: '3. Inspect the Direct-Lit LED Strips' }
    ]
  },
  'air-conditioner': {
    title: 'Challenge: Service Imbalanced AC Blower',
    steps: [
      { nodeName: 'ac_blower_assembly', prompt: '1. Separate the Cross-Flow Blower & Motor' },
      { nodeName: 'ac_crossflow_fan', prompt: '2. Expand the Cross-Flow Tangential Wheel' },
      { nodeName: 'ac_blower_end_bearing', prompt: '3. Inspect the Rubber End Bearing Sleeve' }
    ]
  }
};
