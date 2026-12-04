"""
Generates high-detail washing_machine_edu_v1.glb with beveled industrial panels,
24-pole direct-drive stator/rotor with curved arc magnets, 12-ball bearing cartridge,
knurled rotary dial, ribbed EPDM door boot, and UV-mapped PBR surfaces.
"""

import math
from pathlib import Path
from glb_builder import (
    GlbSceneBuilder,
    make_box,
    make_beveled_box,
    make_hollow_box,
    make_circular_cutout_panel,
    make_tube_along_path,
    make_cylinder,
    make_tube,
    make_arc_segment,
    make_sphere,
    make_torus,
    make_helix_spring,
    make_hex_bolt,
    merge_meshes,
    rotate_z_mesh,
    translate_mesh,
)


def build_washing_machine_glb(output_paths):
    b = GlbSceneBuilder()

    m_cabinet = b.add_material("CabinetEnamel", (0.89, 0.91, 0.94, 1.0), metallic=0.22, roughness=0.22)
    m_dark_trim = b.add_material("DarkABS", (0.10, 0.12, 0.15, 1.0), metallic=0.12, roughness=0.45)
    m_chrome = b.add_material("ChromeTrim", (0.85, 0.88, 0.92, 1.0), metallic=0.95, roughness=0.10)
    m_glass = b.add_material("TemperedGlass", (0.20, 0.28, 0.36, 0.38), metallic=0.05, roughness=0.05)
    m_smoked_glass = b.add_material("SmokedDoorGlass", (0.08, 0.11, 0.16, 0.48), metallic=0.08, roughness=0.04)
    m_tub_poly = b.add_material("PolypropyleneTub", (0.62, 0.67, 0.72, 0.30), metallic=0.05, roughness=0.35)
    m_stainless = b.add_material("StainlessSteel304", (0.78, 0.81, 0.85, 1.0), metallic=0.88, roughness=0.24)
    m_aluminum = b.add_material("CastAluminum", (0.70, 0.73, 0.77, 1.0), metallic=0.82, roughness=0.30)
    m_rubber = b.add_material("EPDM_Rubber", (0.15, 0.17, 0.19, 1.0), metallic=0.02, roughness=0.88)
    m_concrete = b.add_material("ConcreteWeight", (0.46, 0.48, 0.50, 1.0), metallic=0.0, roughness=0.92)
    m_copper = b.add_material("CopperWinding", (0.82, 0.42, 0.20, 1.0), metallic=0.88, roughness=0.24)
    m_silicon_steel = b.add_material("SiliconSteel", (0.34, 0.37, 0.43, 1.0), metallic=0.75, roughness=0.36)
    m_magnet = b.add_material("FerriteMagnet", (0.18, 0.20, 0.24, 1.0), metallic=0.58, roughness=0.32)
    m_bearing_steel = b.add_material("BearingSteel", (0.84, 0.86, 0.90, 1.0), metallic=0.96, roughness=0.12)
    m_pcb = b.add_material("PCB_Green", (0.08, 0.40, 0.22, 1.0), metallic=0.22, roughness=0.38)
    m_led = b.add_material("LED_Display", (0.14, 0.72, 0.96, 1.0), metallic=0.1, roughness=0.18, emissive=(0.10, 0.50, 0.78))
    m_cap_blue = b.add_material("CapacitorBlue", (0.12, 0.34, 0.72, 1.0), metallic=0.35, roughness=0.30)
    m_pump_poly = b.add_material("PumpPolymer", (0.22, 0.25, 0.29, 1.0), metallic=0.08, roughness=0.52)
    m_wire_red = b.add_material("WireRed", (0.78, 0.14, 0.14, 1.0), metallic=0.05, roughness=0.35)
    m_wire_blue = b.add_material("WireBlue", (0.12, 0.36, 0.78, 1.0), metallic=0.05, roughness=0.35)
    m_fascia = b.add_material("DialFascia", (0.12, 0.14, 0.18, 1.0), metallic=0.35, roughness=0.25)

    root = b.add_node("wm_root")

    # 1. OUTER BODY
    outer_body = b.add_node("wm_outer_body", parent_idx=root)

    cabinet_mesh = make_hollow_box(0.60, 0.80, 0.56, wall=0.022, cx=0.0, cy=-0.02, cz=0.0, open_front=True, open_back=True)
    # Side stiffening ribs & rubber feet with threaded studs
    side_ribs = [
        make_beveled_box(0.008, 0.46, 0.34, 0.003, -0.302, -0.04, 0.0),
        make_beveled_box(0.008, 0.46, 0.34, 0.003, 0.302, -0.04, 0.0),
    ]
    feet = []
    for fx in (-0.25, 0.25):
        for fz in (-0.23, 0.23):
            feet.append(make_cylinder(0.025, 0.022, 18, axis='y', cx=fx, cy=-0.436, cz=fz))
            feet.append(make_cylinder(0.008, 0.022, 12, axis='y', cx=fx, cy=-0.420, cz=fz))
    b.add_node("wm_cabinet_frame", parent_idx=outer_body, primitives=[
        (merge_meshes([cabinet_mesh] + side_ribs), m_cabinet),
        (merge_meshes(feet), m_rubber),
    ])

    top_mesh = make_beveled_box(0.606, 0.030, 0.578, 0.008, cx=0.0, cy=0.40, cz=0.0)
    b.add_node("wm_top_worktop", parent_idx=outer_body, primitives=[(top_mesh, m_cabinet)])

    # Front Panel & Porthole Door (Seamless stamped steel bulkhead with true circular cutout!)
    front_panel = b.add_node("wm_front_panel", parent_idx=outer_body)
    front_apron = make_circular_cutout_panel(0.60, 0.82, 0.022, 0.185, hole_cx=0.0, hole_cy=-0.02, cz=0.28, segs=48)
    # Recessed lower-right pump filter access flap
    service_flap = make_beveled_box(0.11, 0.11, 0.008, 0.003, cx=0.19, cy=-0.33, cz=0.292)
    porthole_ring = make_tube(0.215, 0.172, 0.036, segments=48, axis='z', cx=0.0, cy=-0.02, cz=0.300)
    porthole_outer_bezel = make_tube(0.222, 0.205, 0.024, segments=48, axis='z', cx=0.0, cy=-0.02, cz=0.302)
    hinge = make_beveled_box(0.032, 0.095, 0.028, 0.004, cx=-0.212, cy=-0.02, cz=0.296)
    handle_pocket = make_beveled_box(0.026, 0.095, 0.026, 0.004, cx=0.202, cy=-0.02, cz=0.304)
    b.add_node("wm_porthole_frame", parent_idx=front_panel, primitives=[
        (merge_meshes([front_apron, service_flap]), m_cabinet),
        (porthole_outer_bezel, m_chrome),
        (merge_meshes([porthole_ring, hinge, handle_pocket]), m_dark_trim),
    ])

    glass_dome = merge_meshes([
        make_cylinder(0.168, 0.012, segments=44, axis='z', cx=0.0, cy=-0.02, cz=0.298),
        make_tube(0.162, 0.104, 0.056, segments=44, axis='z', cx=0.0, cy=-0.02, cz=0.268),
        make_cylinder(0.104, 0.010, segments=36, axis='z', cx=0.0, cy=-0.02, cz=0.238),
    ])
    smoked_cover = make_cylinder(0.204, 0.010, segments=48, axis='z', cx=0.0, cy=-0.02, cz=0.314)
    b.add_node("wm_porthole_glass", parent_idx=front_panel, primitives=[
        (glass_dome, m_glass),
        (smoked_cover, m_smoked_glass),
    ])

    drawer_mesh = merge_meshes([
        make_beveled_box(0.145, 0.105, 0.24, 0.005, cx=-0.195, cy=0.315, cz=0.175),
        make_beveled_box(0.158, 0.118, 0.020, 0.006, cx=-0.195, cy=0.315, cz=0.296),
    ])
    drawer_handle = make_beveled_box(0.09, 0.014, 0.012, 0.003, cx=-0.195, cy=0.295, cz=0.308)
    b.add_node("wm_detergent_drawer", parent_idx=outer_body, primitives=[
        (drawer_mesh, m_cabinet),
        (drawer_handle, m_chrome),
    ])

    rear_plate = make_cylinder(0.195, 0.014, segments=36, axis='z', cx=0.0, cy=-0.02, cz=-0.284)
    rear_bolts = []
    for k in range(8):
        ang = k * (2.0 * math.pi / 8.0)
        rear_bolts.append(make_hex_bolt(0.006, 0.006, axis='z', cx=0.175 * math.cos(ang), cy=-0.02 + 0.175 * math.sin(ang), cz=-0.292))
    b.add_node("wm_rear_service_plate", parent_idx=outer_body, primitives=[
        (rear_plate, m_cabinet),
        (merge_meshes(rear_bolts), m_chrome),
    ])

    # 2. DRUM ASSEMBLY
    drum_assembly = b.add_node("wm_drum_assembly", parent_idx=root)

    outer_tub = make_tube(0.248, 0.232, 0.34, segments=44, axis='z', cx=0.0, cy=-0.02, cz=0.02)
    outer_tub_back = make_cylinder(0.246, 0.018, segments=44, axis='z', cx=0.0, cy=-0.02, cz=-0.152)
    tub_ribs = [
        make_torus(0.248, 0.006, major_seg=40, minor_seg=10, axis='z', cx=0.0, cy=-0.02, cz=0.08),
        make_torus(0.248, 0.006, major_seg=40, minor_seg=10, axis='z', cx=0.0, cy=-0.02, cz=-0.05),
    ]
    b.add_node("wm_outer_tub", parent_idx=drum_assembly, primitives=[
        (merge_meshes([outer_tub, outer_tub_back] + tub_ribs), m_tub_poly),
    ])

    inner_basket = b.add_node("wm_inner_basket", parent_idx=drum_assembly)
    basket_wall = make_tube(0.214, 0.202, 0.30, segments=48, axis='z', cx=0.0, cy=-0.02, cz=0.025)
    basket_front_lip = make_tube(0.214, 0.165, 0.016, segments=48, axis='z', cx=0.0, cy=-0.02, cz=0.176)
    basket_back_plate = make_cylinder(0.208, 0.012, segments=44, axis='z', cx=0.0, cy=-0.02, cz=-0.125)
    b.add_node("wm_inner_basket_shell", parent_idx=inner_basket, primitives=[
        (merge_meshes([basket_wall, basket_front_lip, basket_back_plate]), m_stainless),
    ])

    lifters = []
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0)
        paddle = make_beveled_box(0.036, 0.040, 0.24, 0.006, cx=0.0, cy=0.182, cz=0.025)
        lifters.append(translate_mesh(rotate_z_mesh(paddle, ang), 0.0, -0.02, 0.0))
    b.add_node("wm_drum_lifters", parent_idx=inner_basket, primitives=[(merge_meshes(lifters), m_cabinet)])

    spider_arms = [make_cylinder(0.046, 0.028, segments=24, axis='z', cx=0.0, cy=0.0, cz=-0.138)]
    for k in range(3):
        ang = k * (2.0 * math.pi / 3.0)
        arm = make_beveled_box(0.036, 0.195, 0.020, 0.004, cx=0.0, cy=0.095, cz=-0.138)
        spider_arms.append(rotate_z_mesh(arm, ang))
    b.add_node("wm_spider_arm", parent_idx=inner_basket, primitives=[
        (translate_mesh(merge_meshes(spider_arms), 0.0, -0.02, 0.0), m_aluminum)
    ])

    bellow_mesh = merge_meshes([
        make_tube(0.196, 0.168, 0.08, segments=40, axis='z', cx=0.0, cy=-0.02, cz=0.225),
        make_torus(0.184, 0.013, major_seg=40, minor_seg=14, axis='z', cx=0.0, cy=-0.02, cz=0.245),
        make_torus(0.186, 0.010, major_seg=40, minor_seg=12, axis='z', cx=0.0, cy=-0.02, cz=0.212),
    ])
    b.add_node("wm_door_bellow_seal", parent_idx=drum_assembly, primitives=[(bellow_mesh, m_rubber)])

    weights_mesh = merge_meshes([
        make_beveled_box(0.31, 0.068, 0.145, 0.010, cx=0.0, cy=0.258, cz=0.06),
        make_beveled_box(0.28, 0.062, 0.115, 0.010, cx=0.0, cy=-0.278, cz=0.12),
    ])
    b.add_node("wm_counterweights", parent_idx=drum_assembly, primitives=[(weights_mesh, m_concrete)])

    dampers_mesh = merge_meshes([
        make_cylinder(0.017, 0.14, segments=18, axis='y', cx=-0.16, cy=-0.34, cz=0.02),
        make_cylinder(0.010, 0.12, segments=16, axis='y', cx=-0.16, cy=-0.26, cz=0.02),
        make_cylinder(0.017, 0.14, segments=18, axis='y', cx=0.16, cy=-0.34, cz=0.02),
        make_cylinder(0.010, 0.12, segments=16, axis='y', cx=0.16, cy=-0.26, cz=0.02),
    ])
    springs_mesh = merge_meshes([
        make_helix_spring(0.016, 0.0032, 0.14, turns=8, cx=-0.21, cy=0.28, cz=0.02),
        make_helix_spring(0.016, 0.0032, 0.14, turns=8, cx=0.21, cy=0.28, cz=0.02),
    ])
    b.add_node("wm_suspension_dampers", parent_idx=drum_assembly, primitives=[
        (dampers_mesh, m_dark_trim),
        (springs_mesh, m_bearing_steel),
    ])

    # 3. MOTOR ASSEMBLY (High-Detail 24-Pole Direct Drive BLDC)
    motor_assembly = b.add_node("wm_motor_assembly", parent_idx=root)

    housing_parts = [
        make_tube(0.138, 0.052, 0.024, segments=36, axis='z', cx=0.0, cy=-0.02, cz=-0.166),
        make_tube(0.064, 0.044, 0.046, segments=32, axis='z', cx=0.0, cy=-0.02, cz=-0.178),
    ]
    for k in range(6):
        ang = k * (2.0 * math.pi / 6.0)
        bx, by = 0.11 * math.cos(ang), -0.02 + 0.11 * math.sin(ang)
        housing_parts.append(make_cylinder(0.012, 0.026, segments=12, axis='z', cx=bx, cy=by, cz=-0.166))
        housing_parts.append(make_hex_bolt(0.006, 0.007, axis='z', cx=bx, cy=by, cz=-0.181))
    b.add_node("wm_motor_housing", parent_idx=motor_assembly, primitives=[(merge_meshes(housing_parts), m_aluminum)])

    # 3A. ROTOR -> Shaft, 24 Curved Arc Magnets, Vented Rotor Cup
    rotor = b.add_node("wm_rotor", parent_idx=motor_assembly)

    shaft_mesh = merge_meshes([
        make_cylinder(0.016, 0.145, segments=28, axis='z', cx=0.0, cy=-0.02, cz=-0.195),
        make_cylinder(0.022, 0.018, segments=28, axis='z', cx=0.0, cy=-0.02, cz=-0.252),
        make_cylinder(0.010, 0.016, segments=16, axis='z', cx=0.0, cy=-0.02, cz=-0.266),
    ])
    b.add_node("wm_rotor_shaft", parent_idx=rotor, primitives=[(shaft_mesh, m_bearing_steel)])

    magnets = []
    num_poles = 24
    for k in range(num_poles):
        a0 = k * (2.0 * math.pi / num_poles) + 0.018
        a1 = (k + 1) * (2.0 * math.pi / num_poles) - 0.018
        magnets.append(make_arc_segment(0.131, 0.119, 0.042, a0, a1, segs=4, cx=0.0, cy=-0.02, cz=-0.222))
    b.add_node("wm_rotor_magnets", parent_idx=rotor, primitives=[(merge_meshes(magnets), m_magnet)])

    rotor_hub_parts = [
        make_tube(0.142, 0.132, 0.052, segments=48, axis='z', cx=0.0, cy=-0.02, cz=-0.224),
        make_tube(0.142, 0.055, 0.010, segments=48, axis='z', cx=0.0, cy=-0.02, cz=-0.252),
        make_tube(0.058, 0.023, 0.016, segments=32, axis='z', cx=0.0, cy=-0.02, cz=-0.252),
    ]
    for k in range(12):
        ang = k * (2.0 * math.pi / 12.0)
        rib = make_beveled_box(0.010, 0.072, 0.008, 0.002, cx=0.0, cy=0.095, cz=-0.257)
        rotor_hub_parts.append(translate_mesh(rotate_z_mesh(rib, ang), 0.0, -0.02, 0.0))
    b.add_node("wm_rotor_hub", parent_idx=rotor, primitives=[(merge_meshes(rotor_hub_parts), m_dark_trim)])

    # 3B. STATOR -> 24 Copper Windings, Laminated Core, Hall Sensor
    stator = b.add_node("wm_stator", parent_idx=motor_assembly)

    coils = []
    for k in range(24):
        ang = k * (2.0 * math.pi / 24.0)
        coil = make_beveled_box(0.015, 0.032, 0.038, 0.003, cx=0.0, cy=0.095, cz=-0.215)
        coils.append(translate_mesh(rotate_z_mesh(coil, ang), 0.0, -0.02, 0.0))
    b.add_node("wm_stator_windings", parent_idx=stator, primitives=[(merge_meshes(coils), m_copper)])

    core_parts = [make_tube(0.080, 0.056, 0.028, segments=40, axis='z', cx=0.0, cy=-0.02, cz=-0.215)]
    for k in range(24):
        ang = k * (2.0 * math.pi / 24.0)
        tooth = make_beveled_box(0.008, 0.036, 0.026, 0.001, cx=0.0, cy=0.096, cz=-0.215)
        core_parts.append(translate_mesh(rotate_z_mesh(tooth, ang), 0.0, -0.02, 0.0))
    b.add_node("wm_stator_core", parent_idx=stator, primitives=[(merge_meshes(core_parts), m_silicon_steel)])

    hall_mesh = merge_meshes([
        make_beveled_box(0.034, 0.022, 0.014, 0.002, cx=0.075, cy=0.06, cz=-0.200),
        make_box(0.016, 0.012, 0.012, cx=0.092, cy=0.06, cz=-0.194),
    ])
    b.add_node("wm_hall_sensor", parent_idx=stator, primitives=[(hall_mesh, m_pcb)])

    # 3C. BEARINGS -> 12-Ball Cartridge Bearing
    bearings = b.add_node("wm_motor_bearings", parent_idx=motor_assembly)

    outer_race = make_tube(0.044, 0.035, 0.024, segments=32, axis='z', cx=0.0, cy=-0.02, cz=-0.175)
    b.add_node("wm_bearing_outer_race", parent_idx=bearings, primitives=[(outer_race, m_bearing_steel)])

    balls = []
    for k in range(12):
        ang = k * (2.0 * math.pi / 12.0)
        bx = 0.030 * math.cos(ang)
        by = -0.02 + 0.030 * math.sin(ang)
        balls.append(make_sphere(0.0058, rings=10, sectors=16, cx=bx, cy=by, cz=-0.175))
    b.add_node("wm_bearing_balls", parent_idx=bearings, primitives=[(merge_meshes(balls), m_chrome)])

    inner_race = make_tube(0.025, 0.017, 0.024, segments=32, axis='z', cx=0.0, cy=-0.02, cz=-0.175)
    b.add_node("wm_bearing_inner_race", parent_idx=bearings, primitives=[(inner_race, m_bearing_steel)])

    # 4. WATER PUMP ASSEMBLY
    water_pump = b.add_node("wm_water_pump", parent_idx=root)

    volute_mesh = merge_meshes([
        make_cylinder(0.048, 0.095, segments=28, axis='z', cx=0.19, cy=-0.34, cz=0.17),
        make_torus(0.048, 0.006, major_seg=24, minor_seg=10, axis='z', cx=0.19, cy=-0.34, cz=0.215),
        make_cylinder(0.018, 0.075, segments=18, axis='y', cx=0.225, cy=-0.29, cz=0.15),
    ])
    sump_hose = make_tube_along_path([
        (0.0, -0.265, 0.02),
        (0.04, -0.32, 0.06),
        (0.10, -0.34, 0.12),
        (0.15, -0.34, 0.16),
    ], radius=0.020, segs=14, corrugated=True)
    b.add_node("wm_pump_volute", parent_idx=water_pump, primitives=[
        (volute_mesh, m_pump_poly),
        (sump_hose, m_rubber),
    ])

    impeller_parts = [make_cylinder(0.013, 0.028, segments=20, axis='z', cx=0.0, cy=0.0, cz=0.0)]
    for k in range(6):
        ang = k * (math.pi / 3.0)
        vane = make_beveled_box(0.042, 0.007, 0.022, 0.002, cx=0.0, cy=0.0, cz=0.0)
        impeller_parts.append(rotate_z_mesh(vane, ang))
    b.add_node("wm_pump_impeller", parent_idx=water_pump, primitives=[
        (translate_mesh(merge_meshes(impeller_parts), 0.19, -0.34, 0.145), m_cabinet)
    ])

    pump_motor_mesh = merge_meshes([
        make_beveled_box(0.070, 0.070, 0.056, 0.004, cx=0.19, cy=-0.34, cz=0.095),
        make_cylinder(0.024, 0.046, segments=24, axis='z', cx=0.19, cy=-0.34, cz=0.10),
    ])
    b.add_node("wm_pump_motor", parent_idx=water_pump, primitives=[(pump_motor_mesh, m_copper)])

    # 5. CONTROL BOARD ASSEMBLY
    control_board = b.add_node("wm_control_board", parent_idx=root)

    pcb_mesh = merge_meshes([
        make_beveled_box(0.22, 0.016, 0.13, 0.003, cx=0.14, cy=0.305, cz=0.12),
        make_beveled_box(0.042, 0.014, 0.042, 0.002, cx=0.11, cy=0.320, cz=0.14),
        make_beveled_box(0.028, 0.018, 0.022, 0.002, cx=0.05, cy=0.322, cz=0.15),
    ])
    harness_red = make_tube_along_path([
        (0.18, 0.29, 0.07),
        (0.23, 0.14, -0.05),
        (0.22, -0.02, -0.15),
        (0.09, 0.04, -0.19),
    ], radius=0.0055, segs=10)
    harness_blue = make_tube_along_path([
        (0.19, 0.29, 0.08),
        (0.24, 0.10, 0.08),
        (0.24, -0.18, 0.10),
        (0.20, -0.32, 0.10),
    ], radius=0.0050, segs=10)
    b.add_node("wm_main_pcb", parent_idx=control_board, primitives=[
        (pcb_mesh, m_pcb),
        (harness_red, m_wire_red),
        (harness_blue, m_wire_blue),
    ])

    heatsink_parts = [make_beveled_box(0.078, 0.012, 0.068, 0.002, cx=0.19, cy=0.322, cz=0.09)]
    for k in range(7):
        heatsink_parts.append(make_beveled_box(0.004, 0.026, 0.064, 0.001, cx=0.158 + k * 0.0105, cy=0.340, cz=0.09))
    b.add_node("wm_inverter_heatsink", parent_idx=control_board, primitives=[(merge_meshes(heatsink_parts), m_aluminum)])

    caps_mesh = merge_meshes([
        make_cylinder(0.015, 0.044, segments=20, axis='y', cx=0.075, cy=0.336, cz=0.095),
        make_cylinder(0.015, 0.044, segments=20, axis='y', cx=0.112, cy=0.336, cz=0.095),
    ])
    b.add_node("wm_filter_capacitors", parent_idx=control_board, primitives=[(caps_mesh, m_cap_blue)])

    ui_body = make_beveled_box(0.24, 0.088, 0.022, 0.005, cx=0.12, cy=0.315, cz=0.295)
    dial_knob = make_cylinder(0.025, 0.024, segments=32, axis='z', cx=0.01, cy=0.315, cz=0.310)
    dial_ring = make_tube(0.029, 0.025, 0.016, segments=32, axis='z', cx=0.01, cy=0.315, cz=0.306)
    display_screen = make_beveled_box(0.092, 0.038, 0.010, 0.002, cx=0.17, cy=0.318, cz=0.305)
    b.add_node("wm_ui_display_module", parent_idx=control_board, primitives=[
        (ui_body, m_fascia),
        (dial_knob, m_dark_trim),
        (dial_ring, m_chrome),
        (display_screen, m_led),
    ])

    for path in output_paths:
        size = b.write_glb(path)
        print(f"Generated high-detail {path} ({size:,} bytes, {len(b.nodes)} glTF nodes)")


if __name__ == "__main__":
    root_dir = Path(__file__).resolve().parent.parent
    targets = [
        root_dir / "frontend" / "public" / "models" / "washing_machine_edu_v1.glb",
        root_dir / "assets-storage" / "washing_machine_edu_v1.glb",
    ]
    build_washing_machine_glb(targets)
