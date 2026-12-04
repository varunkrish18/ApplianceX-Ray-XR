"""
Generates high-detail, realistic multi-node hierarchical GLB 3D models for:
  1. refrigerator_edu_v1.glb (24 glTF nodes)
  2. television_edu_v1.glb (24 glTF nodes)
  3. air_conditioner_edu_v1.glb (22 glTF nodes)
"""

import math
from pathlib import Path
from glb_builder import (
    GlbSceneBuilder,
    make_box,
    make_beveled_box,
    make_hollow_box,
    make_cylinder,
    make_tube,
    make_tube_along_path,
    make_hex_bolt,
    merge_meshes,
    rotate_z_mesh,
    translate_mesh,
)


def build_refrigerator_glb(output_paths):
    b = GlbSceneBuilder()
    m_steel = b.add_material("BrushedSteel", (0.76, 0.79, 0.84, 1.0), metallic=0.82, roughness=0.26)
    m_chrome = b.add_material("ChromeTrim", (0.86, 0.89, 0.93, 1.0), metallic=0.95, roughness=0.12)
    m_liner = b.add_material("WhiteLiner", (0.90, 0.92, 0.95, 0.34), metallic=0.05, roughness=0.38)
    m_rubber = b.add_material("GasketRubber", (0.18, 0.20, 0.23, 1.0), metallic=0.02, roughness=0.86)
    m_comp_black = b.add_material("CompressorShell", (0.12, 0.14, 0.17, 0.48), metallic=0.58, roughness=0.32)
    m_copper = b.add_material("CopperTubing", (0.84, 0.44, 0.20, 1.0), metallic=0.90, roughness=0.22)
    m_alu = b.add_material("AluminumFins", (0.72, 0.76, 0.80, 1.0), metallic=0.82, roughness=0.28)
    m_pcb = b.add_material("PCB_Green", (0.08, 0.42, 0.24, 1.0), metallic=0.22, roughness=0.38)
    m_heater = b.add_material("DefrostHeater", (0.85, 0.30, 0.18, 1.0), metallic=0.3, roughness=0.35)
    m_plastic = b.add_material("DarkABS", (0.20, 0.24, 0.29, 1.0), metallic=0.08, roughness=0.48)

    root = b.add_node("rf_root")

    # 1. CABINET & DOORS
    cabinet = b.add_node("rf_cabinet", parent_idx=root)
    shell = make_hollow_box(0.68, 1.38, 0.60, wall=0.032, cx=0.0, cy=0.0, cz=0.0, open_front=True, open_back=False)
    divider = make_beveled_box(0.62, 0.042, 0.54, 0.006, cx=0.0, cy=-0.16, cz=0.01)
    shelves = [
        make_beveled_box(0.58, 0.012, 0.46, 0.003, cx=0.0, cy=0.14, cz=0.02),
        make_beveled_box(0.58, 0.012, 0.46, 0.003, cx=0.0, cy=0.38, cz=0.02),
    ]
    b.add_node("rf_insulated_shell", parent_idx=cabinet, primitives=[(merge_meshes([shell, divider] + shelves), m_liner)])

    upper_door = make_beveled_box(0.67, 0.80, 0.048, 0.010, cx=0.0, cy=0.27, cz=0.325)
    upper_handle = make_beveled_box(0.022, 0.54, 0.026, 0.005, cx=0.28, cy=0.27, cz=0.358)
    dispenser_recess = make_beveled_box(0.16, 0.24, 0.014, 0.004, cx=-0.16, cy=0.30, cz=0.348)
    b.add_node("rf_fresh_food_door", parent_idx=cabinet, primitives=[
        (upper_door, m_steel),
        (upper_handle, m_chrome),
        (dispenser_recess, m_plastic),
    ])

    lower_door = make_beveled_box(0.67, 0.50, 0.048, 0.010, cx=0.0, cy=-0.42, cz=0.325)
    lower_handle = make_beveled_box(0.54, 0.022, 0.026, 0.005, cx=0.0, cy=-0.22, cz=0.358)
    b.add_node("rf_freezer_door", parent_idx=cabinet, primitives=[
        (lower_door, m_steel),
        (lower_handle, m_chrome),
    ])

    gaskets = merge_meshes([
        make_hollow_box(0.64, 0.76, 0.022, wall=0.018, cx=0.0, cy=0.27, cz=0.295, open_front=True, open_back=True),
        make_hollow_box(0.64, 0.46, 0.022, wall=0.018, cx=0.0, cy=-0.42, cz=0.295, open_front=True, open_back=True),
    ])
    b.add_node("rf_door_gaskets", parent_idx=cabinet, primitives=[(gaskets, m_rubber)])

    # 2. COOLING LOOP
    cooling = b.add_node("rf_cooling_loop", parent_idx=root)

    compressor = b.add_node("rf_compressor", parent_idx=cooling)
    comp_shell = merge_meshes([
        make_cylinder(0.095, 0.17, segments=32, axis='y', cx=-0.14, cy=-0.54, cz=-0.16),
        make_cylinder(0.010, 0.07, segments=14, axis='x', cx=-0.04, cy=-0.50, cz=-0.16),
        make_hex_bolt(0.008, 0.008, axis='y', cx=-0.22, cy=-0.63, cz=-0.22),
        make_hex_bolt(0.008, 0.008, axis='y', cx=-0.06, cy=-0.63, cz=-0.10),
    ])
    b.add_node("rf_comp_shell", parent_idx=compressor, primitives=[(comp_shell, m_comp_black)])

    comp_stator = make_tube(0.065, 0.038, 0.075, segments=28, axis='y', cx=-0.14, cy=-0.56, cz=-0.16)
    b.add_node("rf_comp_motor_stator", parent_idx=compressor, primitives=[(comp_stator, m_copper)])

    piston = merge_meshes([
        make_cylinder(0.016, 0.11, segments=18, axis='y', cx=-0.14, cy=-0.53, cz=-0.16),
        make_cylinder(0.024, 0.045, segments=20, axis='x', cx=-0.10, cy=-0.49, cz=-0.16),
    ])
    b.add_node("rf_comp_piston_crank", parent_idx=compressor, primitives=[(piston, m_alu)])

    # Serpentine continuous copper condenser coil
    cond_pts = []
    for i in range(6):
        x = 0.04 + i * 0.038
        if i % 2 == 0:
            cond_pts.extend([(x, -0.57, -0.22), (x, -0.57, 0.18)])
        else:
            cond_pts.extend([(x, -0.57, 0.18), (x, -0.57, -0.22)])
    b.add_node("rf_condenser_coil", parent_idx=cooling, primitives=[
        (make_tube_along_path(cond_pts, radius=0.007, segs=10), m_copper)
    ])

    cond_fan = b.add_node("rf_condenser_fan", parent_idx=cooling)
    blades = [make_cylinder(0.016, 0.022, segments=16, axis='z', cx=0.16, cy=-0.53, cz=-0.20)]
    for k in range(5):
        ang = k * (2.0 * math.pi / 5.0)
        blade = make_beveled_box(0.082, 0.018, 0.006, 0.002, cx=0.0, cy=0.0, cz=0.0)
        blades.append(translate_mesh(rotate_z_mesh(blade, ang), 0.16, -0.53, -0.20))
    b.add_node("rf_cond_fan_blades", parent_idx=cond_fan, primitives=[(merge_meshes(blades), m_plastic)])
    b.add_node("rf_cond_fan_motor", parent_idx=cond_fan, primitives=[
        (make_cylinder(0.026, 0.045, segments=20, axis='z', cx=0.16, cy=-0.53, cz=-0.235), m_alu)
    ])

    evap = b.add_node("rf_evaporator_assembly", parent_idx=cooling)
    fins = [make_beveled_box(0.005, 0.22, 0.068, 0.001, cx=-0.20 + i * 0.036, cy=-0.29, cz=-0.20) for i in range(12)]
    b.add_node("rf_evap_fins", parent_idx=evap, primitives=[(merge_meshes(fins), m_alu)])

    heater = make_tube(0.010, 0.005, 0.42, segments=16, axis='x', cx=0.0, cy=-0.41, cz=-0.19)
    b.add_node("rf_defrost_heater", parent_idx=evap, primitives=[(heater, m_heater)])

    evap_fan = make_cylinder(0.052, 0.028, segments=24, axis='z', cx=0.0, cy=-0.10, cz=-0.21)
    b.add_node("rf_evap_fan", parent_idx=evap, primitives=[(evap_fan, m_plastic)])

    drier = make_cylinder(0.016, 0.11, segments=18, axis='y', cx=0.24, cy=-0.48, cz=-0.18)
    b.add_node("rf_capillary_filter_drier", parent_idx=cooling, primitives=[(drier, m_copper)])

    ctrl = b.add_node("rf_control_system", parent_idx=root)
    b.add_node("rf_main_inverter_pcb", parent_idx=ctrl, primitives=[
        (make_beveled_box(0.18, 0.14, 0.028, 0.004, cx=0.02, cy=-0.48, cz=-0.27), m_pcb)
    ])
    b.add_node("rf_thermostat_damper", parent_idx=ctrl, primitives=[
        (make_beveled_box(0.12, 0.06, 0.06, 0.004, cx=0.0, cy=0.52, cz=-0.20), m_plastic)
    ])
    b.add_node("rf_temp_sensors", parent_idx=ctrl, primitives=[
        (merge_meshes([
            make_cylinder(0.008, 0.04, segments=12, axis='y', cx=-0.22, cy=0.35, cz=-0.22),
            make_cylinder(0.008, 0.04, segments=12, axis='y', cx=-0.22, cy=-0.25, cz=-0.22),
        ]), m_copper)
    ])

    for p in output_paths:
        sz = b.write_glb(p)
        print(f"Generated {p} ({sz:,} bytes, {len(b.nodes)} glTF nodes)")


