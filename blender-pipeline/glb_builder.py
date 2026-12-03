"""
ApplianceX-Ray XR - High-Detail glTF 2.0 (.glb) Hierarchical Mesh Builder
Includes beveled boxes, smooth lathed profiles, curved arc segments, and
UV coordinates for procedural PBR surface textures (brushed metal, PCB, copper coils, perforations).
"""

import json
import math
import struct
from pathlib import Path


def _vec_norm(v):
    length = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2])
    if length < 1e-9:
        return (0.0, 1.0, 0.0)
    return (v[0] / length, v[1] / length, v[2] / length)


def make_box(sx, sy, sz, cx=0.0, cy=0.0, cz=0.0):
    """Create a box with planar UVs."""
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    faces = [
        ((0, 0, 1), [(-hx, -hy, hz), (hx, -hy, hz), (hx, hy, hz), (-hx, hy, hz)], (sx, sy)),
        ((0, 0, -1), [(hx, -hy, -hz), (-hx, -hy, -hz), (-hx, hy, -hz), (hx, hy, -hz)], (sx, sy)),
        ((1, 0, 0), [(hx, -hy, hz), (hx, -hy, -hz), (hx, hy, -hz), (hx, hy, hz)], (sz, sy)),
        ((-1, 0, 0), [(-hx, -hy, -hz), (-hx, -hy, hz), (-hx, hy, hz), (-hx, hy, -hz)], (sz, sy)),
        ((0, 1, 0), [(-hx, hy, hz), (hx, hy, hz), (hx, hy, -hz), (-hx, hy, -hz)], (sx, sz)),
        ((0, -1, 0), [(-hx, -hy, -hz), (hx, -hy, -hz), (hx, -hy, hz), (-hx, -hy, hz)], (sx, sz)),
    ]
    positions, normals, uvs, indices = [], [], [], []
    for n, quad, (uw, uh) in faces:
        base = len(positions)
        face_uvs = [(0.0, 0.0), (uw * 2.0, 0.0), (uw * 2.0, uh * 2.0), (0.0, uh * 2.0)]
        for idx, (vx, vy, vz) in enumerate(quad):
            positions.append((vx + cx, vy + cy, vz + cz))
            normals.append(n)
            uvs.append(face_uvs[idx])
        indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])
    return positions, normals, uvs, indices


