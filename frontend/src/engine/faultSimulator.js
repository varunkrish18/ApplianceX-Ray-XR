/**
 * Interactive Fault Simulator Definitions
 * Maps real-world appliance faults to 3D visual symptoms, thermal hotspots,
 * stalled/wobbling parts, and abnormal telemetry overrides.
 */

export const FAULTS_BY_CATEGORY = {
  'washing-machine': [
    {
      id: 'wm_worn_bearings',
      label: 'Worn Tub Bearings',
      errorCode: 'FAULT: BEARING ROAR',
      targetNodeName: 'wm_motor_bearings',
      symptomSummary: 'Severe drum wobble during high-RPM spin & bearing race overheating (84°C).',
      wobbleNode: 'wm_drum_assembly',
      wobbleAmp: 0.016,
      stallNode: null,
      telemetryOverride: [
        { label: 'Bearing Temp', value: '84.2 °C' },
        { label: 'Vibration', value: '9.4 mm/s' }
      ]
    },
    {
      id: 'wm_jammed_pump',
      label: 'Jammed Drain Pump',
      errorCode: 'FAULT: 5E / OE DRAIN',
      targetNodeName: 'wm_pump_impeller',
      symptomSummary: 'Coin/lint jammed in impeller; drain motor stalls and overheats.',
      wobbleNode: null,
      wobbleAmp: 0,
      stallNode: 'wm_pump_impeller',
      telemetryOverride: [
        { label: 'Drain Flow', value: '0.0 L/min' },
        { label: 'Pump Current', value: '1.8 A (STALL)' }
      ]
    },
    {
      id: 'wm_hall_sensor',
      label: 'Faulty Hall Sensor',
      errorCode: 'FAULT: LE / MOTOR LOCK',
      targetNodeName: 'wm_hall_sensor',
      symptomSummary: 'No rotor position feedback; motor twitches and refuses to spin.',
      wobbleNode: null,
      wobbleAmp: 0,
      stallNode: 'wm_rotor',
      telemetryOverride: [
        { label: 'Drum Speed', value: '0 RPM (LOCK)' },
        { label: 'Hall Signal', value: 'NO PULSE' }
      ]
    }
  ],
  refrigerator: [
    {
      id: 'rf_frosted_evap',
      label: 'Frosted Evaporator',
      errorCode: 'FAULT: DEFROST ICE',
      targetNodeName: 'rf_evaporator_assembly',
      symptomSummary: 'Failed defrost heater blocks airflow; fresh-food compartment warms up.',
      wobbleNode: null,
      wobbleAmp: 0,
      stallNode: 'rf_evap_fan',
      telemetryOverride: [
        { label: 'Fresh Zone', value: '11.4 °C (!)' },
        { label: 'Evap Fan', value: '0 RPM (ICE)' }
      ]
    },
    {
      id: 'rf_dirty_condenser',
      label: 'Clogged Condenser Fan',
      errorCode: 'FAULT: HIGH HEAD',
      targetNodeName: 'rf_condenser_fan',
      symptomSummary: 'Stalled condenser fan causes compressor dome & condenser overheating.',
      wobbleNode: null,
      wobbleAmp: 0,
      stallNode: 'rf_cond_fan_blades',
      telemetryOverride: [
        { label: 'Condenser', value: '18.6 bar (!)' },
        { label: 'Dome Temp', value: '92.0 °C' }
      ]
    }
  ],
  television: [
    {
      id: 'tv_dead_backlight',
      label: 'Failed LED Backlight',
      errorCode: 'FAULT: BL OPEN',
      targetNodeName: 'tv_led_strips',
      symptomSummary: 'Open-circuit LED bead extinguishes backlight while audio & SoC remain active.',
      wobbleNode: null,
      wobbleAmp: 0,
      stallNode: null,
      telemetryOverride: [
        { label: 'Backlight', value: '0 nits (!)' },
        { label: 'LED Rail', value: 'OPEN CKT' }
      ]
    },
    {
      id: 'tv_tcon_fault',
      label: 'T-Con Timing Fault',
      errorCode: 'FAULT: T-CON SYNC',
      targetNodeName: 'tv_tcon_board',
      symptomSummary: 'Corrupted LVDS/eDP column timing causes vertical distortion.',
      wobbleNode: null,
      wobbleAmp: 0,
      stallNode: null,
      telemetryOverride: [
        { label: 'T-Con Sync', value: 'ERR 0x4F' },
        { label: 'Refresh', value: 'UNSYNCED' }
      ]
    }
  ],
  'air-conditioner': [
    {
      id: 'ac_clogged_filter',
      label: 'Clogged Dust Filters',
      errorCode: 'FAULT: LOW AIRFLOW',
      targetNodeName: 'ac_dust_filters',
      symptomSummary: 'Blocked mesh filters starve evaporator airflow, causing coil icing.',
      wobbleNode: null,
      wobbleAmp: 0,
      stallNode: null,
      telemetryOverride: [
        { label: 'Airflow', value: '85 CFM (!)' },
        { label: 'Coil Temp', value: '-2.4 °C (ICE)' }
      ]
    },
    {
      id: 'ac_blower_imbalance',
      label: 'Blower Wheel Imbalance',
      errorCode: 'FAULT: FAN VIBRATION',
      targetNodeName: 'ac_blower_impeller',
      symptomSummary: 'Caked dust on tangential blades causes loud vibration & bearing wear.',
      wobbleNode: 'ac_crossflow_fan',
      wobbleAmp: 0.012,
      stallNode: null,
      telemetryOverride: [
        { label: 'Vibration', value: '7.8 mm/s' },
        { label: 'Noise', value: '64 dBA (!)' }
      ]
    }
  ]
};

export function getFaultsForCategory(categorySlug) {
  return FAULTS_BY_CATEGORY[categorySlug] || [];
}
