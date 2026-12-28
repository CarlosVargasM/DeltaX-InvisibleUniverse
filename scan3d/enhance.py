"""Optional Windows/Linux post-processing with Open3D (not required by browser).
Never overwrites the measured original. Mesh is an inferred surface, not measurement.
"""
import argparse
from pathlib import Path


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('source', type=Path, help='Original PLY exported by Scan3D')
    p.add_argument('output', type=Path, help='A new PLY filename')
    p.add_argument('--voxel', type=float, default=0, help='Optional voxel size in metres; 0 preserves density')
    p.add_argument('--neighbors', type=int, default=0, help='Optional statistical outlier filter; 0 disables')
    p.add_argument('--std-ratio', type=float, default=2.0)
    p.add_argument('--mesh', action='store_true', help='Generate estimated Poisson surface, may fill unmeasured holes')
    p.add_argument('--normal-radius', type=float, default=.12, help='Normal estimation radius (m)')
    p.add_argument('--view', action='store_true', help='Open interactive Open3D viewer')
    a = p.parse_args()
    if not a.source.is_file() or a.source.suffix.lower() != '.ply' or a.output.suffix.lower() != '.ply' or a.output.exists() or a.voxel < 0 or a.neighbors < 0 or a.std_ratio <= 0 or a.normal_radius <= 0:
        p.error('Require an existing PLY, a new output PLY, and valid nonnegative parameters')
    try:
        import open3d as o3d
    except ImportError:
        p.exit(2, 'Install Open3D in your Python environment: python -m pip install open3d\n')
    cloud = o3d.io.read_point_cloud(str(a.source), remove_nan_points=True, remove_infinite_points=True)
    before = len(cloud.points)
    if before == 0:
        p.error('The source has no valid points')
    if a.voxel:
        cloud = cloud.voxel_down_sample(a.voxel)
    if a.neighbors:
        if not 2 <= a.neighbors < len(cloud.points):
            p.error('Invalid neighbor count for this point cloud')
        cloud, _ = cloud.remove_statistical_outlier(a.neighbors, a.std_ratio)
    if len(cloud.points) == 0:
        p.error('No points remain; use less aggressive filtering')
    if a.mesh:
        if len(cloud.points) < 10:
            p.error('Not enough points for meshing')
        cloud.estimate_normals(o3d.geometry.KDTreeSearchParamHybrid(radius=a.normal_radius, max_nn=40))
        cloud.orient_normals_consistent_tangent_plane(min(30, len(cloud.points)-1))
        mesh, _ = o3d.geometry.TriangleMesh.create_from_point_cloud_poisson(cloud, depth=8)
        mesh = mesh.crop(cloud.get_axis_aligned_bounding_box())
        mesh.compute_vertex_normals()
        print('Estimated surface; inferred regions are not measured geometry.')
        obj, writer = mesh, o3d.io.write_triangle_mesh
    else:
        obj, writer = cloud, o3d.io.write_point_cloud
    if not writer(str(a.output), obj):
        p.exit(1, 'Unable to write output\n')
    print(f'Original: {before} points | retained: {len(cloud.points)} | output: {a.output}')
    if a.view:
        o3d.visualization.draw_geometries([obj])


if __name__ == '__main__':
    main()