def make_beveled_box(sx, sy, sz, bevel=0.008, cx=0.0, cy=0.0, cz=0.0):
    """Create a chamfered/beveled industrial enclosure block (catches specular highlights on edges)."""
    b = min(bevel, sx * 0.2, sy * 0.2, sz * 0.2)
    hx, hy, hz = sx * 0.5, sy * 0.5, sz * 0.5
    ix, iy, iz = hx - b, hy - b, hz - b

    # Build via 8 corner-inset octants or 3 overlapping boxes + 12 edge chamfers?
    # Cleanest watertight chamfered box: 6 main faces + 12 edge bevel quads + 8 corner triangles
    # Using exact vertex positions for each face with flat/angled normals:
    positions, normals, uvs, indices = [], [], [], []

    def add_quad(p0, p1, p2, p3, u_scale=1.0, v_scale=1.0):
        e1 = (p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])
        e2 = (p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2])
        n = _vec_norm((
            e1[1] * e2[2] - e1[2] * e2[1],
            e1[2] * e2[0] - e1[0] * e2[2],
            e1[0] * e2[1] - e1[1] * e2[0],
        ))
        base = len(positions)
        for p, uv in zip([p0, p1, p2, p3], [(0, 0), (u_scale, 0), (u_scale, v_scale), (0, v_scale)]):
            positions.append((p[0] + cx, p[1] + cy, p[2] + cz))
            normals.append(n)
            uvs.append(uv)
        indices.extend([base, base + 1, base + 2, base, base + 2, base + 3])

    def add_tri(p0, p1, p2):
        e1 = (p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2])
        e2 = (p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2])
        n = _vec_norm((
            e1[1] * e2[2] - e1[2] * e2[1],
            e1[2] * e2[0] - e1[0] * e2[2],
            e1[0] * e2[1] - e1[1] * e2[0],
        ))
        base = len(positions)
        for p in (p0, p1, p2):
            positions.append((p[0] + cx, p[1] + cy, p[2] + cz))
            normals.append(n)
            uvs.append((0.0, 0.0))
        indices.extend([base, base + 1, base + 2])

    # 6 primary faces
    add_quad((-ix, -iy, hz), (ix, -iy, hz), (ix, iy, hz), (-ix, iy, hz), sx * 2, sy * 2)      # +Z
    add_quad((ix, -iy, -hz), (-ix, -iy, -hz), (-ix, iy, -hz), (ix, iy, -hz), sx * 2, sy * 2)  # -Z
    add_quad((hx, -iy, iz), (hx, -iy, -iz), (hx, iy, -iz), (hx, iy, iz), sz * 2, sy * 2)      # +X
    add_quad((-hx, -iy, -iz), (-hx, -iy, iz), (-hx, iy, iz), (-hx, iy, -iz), sz * 2, sy * 2)  # -X
    add_quad((-ix, hy, iz), (ix, hy, iz), (ix, hy, -iz), (-ix, hy, -iz), sx * 2, sz * 2)      # +Y
    add_quad((-ix, -hy, -iz), (ix, -hy, -iz), (ix, -hy, iz), (-ix, -hy, iz), sx * 2, sz * 2)  # -Y

    # 12 edge chamfers
    add_quad((-ix, iy, hz), (ix, iy, hz), (ix, hy, iz), (-ix, hy, iz))       # +Z/+Y
    add_quad((-ix, -hy, iz), (ix, -hy, iz), (ix, -iy, hz), (-ix, -iy, hz))   # +Z/-Y
    add_quad((ix, -iy, hz), (hx, -iy, iz), (hx, iy, iz), (ix, iy, hz))       # +Z/+X
    add_quad((-hx, -iy, iz), (-ix, -iy, hz), (-ix, iy, hz), (-hx, iy, iz))   # +Z/-X

    add_quad((ix, iy, -hz), (-ix, iy, -hz), (-ix, hy, -iz), (ix, hy, -iz))   # -Z/+Y
    add_quad((ix, -hy, -iz), (-ix, -hy, -iz), (-ix, -iy, -hz), (ix, -iy, -hz))  # -Z/-Y
    add_quad((hx, -iy, -iz), (ix, -iy, -hz), (ix, iy, -hz), (hx, iy, -iz))   # -Z/+X
    add_quad((-ix, -iy, -hz), (-hx, -iy, -iz), (-hx, iy, -iz), (-ix, iy, -hz))  # -Z/-X

    add_quad((hx, iy, iz), (hx, iy, -iz), (ix, hy, -iz), (ix, hy, iz))       # +X/+Y
    add_quad((ix, -hy, iz), (ix, -hy, -iz), (hx, -iy, -iz), (hx, -iy, iz))   # +X/-Y
    add_quad((-hx, iy, -iz), (-hx, iy, iz), (-ix, hy, iz), (-ix, hy, -iz))   # -X/+Y
    add_quad((-hx, -iy, iz), (-hx, -iy, -iz), (-ix, -hy, -iz), (-ix, -hy, iz))  # -X/-Y

    # 8 corner triangles
    add_tri((ix, iy, hz), (hx, iy, iz), (ix, hy, iz))
    add_tri((-hx, iy, iz), (-ix, iy, hz), (-ix, hy, iz))
    add_tri((hx, -iy, iz), (ix, -iy, hz), (ix, -hy, iz))
    add_tri((-ix, -iy, hz), (-hx, -iy, iz), (-ix, -hy, iz))
    add_tri((hx, iy, -iz), (ix, iy, -hz), (ix, hy, -iz))
    add_tri((-ix, iy, -hz), (-hx, iy, -iz), (-ix, hy, -iz))
    add_tri((ix, -iy, -hz), (hx, -iy, -iz), (ix, -hy, -iz))
    add_tri((-hx, -iy, -iz), (-ix, -iy, -hz), (-ix, -hy, -iz))

    return positions, normals, uvs, indices


def make_hollow_box(sx, sy, sz, wall=0.03, cx=0.0, cy=0.0, cz=0.0, open_front=True, open_back=False):
    """Create a beveled hollow cabinet shell."""
    parts = [
        make_beveled_box(wall, sy, sz, 0.005, cx - sx * 0.5 + wall * 0.5, cy, cz),
        make_beveled_box(wall, sy, sz, 0.005, cx + sx * 0.5 - wall * 0.5, cy, cz),
        make_beveled_box(sx - 2 * wall, wall, sz, 0.005, cx, cy - sy * 0.5 + wall * 0.5, cz),
        make_beveled_box(sx - 2 * wall, wall, sz, 0.005, cx, cy + sy * 0.5 - wall * 0.5, cz),
    ]
    if not open_back:
        parts.append(make_beveled_box(sx - 2 * wall, sy - 2 * wall, wall, 0.004, cx, cy, cz - sz * 0.5 + wall * 0.5))
    if not open_front:
        parts.append(make_beveled_box(sx - 2 * wall, sy - 2 * wall, wall, 0.004, cx, cy, cz + sz * 0.5 - wall * 0.5))
    return merge_meshes(parts)


