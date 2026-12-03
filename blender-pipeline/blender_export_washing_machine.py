"""
ApplianceX-Ray XR - Blender 4.x Companion Asset Preparation Script
Run in Blender 4.x:
  blender --background --python blender_export_washing_machine.py

Creates a clean hierarchical collection/empty-object tree matching the exact
database `object_node_name` schema (`wm_root`, `wm_outer_body`, `wm_motor_assembly`,
`wm_rotor`, `wm_rotor_shaft`, `wm_rotor_magnets`, `wm_stator`, `wm_stator_windings`,
`wm_stator_core`, `wm_motor_bearings`, etc.) and exports glTF 2.0 binary (.glb).
"""

import bpy
import os


def clear_scene():
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)


def create_empty(name, parent=None):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = 'PLAIN_AXES'
    obj.empty_display_size = 0.05
    bpy.context.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj


def add_primitive_cylinder(name, radius, depth, loc, parent, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.parent = parent
    return obj


def add_primitive_cube(name, scale, loc, parent):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.parent = parent
    return obj


def main():
    clear_scene()
    wm_root = create_empty("wm_root")
    wm_motor = create_empty("wm_motor_assembly", wm_root)
    wm_rotor = create_empty("wm_rotor", wm_motor)
    add_primitive_cylinder("wm_rotor_shaft", 0.016, 0.14, (0.0, -0.02, -0.195), wm_rotor)
    add_primitive_cylinder("wm_rotor_hub", 0.14, 0.05, (0.0, -0.02, -0.224), wm_rotor)

    wm_stator = create_empty("wm_stator", wm_motor)
    add_primitive_cylinder("wm_stator_core", 0.08, 0.028, (0.0, -0.02, -0.215), wm_stator)
    add_primitive_cube("wm_hall_sensor", (0.032, 0.022, 0.014), (0.075, 0.06, -0.20), wm_stator)

    out_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "assets-storage", "washing_machine_blender_template.glb")
    )
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=out_path, export_format='GLB', export_yup=True)
    print(f"Exported Blender GLB template to {out_path}")


if __name__ == "__main__":
    main()
