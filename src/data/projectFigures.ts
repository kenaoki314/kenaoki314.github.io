// Original photographs, drawings and analysis exports selected from Ken’s engineering portfolio.
// Keep these separate from the illustrative assets used in the demos.
export type ProjectFigure = { src: string; alt: string; contain?: boolean }
export const figures = {
  stairs: [
    {
      src: '/assets/projects/stair-robot/images/prototype.webp',
      alt: 'The built robot with its two tracked sections forming a V at the main shaft.',
    },
    {
      src: '/assets/projects/stair-robot/images/design.webp',
      alt: 'My CAD assembly of the drivetrain, flippers and central frame.',
      contain: true,
    },
    {
      src: '/assets/projects/stair-robot/images/stair-test.webp',
      alt: 'Stair test with the tracks extended along the steps.',
      contain: true,
    },
    {
      src: '/assets/projects/stair-robot/images/competition.webp',
      alt: 'With the robot built by our five-person ME 213 team.',
      contain: true,
    },
  ],
  camui: [
    {
      src: '/assets/projects/cfd/images/velocity.webp',
      alt: 'Velocity vectors from the Fluent model show where jets strike the next stage.',
    },
    {
      src: '/assets/projects/cfd/images/pathlines.webp',
      alt: 'Particle paths reveal recirculation between stages. The colors identify paths.',
    },
    {
      src: '/assets/projects/cfd/images/mesh.webp',
      alt: 'Computational mesh for the quarter-symmetry domain.',
    },
    {
      src: '/assets/projects/cfd/images/pressure.webp',
      alt: 'Static pressure in the simplified model decreases across successive stages.',
      contain: true,
    },
    {
      src: '/assets/projects/cfd/images/temperature.webp',
      alt: 'Static temperature from the simplified thermal-flow model.',
      contain: true,
    },
  ],
  underwater: [
    {
      src: '/assets/projects/air-to-water/images/test-tank.webp',
      alt: 'CAD design for the underwater test tank. Facility development is ongoing.',
    },
    {
      src: '/assets/projects/air-to-water/images/test-stand.webp',
      alt: 'A static firing on the lab test stand. Underwater characterization is still in progress.',
    },
  ],
  nuclear: [
    {
      src: '/assets/projects/thermal-study/images/concept.webp',
      alt: 'Preliminary CAD from my independent concept study.',
      contain: true,
    },
    {
      src: '/assets/projects/thermal-study/images/flow.webp',
      alt: 'Velocity field in a simplified conjugate heat transfer model in Fluent.',
    },
  ],
  sizing: [
    {
      src: '/assets/projects/python-tool/images/output.webp',
      alt: 'Two plots from my Python tool. The curves show preliminary model predictions.',
      contain: true,
    },
  ],
  iir: [
    {
      src: '/assets/projects/magnetic-adhesion/images/iir-prototype.webp',
      alt: 'The IIR prototype during laboratory work on the drivetrain and magnetic wheels.',
      contain: true,
    },
    {
      src: '/assets/projects/magnetic-adhesion/images/iir-cad.webp',
      alt: 'Assembly view of the existing inspection robot when I joined the team.',
      contain: true,
    },
  ],
  climber: [
    {
      src: '/assets/projects/magnetic-adhesion/images/mir-wheel.webp',
      alt: 'CAD of my MIR wheel module, showing the magnetic wheel and drive hardware.',
      contain: true,
    },
    {
      src: '/assets/projects/magnetic-adhesion/images/tensile-test.webp',
      alt: 'The physical wheel mounted in the tensile test fixture for an adhesion measurement.',
      contain: true,
    },
    {
      src: '/assets/projects/magnetic-adhesion/images/wheel-model.webp',
      alt: 'COMSOL model used to investigate how the magnetic field travels through the wheel and steel.',
      contain: true,
    },
    {
      src: '/assets/projects/magnetic-adhesion/images/wheel-study.webp',
      alt: 'Parameter study comparing wheel geometries by adhesion per unit mass.',
      contain: true,
    },
  ],
  magnet: [
    {
      src: '/assets/projects/magnetic-adhesion/images/switch-assembly.webp',
      alt: 'Assembled and exploded CAD views of my switchable magnet mechanism.',
      contain: true,
    },
    {
      src: '/assets/projects/magnetic-adhesion/images/switch-field-a.webp',
      alt: 'Flux paths through the pole pieces and substrate in one simulated configuration.',
      contain: true,
    },
    {
      src: '/assets/projects/magnetic-adhesion/images/switch-field-b.webp',
      alt: 'Flux paths with the magnet orientation changed. Both views are simulations.',
      contain: true,
    },
  ],
  neutron: [
    {
      src: '/assets/projects/cubesat/images/frame.webp',
      alt: 'Neutron 2 CubeSat structure from the student project. My work focused on mission analysis and thermal control.',
      contain: true,
    },
    {
      src: '/assets/projects/cubesat/images/trajectory.webp',
      alt: 'The student team’s orbital analysis workspace, showing the trajectory and ground track.',
    },
  ],
  hokulele: [
    {
      src: '/assets/projects/hokulele/images/flight.webp',
      alt: 'Team Hokulele launch. I worked on flight data and mechanical design.',
      contain: true,
    },
    {
      src: '/assets/projects/hokulele/images/pad.webp',
      alt: 'The team’s rocket on the launch rail.',
      contain: true,
    },
  ],
} satisfies Record<string, ProjectFigure[]>