def make_cylinder(radius, length, segments=36, axis='z', cx=0.0, cy=0.0, cz=0.0, cap_ends=True):
    """Create a smooth cylinder with cylindrical UVs."""
    positions, normals, uvs, indices = [], [], [], []
    half = length * 0.5

    def orient(px, py, pz):
        if axis == 'z':
            return (px + cx, py + cy, pz + cz)
        if axis == 'x':
            return (pz + cx, py + cy, px + cz)
        return (px + cx, pz + cy, py + cz)

    def orient_n(nx, ny, nz):
        if axis == 'z':
            return (nx, ny, nz)
        if axis == 'x':
            return (nz, ny, nx)
        return (nx, nz, ny)

    for i in range(segments + 1):
        u = i / segments
        theta = 2.0 * math.pi * u
        ct, st = math.cos(theta), math.sin(theta)
        n = orient_n(ct, st, 0.0)
        positions.append(orient(radius * ct, radius * st, -half))
        normals.append(n)
        uvs.append((u * 2.0, 0.0))
        positions.append(orient(radius * ct, radius * st, half))
        normals.append(n)
        uvs.append((u * 2.0, length * 4.0))

    for i in range(segments):
        b = i * 2
        indices.extend([b, b + 2, b + 3, b, b + 3, b + 1])

    if cap_ends:
        for half_val, nz in [(half, 1.0), (-half, -1.0)]:
            c_idx = len(positions)
            positions.append(orient(0.0, 0.0, half_val))
            normals.append(orient_n(0.0, 0.0, nz))
            uvs.append((0.5, 0.5))
            ring_start = len(positions)
            for i in range(segments + 1):
                theta = 2.0 * math.pi * i / segments
                ct, st = math.cos(theta), math.sin(theta)
                positions.append(orient(radius * ct, radius * st, half_val))
                normals.append(orient_n(0.0, 0.0, nz))
                uvs.append((0.5 + 0.5 * ct, 0.5 + 0.5 * st))
            for i in range(segments):
                if nz > 0:
                    indices.extend([c_idx, ring_start + i, ring_start + i + 1])
                else:
                    indices.extend([c_idx, ring_start + i + 1, ring_start + i])

    return positions, normals, uvs, indices


def make_tube(outer_r, inner_r, length, segments=40, axis='z', cx=0.0, cy=0.0, cz=0.0):
    """Create a smooth hollow tube/sleeve with cylindrical UVs."""
    positions, normals, uvs, indices = [], [], [], []
    half = length * 0.5

    def orient(px, py, pz):
        if axis == 'z':
            return (px + cx, py + cy, pz + cz)
        if axis == 'x':
            return (pz + cx, py + cy, px + cz)
        return (px + cx, pz + cy, py + cz)

    def orient_n(nx, ny, nz):
        if axis == 'z':
            return (nx, ny, nz)
        if axis == 'x':
            return (nz, ny, nx)
        return (nx, nz, ny)

    # Outer wall
    base_out = len(positions)
    for i in range(segments + 1):
        u = i / segments
        t = 2.0 * math.pi * u
        ct, st = math.cos(t), math.sin(t)
        n = orient_n(ct, st, 0.0)
        positions.append(orient(outer_r * ct, outer_r * st, -half))
        normals.append(n)
        uvs.append((u * 3.0, 0.0))
        positions.append(orient(outer_r * ct, outer_r * st, half))
        normals.append(n)
        uvs.append((u * 3.0, length * 4.0))
    for i in range(segments):
        b = base_out + i * 2
        indices.extend([b, b + 2, b + 3, b, b + 3, b + 1])

    # Inner wall
    base_in = len(positions)
    for i in range(segments + 1):
        u = i / segments
        t = 2.0 * math.pi * u
        ct, st = math.cos(t), math.sin(t)
        n = orient_n(-ct, -st, 0.0)
        positions.append(orient(inner_r * ct, inner_r * st, -half))
        normals.append(n)
        uvs.append((u * 3.0, 0.0))
        positions.append(orient(inner_r * ct, inner_r * st, half))
        normals.append(n)
        uvs.append((u * 3.0, length * 4.0))
    for i in range(segments):
        b = base_in + i * 2
        indices.extend([b, b + 3, b + 2, b, b + 1, b + 3])

    # End annuli
    for z_val, nz in [(half, 1.0), (-half, -1.0)]:
        base_cap = len(positions)
        n = orient_n(0.0, 0.0, nz)
        for i in range(segments + 1):
            t = 2.0 * math.pi * i / segments
            ct, st = math.cos(t), math.sin(t)
            positions.append(orient(inner_r * ct, inner_r * st, z_val))
            normals.append(n)
            uvs.append((0.5 + 0.35 * ct, 0.5 + 0.35 * st))
            positions.append(orient(outer_r * ct, outer_r * st, z_val))
            normals.append(n)
            uvs.append((0.5 + 0.5 * ct, 0.5 + 0.5 * st))
        for i in range(segments):
            b = base_cap + i * 2
            if nz > 0:
                indices.extend([b, b + 1, b + 3, b, b + 3, b + 2])
            else:
                indices.extend([b, b + 3, b + 1, b, b + 2, b + 3])

    return positions, normals, uvs, indices


