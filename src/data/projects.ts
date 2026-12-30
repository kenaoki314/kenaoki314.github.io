import { figures } from './projectFigures.ts'
import type { Entry } from '../types'

export const projects: Entry[] = [
  {
    id: 'davinci',
    images: [
      {
        src: '/assets/projects/nasa/images/probe.webp',
        alt: 'Conceptual probe approaching Venus. Independent educational illustration.',
      },
    ],
    featured: true,
    title: 'DAVINCI',
    section: 'Professional Experience',
    organization: 'NASA Goddard Space Flight Center',
    position: 'Incoming Thermal Engineering Intern',
    status: 'Incoming',
    date: 'Spring 2027',
    tags: ['Thermal Engineering', 'Space Systems'],
    overview:
      'The focus of my incoming internship is the Venus Mass Spectrometer for the DAVINCI Venus mission. Thermal testing and insulation evaluation are planned for this placement.',
  },

  {
    id: 'camui',
    featured: true,
    title: 'CAMUI Hybrid Rocket CFD',
    section: 'Research',
    organization: 'Hawaiʻi Rocket Propulsion Laboratory',
    position: 'Undergraduate researcher',
    tags: ['CFD', 'Propulsion'],
    figures: figures.camui,
    overview:
      'I built a computational model to study how jets move between fuel stages and where heat transfer matters inside a CAMUI hybrid rocket.',
    contributions:
      'I created the geometry and computational mesh, modeled turbulent flow in ANSYS Fluent and interpreted the velocity fields. Kaolin Randall and I co-authored the project poster with guidance from Dr. Giuseppe Gallo.',
    methodology:
      'A quarter-symmetry model reduced the computational domain. I used the SST k–ω turbulence model to examine flow impingement and recirculation. A simplified thermal model provided temperature and pressure fields.',
    results:
      'The velocity plots show jets striking downstream faces and large recirculation regions between stages. The thermal model showed decreasing static temperature and pressure downstream.',
    tools: ['Fusion 360', 'ANSYS Fluent'],
    related: ['underwater'],
  },
  {
    id: 'underwater',
    title: 'Air-to-Water Rocket Research',
    section: 'Research',
    organization: 'Hawaiʻi Rocket Propulsion Laboratory',
    status: 'Ongoing',
    tags: ['Propulsion', 'Mechanical Design'],
    figures: figures.underwater,
    overview: 'I’m investigating how water changes exhaust behavior and thrust stability.',
    contributions:
      'My work includes static firing tests and development of a tank for underwater experiments.',
    problem:
      'Expanding gas interacts with the surrounding water. The lab is developing a facility to characterize that interaction and the resulting force fluctuations.',
    related: ['camui'],
  },
  {
    id: 'climber',
    title: 'MIR Magnetic Wheel Design',
    featured: true,
    section: 'Research',
    organization: 'RIP Lab',
    tags: ['Robotics', 'Mechanical Design'],
    figures: figures.climber,
    highlight: ['≈300%', 'increase in adhesion per unit mass over the previous IIR wheel'],
    overview:
      'I designed, built and tested a magnetic wheel for a wall-climbing robot. The new wheel improved adhesion per unit mass by about 300% over the earlier IIR wheel.',
    problem:
      'A heavier magnet can increase holding force, but every extra gram also adds to the load the wheel must support.',
    contributions:
      'I compared wheel configurations in CAD, MATLAB and COMSOL, then built prototypes and measured their adhesion in tensile tests.',
    methodology:
      'I varied wheel geometry and used magnetic finite element analysis to examine the flux paths. Comparing force per unit mass let me evaluate designs of different weights.',
    results:
      'The improvement was in the ratio of adhesion to wheel mass. The baseline was the wheel on the Infrastructure Inspection Robot (IIR).',
    tools: ['CAD', 'MATLAB', 'COMSOL', 'Tensile testing'],
    related: ['iir', 'magnet', 'fea'],
  },
  {
    id: 'iir',
    title: 'IIR Infrastructure Inspection Robot',
    section: 'Research',
    organization: 'RIP Lab',
    tags: ['Robotics', 'Mechanical Design'],
    figures: figures.iir,
    overview:
      'I joined the inspection robot project near completion. I repaired the prototype, helped test its mobility and studied the drivetrain decisions that would inform the next robot, MIR.',
    contributions:
      'I designed replacement parts in Onshape, 3D-printed modified components and performed tensile tests on the magnetic wheels.',
    challenges:
      'During tests under magnetic loading, I investigated wheel spinout, slipping drivetrain couplings and mechanical failures. I made hardware repairs to the existing platform.',
    tools: ['Onshape', '3D printing', 'Tensile testing'],
    related: ['climber', 'magnet'],
  },
  {
    id: 'magnet',
    title: 'MIR Switchable Permanent Magnet',
    section: 'Research',
    organization: 'RIP Lab',
    tags: ['Robotics', 'Mechanical Design'],
    figures: figures.magnet,
    highlight: ['≈900 N', 'predicted adhesion in a preliminary COMSOL configuration'],
    status: 'Verification ongoing',
    overview:
      'I developed a switchable magnet to give MIR extra holding force during friction-stir repair operations.',
    contributions:
      'I designed a dual-magnet assembly with ferromagnetic pole pieces and built parameterized 3D electromagnetic models in COMSOL.',
    methodology:
      'I compared the ON and OFF states and varied the geometry to study how the magnets interact and how flux travels through the assembly.',
    results:
      'A preliminary model predicted about 900 N of adhesion. Mechanical design and experimental verification are ongoing.',
    tools: ['COMSOL', 'CAD'],
    related: ['climber', 'fea'],
  },
  {
    id: 'fea',
    title: 'Magnetic Adhesion Modeling',
    section: 'Research',
    organization: 'RIP Lab',
    status: 'First-author manuscript in preparation',
    tags: ['Robotics'],
    overview:
      'I’m comparing a lumped-parameter reluctance model with electromagnetic finite element simulations and physical measurements.',
    contributions:
      'I ran COMSOL studies across magnet geometries and air gaps, then compared the predictions with tensile test measurements.',
    challenges:
      'I investigated the influence of flux leakage, steel saturation and simplifying assumptions on the discrepancy between predictions and measurements.',
    results:
      'The analytical model substantially overpredicted adhesion. COMSOL followed the experimental trends more closely in several configurations.',
    tools: ['COMSOL', 'Tensile testing'],
    related: ['magnet', 'climber'],
  },
  {
    id: 'stairs',
    featured: true,
    organization: 'ME 213 · Introduction to Engineering Design · University of Hawaiʻi at Mānoa',
    position: 'Project manager & mechanical design lead',
    date: 'Fall 2026',
    status: 'First place · University competition record',
    problem: 'Climb two flights of stairs, retrieve an egg and bring it back intact.',
    constraints:
      'The robot had to fold inside 500 × 500 × 500 mm, weigh no more than 10 kg and meet a $500 budget.',
    methodology:
      'Two tracked drives carry the chassis. Independent flippers extend the contact patch across stair edges. A single motor turns a pinion between opposing racks to move both jaws together.',
    challenges:
      'REV7 was overweight and over budget. REV8 simplified the drivetrain around a shared main shaft while keeping the flippers independently actuated.',
    manufacturing:
      'The design combined 3D-printed parts with bearings, shaft assemblies, structural plates and track tensioners.',
    results:
      'First place and a university competition record in 73 seconds. The final robot weighed 9.3 kg.',
    figures: figures.stairs,
    highlight: ['73 s', 'official competition time · first place'],
    contributions:
      'I led a five-person team, managed procurement and milestones, and coordinated subsystem integration. I also taught teammates CAD and finite element analysis.',
    cad: 'I owned the mechanical architecture and detailed CAD, including the tracked drivetrain, articulated flippers, gears, shaft supports and egg capture mechanism.',
    simulation:
      'I ran structural finite element analyses and iterated the part geometry to balance strength, stiffness and mass.',
    tools: ['Mechanical CAD', 'Structural FEA', '3D printing'],
    title: 'Record-Breaking Stair-Climbing Robot',
    section: 'Engineering Projects',
    tags: ['Robotics', 'Mechanical Design'],
    overview:
      'I led the mechanical design of a 9.3 kg robot that climbed two flights of stairs, collected an egg and brought it back intact. Our five-person team set a university record in 73 seconds.',
  },

  {
    id: 'sizing',
    title: 'Liquid Rocket Engine Sizing Tool',
    section: 'Engineering Projects',
    position: 'Independent project',
    tags: ['Propulsion'],
    figures: figures.sizing,
    overview:
      'I developed a modular Python tool for preliminary engine sizing, performance estimates and thermal analysis.',
    contributions:
      'I connected thermochemical property interpolation with separate sizing, flow and thermal analysis modules. The plots show calculated trends across three propellant combinations.',
    methodology:
      'The tool uses NASA CEA-derived properties and simplified analytical models. The outputs are estimates for preliminary comparisons.',
    tools: ['Python', 'NASA CEA data'],
    related: ['nuclear'],
  },
  {
    id: 'nuclear',
    title: 'Conceptual Nuclear Thermal Rocket Project',
    section: 'Engineering Projects',
    position: 'Independent project',
    status: 'Ongoing',
    tags: ['Propulsion', 'Thermal Engineering', 'Space Systems'],
    figures: figures.nuclear,
    overview:
      'I’m exploring conjugate heat transfer in a conceptual propulsion system. My work so far includes preliminary CAD and simplified Fluent models.',
    contributions:
      'I developed preliminary compressible-flow models and checked a separate water-flow heat transfer example against a hand calculation.',
    validation:
      'The water model gave a mass-weighted outlet temperature of 300.4788 K. My hand calculation gave approximately 300.48 K. This check applies only to the simplified water example.',
    methodology:
      'Topology optimization is a future phase of this study. The preliminary work establishes a baseline for further thermal analysis.',
    tools: ['ANSYS Fluent', 'CAD'],
    related: ['plate', 'sizing'],
  },
  {
    id: 'plate',
    images: [
      {
        src: '/assets/projects/topology-optimization/images/domain.webp',
        alt: 'Schematic branching channels in a cooling plate. No optimization results are shown.',
      },
    ],
    title: 'Cold Plate Topology Optimization',
    section: 'Engineering Projects',
    tags: ['Thermal Engineering', 'CFD', 'Mechanical Design'],
    overview:
      'A project exploring how the internal geometry of a cold plate affects heat removal and fluid flow.',
    problem:
      'How can the layout of flow passages balance cooling needs with the pressure drop across the plate?',
  },

  {
    id: 'neutron',
    title: 'Neutron-2 CubeSat Orbital Analysis',
    section: 'Space Systems',
    organization: 'Student CubeSat Project',
    tags: ['Space Systems'],
    figures: figures.neutron,
    overview:
      'I modeled orbital decay for Neutron 2 in MATLAB and analyzed trajectory behavior and orbital lifetime in Ansys STK.',
    contributions:
      'I worked on orbital dynamics, mission analysis and thermal control for the student CubeSat team.',
    tools: ['MATLAB', 'Ansys STK'],
    related: ['hokulele', 'lunar'],
  },
  {
    id: 'hokulele',
    title: 'Team Hokulele Flight Telemetry',
    section: 'Space Systems',
    organization: 'Student Rocketry Club',
    tags: ['Space Systems', 'Mechanical Design'],
    figures: figures.hokulele,
    overview: 'I processed flight telemetry in Python and contributed to the team’s mechanical design.',
    contributions:
      'I analyzed GPS, altitude and acceleration measurements from flight data and contributed CAD components.',
    tools: ['Python', 'CAD'],
    related: ['neutron'],
  },
  {
    id: 'lunar',
    title: 'EMER-GEN Lunar Exploration Concept',
    section: 'Space Systems',
    tags: ['Space Systems'],
    overview: 'A lunar exploration concept from EMER-GEN.',
  },
]