def build_television_glb(output_paths):
    b = GlbSceneBuilder()
    m_bezel = b.add_material("BrushedTitanium", (0.14, 0.16, 0.20, 1.0), metallic=0.82, roughness=0.24)
    m_rear = b.add_material("DarkABS", (0.14, 0.16, 0.20, 0.44), metallic=0.15, roughness=0.48)
    m_glass = b.add_material("TV_ScreenPanel", (0.12, 0.18, 0.28, 1.0), metallic=0.08, roughness=0.06)
    m_diffuser = b.add_material("DiffuserWhite", (0.94, 0.96, 0.99, 0.58), metallic=0.0, roughness=0.35)
    m_led = b.add_material("BacklightLED", (0.80, 0.92, 1.0, 1.0), metallic=0.1, roughness=0.18, emissive=(0.55, 0.75, 1.0))
    m_pcb = b.add_material("PCB_Green", (0.08, 0.42, 0.24, 1.0), metallic=0.22, roughness=0.38)
    m_psu = b.add_material("PSU_Yellow", (0.78, 0.58, 0.16, 1.0), metallic=0.2, roughness=0.42)
    m_alu = b.add_material("CastAluminum", (0.74, 0.78, 0.82, 1.0), metallic=0.86, roughness=0.24)
    m_speaker = b.add_material("SpeakerCone", (0.20, 0.22, 0.26, 1.0), metallic=0.2, roughness=0.58)

    root = b.add_node("tv_root")

    chassis = b.add_node("tv_chassis_bezel", parent_idx=root)
    bezel = make_hollow_box(1.36, 0.78, 0.022, wall=0.018, cx=0.0, cy=0.06, cz=0.025, open_front=True, open_back=True)
    b.add_node("tv_front_bezel", parent_idx=chassis, primitives=[(bezel, m_bezel)])
    rear = merge_meshes([
        make_beveled_box(1.32, 0.74, 0.018, 0.005, cx=0.0, cy=0.06, cz=-0.045),
        make_hex_bolt(0.008, 0.008, axis='z', cx=-0.15, cy=0.20, cz=-0.055),
        make_hex_bolt(0.008, 0.008, axis='z', cx=0.15, cy=0.20, cz=-0.055),
        make_hex_bolt(0.008, 0.008, axis='z', cx=-0.15, cy=-0.08, cz=-0.055),
        make_hex_bolt(0.008, 0.008, axis='z', cx=0.15, cy=-0.08, cz=-0.055),
    ])
    b.add_node("tv_rear_enclosure", parent_idx=chassis, primitives=[(rear, m_rear)])
    stand = merge_meshes([
        make_beveled_box(0.46, 0.016, 0.22, 0.005, cx=0.0, cy=-0.39, cz=0.0),
        make_beveled_box(0.11, 0.085, 0.036, 0.004, cx=0.0, cy=-0.35, cz=-0.02),
    ])
    b.add_node("tv_stand_base", parent_idx=chassis, primitives=[(stand, m_alu)])

    stack = b.add_node("tv_display_stack", parent_idx=root)
    lcd = b.add_node("tv_lcd_cell", parent_idx=stack)
    b.add_node("tv_polarizer_glass", parent_idx=lcd, primitives=[
        (make_box(1.31, 0.73, 0.008, cx=0.0, cy=0.06, cz=0.016), m_glass)
    ])
    cof = merge_meshes([
        make_beveled_box(0.16, 0.03, 0.004, 0.001, cx=-0.36, cy=-0.29, cz=0.012),
        make_beveled_box(0.16, 0.03, 0.004, 0.001, cx=0.0, cy=-0.29, cz=0.012),
        make_beveled_box(0.16, 0.03, 0.004, 0.001, cx=0.36, cy=-0.29, cz=0.012),
    ])
    b.add_node("tv_source_cof_drivers", parent_idx=lcd, primitives=[(cof, m_psu)])

    b.add_node("tv_diffuser_sheets", parent_idx=stack, primitives=[
        (make_box(1.30, 0.72, 0.008, cx=0.0, cy=0.06, cz=0.004), m_diffuser)
    ])

    backlight = b.add_node("tv_backlight_array", parent_idx=stack)
    strips = [make_beveled_box(1.20, 0.022, 0.006, 0.001, cx=0.0, cy=-0.16 + r * 0.145, cz=-0.008) for r in range(4)]
    b.add_node("tv_led_strips", parent_idx=backlight, primitives=[(merge_meshes(strips), m_led)])
    b.add_node("tv_reflector_sheet", parent_idx=backlight, primitives=[
        (make_box(1.28, 0.70, 0.006, cx=0.0, cy=0.06, cz=-0.016), m_diffuser)
    ])

    elec = b.add_node("tv_electronics", parent_idx=root)
    soc = b.add_node("tv_main_soc_board", parent_idx=elec)
    b.add_node("tv_soc_heatsink", parent_idx=soc, primitives=[
        (make_beveled_box(0.24, 0.18, 0.014, 0.003, cx=0.28, cy=0.0, cz=-0.028), m_pcb),
        (make_beveled_box(0.085, 0.085, 0.016, 0.003, cx=0.28, cy=0.02, cz=-0.036), m_alu),
    ])
    b.add_node("tv_hdmi_io_ports", parent_idx=soc, primitives=[
        (make_beveled_box(0.035, 0.14, 0.016, 0.002, cx=0.41, cy=0.0, cz=-0.032), m_alu)
    ])

    psu = b.add_node("tv_power_supply_board", parent_idx=elec)
    b.add_node("tv_psu_transformer", parent_idx=psu, primitives=[
        (make_beveled_box(0.26, 0.18, 0.014, 0.003, cx=-0.28, cy=0.0, cz=-0.028), m_psu),
        (make_beveled_box(0.055, 0.055, 0.024, 0.003, cx=-0.26, cy=0.02, cz=-0.038), m_psu),
    ])
    b.add_node("tv_psu_capacitors", parent_idx=psu, primitives=[
        (merge_meshes([
            make_cylinder(0.016, 0.026, segments=18, axis='z', cx=-0.35, cy=0.04, cz=-0.038),
            make_cylinder(0.016, 0.026, segments=18, axis='z', cx=-0.35, cy=-0.02, cz=-0.038),
        ]), m_bezel)
    ])

    b.add_node("tv_tcon_board", parent_idx=elec, primitives=[
        (make_beveled_box(0.22, 0.065, 0.010, 0.002, cx=0.0, cy=-0.22, cz=-0.028), m_pcb)
    ])

    audio = b.add_node("tv_audio_system", parent_idx=root)
    b.add_node("tv_left_speaker", parent_idx=audio, primitives=[
        (make_beveled_box(0.18, 0.055, 0.026, 0.004, cx=-0.38, cy=-0.28, cz=-0.025), m_speaker)
    ])
    b.add_node("tv_right_speaker", parent_idx=audio, primitives=[
        (make_beveled_box(0.18, 0.055, 0.026, 0.004, cx=0.38, cy=-0.28, cz=-0.025), m_speaker)
    ])

    for p in output_paths:
        sz = b.write_glb(p)
        print(f"Generated {p} ({sz:,} bytes, {len(b.nodes)} glTF nodes)")