def make_arc_segment(outer_r, inner_r, length, start_ang, end_ang, segs=6, cx=0.0, cy=0.0, cz=0.0):
    """Create a curved cylindrical arc segment (e.g. curved rotor magnets or stator pole shoes)."""
    positions, normals, uvs, indices = [], [], [], []
    half = length * 0.5

    # Outer arc
    b_out = len(positions)
    for i in range(segs + 1):
        t = start_ang + (end_ang - start_ang) * (i / segs)
        ct, st = math.cos(t), math.sin(t)
        positions.append((cx + outer_r * ct, cy + outer_r * st, cz - half))
        normals.append((ct, st, 0.0))
        uvs.append((i / segs, 0.0))
        positions.append((cx + outer_r * ct, cy + outer_r * st, cz + half))
        normals.append((ct, st, 0.0))
        uvs.append((i / segs, 1.0))
    for i in range(segs):
        b = b_out + i * 2
        indices.extend([b, b + 2, b + 3, b, b + 3, b + 1])

    # Inner arc
    b_in = len(positions)
    for i in range(segs + 1):
        t = start_ang + (end_ang - start_ang) * (i / segs)
        ct, st = math.cos(t), math.sin(t)
        positions.append((cx + inner_r * ct, cy + inner_r * st, cz - half))
        normals.append((-ct, -st, 0.0))
        uvs.append((i / segs, 0.0))
        positions.append((cx + inner_r * ct, cy + inner_r * st, cz + half))
        normals.append((-ct, -st, 0.0))
        uvs.append((i / segs, 1.0))
    for i in range(segs):
        b = b_in + i * 2
        indices.extend([b, b + 3, b + 2, b, b + 1, b + 3])

    # Front/back caps
    for z_val, nz in [(cz + half, 1.0), (cz - half, -1.0)]:
        b_cap = len(positions)
        for i in range(segs + 1):
            t = start_ang + (end_ang - start_ang) * (i / segs)
            ct, st = math.cos(t), math.sin(t)
            positions.append((cx + inner_r * ct, cy + inner_r * st, z_val))
            normals.append((0.0, 0.0, nz))
            uvs.append((i / segs, 0.0))
            positions.append((cx + outer_r * ct, cy + outer_r * st, z_val))
            normals.append((0.0, 0.0, nz))
            uvs.append((i / segs, 1.0))
        for i in range(segs):
            b = b_cap + i * 2
            if nz > 0:
                indices.extend([b, b + 1, b + 3, b, b + 3, b + 2])
            else:
                indices.extend([b, b + 3, b + 1, b, b + 2, b + 3])

    # Side end-caps
    for ang, sign in [(start_ang, -1.0), (end_ang, 1.0)]:
        ct, st = math.cos(ang), math.sin(ang)
        n = (-st * sign, ct * sign, 0.0)
        b = len(positions)
        pts = [
            (cx + inner_r * ct, cy + inner_r * st, cz - half),
            (cx + outer_r * ct, cy + outer_r * st, cz - half),
            (cx + outer_r * ct, cy + outer_r * st, cz + half),
            (cx + inner_r * ct, cy + inner_r * st, cz + half),
        ]
        for p in pts:
            positions.append(p)
            normals.append(n)
            uvs.append((0.0, 0.0))
        if sign > 0:
            indices.extend([b, b + 1, b + 2, b, b + 2, b + 3])
        else:
            indices.extend([b, b + 2, b + 1, b, b + 3, b + 2])

    return positions, normals, uvs, indices


