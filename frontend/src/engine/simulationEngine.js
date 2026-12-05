/**
 * Physics-Driven Simulation & Telemetry Engine
 * Uses physical kinematics (centrifugal G-force, 12-pole-pair BLDC synchronous frequency,
 * shaft torque P/ω, and R600a/R32 vapor-compression estimates) — clearly marked SIMULATED.
 */

export function getDefaultSimSpeed(categorySlug) {
  switch (categorySlug) {
    case 'washing-machine':
      return 0.55;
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

export function computeTelemetry(categorySlug, isRunning, speed, timeSec) {
  if (!isRunning) {
    switch (categorySlug) {
      case 'washing-machine':
        return {
          status: 'STANDBY',
          metrics: [
            { label: 'Drum Speed', value: '0 RPM' },
            { label: 'Centrifugal', value: '0.0 G' },
            { label: '3-Phase PWM', value: '0.0 Hz' },
            { label: 'Shaft Torque', value: '0.0 Nm' }
          ]
        };
      case 'refrigerator':
        return {
          status: 'IDLE',
          metrics: [
            { label: 'Compressor', value: '0 RPM' },
            { label: 'Freezer', value: '-18.2 °C' },
            { label: 'R600a Evap', value: '0.78 bar' },
            { label: 'Carnot COP', value: '—' }
          ]
        };
      case 'television':
        return {
          status: 'STANDBY',
          metrics: [
            { label: 'Backlight', value: '0 nits' },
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
      const omega = (2 * Math.PI * rpm) / 60;
      const drumRadiusM = 0.21;
      const gForce = ((omega * omega * drumRadiusM) / 9.81).toFixed(1);
      // 12 pole-pairs (24 poles): f = (RPM * polePairs) / 60
      const hz = ((rpm * 12) / 60).toFixed(1);
      const mechWatts = 65 + speed * 420 + ripple * 8;
      const torqueNm = (mechWatts / Math.max(omega, 1)).toFixed(2);
      const stage = speed < 0.25 ? 'WASH TUMBLE' : speed < 0.6 ? 'RINSE DRAIN' : 'HIGH-RPM SPIN';
      return {
        status: stage,
        metrics: [
          { label: 'Drum Speed', value: `${rpm} RPM` },
          { label: 'Centrifugal', value: `${gForce} G` },
          { label: '3-Phase PWM', value: `${hz} Hz` },
          { label: 'Shaft Torque', value: `${torqueNm} Nm` }
        ]
      };
    }
    case 'refrigerator': {
      const compRpm = Math.round(1200 + speed * 2400);
      const tEvapC = -17.5 - speed * 3.5 + ripple * 0.2;
      const tCondC = 38.0 + speed * 7.0;
      const carnotCop = ((tEvapC + 273.15) / Math.max(tCondC - tEvapC, 1)).toFixed(2);
      const condBar = (5.2 + speed * 1.4 + ripple * 0.05).toFixed(2);
      return {
        status: 'COOLING CYCLE',
        metrics: [
          { label: 'Compressor', value: `${compRpm} RPM` },
          { label: 'Evaporator', value: `${tEvapC.toFixed(1)} °C` },
          { label: 'R600a High', value: `${condBar} bar` },
          { label: 'Carnot COP', value: `${carnotCop}` }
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

export function getNodeSpinRule(nodeName) {
  switch (nodeName) {
    case 'wm_inner_basket':
    case 'wm_rotor':
      return { axis: 'z', factor: 1.0 };
    case 'wm_pump_impeller':
      return { axis: 'z', factor: 2.6 };
    case 'rf_cond_fan_blades':
      return { axis: 'z', factor: 2.8 };
    case 'rf_evap_fan':
      return { axis: 'z', factor: 3.2 };
    case 'ac_blower_impeller':
    case 'ac_fan_rotor':
      return { axis: 'x', factor: 3.4 };
    default:
      return null;
  }
}
