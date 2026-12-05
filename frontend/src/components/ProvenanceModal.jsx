import React from 'react';
import { X, ShieldCheck, Info } from 'lucide-react';

export default function ProvenanceModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Model provenance and limitations">
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-title-row">
            <ShieldCheck size={20} className="icon-success" />
            <h3>Model Provenance, Simulation &amp; Limitations</h3>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-section">
            <h4>1. 3D Geometry Source</h4>
            <p>
              Built-in appliance assemblies (<code>washing_machine_edu_v1.glb</code>,{' '}
              <code>refrigerator_edu_v1.glb</code>, <code>television_edu_v1.glb</code>,{' '}
              <code>air_conditioner_edu_v1.glb</code>) are procedurally engineered multi-node glTF 2.0
              educational models. They are <strong>not</strong> proprietary manufacturer CAD files.
              Custom models uploaded in <strong>TeardownLab Studio</strong> preserve your own GLB/CAD geometry.
            </p>
          </div>

          <div className="modal-section">
            <h4>2. Honest Model Verification</h4>
            <p>
              Catalog entries represent real-world appliance categories and illustrative model numbers for
              lookup testing. Whenever exact manufacturer CAD is absent, the system explicitly reports{' '}
              <strong>&ldquo;Exact 3D model unavailable&rdquo;</strong> and labels any fallback as a{' '}
              <strong>Generic Educational Model</strong>.
            </p>
          </div>

          <div className="modal-section">
            <h4>3. Simulated Telemetry &amp; Diagnostics</h4>
            <p>
              The live HUD calculates rotational kinematics (centrifugal G-force, 12-pole-pair PWM frequency,
              shaft torque, and Carnot COP estimates) from the viewport speed slider. All HUD readouts are
              clearly marked <strong>SIMULATED</strong> and do not represent physical sensor measurements.
            </p>
          </div>

          <div className="modal-section modal-note">
            <Info size={16} />
            <span>
              <strong>Safety Notice:</strong> Educational repair notes are for learning only. Always unplug
              appliances and discharge high-voltage capacitors before physical servicing.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