def make_sphere(radius, rings=14, sectors=22, cx=0.0, cy=0.0, cz=0.0):
    positions, normals, uvs, indices = [], [], [], []
    for r in range(rings + 1):
        phi = math.pi * r / rings
        sp, cp = math.sin(phi), math.cos(phi)
        for s in range(sectors + 1):
            theta = 2.0 * math.pi * s / sectors
            x, y, z = math.cos(theta) * sp, cp, math.sin(theta) * sp
            positions.append((radius * x + cx, radius * y + cy, radius * z + cz))
            normals.append((x, y, z))
            uvs.append((s / sectors, r / rings))
    for r in range(rings):
        for s in range(sectors):
            a = r * (sectors + 1) + s
            b = a + sectors + 1
            indices.extend([a, b, a + 1, b, b + 1, a + 1])
    return positions, normals, uvs, indices


def make_torus(major_r, minor_r, major_seg=36, minor_seg=16, axis='z', cx=0.0, cy=0.0, cz=0.0):
    positions, normals, uvs, indices = [], [], [], []

    def orient(px, py, pz):
        if axis == 'z':
            return (px + cx, py + cy, pz + cz)
        if axis == 'x':
            return (pz + cx, py + cy, px + cz)
        return (px + cx, pz + cy, py + cz)

    def orient_n(nx, ny, nz):
        if axis == 'z':
            return (nx, ny, nz)
        if axis == 'x':
            return (nz, ny, nx)
        return (nx, nz, ny)

    for i in range(major_seg + 1):
        u = 2.0 * math.pi * i / major_seg
        cu, su = math.cos(u), math.sin(u)
        for j in range(minor_seg + 1):
            v = 2.0 * math.pi * j / minor_seg
            cv, sv = math.cos(v), math.sin(v)
            r = major_r + minor_r * cv
            positions.append(orient(r * cu, r * su, minor_r * sv))
            normals.append(orient_n(cv * cu, cv * su, sv))
            uvs.append((i / major_seg * 4.0, j / minor_seg))

    for i in range(major_seg):
        for j in range(minor_seg):
            a = i * (minor_seg + 1) + j
            b = (i + 1) * (minor_seg + 1) + j
            indices.extend([a, b, a + 1, b, b + 1, a + 1])

    return positions, normals, uvs, indices


def make_helix_spring(coil_r, wire_r, length, turns=7, steps_per_turn=14, wire_segs=8, cx=0.0, cy=0.0, cz=0.0):
    """Create a 3D helical suspension coil spring oriented along Y."""
    positions, normals, uvs, indices = [], [], [], []
    total_steps = turns * steps_per_turn
    ring_verts = wire_segs + 1

    for i in range(total_steps + 1):
        t = i / total_steps
        theta = 2.0 * math.pi * turns * t
        ct, st = math.cos(theta), math.sin(theta)
        px = cx + coil_r * ct
        py = cy - length * 0.5 + length * t
        pz = cz + coil_r * st

        # Tangent approx & normal/binormal frame
        nx, ny, nz = ct, 0.0, st
        bx, by, bz = -st * 0.2, 0.98, ct * 0.2
        blen = math.sqrt(bx * bx + by * by + bz * bz)
        bx, by, bz = bx / blen, by / blen, bz / blen

        for j in range(ring_verts):
            phi = 2.0 * math.pi * j / wire_segs
            cp, sp = math.cos(phi), math.sin(phi)
            vx = px + wire_r * (cp * nx + sp * bx)
            vy = py + wire_r * (cp * ny + sp * by)
            vz = pz + wire_r * (cp * nz + sp * bz)
            positions.append((vx, vy, vz))
            normals.append(_vec_norm((cp * nx + sp * bx, cp * ny + sp * by, cp * nz + sp * bz)))
            uvs.append((t * turns, j / wire_segs))

    for i in range(total_steps):
        for j in range(wire_segs):
            a = i * ring_verts + j
            b = (i + 1) * ring_verts + j
            indices.extend([a, b, a + 1, b, b + 1, a + 1])

    return positions, normals, uvs, indices


