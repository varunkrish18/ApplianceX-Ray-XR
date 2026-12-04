/**
 * Live Mechanical Simulation & Telemetry Engine
 * Drives real-time shaft rotations, fan blades, reciprocating compressor pistons,
 * suspension oscillations, and live instrument telemetry for all 4 appliance categories.
 */

export function getDefaultSimSpeed(categorySlug) {
  switch (categorySlug) {
    case 'washing-machine':
      return 0.55; // ~800 RPM equivalent visual speed
    case 'refrigerator':
      return 0.65;
    case 'air-conditioner':
      return 0.7;
    case 'television':
      return 0.8;
    default:
      return 0.6;
  }
}

/**
 * Returns live simulated numerical telemetry for the HUD based on appliance category & speed (0..1).
 */
export function computeTelemetry(categorySlug, isRunning, speed, timeSec) {
  if (!isRunning) {
    switch (categorySlug) {
      case 'washing-machine':
        return {
          status: 'STANDBY',
          metrics: [
            { label: 'Drum Speed', value: '0 RPM' },
            { label: 'Inverter Freq', value: '0.0 Hz' },
            { label: 'Water Temp', value: '24.0 °C' },
            { label: 'Motor Draw', value: '3 W' }
          ]
        };
      case 'refrigerator':
        return {
          status: 'IDLE',
          metrics: [
            { label: 'Compressor', value: '0 RPM' },
            { label: 'Freezer', value: '-18.2 °C' },
            { label: 'Fresh Zone', value: '3.8 °C' },
            { label: 'Head Press.', value: '6.2 bar' }
          ]
        };
      case 'television':
        return {
          status: 'STANDBY',
          metrics: [
            { label: 'Backlight', value: '0%' },
            { label: 'SoC Temp', value: '31 °C' },
            { label: 'T-Con Sync', value: 'OFF' },
            { label: 'Power', value: '0.5 W' }
          ]
        };
      case 'air-conditioner':
        return {
          status: 'STANDBY',
          metrics: [
            { label: 'Blower', value: '0 RPM' },
            { label: 'Room Temp', value: '26.5 °C' },
            { label: 'Coil Temp', value: '24.0 °C' },
            { label: 'Louver', value: 'CLOSED' }
          ]
        };
      default:
        return { status: 'STANDBY', metrics: [] };
    }
  }

  const ripple = Math.sin(timeSec * 2.5) * 0.4;

  switch (categorySlug) {
    case 'washing-machine': {
      const rpm = Math.round(45 + speed * 1355);
      const hz = (rpm / 60 * 12).toFixed(1);
      const watts = Math.round(65 + speed * 420 + ripple * 8);
      const stage = speed < 0.25 ? 'WASH TUMBLE' : speed < 0.6 ? 'RINSE DRAIN' : 'HIGH-RPM SPIN';
      return {
        status: stage,
        metrics: [
          { label: 'Drum Speed', value: `${rpm} RPM` },
          { label: '3-Phase PWM', value: `${hz} Hz` },
          { label: 'Water Temp', value: '40.0 °C' },
          { label: 'Inverter Power', value: `${watts} W` }
        ]
      };
    }
    case 'refrigerator': {
      const compRpm = Math.round(1200 + speed * 2400);
      const evapTemp = (-17.5 - speed * 3.5 + ripple * 0.2).toFixed(1);
      const bar = (9.5 + speed * 4.2 + ripple * 0.1).toFixed(1);
      return {
        status: 'COOLING CYCLE',
        metrics: [
          { label: 'Compressor', value: `${compRpm} RPM` },
          { label: 'Evaporator', value: `${evapTemp} °C` },
          { label: 'Fresh Zone', value: '3.4 °C' },
          { label: 'Condenser', value: `${bar} bar` }
        ]
      };
    }
    case 'television': {
      const nits = Math.round(180 + speed * 620);
      const socTemp = Math.round(46 + speed * 14 + ripple);
      return {
        status: '4K HDR ACTIVE',
        metrics: [
          { label: 'Backlight', value: `${nits} nits` },
          { label: 'Refresh', value: '120 Hz' },
          { label: 'SoC Temp', value: `${socTemp} °C` },
          { label: 'Power', value: `${Math.round(55 + speed * 95)} W` }
        ]
      };
    }
    case 'air-conditioner': {
      const blowerRpm = Math.round(520 + speed * 880);
      const coilTemp = (9.8 - speed * 4.2 + ripple * 0.2).toFixed(1);
      const cfm = Math.round(240 + speed * 360);
      return {
        status: 'COOLING + SWING',
        metrics: [
          { label: 'Cross-Flow', value: `${blowerRpm} RPM` },
          { label: 'Coil Temp', value: `${coilTemp} °C` },
          { label: 'Airflow', value: `${cfm} CFM` },
          { label: 'Setpoint', value: '22.0 °C' }
        ]
      };
    }
    default:
      return { status: 'RUNNING', metrics: [] };
  }
}

/**
 * Returns rotation rule { axis: 'x'|'y'|'z', speedFactor } for a nodeName if it spins in real life.
 */
export function getNodeSpinRule(nodeName) {
  switch (nodeName) {
    // Washing machine spinning parts (around Z axis)
    case 'wm_inner_basket':
    case 'wm_rotor':
      return { axis: 'z', factor: 1.0 };
    case 'wm_pump_impeller':
      return { axis: 'z', factor: 2.6 };
    // Refrigerator spinning parts
    case 'rf_cond_fan_blades':
      return { axis: 'z', factor: 2.8 };
    case 'rf_evap_fan':
      return { axis: 'z', factor: 3.2 };
    // Air conditioner spinning parts
    case 'ac_blower_impeller':
    case 'ac_fan_rotor':
      return { axis: 'x', factor: 3.4 };
    default:
      return null;
  }
}