def build_air_conditioner_glb(output_paths):
    b = GlbSceneBuilder()
    m_shell = b.add_material("CabinetEnamel", (0.91, 0.93, 0.96, 0.45), metallic=0.14, roughness=0.22)
    m_solid_white = b.add_material("CabinetEnamelSolid", (0.93, 0.95, 0.97, 1.0), metallic=0.12, roughness=0.22)
    m_filter = b.add_material("MeshFilter", (0.26, 0.30, 0.36, 0.72), metallic=0.05, roughness=0.75)
    m_alu = b.add_material("EvapAluFins", (0.74, 0.78, 0.82, 1.0), metallic=0.84, roughness=0.26)
    m_copper = b.add_material("CopperCoil", (0.84, 0.44, 0.20, 1.0), metallic=0.90, roughness=0.22)
    m_blower = b.add_material("DarkABS", (0.14, 0.17, 0.22, 1.0), metallic=0.1, roughness=0.48)
    m_pcb = b.add_material("PCB_Green", (0.08, 0.42, 0.24, 1.0), metallic=0.22, roughness=0.38)
    m_led = b.add_material("AC_Display", (0.15, 0.72, 0.95, 1.0), metallic=0.1, roughness=0.18, emissive=(0.12, 0.55, 0.85))

    root = b.add_node("ac_root")

    chassis = b.add_node("ac_chassis_housing", parent_idx=root)
    b.add_node("ac_front_intake_grille", parent_idx=chassis, primitives=[
        (make_beveled_box(0.92, 0.24, 0.024, 0.008, cx=0.0, cy=0.02, cz=0.115), m_shell)
    ])
    b.add_node("ac_dust_filters", parent_idx=chassis, primitives=[
        (merge_meshes([
            make_beveled_box(0.38, 0.18, 0.008, 0.002, cx=-0.21, cy=0.04, cz=0.095),
            make_beveled_box(0.38, 0.18, 0.008, 0.002, cx=0.21, cy=0.04, cz=0.095),
        ]), m_filter)
    ])
    b.add_node("ac_drain_pan", parent_idx=chassis, primitives=[
        (make_beveled_box(0.88, 0.028, 0.09, 0.005, cx=0.0, cy=-0.125, cz=0.04), m_solid_white)
    ])
    b.add_node("ac_swing_louvers", parent_idx=chassis, primitives=[
        (make_beveled_box(0.82, 0.022, 0.045, 0.004, cx=0.0, cy=-0.115, cz=0.105), m_solid_white)
    ])

    hx = b.add_node("ac_heat_exchanger", parent_idx=root)
    evap = b.add_node("ac_evaporator_coil", parent_idx=hx)

    ubends = [make_cylinder(0.008, 0.72, segments=14, axis='x', cx=-0.04, cy=-0.02 + row * 0.042, cz=0.02) for row in range(4)]
    b.add_node("ac_copper_u_bends", parent_idx=evap, primitives=[(merge_meshes(ubends), m_copper)])

    fins = [make_beveled_box(0.005, 0.17, 0.068, 0.001, cx=-0.38 + i * 0.040, cy=0.04, cz=0.02) for i in range(18)]
    b.add_node("ac_aluminum_fins", parent_idx=evap, primitives=[(merge_meshes(fins), m_alu)])

    b.add_node("ac_expansion_valve_lines", parent_idx=hx, primitives=[
        (merge_meshes([
            make_cylinder(0.010, 0.16, segments=16, axis='z', cx=0.35, cy=-0.04, cz=-0.04),
            make_cylinder(0.007, 0.16, segments=16, axis='z', cx=0.38, cy=-0.04, cz=-0.04),
        ]), m_copper)
    ])

    blower = b.add_node("ac_blower_assembly", parent_idx=root)
    fan = b.add_node("ac_crossflow_fan", parent_idx=blower)
    # 20-blade tangential crossflow wheel
    fan_blades = [make_tube(0.052, 0.044, 0.66, segments=32, axis='x', cx=-0.05, cy=-0.045, cz=-0.035)]
    for k in range(16):
        ang = k * (2.0 * math.pi / 16.0)
        fy = -0.045 + 0.044 * math.sin(ang)
        fz = -0.035 + 0.044 * math.cos(ang)
        fan_blades.append(make_box(0.64, 0.005, 0.012, cx=-0.05, cy=fy, cz=fz))
    b.add_node("ac_blower_impeller", parent_idx=fan, primitives=[(merge_meshes(fan_blades), m_blower)])
    b.add_node("ac_blower_end_bearing", parent_idx=fan, primitives=[
        (make_cylinder(0.020, 0.024, segments=20, axis='x', cx=-0.39, cy=-0.045, cz=-0.035), m_alu)
    ])

    motor = b.add_node("ac_bldc_fan_motor", parent_idx=blower)
    b.add_node("ac_fan_stator", parent_idx=motor, primitives=[
        (make_tube(0.038, 0.018, 0.045, segments=24, axis='x', cx=0.31, cy=-0.045, cz=-0.035), m_copper)
    ])
    b.add_node("ac_fan_rotor", parent_idx=motor, primitives=[
        (make_cylinder(0.016, 0.075, segments=20, axis='x', cx=0.30, cy=-0.045, cz=-0.035), m_alu)
    ])

    ctrl = b.add_node("ac_control_box", parent_idx=root)
    b.add_node("ac_main_pcb", parent_idx=ctrl, primitives=[
        (make_beveled_box(0.11, 0.18, 0.08, 0.004, cx=0.38, cy=0.02, cz=0.02), m_pcb)
    ])
    b.add_node("ac_display_receiver", parent_idx=ctrl, primitives=[
        (make_beveled_box(0.085, 0.032, 0.014, 0.003, cx=0.34, cy=-0.04, cz=0.122), m_led)
    ])
    b.add_node("ac_step_louver_motor", parent_idx=ctrl, primitives=[
        (make_cylinder(0.018, 0.022, segments=18, axis='x', cx=0.41, cy=-0.11, cz=0.08), m_alu)
    ])

    for p in output_paths:
        sz = b.write_glb(p)
        print(f"Generated {p} ({sz:,} bytes, {len(b.nodes)} glTF nodes)")


if __name__ == "__main__":
    root_dir = Path(__file__).resolve().parent.parent
    build_refrigerator_glb([
        root_dir / "frontend" / "public" / "models" / "refrigerator_edu_v1.glb",
        root_dir / "assets-storage" / "refrigerator_edu_v1.glb",
    ])
    build_television_glb([
        root_dir / "frontend" / "public" / "models" / "television_edu_v1.glb",
        root_dir / "assets-storage" / "television_edu_v1.glb",
    ])
    build_air_conditioner_glb([
        root_dir / "frontend" / "public" / "models" / "air_conditioner_edu_v1.glb",
        root_dir / "assets-storage" / "air_conditioner_edu_v1.glb",
    ])