def make_hex_bolt(radius=0.008, head_h=0.006, axis='z', cx=0.0, cy=0.0, cz=0.0):
    """Create a 6-sided machined hex flange bolt."""
    return merge_meshes([
        make_cylinder(radius * 1.35, head_h * 0.35, segments=16, axis=axis, cx=cx, cy=cy, cz=cz),
        make_cylinder(radius, head_h, segments=6, axis=axis, cx=cx, cy=cy, cz=cz),
    ])


def make_circular_cutout_panel(width, height, depth, hole_r, hole_cx=0.0, hole_cy=0.0, cz=0.0, segs=48):
    """
    Create a seamless flat front bulkhead panel with a true circular cutout
    (no boxy seams around the washing machine porthole!).
    """
    hx, hy, hz = width * 0.5, height * 0.5, depth * 0.5
    positions, normals, uvs, indices = [], [], [], []

    def rect_ray_hit(cos_a, sin_a):
        tx = (hx - hole_cx) / cos_a if cos_a > 1e-6 else ((-hx - hole_cx) / cos_a if cos_a < -1e-6 else 1e9)
        ty = (hy - hole_cy) / sin_a if sin_a > 1e-6 else ((-hy - hole_cy) / sin_a if sin_a < -1e-6 else 1e9)
        t = min(tx, ty)
        return hole_cx + t * cos_a, hole_cy + t * sin_a

    # Front (+Z) & Back (-Z) faces
    for z_val, nz in [(cz + hz, 1.0), (cz - hz, -1.0)]:
        base = len(positions)
        for i in range(segs + 1):
            ang = 2.0 * math.pi * i / segs
            ca, sa = math.cos(ang), math.sin(ang)
            ix, iy = hole_cx + hole_r * ca, hole_cy + hole_r * sa
            ox, oy = rect_ray_hit(ca, sa)
            positions.append((ix, iy, z_val))
            normals.append((0.0, 0.0, nz))
            uvs.append(((ix + hx) / width, (iy + hy) / height))
            positions.append((ox, oy, z_val))
            normals.append((0.0, 0.0, nz))
            uvs.append(((ox + hx) / width, (oy + hy) / height))
        for i in range(segs):
            b = base + i * 2
            if nz > 0:
                indices.extend([b, b + 1, b + 3, b, b + 3, b + 2])
            else:
                indices.extend([b, b + 3, b + 1, b, b + 2, b + 3])

    # Inner circular bore wall
    b_in = len(positions)
    for i in range(segs + 1):
        ang = 2.0 * math.pi * i / segs
        ca, sa = math.cos(ang), math.sin(ang)
        ix, iy = hole_cx + hole_r * ca, hole_cy + hole_r * sa
        positions.append((ix, iy, cz - hz))
        normals.append((-ca, -sa, 0.0))
        uvs.append((i / segs, 0.0))
        positions.append((ix, iy, cz + hz))
        normals.append((-ca, -sa, 0.0))
        uvs.append((i / segs, 1.0))
    for i in range(segs):
        b = b_in + i * 2
        indices.extend([b, b + 3, b + 2, b, b + 1, b + 3])

    # Outer 4 perimeter edges
    outer_faces = [
        ((0, 1, 0), [(-hx, hy, cz + hz), (hx, hy, cz + hz), (hx, hy, cz - hz), (-hx, hy, cz - hz)]),
        ((0, -1, 0), [(-hx, -hy, cz - hz), (hx, -hy, cz - hz), (hx, -hy, cz + hz), (-hx, -hy, cz + hz)]),
        ((1, 0, 0), [(hx, -hy, cz + hz), (hx, -hy, cz - hz), (hx, hy, cz - hz), (hx, hy, cz + hz)]),
        ((-1, 0, 0), [(-hx, -hy, cz - hz), (-hx, -hy, cz + hz), (-hx, hy, cz + hz), (-hx, hy, cz - hz)]),
    ]
    for n, quad in outer_faces:
        b = len(positions)
        for idx, p in enumerate(quad):
            positions.append(p)
            normals.append(n)
            uvs.append((idx % 2, idx // 2))
        indices.extend([b, b + 1, b + 2, b, b + 2, b + 3])

    return positions, normals, uvs, indices


def make_tube_along_path(points, radius, segs=12, corrugated=False):
    """Create a smooth curved pipe, hose, or wiring harness along 3D waypoints."""
    if len(points) < 2:
        return [], [], [], []
    positions, normals, uvs, indices = [], [], [], []
    ring_verts = segs + 1

    for i, p in enumerate(points):
        if i == 0:
            tangent = _vec_norm((points[1][0] - p[0], points[1][1] - p[1], points[1][2] - p[2]))
        elif i == len(points) - 1:
            tangent = _vec_norm((p[0] - points[-2][0], p[1] - points[-2][1], p[2] - points[-2][2]))
        else:
            tangent = _vec_norm((points[i + 1][0] - points[i - 1][0], points[i + 1][1] - points[i - 1][1], points[i + 1][2] - points[i - 1][2]))

        up = (0.0, 1.0, 0.0) if abs(tangent[1]) < 0.9 else (1.0, 0.0, 0.0)
        n1 = _vec_norm((
            tangent[1] * up[2] - tangent[2] * up[1],
            tangent[2] * up[0] - tangent[0] * up[2],
            tangent[0] * up[1] - tangent[1] * up[0],
        ))
        n2 = _vec_norm((
            tangent[1] * n1[2] - tangent[2] * n1[1],
            tangent[2] * n1[0] - tangent[0] * n1[2],
            tangent[0] * n1[1] - tangent[1] * n1[0],
        ))
        r_eff = radius * (1.16 if (corrugated and i % 2 == 1) else 1.0)
        for j in range(ring_verts):
            ang = 2.0 * math.pi * j / segs
            ca, sa = math.cos(ang), math.sin(ang)
            nx = ca * n1[0] + sa * n2[0]
            ny = ca * n1[1] + sa * n2[1]
            nz = ca * n1[2] + sa * n2[2]
            positions.append((p[0] + r_eff * nx, p[1] + r_eff * ny, p[2] + r_eff * nz))
            normals.append((nx, ny, nz))
            uvs.append((i / (len(points) - 1) * 4.0, j / segs))

    for i in range(len(points) - 1):
        for j in range(segs):
            a = i * ring_verts + j
            b = (i + 1) * ring_verts + j
            indices.extend([a, b, a + 1, b, b + 1, a + 1])

    return positions, normals, uvs, indices


def merge_meshes(mesh_list):
    all_pos, all_norm, all_uv, all_idx = [], [], [], []
    for pos, norm, uv, idx in mesh_list:
        offset = len(all_pos)
        all_pos.extend(pos)
        all_norm.extend(norm)
        all_uv.extend(uv)
        all_idx.extend([i + offset for i in idx])
    return all_pos, all_norm, all_uv, all_idx


def translate_mesh(mesh, dx, dy, dz):
    pos, norm, uv, idx = mesh
    return ([(p[0] + dx, p[1] + dy, p[2] + dz) for p in pos], norm, uv, idx)


def rotate_z_mesh(mesh, angle_rad):
    pos, norm, uv, idx = mesh
    c, s = math.cos(angle_rad), math.sin(angle_rad)
    new_pos = [(x * c - y * s, x * s + y * c, z) for (x, y, z) in pos]
    new_norm = [(nx * c - ny * s, nx * s + ny * c, nz) for (nx, ny, nz) in norm]
    return new_pos, new_norm, uv, idx


class GlbSceneBuilder:
    """Builds a hierarchical glTF 2.0 binary (.glb) file with UVs & PBR materials."""

    def __init__(self):
        self.materials = []
        self.material_map = {}
        self.nodes = []
        self.meshes = []
        self.root_nodes = []
        self.bin_chunks = bytearray()
        self.buffer_views = []
        self.accessors = []

    def add_material(self, name, rgba, metallic=0.2, roughness=0.5, emissive=None):
        if name in self.material_map:
            return self.material_map[name]
        mat = {
            "name": name,
            "pbrMetallicRoughness": {
                "baseColorFactor": list(rgba),
                "metallicFactor": metallic,
                "roughnessFactor": roughness,
            },
        }
        if rgba[3] < 0.99:
            mat["alphaMode"] = "BLEND"
            mat["doubleSided"] = True
        if emissive:
            mat["emissiveFactor"] = list(emissive)
        idx = len(self.materials)
        self.materials.append(mat)
        self.material_map[name] = idx
        return idx

    def _append_buffer(self, raw_bytes, target):
        pad = (4 - (len(self.bin_chunks) % 4)) % 4
        if pad:
            self.bin_chunks.extend(b"\x00" * pad)
        offset = len(self.bin_chunks)
        self.bin_chunks.extend(raw_bytes)
        bv_idx = len(self.buffer_views)
        self.buffer_views.append({
            "buffer": 0,
            "byteOffset": offset,
            "byteLength": len(raw_bytes),
            "target": target,
        })
        return bv_idx

    def _add_mesh_primitives(self, primitives):
        gltf_prims = []
        for (positions, normals, uvs, indices), mat_idx in primitives:
            if not positions or not indices:
                continue

            min_v = [min(p[i] for p in positions) for i in range(3)]
            max_v = [max(p[i] for p in positions) for i in range(3)]

            pos_bytes = bytearray()
            for p in positions:
                pos_bytes.extend(struct.pack("<fff", float(p[0]), float(p[1]), float(p[2])))
            pos_bv = self._append_buffer(pos_bytes, 34962)
            pos_acc = len(self.accessors)
            self.accessors.append({
                "bufferView": pos_bv,
                "componentType": 5126,
                "count": len(positions),
                "type": "VEC3",
                "min": [float(x) for x in min_v],
                "max": [float(x) for x in max_v],
            })

            norm_bytes = bytearray()
            for n in normals:
                nn = _vec_norm(n)
                norm_bytes.extend(struct.pack("<fff", float(nn[0]), float(nn[1]), float(nn[2])))
            norm_bv = self._append_buffer(norm_bytes, 34962)
            norm_acc = len(self.accessors)
            self.accessors.append({
                "bufferView": norm_bv,
                "componentType": 5126,
                "count": len(normals),
                "type": "VEC3",
            })

            uv_bytes = bytearray()
            for u in uvs:
                uv_bytes.extend(struct.pack("<ff", float(u[0]), float(u[1])))
            uv_bv = self._append_buffer(uv_bytes, 34962)
            uv_acc = len(self.accessors)
            self.accessors.append({
                "bufferView": uv_bv,
                "componentType": 5126,
                "count": len(uvs),
                "type": "VEC2",
            })

            idx_bytes = bytearray()
            for idx in indices:
                idx_bytes.extend(struct.pack("<I", int(idx)))
            idx_bv = self._append_buffer(idx_bytes, 34963)
            idx_acc = len(self.accessors)
            self.accessors.append({
                "bufferView": idx_bv,
                "componentType": 5125,
                "count": len(indices),
                "type": "SCALAR",
            })

            gltf_prims.append({
                "attributes": {"POSITION": pos_acc, "NORMAL": norm_acc, "TEXCOORD_0": uv_acc},
                "indices": idx_acc,
                "material": mat_idx,
            })

        mesh_idx = len(self.meshes)
        self.meshes.append({"primitives": gltf_prims})
        return mesh_idx

    def add_node(self, name, parent_idx=None, primitives=None, translation=None):
        node = {"name": name}
        if translation:
            node["translation"] = [float(translation[0]), float(translation[1]), float(translation[2])]
        if primitives:
            node["mesh"] = self._add_mesh_primitives(primitives)

        node_idx = len(self.nodes)
        self.nodes.append(node)
        if parent_idx is None:
            self.root_nodes.append(node_idx)
        else:
            self.nodes[parent_idx].setdefault("children", []).append(node_idx)
        return node_idx

    def write_glb(self, out_path):
        pad = (4 - (len(self.bin_chunks) % 4)) % 4
        if pad:
            self.bin_chunks.extend(b"\x00" * pad)

        gltf = {
            "asset": {"version": "2.0", "generator": "ApplianceX-Ray XR High-Detail GLB Pipeline"},
            "scene": 0,
            "scenes": [{"nodes": self.root_nodes}],
            "nodes": self.nodes,
            "meshes": self.meshes,
            "materials": self.materials,
            "buffers": [{"byteLength": len(self.bin_chunks)}],
            "bufferViews": self.buffer_views,
            "accessors": self.accessors,
        }

        json_bytes = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
        json_pad = (4 - (len(json_bytes) % 4)) % 4
        if json_pad:
            json_bytes += b" " * json_pad

        total_length = 12 + 8 + len(json_bytes) + 8 + len(self.bin_chunks)
        header = struct.pack("<III", 0x46546C67, 2, total_length)
        json_chunk = struct.pack("<II", len(json_bytes), 0x4E4F534A) + json_bytes
        bin_chunk = struct.pack("<II", len(self.bin_chunks), 0x004E4942) + self.bin_chunks

        out_file = Path(out_path)
        out_file.parent.mkdir(parents=True, exist_ok=True)
        out_file.write_bytes(header + json_chunk + bin_chunk)
        return out_file.stat().st_size
