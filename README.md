# 3D Glowing Cubiverse

Watch the tutorial on [YouTube](https://youtu.be/SYR5GOfHJGc)

A WebGPU-powered Three.js scene featuring 2,000 glowing wireframe cubes scattered across a sphere, with bloom post-processing and interactive orbit controls.

![image](./cubes.jpg)

## Features

- **WebGPU renderer** via `three/webgpu`
- **TSL (Three.js Shading Language)** node materials for wireframe edge rendering
- **Bloom post-processing** using `BloomNode`
- **Instanced rendering** — 1,000 cubes in a single draw call
- **Orbit controls** with damping
- **Exponential fog** for depth
- Responsive — handles window resize

## Tech

- [Three.js](https://threejs.org/) v0.182.0 (WebGPU build)
- No bundler — uses native ES modules with an importmap via CDN

## Running
I use [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) 
Start it up and visit http://localhost:5500/

> No install or build step required.

## Branches

| Branch | Description |
|--------|-------------|
| `main` | Base tutorial version |
| `colors` | Animated color experiments |
| `webgpu` | WebGPU + TSL renderer (current) |
